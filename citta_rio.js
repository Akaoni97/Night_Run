// ============================================================================
//  Night Run · Rio de Janeiro (dopo citta_dettagli.js, v0.221, chiesta da Nico: «prepara il Brasile, con le favelas»)
//  La tredicesima capitale del Viaggio, tra Atene e Washington (VG_ROUTE in viaggio.js, CAP in capitali.js).
//  Tre quartieri: AVENIDA ATLANTICA (Copacabana: palazzi modernisti bianchi coi balconi, palme, chioschi del cocco,
//  il calçadão a onde), MORRO DA LUA (la favela: case a mattoni e colorate una sopra l'altra, lajes coi ferri, cisterne
//  blu, fili attorcigliati, scale, birosche illuminate) e LAPA (case coloniali colorate coi balconi di ferro, luci, samba).
//  - `fac:rio_favela`: una tessera fatta a codice qui (`favela`), non a parametri come le altre facciate di citta2d.js;
//    `fac:rio_copacabana` e `fac:rio_lapa` sono stili normali di Street2D.CITY_FACADES.
//  - Monumenti ad alta definizione: `morro` (la collina della favela coperta di luci), `paodeacucar` (Pan di Zucchero con la
//    funivia), `cristo` (il Corcovado con la statua illuminata), `arcos` (gli Arcos da Lapa).
//  - Oggetti del marciapiede: coqueiro, quiosque, orelhao, bandieraBR, poste (palo coi fili della favela), moto, carrinho,
//    calcadao (il pavimento a onde di Copacabana). Tutto deterministico (`r`), niente immagini.
// ============================================================================
(() => {
  if (typeof Street2D === 'undefined' || !Street2D.CITY_FACADES) return;
  const S = Street2D.prototype, sh = Street2D.shade, FAC = Street2D.CITY_FACADES, LM = Street2D.CITY_LANDMARKS, CITY = Street2D.CITY_DISTRICTS;
  const PR = Street2D.CITY_PROPS || {};
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const mk = (w, H) => {
    const c = document.createElement('canvas'); c.width = w; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    const px = (col, xx, yy, ww = 1, hh = 1) => { x.fillStyle = col; x.fillRect(Math.round(xx), Math.round(yy), Math.round(ww), Math.round(hh)); };
    return { c, x, px };
  };

  // ---------------------------------------------------------------- facciate a parametri
  FAC.rio_copacabana = { w: [62, 86], h: [90, 128], wall: ['#b8b4a8', '#c4c0b2', '#aca89c', '#b4ac98'], tex: 'panel', win: 'rect', frame: '#e8e8e0', shut: '#e8e8e0',
    lit: ['#ffe9b8', '#fff4d8', '#cfe6ff', '#ffd98a'], dark: 0.3, step: 12, roof: 'tank', rc: '#8a8a82', ground: 'shop', aw: ['#1a6a4a', '#e8c84a', '#1a4a8a', '#e8e8e0'], bal: 'box', chim: 0,
    ex: ['plate'], plate: ['#1a4a8a', '#f4f1e6', 'AV ATLANTICA'] };
  FAC.rio_lapa = { w: [46, 64], h: [66, 98], wall: ['#a8503a', '#3a7a6a', '#b8903a', '#4a5aa0', '#9a4a6a', '#c8c0a8'], tex: 'plaster', win: 'arch', frame: '#e8e4d4', shut: '#2a5a3a',
    lit: ['#ffd98a', '#ffc46a', '#ffe9b8'], dark: 0.25, step: 15, roof: 'tiles', rc: '#9a4a2a', ground: 'arcade', aw: ['#1a6a4a', '#e8c84a'], bal: 'iron', chim: 0,
    ex: ['balcLights', 'graffiti', 'plate', 'bucato'], exP: 0.6, plate: ['#1a4a8a', '#f4f1e6', 'RUA DA LAPA'], alt: ['shop', 0.4] };
  // la favela: misure solo per i controlli (la tessera la disegna `favela`)
  FAC.rio_favela = { custom: true, w: [64, 96], h: [70, 126], wall: ['#9a4a2a'], tex: 'brick', win: 'rect', frame: '#000', shut: '#000', lit: ['#ffcf7a'], dark: 0.3, step: 14, roof: 'flat', rc: '#666', ground: 'shop', aw: ['#000'], bal: 'none', chim: 0 };

  // ---------------------------------------------------------------- la favela: case una sopra l'altra
  const MATTONE = ['#9a4a2a', '#8a4226', '#a8582e', '#8e4a30'];
  const VERNICE = ['#b0506a', '#3a8a84', '#c8a03a', '#4a6aa8', '#c8c4b4', '#7a9a4a', '#c86a3a', '#8a5aa0', '#d07a8a', '#4a9ab8'];
  const LUCI = ['#ffcf7a', '#ffe0a0', '#ffd98a', '#8ab4ff', '#fff0c8', '#ffb060'];
  function favela(r, D) {
    const ink = this.C.ink, TOP = 46, P = FAC.rio_favela;
    const w = P.w[0] + Math.floor(r(1) * (P.w[1] - P.w[0] + 1)), h = P.h[0] + Math.floor(r(2) * (P.h[1] - P.h[0] + 1)), gy = TOP + h;
    const { c, px } = mk(w + 2, h + TOP + 1), meta = { w: w + 2, h: h + TOP + 1, signs: [], beacons: [], shop: null, glows: [] };
    // colonne di case: larghezze diverse, ognuna coi suoi piani
    const cols = []; for (let x = 0, k = 0; x < w; k++) { const cw = Math.min(w - x, 20 + Math.floor(r(10 + k) * 18)); cols.push({ x, w: w - x - cw < 12 ? w - x : cw }); x += cols[cols.length - 1].w; }
    const tetti = [];
    cols.forEach((C, ci) => {
      const piani = 2 + Math.floor(r(20 + ci) * Math.max(1, Math.min(5, Math.floor(h / 18)))), fh = Math.min(19, Math.floor(h / piani));
      let y = gy, dx = 0;
      for (let p = 0; p < piani; p++) {
        const hh = fh - (p === 0 ? 0 : Math.floor(r(30 + ci * 7 + p) * 3)), sx = C.x + dx, sw = Math.max(12, C.w - Math.abs(dx) - (p ? Math.floor(r(40 + ci + p) * 4) : 0)), top = y - hh;
        const mattone = r(50 + ci * 5 + p) < 0.42, col = mattone ? MATTONE[Math.floor(r(60 + ci + p) * MATTONE.length)] : VERNICE[Math.floor(r(70 + ci * 3 + p) * VERNICE.length)];
        px(ink, sx, top, sw + 1, hh + 1); px(col, sx + 1, top + 1, sw - 1, hh - 1);
        if (mattone) { for (let yy = top + 3; yy < y; yy += 3) { px(sh(col, -0.22), sx + 1, yy, sw - 1, 1); for (let xx = sx + 2 + ((yy / 3) % 2) * 3; xx < sx + sw; xx += 6) px(sh(col, -0.22), xx, yy - 2, 1, 2); } px('#8a8478', sx + 1, top + 1, sw - 1, 1); }   // laje di cemento
        else { px(sh(col, 0.18), sx + 1, top + 1, sw - 1, 1); for (let q = 0; q < 3; q++) px(sh(col, -0.16), sx + 2 + r(80 + ci + p * 3 + q) * (sw - 6), top + 3 + r(90 + q + p) * (hh - 6), 3, 2); if (r(95 + ci + p) < 0.3) px('#8a8478', sx + 2 + r(96 + p) * (sw - 8), top + 2, 6, hh - 3); }   // macchie e intonaco a pezzi
        px(sh(col, -0.35), sx + sw - 1, top + 1, 1, hh - 1);
        // finestre: piccole, una o due, alcune con la grata
        const nw = sw > 24 ? 2 : 1;
        for (let k = 0; k < nw; k++) {
          const wx = sx + 3 + Math.round((sw - 8) * (nw === 1 ? 0.5 : k) - (nw === 1 ? 3 : 0)) + (k ? -6 : 0), wy = top + 4, on = r(100 + ci * 11 + p * 3 + k) > 0.28, gl = on ? LUCI[Math.floor(r(110 + ci + p + k) * LUCI.length)] : '#0d1426';
          px(ink, wx - 1, wy - 1, 7, 7); px(gl, wx, wy, 5, 5); if (on) { px(sh(gl, 0.35), wx, wy, 5, 1); if (r(120 + ci + p + k) < 0.4) meta.glows.push({ x: wx + 2.5, y: wy + 2.5, r: 6, col: gl, a: 0.1 }); }
          if (r(130 + ci + p + k) < 0.45) { for (let b = 1; b < 5; b += 2) px(ink, wx + b, wy, 1, 5); }            // grata
          else px(ink, wx + 2, wy, 1, 5);
        }
        // piano terra: porta o birosca con la saracinesca alzata
        if (p === 0) {
          if (r(140 + ci) < 0.45 && sw > 18) {
            const lit = r(141 + ci) < 0.8, gl = lit ? ['#ffe6a3', '#ffd9a0', '#fff0c8'][Math.floor(r(142 + ci) * 3)] : '#1b2a44', bx = sx + 3, bw = sw - 7;
            px(ink, bx - 1, gy - 12, bw + 2, 12); px(gl, bx, gy - 11, bw, 11); px('#6a6e78', bx, gy - 13, bw, 2); for (let k = bx; k < bx + bw; k += 2) px('#4a4e58', k, gy - 13, 1, 2);
            if (lit) { for (let k = bx + 2; k < bx + bw - 2; k += 4) px(['#c42a1a', '#2a8a3a', '#e8c84a', '#2a5aa8'][Math.floor(r(143 + k) * 4)], k, gy - 7, 2, 3); px(sh(gl, -0.3), bx, gy - 3, bw, 3); meta.shop = { x: bx + bw / 2, w: bw, col: gl }; }
            if (D && D.words && r(144 + ci) < (D.signP ?? 0.6)) { let word = D.words[Math.floor(r(145 + ci) * D.words.length)]; while (word.length > 2 && this.textW(word, 1) > sw - 2) word = word.slice(0, -1); meta.signs.push({ word, sc: 1, x: Math.round(sx + (sw - this.textW(word, 1)) / 2), y: gy - hh + 2, col: D.neon[Math.floor(r(146 + ci) * D.neon.length)], flick: r(147 + ci) < (D.flick || 0.2) }); }
          } else { const dxx = sx + 2 + Math.floor(r(150 + ci) * Math.max(1, sw - 10)); px(ink, dxx - 1, gy - 11, 7, 11); px(['#2a5a8a', '#8a2a2a', '#3a3a44', '#2a6a4a'][Math.floor(r(151 + ci) * 4)], dxx, gy - 10, 5, 10); px('#c9a84a', dxx + 4, gy - 5, 1, 1); }
        }
        y = top; dx = Math.max(-3, Math.min(3, dx + Math.floor(r(160 + ci + p) * 5) - 2));
        if (p === piani - 1) tetti.push({ x: sx, w: sw, y: top });
      }
      // scala esterna di cemento sul fianco (a zig-zag)
      if (r(170 + ci) < 0.3 && C.w > 22 && piani > 2) { const sx = C.x + C.w - 6; for (let k = 0; k < Math.min(30, gy - 8 - (gy - piani * fh)); k += 2) { const zz = Math.floor(k / 10) % 2; px('#8a8478', sx + (zz ? (k % 10) * 0.4 : 4 - (k % 10) * 0.4), gy - 4 - k, 3, 1); } px(ink, sx + 4, gy - 30, 1, 26); }
    });
    // sopra le lajes: ferri, cisterne blu, parabole, piante, bucato
    tetti.forEach((T, k) => {
      for (let q = 2; q < T.w - 1; q += 3 + (q % 2)) if (r(200 + k * 9 + q) < 0.55) px('#4a3a34', T.x + q, T.y - 3, 1, 3);   // ferri della laje
      const qq = r(210 + k);
      if (qq < 0.5) { const tx = T.x + 2 + Math.floor(r(211 + k) * Math.max(1, T.w - 12)); px(ink, tx, T.y - 8, 9, 8); px('#2a6ab8', tx + 1, T.y - 7, 7, 7); px('#4a8ad8', tx + 1, T.y - 7, 7, 1); px('#1a4a8a', tx + 6, T.y - 6, 1, 5); px(ink, tx - 1, T.y - 9, 11, 1); }   // caixa d'água
      else if (qq < 0.7) { const dxx = T.x + 3 + Math.floor(r(212 + k) * Math.max(1, T.w - 10)); px(ink, dxx, T.y - 7, 6, 5); px('#d8d8d0', dxx + 1, T.y - 6, 4, 3); px(ink, dxx + 2, T.y - 2, 1, 2); }   // parabola
      else if (qq < 0.85) { const lx = T.x + 1; px(ink, lx, T.y - 8, 1, 8); px(ink, lx + T.w - 2, T.y - 8, 1, 8); px(ink, lx, T.y - 8, T.w - 1, 1); for (let x = lx + 2; x < lx + T.w - 3; x += 4) px(['#e8e4d4', '#c4241c', '#2a6ad8', '#e8c84a', '#3aa85a'][Math.floor(r(213 + x) * 5)], x, T.y - 7, 3, 4); }   // bucato
      if (r(220 + k) < 0.35) { const pxx = T.x + T.w - 6; px('#3a2a1e', pxx, T.y - 3, 4, 3); px('#2f6a3a', pxx - 1, T.y - 6, 6, 3); }   // pianta nel secchio
    });
    // fili della luce attorcigliati (il «gato») da un lato all'altro, con la scatola sul palo
    const yf = TOP + 8 + Math.floor(r(230) * 20);
    for (let k = 0; k < 4; k++) { const y0 = yf + k * 2 + Math.floor(r(231 + k) * 3), sag = 3 + r(232 + k) * 4; for (let x = 0; x <= w + 1; x++) px(ink, x, y0 + Math.sin(x / (w + 1) * Math.PI) * sag, 1, 1); }
    if (r(240) < 0.6) { const lx = 2 + Math.floor(r(241) * (w - 6)); for (let k = 0; k < 8; k++) px(LUCI[k % LUCI.length], lx + k * 3, yf + 8 + Math.sin(k) * 1.5, 1, 1); }   // lucine
    // scritte e graffiti sul muro basso
    if (r(250) < 0.6) { const gx = 2 + Math.floor(r(251) * Math.max(1, w - 30)), col = ['#e84a8a', '#2ad8e8', '#e8c84a', '#8a5aff', '#3aff7a'][Math.floor(r(252) * 5)]; for (let j = 0; j < 22; j++) px(col, gx + j, gy - 16 + Math.round(Math.sin(j * 0.7) * 2), 1, 2); }
    if (r(255) < 0.5) { const gx = 3 + Math.floor(r(256) * Math.max(1, w - 24)), gyy = TOP + 20 + Math.floor(r(257) * Math.max(1, h - 50)); for (let j = 0; j < 6; j++) { px(ink, gx + j * 3, gyy, 1, 6); px(ink, gx + j * 3, gyy + (j % 2 ? 0 : 5), 2, 1); } }   // pichação
    if (r(260) < 0.3) meta.beacons.push({ x: Math.min(w - 3, 6 + Math.floor(r(261) * (w - 12))), y: Math.max(4, tetti[0] ? tetti[0].y - 8 : TOP) });
    return { c, ...meta };
  }
  const baseFac = S.cityFacade;
  S.cityFacade = function (id, r, D) { return id === 'rio_favela' ? favela.call(this, r, D) : baseFac.call(this, id, r, D); };

  // ---------------------------------------------------------------- monumenti (ad alta definizione: px a mezze unità)
  const M = {};
  // il morro: la collina coperta di case e di luci, con la cima scura e l'antenna
  M.morro = { w: 170, h: 124, lift: 0, draw(o) {
    // cresta continua: ai bordi sempre la stessa altezza (le tessere si raccordano), in mezzo due o tre cime diverse per tessera
    const { gy, w, h, r } = o, cime = [0, 1, 2].map((k) => ({ c: w * (0.25 + 0.5 * r(600 + k)), s: w * (0.12 + 0.1 * r(610 + k)), a: h * (0.18 + 0.34 * r(620 + k)) }));
    const prof = (x) => h * 0.48 + cime.reduce((a, q) => a + q.a * Math.exp(-(((x - q.c) / q.s) ** 2)), 0) * (1 - 0.6 * ((2 * x / w - 1) ** 8));
    for (let x = 0; x < w; x += 0.5) { const hh = Math.max(8, prof(x)); o.px('#141826', x, gy - hh, 0.5, hh); o.px('#1c2626', x, gy - hh, 0.5, 2.5); }   // collina e verde in cima
    for (let y = gy - 2; y > gy - (h - 6); y -= 2.5) for (let x = 1; x < w - 2; x += 3) {
      const hh = prof(x), lim = gy - hh + 3.5; if (y < lim) continue;
      const q = r(Math.round(x * 7.3 + y * 3.1)); if (q < 0.12) continue;
      const col = ['#3a2a2e', '#2e2a3a', '#3a3428', '#2a3434', '#402a24'][Math.floor(q * 997) % 5];
      o.px(col, x + (q * 2) % 1.5, y, 2.5, 2);
      if (q > 0.62) { const L = ['#ffcf7a', '#ffe0a0', '#ffd98a', '#fff0c8', '#8ab4ff', '#ffb060'][Math.floor(q * 131) % 6]; o.px(L, x + 0.5 + (q * 3) % 1.5, y + 0.5, q > 0.9 ? 1 : 0.5, 0.5); }
    }
    for (let k = 0; k < 18; k++) { const x = 6 + r(500 + k) * (w - 12), hh = prof(x); o.px('#ffb050', x, gy - hh * (0.2 + r(520 + k) * 0.5), 0.5, 0.5); }   // lampioni arancio
    const ax = w * 0.38, ah = prof(ax); o.px('#3a3a44', ax, gy - ah - 12, 0.5, 12); o.px('#3a3a44', ax - 2, gy - ah - 8, 4.5, 0.5); o.meta.beacons.push({ x: ax, y: gy - ah - 12 });
    o.meta.glows.push({ x: w / 2, y: gy - h * 0.35, r: w * 0.45, ry: 0.4, col: '#ffb060', a: 0.1 }); } };
  // Pan di Zucchero e Morro da Urca con la funivia
  M.paodeacucar = { w: 132, h: 152, lift: 0, draw(o) {
    const { gy, w } = o, G1 = '#22283a', G2 = '#2c3248';
    // cupola inclinata: dal lato dell'Urca sale piano, dall'altro cade quasi a picco (come quella vera)
    const dome = (cx, hw, hh, base) => { for (let x = -hw; x <= hw; x += 0.5) { const t = x / hw, u = t < 0.15 ? (t - 0.15) / 1.15 : (t - 0.15) / 0.85, yy = hh * Math.pow(Math.max(0, 1 - u * u), t < 0.15 ? 0.62 : 0.9); o.px(base, cx + x, gy - yy, 0.5, yy); if (t < -0.1) o.px(sh(base, 0.16), cx + x, gy - yy, 0.5, Math.min(5, yy)); else o.px(sh(base, -0.2), cx + x, gy - yy, 0.5, Math.min(3, yy)); } };
    dome(34, 30, 62, G1); dome(90, 40, 142, G2);                                                    // Morro da Urca e Pan di Zucchero
    for (let k = 0; k < 40; k++) o.px('#1a2a24', 10 + (k * 37) % 50, gy - 6 - (k * 13) % 30, 2, 1.5); for (let k = 0; k < 40; k++) o.px('#1a2a24', 56 + (k * 29) % 60, gy - 4 - (k * 11) % 26, 2, 1.5);   // macchie di verde sull'Urca
    for (let y = 0; y < 120; y += 6) o.px(sh(G2, -0.2), 72 + (y * 7) % 30, gy - 10 - y, 0.5, 4);     // venature del granito
    for (let t = 0; t <= 1; t += 0.01) { const x = 38 + t * 52, y = gy - 62 - t * 78 + Math.sin(t * Math.PI) * 10; o.px('#9aa0b0', x, y, 0.5, 0.5); }   // il cavo della funivia
    const gt = 0.45 + 0.35 * Math.sin((o.S && o.S.st ? o.S.st.t : 0) * 0.1), gx = 38 + gt * 52, gyy = gy - 62 - gt * 78 + Math.sin(gt * Math.PI) * 10;
    o.px('#05060c', gx - 2, gyy + 1, 4.5, 4); o.px('#ffe0a0', gx - 1.5, gyy + 1.5, 3.5, 2); o.px('#9aa0b0', gx, gyy, 0.5, 1.5);   // la cabina
    o.px('#d8d4c8', 30, gy - 65, 8, 3); o.px('#ffe0a0', 31, gy - 64.5, 6, 1); o.px('#d8d4c8', 86, gy - 145, 10, 3); o.px('#ffe0a0', 87, gy - 144.5, 8, 1);   // stazioni illuminate
    o.meta.beacons.push({ x: 92, y: gy - 146 }); o.meta.glows.push({ x: 92, y: gy - 142, r: 18, ry: 0.6, col: '#ffe0a0', a: 0.1 }); } };
  // il Corcovado con la statua illuminata
  M.cristo = { w: 96, h: 144, lift: 0, draw(o) {
    const { gy, w } = o, cx = w / 2 + 6, B = '#1a2228', W1 = '#e8e6de';
    for (let x = 0; x < w; x += 0.5) { const d = (x - cx) / (w / 2); const hh = 122 * Math.pow(Math.max(0, 1 - Math.abs(d) * (d < 0 ? 0.95 : 1.25)), 1.6) + 6; o.px(B, x, gy - hh, 0.5, hh); if (d < 0) o.px(sh(B, 0.15), x, gy - hh, 0.5, 3); }
    for (let k = 0; k < 50; k++) o.px('#14201a', 4 + (k * 29) % (w - 8), gy - 8 - (k * 17) % 50, 2, 1.5);
    const by = gy - 126; o.px('#9a988e', cx - 3.5, by, 7.5, 6);                                       // piedistallo
    o.px(W1, cx - 2, by - 24, 4.5, 24); o.px(sh(W1, -0.15), cx + 1.5, by - 24, 1, 24); o.px(W1, cx - 3, by - 8, 6.5, 8);   // corpo e veste
    o.px(W1, cx - 14, by - 21, 28.5, 3); o.px(sh(W1, -0.15), cx - 14, by - 18.5, 28.5, 0.5);         // le braccia aperte
    o.px(W1, cx - 1.5, by - 27.5, 3.5, 3.5);                                                        // la testa
    o.meta.glows.push({ x: cx, y: by - 12, r: 26, ry: 1, col: '#e8eeff', a: 0.16 }); o.meta.glows.push({ x: cx, y: by - 12, r: 10, ry: 1, col: '#ffffff', a: 0.12 }); } };
  // gli Arcos da Lapa: due ordini di archi bianchi
  M.arcos = { w: 142, h: 50, lift: 24, draw(o) {
    const { gy, w } = o, W1 = '#e4e0d4';
    o.px(W1, 2, gy - 46, w - 4, 46);
    const archi = (y0, hh, n, aw) => { for (let k = 0; k < n; k++) { const x = 4 + k * (w - 8) / n, ww = (w - 8) / n - aw; for (let j = 0; j < hh * 2; j++) { const t = j / 2; let hw = ww / 2; if (t < ww / 2) { const dy = ww / 2 - t; hw = Math.sqrt(Math.max(0, (ww / 2) ** 2 - dy * dy)); } o.px('#141826', x + aw / 2 + ww / 2 - hw, y0 + t, hw * 2, 0.5); } } };
    archi(gy - 24, 24, 16, 2.2); archi(gy - 44, 16, 22, 1.6);
    o.px(sh(W1, 0.15), 2, gy - 46, w - 4, 1); o.px(sh(W1, -0.2), 2, gy - 27, w - 4, 1);
    o.px('#c8a83a', 40, gy - 50, 10, 4); o.px('#ffe0a0', 41, gy - 49.5, 8, 1.5); o.px('#05060c', 41, gy - 46, 2, 1); o.px('#05060c', 47, gy - 46, 2, 1);   // il bondinho giallo sopra
    o.meta.glows.push({ x: w / 2, y: gy - 24, r: 70, ry: 0.4, col: '#fff0d0', a: 0.12 }); } };
  for (const k of Object.keys(M)) LM[k] = { w: M[k].w, h: M[k].h, lift: M[k].lift || 0, hd: true, draw: M[k].draw };

  // ---------------------------------------------------------------- oggetti del marciapiede
  const G = 229;
  PR.coqueiro = (c) => { const { px, X, ink } = c;                                                 // palma da cocco, tronco curvo
    for (let j = 0; j < 44; j++) { const x = X + 6 + Math.sin(j / 44 * 1.4) * 5; px(ink, x - 1, G - j, 4, 1); px(j % 4 ? '#6a5236' : '#7a6040', x, G - j, 2, 1); }
    const tx = X + 6 + Math.sin(1.4) * 5, ty = G - 45;
    for (let f = 0; f < 7; f++) { const a = -2.8 + f * 0.9 + Math.sin(c.t * 1.5 + f) * 0.05; for (let k = 0; k < 13; k++) { const x = tx + Math.cos(a) * k, y = ty + Math.sin(a) * k + k * k * 0.04; px(k % 3 ? '#2a6a34' : '#3a8a44', x, y, 2, 1); } }
    px('#5a3a1e', tx - 1, ty + 1, 2, 2); px('#6a4a24', tx + 1, ty + 2, 2, 2); };
  PR.quiosque = (c) => { const { px, X, ink, S, night } = c;                                         // chiosco del cocco sulla spiaggia
    px(ink, X - 1, G - 14, 26, 14); px('#e8e4d4', X, G - 13, 24, 12); px('#1a6a4a', X, G - 13, 24, 3); px('#2a8a5a', X, G - 13, 24, 1);
    for (let k = 0; k < 4; k++) { px('#3a8a3a', X + 3 + k * 5, G - 9, 3, 3); px('#7aba4a', X + 3 + k * 5, G - 9, 1, 1); }
    px(ink, X - 3, G - 22, 30, 3); px('#e8c84a', X - 2, G - 21, 28, 1); for (let k = 0; k < 28; k += 4) px('#1a6a4a', X - 2 + k, G - 21, 2, 1);
    if (S && S.text) S.text(c.g, 'COCO', X + 4, G - 30, night > 0.3 ? '#ffd23f' : '#1a4a2a', 1);
    if (night > 0.3 && S && S.lightAdd) S.lightAdd(X + 12, G - 10, 30, 14, '255,220,150', 0.5 * night); };
  PR.orelhao = (c) => { const { px, X, ink } = c;                                                    // il telefono pubblico a guscio
    px(ink, X + 4, G - 16, 3, 16); px('#5a5e68', X + 5, G - 16, 1, 16);
    for (let j = 0; j < 12; j++) { const hw = 6 * Math.sin(Math.min(1, (j + 2) / 12) * Math.PI * 0.62); px(ink, X + 5.5 - hw - 1, G - 28 + j, hw * 2 + 2, 1); px(j < 3 ? '#f0b020' : '#e8a020', X + 5.5 - hw, G - 28 + j, hw * 2, 1); }
    px('#1a4aa8', X + 3, G - 20, 5, 4); px('#8a8e98', X + 4, G - 19, 3, 2); };
  PR.bandieraBR = (c) => { const { px, X, ink, t } = c;
    px(ink, X, G - 36, 2, 36); const w = Math.sin(t * 2.2 + X) * 0.6, y = G - 35 + w;
    px('#1a8a3a', X + 2, y, 16, 10); for (let j = 0; j < 5; j++) { const hw = 6 - Math.abs(j - 2) * 2.4 - 0.5; px('#f0d020', X + 10 - hw, y + 2.5 + j * 1.1, hw * 2, 1.1); } px('#1a3a9a', X + 8, y + 3.5, 4, 3); };
  PR.poste = (c) => { const { px, X, ink, t } = c;                                                    // palo della luce coi fili attorcigliati
    px(ink, X, G - 52, 3, 52); px('#6a6058', X + 1, G - 52, 1, 52); px(ink, X - 6, G - 48, 15, 2); px('#4a4e58', X - 4, G - 46, 6, 5);
    for (let k = 0; k < 5; k++) for (let x = -14; x < 18; x++) px(ink, X + x, G - 46 + k * 1.5 + Math.abs(x) * 0.08 + Math.sin(x * 0.3 + k) * 1.2, 1, 1);
    for (let k = 0; k < 3; k++) { const yy = G - 40 + k * 3; for (let j = 0; j < 4; j++) px(ink, X - 3 + j * 2, yy + Math.sin(j + k) * 2, 2, 1); }   // matasse
    px('#ffb050', X + 4, G - 50, 2, 1); if (c.night > 0.25 && c.S && c.S.lightAdd) c.S.lightAdd(X + 5, G - 48, 26, 40, '255,170,80', 0.45 * c.night); };
  PR.moto = (c) => { const { px, X, ink } = c;                                                        // moto-taxi parcheggiata
    px(ink, X, G - 6, 6, 6); px('#2a2a30', X + 1, G - 5, 4, 4); px(ink, X + 13, G - 6, 6, 6); px('#2a2a30', X + 14, G - 5, 4, 4);
    px(ink, X + 3, G - 11, 13, 5); px('#c42a1a', X + 4, G - 10, 11, 3); px('#1a1a20', X + 5, G - 12, 6, 2); px('#9aa0b0', X + 15, G - 14, 1, 4); px('#e8e4d4', X + 16, G - 10, 2, 1); };
  PR.carrinho = (c) => { const { px, X, ink, S, night } = c;                                          // carretto della pipoca con l'ombrellone
    px(ink, X, G - 12, 16, 10); px('#e8c84a', X + 1, G - 11, 14, 8); px('#c42a1a', X + 1, G - 11, 14, 2); px(ink, X + 2, G - 3, 3, 3); px(ink, X + 11, G - 3, 3, 3);
    px(ink, X + 7, G - 26, 1, 14); for (let j = 0; j < 4; j++) px(j % 2 ? '#e8e4d4' : '#c42a1a', X + 1 + j, G - 27 + j * 0.5, 13 - j * 2, 1);
    if (S && S.text) S.text(c.g, 'PIPOCA', X - 3, G - 34, night > 0.3 ? '#ffe9b8' : '#2a1a10', 1); };
  PR.calcadao = (c) => { const { px, X } = c;                                                         // il pavimento a onde bianche e nere
    for (let x = 0; x < 40; x++) for (let y = 0; y < 6; y++) { const v = Math.sin((X + x) * 0.32 + y * 0.9); px(v > 0 ? '#c8c4b8' : '#2a2a30', X + x, G + 1 + y, 1, 1); } };

  // ---------------------------------------------------------------- i quartieri
  const D = (o) => Object.assign({ len: 1000, dark: 0.28, farDark: 0.55, signP: 0.55, flick: 0.12, hazeA: 1, glowA: 0.14, broken: 0, gradeA: 0.08, people: 5, landP: 0.14 }, o);
  CITY.rio = [
    D({ id: 'rio_copacabana', name: 'AVENIDA ATLANTICA', len: 1000, kinds: { 'fac:rio_copacabana': 5, 'fac:rio_lapa': 1, hotel: 1.6, tower: 0.6 },
      mid: ['#b8b4a8', '#c4c0b2'], far: ['#141c44', '#182250', '#10183c'], farH: 1.05, win: ['#ffe9b8', '#fff4d8', '#cfe6ff'], signP: 0.65,
      words: ['BAR', 'LANCHONETE', 'SUCOS', 'HOTEL', 'FARMACIA', 'CHOPP', 'PADARIA', 'ACAI'], neon: ['#ff2e88', '#2ee6ff', '#ffd23f', '#3aff7a'],
      haze: [50, 80, 120], glow: [255, 180, 120], lamp: '#ffd090', grade: [120, 200, 230], gradeA: 0.1, land: 'paodeacucar|paodeacucar|cristo', landP: 0.3, people: 9 }),
    D({ id: 'rio_morro', name: 'MORRO DA LUA', len: 1200, kinds: { 'fac:rio_favela': 8, 'fac:rio_lapa': 0.8 },
      mid: ['#9a4a2a', '#b0506a'], far: ['#1a1830', '#201c3a', '#16142c'], farH: 1.15, win: ['#ffcf7a', '#ffe0a0', '#8ab4ff'], dark: 0.25, signP: 0.7, flick: 0.3,
      words: ['BAR', 'BIROSCA', 'ACAI', 'LAN HOUSE', 'MOTO TAXI', 'SALAO', 'BAILE', 'MERCADO'], neon: ['#ff2e88', '#3aff7a', '#ffd23f', '#2ee6ff', '#ff5a3a'],
      haze: [110, 70, 50], glow: [255, 150, 70], lamp: '#ffb050', grade: [255, 150, 80], gradeA: 0.12, land: 'morro|morro|morro|morro|morro|morro|morro|cristo', landP: 0.5, people: 10 }),
    D({ id: 'rio_lapa', name: 'LAPA', len: 900, kinds: { 'fac:rio_lapa': 5, 'fac:rio_favela': 1.5, boutique: 0.6 },
      mid: ['#a8503a', '#3a7a6a'], far: ['#201838', '#281c44', '#1a1430'], farH: 0.95, win: ['#ffd98a', '#ffc46a', '#ffe9b8'], signP: 0.8, flick: 0.2,
      words: ['SAMBA', 'BAR', 'CHOPERIA', 'BOTECO', 'FORRO', 'CACHACA', 'PAGODE'], neon: ['#ff2e88', '#ffd23f', '#3aff7a', '#b07bff'],
      haze: [100, 60, 80], glow: [255, 140, 110], lamp: '#ffc070', grade: [255, 140, 120], gradeA: 0.11, land: 'arcos|cristo', landP: 0.3, people: 11 }),
  ];
  // monumenti: nel morro ogni tessera lontana è collina di favela (il Cristo ogni 8), negli altri quartieri uno ogni 6 tessere
  const ogni = { rio_copacabana: [6, 3], rio_morro: [1, 0], rio_lapa: [6, 2] };
  for (const d of CITY.rio) { d.landEvery = ogni[d.id][0]; d.landPhase = ogni[d.id][1]; }
  const PROPS = { rio_copacabana: ['coqueiro', 'quiosque', 'calcadao', 'orelhao', 'carrinho', 'calcadao', 'bandieraBR'], rio_morro: ['poste', 'moto', 'orelhao', 'poste', 'carrinho', 'bandieraBR'],
    rio_lapa: ['coqueiro', 'orelhao', 'moto', 'carrinho', 'poste'] };
  for (const d of CITY.rio) { d.props = PROPS[d.id]; d.propP = 0.85; }
  // l'asfalto di Rio: la riga gialla del bordo e qualche rattoppo
  const RD = Street2D.CITY_ROAD;
  if (RD) RD.rio = (c) => { const { px, x0, ppm, r } = c; px('#d8a020', x0, 239, ppm * 9, 1); if (r(71) < 0.35) { const x = x0 + r(72) * ppm * 6, y = 250 + Math.floor(r(73) * 60); px('#2a2c3a', x, y, 14 + Math.floor(r(74) * 16), 5); px('#34364a', x + 2, y + 1, 8, 1); } };
})();
