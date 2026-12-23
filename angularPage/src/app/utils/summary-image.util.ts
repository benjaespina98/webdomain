import { FormatMoneyFn, SummaryView, TranslateFn } from './summary-view';
import { compactMoney } from './amount.util';
import { PERSON_INK, personColor, personInitial } from './person-color.util';

const WIDTH = 720;
const PADDING = 48;
const CONTENT = WIDTH - PADDING * 2;
const FONT = '"Archivo Variable", system-ui, sans-serif';

/** Mismos valores que los tokens `--panel-*` de styles.scss: la imagen es el panel de resultados. */
const COLORS = { background: '#1e1b4b', text: '#ffffff', muted: '#cbd5e1', line: 'rgba(139, 92, 246, 0.55)', positive: '#6ee7b7', link: '#c4b5fd' };

const HEADER_HEIGHT = 260;
const TRANSFER_HEIGHT = 84;
const BALANCE_HEIGHT = 56;
const SECTION_TITLE_HEIGHT = 64;
const FOOTER_HEIGHT = 84;

type Align = 'left' | 'right';

/** Dibuja el resumen como imagen (2x para pantallas retina). Devuelve `null` si el navegador no da contexto 2D. */
export function renderSummaryCanvas(view: SummaryView, t: TranslateFn, format: FormatMoneyFn): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  const height = PADDING + HEADER_HEIGHT
    + SECTION_TITLE_HEIGHT + Math.max(1, view.results.length) * TRANSFER_HEIGHT
    + SECTION_TITLE_HEIGHT + view.personBalances.length * BALANCE_HEIGHT
    + FOOTER_HEIGHT;

  canvas.width = WIDTH * 2;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, WIDTH, height);

  const money = (amount: number): string => compactMoney(format(amount));
  const right = WIDTH - PADDING;

  /** Escribe texto recortado con "…" para que entre en `maxWidth`; devuelve el ancho que ocupó. */
  const text = (value: string, x: number, y: number, size: number, weight: number, color: string, maxWidth = CONTENT, align: Align = 'left'): number => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    const fitted = fitText(ctx, value, maxWidth);
    ctx.fillText(fitted, x, y);
    return ctx.measureText(fitted).width;
  };

  const rule = (y: number): void => {
    ctx.fillStyle = COLORS.line;
    ctx.fillRect(PADDING, y, CONTENT, 1);
  };

  const colorOf = (person: string): string => personColor(view.people.indexOf(person));

  // Total
  let y = PADDING;
  text(t('totalSpent'), PADDING, y + 18, 20, 400, COLORS.muted);
  text('dividimos?', right, y + 18, 24, 700, COLORS.text, 200, 'right');
  text(money(view.totalExpense), PADDING, y + 82, 64, 750, COLORS.text);
  // Con gastos repartidos entre grupos distintos no hay un "promedio por persona" que tenga sentido.
  if (view.averageSpent !== null) {
    text(`${money(view.averageSpent)} ${t('perPersonShort')}`, PADDING, y + 118, 20, 400, COLORS.muted);
  }

  drawSplitBar(ctx, view, y + 146);
  text(t('whoPutMoney'), PADDING, y + 226, 18, 400, COLORS.muted);
  y += HEADER_HEIGHT;

  // Transferencias
  text(t('settlementsTitle'), PADDING, y + 36, 28, 700, COLORS.text);
  y += SECTION_TITLE_HEIGHT;

  if (view.results.length === 0) {
    text(t('allSettled'), PADDING, y + 30, 22, 500, COLORS.positive);
    y += TRANSFER_HEIGHT;
  }

  for (const result of view.results) {
    rule(y);
    drawPair(ctx, PADDING, y + 20, colorOf(result.debtor), colorOf(result.creditor), personInitial(result.debtor), personInitial(result.creditor));

    const amountWidth = text(money(result.amount), right, y + 51, 30, 700, COLORS.text, 280, 'right');
    const x = PADDING + 84;
    const available = CONTENT - 84 - amountWidth - 20;
    const alias = view.aliases[result.creditor];
    text(`${result.debtor} ${t('pays')} ${result.creditor}`, x, y + (alias ? 38 : 49), 21, 600, COLORS.text, available);
    if (alias) {
      text(`${t('shareAlias')}: ${alias}`, x, y + 64, 18, 400, COLORS.link, available);
    }
    y += TRANSFER_HEIGHT;
  }

  // Saldos
  text(t('personBalancesTitle'), PADDING, y + 40, 22, 700, COLORS.text);
  y += SECTION_TITLE_HEIGHT;

  for (const balance of view.personBalances) {
    rule(y);
    drawToken(ctx, PADDING, y + 12, colorOf(balance.person), personInitial(balance.person));

    const isEven = balance.netBalance === 0;
    const label = isEven ? t('balanceEven') : `${t(balance.netBalance > 0 ? 'balanceReceives' : 'balanceOwes')} ${money(Math.abs(balance.netBalance))}`;
    const labelWidth = text(label, right, y + 35, 20, 600, balance.netBalance > 0 ? COLORS.positive : COLORS.text, 320, 'right');
    text(balance.person, PADDING + 48, y + 35, 20, 600, COLORS.text, CONTENT - 48 - labelWidth - 20);
    y += BALANCE_HEIGHT;
  }

  rule(y);
  text('dividimos.vercel.app', PADDING, y + 50, 18, 400, COLORS.muted);

  return canvas;
}

function fitText(ctx: CanvasRenderingContext2D, value: string, maxWidth: number): string {
  if (ctx.measureText(value).width <= maxWidth) {
    return value;
  }

  const letters = Array.from(value);
  while (letters.length > 1 && ctx.measureText(`${letters.join('').trimEnd()}…`).width > maxWidth) {
    letters.pop();
  }
  return `${letters.join('').trimEnd()}…`;
}

/** Barra cortada en diagonal: cada tramo es lo que puso una persona (igual que `SplitBarComponent`). */
function drawSplitBar(ctx: CanvasRenderingContext2D, view: SummaryView, y: number): void {
  const height = 52;
  const slant = 15;
  const gap = 6;
  const payers = view.personBalances.filter((balance) => balance.totalPaid > 0);
  const total = payers.reduce((sum, balance) => sum + balance.totalPaid, 0);
  const usable = CONTENT - gap * (payers.length - 1);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(PADDING, y, CONTENT, height, 10);
  ctx.clip();

  let x = PADDING;
  payers.forEach((balance, index) => {
    const width = (balance.totalPaid / total) * usable;
    const from = index === 0 ? x - slant : x;
    const to = index === payers.length - 1 ? x + width + slant : x + width;

    ctx.fillStyle = personColor(view.people.indexOf(balance.person));
    ctx.beginPath();
    ctx.moveTo(from + slant / 2, y);
    ctx.lineTo(to + slant / 2, y);
    ctx.lineTo(to - slant / 2, y + height);
    ctx.lineTo(from - slant / 2, y + height);
    ctx.fill();

    if (width >= 48) {
      drawInitial(ctx, personInitial(balance.person), x + width / 2, y + height / 2, 20);
    }
    x += width + gap;
  });
  ctx.restore();
}

function drawPair(ctx: CanvasRenderingContext2D, x: number, y: number, from: string, to: string, fromInitial: string, toInitial: string): void {
  const [width, height, slant] = [64, 44, 12];
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 9);
  ctx.clip();
  ctx.fillStyle = from;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = COLORS.background;
  ctx.beginPath();
  ctx.moveTo(x + width / 2 + slant / 2 - 2, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x + width / 2 - slant / 2 - 2, y + height);
  ctx.fill();
  ctx.fillStyle = to;
  ctx.beginPath();
  ctx.moveTo(x + width / 2 + slant / 2 + 2, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x + width / 2 - slant / 2 + 2, y + height);
  ctx.fill();
  ctx.restore();
  drawInitial(ctx, fromInitial, x + 16, y + height / 2, 18);
  drawInitial(ctx, toInitial, x + width - 16, y + height / 2, 18);
}

function drawToken(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, initial: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, 32, 32, 7);
  ctx.fill();
  drawInitial(ctx, initial, x + 16, y + 16, 17);
}

function drawInitial(ctx: CanvasRenderingContext2D, initial: string, centerX: number, centerY: number, size: number): void {
  ctx.save();
  ctx.font = `700 ${size}px ${FONT}`;
  ctx.fillStyle = PERSON_INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initial, centerX, centerY + 1);
  ctx.restore();
}
