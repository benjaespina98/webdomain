/**
 * Lee un monto como lo escribe la gente: "12.500", "12500,50", "1,234.56" o "$ 8000".
 *
 * Un `<input type="number">` interpreta "12.500" como 12,5: en Argentina, donde el punto separa miles,
 * eso convertía una cena de doce mil quinientos en doce pesos con cincuenta. Reglas:
 * - Si hay punto y coma, el último que aparece es el decimal.
 * - Un separador repetido ("1.234.567") es de miles.
 * - Un solo separador seguido de exactamente tres cifras es de miles ("12.500", "12,500"), salvo "0.500".
 * - Cualquier otro caso es decimal ("12,5", "12.50").
 *
 * Devuelve `null` si no hay un número válido y redondea a centavos.
 */
export function parseAmount(text: string): number | null {
  const clean = text.replace(/[^\d.,]/g, '');
  if (!/\d/.test(clean)) {
    return null;
  }

  const decimalIndex = findDecimalIndex(clean);
  const integerPart = (decimalIndex < 0 ? clean : clean.slice(0, decimalIndex)).replace(/[.,]/g, '');
  const decimalPart = decimalIndex < 0 ? '' : clean.slice(decimalIndex + 1);

  const value = Number(`${integerPart || '0'}.${decimalPart || '0'}`);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : null;
}

/** Posición del separador decimal, o -1 si todos los separadores son de miles. */
function findDecimalIndex(text: string): number {
  const lastDot = text.lastIndexOf('.');
  const lastComma = text.lastIndexOf(',');

  if (lastDot >= 0 && lastComma >= 0) {
    return Math.max(lastDot, lastComma);
  }

  const last = Math.max(lastDot, lastComma);
  if (last < 0 || text.indexOf(text[last]) !== last) {
    return -1;
  }

  const integerPart = text.slice(0, last);
  const looksLikeThousands = text.length - last - 1 === 3 && /^[1-9]\d{0,2}$/.test(integerPart);
  return looksLikeThousands ? -1 : last;
}

/** "$ 15.000,00" → "$ 15.000": los centavos en cero solo agregan ruido. */
export function compactMoney(formatted: string): string {
  return formatted.replace(/[.,]00$/, '');
}

/** Monto para la pantalla: compacto y con espacio duro, para que "$" y el número no queden en renglones distintos. */
export function displayMoney(formatted: string): string {
  return compactMoney(formatted).replace(/ /g, '\u00a0');
}
