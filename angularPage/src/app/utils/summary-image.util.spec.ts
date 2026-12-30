import { LanguageCode } from '../services/language.service';
import { TRANSLATIONS } from '../i18n/translations';
import { renderSummaryCanvas } from './summary-image.util';
import { SummaryView } from './summary-view';

describe('renderSummaryCanvas', () => {
  const view: SummaryView = {
    people: ['Ana', 'Caro'],
    expenses: [{ description: 'Cena', amount: 100, paidBy: 'Ana', emoji: '🍽️' }],
    totalExpense: 100,
    averageSpent: 50,
    personBalances: [],
    results: [{ debtor: 'Caro', creditor: 'Ana', amount: 50 }],
    aliases: {}
  };

  function drawnText(language: LanguageCode): string {
    const fillText = spyOn(CanvasRenderingContext2D.prototype, 'fillText');
    renderSummaryCanvas(view, (key) => TRANSLATIONS[language][key], (amount) => `$ ${amount}`);
    return fillText.calls.allArgs().map(([text]) => text).join('');
  }

  it('escribe la frase completa de quién le paga a quién', () => {
    expect(drawnText('es')).toContain('Caro le paga a Ana');
  });

  it('en inglés no lleva preposición', () => {
    expect(drawnText('en')).toContain('Caro pays Ana');
  });
});
