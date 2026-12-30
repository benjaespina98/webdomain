/** "$ 15.000,00" → "$ 15.000": los centavos en cero sobran. "$ 15.000,50" queda igual. */
export function compactMoney(formatted: string): string {
  return formatted.replace(/[.,]00$/, '');
}
