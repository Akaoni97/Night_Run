'use strict';
// ============================================================================
//  Night Run · Lavaggio, gomme e bar fatti a mano (v0.181, dopo pompa.js)
//  Come la pompa del benzinaio: niente più «un clic e la barra è piena».
//  - Lavaggio da Nico (`NightLavaggio.apri`): l'auto vera (il suo disegno, i cerchi, la vernice) sporca di fango; con la
//    lancia (trascina col mouse o col dito) l'acqua porta via il fango dove passi; poi si lucida col panno e brilla.
//    Il fango che resta resta anche sull'auto in strada (`lavaggioFine`).
//  - Gomme (`NightGomme.apri`, al benzinaio e da Nico): le quattro gomme col manometro; scegli la gomma, tieni premuto
//    «Gonfia» (o Spazio) e la pressione sale, «Sfiata» la fa scendere. Giusta tra 2,2 e 2,4 bar; troppo bassa la gomma
//    scalda e tiene meno (viaggio.js, `tyreK`), troppo alta (oltre 2,6) tiene meno anche lei. Una gomma forata non tiene
//    l'aria: si arriva al massimo a 1,9 bar, poi serve Nico o la scorta.
//  - Bar (`NightBar.servi`): caffè, cornetto, panino, acqua (e il caffè lungo della Sosta 24). Il caffè si sorseggia
//    tenendo premuto: è bollente, se lo bevi subito scotti (rende meno), giralo col cucchiaino per raffreddarlo; cornetto
//    e panino si mangiano a morsi (un clic, un morso); l'acqua si beve tenendo premuto. Quello che lasci non conta.
//  Logica pura su StreetGame (`gommeAria`, `lavaggioPaga`, `lavaggioFine`, `barConsuma`, costanti in `INTER`).
//  Test in `test/interazioni.test.js`.
// ============================================================================
const INTER = {
  gonfia: 0.45, sfiata: 0.6, pMax: 3.4,             // bar al secondo, pressione massima del compressore
  giusta: [2.2, 2.4], forataMax: 1.9,
  caffe: { t0: 88, raffredda: 2.2, gira: 5, scotta: 68, sorso: 0.22, resaScotta: 0.6 },   // °C, °C/s, °C a giro, °C, frazione al secondo
  acqua: { sorso: 0.35 },
  morsi: { cornetto: 4, panino: 6 },
};

(function interLogica() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  // aria in una gomma (verso +1 gonfia, −1 sfiata): ritorna la pressione nuova
  P.gommeAria = function (i, dt, verso) {
    const T = this.tyres(), forata = (T.leak[i] || 0) >= 0.05;
    let p = T.p[i];
    if (verso > 0) p = forata ? Math.min(Math.max(p, INTER.forataMax), p + INTER.gonfia * 0.35 * dt) : Math.min(INTER.pMax, p + INTER.gonfia * dt);
    else if (verso < 0) p = Math.max(0.1, p - INTER.sfiata * dt);
    T.p[i] = p; return p;
  };
  P.gommaStato = function (p) { return p < INTER.giusta[0] ? 'bassa' : p > INTER.giusta[1] ? 'alta' : 'giusta'; };
  // lavaggio: si paga prima di cominciare (il prezzo di Nico), alla fine resta il fango non lavato
  P.lavaggioPaga = function () {
    const c = this.serviceCost('wash');
    if (this.mode === 'career' && c > this.s.money) return { ok: false, why: `Nico vuole € ${c}` };
    if (this.mode === 'career') this.s.money -= c;
    const m = this.maint(); return { ok: true, prezzo: c, dirt0: m.dirt };
  };
  P.lavaggioFine = function (dirt0, pulito, lucido) {
    const m = this.maint(); m.dirt = Math.max(0, Math.min(1, dirt0 * (1 - Math.max(0, Math.min(1, pulito)))));
    if (pulito >= 0.92) m.dirt = 0;
    this.say(m.dirt === 0 ? (lucido ? 'Lavata e lucidata: brilla' : 'Lavata: pulita') : 'Lavata a metà: un po\' di fango è rimasto', 'buy');
    return { ok: true, dirt: m.dirt };
  };
  // bar: una parte di quello che hai comprato (fx = effetti pieni, frac = quanto ne hai preso adesso)
  P.barConsuma = function (fx, frac) {
    const v = this.s.vg; if (!v) return;
    const N = v.needs;
    for (const k in fx) N[k] = Math.min(1, (N[k] ?? 0) + fx[k] * frac);
  };
})();

(function interInterfaccia() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const G = () => window.nightRun && window.nightRun.game;
  const css = document.createElement('style');
  css.textContent = `
.inter-ov{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(4,5,10,.72);backdrop-filter:blur(2px)}
.inter{width:min(96vw,760px);max-height:96vh;overflow:auto;background:linear-gradient(180deg,#1a1c22,#0f1014);border:1px solid #3a3d45;border-radius:16px;box-shadow:0 18px 50px #000c;color:#e8ecf4;font:600 13px system-ui;padding:12px 14px;display:grid;gap:10px;user-select:none;-webkit-user-select:none}
.inter h3{margin:0;display:flex;justify-content:space-between;align-items:center;font:800 15px system-ui;letter-spacing:.04em}
.inter h3 button{font:800 12px system-ui;border:0;border-radius:9px;padding:6px 12px;background:#ffffff1c;color:#fff;cursor:pointer}
.inter canvas{width:100%;border-radius:10px;background:#0b0c10;touch-action:none;image-rendering:pixelated;display:block}
.inter .st{color:#c9cfe8;min-height:1.2em}.inter .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.inter .bar{height:10px;border-radius:99px;background:#ffffff14;overflow:hidden;flex:1;min-width:120px}.inter .bar i{display:block;height:100%;background:linear-gradient(90deg,#4fb2ff,#9fe8ff);transition:width .15s}
.inter .big{font:800 14px system-ui;border:2px solid #ffb02a88;background:#2a1e0a;color:#ffe2a8;border-radius:12px;padding:12px 16px;cursor:pointer;touch-action:none}
.inter .big.on{border-color:#ffb02a;box-shadow:0 0 18px #ffb02a55}
.inter .gom{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.inter .g{border:2px solid #ffffff22;border-radius:12px;padding:8px 10px;cursor:pointer;background:#ffffff08}
.inter .g.sel{border-color:#4fb2ff;box-shadow:0 0 14px #4fb2ff44}.inter .g b{font:400 24px 'Share Tech Mono',monospace}
.inter .g small{display:block;color:#9fb0d8}.inter .g.giusta b{color:#7dffa6}.inter .g.bassa b{color:#ffb347}.inter .g.alta b{color:#ff6a5a}
.inter .g svg{float:right;width:54px;height:54px}`;
  document.head.appendChild(css);

  // suoni brevi fatti a codice (acqua, aria, morso, sorso, scatto)
  let A = null;
  function audio() {
    if (A) return A; const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return null;
    const c = new Ctx(), out = c.createGain(); out.gain.value = 0.8; out.connect(c.destination);
    const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const rum = c.createBufferSource(); rum.buffer = buf; rum.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
    const gn = c.createGain(); gn.gain.value = 0; rum.connect(bp).connect(gn).connect(out); rum.start();
    const colpo = (f, dur, vol, tipo = 'triangle') => { const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, f * 0.5), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02); };
    const scro = (dur, vol, f) => { const t = c.currentTime, s = c.createBufferSource(), b2 = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; b2.type = 'bandpass'; b2.frequency.value = f; b2.Q.value = 2; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b2).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur); };
    A = { c, gn, bp, colpo, scro }; if (c.state === 'suspended') c.resume(); return A;
  }
  const fruscio = (vol, f) => { if (!A) return; const t = A.c.currentTime; A.gn.gain.setTargetAtTime(vol, t, 0.05); if (f) A.bp.frequency.setTargetAtTime(f, t, 0.05); };

  // la finestra comune: titolo, chiudi, Esc; Spazio passa a chi la usa
  function finestra(titolo, onClose) {
    const ov = document.createElement('div'); ov.className = 'inter-ov';
    const box = document.createElement('div'); box.className = 'inter'; ov.appendChild(box);
    box.innerHTML = `<h3><span>${titolo}</span><button type="button">Fatto</button></h3>`;
    document.body.appendChild(ov);
    let spazio = null;
    const kd = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); chiudi(); return; }
      if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); if (spazio && !e.repeat) spazio(true); return; }
      e.stopImmediatePropagation();                                   // finestra aperta: i tasti non vanno al gioco
    };
    const ku = (e) => { if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); if (spazio) spazio(false); } };
    window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
    let chiusa = false;
    function chiudi() { if (chiusa) return; chiusa = true; window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); fruscio(0); ov.remove(); if (onClose) onClose(); }
    box.querySelector('h3 button').addEventListener('click', chiudi);
    return { box, chiudi, get chiusa() { return chiusa; }, set spazio(f) { spazio = f; } };
  }
  // pulsante da tenere premuto (mouse, dito); torna un oggetto con .giu
  function tieni(el, onCambio) {
    const st = { giu: false };
    const su = () => { if (!st.giu) return; st.giu = false; el.classList.remove('on'); onCambio && onCambio(false); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); audio(); try { el.setPointerCapture(e.pointerId); } catch (er) { /* niente */ } st.giu = true; el.classList.add('on'); onCambio && onCambio(true); });
    el.addEventListener('pointerup', su); el.addEventListener('pointercancel', su); el.addEventListener('lostpointercapture', su);
    st.set = (v) => { if (v) { if (!st.giu) { st.giu = true; el.classList.add('on'); onCambio && onCambio(true); } } else su(); };
    return st;
  }

  // ======================================================================= LAVAGGIO
  // il disegno dell'auto pulita, come in strada (carrozzeria e ruote), su una tela grande quanto serve
  function autoPulita(scala) {
    const v = window.nightRun && window.nightRun.view2d; if (!v || !v.carSprite) return null;
    const cos0 = v.cos, key0 = v.cosKey;
    try {
      v.setCosmetics(Object.assign({}, cos0 || {}, { dirt: 0 }));
      const spr = v.carSprite(scala), Gm = v.geo(), c = document.createElement('canvas');
      c.width = Math.ceil(spr.width); c.height = Math.ceil(spr.height + Gm.wr * scala * 0.3 + 2);
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const src = spr.hd2 || spr; x.drawImage(src, 0, 0, spr.width, spr.height);
      const wf = v.wheelFn();
      for (let q = 0; q < Gm.ax.length; q++) v.ruotaIncassata(wf, x, spr, Gm, q, Gm.ax[q] * scala, Gm.wy * scala, scala, 0.4, 0);
      v.bordoPassaruota(x, spr, 0, 0);
      const sil = document.createElement('canvas'); sil.width = c.width; sil.height = c.height; const sx = sil.getContext('2d'); sx.drawImage(src, 0, 0, spr.width, spr.height);
      return { c, sil, w: c.width, h: c.height };
    } finally { v.setCosmetics(cos0 || {}); void key0; }
  }
  // il fango: chiazze più fitte in basso (passaruota, fiancata), dentro la sagoma
  function fango(w, h, sil, sporco) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    let seme = 11; const rnd = () => ((seme = (seme * 16807) % 2147483647) / 2147483647);
    // velo di polvere su tutta l'auto, più fitto in basso
    const vel = x.createLinearGradient(0, 0, 0, h); vel.addColorStop(0, `rgba(120,98,66,${0.18 * sporco})`); vel.addColorStop(0.55, `rgba(104,84,54,${0.35 * sporco})`); vel.addColorStop(1, `rgba(82,64,40,${0.75 * sporco})`);
    x.fillStyle = vel; x.fillRect(0, 0, w, h);
    const col = ['#4a3a24', '#5c4a30', '#3a2e1e', '#6b583a', '#7a6646'];
    // puntini e schizzi: pochi e piccoli in alto, tanti e più grossi in basso (le ruote buttano su il fango)
    const n = Math.round(700 + sporco * 1800);
    for (let i = 0; i < n; i++) {
      const u = Math.pow(rnd(), 0.45), yy = h * (0.15 + 0.85 * u), xx = rnd() * w, r = 0.8 + rnd() * (1.2 + u * u * (2 + sporco * 4));
      x.globalAlpha = (0.25 + rnd() * 0.45) * (0.5 + u * 0.5); x.fillStyle = col[(rnd() * col.length) | 0];
      x.beginPath(); x.ellipse(xx, yy, r * (1 + rnd() * 1.5), r, 0, 0, 7); x.fill();
      if (u > 0.6 && rnd() < 0.12) x.fillRect(xx, yy, 1.2, 4 + rnd() * 10);           // colature
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(sil, 0, 0);
    return c;
  }
  const alfaTot = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 3; i < d.length; i += 16) s += d[i]; return s; };

  function lavaggio(ctx) {
    const g = G(); if (!g) return;
    const r = g.lavaggioPaga(); if (!r.ok) { if (ctx.flash) ctx.flash(r.why, 2); return; }
    const W = 720, H = 330, scala = 2.6;
    const auto = autoPulita(scala); if (!auto) return;
    const sporco = Math.max(0.35, r.dirt0), mud = fango(auto.w, auto.h, auto.sil, sporco), mud0 = alfaTot(mud) || 1;
    const F = finestra('Lavaggio da Nico', () => { g.lavaggioFine(r.dirt0, pulito, lucido >= 1); ctx.done && ctx.done(); });
    F.box.insertAdjacentHTML('beforeend', `<canvas width="${W}" height="${H}"></canvas><div class="row"><span class="fase">Lancia</span><div class="bar"><i></i></div><span class="pc">0 %</span></div><div class="st">Nico ti passa la lancia: «Trascina sull'auto, l'acqua porta via il fango. Poi la lucidi col panno.» (€ ${r.prezzo})</div>`);
    const cv = F.box.querySelector('canvas'), x = cv.getContext('2d'), barI = F.box.querySelector('.bar i'), pcEl = F.box.querySelector('.pc'), faseEl = F.box.querySelector('.fase'), st = F.box.querySelector('.st');
    const ox = Math.round((W - auto.w) / 2), oy = Math.round(H - auto.h - 34);
    let pulito = 0, lucido = 0, fase = 'acqua', giu = false, px = -99, py = -99, lastX = 0, lastY = 0, conta = 0;
    const gocce = [], brilli = [];
    const pos = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    cv.addEventListener('pointerdown', (e) => { audio(); giu = true; [px, py] = pos(e); lastX = px; lastY = py; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* niente */ } });
    cv.addEventListener('pointermove', (e) => { [px, py] = pos(e); });
    const su = () => { giu = false; fruscio(0); };
    cv.addEventListener('pointerup', su); cv.addEventListener('pointercancel', su);
    const mx = mud.getContext('2d');
    const giro = () => {
      if (F.chiusa) return;
      const dentro = px > ox && px < ox + auto.w && py > oy - 30 && py < oy + auto.h;
      if (giu && fase === 'acqua') {
        fruscio(0.16, 1800);
        // l'acqua: toglie il fango lungo il tratto fatto dal mouse, con un getto un po' largo
        mx.save(); mx.globalCompositeOperation = 'destination-out';
        const n = Math.max(1, Math.ceil(Math.hypot(px - lastX, py - lastY) / 4));
        for (let i = 0; i <= n; i++) { const qx = lastX + (px - lastX) * i / n - ox, qy = lastY + (py - lastY) * i / n - oy; mx.globalAlpha = 0.55; mx.beginPath(); mx.arc(qx, qy, 15, 0, 7); mx.fill(); }
        mx.restore();
        for (let i = 0; i < 4; i++) gocce.push({ x: px + (Math.random() - 0.5) * 18, y: py + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 90, t: 0.5 });
        if (++conta % 8 === 0) { pulito = Math.min(1, 1 - alfaTot(mud) / mud0); if (pulito >= 0.92) { pulito = 1; fase = 'panno'; fruscio(0); st.textContent = 'Nico: «Ora il panno: strofina finché brilla.»'; faseEl.textContent = 'Panno'; A && A.colpo(880, 0.15, 0.08); } }
      } else if (giu && fase === 'panno' && dentro) {
        const d = Math.hypot(px - lastX, py - lastY); lucido = Math.min(1, lucido + d / 2600); fruscio(0.05, 4200);
        if (Math.random() < 0.35) brilli.push({ x: px + (Math.random() - 0.5) * 30, y: py + (Math.random() - 0.5) * 20, t: 0.6 });
        if (lucido >= 1 && fase === 'panno') { fase = 'fatto'; fruscio(0); st.textContent = 'Nico: «Come nuova. Vai, che di notte si vede tutto.»'; faseEl.textContent = 'Fatto'; A && A.colpo(1320, 0.3, 0.1); }
      } else fruscio(0);
      lastX = px; lastY = py;
      // disegno: officina, auto, fango, acqua, brillii, la lancia o il panno
      x.fillStyle = '#16181e'; x.fillRect(0, 0, W, H); x.fillStyle = '#20232b'; x.fillRect(0, H - 40, W, 40);
      for (let i = 0; i < W; i += 48) { x.fillStyle = '#1b1e25'; x.fillRect(i, H - 40, 2, 40); }
      x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(ox + auto.w / 2, oy + auto.h - 4, auto.w * 0.47, 7, 0, 0, 7); x.fill();
      x.imageSmoothingEnabled = false; x.drawImage(auto.c, ox, oy); x.drawImage(mud, ox, oy);
      if (fase !== 'acqua' && lucido > 0) {                              // lucido: riflessi che passano sulla carrozzeria
        x.save(); x.globalAlpha = 0.25 * lucido; x.globalCompositeOperation = 'lighter';
        const t = performance.now() / 900, sx = ox + ((t * 120) % (auto.w + 200)) - 100;
        x.beginPath(); x.rect(ox, oy, auto.w, auto.h); x.clip(); x.fillStyle = '#ffffff'; x.transform(1, 0, -0.5, 1, 0, 0); x.fillRect(sx + oy * 0.5, oy, 26, auto.h); x.restore();
      }
      for (let i = gocce.length - 1; i >= 0; i--) { const q = gocce[i]; q.t -= 1 / 60; q.x += q.vx / 60; q.y += q.vy / 60; q.vy += 6; if (q.t <= 0) { gocce.splice(i, 1); continue; } x.fillStyle = `rgba(170,220,255,${q.t * 1.4})`; x.fillRect(q.x, q.y, 2, 3); }
      for (let i = brilli.length - 1; i >= 0; i--) { const q = brilli[i]; q.t -= 1 / 60; if (q.t <= 0) { brilli.splice(i, 1); continue; } x.fillStyle = `rgba(255,255,255,${q.t * 1.6})`; x.fillRect(q.x - 3, q.y, 7, 1); x.fillRect(q.x, q.y - 3, 1, 7); }
      if (px > 0) {
        if (fase === 'acqua') { x.fillStyle = '#2a2d34'; x.fillRect(px + 6, py - 4, 34, 6); x.fillStyle = '#c42a1a'; x.fillRect(px + 30, py - 6, 10, 10); if (giu) { x.fillStyle = 'rgba(190,230,255,.6)'; x.beginPath(); x.moveTo(px + 6, py - 2); x.lineTo(px - 8, py - 8); x.lineTo(px - 8, py + 6); x.fill(); } }
        else if (fase === 'panno') { x.fillStyle = '#e8d24a'; x.fillRect(px - 10, py - 7, 20, 14); x.fillStyle = '#b8a230'; x.fillRect(px - 10, py + 4, 20, 3); }
      }
      const val = fase === 'acqua' ? pulito : lucido;
      barI.style.width = (val * 100).toFixed(0) + '%'; pcEl.textContent = Math.round(val * 100) + ' %';
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  }

  // ======================================================================= GOMME
  const NOMI = ['Anteriore sinistra', 'Anteriore destra', 'Posteriore sinistra', 'Posteriore destra'];
  function manometro(p) {
    const a = -130 + Math.min(1, p / 4) * 260, r = (d) => d * Math.PI / 180;
    const nx = 27 + Math.sin(r(a)) * 19, ny = 27 - Math.cos(r(a)) * 19;
    const arc = (a0, a1, col) => { const x0 = 27 + Math.sin(r(a0)) * 22, y0 = 27 - Math.cos(r(a0)) * 22, x1 = 27 + Math.sin(r(a1)) * 22, y1 = 27 - Math.cos(r(a1)) * 22; return `<path d="M${x0} ${y0} A22 22 0 0 1 ${x1} ${y1}" stroke="${col}" stroke-width="4" fill="none"/>`; };
    const ang = (q) => -130 + q / 4 * 260;
    return `<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="25" fill="#0b0c10" stroke="#555" stroke-width="2"/>${arc(ang(0), ang(INTER.giusta[0]), '#ffb347')}${arc(ang(INTER.giusta[0]), ang(INTER.giusta[1]), '#3cff7a')}${arc(ang(INTER.giusta[1]), ang(4), '#ff5a4a')}<line x1="27" y1="27" x2="${nx}" y2="${ny}" stroke="#fff" stroke-width="2"/><circle cx="27" cy="27" r="3" fill="#ddd"/></svg>`;
  }
  function gomme(ctx) {
    const g = G(); if (!g || !g.tyres) return;
    const F = finestra('Gomme · compressore', () => { ctx.done && ctx.done(); });
    F.box.insertAdjacentHTML('beforeend', `<div class="gom">${NOMI.map((n, i) => `<div class="g" data-i="${i}"><span class="mn"></span><b>0,0</b> bar<small class="nm">${n}</small><small class="ds"></small></div>`).join('')}</div>
      <div class="row"><button type="button" class="big gon">Gonfia · tieni premuto (Spazio)</button><button type="button" class="big sfi">Sfiata · tieni premuto</button></div>
      <div class="st">Scegli una gomma, attacca il compressore. Giusta tra ${String(INTER.giusta[0]).replace('.', ',')} e ${String(INTER.giusta[1]).replace('.', ',')} bar.</div>`);
    let sel = 0, ultimaOk = -1;
    const carte = [...F.box.querySelectorAll('.g')];
    carte.forEach((c) => c.addEventListener('click', () => { sel = +c.dataset.i; }));
    const gon = tieni(F.box.querySelector('.gon')), sfi = tieni(F.box.querySelector('.sfi'));
    F.spazio = (v) => { audio(); gon.set(v); };
    const st = F.box.querySelector('.st');
    let t0 = performance.now();
    const giro = (now) => {
      if (F.chiusa) return;
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      const T = g.tyres(), verso = gon.giu ? 1 : sfi.giu ? -1 : 0;
      if (verso) { const p = g.gommeAria(sel, dt, verso); fruscio(verso > 0 ? 0.12 : 0.18, verso > 0 ? 2600 : 5200);
        const stato = g.gommaStato(p); if (stato === 'giusta' && ultimaOk !== sel) { ultimaOk = sel; A && A.colpo(1500, 0.08, 0.06); }
        if (stato !== 'giusta' && ultimaOk === sel) ultimaOk = -1;
        if ((T.leak[sel] || 0) >= 0.05 && verso > 0 && p >= INTER.forataMax - 0.01) st.textContent = 'Questa è forata: l\'aria esce dal buco. Serve Nico (ripara la gomma) o la ruota di scorta.';
      } else fruscio(0);
      carte.forEach((c, i) => {
        const p = T.p[i], s = g.gommaStato(p), forata = (T.leak[i] || 0) >= 0.05;
        c.classList.toggle('sel', i === sel); c.classList.remove('giusta', 'bassa', 'alta'); c.classList.add(s);
        const txt = p.toFixed(2).replace('.', ','); const b = c.querySelector('b'); if (b.textContent !== txt) b.textContent = txt;
        const ds = forata ? 'forata' : s === 'giusta' ? 'giusta ✓' : s === 'bassa' ? 'bassa: scalda e tiene meno' : 'troppo dura: tiene meno';
        const dEl = c.querySelector('.ds'); if (dEl.textContent !== ds) dEl.textContent = ds;
        const mn = c.querySelector('.mn'), mk = p.toFixed(2); if (mn.dataset.p !== mk) { mn.dataset.p = mk; mn.innerHTML = manometro(p); }
      });
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  }

  // ======================================================================= BAR
  // kind: 'caffe' | 'caffelungo' | 'cornetto' | 'panino' | 'acqua'; si paga prima, poi si consuma
  function bar(kind, eur, nome, fx, ctx) {
    const g = G(); if (!g) return { ok: false };
    const r = g.vgPay(eur, nome); if (!r.ok) return r;
    const W = 480, H = 260, caffe = kind === 'caffe' || kind === 'caffelungo', morsi = INTER.morsi[kind] || 0;
    let fatto = 0, temp = INTER.caffe.t0 - (kind === 'caffelungo' ? 6 : 0), scottato = 0, resa = 0;
    const F = finestra(nome, () => { ctx.done && ctx.done(); });
    const azione = caffe ? 'Sorseggia · tieni premuto (Spazio)' : kind === 'acqua' ? 'Bevi · tieni premuto (Spazio)' : 'Morso · clic (Spazio)';
    F.box.insertAdjacentHTML('beforeend', `<canvas width="${W}" height="${H}"></canvas><div class="row"><button type="button" class="big az">${azione}</button>${caffe ? '<button type="button" class="big cucch">Gira col cucchiaino</button>' : ''}<div class="bar"><i></i></div></div><div class="st"></div>`);
    const cv = F.box.querySelector('canvas'), x = cv.getContext('2d'), st = F.box.querySelector('.st'), barI = F.box.querySelector('.bar i');
    st.textContent = caffe ? 'Nabir: «Attento che scotta. Giralo un po\', se hai fretta.»' : kind === 'acqua' ? 'Nabir: «Fresca di frigo.»' : 'Nabir: «Buon appetito, amico.»';
    const az = F.box.querySelector('.az');
    const prendi = (frac) => { frac = Math.min(frac, 1 - fatto); if (frac <= 0) return; let k = 1; if (caffe && temp > INTER.caffe.scotta) { k = INTER.caffe.resaScotta; scottato += frac; } g.barConsuma(fx, frac * k); resa += frac * k; fatto += frac; };
    let tenuto = null, giraT = 0;
    if (morsi) {
      const morde = () => { audio(); if (fatto >= 1) return; prendi(1 / morsi); A && A.scro(0.12, 0.25, 1400 + Math.random() * 800); for (let i = 0; i < 6; i++) briciole.push({ x: 300 - fatto * 140, y: 150, vx: (Math.random() - 0.4) * 80, vy: -40 - Math.random() * 60, t: 0.8 }); };
      az.addEventListener('click', morde);
      F.spazio = (v) => { if (v) morde(); };
    } else { tenuto = tieni(az); F.spazio = (v) => { audio(); tenuto.set(v); }; }
    if (caffe) F.box.querySelector('.cucch').addEventListener('click', () => { audio(); temp = Math.max(30, temp - INTER.caffe.gira); giraT = 0.6; A && A.colpo(2600, 0.05, 0.05); A && A.colpo(3100, 0.05, 0.04); });
    const briciole = [];
    let t0 = performance.now(), avvisoScotta = 0;
    const giro = (now) => {
      if (F.chiusa) return;
      if (ctx.stay && !ctx.stay()) { F.chiudi(); return; }
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      if (caffe) temp = Math.max(30, temp - INTER.caffe.raffredda * dt);
      if (tenuto && tenuto.giu && fatto < 1) {
        const v = caffe ? INTER.caffe.sorso : INTER.acqua.sorso; prendi(v * dt); fruscio(0.06, caffe ? 900 : 600);
        if (caffe && temp > INTER.caffe.scotta && now - avvisoScotta > 1500) { avvisoScotta = now; st.textContent = 'Ahia! Scotta: così rende meno. Giralo col cucchiaino o aspetta un attimo.'; A && A.colpo(300, 0.1, 0.08, 'square'); }
      } else fruscio(0);
      if (fatto >= 1 && !F._fine) { F._fine = true; st.textContent = caffe && scottato > 0.3 ? 'Finito. Un po\' ti sei scottato la lingua.' : 'Finito. Nabir ritira tutto e ti fa l\'occhiolino.'; }
      // disegno: bancone, l'oggetto, vapore, briciole
      x.fillStyle = '#20140c'; x.fillRect(0, 0, W, H); x.fillStyle = '#3a2414'; x.fillRect(0, 170, W, 90); x.fillStyle = '#5a3a20'; x.fillRect(0, 168, W, 6);
      x.fillStyle = 'rgba(255,200,120,.08)'; x.fillRect(0, 0, W, 168);
      const cx = 240, rim = 1 - fatto;
      if (caffe) {
        x.fillStyle = '#e8e8ec'; x.fillRect(cx - 50, 172, 100, 8);                             // piattino
        x.fillStyle = '#f4f4f6'; x.fillRect(cx - 32, 118, 64, 54); x.fillStyle = '#d8d8de'; x.fillRect(cx - 32, 160, 64, 12);
        x.strokeStyle = '#f4f4f6'; x.lineWidth = 7; x.beginPath(); x.arc(cx + 38, 140, 12, -1.3, 1.3); x.stroke();
        x.fillStyle = '#3a1f0e'; x.fillRect(cx - 28, 122 + (1 - rim) * 40, 56, Math.max(0, 4 + rim * 4)); x.fillStyle = '#7a4a24'; x.fillRect(cx - 28, 122 + (1 - rim) * 40, 56, 2);
        const vap = Math.max(0, (temp - 40) / 50);                                          // vapore: più è caldo, più sale
        for (let i = 0; i < 3; i++) { const t = now / 600 + i * 1.7; x.strokeStyle = `rgba(255,255,255,${0.18 * vap})`; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 10; k++) { const yy = 112 - k * 7, xx = cx - 14 + i * 14 + Math.sin(t + k * 0.6) * 5; k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
        if (giraT > 0) { giraT -= dt; x.fillStyle = '#c9ced6'; x.fillRect(cx - 4 + Math.sin(now / 60) * 14, 96, 3, 30); }
        x.fillStyle = temp > INTER.caffe.scotta ? '#ff6a5a' : '#7dffa6'; x.font = '700 14px system-ui'; x.fillText(`${Math.round(temp)} °C`, 20, 30);
        x.fillStyle = '#c9cfe8'; x.fillText(temp > INTER.caffe.scotta ? 'bollente' : 'si beve', 20, 48);
      } else if (kind === 'acqua') {
        x.fillStyle = 'rgba(200,230,255,.25)'; x.fillRect(cx - 26, 84, 52, 88); x.strokeStyle = 'rgba(220,240,255,.7)'; x.lineWidth = 2; x.strokeRect(cx - 26, 84, 52, 88);
        const lv = rim * 80; x.fillStyle = 'rgba(120,190,255,.55)'; x.fillRect(cx - 24, 170 - lv, 48, lv);
      } else {
        // cornetto o panino: a morsi da destra
        const w = kind === 'panino' ? 170 : 130, left = cx - w / 2, keep = w * rim;
        x.save(); x.beginPath(); x.rect(left, 90, keep, 90); x.clip();
        if (kind === 'panino') { x.fillStyle = '#d9a35a'; x.fillRect(left, 118, w, 22); x.fillStyle = '#5ab84a'; x.fillRect(left, 140, w, 5); x.fillStyle = '#d0485a'; x.fillRect(left, 145, w, 7); x.fillStyle = '#c9893e'; x.fillRect(left, 152, w, 18); }
        else { x.fillStyle = '#d99a46'; x.beginPath(); x.ellipse(cx, 145, w / 2, 26, 0, 0, 7); x.fill(); x.fillStyle = '#b8742c'; for (let i = -2; i <= 2; i++) x.fillRect(cx + i * 22, 122, 4, 46); }
        x.restore();
        if (fatto > 0 && fatto < 1) { x.fillStyle = '#322215'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(left + keep, 112 + k * 18, 9, 0, 7); x.fill(); } }
      }
      for (let i = briciole.length - 1; i >= 0; i--) { const q = briciole[i]; q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; if (q.y > 172) { q.y = 172; q.vy = 0; q.vx *= 0.8; } if (q.t <= 0) { briciole.splice(i, 1); continue; } x.fillStyle = '#c9893e'; x.fillRect(q.x, q.y, 3, 3); }
      barI.style.width = (fatto * 100).toFixed(0) + '%';
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
    return { ok: true };
  }

  window.NightLavaggio = { apri: lavaggio };
  window.NightGomme = { apri: gomme };
  window.NightBar = { servi: bar };
})();

if (typeof window !== 'undefined') window.INTER = INTER;
