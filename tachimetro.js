'use strict';
// ============================================================================
//  Night Run · Il contachilometri (v0.264, prima di leggibilita.js, di cui usa legGiri, legLimite e le scelte)
//  In basso al centro, dove prima c'era la mappa a barra (le tappe e la polizia ora stanno nel radar: radar.js).
//  Una plancia di vetro scuro a forma di cupola con le ali, disegnata a codice su una tela sua alla risoluzione vera
//  dello schermo (fuori dallo zoom della strada):
//  - arco dei giri a LED (TACH.seg segmenti) che va dal ghiaccio al bianco, all'ambra e al rosso della zona rossa; la tacca
//    del limitatore, i numeri delle migliaia, la lancetta di luce col picco che resta un attimo;
//  - luci della cambiata: nella zona della cambiata perfetta (come shiftZone di index.html) l'arco lampeggia verde, al
//    limitatore rosso e blu;
//  - velocità grande in corsivo con le cifre spente dietro (come un display vero), KM/H, contachilometri totale dell'auto;
//  - ali (v0.298, Luca: niente più manometrino che cambia grandezza, tutto fisso e in vista): a sinistra il cartello del
//    limite (arancio oltre il limite, rosso quando scatterebbe la multa: legLimite), la benzina tonda che si riempie dal
//    basso, acqua e olio; a destra pressione dell'olio, scarico (turbina col turbo) e, col turbo, la pressione; in fondo a
//    destra la marcia nel suo riquadro (leva P R N D S col cambio automatico). Posti in TACH_POSTI, scelta in tachManoPosti;
//  - spie (v0.277): due mensole di vetro sopra le ali. A sinistra freccia, motore, olio, temperatura, batteria, freni,
//    gomme (stesse regole delle spie del quadro: spie() di index.html, via nightRun.tachSpie); a destra TRC, ABS, launch
//    armato, anabbaglianti, abbaglianti, freccia. Autonomia accanto ai litri, ora del gioco accanto al contachilometri;
//  - accendendo il quadro i LED fanno il giro di prova e le spie si accendono tutte (prova delle lampade); a quadro spento
//    la plancia si spegne;
//  - il bordo prende la luce del colore della tua auto.
//  Si vede quando si vedeva il contachilometri digitale (Impostazioni → Grafica → Contachilometri: «nuovo», o «tutti e
//  due»; tasto J), solo sul computer. La grandezza segue «Grandezza radar e km/h». Parte statica (vetro, LED spenti,
//  numeri) in una tela d'appoggio rifatta solo quando cambia la misura, il limitatore o lo stile.
//  Pure e provate in test/tachimetro.test.js: tachScala, tachLed, tachColore, tachBenzina, tachSpie, tachAutonomia.
// ============================================================================
const TACH = {
  W: 760, H: 156,                     // unità logiche della plancia (larga e bassa: lascia libera la strada)
  larghezza: [520, 0.37, 780],        // px: minimo, frazione della larghezza della strada, massimo
  seg: 48,                            // LED dell'arco
  a0: Math.PI * 1.13, a1: Math.PI * 1.87,   // l'arco: da sinistra in basso a destra in basso passando sopra
  prova: 1.5,                         // s del giro di prova all'accensione
  picco: 0.9,                         // s che il picco dei giri resta acceso
  misura: 400,                        // ms tra una misura e l'altra della posizione
  riflesso: 8,                        // s tra un riflesso sul vetro e l'altro
  su: 40,                             // unità sopra la plancia per le mensole delle spie (v0.277)
  spieMs: 200,                        // ms tra una lettura delle spie e l'altra
};
// le spie delle mensole: x in unità della plancia, tipo di disegno (icona di HudPro.spia, testo, faro, freccia)
const TACH_SPIE = [
  { id: 'frecciaS', x: 52, tipo: 'freccia', dir: 1, col: '#3dff6e' },
  { id: 'motore', x: 78, tipo: 'icona', col: '#ffb000' },
  { id: 'olio', x: 103, tipo: 'icona', col: '#ff3a24' },
  { id: 'temp', x: 127, tipo: 'icona', col: '#ff3a24' },
  { id: 'turbo', x: 151, tipo: 'icona', col: '#ffb000' },   // turbina rovente o stanca (salute.js, v0.292)
  { id: 'batteria', x: 175, tipo: 'icona', col: '#ff3a24' },
  { id: 'freni', x: 199, tipo: 'icona', col: '#ff3a24' },
  { id: 'gomme', x: 222, tipo: 'icona', col: '#ffb000' },
  { id: 'trc', x: 548, tipo: 'testo', testo: 'TRC', col: '#ffb000' },
  { id: 'abs', x: 580, tipo: 'testo', testo: 'ABS', col: '#ffb000' },
  { id: 'launch', x: 612, tipo: 'testo', testo: 'L/C', col: '#2ee6ff' },
  { id: 'anabbaglianti', x: 642, tipo: 'faro', col: '#3dff6e' },
  { id: 'abbaglianti', x: 672, tipo: 'faro', alto: true, col: '#4f8bff' },
  { id: 'frecciaD', x: 706, tipo: 'freccia', dir: -1, col: '#3dff6e' },
];

// fondo scala dei giri: il limitatore più un po', arrotondato alle mille sopra (almeno 6.000)
function tachScala(lim) {
  return Math.max(6000, Math.ceil(((lim || 7000) + 500) / 1000) * 1000);
}
// quanti LED accesi (0..n) per i giri, sul fondo scala
function tachLed(rpm, max, n = TACH.seg) {
  return Math.max(0, Math.min(n, Math.round((rpm / max) * n)));
}
// colore del LED i-esimo: f = frazione dell'arco, rosso = dove comincia la zona rossa (frazione)
function tachColore(f, rosso) {
  if (f >= rosso) return '#ff2f45';
  if (f >= rosso - 0.12) return '#ffb02e';
  if (f >= 0.45) return '#f4f8ff';
  return '#5fe3ff';
}
// la benzina a tacche: { tacche accese su n, litri, riserva }
function tachBenzina(fuel, tank, n = 10) {
  const l = Math.max(0, (fuel || 0) * (tank || 50));
  return { on: Math.max(0, Math.min(n, Math.ceil((fuel || 0) * n - 0.001))), litri: l, riserva: l < 15 };
}
// quali spie sono accese: d = { lit, prova, lampeggio, spie (di spie() in index.html), tc, abs, launch, luci 0-2, flash,
// freccia 'L'|'R'|null, frecciaOn }. Torna { id: vero/falso } per ogni voce di TACH_SPIE.
function tachSpie(d) {
  const on = {};
  if (!d || !d.lit) { for (const s of TACH_SPIE) on[s.id] = false; return on; }
  if (d.prova) { for (const s of TACH_SPIE) on[s.id] = true; return on; }
  const q = {}; for (const s of d.spie || []) q[s.id] = !!s.on && (!s.blink || !!d.lampeggio);
  for (const id of ['motore', 'olio', 'temp', 'turbo', 'batteria', 'freni', 'gomme']) on[id] = !!q[id];
  on.trc = !!d.tc; on.abs = !!d.abs; on.launch = !!d.launch;
  on.anabbaglianti = (d.luci ?? 1) > 0; on.abbaglianti = d.luci === 2 || !!d.flash;
  on.frecciaS = d.freccia === 'L' && !!d.frecciaOn; on.frecciaD = d.freccia === 'R' && !!d.frecciaOn;
  return on;
}
// i manometrini delle ali (v0.292, salute.js; fissi dalla v0.298): scale e nomi
const TACH_MANO = {
  boost: { nome: 'TURBO', unita: 'BAR', min: -1, max: 2.4, rosso: null, dec: 2 },
  // v0.300 (Luca: «entro i 95 deve essere normale»): scala come i quadri veri, con la temperatura giusta a metà e un tratto
  // largo intorno (punti = [valore, frazione]); fino a «caldo» la lancetta è azzurra, poi ambra, dal «rosso» rossa
  acqua: { nome: 'ACQUA', unita: '°C', min: 40, max: 130, freddo: 70, caldo: 104, rosso: 112, dec: 0, punti: [[40, 0], [70, 0.2], [85, 0.44], [95, 0.56], [104, 0.7], [112, 0.82], [130, 1]] },
  olioT: { nome: 'OLIO', unita: '°C', min: 40, max: 150, freddo: 75, caldo: 122, rosso: 130, dec: 0, punti: [[40, 0], [80, 0.28], [100, 0.46], [112, 0.56], [122, 0.7], [130, 0.8], [150, 1]] },
  oilP: { nome: 'P. OLIO', unita: 'BAR', min: 0, max: 6, rosso: null, basso: 0.8, dec: 1 },
  // v0.301: una turbina sta bene fino a ~950 °C (a tavoletta un turbo di serie sta sugli 850), sopra i 1000 continui si rovina
  egt: { nome: 'SCARICO', nomeTurbo: 'TURBINA', unita: '°C', min: 100, max: 1150, caldo: 950, rosso: 1000, dec: 0, punti: [[100, 0], [500, 0.3], [850, 0.6], [950, 0.74], [1000, 0.82], [1150, 1]] },
  spegni: 0.38, accendi: 0.55,        // s del cambio di grandezza: lo schermino si spegne piano e si riaccende con quella nuova (v0.293)
  lancetta: 3.2,                      // quanto in fretta la lancetta raggiunge il valore (più basso = più morbida)
};
// frazione 0-1 della scala per la lancetta di un manometrino (boost: fondo scala dalla pressione del turbo)
function tachManoFraz(id, v, tune) {
  const M = TACH_MANO[id] || TACH_MANO.acqua, tm = (tune && tune.max) || 1;
  if (M.punti) {
    const P = M.punti; if (v <= P[0][0]) return 0;
    for (let i = 1; i < P.length; i++) if (v <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (v - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
    return 1;
  }
  const max = id === 'boost' ? Math.max(0.6, tm * 1.35) : M.max;
  return Math.max(0, Math.min(1, (v - M.min) / (max - M.min)));
}
// un passo di un manometrino (v0.293): slot = { id, nuovo, t0, f } che si porta dietro; voluto = grandezza da mostrare,
// fraz = dove deve stare la lancetta, prova = 0-1 del giro di prova all'accensione (o <0). Al giro di prova la lancetta
// va da 0 al massimo e torna a 0 come i giri, poi sale morbida al valore; cambiando grandezza lo schermino si spegne
// (luce → 0), la lancetta torna a 0, si riaccende con la nuova e la lancetta risale. Torna { id, luce, f }
function tachManoPasso(slot, voluto, t, dt, fraz, prova) {
  if (slot.id === undefined || slot.id === null) { slot.id = voluto; slot.f = 0; slot.t0 = -9; }
  if (voluto !== slot.id && slot.t0 < 0) { slot.t0 = t; }
  slot.nuovo = voluto;
  let luce = 1;
  if (slot.t0 >= 0) {
    const e = t - slot.t0, liscio = (q) => q * q * (3 - 2 * q);
    if (e < TACH_MANO.spegni) { luce = 1 - liscio(e / TACH_MANO.spegni); slot.f *= Math.max(0, 1 - dt * 6); }
    else {
      if (slot.id !== slot.nuovo) { slot.id = slot.nuovo; slot.f = 0; }
      const q = Math.min(1, (e - TACH_MANO.spegni) / TACH_MANO.accendi); luce = liscio(q);
      if (q >= 1) { slot.t0 = -9; if (slot.id !== voluto) slot.t0 = t; }
    }
  }
  if (prova >= 0) slot.f = Math.sin(Math.PI * Math.min(1, prova));
  else if (slot.t0 < 0 || t - slot.t0 >= TACH_MANO.spegni) slot.f += (fraz - slot.f) * Math.min(1, dt * TACH_MANO.lancetta);
  return { id: slot.id, luce, f: slot.f };
}
// v0.298 (Luca): i manometrini sono tutti fissi e sempre in vista, ognuno al suo posto (niente più rotazione):
// a sinistra acqua e olio accanto alla benzina, a destra pressione dell'olio, scarico/turbina e, col turbo, la pressione.
// Coi guai lampeggia il manometrino della grandezza che sta andando storta. Torna { sx: [{ id, x }], dx: [{ id, x }] }
const TACH_POSTI = { y: 129, limite: 58, benzina: 108, sx: [160, 207], dx: [536, 587, 638], dxSenzaTurbo: [556, 616], marcia: { x: 700, y0: 100, w: 56, h: 52 } };
function tachManoPosti(turbo) {
  const P = TACH_POSTI, dxId = turbo ? ['oilP', 'egt', 'boost'] : ['oilP', 'egt'], dxX = turbo ? P.dx : P.dxSenzaTurbo;
  return { sx: ['acqua', 'olioT'].map((id, i) => ({ id, x: P.sx[i] })), dx: dxId.map((id, i) => ({ id, x: dxX[i] })) };
}
// la riga sotto la benzina: litri e, se si sa, quanti km ci fai
function tachAutonomia(litri, riserva, km) {
  const l = Math.round(litri) + ' L', a = km !== null && km !== undefined && isFinite(km) ? ' · ' + Math.round(Math.max(0, km)) + ' KM' : '';
  return (riserva ? (a ? 'RIS. ' : 'RISERVA · ') : '') + l + a;
}

(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const HTML = document.documentElement, $ = (id) => document.getElementById(id);
  const radio = $('radioBtn'), hud = radio && radio.parentElement;
  if (!hud) return;

  const cv = document.createElement('canvas'); cv.id = 'tachimetro'; cv.className = 'nr-tachimetro'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:50%;bottom:2px;transform:translateX(-50%);pointer-events:none;z-index:3;display:none';
  hud.appendChild(cv);
  const cx = cv.getContext('2d');
  const css = document.createElement('style');
  css.textContent = 'body.buio #tachimetro{opacity:0!important;transition:opacity 1.2s}';
  document.head.appendChild(css);

  let W = 0, Hh = 0, k = 1, dpr = 1, base = null, baseKey = '', misT = 0, strada = 0, ultimo = 0;
  let panico = 0, benzinaV = 0; const sevS = {}, slotM = {};
  let accT = -9, accPrima = false, picco = 0, piccoT = 0, rpmV = 0, vV = 0, boostV = 0, marciaPrima = '', marciaT = -9, limPrima, limCambioT = -9;

  // la strada si sta disegnando? lo dice il radar, chiamato a ogni fotogramma (come in leggibilita.js)
  if (typeof Street2D !== 'undefined') {
    const P = Street2D.prototype, prima = P.drawLaneRadar;
    P.drawLaneRadar = function (...a) { if (window.nightRun && this === window.nightRun.view2d) strada = performance.now(); return prima.apply(this, a); };
  }

  const calmo = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const pix = () => HTML.classList.contains('pixel') && !HTML.classList.contains('classico');
  const F = {
    num: () => (pix() ? '"VT323", monospace' : '"Russo One", "Saira Stencil One", "Arial Black", sans-serif'),
    mono: () => (pix() ? '"VT323", monospace' : '"Share Tech Mono", ui-monospace, monospace'),
    lab: () => (pix() ? '"Silkscreen", monospace' : '"Barlow Semi Condensed", "Share Tech Mono", sans-serif'),
  };
  // geometria in unità logiche
  const G = { cx: 380, cy: 176, R: 158, ali: 96 };

  let tachOcc = '';
  function misura() {
    const h = hud.getBoundingClientRect();
    const sc = (window.NightRadar && NightRadar.scala) || 1;
    const w = Math.round(Math.max(TACH.larghezza[0], Math.min(TACH.larghezza[2], h.width * TACH.larghezza[1])) * Math.min(1.15, sc));
    const hh = Math.round(w * (TACH.H + TACH.su) / TACH.W);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w !== W || hh !== Hh) { W = w; Hh = hh; cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); cv.style.width = w + 'px'; cv.style.height = hh + 'px'; baseKey = ''; }
    k = W / TACH.W;
  }

  // il contorno della plancia: ali basse ai lati e la cupola al centro
  function sagoma(g, inset = 0) {
    const { cx: X, cy: Y, R, ali } = G, r = R - inset, yA = ali + inset;
    const dy = Y - yA, dx = Math.sqrt(Math.max(0, r * r - dy * dy)), aL = Math.atan2(yA - Y, -dx), aR = Math.atan2(yA - Y, dx);
    g.beginPath();
    g.moveTo(6 + inset, TACH.H - inset);
    g.lineTo(30 + inset, yA + 6);
    g.quadraticCurveTo(34 + inset, yA, 44 + inset, yA);
    g.lineTo(X - dx - 18, yA);
    g.quadraticCurveTo(X - dx - 4, yA, X - dx + 2, yA - 4);
    g.arc(X, Y, r, aL - 0.02, aR + 0.02);
    g.quadraticCurveTo(X + dx + 4, yA, X + dx + 18, yA);
    g.lineTo(TACH.W - 44 - inset, yA);
    g.quadraticCurveTo(TACH.W - 34 - inset, yA, TACH.W - 30 - inset, yA + 6);
    g.lineTo(TACH.W - 6 - inset, TACH.H - inset);
    g.closePath();
  }
  const ang = (f) => TACH.a0 + (TACH.a1 - TACH.a0) * f;
  const RL = 140, RL2 = 128;                       // raggi esterno e interno dei LED

  // ---- la parte ferma: vetro, LED spenti, numeri, cornici delle ali
  function disegnaBase(lim, accento) {
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    const g = c.getContext('2d'); g.setTransform(dpr * k, 0, 0, dpr * k, 0, dpr * k * TACH.su);
    const max = tachScala(lim), rosso = lim / max;
    // le mensole delle spie, dietro alla plancia (il fondo lo copre l'ala), con le spie spente
    for (const [x0, x1] of [[36, 238], [522, 724]]) {
      g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 2; mensola(g, x0, x1); g.fillStyle = '#07080d'; g.fill(); g.restore();
      const gr0 = g.createLinearGradient(0, 60, 0, 100); gr0.addColorStop(0, 'rgba(32,34,50,.97)'); gr0.addColorStop(1, 'rgba(12,13,22,.98)');
      mensola(g, x0, x1); g.fillStyle = gr0; g.fill();
      const fb = g.createLinearGradient(x0, 0, x1, 0); fb.addColorStop(0, accento + '22'); fb.addColorStop(0.5, 'rgba(255,236,210,.45)'); fb.addColorStop(1, accento + '22');
      g.lineWidth = 1.2; g.strokeStyle = fb; g.stroke();
    }
    for (const sp of TACH_SPIE) spia(g, sp, false);
    // ombra sotto
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.shadowOffsetY = 4; sagoma(g); g.fillStyle = '#07080d'; g.fill(); g.restore();
    // vetro scuro con la luce che viene dall'alto
    sagoma(g);
    let gr = g.createLinearGradient(0, 10, 0, TACH.H);
    gr.addColorStop(0, 'rgba(34,36,52,.97)'); gr.addColorStop(0.45, 'rgba(14,15,24,.97)'); gr.addColorStop(1, 'rgba(6,6,11,.98)');
    g.fillStyle = gr; g.fill();
    // trama di fibra di carbonio sulle ali
    g.save(); sagoma(g); g.clip();
    g.globalAlpha = 0.07; g.fillStyle = '#9aa3c0';
    for (let y = 0; y < TACH.H; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < TACH.W; x += 4) g.fillRect(x, y, 2, 2);
    g.globalAlpha = 1;
    // vignettatura al centro (dove stanno i numeri)
    gr = g.createRadialGradient(G.cx, 118, 10, G.cx, 118, 150);
    gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, TACH.W, TACH.H);
    // riflesso obliquo sul vetro
    gr = g.createLinearGradient(160, 0, 300, 120);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(180, 0); g.lineTo(250, 0); g.lineTo(140, TACH.H); g.lineTo(70, TACH.H); g.closePath(); g.fill();
    g.restore();
    // bordo: filo chiaro sopra, colore dell'auto ai lati
    sagoma(g, 0.5);
    gr = g.createLinearGradient(0, 0, TACH.W, 0);
    gr.addColorStop(0, accento + '00'); gr.addColorStop(0.18, accento + 'cc'); gr.addColorStop(0.5, 'rgba(255,236,210,.85)'); gr.addColorStop(0.82, accento + 'cc'); gr.addColorStop(1, accento + '00');
    g.lineWidth = 1.6; g.strokeStyle = gr; g.stroke();
    sagoma(g, 3); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.06)'; g.stroke();
    // binario dei LED e LED spenti
    g.lineWidth = RL - RL2 + 6; g.strokeStyle = 'rgba(0,0,0,.55)';
    g.beginPath(); g.arc(G.cx, G.cy, (RL + RL2) / 2, ang(0) - 0.02, ang(1) + 0.02); g.stroke();
    for (let i = 0; i < TACH.seg; i++) {
      const f = (i + 0.5) / TACH.seg, col = tachColore(f, rosso);
      led(g, i, col, 0.13);
    }
    // binario dell'alone della velocità (fuori dai LED)
    g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,255,255,.06)';
    g.beginPath(); g.arc(G.cx, G.cy, RL + 10, ang(0), ang(1)); g.stroke();
    // zona rossa: filo rosso all'esterno
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,47,69,.8)';
    g.beginPath(); g.arc(G.cx, G.cy, RL + 5, ang(rosso), ang(1)); g.stroke();
    // tacche e numeri delle migliaia
    g.font = `400 11px ${F.num()}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let m = 0; m <= max; m += 1000) {
      const f = m / max, a = ang(f), r1 = RL2 - 4, r2 = RL2 - (m % 2000 ? 7 : 10);
      g.strokeStyle = f >= rosso ? '#ff4d5e' : 'rgba(230,226,240,.6)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(G.cx + Math.cos(a) * r1, G.cy + Math.sin(a) * r1); g.lineTo(G.cx + Math.cos(a) * r2, G.cy + Math.sin(a) * r2); g.stroke();
      const nx = G.cx + Math.cos(a) * (RL2 - 19);
      g.fillStyle = f >= rosso ? '#ff5d6c' : Math.abs(nx - G.cx) < 60 ? 'rgba(225,220,236,.32)' : 'rgba(225,220,236,.78)';   // dietro la velocità: più tenui
      g.fillText(String(m / 1000), G.cx + Math.cos(a) * (RL2 - 19), G.cy + Math.sin(a) * (RL2 - 19));
    }
    for (let m = 500; m < max; m += 1000) {
      const a = ang(m / max); g.strokeStyle = 'rgba(230,226,240,.28)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(G.cx + Math.cos(a) * (RL2 - 4), G.cy + Math.sin(a) * (RL2 - 4)); g.lineTo(G.cx + Math.cos(a) * (RL2 - 6.5), G.cy + Math.sin(a) * (RL2 - 6.5)); g.stroke();
    }
    // le cifre spente dietro alla velocità
    g.save(); g.translate(G.cx, 104); g.transform(1, 0, -0.14, 1, 0, 0);
    g.font = `400 54px ${F.num()}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(255,255,255,.045)'; g.fillText('888', 0, 0);
    g.restore();
    g.font = `700 9px ${F.lab()}`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,190,110,.75)'; g.fillText('KM/H', G.cx, 116);
    // linea sottile sotto la velocità
    gr = g.createLinearGradient(G.cx - 70, 0, G.cx + 70, 0);
    gr.addColorStop(0, 'rgba(255,176,60,0)'); gr.addColorStop(0.5, 'rgba(255,176,60,.5)'); gr.addColorStop(1, 'rgba(255,176,60,0)');
    g.fillStyle = gr; g.fillRect(G.cx - 70, 124, 140, 1);
    // ali (v0.298): un filo sottile sotto i manometrini e il riquadro della marcia
    const filo = (x0, x1, col) => { const f = g.createLinearGradient(x0, 0, x1, 0); f.addColorStop(0, col + '00'); f.addColorStop(0.5, col + '88'); f.addColorStop(1, col + '00'); g.fillStyle = f; g.fillRect(x0, 103, x1 - x0, 1.2); };
    filo(86, 232, '#7dffb0'); filo(526, 664, '#8f9bff');
    const M = TACH_POSTI.marcia, mx0 = M.x - M.w / 2;
    g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8; g.shadowOffsetY = 2;
    g.beginPath(); g.roundRect ? g.roundRect(mx0, M.y0, M.w, M.h, 7) : g.rect(mx0, M.y0, M.w, M.h);
    const gm = g.createLinearGradient(0, M.y0, 0, M.y0 + M.h); gm.addColorStop(0, 'rgba(2,2,6,.92)'); gm.addColorStop(1, 'rgba(14,14,22,.92)');
    g.fillStyle = gm; g.fill(); g.restore();
    g.beginPath(); g.roundRect ? g.roundRect(mx0 + 0.5, M.y0 + 0.5, M.w - 1, M.h - 1, 7) : g.rect(mx0, M.y0, M.w, M.h);
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.1)'; g.stroke();
    // cifra spenta dietro e righe di scansione, come un display
    g.font = `400 38px ${F.num()}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(255,255,255,.045)'; g.fillText('8', M.x, M.y0 + M.h - 7);
    g.fillStyle = 'rgba(255,255,255,.025)'; for (let y = M.y0 + 15; y < M.y0 + M.h - 3; y += 2) g.fillRect(mx0 + 4, y, M.w - 8, 0.7);
    // tacche agli angoli
    g.strokeStyle = accento + 'aa'; g.lineWidth = 1.4; g.lineCap = 'round';
    for (const [cx0, cy0, sx, sy] of [[mx0 + 3, M.y0 + 3, 1, 1], [mx0 + M.w - 3, M.y0 + 3, -1, 1], [mx0 + 3, M.y0 + M.h - 3, 1, -1], [mx0 + M.w - 3, M.y0 + M.h - 3, -1, -1]]) {
      g.beginPath(); g.moveTo(cx0 + 6 * sx, cy0); g.lineTo(cx0, cy0); g.lineTo(cx0, cy0 + 6 * sy); g.stroke();
    }
    return c;
  }
  // un LED dell'arco: trapezio sottile
  function led(g, i, col, alpha) {
    const s = (TACH.a1 - TACH.a0) / TACH.seg, a = TACH.a0 + s * i + s * 0.16, b = TACH.a0 + s * (i + 1) - s * 0.16;
    g.globalAlpha = alpha; g.fillStyle = col;
    g.beginPath(); g.arc(G.cx, G.cy, RL, a, b); g.arc(G.cx, G.cy, RL2, b, a, true); g.closePath(); g.fill();
    g.globalAlpha = 1;
  }
  // una mensola di vetro sopra un'ala (y da 60 a 100: sotto la copre l'ala)
  function mensola(g, x0, x1) {
    g.beginPath(); g.moveTo(x0, 100); g.lineTo(x0 + 10, 64); g.quadraticCurveTo(x0 + 12, 60, x0 + 18, 60);
    g.lineTo(x1 - 18, 60); g.quadraticCurveTo(x1 - 12, 60, x1 - 10, 64); g.lineTo(x1, 100); g.closePath();
  }
  // una spia delle mensole, accesa o spenta, centrata a y 79
  const SPENTA = 'rgba(255,255,255,.085)';
  function spia(g, sp, on) {
    const col = on ? sp.col : SPENTA, y = 79;
    if (sp.tipo === 'icona') { if (window.HudPro && HudPro.spia) HudPro.spia(g, sp.id, sp.x, y, 7.5, col, on); return; }
    g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.3; g.lineCap = 'round'; g.lineJoin = 'round';
    if (on) { g.shadowColor = sp.col; g.shadowBlur = 7; }
    if (sp.tipo === 'testo') {
      g.font = `700 10px ${F.lab()}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 1.2; g.beginPath(); g.roundRect ? g.roundRect(sp.x - 13, y - 7, 26, 14, 4) : g.rect(sp.x - 13, y - 7, 26, 14); g.stroke();
      g.fillText(sp.testo, sp.x, y + 0.5);
    } else if (sp.tipo === 'faro') {
      g.translate(sp.x, y);
      g.beginPath(); g.moveTo(-1, -6); g.quadraticCurveTo(-9, 0, -1, 6); g.closePath(); g.stroke();
      for (const r of [-4, 0, 4]) { g.beginPath(); g.moveTo(2, r); g.lineTo(9, sp.alto ? r : r + 2.5); g.stroke(); }
    } else if (sp.tipo === 'freccia') {
      g.translate(sp.x, y); g.scale(sp.dir * 0.8, 0.8);
      g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -8); g.lineTo(0, -3.5); g.lineTo(9, -3.5); g.lineTo(9, 3.5); g.lineTo(0, 3.5); g.lineTo(0, 8); g.closePath(); g.fill();
    }
    g.restore();
  }

  // un manometrino rotondo (arco di 270°): nome sopra, valore sotto. sev 0-1 = allarme: il bordo passa dall'ambra al
  // rosso e lampeggia sempre più in fretta, in mezzo il triangolo di pericolo; il passaggio da calmo ad allarme è graduale
  const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
  function manometro(x, y, id, v, sev, turbo, tune, t, acceso, f, luce) {
    const M = TACH_MANO[id] || TACH_MANO.acqua, r = 15;
    const max = id === 'boost' ? Math.max(0.6, ((tune && tune.max) || 1) * 1.35) : M.max;
    const rosso = id === 'boost' ? ((tune && tune.max) || 1) * 1.15 : M.rosso;
    // lo schermino: mentre si riaccende sfarfalla appena, come un piccolo display
    const lu = luce >= 1 ? 1 : Math.max(0, luce * (0.88 + 0.12 * Math.sin(t * 47)));
    sev *= lu; const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, aa = (q) => a0 + (a1 - a0) * q;
    const lamp = sev > 0.02 ? 0.5 + 0.5 * Math.sin(t * (4 + 14 * sev)) : 0;
    const allC = sev < 0.5 ? mix([255, 190, 60], [255, 120, 40], sev * 2) : mix([255, 120, 40], [255, 36, 36], (sev - 0.5) * 2);
    const allS = `rgb(${allC[0]},${allC[1]},${allC[2]})`;
    cx.save();
    // fondo e, in allarme, il bordo che lampeggia
    cx.beginPath(); cx.arc(x, y, r + 3, 0, Math.PI * 2); cx.fillStyle = 'rgba(4,5,10,.55)'; cx.fill();
    cx.globalAlpha *= 0.06 + 0.94 * lu;
    if (sev > 0.02) { cx.shadowColor = allS; cx.shadowBlur = 4 + 12 * sev * lamp; cx.lineWidth = 1.2 + 1.4 * sev; cx.strokeStyle = `rgba(${allC[0]},${allC[1]},${allC[2]},${0.35 + 0.65 * lamp})`; cx.stroke(); cx.shadowBlur = 0; }
    // scala, zona rossa, arco del valore
    cx.lineCap = 'round'; cx.lineWidth = 3;
    cx.beginPath(); cx.arc(x, y, r, a0, a1); cx.strokeStyle = 'rgba(255,255,255,.09)'; cx.stroke();
    if (rosso !== null && rosso !== undefined) { const fr = tachManoFraz(id, rosso, tune); cx.beginPath(); cx.arc(x, y, r, aa(fr), a1); cx.strokeStyle = 'rgba(255,60,60,.35)'; cx.stroke(); }
    if (M.caldo) { cx.beginPath(); cx.arc(x, y, r, aa(tachManoFraz(id, M.caldo, tune)), aa(tachManoFraz(id, rosso, tune))); cx.strokeStyle = 'rgba(255,180,70,.22)'; cx.stroke(); }
    if (M.basso) { const fb = (M.basso - M.min) / (max - M.min); cx.beginPath(); cx.arc(x, y, r, a0, aa(fb)); cx.strokeStyle = 'rgba(255,60,60,.35)'; cx.stroke(); }
    if (acceso && f > 0.004) {
      const inRosso = (rosso !== null && rosso !== undefined && v >= rosso) || (M.basso && v < M.basso && id === 'oilP' && v > 0.05);
      const cn = inRosso ? '#ff4d4d' : M.caldo && v >= M.caldo ? '#ffb347' : M.freddo && v < M.freddo ? '#4d7dff' : id === 'boost' ? '#b38bff' : '#2ee6ff';   // freddo: blu (v0.301)
      cx.beginPath(); cx.arc(x, y, r, a0, aa(f)); cx.strokeStyle = sev > 0.02 ? allS : cn; cx.shadowColor = cx.strokeStyle; cx.shadowBlur = 6; cx.stroke(); cx.shadowBlur = 0;
    }
    // lancetta
    const an = aa(f); cx.lineWidth = 1.4; cx.strokeStyle = '#fff6e8';
    cx.beginPath(); cx.moveTo(x + Math.cos(an) * 3, y + Math.sin(an) * 3); cx.lineTo(x + Math.cos(an) * (r - 4), y + Math.sin(an) * (r - 4)); cx.stroke();
    cx.beginPath(); cx.arc(x, y, 2, 0, Math.PI * 2); cx.fillStyle = '#fff6e8'; cx.fill();
    // triangolo di pericolo in mezzo, che lampeggia
    if (sev > 0.02 && lamp > 0.35) {
      cx.globalAlpha *= 0.4 + 0.6 * lamp; cx.fillStyle = allS;
      cx.beginPath(); cx.moveTo(x, y + 3); cx.lineTo(x - 5, y + 12); cx.lineTo(x + 5, y + 12); cx.closePath(); cx.fill();
      cx.fillStyle = '#120808'; cx.fillRect(x - 0.6, y + 6, 1.2, 3.2); cx.fillRect(x - 0.6, y + 10, 1.2, 1.1);
    }
    cx.restore();
    // nome sopra, valore sotto
    cx.save(); cx.globalAlpha *= lu;
    cx.font = `700 8.5px ${F.lab()}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillStyle = sev > 0.02 ? `rgba(${allC[0]},${allC[1]},${allC[2]},${0.6 + 0.4 * lamp})` : 'rgba(200,190,215,.62)';
    cx.fillText(turbo && M.nomeTurbo ? M.nomeTurbo : M.nome, x, y - 21);
    const vt = acceso ? (id === 'boost' && v >= 0 ? '+' : '') + v.toFixed(M.dec).replace('.', ',') : '--';
    cx.font = `400 ${(vt + M.unita).length > 7 ? 9.5 : 10.5}px ${F.mono()}`; cx.fillStyle = sev > 0.5 ? (lamp > 0.5 ? '#ff5a4a' : '#ffd0a0') : 'rgba(225,220,236,.88)';
    cx.fillText(vt + ' ' + M.unita, x, y + 22);
    cx.restore();
  }

  // la benzina tonda (v0.298, Luca): un oblò che si riempie dal basso, col pelo della benzina che ondeggia appena; verde,
  // ambra sotto un quinto, in riserva rosso che lampeggia. Nome sopra, litri sotto (l'autonomia sta nella riga dell'ODO)
  function benzinaTonda(x, y, B, f, acceso, t, blink) {
    const r = 15;
    const col = B.riserva ? (blink ? '#ff4d4d' : '#ff9a3c') : f < 0.2 ? '#ffb43c' : '#5dffa0';
    cx.save();
    cx.beginPath(); cx.arc(x, y, r + 3, 0, Math.PI * 2); cx.fillStyle = 'rgba(4,5,10,.55)'; cx.fill();
    cx.beginPath(); cx.arc(x, y, r - 1.2, 0, Math.PI * 2); cx.save(); cx.clip();
    cx.fillStyle = 'rgba(255,255,255,.035)'; cx.fillRect(x - r, y - r, 2 * r, 2 * r);
    if (f > 0.003) {
      const top = y + r - 2 * r * f, onda = calmo ? 0 : 0.9 * Math.min(1, f * 8) * Math.min(1, (1 - f) * 8);
      const gl = cx.createLinearGradient(0, top, 0, y + r); gl.addColorStop(0, col + 'e6'); gl.addColorStop(1, col + '40');
      cx.beginPath(); cx.moveTo(x - r, y + r);
      for (let q = 0; q <= 12; q++) { const xx = x - r + (2 * r * q) / 12; cx.lineTo(xx, top + Math.sin(t * 2.4 + q * 0.7) * onda); }
      cx.lineTo(x + r, y + r); cx.closePath(); cx.fillStyle = gl; cx.fill();
      cx.globalAlpha *= 0.85; cx.strokeStyle = '#ffffff'; cx.lineWidth = 0.8; cx.beginPath();   // il pelo della benzina
      for (let q = 0; q <= 12; q++) { const xx = x - r + (2 * r * q) / 12, yy = top + Math.sin(t * 2.4 + q * 0.7) * onda; q ? cx.lineTo(xx, yy) : cx.moveTo(xx, yy); }
      cx.stroke();
    }
    cx.restore();
    // anello con le tacche dei quarti a destra, come sulla scala di un serbatoio
    cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.lineWidth = 1.6; cx.strokeStyle = acceso ? col + '88' : 'rgba(255,255,255,.12)';
    if (acceso && B.riserva) { cx.shadowColor = col; cx.shadowBlur = 8; }
    cx.stroke(); cx.shadowBlur = 0;
    cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 1;
    for (const q of [0.25, 0.5, 0.75]) { const yy = y + r - 2 * r * q, dx = Math.sqrt(Math.max(0, r * r - (yy - y) * (yy - y))); cx.beginPath(); cx.moveTo(x + dx - 3.5, yy); cx.lineTo(x + dx - 0.5, yy); cx.stroke(); }
    // la pompa in mezzo
    cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.fillStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 1.1;
    cx.strokeRect(x - 4.5, y - 5, 6, 9); cx.fillRect(x - 3.3, y - 3.8, 3.6, 2.6);
    cx.beginPath(); cx.moveTo(x + 1.5, y - 3.5); cx.lineTo(x + 4.5, y - 1.5); cx.lineTo(x + 4.5, y + 2.5); cx.stroke();
    cx.restore();
    cx.save();
    cx.font = `700 8.5px ${F.lab()}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillStyle = B.riserva ? (blink ? '#ff6b5a' : '#ffb43c') : 'rgba(200,190,215,.62)'; cx.fillText(B.riserva ? 'RISERVA' : 'BENZINA', x, y - 21);
    cx.font = `400 10.5px ${F.mono()}`; cx.fillStyle = B.riserva ? '#ffb43c' : 'rgba(225,220,236,.88)';
    cx.fillText(acceso ? Math.round(B.litri) + ' L' : '--', x, y + 22);
    cx.restore();
  }

  let spieT = 0, spieD = null, autT = 0, autKm = null;
  function disegna(R, sim, game, dt, now) {
    if (now - misT > TACH.misura) { misT = now; misura(); }
    const lim = (sim.P && sim.P.limiter) || 7000, accento = /^#[0-9a-f]{6}$/i.test(game.paintHex || '') ? game.paintHex : '#ff8a3a';
    const key = [W, Hh, dpr, lim, accento, pix()].join('|');
    if (key !== baseKey) { base = disegnaBase(lim, accento); baseKey = key; }
    const t = now / 1000, acceso = !!sim.ign, max = tachScala(lim), rosso = lim / max;
    // giro di prova all'accensione
    if (acceso && !accPrima) accT = t;
    accPrima = acceso;
    const pr = t - accT < TACH.prova ? (t - accT) / TACH.prova : -1;
    const rpmVero = acceso ? sim.rpm || 0 : 0;
    rpmV += (rpmVero - rpmV) * Math.min(1, dt * 22);
    const rpm = pr >= 0 ? max * Math.sin(Math.PI * Math.min(1, pr)) : rpmV;
    if (rpm >= picco || t - piccoT > TACH.picco) { if (rpm >= picco) piccoT = t; picco = rpm >= picco ? rpm : Math.max(rpm, picco - max * dt * 1.6); }
    const kmh = Math.abs(sim.v || 0) * 3.6; vV += (kmh - vV) * Math.min(1, dt * 12);
    const zona = typeof legGiri === 'function' ? legGiri(rpmVero, lim, acceso && sim.cut === 2).zona : 'normale';
    const blink = Math.floor(t * 14) % 2;

    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    cx.drawImage(base, 0, 0);
    cx.setTransform(dpr * k, 0, 0, dpr * k, 0, dpr * k * TACH.su);
    if (!acceso) cx.globalAlpha = 0.72;
    // ---- le spie delle mensole
    if (now - spieT > TACH.spieMs || !spieD) { spieT = now; try { spieD = R.tachSpie ? R.tachSpie() : { spie: [] }; } catch (e) { spieD = { spie: [] }; } }
    const accese = tachSpie({ lit: acceso, prova: pr >= 0, lampeggio: Math.floor(t * 3) % 2 === 0, spie: spieD.spie, tc: !!sim.tcAct, abs: !!sim.abs,
      launch: !!sim.launchArmed, luci: spieD.luci, flash: spieD.flash, freccia: game.signal ? game.signal.dir : null, frecciaOn: Math.floor(now / 333) % 2 === 0 });
    for (const sp of TACH_SPIE) if (accese[sp.id]) spia(cx, sp, true);

    // ---- la luce dei LED accesi che si riflette sul vetro dietro i numeri
    const n0 = tachLed(rpm, max);
    if (n0 > 0) {
      const cl = tachColore(Math.max(0, n0 - 0.5) / TACH.seg, rosso), wash = cx.createRadialGradient(G.cx, 96, 6, G.cx, 96, 128);
      wash.addColorStop(0, cl + Math.round(10 + 34 * n0 / TACH.seg).toString(16).padStart(2, '0')); wash.addColorStop(1, cl + '00');
      cx.fillStyle = wash; cx.beginPath(); cx.arc(G.cx, G.cy, RL2 - 2, Math.PI, 0); cx.fill();
    }
    // ---- LED accesi (una passata col bagliore per colore)
    const n = n0, cambia = pr < 0 && zona === 'cambia' && sim.gear > 0, taglio = pr < 0 && zona === 'taglio';
    const colori = {};
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / TACH.seg;
      let c = tachColore(f, rosso);
      if (cambia) c = blink ? '#7dff5a' : '#d8ffc0';
      if (taglio) c = blink ? '#ff2f45' : '#4f7bff';
      (colori[c] || (colori[c] = [])).push(i);
    }
    for (const c in colori) {
      cx.save(); cx.shadowColor = c; cx.shadowBlur = 9;
      for (const i of colori[c]) led(cx, i, c, 1);
      cx.restore();
    }
    // picco: un LED che resta acceso
    const ip = Math.min(TACH.seg - 1, tachLed(picco, max) - 1);
    if (ip >= n && ip >= 0) led(cx, ip, tachColore((ip + 0.5) / TACH.seg, rosso), 0.75);
    // lancetta di luce: un filo bianco che entra verso il centro
    if (acceso && rpm > 30) {
      const a = ang(Math.min(1, rpm / max)), x1 = G.cx + Math.cos(a) * (RL + 4), y1 = G.cy + Math.sin(a) * (RL + 4), x2 = G.cx + Math.cos(a) * (RL2 - 12), y2 = G.cy + Math.sin(a) * (RL2 - 12);
      cx.save(); cx.shadowColor = '#fff'; cx.shadowBlur = 8; cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); cx.restore();
    }
    // alone della velocità: filo fuori dai LED, dall'ambra al colore della tua auto, fino a 300 km/h
    const fv = Math.max(0, Math.min(1, (pr >= 0 ? rpm / max : vV / 300)));
    if (fv > 0.004) {
      const p0 = G.cx + Math.cos(ang(0)) * (RL + 10), p1 = G.cx + Math.cos(ang(1)) * (RL + 10), gs = cx.createLinearGradient(p0, 0, p1, 0);
      gs.addColorStop(0, '#ffb347'); gs.addColorStop(1, accento);
      cx.save(); cx.shadowColor = accento; cx.shadowBlur = 8; cx.strokeStyle = gs; cx.lineWidth = 2.4; cx.lineCap = 'round';
      cx.beginPath(); cx.arc(G.cx, G.cy, RL + 10, ang(0), ang(fv)); cx.stroke(); cx.restore();
    }
    // luci della cambiata: puntini sopra la cupola
    if (cambia || taglio) {
      const c = cambia ? '#7dff5a' : blink ? '#ff2f45' : '#4f7bff';
      cx.save(); cx.shadowColor = c; cx.shadowBlur = 12; cx.fillStyle = c;
      for (const dx of [-26, -9, 9, 26]) { cx.beginPath(); cx.arc(G.cx + dx, 30, 3, 0, Math.PI * 2); cx.fill(); }
      cx.restore();
    }

    // ---- velocità
    // il limite del tratto (limiti.js): null = libero; quando cambia il cartello si gonfia per un attimo
    const lim0 = game.speedLimit ? game.speedLimit() : (typeof GAME_SPEED_LIMIT !== 'undefined' ? GAME_SPEED_LIMIT : 130);
    if (lim0 !== limPrima) { if (limPrima !== undefined) limCambioT = t; limPrima = lim0; }
    const limPop = Math.max(0, 1 - (t - limCambioT) / 0.7);
    const L = typeof legLimite === 'function' ? legLimite(Math.round(kmh), lim0) : 0;
    const vTxt = String(Math.round(pr >= 0 ? (rpm / max) * 288 : vV));
    cx.save(); cx.translate(G.cx, 104); cx.transform(1, 0, -0.14, 1, 0, 0);
    cx.font = `400 54px ${F.num()}`; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    const vc = L === 2 ? '#ff6b6b' : L === 1 ? '#ffc56a' : '#fff6e8';
    cx.shadowColor = L === 2 ? 'rgba(255,60,60,.8)' : 'rgba(255,190,120,.45)'; cx.shadowBlur = 14;
    const gv = cx.createLinearGradient(0, -44, 0, 0); gv.addColorStop(0, '#ffffff'); gv.addColorStop(1, vc);
    cx.fillStyle = gv; cx.fillText(vTxt, 0, 0);
    cx.restore();
    // contachilometri dell'auto
    const odo = Math.max(0, game.odo || 0);
    cx.font = `400 10px ${F.mono()}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = 'rgba(205,198,220,.7)';
    const h = typeof game.hour === 'number' && isFinite(game.hour) ? ((game.hour % 24) + 24) % 24 : null;
    const ora = h === null ? '' : String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0') + '  ·  ';
    const aut = autKm !== null && autKm !== undefined && isFinite(autKm) ? '  ·  AUT ' + Math.round(Math.max(0, autKm)) + ' KM' : '';   // v0.298: l'autonomia sta qui
    cx.font = `400 ${aut ? 9 : 10}px ${F.mono()}`;
    cx.fillText(ora + 'ODO ' + odo.toFixed(1).padStart(7, '0').replace('.', ',') + ' KM' + aut, G.cx, 137);

    // ---- ala sinistra: limite e benzina
    const lx = 58, ly = 126, lr = 22 + (L === 2 ? Math.sin(t * 20) * 1.2 : 0) + limPop * limPop * 9;
    cx.save();
    if (L) { cx.shadowColor = L === 2 ? '#ff3b30' : '#ff9a1f'; cx.shadowBlur = 14; }
    else if (limPop > 0) { cx.shadowColor = '#ffd27a'; cx.shadowBlur = 22 * limPop; }
    cx.beginPath(); cx.arc(lx, ly, lr, 0, Math.PI * 2); cx.fillStyle = L === 2 ? (blink ? '#ff3b30' : '#ffefe9') : '#f4f0e6'; cx.fill();
    cx.restore();
    if (lim0 === null) {   // fine dei limiti: cerchio bianco con le righe nere in diagonale, come sull'Autobahn
      cx.save(); cx.beginPath(); cx.arc(lx, ly, lr - 1.5, 0, Math.PI * 2); cx.clip();
      cx.strokeStyle = '#26262c'; cx.lineWidth = 2.2;
      for (let k = -3; k <= 3; k++) { cx.beginPath(); cx.moveTo(lx - lr + k * 5.2, ly + lr); cx.lineTo(lx + lr + k * 5.2, ly - lr); cx.stroke(); }
      cx.restore();
      cx.beginPath(); cx.arc(lx, ly, lr - 0.8, 0, Math.PI * 2); cx.lineWidth = 1.6; cx.strokeStyle = '#b8b2a6'; cx.stroke();
    } else {
      cx.beginPath(); cx.arc(lx, ly, lr - 2.8, 0, Math.PI * 2); cx.lineWidth = 5.4; cx.strokeStyle = L === 1 ? '#ff9a1f' : L === 2 ? '#ffd0cc' : '#d8282b'; cx.stroke();
      cx.font = `400 ${lim0 >= 100 ? 16 : 18}px ${F.num()}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = L === 2 && blink ? '#fff' : '#111';
      cx.fillText(String(lim0), lx, ly + 1);
    }
    const B = tachBenzina(sim.fuel, sim.P && sim.P.tank);
    benzinaV += (Math.max(0, Math.min(1, sim.fuel || 0)) - benzinaV) * Math.min(1, dt * 3);
    benzinaTonda(TACH_POSTI.benzina, TACH_POSTI.y, B, pr >= 0 ? Math.sin(Math.PI * Math.min(1, pr)) : acceso ? benzinaV : 0, acceso, t, blink);
    if (now - autT > 500) { autT = now; try { const c = game.consumption ? game.consumption() : null; autKm = c ? c.range : null; } catch (e) { autKm = null; } }

    // ---- ala destra: marcia e turbo (o acqua)
    const gear = R.gearLabel ? String(R.gearLabel(true)) : String(sim.gear);
    const auto = typeof R.levaNow !== 'undefined' && R.levaNow !== null && R.levaNow !== undefined && /^[PRNDS]/.test(gear);
    const gc = taglio ? '#ff5a4a' : cambia ? '#7dff5a' : '#ffb347';
    if (gear !== marciaPrima) { if (marciaPrima) marciaT = t; marciaPrima = gear; }
    const salto = Math.max(0, 1 - (t - marciaT) / 0.28), sg = 1 + 0.22 * salto * salto;
    // il riquadro della marcia (v0.298): bordo che si accende del colore della marcia, verde alla cambiata, rosso e blu al taglio
    const MQ = TACH_POSTI.marcia, mq0 = MQ.x - MQ.w / 2;
    cx.save(); cx.shadowColor = gc; cx.shadowBlur = (cambia || taglio ? 14 : 6) + 14 * salto;
    cx.beginPath(); cx.roundRect ? cx.roundRect(mq0 + 0.8, MQ.y0 + 0.8, MQ.w - 1.6, MQ.h - 1.6, 7) : cx.rect(mq0, MQ.y0, MQ.w, MQ.h);
    cx.lineWidth = cambia || taglio ? 1.8 : 1.2; cx.strokeStyle = acceso ? gc + (cambia || taglio ? 'ff' : '99') : 'rgba(255,255,255,.12)'; cx.stroke();
    cx.restore();
    cx.save(); cx.shadowColor = gc; cx.shadowBlur = 12 + 18 * salto;
    cx.translate(MQ.x, MQ.y0 + MQ.h - 7); cx.scale(sg, sg);
    cx.font = `400 ${gear.length > 1 ? 30 : 38}px ${F.num()}`; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.fillStyle = salto > 0.6 ? '#fff' : gc;
    cx.fillText(gear.length > 2 ? gear.slice(0, 2) : gear, 0, 0);
    cx.restore();
    cx.font = `700 ${auto ? 8 : 8.5}px ${F.lab()}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = 'rgba(210,200,225,.7)'; cx.fillText(auto ? 'P R N D S' : 'MARCIA', MQ.x, MQ.y0 + 9);
    if (auto) {   // la lettera della leva accesa
      const idx = 'PRNDS'.indexOf(gear[0]);
      if (idx >= 0) { const wl = cx.measureText('P R N D S').width, x0 = MQ.x - wl / 2, step = wl / 4.6; cx.fillStyle = gc; cx.fillRect(x0 + idx * step + 0.5, MQ.y0 + 14, step * 0.55, 1.6); }
    }
    // ---- i manometrini (v0.292; fissi dalla v0.298): coi guai lampeggia quello della grandezza che va storta
    const tune = sim.tune && sim.tune.turbo, turbo = !!(tune && tune.max > 0.05);
    const b = Math.max(-0.9, sim.mapB ?? sim.pipeP ?? 0); boostV += (b - boostV) * Math.min(1, dt * 10);
    const val = { boost: boostV, acqua: sim.waterT || 0, olioT: sim.oilT || 0, oilP: sim.oilP || 0, egt: sim.egt || 0 };
    const prob = acceso && window.NightSalute ? NightSalute.problemi() : [];
    // il «panico»: somma delle gravità, addolcita (sale in fretta, scende piano): fa la transizione calma → allarme
    const somma = prob.reduce((a, q) => a + q.sev, 0) + (prob.length >= 3 ? 0.6 : 0);
    panico += (somma - panico) * Math.min(1, dt * (somma > panico ? 2.2 : 0.6));
    for (const q of prob) sevS[q.id] = sevS[q.id] ?? 0;
    for (const id in sevS) { const q = prob.find((x) => x.id === id); sevS[id] += ((q ? q.sev : 0) - sevS[id]) * Math.min(1, dt * 2.5); }
    const posti = tachManoPosti(turbo);
    for (const m of posti.sx.concat(posti.dx)) {
      const sv = sevS[m.id] || 0;
      if (sv > 0.05) {   // il vetro dietro il manometrino che va storto si scalda di rosso, a ondate
        const pulsa = 0.5 + 0.5 * Math.sin(t * (3 + 6 * sv)), a = Math.min(0.34, 0.12 * sv + 0.18 * sv * pulsa);
        const gw = cx.createRadialGradient(m.x, TACH_POSTI.y, 3, m.x, TACH_POSTI.y, 40); gw.addColorStop(0, `rgba(255,40,30,${a})`); gw.addColorStop(1, 'rgba(255,40,30,0)');
        cx.fillStyle = gw; cx.fillRect(m.x - 40, 96, 80, 60);
      }
      const sl = slotM[m.id] || (slotM[m.id] = {});
      const fz = acceso ? tachManoFraz(m.id, val[m.id], tune) : 0;
      const P = tachManoPasso(sl, m.id, t, dt, fz, acceso ? pr : -1);
      manometro(m.x, TACH_POSTI.y, m.id, val[m.id], sv, turbo, tune, t, acceso, P.f, P.luce);
    }
    if (panico > 0.05) {   // anche la mensola delle spie partecipa: il bordo prende il rosso
      const pulsa = 0.5 + 0.5 * Math.sin(t * (3 + 6 * Math.min(1.5, panico)));
      cx.save(); mensola(cx, 36, 238); cx.lineWidth = 1.6; cx.strokeStyle = `rgba(255,60,40,${Math.min(0.9, 0.25 * panico + 0.35 * panico * pulsa)})`;
      cx.shadowColor = '#ff3020'; cx.shadowBlur = 6 + 8 * Math.min(1, panico); cx.stroke(); cx.restore();
    }
    // un riflesso che attraversa il vetro ogni TACH.riflesso secondi
    const ph = (t % TACH.riflesso) / 1.4;
    if (ph < 1 && !calmo) {
      const xs = -120 + ph * (TACH.W + 240);
      cx.save(); sagoma(cx); cx.clip();
      const gr = cx.createLinearGradient(xs - 60, 0, xs + 60, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.075)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = gr; cx.beginPath(); cx.moveTo(xs - 40, 0); cx.lineTo(xs + 60, 0); cx.lineTo(xs + 10, TACH.H); cx.lineTo(xs - 90, TACH.H); cx.closePath(); cx.fill();
      cx.restore();
    }
    cx.globalAlpha = 1;
  }

  let tPrima = performance.now();
  function passo() {
    requestAnimationFrame(passo);
    const now = performance.now(), dt = Math.min(0.1, (now - tPrima) / 1000); tPrima = now;
    const R = window.nightRun, sim = R && R.sim, g = R && R.game;
    const L = window.NightLeggibilita && NightLeggibilita.scelte;
    const hp = $('hudP'), hg = $('hudG'), strum = (hp && !hp.hidden) || (hg && !hg.hidden);   // tasto J: spegne quadro e contachilometri
    const show = !!((!L || L.tach !== 'vecchio') && !HTML.classList.contains('tdash') && sim && g && !g.inside && now - strada < 200 && strum && !document.body.classList.contains('buio'));
    if ((cv.style.display !== 'none') !== show) cv.style.display = show ? '' : 'none';
    // altezza occupata in basso al centro: il pulsante «Entra» (.enterbtn) ci sta sopra (v0.269)
    const occ = show ? (Hh + 2) + 'px' : '0px';
    if (occ !== tachOcc) { tachOcc = occ; hud.style.setProperty('--tach-h', occ); }
    if (!show) return;
    ultimo = now;
    try { disegna(R, sim, g, dt, now); } catch (err) { console.warn('Contachilometri:', err); cv.style.display = 'none'; window.NightTachimetro.rotto = true; }
  }
  window.NightTachimetro = { TACH, get tela() { return cv; }, rotto: false, get attivo() { return !this.rotto && cv.style.display !== 'none'; } };
  requestAnimationFrame(passo);
})();

if (typeof module !== 'undefined') module.exports = { TACH, TACH_SPIE, TACH_MANO, TACH_POSTI, tachManoPosti, tachManoFraz, tachManoPasso, tachScala, tachLed, tachColore, tachBenzina, tachSpie, tachAutonomia };
