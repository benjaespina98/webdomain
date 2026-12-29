import { ExpenseItem } from '../models/expense.model';
import { LanguageCode } from '../services/language.service';

export interface ExampleSession {
  people: string[];
  expenseItems: ExpenseItem[];
}

/** Sesión de muestra para quien entra por primera vez. Montos redondos, para que la cuenta se siga a ojo. */
export function buildExampleSession(language: LanguageCode): ExampleSession {
  const isSpanish = language === 'es';
  const people = isSpanish ? ['Ana', 'Beto', 'Caro'] : ['Ana', 'Ben', 'Cara'];

  return {
    people,
    expenseItems: [
      { id: 1, description: isSpanish ? 'Asado' : 'Barbecue', amount: isSpanish ? 30000 : 60, paidBy: people[0], participants: [...people], category: 'food' },
      { id: 2, description: isSpanish ? 'Bebidas' : 'Drinks', amount: isSpanish ? 12000 : 24, paidBy: people[1], participants: [...people], category: 'drink' }
    ]
  };
}

/** ¿Lo cargado sigue siendo el ejemplo, sin cambios? Apenas se toca algo pasa a ser una sesión propia. */
export function isExampleSession(people: string[], expenseItems: ExpenseItem[]): boolean {
  return (['es', 'en'] as const).some((language) => {
    const example = buildExampleSession(language);
    return people.length === example.people.length
      && expenseItems.length === example.expenseItems.length
      && people.every((person, index) => person === example.people[index])
      && expenseItems.every((item, index) => {
        const expected = example.expenseItems[index];
        return item.description === expected.description
          && item.amount === expected.amount
          && item.paidBy === expected.paidBy
          && item.category === expected.category
          && !item.shares
          && item.participants.join('|') === expected.participants.join('|');
      });
  });
}
