// Schede animate del reel «garage» (v0.229): per ogni auto 60 fotogrammi (2 s a 30 fps) di PNG trasparente 1080×1920 con il nome,
// la marca, il luogo, la frase in inglese con la riga italiana piccola, le tre barre (CV, Nm, kg) e il contatore, in stile Need
// for Speed Underground (caratteri stencil e graffiti, barre inclinate, strisce e righe di luce). Si disegna in una pagina HTML con il
// tempo scritto a mano (`setT(t)`: niente animazioni CSS, quindi i fotogrammi sono identici a ogni giro).
//
// Uso: node strumenti/reel/garage_card.js CARTELLA            (RANGE=0-8 per una parte: si lanciano più processi insieme)
//   → CARTELLA/scheda/NN/c00.png ... c59.png
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || '.');
const DATI = JSON.parse(fs.readFileSync(path.join(__dirname, 'garage_dati.json'), 'utf8')).auto;
const [R0, R1] = (process.env.RANGE || `0-${DATI.length}`).split('-').map(Number);
const NF = +(process.env.NF || 60), FPS = 30;

const HTML = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/vendor/fonts/fonts.css">
<style>
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden;font-family:'Barlow Semi Condensed',sans-serif}
#c{position:absolute;inset:0;overflow:hidden}
.g1{position:absolute;left:0;right:0;top:0;height:760px;background:linear-gradient(180deg,rgba(4,3,12,.86),rgba(4,3,12,.55) 55%,rgba(4,3,12,0))}
.g2{position:absolute;left:0;right:0;bottom:0;height:560px;background:linear-gradient(0deg,rgba(4,3,12,.94),rgba(4,3,12,.7) 60%,rgba(4,3,12,0))}
.sk{display:inline-block;transform:skewX(-14deg)}
.top{position:absolute;left:46px;right:46px;top:46px;height:64px}
.logo{position:absolute;left:0;top:0;font:400 44px/1 'Saira Stencil One',sans-serif;color:#fff;letter-spacing:.04em;text-shadow:3px 3px 0 #ff2e88}
.logo i{font-style:normal;color:#ffb000}
.ctr{position:absolute;right:0;top:0;height:60px;padding:0 24px;background:#ffb000;color:#05040b;font:800 italic 44px/60px 'Barlow Semi Condensed';letter-spacing:.04em;transform:skewX(-14deg);box-shadow:6px 6px 0 #05040b}
.ctr b{font-weight:800;opacity:.55}
.brand{position:absolute;left:0;top:226px;height:68px;padding:0 44px 0 62px;background:#ffb000;color:#05040b;font:800 italic 46px/68px 'Barlow Semi Condensed';letter-spacing:.14em;transform-origin:left center;box-shadow:8px 8px 0 rgba(0,0,0,.5);clip-path:polygon(0 0,100% 0,calc(100% - 22px) 100%,0 100%)}
.name{position:absolute;left:54px;top:306px;white-space:nowrap;font:400 120px/1 'Saira Stencil One',sans-serif;color:#fff;letter-spacing:.01em;transform:skewX(-8deg);transform-origin:left bottom}
.name span{display:inline-block;-webkit-text-stroke:5px #05040b;paint-order:stroke fill;text-shadow:7px 7px 0 #ff5a1e,12px 12px 0 rgba(0,0,0,.45)}
.loc{position:absolute;left:58px;top:456px;font:400 44px/1 'Permanent Marker',cursive;color:#3ee6ff;transform:rotate(-3deg);transform-origin:left center;text-shadow:3px 3px 0 #05040b,0 0 24px rgba(62,230,255,.6)}
.loc:before{content:'';display:inline-block;width:26px;height:26px;margin-right:14px;background:#ff2e88;border-radius:50% 50% 50% 0;transform:rotate(-45deg) translateY(2px);box-shadow:0 0 0 4px #05040b}
.tag{position:absolute;left:54px;right:60px;top:548px;font:400 62px/1.05 'Permanent Marker',cursive;color:#ffd23f;transform:rotate(-2.5deg);transform-origin:left top;text-shadow:4px 4px 0 #05040b,0 0 30px rgba(255,138,30,.5)}
.tagit{position:absolute;left:60px;right:60px;top:690px;font:500 italic 32px/1.1 'Barlow Semi Condensed';letter-spacing:.03em;color:#e8e4ff;text-shadow:2px 2px 0 #05040b}
.st{position:absolute;left:46px;right:46px;bottom:150px}
.row{position:relative;height:84px;margin-top:16px}
.row .lb{position:absolute;left:0;top:10px;width:200px;font:800 italic 34px/1 'Barlow Semi Condensed';letter-spacing:.16em;color:#a8a3d6}
.row .bar{position:absolute;left:210px;right:230px;top:14px;height:50px;background:rgba(255,255,255,.1);transform:skewX(-20deg);box-shadow:inset 0 0 0 3px #05040b}
.row .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#ff5a1e,#ffb000 70%,#fff2a0);box-shadow:0 0 30px rgba(255,138,30,.7)}
.row .fill:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.28) 0 6px,transparent 6px 16px)}
.row .val{position:absolute;right:0;top:0;width:220px;text-align:right;font:400 64px/80px 'Russo One',sans-serif;color:#fff;text-shadow:4px 4px 0 #05040b}
.row .val small{font:800 italic 28px 'Barlow Semi Condensed';color:#ffb000;margin-left:8px;letter-spacing:.06em}
.spec{position:absolute;left:46px;right:46px;bottom:78px;font:400 30px/1 'Share Tech Mono',monospace;letter-spacing:.08em;color:#8fe8ff;text-shadow:2px 2px 0 #05040b}
.spec i{font-style:normal;color:#ff2e88;margin:0 12px}
.strip{position:absolute;left:0;right:0;height:22px;background:repeating-linear-gradient(-45deg,#ffd23f 0 14px,#05040b 14px 28px)}
.slash{position:absolute;top:-80px;height:1100px;width:34px;background:linear-gradient(180deg,#ff2e88,#ffb000);transform:skewX(-22deg);opacity:.9}
</style>
<div id="c"><div class="g1"></div><div class="g2"></div>
<div class="strip" style="top:0"></div><div class="strip" style="bottom:0"></div>
<div class="slash" id="sl1" style="left:-40px"></div><div class="slash" id="sl2" style="left:-120px;width:12px"></div>
<div class="top"><div class="logo" id="logo">NIGHT <i>RUN</i></div><div class="ctr" id="ctr"></div></div>
<div class="brand" id="brand"></div><div class="name" id="name"></div><div class="loc" id="loc"></div>
<div class="tag" id="tag"></div><div class="tagit" id="tagit"></div>
<div class="st"><div class="row" id="r1"><div class="lb">POWER</div><div class="bar"><div class="fill"></div></div><div class="val"></div></div>
<div class="row" id="r2"><div class="lb">TORQUE</div><div class="bar"><div class="fill"></div></div><div class="val"></div></div>
<div class="row" id="r3"><div class="lb">WEIGHT</div><div class="bar"><div class="fill"></div></div><div class="val"></div></div></div>
<div class="spec" id="spec"></div></div>
<script>
const E = { out: (x) => 1 - Math.pow(1 - x, 3), back: (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }, io: (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2 };
const cl = (x) => Math.max(0, Math.min(1, x));
const $ = (i) => document.getElementById(i);
let D = null;
window.setCar = (d, n, tot) => {
  D = d; $('ctr').innerHTML = String(n).padStart(2, '0') + ' <b>/ ' + tot + '</b>';
  $('brand').textContent = d.marca; $('loc').textContent = d.luogo;
  const nm = $('name'); nm.innerHTML = [...d.modello].map((ch) => '<span>' + (ch === ' ' ? '&nbsp;' : ch) + '</span>').join('');
  nm.style.fontSize = '132px'; const w = 1080 - 54 - 70; let fs = 132; while (nm.getBoundingClientRect().width > w && fs > 44) { fs -= 3; nm.style.fontSize = fs + 'px'; }
  $('tag').textContent = d.en; $('tagit').textContent = d.it;
  const maxHp = 330, maxNm = 440, maxKg = 1700;
  const rows = [[d.hp, maxHp, 'HP', 'r1', d.hp], [d.nm, maxNm, 'NM', 'r2', d.nm], [d.kg, maxKg, 'KG', 'r3', d.kg]];
  rows.forEach(([v, mx, u, id]) => { const r = $(id); r.dataset.v = v; r.dataset.m = mx; r.dataset.u = u; });
  $('spec').innerHTML = [(d.cc / 1000).toFixed(1) + ' L', d.cil + ' CYL', ({ anteriore: 'FWD', posteriore: 'RWD', integrale: 'AWD' })[d.trazione] || d.trazione.toUpperCase(), (d.cambio.match(/\\d+/) || ['5'])[0] + '-SPEED'].join('<i>/</i>');
  const tag = $('tag'); let f = 62; tag.style.fontSize = f + 'px'; while (tag.scrollHeight > 150 && f > 36) { f -= 2; tag.style.fontSize = f + 'px'; }
};
window.setT = (t) => {
  // scossa d'impatto all'inizio
  const sh = Math.exp(-t * 14), sx = Math.sin(t * 90) * 10 * sh, sy = Math.cos(t * 77) * 7 * sh;
  $('c').style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
  $('c').style.opacity = 1;
  // righe oblique che attraversano (a fine scheda si ritirano)
  const a1 = E.out(cl(t / .35)), out = E.io(cl((t - 1.62) / .32));
  $('sl1').style.left = (-90 + 150 * a1 - 140 * out) + 'px'; $('sl1').style.opacity = 0.9 * (1 - out);
  $('sl2').style.left = (-130 + 215 * a1 - 200 * out) + 'px';
  $('logo').style.opacity = cl(t / .2); $('ctr').style.transform = 'skewX(-14deg) translateX(' + ((1 - E.out(cl((t - .05) / .3))) * 260) + 'px)';
  // marca: nastro giallo che entra da sinistra
  const b = E.out(cl((t - .04) / .28)); $('brand').style.transform = 'translateX(' + ((b - 1) * 700) + 'px)';
  // nome: lettere che salgono sfalsate, con un lampo di sbavatura all'inizio
  const sp = [...$('name').children]; const n = sp.length;
  sp.forEach((s, i) => { const u = E.back(cl((t - .1 - i * 0.022) / .3)); s.style.transform = 'translateY(' + ((1 - u) * 90) + 'px) rotate(' + ((1 - u) * 9) + 'deg)'; s.style.opacity = cl(u * 1.6); });
  const gl = t > .16 && t < .34 ? (Math.sin(t * 160) > 0 ? 1 : 0) : 0;
  $('name').style.filter = gl ? 'drop-shadow(8px 0 0 rgba(255,46,136,.85)) drop-shadow(-8px 0 0 rgba(62,230,255,.85))' : 'none';
  const l = E.out(cl((t - .3) / .25)); $('loc').style.opacity = l; $('loc').style.transform = 'rotate(-3deg) translateX(' + ((1 - l) * -80) + 'px)';
  const g = E.out(cl((t - .42) / .3)); $('tag').style.opacity = g; $('tag').style.transform = 'rotate(-2.5deg) translateY(' + ((1 - g) * 40) + 'px) scale(' + (0.92 + 0.08 * g) + ')';
  const gi = E.out(cl((t - .6) / .3)); $('tagit').style.opacity = gi; $('tagit').style.transform = 'translateY(' + ((1 - gi) * 20) + 'px)';
  // barre: si riempiono una dopo l'altra, il numero sale
  ['r1', 'r2', 'r3'].forEach((id, i) => {
    const r = $(id), s = .5 + i * .14, p = E.out(cl((t - s) / .55)), v = +r.dataset.v, m = +r.dataset.m;
    r.style.opacity = cl((t - s + .1) / .15); r.style.transform = 'translateX(' + ((1 - E.out(cl((t - s + .1) / .3))) * -120) + 'px)';
    r.querySelector('.fill').style.width = (p * Math.min(1, v / m) * 100) + '%';
    r.querySelector('.val').innerHTML = Math.round(v * p) + '<small>' + r.dataset.u + '</small>';
  });
  $('spec').style.opacity = E.out(cl((t - 1.0) / .3));
  // uscita: la scheda scivola via a sinistra in pochi fotogrammi
  const o = out; ['brand', 'name', 'loc', 'tag', 'tagit', 'st'].forEach((k) => { const el = k === 'st' ? document.querySelector('.st') : $(k); el.style.marginLeft = (-o * 620) + 'px'; el.style.opacity = (k === 'brand' || k === 'name' ? 1 : 1) * (1 - o * 0.9); });
};
</script>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const f = path.join(OUT, 'scheda.html'); fs.writeFileSync(f, HTML);
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('file://' + f); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  for (let i = R0; i < Math.min(R1, DATI.length); i++) {
    const dir = path.join(OUT, 'scheda', String(i + 1).padStart(2, '0')); fs.mkdirSync(dir, { recursive: true });
    await page.evaluate(([d, n, tot]) => window.setCar(d, n, tot), [DATI[i], i + 1, DATI.length]);
    for (let k = 0; k < NF; k++) {
      await page.evaluate((t) => window.setT(t), k / FPS);
      await page.screenshot({ path: path.join(dir, `c${String(k).padStart(2, '0')}.png`), omitBackground: true });
    }
    console.log('scheda', i + 1, DATI[i].id);
  }
  console.log(errs.length ? 'errori: ' + errs.slice(0, 3).join(' | ') : 'nessun errore');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
