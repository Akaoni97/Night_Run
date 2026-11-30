// Scritte del trailer da 0,3 secondi (v0.221): disegna in PNG trasparente 1080×1920 il gancio in alto e il riquadro con le
// righe in basso, in italiano e in inglese, coi caratteri a pixel del gioco (vendor/fonts, licenze OFL).
// Uso: node strumenti/reel/trailer03_testo.js CARTELLA     → CARTELLA/testo_it.png e CARTELLA/testo_en.png
// I testi sono in TESTI qui sotto: si cambiano a ogni patch (gancio, etichetta, tre righe, indirizzo).
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || '.');

const TESTI = {
  it: {
    badge: 'NUOVA PATCH · v0.221',
    gancio: ['È UN GIOCO', 'NEL BROWSER?!'],
    righe: ['21 TIPI DI FIAMME ALLO SCARICO', 'Drift, rally, drag, V8, supercar:', 'ogni auto spara a modo suo.'],
    url: 'IN SVILUPPO · akaoni97.github.io/Night_Run',
  },
  en: {
    badge: 'NEW PATCH · v0.221',
    gancio: ['THIS RUNS IN', 'A BROWSER?!'],
    righe: ['21 EXHAUST FLAME TYPES', 'Drift, rally, drag, V8, supercar:', 'every car pops its own way.'],
    url: 'IN DEVELOPMENT · akaoni97.github.io/Night_Run',
  },
};

const html = (t) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/vendor/fonts/fonts.css">
<style>
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
.top{position:absolute;left:0;right:0;top:70px;text-align:center}
.badge{display:inline-block;font:400 34px/1 'Silkscreen',monospace;letter-spacing:.08em;color:#05040b;background:#ff8a1e;padding:14px 24px 12px;
  box-shadow:inset 0 0 0 3px #05040b,inset 0 5px 0 0 #ffc07a,inset 0 -5px 0 0 #b8520a,0 0 0 4px #05040b}
.gancio{margin-top:34px;font:700 112px/1.02 'Pixelify Sans',sans-serif;color:#fff;letter-spacing:.01em;
  text-shadow:6px 6px 0 #05040b,-3px -3px 0 #05040b,3px -3px 0 #05040b,-3px 3px 0 #05040b,9px 9px 0 #ff2e88,0 0 40px rgba(255,138,30,.55)}
.gancio i{font-style:normal;color:#ffd23f}
.box{position:absolute;left:50px;right:50px;bottom:92px;padding:30px 34px 26px;background:#120f24;
  background-image:repeating-conic-gradient(rgba(255,255,255,.035) 0 25%,transparent 0 50%);background-size:6px 6px;
  box-shadow:inset 0 0 0 4px #05040b,inset 0 8px 0 0 #3f3780,inset 0 -8px 0 0 #07051a,0 0 0 4px #05040b,0 12px 0 4px rgba(0,0,0,.35)}
.box .l1{font:700 50px/1.1 'Pixelify Sans',sans-serif;color:#ffd23f;letter-spacing:.01em}
.box .l2,.box .l3{font:500 42px/1.22 'Pixelify Sans',sans-serif;color:#f1ecff}
.box .l2{margin-top:12px}
.url{margin-top:20px;font:400 50px/1 'VT323',monospace;color:#b8ff3a;letter-spacing:.02em;text-shadow:0 0 14px rgba(184,255,58,.5)}
.strip{position:absolute;left:0;right:0;height:26px;background:repeating-linear-gradient(-45deg,#ffd23f 0 14px,#05040b 14px 28px)}
</style>
<div class="strip" style="top:0"></div>
<div class="top"><div class="badge">${t.badge}</div><div class="gancio">${t.gancio[0]}<br><i>${t.gancio[1]}</i></div></div>
<div class="box"><div class="l1">${t.righe[0]}</div><div class="l2">${t.righe[1]}</div><div class="l3">${t.righe[2]}</div><div class="url">${t.url}</div></div>
<div class="strip" style="bottom:0"></div>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const k of Object.keys(TESTI)) {
    const f = path.join(OUT, `testo_${k}.html`); fs.writeFileSync(f, html(TESTI[k]));
    await page.goto('file://' + f); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `testo_${k}.png`), omitBackground: true });
    console.log('scritte', k);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
