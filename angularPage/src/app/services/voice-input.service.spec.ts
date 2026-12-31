import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Subscription } from 'rxjs';
import { VOICE_TIMEOUTS, VoiceInputService } from './voice-input.service';

/** Como iOS Safari en su peor caso: acepta `start()` y `stop()` y no avisa nunca nada. */
class MuteRecognition {
  static last: MuteRecognition;
  onresult: ((event: unknown) => void) | null = null;
  onerror: ((event: { error?: string }) => void) | null = null;
  onend: (() => void) | null = null;
  stopped = 0;
  aborted = 0;

  constructor() {
    MuteRecognition.last = this;
  }

  start(): void { /* nada */ }
  stop(): void { this.stopped++; }
  abort(): void { this.aborted++; }

  say(...parts: string[]): void {
    const results = parts.map((transcript) => ({ 0: { transcript }, isFinal: false }));
    this.onresult?.({ resultIndex: parts.length - 1, results });
  }
}

describe('VoiceInputService.listen', () => {
  const speechWindow = window as unknown as Record<string, unknown>;
  let original: unknown;
  let service: VoiceInputService;
  let heard: string[];
  let completed: boolean;
  let error: string;
  let subscription: Subscription;

  beforeEach(() => {
    original = speechWindow['SpeechRecognition'];
    speechWindow['SpeechRecognition'] = MuteRecognition;
    service = TestBed.inject(VoiceInputService);
    heard = [];
    completed = false;
    error = '';
  });

  afterEach(() => {
    speechWindow['SpeechRecognition'] = original;
  });

  function listen(): MuteRecognition {
    subscription = service.listen('es').subscribe({
      next: (transcript) => heard.push(transcript),
      error: (e: Error) => error = e.message,
      complete: () => completed = true
    });
    return MuteRecognition.last;
  }

  it('termina solo si el navegador nunca responde', fakeAsync(() => {
    const recognition = listen();
    tick(VOICE_TIMEOUTS.noSpeech);

    expect(error).toBe('no-speech');
    expect(recognition.aborted).toBe(1);
  }));

  it('stop() termina aunque el navegador no avise', fakeAsync(() => {
    const recognition = listen();
    recognition.say('cena 5000');
    service.stop();
    tick(VOICE_TIMEOUTS.stopGrace);

    expect(recognition.stopped).toBe(1);
    expect(completed).toBeTrue();
    expect(recognition.aborted).toBe(1);
  }));

  it('un segundo stop() no espera', fakeAsync(() => {
    listen();
    service.stop();
    service.stop();

    expect(completed).toBeTrue();
  }));

  it('cierra después de un silencio y entrega la frase entera', fakeAsync(() => {
    const recognition = listen();
    recognition.say('Ana pagó', ' 5000 de cena');
    tick(VOICE_TIMEOUTS.silence + VOICE_TIMEOUTS.stopGrace);

    expect(heard).toEqual(['Ana pagó 5000 de cena']);
    expect(completed).toBeTrue();
  }));

  it('un error después de haber entendido algo no descarta el dictado', fakeAsync(() => {
    const recognition = listen();
    recognition.say('cena 5000');
    recognition.onerror?.({ error: 'network' });

    expect(completed).toBeTrue();
    expect(error).toBe('');
  }));

  it('el permiso denegado sigue siendo un error', fakeAsync(() => {
    listen().onerror?.({ error: 'not-allowed' });

    expect(error).toBe('not-allowed');
  }));

  it('desuscribirse cancela sin dejar timers ni micrófono abierto', fakeAsync(() => {
    const recognition = listen();
    recognition.say('cena 5000');
    subscription.unsubscribe();

    expect(recognition.aborted).toBe(1);
    expect(recognition.onresult).toBeNull();
    expect(completed).toBeFalse();
    // fakeAsync falla si queda algún timer pendiente.
  }));
});
