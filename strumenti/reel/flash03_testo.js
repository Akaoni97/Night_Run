// Scritte dei lampi da 0,3 secondi (v0.222): PNG trasparente 1080×1920, inglese grande (lingua principale) e italiano piccolo sotto,
// coi caratteri a pixel del gioco (vendor/fonts, licenze OFL). Un file per lampo: flame, limiter, neon.
// Uso: node strumenti/reel/flash03_testo.js CARTELLA     → CARTELLA/testo_flame.png, testo_limiter.png, testo_neon.png
// I testi sono in TESTI: tag (etichetta in alto), grande (due righe), it (sottotitolo piccolo), piede.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || '.');

const TESTI = {
  flame: { tag: 'NEW PATCH', grande: ['21 FLAME', 'TYPES'], it: '21 tipi di fiamme allo scarico', col: '#ffd23f' },
  limiter: { tag: 'REV LIMITER', grande: ['IT SPITS', 'FIRE'], it: 'il limitatore sputa fuoco', col: '#ff8a1e' },
  neon: { tag: 'RUSSIAN KÙSTÒM', grande: ['NEON', 'MOD'], it: 'nuova modifica: neon sotto la scocca', col: '#b07bff' },
};
const PIEDE = { en: 'NIGHT RUN · IN DEVELOPMENT', it: 'in fase di sviluppo', url: 'akaoni97.github.io/Night_Run' };   // niente «gratis»: il gioco è in sviluppo (Luca, 30/11)

const html = (t) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/vendor/fonts/fonts.css">
<style>
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
.strip{position:absolute;left:0;right:0;height:26px;background:repeating-linear-gradient(-45deg,#ffd23f 0 14px,#05040b 14px 28px)}
.top{position:absolute;left:0;right:0;top:66px;text-align:center}
.tag{display:inline-block;font:400 36px/1 'Silkscreen',monospace;letter-spacing:.1em;color:#05040b;background:${t.col};padding:14px 26px 12px;
  box-shadow:inset 0 0 0 3px #05040b,inset 0 5px 0 0 rgba(255,255,255,.45),inset 0 -5px 0 0 rgba(0,0,0,.28),0 0 0 4px #05040b}
.big{margin-top:26px;font:700 150px/.98 'Pixelify Sans',sans-serif;color:#fff;letter-spacing:.005em;
  text-shadow:8px 8px 0 #05040b,-4px -4px 0 #05040b,4px -4px 0 #05040b,-4px 4px 0 #05040b,12px 12px 0 #ff2e88,0 0 50px ${t.col}}
.big i{font-style:normal;color:${t.col}}
.it{margin-top:18px;font:500 38px/1.1 'Pixelify Sans',sans-serif;color:#e6e0ff;letter-spacing:.01em;text-shadow:3px 3px 0 #05040b}
.foot{position:absolute;left:0;right:0;bottom:70px;text-align:center}
.foot .en{font:400 36px/1 'Silkscreen',monospace;letter-spacing:.08em;color:#b8ff3a;text-shadow:3px 3px 0 #05040b}
.foot .it2{margin-top:12px;font:500 30px/1 'Pixelify Sans',sans-serif;color:#cfc8f0;text-shadow:2px 2px 0 #05040b}
.foot .url{margin-top:12px;font:400 44px/1 'VT323',monospace;color:#fff;text-shadow:3px 3px 0 #05040b}
</style>
<div class="strip" style="top:0"></div>
<div class="top"><div class="tag">${t.tag}</div><div class="big">${t.grande[0]}<br><i>${t.grande[1]}</i></div><div class="it">${t.it}</div></div>
<div class="foot"><div class="en">${PIEDE.en}</div><div class="it2">${PIEDE.it}</div><div class="url">${PIEDE.url}</div></div>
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
