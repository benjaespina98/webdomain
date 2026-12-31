import { Injectable, NgZone, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LanguageCode } from './language.service';

export interface ParsedExpense {
  description: string;
  amount: number | null;
  paidBy: string | null;
  participants: string[] | null;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: { length: number; [index: number]: SpeechRecognitionResultLike };
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

/**
 * El navegador no siempre avisa que terminó (pasa en iOS Safari y en la app instalada), así que cada
 * espera tiene un tope: sin esto el micrófono queda "escuchando" para siempre.
 */
export const VOICE_TIMEOUTS = {
  /** Sin ninguna palabra desde que se abre el micrófono (incluye el pedido de permiso). */
  noSpeech: 12000,
  /** Silencio después de lo último que se entendió. */
  silence: 3000,
  /** Cuánto se espera el cierre del navegador después de pedirle que pare. */
  stopGrace: 1000,
  /** Duración máxima de un dictado. */
  max: 30000
} as const;

/** La Web Speech API todavía no está en los tipos de `lib.dom`, y en Chrome/Safari vive con prefijo. */
interface SpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | undefined {
  const speechWindow = window as SpeechWindow;
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

/**
 * Dictado de gastos con la Web Speech API del navegador.
 * Todo ocurre en el dispositivo: la app no manda audio a ningún servidor.
 */
@Injectable({
  providedIn: 'root'
})
export class VoiceInputService {
  private readonly zone = inject(NgZone);

  private stopActive: (() => void) | null = null;

  get isSupported(): boolean {
    return typeof window !== 'undefined' && !!getSpeechRecognitionCtor();
  }

  /**
   * Emite lo entendido hasta el momento (siempre la frase entera) y completa al terminar.
   * Termina pase lo que pase: por el navegador, por `stop()` o por los topes de `VOICE_TIMEOUTS`.
   * Desuscribirse cancela el dictado.
   */
  listen(language: LanguageCode): Observable<string> {
    return new Observable((subscriber) => {
      const RecognitionCtor = getSpeechRecognitionCtor();

      if (!RecognitionCtor) {
        subscriber.error(new Error('unsupported'));
        return;
      }

      const recognition: SpeechRecognitionLike = new RecognitionCtor();

      recognition.lang = language === 'es' ? 'es-AR' : 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let heard = false;
      let stopping = false;
      let silenceTimer: ReturnType<typeof setTimeout> | undefined;
      let graceTimer: ReturnType<typeof setTimeout> | undefined;

      const finish = (error?: string): void => {
        this.zone.run(() => {
          // Con algo ya entendido, o si se pidió parar, un error del navegador no descarta el dictado.
          const blocked = error === 'not-allowed' || error === 'service-not-allowed';
          if (error && (blocked || (!heard && !stopping))) {
            subscriber.error(new Error(error));
          } else {
            subscriber.complete();
          }
        });
      };

      const requestStop = (): void => {
        // Un segundo pedido no espera más al navegador.
        if (stopping) {
          finish();
          return;
        }
        stopping = true;
        graceTimer = setTimeout(() => finish(), VOICE_TIMEOUTS.stopGrace);
        try {
          recognition.stop();
        } catch {
          finish();
        }
      };

      const noSpeechTimer = setTimeout(() => finish('no-speech'), VOICE_TIMEOUTS.noSpeech);
      const maxTimer = setTimeout(requestStop, VOICE_TIMEOUTS.max);

      recognition.onresult = (event) => {
        // Todos los tramos, no solo los que cambiaron: si no, se pierde el principio de la frase.
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += ` ${event.results[i][0].transcript}`;
        }
        transcript = transcript.replace(/\s+/g, ' ').trim();
        if (!transcript) {
          return;
        }

        heard = true;
        clearTimeout(noSpeechTimer);
        clearTimeout(silenceTimer);
        silenceTimer = setTimeout(requestStop, VOICE_TIMEOUTS.silence);
        this.zone.run(() => subscriber.next(transcript));
      };

      recognition.onerror = (event) => finish(event?.error ?? 'speech-error');
      recognition.onend = () => finish(heard ? undefined : 'no-speech');

      this.stopActive = requestStop;

      try {
        recognition.start();
      } catch (error) {
        subscriber.error(error);
      }

      return () => {
        clearTimeout(noSpeechTimer);
        clearTimeout(maxTimer);
        clearTimeout(silenceTimer);
        clearTimeout(graceTimer);
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        try {
          recognition.abort();
        } catch {
          // Ya estaba detenido.
        }
        if (this.stopActive === requestStop) {
          this.stopActive = null;
        }
      };
    });
  }

  /** Deja de escuchar y usa lo entendido. Para descartarlo, desuscribirse de `listen()`. */
  stop(): void {
    this.stopActive?.();
  }

  /**
   * Interpreta una frase dictada del estilo "Ana pagó 12500 de cena entre Ana y Bruno".
   * Devuelve sólo lo que pudo reconocer; el resto queda en null para que el
   * formulario conserve sus valores actuales.
   */
  parseExpense(transcript: string, people: string[], language: LanguageCode): ParsedExpense {
    const normalized = this.normalize(transcript);
    let working = ` ${normalized} `;

    const payerKeywords = language === 'es'
      ? ['pago', 'pague', 'pagaron', 'puso', 'puse', 'abono', 'abone', 'invito', 'invite']
      : ['paid', 'payed', 'covered'];
    const splitKeywords = language === 'es'
      ? ['entre', 'para', 'con', 'dividido']
      : ['between', 'among', 'for', 'with'];

    // 1. Nombres mencionados, con su posición en la frase.
    const mentions = people
      .map((person) => ({ person, index: this.indexOfWord(working, this.normalize(person)) }))
      .filter((mention) => mention.index >= 0)
      .sort((a, b) => a.index - b.index);

    // 2. Monto.
    const amountMatch = this.extractAmount(working);
    const amount = amountMatch?.value ?? null;
    if (amountMatch) {
      working = working.replace(amountMatch.raw, ' ');
    }

    // 3. Quién pagó: el nombre más cercano a un verbo de pago, o el primero nombrado.
    let paidBy: string | null = null;
    const payerKeywordIndex = payerKeywords
      .map((keyword) => this.indexOfWord(working, this.normalize(keyword)))
      .filter((index) => index >= 0)
      .sort((a, b) => a - b)[0];

    if (mentions.length > 0) {
      if (payerKeywordIndex !== undefined) {
        const closest = [...mentions].sort(
          (a, b) => Math.abs(a.index - payerKeywordIndex) - Math.abs(b.index - payerKeywordIndex)
        )[0];
        paidBy = closest.person;
      } else {
        paidBy = mentions[0].person;
      }
    }

    // 4. Participantes: los nombres que siguen a "entre/para/con".
    let participants: string[] | null = null;
    const splitIndex = splitKeywords
      .map((keyword) => this.indexOfWord(working, this.normalize(keyword)))
      .filter((index) => index >= 0)
      .sort((a, b) => a - b)[0];

    if (splitIndex !== undefined) {
      const named = mentions.filter((mention) => mention.index > splitIndex).map((mention) => mention.person);
      if (named.length > 0) {
        participants = paidBy && !named.includes(paidBy) ? [paidBy, ...named] : named;
      }
    }

    if (/\b(entre|para) tod[oa]s\b/.test(working) && language === 'es') {
      participants = [...people];
    }

    // 5. Descripción: lo que queda al sacar nombres, montos y palabras de relleno.
    const noise = [
      ...payerKeywords,
      ...splitKeywords,
      ...people.flatMap((person) => this.normalize(person).split(' ')),
      ...(language === 'es'
        ? ['de', 'del', 'en', 'la', 'el', 'los', 'las', 'un', 'una', 'y', 'e', 'yo', 'todos', 'todas', 'pesos', 'peso',
          'gasto', 'gaste', 'gastamos', 'pagamos']
        : ['of', 'the', 'a', 'an', 'and', 'dollars', 'bucks', 'spent', 'expense', 'on'])
    ].map((word) => this.normalize(word));

    // Las palabras salen de la frase original, para no perder tildes ni eñes ("Café", "Peña").
    const remaining = working.split(/\s+/).map((word) => this.trimPunctuation(word));
    const description = transcript
      .toLocaleLowerCase()
      .split(/\s+/)
      .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
      .filter((word) => {
        const plain = this.trimPunctuation(this.normalize(word));
        const index = remaining.indexOf(plain);
        if (!plain || index < 0 || noise.includes(plain)) {
          return false;
        }
        remaining.splice(index, 1);
        return true;
      })
      .join(' ');

    return {
      description: description ? this.capitalize(description) : '',
      amount,
      paidBy,
      participants
    };
  }

  /** Acepta "12500", "12.500,50", "12,500.50", "8 mil", "12 mil 500", "3k", "5 lucas", "mil". */
  private extractAmount(text: string): { value: number; raw: string } | null {
    const multiplierMatch = text.match(
      /\b(\d+(?:[.,]\d+)?)\s*(?:mil|lucas|k|thousand)\b(?:\s+(?:y\s+)?(medio|\d{3})\b)?/
    );
    if (multiplierMatch) {
      const base = Number.parseFloat(multiplierMatch[1].replace(',', '.'));
      const rest = multiplierMatch[2] === 'medio' ? 500 : Number(multiplierMatch[2] ?? 0);
      if (Number.isFinite(base)) {
        return { value: base * 1000 + rest, raw: multiplierMatch[0] };
      }
    }

    const thousandMatch = text.match(/\bmil\b(?:\s+(\d{3})\b)?/);
    if (thousandMatch) {
      return { value: 1000 + Number(thousandMatch[1] ?? 0), raw: thousandMatch[0] };
    }

    // Con varios números ("2 pizzas 8000") vale el que dice "pesos" y, si no, el más grande.
    const numbers = [...text.matchAll(/\d[\d.,]*/g)]
      .map((match) => ({
        raw: match[0],
        value: this.parseLocalizedNumber(match[0]),
        isMoney: /^\s*(pesos?|dollars?|bucks)\b/.test(text.slice(match.index + match[0].length))
      }))
      .filter((found) => Number.isFinite(found.value) && found.value > 0)
      .sort((a, b) => Number(b.isMoney) - Number(a.isMoney) || b.value - a.value);

    return numbers[0] ?? null;
  }

  private parseLocalizedNumber(raw: string): number {
    const cleaned = raw.replace(/[.,]$/, '');
    const lastComma = cleaned.lastIndexOf(',');
    const lastDot = cleaned.lastIndexOf('.');

    // El separador que aparece último y deja 1-2 dígitos detrás es el decimal.
    const decimalSeparator = lastComma > lastDot ? ',' : lastDot > lastComma ? '.' : '';
    const decimalIndex = decimalSeparator === ',' ? lastComma : lastDot;
    const hasDecimals = decimalSeparator !== '' && cleaned.length - decimalIndex - 1 <= 2;

    if (!hasDecimals) {
      return Number.parseFloat(cleaned.replace(/[.,]/g, ''));
    }

    const integerPart = cleaned.slice(0, decimalIndex).replace(/[.,]/g, '');
    const decimalPart = cleaned.slice(decimalIndex + 1);
    return Number.parseFloat(`${integerPart}.${decimalPart}`);
  }

  private indexOfWord(haystack: string, needle: string): number {
    if (!needle) {
      return -1;
    }
    const match = haystack.match(new RegExp(`\\b${this.escapeRegExp(needle)}\\b`));
    return match?.index ?? -1;
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private trimPunctuation(value: string): string {
    return value.replace(/^[.,]+|[.,]+$/g, '');
  }

  private normalize(value: string): string {
    return value
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\w\s.,]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private capitalize(value: string): string {
    return value.charAt(0).toLocaleUpperCase() + value.slice(1);
  }
}
