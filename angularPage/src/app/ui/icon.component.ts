import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Trazos de 20×20. Son los únicos íconos que usa la app: no justifican descargar una fuente entera. */
const STROKES = {
  plus: 'M10 4v12M4 10h12',
  close: 'M5 5l10 10M15 5L5 15',
  check: 'M4 10.5l4 4 8-9',
  pencil: 'M12.5 4.5l3 3L7 16l-3.6.6L4 13zM10.8 6.2l3 3',
  trash: 'M3.5 5.5h13M8 5.5v-2h4v2M5.2 5.5l.7 11h8.2l.7-11M8.4 8.7v4.8M11.6 8.7v4.8',
  restart: 'M4.2 7.5A6.5 6.5 0 1 1 3.5 11M4 3.5v4h4',
  mic: 'M10 3a2.3 2.3 0 0 1 2.3 2.3v4a2.3 2.3 0 0 1-4.6 0v-4A2.3 2.3 0 0 1 10 3zM4.8 9.3a5.2 5.2 0 0 0 10.4 0M10 14.5V17',
  link: 'M8.3 11.7a3 3 0 0 0 4.3 0l2.8-2.8a3 3 0 0 0-4.3-4.3l-1 1M11.7 8.3a3 3 0 0 0-4.3 0l-2.8 2.8a3 3 0 0 0 4.3 4.3l1-1',
  copy: 'M7.5 7.5h9v9h-9zM12.5 7.5v-4h-9v9h4',
  download: 'M10 3v9.5M6 9l4 4 4-4M3.5 16.5h13',
  down: 'M10 4v12M5 11l5 5 5-5',
  right: 'M4 10h12M11 5l5 5-5 5',
  chevron: 'M6 8.2l4 4 4-4'
} as const;

/** Logo de WhatsApp de Simple Icons (CC0), en 24×24. */
const WHATSAPP = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

export type IconName = keyof typeof STROKES | 'whatsapp' | 'stop';

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    @switch (name()) {
      @case ('whatsapp') { <svg viewBox="0 0 24 24" fill="currentColor"><path [attr.d]="whatsapp" /></svg> }
      @case ('stop') { <svg viewBox="0 0 20 20" fill="currentColor"><rect x="5" y="5" width="10" height="10" rx="1.5" /></svg> }
      @default {
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="path()" /></svg>
      }
    }
  `,
  styles: `
    :host { display: inline-flex; flex: none; width: 1.25rem; height: 1.25rem; }
    svg { width: 100%; height: 100%; }
  `
})
export class IconComponent {
  readonly name = input.required<IconName>();
  protected readonly whatsapp = WHATSAPP;
  protected readonly path = computed(() => STROKES[this.name() as keyof typeof STROKES] ?? '');
}
