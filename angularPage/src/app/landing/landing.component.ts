import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExpenseItem } from '../models/expense.model';
import { LanguageService, LanguageCode, defaultCurrencyFor } from '../services/language.service';
import { TRANSLATIONS } from '../i18n/translations';
import { displayMoney } from '../utils/amount.util';
import { personColor, personInitial } from '../utils/person-color.util';
import { calculateSettlement } from '../utils/settlement.util';
import { buildShareMessage } from '../utils/share-message.util';
import { SplitBarComponent } from '../ui/split-bar.component';
import { TransferListComponent } from '../ui/transfer-list.component';
import { LANDING_COPY } from './landing.copy';
import { markLandingSeen } from './landing.guard';

@Component({
    selector: 'app-landing',
    templateUrl: './landing.component.html',
    styleUrls: ['./landing.component.scss'],
    imports: [RouterLink, SplitBarComponent, TransferListComponent]
})
export class LandingComponent implements OnInit {
  private readonly languageService = inject(LanguageService);

  readonly currentYear = new Date().getFullYear();
  readonly people = ['Ana', 'Bruno', 'Carla'];
  readonly colorAt = personColor;
  readonly initial = personInitial;

  readonly copy = computed(() => LANDING_COPY[this.languageService.current]);
  readonly t = computed(() => TRANSLATIONS[this.languageService.current]);

  /** Quién pagó cada gasto del ejemplo (índice en `people`). El resultado sale del mismo motor que usa la app. */
  private readonly payers = signal<readonly number[]>([0, 1, 2]);

  readonly expenses = computed(() => this.copy().demoItems.map((item, index) => ({ ...item, payer: this.payers()[index] })));

  readonly settlement = computed(() => calculateSettlement(this.people, this.expenses().map((item, index): ExpenseItem => ({
    id: index,
    description: item.name,
    amount: item.amount,
    paidBy: this.people[item.payer],
    participants: this.people
  }))));

  /** El mensaje de WhatsApp real, armado con los datos del ejemplo; el enlace se abrevia para mostrarlo. */
  readonly message = computed(() => {
    const { results, personBalances, totalExpense, averageSpent } = this.settlement();
    const text = buildShareMessage({
      people: this.people,
      expenses: this.expenses().map((item) => ({ description: item.name, amount: item.amount, paidBy: this.people[item.payer], emoji: item.emoji })),
      totalExpense,
      averageSpent,
      personBalances,
      results,
      aliases: { Ana: 'ana.mp', Bruno: 'bruno.uala', Carla: 'carla.mp' }
    }, (key) => this.t()[key], this.money, 'dividimos.vercel.app/share…');

    // WhatsApp muestra *negrita* y _cursiva_: acá alcanza con sacar los marcadores.
    return text.replace(/[*_]/g, '');
  });

  readonly money = (amount: number): string =>
    displayMoney(this.languageService.formatCurrency(amount, defaultCurrencyFor(this.languageService.current)));

  get currentLanguage(): LanguageCode {
    return this.languageService.current;
  }

  setLanguage(lang: LanguageCode): void {
    this.languageService.set(lang);
  }

  ngOnInit(): void {
    markLandingSeen();
  }

  changePayer(expenseIndex: number): void {
    this.payers.update((payers) => payers.map((payer, index) => (index === expenseIndex ? (payer + 1) % this.people.length : payer)));
  }
}
