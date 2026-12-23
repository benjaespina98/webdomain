#!/usr/bin/env node
// Genera src/og-image.png (1200x630): la imagen de vista previa de Open Graph / Twitter Cards.
//
// Es una composición con la marca, la propuesta y un ejemplo del resultado, renderizada con Chrome
// (playwright-core, solo devDependency). No toca el bundle de la app. Regenerar con: npm run og:image
// Requiere Google Chrome instalado (o CHROME_PATH apuntando a un ejecutable de Chrome/Chromium).
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] ?? join(root, 'src', 'og-image.png');

const dataUri = (file, mime) => `data:${mime};base64,${readFileSync(join(root, file)).toString('base64')}`;
const font = dataUri('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2', 'font/woff2');

// Margen seguro de 60 px y texto grande: se ve como miniatura en un chat. Los datos del ejemplo son inventados.
const transfer = (from, to, fromColor, toColor, amount) => `<div class="row">
  <span class="pair" style="background:linear-gradient(106deg, ${fromColor} 0 47%, transparent 47% 53%, ${toColor} 53%)"><i>${from[0]}</i><i>${to[0]}</i></span>
  <span><small>${from} le paga a ${to}</small><strong>${amount}</strong></span></div>`;

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><style>
@font-face { font-family: Archivo; font-weight: 100 900; font-stretch: 62% 125%; src: url(${font}) format('woff2'); }
* { box-sizing: border-box; margin: 0; }
body {
  width: 1200px; height: 630px; overflow: hidden; font-family: Archivo, sans-serif;
  display: grid; grid-template-columns: 1fr 500px; background: #080d1c; color: #eef2f9;
}
main { padding: 60px 0 60px 60px; display: flex; flex-direction: column; justify-content: space-between; }
.brand { font-size: 44px; font-weight: 750; font-stretch: 118%; letter-spacing: -0.03em; }
.brand span { color: #a78bfa; }
h1 { font-size: 92px; line-height: 0.98; font-weight: 800; font-stretch: 114%; letter-spacing: -0.04em; }
p { font-size: 34px; font-weight: 500; color: #a7b4c8; }
aside { padding: 60px 52px; background: #1e1b4b; color: #ffffff; display: flex; flex-direction: column; justify-content: center; }
.bar { display: flex; gap: 6px; height: 76px; overflow: hidden; border-radius: 14px; margin-bottom: 26px; }
.bar b { transform: skewX(-16deg); }
.row { display: flex; align-items: center; gap: 24px; padding: 26px 0; border-top: 2px solid rgba(139, 92, 246, 0.55); }
.pair { flex: none; display: flex; justify-content: space-between; align-items: center; width: 104px; height: 74px; padding: 0 18px; border-radius: 14px; color: #080d1c; font-size: 30px; font-weight: 700; }
.pair i { font-style: normal; }
small { display: block; font-size: 27px; color: #cbd5e1; }
strong { font-size: 50px; line-height: 1.15; font-stretch: 106%; letter-spacing: -0.02em; }
</style></head><body>
<main>
  <div class="brand">dividimos<span>?</span></div>
  <h1>Dividí los gastos sin hacer cuentas</h1>
  <p>Gratis y sin registro</p>
</main>
<aside>
  <div class="bar"><b style="flex:45;background:#a78bfa;margin-left:-16px"></b><b style="flex:20;background:#fcd34d"></b><b style="flex:12;background:#6ee7b7;margin-right:-16px"></b></div>
  ${transfer('Carla', 'Ana', '#6ee7b7', '#a78bfa', '$ 13.667')}
  ${transfer('Bruno', 'Ana', '#fcd34d', '#a78bfa', '$ 5.667')}
</aside>
</body></html>`;

const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  writeFileSync(out, await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } }));
} finally {
  await browser.close();
}

const kb = (statSync(out).size / 1024).toFixed(0);
console.log(`og-image generada: ${out} (1200x630, ${kb} KB)`);
if (statSync(out).size > 300 * 1024) {
  console.error('La imagen pesa más de 300 KB: simplificá el fondo.');
  process.exit(1);
}
