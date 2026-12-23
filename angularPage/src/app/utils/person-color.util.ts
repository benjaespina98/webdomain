/**
 * Un color por persona, según su orden en la lista. Es el mismo en la lista, la barra, las transferencias
 * y la imagen, así se puede seguir a alguien de un vistazo. El nombre siempre acompaña: el color nunca es
 * el único dato. Todos superan 7:1 de contraste con `PERSON_INK`, y salen de la paleta de la app.
 */
export const PERSON_COLORS: readonly string[] = [
  '#a78bfa', '#fcd34d', '#6ee7b7', '#f87171', '#e2e8f0', '#f59e0b', '#10b981', '#94a3b8'
];

/** Color del texto que va sobre cualquiera de los colores de persona. */
export const PERSON_INK = '#080d1c';

export function personColor(index: number): string {
  return PERSON_COLORS[Math.max(0, index) % PERSON_COLORS.length];
}

/** Primera letra visible del nombre; respeta emojis y otros caracteres fuera del plano básico. */
export function personInitial(name: string): string {
  return (Array.from(name.trim())[0] ?? '?').toLocaleUpperCase();
}
