import { TRANSLATIONS } from '../i18n/translations';
import { renderSummaryCanvas } from './summary-image.util';
import { SummaryView } from './summary-view';

describe('renderSummaryCanvas', () => {
  const view: SummaryView = {
    people: ['Ana', 'Un nombre larguísimo que no entra'],
    expenses: [{ description: 'Cena', amount: 100, paidBy: 'Ana', emoji: '🍽️' }],
    totalExpense: 100,
    averageSpent: 50,
    personBalances: [
      { person: 'Ana', totalPaid: 100, totalConsumed: 50, netBalance: 50 },
      { person: 'Un nombre larguísimo que no entra', totalPaid: 0, totalConsumed: 50, netBalance: -50 }
    ],
    results: [{ debtor: 'Un nombre larguísimo que no entra', creditor: 'Ana', amount: 50 }],
    aliases: { Ana: 'ana.mp' }
  };
  const render = (data: SummaryView): HTMLCanvasElement => renderSummaryCanvas(data, (key) => TRANSLATIONS.es[key], (amount) => `$ ${amount},00`)!;

  it('dibuja a 2x y crece con la cantidad de personas y transferencias', () => {
    const canvas = render(view);
    expect(canvas.width).toBe(1440);

    const withMore = render({ ...view, results: [...view.results, ...view.results] });
    expect(withMore.height).toBeGreaterThan(canvas.height);
  });

  it('también funciona cuando no hay nada que transferir', () => {
    expect(render({ ...view, results: [], averageSpent: null }).height).toBeGreaterThan(0);
  });
});
