// Scritte del reel della centralina (v0.270): PNG trasparenti 1080×1920 con inglese grande e italiano piccolo, nello stile
// dei lampi (strumenti/reel/flash03_testo.js), più i cartellini dei numeri (+32 CV, −18 CV) da mettere sopra la scheda.
// Uso: node strumenti/reel/centralina_testi.js CARTELLA   → CARTELLA/t_<id>_<en|it>.png, b_<id>_<en|it>.png
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || '.');

// Due versioni (Nico, 06/12): tutto in inglese (_en) e tutto in italiano (_it). Per ogni scritta: tag (etichetta), grande
// (due righe: la seconda nel colore), sotto (sottotitolo piccolo); piede = riga di chiusura in fondo.
const COL = { hook: '#ffb347', luca: '#ffb347', buy: '#ffb347', map: '#5fd4ff', knock: '#ff5c5c', ritmo: '#ff5c8a', prima: '#9aa3b8', dopo: '#ff5c8a', fine: '#b8ff3a' };
const PIEDI = { hook: true, fine: true };
const TESTI = {
  en: {
    hook: ['NEW UPDATE', ['PROGRAMMABLE', 'ECU'], 'engine maps, engine knock, rhythm limiter'],
    luca: ['DA LUCA TUNING', ['NEW TAB:', 'ECU'], 'in the tuning shop, next to Modifications and Flames'],
    buy: ['STEP 1', ['PICK YOUR', 'ECU'], 'the better the ECU, the more you can tune'],
    map: ['STEP 2', ['LOAD A', 'MAP'], 'Eco, Road, Track, Car meet: the horsepower really changes'],
    knock: ['TOO MUCH TIMING?', ['ENGINE', 'KNOCK'], 'the ECU pulls power and the engine runs hot'],
    ritmo: ['STEP 3', ['RHYTHM', 'LIMITER'], 'every lit box is an ignition cut: a bang'],
    prima: ['STOCK LIMITER', ['BEFORE', ''], 'fuel cut: it just bounces'],
    dopo: ['ECU · RHYTHM', ['AFTER', ''], 'pop & bang map, «Gallop» rhythm'],
    fine: ['NIGHT RUN', ['TUNE IT.', 'HEAR IT.'], "at Luca's shop, in the ECU tab"],
  },
  it: {
    hook: ['NOVITÀ', ['CENTRALINA', 'PROGRAMMABILE'], 'mappe, battito in testa, limitatore a ritmo'],
    luca: ['DA LUCA TUNING', ['NUOVA SCHEDA:', 'CENTRALINA'], 'in officina, accanto a Modifiche e Fiamme'],
    buy: ['PASSO 1', ['SCEGLI LA', 'CENTRALINA'], 'più è seria, più cose puoi regolare'],
    map: ['PASSO 2', ['CARICA UNA', 'MAPPA'], 'Eco, Strada, Pista, Raduno: i cavalli cambiano davvero'],
    knock: ['TROPPO ANTICIPO?', ['BATTITO', 'IN TESTA'], 'la centralina toglie cavalli e il motore scalda'],
    ritmo: ['PASSO 3', ['LIMITATORE', 'A RITMO'], 'ogni casella accesa è un taglio, cioè un botto'],
    prima: ['LIMITATORE DI SERIE', ['PRIMA', ''], 'taglio d’iniezione: rimbalza e basta'],
    dopo: ['CENTRALINA · RITMO', ['DOPO', ''], 'mappa pop & bang, ritmo «Galoppo»'],
    fine: ['NIGHT RUN', ['MAPPALA.', 'ASCOLTALA.'], 'da Luca, nella scheda Centralina'],
  },
};
const BOLLI = {
  en: { piu32: ['+32 HP', 'Track map', '#b8ff3a'], meno18: ['−18 HP', 'engine knock', '#ff5c5c'], otto: ['8 RHYTHMS', 'or write your own', '#ff5c8a'] },
  it: { piu32: ['+32 CV', 'mappa Pista', '#b8ff3a'], meno18: ['−18 CV', 'battito in testa', '#ff5c5c'], otto: ['8 RITMI', 'o scrivi il tuo', '#ff5c8a'] },
};
const PIEDE = { en: 'NIGHT RUN · IN DEVELOPMENT', it: 'NIGHT RUN · IN SVILUPPO' };   // niente «gratis» né indirizzo del repository (Luca, 30/11)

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
.bollo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-4deg);text-align:center;padding:22px 40px 18px;background:#05040bee;
  box-shadow:inset 0 0 0 4px var(--c),0 0 0 4px #05040b,0 0 60px var(--c)}
.bollo b{display:block;font:700 120px/1 'Pixelify Sans',sans-serif;color:var(--c);text-shadow:6px 6px 0 #05040b}
.bollo small{display:block;margin-top:8px;font:400 30px/1 'Silkscreen',monospace;letter-spacing:.06em;color:#fff}
</style>`;
const cartello = (t) => `${testa}<body style="--c:${t.col}"><div class="strip" style="top:0"></div>
<div class="top"><div class="tag">${t.tag}</div><div class="big" id="big">${t.grande[0]}${t.grande[1] ? '<br><i>' + t.grande[1] + '</i>' : ''}</div><div class="it">${t.it}</div></div>
${t.piede ? `<div class="foot"><div class="en">${t.piede}</div></div><div class="strip" style="bottom:0"></div>` : ''}`;
const bollo = (t) => `${testa}<body style="--c:${t.col}"><div class="bollo"><b>${t.t}</b><small>${t.it}</small></div>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const L of ['en', 'it']) {
    for (const [id, [tag, grande, it]] of Object.entries(TESTI[L])) {
      await page.setContent(cartello({ tag, grande, it, col: COL[id], piede: PIEDI[id] ? PIEDE[L] : '' })); await page.evaluate(() => document.fonts.ready);
      // la scritta grande si stringe finché non sta in 1000 px
      await page.evaluate(() => { const e = document.getElementById('big'); let s = 132; while (e.scrollWidth > 1000 && s > 60) { s -= 4; e.style.fontSize = s + 'px'; } });
      await page.screenshot({ path: path.join(OUT, `t_${id}_${L}.png`), omitBackground: true }); console.log(`t_${id}_${L}`);
    }
    for (const [id, [t, it, col]] of Object.entries(BOLLI[L])) {
      await page.setContent(bollo({ t, it, col })); await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(OUT, `b_${id}_${L}.png`), omitBackground: true }); console.log(`b_${id}_${L}`);
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
