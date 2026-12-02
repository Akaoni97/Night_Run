// Titoli del reel «garage» (v0.229): l'apertura (logo che entra di colpo, contatore 0 → 32, «ONE NIGHT.») e la chiusura («32 CARS.»,
// «NIGHT RUN · IN DEVELOPMENT») in PNG trasparenti 1080×1920 a 30 fotogrammi al secondo, con la stessa pagina a tempo scritto a mano di
// garage_card.js. Il fondo (le auto che passano a scatti, la griglia della chiusura) lo mette `garage.py`.
//
// Uso: node strumenti/reel/garage_titoli.js CARTELLA [fotogrammi_apertura] [fotogrammi_chiusura]    → CARTELLA/apertura/t000.png, CARTELLA/chiusura/t000.png
// Testi: niente «gratis», niente «free» e niente indirizzo del repository (regola di Luca, 30/11): in sviluppo.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || '.');
const NA = +(process.argv[3] || 117), NC = +(process.argv[4] || 117), FPS = 30, TOT = 32;

const HTML = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/vendor/fonts/fonts.css">
<style>
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
#c{position:absolute;inset:0;overflow:hidden}
.strip{position:absolute;left:0;right:0;height:22px;background:repeating-linear-gradient(-45deg,#ffd23f 0 14px,#05040b 14px 28px)}
.abs{position:absolute;left:0;right:0;text-align:center}
.logo{top:560px;font:400 190px/.92 'Saira Stencil One',sans-serif;color:#fff;letter-spacing:.02em;transform:skewX(-8deg)}
.logo span{display:block;-webkit-text-stroke:7px #05040b;paint-order:stroke fill;text-shadow:10px 10px 0 #ff2e88,18px 18px 0 rgba(0,0,0,.5)}
.logo b{font-weight:400;color:#ffb000}
.sub{top:1010px;font:800 italic 46px/1 'Barlow Semi Condensed';letter-spacing:.34em;color:#3ee6ff;text-shadow:3px 3px 0 #05040b,0 0 24px rgba(62,230,255,.7)}
.big{top:640px;font:400 420px/1 'Russo One',sans-serif;color:#fff;text-shadow:12px 12px 0 #ff5a1e,22px 22px 0 rgba(0,0,0,.5);-webkit-text-stroke:8px #05040b;paint-order:stroke fill;transform:skewX(-8deg)}
.cars{top:1090px;font:400 140px/1 'Saira Stencil One',sans-serif;color:#ffd23f;letter-spacing:.12em;text-shadow:7px 7px 0 #05040b;transform:skewX(-8deg)}
.one{top:1260px;font:400 78px/1 'Permanent Marker',cursive;color:#fff;transform:rotate(-3deg);text-shadow:5px 5px 0 #ff2e88,0 0 30px rgba(255,255,255,.4)}
.it{top:1380px;font:500 italic 38px/1 'Barlow Semi Condensed';letter-spacing:.06em;color:#e8e4ff;text-shadow:2px 2px 0 #05040b}
.dev{white-space:nowrap;font:800 italic 46px/1 'Barlow Semi Condensed';letter-spacing:.2em;color:#05040b;background:#ffb000;display:inline-block;padding:14px 38px;transform:skewX(-14deg);box-shadow:8px 8px 0 #05040b}
.dev2{top:1530px;font:500 italic 38px/1 'Barlow Semi Condensed';letter-spacing:.08em;color:#e8e4ff;text-shadow:2px 2px 0 #05040b}
.fin{top:420px;font:400 150px/1 'Saira Stencil One',sans-serif;color:#fff;transform:skewX(-8deg);-webkit-text-stroke:6px #05040b;paint-order:stroke fill;text-shadow:9px 9px 0 #ff5a1e,16px 16px 0 rgba(0,0,0,.5)}
.fin2{top:590px;font:400 56px/1 'Permanent Marker',cursive;color:#ffd23f;transform:rotate(-2.5deg);text-shadow:4px 4px 0 #05040b}
.fin3{top:690px;font:500 italic 36px/1 'Barlow Semi Condensed';letter-spacing:.06em;color:#e8e4ff;text-shadow:2px 2px 0 #05040b}
.vel{position:absolute;height:6px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff 50%,rgba(255,255,255,0));opacity:0}
</style>
<div id="c"><div class="strip" style="top:0"></div><div class="strip" style="bottom:0"></div>
<div class="abs logo" id="logo"><span>NIGHT</span><span><b>RUN</b></span></div><div class="abs sub" id="sub">THE GARAGE</div>
<div class="abs big" id="big">0</div><div class="abs cars" id="cars">CARS</div><div class="abs one" id="one">ONE NIGHT.</div><div class="abs it" id="it">32 auto. Una notte.</div>
<div class="abs fin" id="fin">32 CARS.</div><div class="abs fin2" id="fin2">One garage. Zero speed limits.</div><div class="abs fin3" id="fin3">32 auto. Un solo garage, nessun limite.</div>
<div class="abs" id="devw" style="top:1380px"><span class="dev" id="dev">NIGHT RUN · IN DEVELOPMENT</span></div><div class="abs dev2" id="dev2">in fase di sviluppo</div>
<div id="vel"></div></div>
<script>
const E = { out: (x) => 1 - Math.pow(1 - x, 3), back: (x) => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }, io: (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2 };
const cl = (x) => Math.max(0, Math.min(1, x)); const $ = (i) => document.getElementById(i);
const vel = $('vel'); for (let i = 0; i < 14; i++) { const d = document.createElement('div'); d.className = 'vel'; d.style.top = (200 + i * 120 + (i * 53) % 70) + 'px'; d.style.width = (400 + (i * 97) % 500) + 'px'; vel.appendChild(d); }
const hide = (...ids) => ids.forEach((i) => { $(i).style.opacity = 0; });
window.setApertura = (t) => {
  hide('fin', 'fin2', 'fin3', 'devw', 'dev2');
  const sh = (a) => Math.exp(-a * 13);
  // 0.25 s: il logo entra di colpo (grande, poi si assesta) con una scossa; righe di luce
  const a = t - 0.25, u = E.back(cl(a / .22));
  $('logo').style.opacity = a > 0 ? 1 : 0; $('logo').style.transform = 'skewX(-8deg) scale(' + (1 + (1 - u) * 2.2) + ') translate(' + (Math.sin(a * 80) * 14 * sh(Math.max(0, a))) + 'px,' + (Math.cos(a * 70) * 10 * sh(Math.max(0, a))) + 'px)';
  const lo = E.io(cl((t - 1.55) / .4)); $('logo').style.marginTop = (-lo * 520) + 'px'; $('logo').style.opacity = a > 0 ? 1 - lo * 1 : 0;
  const s = E.out(cl((t - .5) / .3)); $('sub').style.opacity = s * (1 - lo); $('sub').style.letterSpacing = (.34 - .2 * s + .2) + 'em';
  // 1.5 → 3.0 s: il contatore sale fino a 32, poi CARS e ONE NIGHT.
  const cstart = 1.7, cn = E.out(cl((t - cstart) / 1.0));
  const big = $('big'); big.style.opacity = t > cstart - .05 ? 1 : 0; big.textContent = Math.round(32 * cn); const bp = t > cstart ? E.back(cl((t - cstart) / .25)) : 0;
  big.style.transform = 'skewX(-8deg) scale(' + (0.7 + 0.3 * bp) + ')';
  const cs = E.back(cl((t - 2.55) / .3)); $('cars').style.opacity = t > 2.55 ? 1 : 0; $('cars').style.transform = 'skewX(-8deg) translateX(' + ((1 - cs) * 600) + 'px)';
  const on = E.out(cl((t - 2.85) / .3)); $('one').style.opacity = on; $('one').style.transform = 'rotate(-3deg) scale(' + (1.4 - 0.4 * on) + ')';
  const it = E.out(cl((t - 3.05) / .3)); $('it').style.opacity = it;
  // righe di luce orizzontali a ogni colpo
  [...vel.children].forEach((d, i) => { const ph = (t * 3.2 + i * .13) % 1; d.style.opacity = t > .2 ? 0.7 * Math.max(0, 1 - ph * 3) : 0; d.style.left = (-600 + 1900 * ph) + 'px'; });
  // uscita: tutto verso l'alto nell'ultimo quarto di secondo
  const ex = E.io(cl((t - 3.62) / .28)); ['big', 'cars', 'one', 'it', 'sub'].forEach((k) => { $(k).style.marginTop = (-ex * 700) + 'px'; });
};
window.setChiusura = (t) => {
  hide('logo', 'sub', 'big', 'cars', 'one', 'it');
  const a = E.back(cl((t - 1.9) / .35)); $('fin').style.opacity = t > 1.9 ? 1 : 0; $('fin').style.transform = 'skewX(-8deg) scale(' + (1 + (1 - a) * 1.6) + ')';
  const b = E.out(cl((t - 2.25) / .35)); $('fin2').style.opacity = b; $('fin2').style.transform = 'rotate(-2.5deg) translateX(' + ((1 - b) * -260) + 'px)';
  const c = E.out(cl((t - 2.5) / .35)); $('fin3').style.opacity = c;
  const d = E.back(cl((t - 2.85) / .35)); $('devw').style.opacity = t > 2.85 ? 1 : 0; $('devw').style.transform = 'scale(' + (0.6 + 0.4 * d) + ')';
  const e = E.out(cl((t - 3.15) / .35)); $('dev2').style.opacity = e;
  [...vel.children].forEach((d, i) => { const ph = (t * 2.4 + i * .17) % 1; d.style.opacity = t > 1.9 && t < 3.4 ? 0.55 * Math.max(0, 1 - ph * 3) : 0; d.style.left = (-600 + 1900 * ph) + 'px'; });
  const sh = Math.exp(-Math.max(0, t - 1.9) * 12); $('c').style.transform = 'translate(' + (t > 1.9 ? Math.sin(t * 90) * 12 * sh : 0) + 'px,' + (t > 1.9 ? Math.cos(t * 75) * 9 * sh : 0) + 'px)';
};
</script>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const f = path.join(OUT, 'titoli.html'); fs.writeFileSync(f, HTML);
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('file://' + f); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  for (const [nome, fn, n] of [['apertura', 'setApertura', NA], ['chiusura', 'setChiusura', NC]]) {
    const dir = path.join(OUT, nome); fs.mkdirSync(dir, { recursive: true });
    for (let k = 0; k < n; k++) {
      await page.evaluate(([fn, t]) => window[fn](t), [fn, k / FPS]);
      await page.screenshot({ path: path.join(dir, `t${String(k).padStart(3, '0')}.png`), omitBackground: true });
    }
    console.log(nome, n, 'fotogrammi');
  }
  console.log(errs.length ? 'errori: ' + errs.slice(0, 3).join(' | ') : 'nessun errore');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
