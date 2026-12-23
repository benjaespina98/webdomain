import { compactMoney, displayMoney, parseAmount } from './amount.util';

describe('parseAmount', () => {
  const cases: [string, number | null][] = [
    ['12500', 12500],
    ['12.500', 12500],
    ['12,500', 12500],
    ['12.500,50', 12500.5],
    ['12,500.50', 12500.5],
    ['1.234.567', 1234567],
    ['1.234.567,8', 1234567.8],
    ['12,5', 12.5],
    ['12.50', 12.5],
    ['0.500', 0.5],
    ['1234.567', 1234.57],
    [',5', 0.5],
    ['12.', 12],
    ['$ 8.000', 8000],
    ['', null],
    ['.', null],
    ['abc', null]
  ];

  cases.forEach(([text, expected]) => {
    it(`lee "${text}" como ${expected}`, () => expect(parseAmount(text)).toBe(expected));
  });
});

describe('displayMoney', () => {
  it('une el símbolo y el número con un espacio duro', () => expect(displayMoney('US$ 1.200,00')).toBe('US$\u00a01.200'));
});

describe('compactMoney', () => {
  it('saca los centavos solo cuando son cero', () => {
    expect(compactMoney('$ 15.000,00')).toBe('$ 15.000');
    expect(compactMoney('US$ 1,200.00')).toBe('US$ 1,200');
    expect(compactMoney('$ 15.000,50')).toBe('$ 15.000,50');
    expect(compactMoney('$ 100')).toBe('$ 100');
  });
});
