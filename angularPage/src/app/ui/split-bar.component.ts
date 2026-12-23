import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PersonBalance } from '../utils/settlement.util';
import { personColor, personInitial } from '../utils/person-color.util';

/** La cuenta como una barra cortada en diagonal (la "/" del logo): cada tramo es lo que puso una persona. */
@Component({
  selector: 'app-split-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'img', '[attr.aria-label]': 'description()' },
  template: `
    @for (part of parts(); track part.person) {
      <span class="part" [style.flex-grow]="part.share" [style.background]="part.color">
        @if (part.share >= 0.08) { <span class="initial">{{ part.initial }}</span> }
      </span>
    }
  `,
  styles: `
    :host { display: flex; gap: 4px; height: 2.75rem; overflow: hidden; border-radius: var(--radius); }
    .part {
      display: grid; place-items: center; flex: 0 1 0; min-width: 4px;
      transform: skewX(-16deg); transition: flex-grow 0.45s var(--ease-out);
    }
    /* Los extremos se estiran para que el corte diagonal no deje huecos en las puntas. */
    .part:first-child { margin-left: -0.6rem; padding-left: 0.6rem; }
    .part:last-child { margin-right: -0.6rem; padding-right: 0.6rem; }
    .initial { transform: skewX(16deg); color: var(--person-ink); font-size: 0.9375rem; font-weight: 700; }
  `
})
export class SplitBarComponent {
  readonly balances = input.required<PersonBalance[]>();
  /** Orden original de las personas: define el color de cada una (los saldos vienen ordenados por monto). */
  readonly people = input.required<string[]>();
  /** Texto para lectores de pantalla antes de la lista ("Quién puso la plata"). */
  readonly label = input.required<string>();

  protected readonly parts = computed(() => {
    const total = this.balances().reduce((sum, balance) => sum + balance.totalPaid, 0);
    return this.balances()
      .map((balance) => ({
        person: balance.person,
        initial: personInitial(balance.person),
        color: personColor(this.people().indexOf(balance.person)),
        share: total > 0 ? balance.totalPaid / total : 0
      }))
      .filter((part) => part.share > 0);
  });

  protected readonly description = computed(() =>
    `${this.label()}: ${this.parts().map((part) => `${part.person} ${Math.round(part.share * 100)}%`).join(', ')}`);
}
