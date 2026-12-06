// Scritte del reel della centralina (v0.270): PNG trasparenti 1080×1920 con inglese grande e italiano piccolo, nello stile
// dei lampi (strumenti/reel/flash03_testo.js), più i cartellini dei numeri (+32 CV, −18 CV) da mettere sopra la scheda.
// Uso: node strumenti/reel/centralina_testi.js CARTELLA   → CARTELLA/t_<id>.png, b_<id>.png
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || '.');

// tag (etichetta), grande (due righe: la seconda nel colore), it (sottotitolo), piede = riga di chiusura in fondo
const TESTI = {
  hook: { tag: 'NEW UPDATE', grande: ['PROGRAMMABLE', 'ECU'], it: 'novità: la centralina programmabile', col: '#ffb347', piede: true },
  luca: { tag: 'DA LUCA TUNING', grande: ['NEW TAB:', 'ECU'], it: 'nuova scheda in officina: Centralina', col: '#ffb347' },
  buy: { tag: 'STEP 1', grande: ['PICK YOUR', 'ECU'], it: 'scegli la centralina: più è seria, più puoi toccare', col: '#ffb347' },
  map: { tag: 'STEP 2', grande: ['LOAD A', 'MAP'], it: 'mappe pronte: Eco, Strada, Pista, Raduno', col: '#5fd4ff' },
  knock: { tag: 'TOO MUCH TIMING?', grande: ['ENGINE', 'KNOCK'], it: 'troppo anticipo: battito in testa, la centralina toglie cavalli', col: '#ff5c5c' },
  ritmo: { tag: 'STEP 3', grande: ['LIMITER', 'RHYTHM'], it: 'il limitatore taglia a tempo: ogni casella è un botto', col: '#ff5c8a' },
  prima: { tag: 'STOCK LIMITER', grande: ['BEFORE', ''], it: 'limitatore di serie', col: '#9aa3b8' },
  dopo: { tag: 'ECU · RHYTHM', grande: ['AFTER', ''], it: 'centralina pop & bang, ritmo «Galoppo»', col: '#ff5c8a' },
  fine: { tag: 'NIGHT RUN', grande: ['TUNE IT.', 'HEAR IT.'], it: 'mappa, ritmo e botti: da Luca, nella scheda Centralina', col: '#b8ff3a', piede: true },
};
const BOLLI = { piu32: { t: '+32 CV', it: 'mappa Pista', col: '#b8ff3a' }, meno18: { t: '−18 CV', it: 'battito in testa', col: '#ff5c5c' }, otto: { t: '8 RHYTHMS', it: '8 melodie, o la tua', col: '#ff5c8a' } };
const PIEDE = { en: 'NIGHT RUN · IN DEVELOPMENT', it: 'in fase di sviluppo' };   // niente «gratis» né indirizzo del repository (Luca, 30/11)

const testa = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/vendor/fonts/fonts.css"><style>
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
.strip{position:absolute;left:0;right:0;height:22px;background:repeating-linear-gradient(-45deg,var(--c) 0 14px,#05040b 14px 28px)}
.top{position:absolute;left:0;right:0;top:56px;text-align:center}
.tag{display:inline-block;font:400 34px/1 'Silkscreen',monospace;letter-spacing:.1em;color:#05040b;background:var(--c);padding:13px 24px 11px;
  box-shadow:inset 0 0 0 3px #05040b,inset 0 5px 0 0 rgba(255,255,255,.45),inset 0 -5px 0 0 rgba(0,0,0,.28),0 0 0 4px #05040b}
.big{margin-top:22px;font:700 132px/.98 'Pixelify Sans',sans-serif;color:#fff;white-space:nowrap;
  text-shadow:7px 7px 0 #05040b,-4px -4px 0 #05040b,4px -4px 0 #05040b,-4px 4px 0 #05040b,11px 11px 0 #ff2e88,0 0 46px var(--c)}
.big i{font-style:normal;color:var(--c)}
.it{margin:16px auto 0;max-width:960px;font:600 38px/1.15 'Barlow Semi Condensed',sans-serif;color:#efe9ff;text-shadow:3px 3px 0 #05040b,0 0 12px #05040b}
.foot{position:absolute;left:0;right:0;bottom:70px;text-align:center}
.foot .en{font:400 34px/1 'Silkscreen',monospace;letter-spacing:.08em;color:#b8ff3a;text-shadow:3px 3px 0 #05040b}
.foot .it2{margin-top:10px;font:600 30px/1 'Barlow Semi Condensed',sans-serif;color:#cfc8f0;text-shadow:2px 2px 0 #05040b}
.bollo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-4deg);text-align:center;padding:22px 40px 18px;background:#05040bee;
  box-shadow:inset 0 0 0 4px var(--c),0 0 0 4px #05040b,0 0 60px var(--c)}
.bollo b{display:block;font:700 120px/1 'Pixelify Sans',sans-serif;color:var(--c);text-shadow:6px 6px 0 #05040b}
.bollo small{display:block;margin-top:8px;font:400 30px/1 'Silkscreen',monospace;letter-spacing:.06em;color:#fff}
</style>`;
const cartello = (t) => `${testa}<body style="--c:${t.col}"><div class="strip" style="top:0"></div>
<div class="top"><div class="tag">${t.tag}</div><div class="big" id="big">${t.grande[0]}${t.grande[1] ? '<br><i>' + t.grande[1] + '</i>' : ''}</div><div class="it">${t.it}</div></div>
${t.piede ? `<div class="foot"><div class="en">${PIEDE.en}</div><div class="it2">${PIEDE.it}</div></div><div class="strip" style="bottom:0"></div>` : ''}`;
const bollo = (t) => `${testa}<body style="--c:${t.col}"><div class="bollo"><b>${t.t}</b><small>${t.it}</small></div>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const [id, t] of Object.entries(TESTI)) {
    await page.setContent(cartello(t)); await page.evaluate(() => document.fonts.ready);
    // la scritta grande si stringe finché non sta in 1000 px
    await page.evaluate(() => { const e = document.getElementById('big'); let s = 132; while (e.scrollWidth > 1000 && s > 60) { s -= 4; e.style.fontSize = s + 'px'; } });
    await page.screenshot({ path: path.join(OUT, 't_' + id + '.png'), omitBackground: true }); console.log('t_' + id);
  }
  for (const [id, t] of Object.entries(BOLLI)) {
    await page.setContent(bollo(t)); await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, 'b_' + id + '.png'), omitBackground: true }); console.log('b_' + id);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
