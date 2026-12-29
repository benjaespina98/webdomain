// El fondo tiene que verse continuo cuando iOS rebota el scroll más allá del borde.
describe('fondo de la página', () => {
  const toRgb = (hex: string): string => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return `rgb(${r}, ${g}, ${b})`;
  };

  it('usa en html el mismo color que el manifest', async () => {
    const manifest = await (await fetch('/manifest.webmanifest')).json();
    const base = getComputedStyle(document.documentElement).backgroundColor;

    expect(base).toBe(toRgb(manifest.theme_color));
    expect(base).toBe(toRgb(manifest.background_color));
  });

  it('no pinta un fondo propio en body, que se cortaría en su borde', () => {
    const body = getComputedStyle(document.body);

    expect(body.backgroundImage).toBe('none');
    expect(body.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  it('lleva el brillo a transparente en los bordes superior e inferior', () => {
    const mask = getComputedStyle(document.body, '::before').maskImage;

    expect(mask).toMatch(/^linear-gradient\((to bottom, )?rgba\(0, 0, 0, 0\) 0%/);
    expect(mask).toMatch(/rgba\(0, 0, 0, 0\) 100%\)$/);
  });
});
