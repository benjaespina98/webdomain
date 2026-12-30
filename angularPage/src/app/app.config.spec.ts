import { provideLocationMocks } from '@angular/common/testing';
import { ApplicationRef, NgZone } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { Observable } from 'rxjs';
import { appConfig } from './app.config';
import { LanguageService } from './services/language.service';
import { VoiceInputService } from './services/voice-input.service';
import { SplitComponent } from './split/split.component';

/**
 * Con la configuración real de la app, lo que cambia en un timer, una promesa o un evento del dictado
 * tiene que redibujarse solo. Se arranca la app de verdad porque `TestBed` redibuja por su cuenta.
 */
describe('redibujado con la configuración de la app', () => {
  let app: ApplicationRef;
  let component: SplitComponent;
  let page: HTMLElement;
  const realSetTimeout = window.setTimeout.bind(window);

  const wait = (ms: number) => new Promise<void>((resolve) => realSetTimeout(resolve, ms));
  const text = (selector: string) => page.querySelector(selector)?.textContent?.trim() ?? '';
  const click = (selector: string) => page.querySelector<HTMLElement>(selector)!.click();

  beforeEach(async () => {
    localStorage.clear();
    app = await createApplication({ providers: [...appConfig.providers, provideLocationMocks()] });
    app.injector.get(LanguageService).set('es');

    // Los avisos duran segundos: se acortan 20 veces para no demorar la suite.
    spyOn(window, 'setTimeout').and.callFake(((fn: () => void, ms = 0) => realSetTimeout(fn, ms >= 1000 ? ms / 20 : ms)) as typeof setTimeout);

    const host = document.body.appendChild(document.createElement('app-split'));
    const ref = app.bootstrap(SplitComponent, host);
    page = ref.location.nativeElement;
    component = ref.instance;
    component.people = ['Ana', 'Beto'];
    component.expenseItems = [{ id: 1, description: 'Cena', amount: 90, paidBy: 'Ana', participants: ['Ana', 'Beto'] }];
    await wait(50);
  });

  afterEach(() => {
    app.destroy();
    localStorage.clear();
  });

  it('"Copiar enlace" muestra la confirmación y después vuelve a su texto', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => wait(20) }, configurable: true });

    click('.btn-share.copy');
    await wait(70);
    expect(text('.btn-share.copy')).toBe('Copiado');

    await wait(150);
    expect(text('.btn-share.copy')).toBe('Copiar enlace');
  });

  it('el aviso "Gasto eliminado" aparece y se cierra solo', async () => {
    click('button[aria-label="Eliminar: Cena"]');
    await wait(300);
    expect(text('.toast-text')).toBe('Gasto eliminado');

    await wait(400);
    expect(page.querySelector('.toast')).toBeNull();
  });

  it('el dictado deja de mostrarse como activo si termina sin reconocer nada', async () => {
    let endListening: () => void = () => fail('el dictado no empezó');
    const voice = app.injector.get(VoiceInputService);
    spyOn(voice, 'listen').and.returnValue(new Observable((subscriber) => {
      endListening = () => subscriber.complete();
    }));
    spyOnProperty(voice, 'isSupported').and.returnValue(true);

    click('.mic-btn');
    await wait(50);
    expect(page.querySelector('.voice-live')).not.toBeNull();

    // Como en el navegador, el final llega fuera de cualquier clic.
    app.injector.get(NgZone).run(() => endListening());
    await wait(50);
    expect(page.querySelector('.voice-live')).toBeNull();
  });
});
