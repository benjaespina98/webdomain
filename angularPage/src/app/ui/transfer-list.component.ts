import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SettlementResult } from '../models/expense.model';
import { personColor, personInitial } from '../utils/person-color.util';
import { IconComponent } from './icon.component';

/** Quién le paga a quién. Es la respuesta que la persona vino a buscar: lo más grande de la pantalla. */
@Component({
  selector: 'app-transfer-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <ul>
      @for (row of rows(); track row.debtor + '→' + row.creditor) {
        <li>
          <span class="pair" aria-hidden="true" [style.--from]="row.fromColor" [style.--to]="row.toColor">
            <span>{{ row.fromInitial }}</span><span>{{ row.toInitial }}</span>
          </span>
          <span class="who"><b>{{ row.debtor }}</b> {{ pays() }} <b>{{ row.creditor }}</b></span>
          <strong class="amount">{{ format()(row.amount) }}</strong>
          @if (row.alias) {
            <button type="button" class="alias" (click)="copyAlias.emit(row.alias)" [attr.aria-label]="copyLabel() + ' ' + row.alias">
              <span>{{ row.alias }}</span><app-icon name="copy" />
            </button>
          } @else if (addLabel() && row.isFirstForCreditor) {
            <button type="button" class="alias alias-add" (click)="addAlias.emit(row.creditor)">{{ addLabel() }} {{ row.creditor }}</button>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; }
    li {
      display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 0.875rem; align-items: center;
      padding: 1rem 0; border-top: 1px solid var(--panel-line); animation: enter 0.28s var(--ease-out);
    }
    .pair {
      grid-row: span 2; display: flex; justify-content: space-between; align-items: center;
      width: 3.5rem; height: 2.5rem; padding: 0 0.6rem; border-radius: var(--radius);
      background: linear-gradient(106deg, var(--from) 0 47%, transparent 47% 53%, var(--to) 53%);
      color: var(--person-ink); font-size: 0.9375rem; font-weight: 700;
    }
    .who { overflow-wrap: anywhere; color: var(--panel-muted); font-size: 0.9375rem; line-height: 1.35; }
    .who b { color: var(--panel-text); font-weight: 600; }
    .amount { font-size: 1.5rem; font-weight: 700; font-stretch: 106%; line-height: 1.25; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
    .alias {
      grid-column: 2; justify-self: start; display: inline-flex; align-items: center; gap: 0.4rem;
      min-height: 2.25rem; max-width: 100%; margin: 0.15rem 0 -0.4rem; padding: 0; border: 0; background: none;
      color: var(--panel-link); font: inherit; font-size: 0.875rem; font-weight: 500; cursor: pointer;
    }
    .alias span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .alias app-icon { width: 1rem; height: 1rem; }
    .alias:hover { text-decoration: underline; text-underline-offset: 3px; }
    .alias-add { color: var(--panel-muted); text-align: left; }
  `
})
export class TransferListComponent {
  readonly results = input.required<SettlementResult[]>();
  readonly people = input.required<string[]>();
  readonly format = input.required<(amount: number) => string>();
  /** "le paga a" / "pays". */
  readonly pays = input.required<string>();
  readonly aliases = input<Record<string, string>>({});
  readonly copyLabel = input('');
  /** Si se indica, quien cobra y no tiene alias muestra un acceso para cargarlo. */
  readonly addLabel = input('');

  readonly copyAlias = output<string>();
  readonly addAlias = output<string>();

  protected readonly rows = computed(() => this.results().map((result, index, results) => ({
    ...result,
    // Si varias personas le pagan a la misma, alcanza con ofrecer cargar su alias una vez.
    isFirstForCreditor: results.findIndex((other) => other.creditor === result.creditor) === index,
    alias: this.aliases()[result.creditor] ?? '',
    fromColor: personColor(this.people().indexOf(result.debtor)),
    toColor: personColor(this.people().indexOf(result.creditor)),
    fromInitial: personInitial(result.debtor),
    toInitial: personInitial(result.creditor)
  })));
}
