// ============================================================================
//  Night Run · Interni in alta definizione (dopo interni.js)
//  Le scene rifatte con più dettaglio: doppia densità (ss 2, come la strada in qualità alta: si disegna a mezze unità
//  sulle coordinate 640×360), tre piani di profondità (fondo, chi ti serve, bancone e oggetti in primo piano tagliati dal
//  bordo), materiali con 3-4 toni per colore (ombre verso il blu-viola, luci verso il giallo), luci vere (lampade con il
//  cono e la pozza, insegne, frigo, fari delle auto che passano e scorrono sui muri), persone disegnate come il
//  protagonista (pgStanding di personaggio.js) e piccole animazioni.
//  Tutti e nove: bar (Nabir), benzinaio (Rossana), Sosta 24 (Phill Grill), Motel 4Ever (Tito), Officina Nico, Luca, Russian Kùstòm (Jeshka), Autosalone (Rocco Lostallone), sfascio (Massimo Lo Sfascio).
//  Scritte col carattere 5×7 leggibile (t5, neon5, sign). Le scene vecchie a densità semplice sono state tolte (v0.77).
// ============================================================================
(() => {
  const NI = window.NightInterni; if (!NI || !NI.kit || !NI.SCENE) return;
  const { W, H, rng, glow, cone, neon, carPic, traffic, rain, drops, text, textW } = NI.kit;
  const SS = 2;
  // rettangolo a mezze unità (alla doppia densità un'unità sono 2 pixel veri)
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * SS) / SS, Math.round(y * SS) / SS, Math.round(w * SS) / SS, Math.round(h * SS) / SS); };
  const P = (g, x, y, c, s = 0.5) => R(g, x, y, s, s, c);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  // rampa di colore con lo spostamento di tinta: ombre verso il blu-viola, luci verso il giallo caldo
  const ramp = (base) => ({ dd: mix(mix(base, '#1a1430', 0.45), '#000000', 0.35), d: mix(base, '#2a2040', 0.35), b: base, l: mix(base, '#fff2c8', 0.3), ll: mix(base, '#fffbe8', 0.6) });
  const smooth = (g, x, y, w, h, stops, vert = true) => { const gr = vert ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0); for (const [o, c] of stops) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(x, y, w, h); };
  const ell = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const INK = '#0b0810';

  // ---------------------------------------------------------------- pezzi d'arredo in HD
  // bottiglia: forma (vino, quadrata, alta, tonda), vetro col colore e la luce da dietro, etichetta, tappo, riflesso
  function bottle(g, x, base, kind, col, r) {
    const C = ramp(col), w = kind === 'tonda' ? 9 : kind === 'quadra' ? 9 : kind === 'alta' ? 6 : 7, h = kind === 'alta' ? 30 : kind === 'tonda' ? 18 : kind === 'quadra' ? 20 : 25;
    const neck = kind === 'quadra' ? 4 : kind === 'tonda' ? 5 : 8, nw = kind === 'tonda' ? 3 : 2.5, top = base - h;
    R(g, x - 0.5, top - 0.5, w + 1, h + 1, INK); R(g, x + (w - nw) / 2 - 0.5, top - neck - 0.5, nw + 1, neck + 1, INK);
    if (kind === 'tonda') { ell(g, x + w / 2, base - h / 2 + 2, w / 2 + 1, h / 2 - 1, INK); ell(g, x + w / 2, base - h / 2 + 2, w / 2 + 0.5, h / 2 - 1.5, C.b); }
    else { R(g, x, top + (kind === 'quadra' ? 0 : 3), w, h - (kind === 'quadra' ? 0 : 3), C.b); if (kind !== 'quadra') { R(g, x + 0.5, top + 1.5, w - 1, 2, C.b); R(g, x + 1.5, top + 0.5, w - 3, 1, C.b); } }
    R(g, x + (w - nw) / 2, top - neck, nw, neck + 1, C.b);
    R(g, x + w - 2, top + 3, 1.5, h - 4, C.d);                                        // lato in ombra
    R(g, x + 1, top + 3, 1, h - 6, C.ll); P(g, x + 1, top + 1.5, '#ffffff');         // riflesso del vetro
    R(g, x + 1, base - 4, w - 2, 2, C.l);                                             // la luce del ripiano da sotto, nel liquido
    const lab = kind === 'alta' ? 0 : 1;
    if (lab || r() < 0.5) { const ly = base - h * 0.55, lc = ['#efe6cc', '#d8c27a', '#1a1a20', '#e8e0d0', '#7a1a1a'][Math.floor(r() * 5)]; R(g, x + 0.5, ly, w - 1, h * 0.28, lc); R(g, x + 1.5, ly + 1.5, w - 3, 0.5, mix(lc, '#000000', 0.4)); R(g, x + 1.5, ly + 3, (w - 3) * 0.6, 0.5, mix(lc, '#000000', 0.3)); R(g, x + 0.5, ly, w - 1, 0.5, mix(lc, '#ffffff', 0.4)); }
    R(g, x + (w - nw) / 2 - 0.5, top - neck - 1.5, nw + 1, 2, ['#c8a040', '#1a1a1a', '#8a1a1a', '#c8ccd4'][Math.floor(r() * 4)]);   // tappo
    return w;
  }
  // ripiano di vetro con la striscia di luce calda sotto e le bottiglie
  function shelf(g, x, y, w, r) {
    let xx = x + 3;
    const kinds = ['vino', 'quadra', 'alta', 'tonda', 'vino', 'vino', 'alta', 'quadra'], cols = ['#2f6a34', '#8a4a1a', '#b88a30', '#3a5a9a', '#8a2030', '#d8d0b0', '#4a2a6a', '#c86a20', '#2a2a30', '#7a9a3a'];
    while (xx < x + w - 10) { const bw = bottle(g, xx, y, kinds[Math.floor(r() * kinds.length)], cols[Math.floor(r() * cols.length)], r); xx += bw + 1.5 + Math.floor(r() * 3); }
    R(g, x, y, w, 2, 'rgba(200,230,240,.55)'); R(g, x, y, w, 0.5, 'rgba(255,255,255,.8)'); R(g, x, y + 2, w, 1, 'rgba(10,8,16,.6)');
  }
  // tazzina col piattino
  function cup(g, x, y, steam) { ell(g, x + 5, y + 6, 8, 1.8, '#d8d4cc'); ell(g, x + 5, y + 5.5, 7.5, 1.4, '#f6f2ea'); R(g, x, y, 10, 5, '#f6f2ea'); R(g, x + 7, y, 3, 5, '#d0ccc4'); R(g, x + 1, y, 1, 4, '#ffffff'); R(g, x, y - 0.5, 10, 1, '#3a1a08'); R(g, x + 10, y + 1, 2.5, 2.5, '#e8e4dc'); R(g, x + 10.5, y + 1.5, 1.5, 1.5, '#9a968e'); }
  // sgabello in primo piano: seduta di pelle rossa, colonna cromata (tagliato dal bordo in basso)
  function stool(g, x, y) {
    R(g, x - 2, y + 6, 4, 60, '#2a2c34'); R(g, x - 2, y + 6, 1.5, 60, '#9aa0ae'); R(g, x + 1, y + 6, 1, 60, '#16181e');
    ell(g, x, y + 30, 14, 2.5, '#1a1c22'); ell(g, x, y + 29.5, 13, 1.8, '#7a808e');                       // anello poggiapiedi
    ell(g, x, y + 3, 24, 7, INK); ell(g, x, y + 2, 23, 6, '#5a1414'); ell(g, x, y + 1, 22, 5, '#8a2020'); ell(g, x - 6, y - 0.5, 9, 2, '#b84a3a'); ell(g, x - 8, y - 1, 4, 1, '#e0806a');
    for (let k = -18; k <= 18; k += 6) P(g, x + k, y + 5 + Math.abs(k) * 0.05, '#3a0a0a', 1);              // bottoni della trapuntatura
  }
  // insegna di carta / poster
  const poster = (g, x, y, w, h, bgc, lines) => { R(g, x - 0.5, y - 0.5, w + 1, h + 1, INK); R(g, x, y, w, h, bgc); for (const [t, c, sc, dy] of lines) text(g, t, x + (w - textW(t, sc)) / 2, y + dy, c, sc); };

  // ---------------------------------------------------------------- IL BAR
  // Nabir, il barista (stessa pixel art del protagonista): ricci, barba corta, camicia; va dalla macchina del caffè alla vetrinetta e torna
  const BARISTA = { pelle: 3, capelli: 'ricci', capCol: 0, testa: 'niente', testaCol: 0, sopra: 'camicia', sopraCol: 3, barba: 'corta', occhiali: 'no' };
  const STAZ = [{ x: 248, s: 4.5, cosa: 'caffe' }, { x: 380, s: 3 }, { x: 512, s: 3.5, cosa: 'brioche' }, { x: 380, s: 2.5 }];
  const WALK = 46;                                          // unità al secondo
  function baristaAt(t) {
    // percorso a tappe che si ripete: ferma, cammina, ferma...
    const legs = []; let T = 0;
    for (let i = 0; i < STAZ.length; i++) { const a = STAZ[i], b = STAZ[(i + 1) % STAZ.length], d = Math.abs(b.x - a.x) / WALK; legs.push({ t0: T, t1: T + a.s, x: a.x, stop: a }); T += a.s; legs.push({ t0: T, t1: T + d, a: a.x, b: b.x }); T += d; }
    const tt = t % T; const L = legs.find((l) => tt >= l.t0 && tt < l.t1) || legs[0];
    if (L.stop) return { x: L.x, walk: false, dir: L.stop.cosa === 'caffe' ? -1 : L.stop.cosa === 'brioche' ? 1 : 1, cosa: L.stop.cosa, k: (tt - L.t0) / (L.t1 - L.t0) };
    const f = (tt - L.t0) / (L.t1 - L.t0); return { x: L.a + (L.b - L.a) * f, walk: true, dir: L.b > L.a ? 1 : -1, ph: (tt - L.t0) * 1.6 };
  }

  const BAR = {
    ss: SS, focus: 235, amb: 'bar', grade: '255,170,90', gradeA: 0.05,
    static(g, r, S) {
      // ---- soffitto a travi e cornicione
      R(g, 0, 0, W, 12, '#140d09'); for (let x = 0; x < W; x += 40) { R(g, x, 0, 26, 10, '#24170e'); R(g, x, 9, 26, 1, '#3a2614'); R(g, x + 25, 0, 1, 10, '#0c0806'); }
      R(g, 0, 12, W, 4, '#3a2618'); R(g, 0, 12, W, 1, '#6a4a2a'); R(g, 0, 15.5, W, 0.5, '#0c0806');
      // ---- carta da parati verde scuro con il motivo damascato (rombi e gigli a mezze unità), più scura in alto
      R(g, 0, 16, W, 136, '#1c332d');
      for (let y = 18, row = 0; y < 150; y += 12, row++) for (let x = (row % 2) * 8; x < W; x += 16) {
        const c = '#24443b', c2 = '#2c5246';
        P(g, x + 3, y, c, 1); P(g, x + 2, y + 1, c, 1); P(g, x + 4, y + 1, c, 1); P(g, x + 1, y + 2, c, 1); P(g, x + 5, y + 2, c, 1); P(g, x + 2, y + 3, c, 1); P(g, x + 4, y + 3, c, 1); P(g, x + 3, y + 4, c, 1);
        P(g, x + 3, y + 2, c2, 1); P(g, x + 3, y + 6, c, 0.5); P(g, x + 3, y + 7, c, 0.5);
      }
      smooth(g, 0, 16, W, 136, [[0, 'rgba(6,4,10,.55)'], [0.45, 'rgba(6,4,10,.12)'], [1, 'rgba(6,4,10,.25)']]);
      R(g, 0, 150, W, 3, '#8a6a30'); R(g, 0, 150, W, 1, '#d8b060'); R(g, 0, 152.5, W, 0.5, '#3a2a10');        // listello d'ottone
      { const B2 = ramp('#3a2212'); R(g, 0, 153, W, 30, B2.d); for (let x = 2; x < W; x += 32) { R(g, x, 156, 28, 24, B2.b); R(g, x, 156, 28, 1, B2.dd); R(g, x, 179, 28, 1, B2.l); R(g, x + 27, 156, 1, 24, B2.l); } smooth(g, 0, 153, W, 30, [[0, 'rgba(6,4,10,.35)'], [1, 'rgba(6,4,10,.6)']]); }   // boiserie sotto lo specchio
      // ---- la vetrina sulla strada (a sinistra), incassata nel muro con lo sguincio
      R(g, 8, 24, 184, 152, '#120c08'); R(g, 10, 26, 180, 148, '#2a1a10');
      R(g, 186, 28, 4, 144, '#3e2818'); R(g, 10, 28, 4, 144, '#1a100a');                                       // sguinci: luce a destra, ombra a sinistra
      NI.kit.outside(g, 14, 30, 172, 136, r, { sky0: '#05061a', sky1: '#21142e' });
      S.carK = 1.24; S.car = carPic(1.24);
      // davanzale di marmo con la pianta e la lavagnetta
      R(g, 6, 168, 188, 6, '#c8c2b6'); R(g, 6, 168, 188, 1, '#f0ece2'); R(g, 6, 173.5, 188, 0.5, '#5a5448');
      R(g, 150, 150, 18, 18, INK); R(g, 151, 151, 16, 17, '#9a4a2a'); R(g, 151, 151, 16, 2, '#c87050'); R(g, 163, 152, 3, 15, '#6a2a14');   // vaso di coccio
      for (let k = 0; k < 26; k++) { const a = -1.4 + k * 0.11, len = 10 + r() * 14; g.strokeStyle = k % 3 ? '#2e6a34' : '#4a8a3a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(159, 151); g.quadraticCurveTo(159 + Math.cos(a) * len * 0.5, 151 - len * 0.7, 159 + Math.cos(a) * len, 151 - Math.sin(-a) * 2 - len * 0.6); g.stroke(); }
      R(g, 24, 140, 40, 28, '#5a3a1e'); R(g, 26, 142, 36, 24, '#1e2420'); text(g, 'OGGI', 30, 145, '#f0ece2', 1); R(g, 30, 152, 26, 0.5, '#c8c2b6'); R(g, 30, 156, 20, 0.5, '#c8c2b6'); R(g, 30, 160, 24, 0.5, '#e0a0a0');
      // ---- la bacheca di sughero coi lavori: cornice smussata, sughero granuloso, foglietti un po' storti, puntine con l'ombra
      R(g, 197, 23, 96, 92, INK); R(g, 198, 24, 94, 90, '#6a4424'); R(g, 198, 24, 94, 1.5, '#9a6a3a'); R(g, 198, 112.5, 94, 1.5, '#3a2210');
      R(g, 203, 29, 84, 80, '#b88a52');
      for (let k = 0; k < 900; k++) P(g, 203 + r() * 84, 29 + r() * 80, ['#a07440', '#c89a62', '#986a38', '#d4a870'][Math.floor(r() * 4)]);
      smooth(g, 203, 29, 84, 80, [[0, 'rgba(0,0,0,.25)'], [0.15, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.15)']]);
      const notes = [[208, 35, 25, 20, '#f4f1e6', -0.06], [237, 33, 23, 27, '#ffe9a8', 0.04, true], [264, 37, 20, 18, '#f4f1e6', 0.08], [210, 61, 30, 22, '#cfe8ff', 0.03], [245, 64, 20, 18, '#f4f1e6', -0.07], [269, 59, 14, 22, '#ffd0d8', 0.05], [216, 87, 24, 16, '#f4f1e6', -0.04], [248, 86, 30, 18, '#ffe9a8', 0.06]];
      for (const [x, y, w, h, c, a, first] of notes) {
        g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 1.5, -h / 2 + 1.5, w, h);
        g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = mix(c, '#000000', 0.08); g.fillRect(-w / 2, h / 2 - 2, w, 2);
        g.fillStyle = '#8a8478'; for (let yy = -h / 2 + 5; yy < h / 2 - 3; yy += 3) g.fillRect(-w / 2 + 2.5, yy, w - 5 - Math.floor(r() * 6), 0.5);
        if (first) { g.strokeStyle = '#4ade80'; g.lineWidth = 1; g.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1); }
        g.restore();
        const pc = ['#c42a1a', '#2a6ad8', '#2a9a4a', '#e8b030'][Math.floor(r() * 4)]; ell(g, x + w / 2 + 1, y + 3, 1.6, 1, 'rgba(0,0,0,.4)'); ell(g, x + w / 2, y + 2, 1.6, 1.6, pc); P(g, x + w / 2 - 0.5, y + 1.5, '#ffffff');
      }
      // la polaroid della squadra
      g.save(); g.translate(280, 96); g.rotate(-0.12); R(g, -8, -9, 16, 18, '#f4f1e6'); R(g, -6.5, -7.5, 13, 11, '#3a6a8a'); R(g, -6.5, -1, 13, 4.5, '#2a7a3a'); for (let k = 0; k < 5; k++) R(g, -5.5 + k * 2.6, -3.5, 1.5, 3, k % 2 ? '#c42a1a' : '#f4f1e6'); g.restore();
      text(g, 'BACHECA', 228, 17.5, '#e8d8a0', 1);
      // ---- lo specchio dietro al banco con le mensole di vetro e le bottiglie
      R(g, 298, 20, 324, 134, INK); R(g, 300, 22, 320, 130, '#3a2414'); R(g, 300, 22, 320, 1.5, '#7a5030');
      smooth(g, 304, 26, 312, 122, [[0, '#2a2e36'], [0.5, '#1c1e26'], [1, '#121418']]);
      g.save(); g.globalAlpha = 0.07; g.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(320 + k * 70, 26); g.lineTo(350 + k * 70, 26); g.lineTo(300 + k * 70, 148); g.lineTo(270 + k * 70, 148); g.closePath(); g.fill(); } g.restore();   // riflessi diagonali
      for (let k = 0; k < 3; k++) shelf(g, 306, 62 + k * 38, 308, r);
      // ---- la tv in alto a destra sulla staffa
      R(g, 584, 4, 4, 8, '#2a2a30'); R(g, 546, 10, 82, 50, INK); R(g, 548, 12, 78, 46, '#202024'); R(g, 551, 15, 72, 38, '#0a0c10');
      // ---- il retro banco: piano scuro col bordo d'ottone, ante di legno a riquadri, il frigo delle bibite
      R(g, 0, 182, W, 6, '#24160c'); R(g, 0, 182, W, 1, '#5a3a20'); R(g, 0, 187, W, 1, '#b08a40');
      const WD = ramp('#4a2c16');
      R(g, 0, 188, W, 62, WD.d);
      for (let x = 4; x < W; x += 66) {
        R(g, x, 192, 60, 54, WD.dd); R(g, x + 0.5, 192.5, 59, 53, WD.b);
        R(g, x + 5, 197, 50, 44, WD.d); R(g, x + 5.5, 197.5, 49, 43, WD.b); R(g, x + 5, 197, 50, 1, WD.dd); R(g, x + 5, 240.5, 50, 1, WD.l); R(g, x + 54.5, 197, 1, 44, WD.l);   // riquadro in rilievo
        for (let k = 0; k < 6; k++) R(g, x + 8 + r() * 44, 200 + r() * 36, 1, 4 + r() * 8, WD.l);          // venature
        ell(g, x + 30, 218, 1.6, 1.6, '#d8b060'); P(g, x + 29.5, 217.5, '#fff2c0');
      }
      R(g, 418, 190, 76, 58, INK); R(g, 420, 192, 72, 54, '#c8ccd4'); R(g, 420, 192, 72, 1, '#ffffff');      // frigo inox
      R(g, 424, 196, 64, 46, '#1a3048'); smooth(g, 424, 196, 64, 46, [[0, 'rgba(160,210,255,.35)'], [1, 'rgba(160,210,255,.05)']]);
      for (let k = 0; k < 3; k++) { R(g, 425, 211 + k * 14, 62, 1, '#9ab8d8'); for (let b = 0; b < 9; b++) { const bc = ['#c42a1a', '#e8b030', '#2a9a4a', '#f4f1e6', '#2a6ad8'][(b + k) % 5]; R(g, 427 + b * 6.8, 201 + k * 14, 4.5, 10, bc); R(g, 427.5 + b * 6.8, 202 + k * 14, 1, 8, 'rgba(255,255,255,.5)'); } }
      R(g, 486, 200, 2, 16, '#9aa0ae');
      // ---- macchina del caffè cromata sul retro banco, col macinino accanto
      const mx = 204, my = 130;
      R(g, mx - 1, my - 1, 90, 54, INK);
      smooth(g, mx, my, 88, 52, [[0, '#e8ecf2'], [0.25, '#9aa2ae'], [0.5, '#f4f6fa'], [0.75, '#7a828e'], [1, '#c8ccd4']], false);
      R(g, mx, my, 88, 8, '#2a2a30'); R(g, mx, my, 88, 1, '#6a6a74'); for (let k = 0; k < 6; k++) cup(g, mx + 4 + k * 14, my - 7, false);   // scaldatazze con le tazzine
      R(g, mx, my + 8, 6, 44, '#8a1a1a'); R(g, mx + 82, my + 8, 6, 44, '#6a1010'); R(g, mx, my + 8, 1.5, 44, '#c84a3a');   // fianchi rossi
      ell(g, mx + 44, my + 18, 6, 6, INK); ell(g, mx + 44, my + 18, 5, 5, '#f4f1e6'); R(g, mx + 44, my + 15, 0.6, 3.5, '#c42a1a'); text(g, 'ESPRESSO', mx + 28, my + 27, '#5a1010', 1);
      for (let k = 0; k < 3; k++) { const gx = mx + 14 + k * 26; R(g, gx - 1, my + 34, 14, 7, INK); R(g, gx, my + 35, 12, 5, '#c8ccd4'); R(g, gx, my + 35, 12, 1, '#ffffff'); R(g, gx + 10, my + 37, 12, 2.5, '#1a1a1e'); R(g, gx + 4, my + 40, 4, 3, '#5a5e66'); }
      R(g, mx + 70, my + 30, 1.5, 16, '#c8ccd4');                                   // lancia del vapore
      R(g, mx - 18, my + 8, 14, 44, INK); R(g, mx - 17, my + 22, 12, 30, '#2a2a30'); R(g, mx - 17, my + 22, 3, 30, '#4a4a54');   // macinino
      g.fillStyle = INK; g.beginPath(); g.moveTo(mx - 19, my + 8); g.lineTo(mx - 3, my + 8); g.lineTo(mx - 7, my + 22); g.lineTo(mx - 15, my + 22); g.closePath(); g.fill();
      g.fillStyle = 'rgba(200,220,240,.35)'; g.beginPath(); g.moveTo(mx - 18, my + 9); g.lineTo(mx - 4, my + 9); g.lineTo(mx - 7.5, my + 21); g.lineTo(mx - 14.5, my + 21); g.closePath(); g.fill();
      for (let k = 0; k < 30; k++) ell(g, mx - 11 + (r() - 0.5) * 9, my + 14 + r() * 7, 1, 0.7, ['#3a1a08', '#5a2a10', '#2a1206'][k % 3]);   // chicchi
      // ---- insegne e quadretti sul muro
      poster(g, 568, 66, 44, 30, '#e8e0c8', [['LOTTERIA', '#c42a1a', 1, 4], ['GRATTA', '#1a1a1a', 1, 13], ['E VINCI', '#1a1a1a', 1, 20]]);
      // ---- primo piano: si disegna in dyn (dopo il barista), qui solo in cache
      S.front = document.createElement('canvas'); S.front.width = W * SS; S.front.height = H * SS;
      const f = S.front.getContext('2d'); f.setTransform(SS, 0, 0, SS, 0, 0); f.imageSmoothingEnabled = false; front(f, rng(77));
    },
    dyn(g, t, S) {
      // fuori: il traffico, la tua auto sotto il lampione, la pioggia
      g.save(); g.beginPath(); g.rect(14, 30, 172, 136); g.clip();
      traffic(g, 14, 30, 172, 136, t, 2);
      if (S.car) g.drawImage(S.car, 34, 166 - S.car.height / SS + 8, S.car.width / SS, S.car.height / SS);
      R(g, 148, 64, 3, 102, '#2a2d38'); R(g, 138, 62, 18, 4, '#3a3e4a'); glow(g, 148, 68, 50, '255,207,122', 0.5); cone(g, 148, 68, 10, 74, 98, '255,207,122', 0.18);
      rain(g, 14, 30, 172, 136, t, 0.28);
      g.restore();
      drops(g, 14, 30, 172, 136, rng(5)); NI.kit.frame(g, 14, 30, 172, 136, '#3a2416', 2, 1);
      // riflesso dell'interno sul vetro (le lampade) e insegna al neon appesa
      glow(g, 70, 60, 26, '255,190,110', 0.12); glow(g, 120, 46, 20, '255,190,110', 0.08);
      const fl = Math.sin(t * 13) * Math.sin(t * 7.1) > 0.86 ? 0.2 : 1;
      R(g, 30, 32, 0.5, 8, '#1a1a1a'); R(g, 62, 32, 0.5, 8, '#1a1a1a'); neon(g, 'BAR', 28, 40, '255,90,60', 3, fl);
      // tv: la partita
      R(g, 551, 15, 72, 38, '#2a7a3a'); R(g, 551, 33.5, 72, 0.5, '#e8f0e8'); ell(g, 587, 34, 6, 6, 'rgba(232,240,232,.5)'); ell(g, 587, 34, 5.5, 5.5, '#2a7a3a');
      for (let k = 0; k < 8; k++) { const px = 553 + ((k * 13 + t * (k % 2 ? 9 : -7)) % 68 + 68) % 68; R(g, px, 18 + (k * 7) % 31, 1.5, 3, k % 2 ? '#c43a2a' : '#f4f1e6'); }
      R(g, 551, 15, 72, 38, `rgba(255,255,255,${0.03 + 0.03 * Math.sin(t * 20)})`); glow(g, 587, 50, 46, '120,220,140', 0.1);
      // Nabir dietro al banco
      const B = baristaAt(t);
      if (typeof pgStanding === 'function') {
        g.save();
        if (B.dir < 0) { g.translate(B.x * 2, 0); g.scale(-1, 1); }
        pgStanding(g, B.x, 330, 1.95, B.ph || 0, B.walk, BARISTA, 0.18, t + 3.1, 'idle');
        g.restore();
      }
      // al caffè: sbuffi di vapore dal gruppo; alla vetrinetta: niente (sceglie la brioche)
      if (B.cosa === 'caffe' && B.k > 0.2) for (let k = 0; k < 7; k++) { const d = ((t * 24 + k * 6) % 34); g.fillStyle = `rgba(235,235,245,${0.4 * (1 - d / 34)})`; ell(g, 276 + Math.sin(k + t * 2) * 3, 168 - d, 1.5 + d / 9, 1.5 + d / 9, g.fillStyle); }
      // il primo piano: bancone, vetrinetta, sgabelli
      g.drawImage(S.front, 0, 0, W, H);
      // vapore dalla tazzina sul bancone
      for (let k = 0; k < 4; k++) { const d = ((t * 8 + k * 5) % 20); g.fillStyle = `rgba(240,240,240,${0.32 * (1 - d / 20)})`; ell(g, 389 + Math.sin(t * 2 + k) * 2, 236 - d, 1 + d / 14, 1 + d / 14, g.fillStyle); }
      // ---- luci: lampade a sospensione di vetro verde, coni, pozze sul marmo, bagliore del frigo e delle mensole
      for (const lx of [96, 300, 476]) {
        R(g, lx - 0.25, 0, 0.5, 34, '#1a1a1a');
        g.fillStyle = INK; g.beginPath(); g.moveTo(lx - 15, 47); g.quadraticCurveTo(lx, 30, lx + 15, 47); g.closePath(); g.fill();
        g.fillStyle = '#1e5a34'; g.beginPath(); g.moveTo(lx - 14, 46.5); g.quadraticCurveTo(lx, 31, lx + 14, 46.5); g.closePath(); g.fill();
        g.fillStyle = '#3a8a52'; g.beginPath(); g.moveTo(lx - 9, 42); g.quadraticCurveTo(lx - 4, 35, lx, 35); g.lineTo(lx - 2, 38); g.closePath(); g.fill();
        R(g, lx - 14, 46.5, 28, 1, '#c8a040'); ell(g, lx, 48, 6, 1.5, '#fff2c8');
        glow(g, lx, 50, 64, '255,200,120', 0.4, 0.6); cone(g, lx, 48, 24, 150, 196, '255,196,120', 0.075);
        g.save(); g.globalCompositeOperation = 'lighter'; glow(g, lx, 249, 48, '255,220,160', 0.16, 0.08); g.restore();
      }
      glow(g, 456, 220, 60, '150,200,255', 0.12, 0.7);                                // il frigo
      for (let k = 0; k < 3; k++) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 62 + k * 38, 0, 62 + k * 38 - 30); gr.addColorStop(0, 'rgba(255,170,90,.22)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(304, 32 + k * 38, 312, 30); g.restore(); }
      // i fari di un'auto che passa fuori: una lama di luce che scorre sul muro e sulle bottiglie
      const pass = (t % 9) / 9;
      if (pass < 0.35) { const px = -120 + pass / 0.35 * (W + 240); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(px - 60, 0, px + 60, 0); gr.addColorStop(0, 'rgba(255,245,220,0)'); gr.addColorStop(0.5, 'rgba(255,245,220,.09)'); gr.addColorStop(1, 'rgba(255,245,220,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(px - 50, 16); g.lineTo(px + 70, 16); g.lineTo(px + 30, 182); g.lineTo(px - 90, 182); g.closePath(); g.fill(); g.restore(); }
      // falena intorno alla lampada di mezzo
      const ma = t * 3.1; ell(g, 300 + Math.cos(ma) * 9 + Math.sin(ma * 2.3) * 3, 56 + Math.sin(ma * 1.4) * 5, 1, 0.7, '#e8e0c8');
    },
    hot: [{ x: 198, y: 24, w: 94, h: 90, label: 'Bacheca dei lavori', go: 'Bacheca' }, { x: 0, y: 238, w: 640, h: 30, label: 'Nabir · bancone', go: 'Al bancone' }, { x: 186, y: 122, w: 108, h: 62, label: 'Caffè', go: 'Al bancone' }, { x: 14, y: 30, w: 172, h: 136, label: 'La tua auto', go: 'close' }],
  };
  // il primo piano del bar (disegnato una volta): bancone di marmo e legno, vetrinetta delle brioche, oggetti, sgabelli
  function front(g, r) {
    // piano di marmo: venature, bordo stondato con la luce, ombra sotto
    R(g, 0, 244, W, 12, '#d9d4ca');
    for (let k = 0; k < 26; k++) { let x = r() * W, y = 245 + r() * 10; g.strokeStyle = r() < 0.5 ? 'rgba(120,116,110,.35)' : 'rgba(160,150,140,.3)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += 6 + r() * 14; y += (r() - 0.5) * 3; g.lineTo(x, Math.max(244.5, Math.min(255.5, y))); } g.stroke(); }
    R(g, 0, 244, W, 1, '#fffcf4'); R(g, 0, 254, W, 2, '#b8b2a6'); R(g, 0, 256, W, 1.5, '#5a544a'); R(g, 0, 257.5, W, 2, 'rgba(10,6,12,.55)');
    // fronte di legno a riquadri in rilievo (luce in alto a sinistra), zoccolo scuro, poggiapiedi d'ottone sulle staffe
    const WD = ramp('#6a3a18');
    R(g, 0, 259, W, 101, WD.d);
    for (let x = 6; x < W; x += 106) {
      R(g, x, 266, 98, 66, WD.dd); R(g, x + 1, 267, 96, 64, WD.b);
      R(g, x + 1, 267, 96, 1.5, WD.l); R(g, x + 1, 267, 1.5, 64, WD.l); R(g, x + 1, 329.5, 96, 1.5, WD.dd); R(g, x + 95.5, 267, 1.5, 64, WD.dd);
      R(g, x + 9, 275, 80, 48, WD.d); R(g, x + 9.5, 275.5, 79, 47, WD.b); R(g, x + 9, 275, 80, 1, WD.dd); R(g, x + 9, 322, 80, 1, WD.ll); R(g, x + 88, 275, 1, 48, WD.l);
      for (let k = 0; k < 14; k++) { const vx = x + 12 + r() * 74, vy = 278 + r() * 42; R(g, vx, vy, 1, 3 + r() * 9, r() < 0.5 ? WD.l : WD.d); }
    }
    R(g, 0, 340, W, 20, '#1e120a'); R(g, 0, 340, W, 1, '#3a2414');
    for (let x = 40; x < W; x += 140) { R(g, x, 330, 3, 10, '#8a6a30'); R(g, x, 330, 1, 10, '#e8c870'); }
    R(g, 0, 334, W, 5, '#8a6a30'); R(g, 0, 334, W, 1.5, '#f0d488'); R(g, 0, 335.5, W, 0.5, '#fff6d0'); R(g, 0, 338, W, 1, '#4a3418');
    // vetrinetta delle brioche sul banco: vetro curvo, luce calda dentro, cornetti e paste in due file, cartellini
    const vx = 466, vy = 212;
    R(g, vx - 1, vy - 1, 104, 34, INK); R(g, vx, vy, 102, 32, '#3a2616'); R(g, vx, vy + 28, 102, 4, '#c8a040');
    smooth(g, vx + 2, vy + 2, 98, 26, [[0, 'rgba(255,230,180,.55)'], [1, 'rgba(255,200,130,.25)']]);
    for (let row = 0; row < 2; row++) { R(g, vx + 3, vy + 13 + row * 13, 96, 1, '#e8e0d0'); for (let k = 0; k < 7; k++) {
      const cx = vx + 9 + k * 13.5, cy = vy + 10 + row * 13;
      if ((k + row) % 3 === 0) { ell(g, cx, cy, 5.5, 2.6, '#7a3a10'); ell(g, cx, cy - 0.5, 5, 2.2, '#c87a2a'); for (let s = -3; s <= 3; s += 2) R(g, cx + s, cy - 2, 0.5, 4, '#8a4a18'); ell(g, cx - 1.5, cy - 1.5, 2, 0.6, '#f0b060'); }   // cornetto
      else if ((k + row) % 3 === 1) { ell(g, cx, cy, 4.5, 2.8, '#d8a040'); ell(g, cx, cy - 1, 3, 1.4, '#7a2a1a'); P(g, cx - 1, cy - 1.5, '#e85a3a', 1); }   // crostatina
      else { ell(g, cx, cy, 4.8, 2.6, '#e8d8b8'); ell(g, cx, cy - 1, 3.5, 1.2, '#ffffff'); }   // bombolone
    } }
    g.fillStyle = 'rgba(220,240,255,.18)'; g.beginPath(); g.moveTo(vx, vy + 28); g.quadraticCurveTo(vx + 4, vy - 10, vx + 30, vy - 2); g.lineTo(vx + 30, vy); g.quadraticCurveTo(vx + 8, vy - 4, vx + 4, vy + 28); g.closePath(); g.fill();
    R(g, vx + 2, vy + 2, 98, 0.5, 'rgba(255,255,255,.7)'); R(g, vx + 6, vy + 3, 0.5, 22, 'rgba(255,255,255,.4)');
    for (let k = 0; k < 3; k++) { R(g, vx + 12 + k * 32, vy + 30, 12, 6, '#f4f1e6'); text(g, ['1,20', '1,50', '1,00'][k], vx + 13 + k * 32, vy + 31, '#1a1a1a', 1); }
    // sul banco: la tazzina col piattino, lo zuccheriere di vetro, il porta tovaglioli, il giornale piegato
    cup(g, 382, 238, true);
    R(g, 424, 230, 12, 15, 'rgba(210,230,240,.55)'); R(g, 424, 238, 12, 7, '#f4f1e6'); R(g, 423, 228, 14, 3, '#c8ccd4'); R(g, 425, 231, 1, 12, 'rgba(255,255,255,.7)');
    R(g, 444, 232, 14, 13, '#c8ccd4'); R(g, 445.5, 228, 11, 12, '#f8f6f0'); R(g, 444, 232, 14, 1, '#ffffff');
    g.save(); g.translate(120, 241); g.rotate(-0.05); R(g, -24, -4, 48, 8, '#e8e2cc'); R(g, -24, -4, 48, 1, '#ffffff'); R(g, 0, -4, 0.5, 8, '#c8c0a8'); text(g, 'GAZZETTA', -20, -3, '#c43a6a', 1); g.restore();
    // gli sgabelli in primo piano (tagliati dal bordo in basso)
    stool(g, 150, 312); stool(g, 352, 316); stool(g, 560, 314);
    // l'ombra del primo piano sul pavimento e una leggera vignettatura in basso
    smooth(g, 0, 330, W, 30, [[0, 'rgba(6,4,10,0)'], [1, 'rgba(6,4,10,.55)']]);
  }


  // ================================================================ attrezzi comuni per gli altri interni
  // carattere a pixel 5×7, leggibile (insegne, prezzi, display): px = lato di un pixel in unità (0,5 = un pixel vero)
  const F5 = { A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17], Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
    0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
    '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], ':': [0, 12, 12, 0, 12, 12, 0], '-': [0, 0, 0, 31, 0, 0, 0], '/': [1, 1, 2, 4, 8, 16, 16], '€': [7, 8, 30, 8, 30, 8, 7], "'": [4, 4, 8, 0, 0, 0, 0], '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4], '%': [24, 25, 2, 4, 8, 19, 3], '+': [0, 4, 4, 31, 4, 4, 0], '·': [0, 0, 0, 4, 0, 0, 0], ' ': [0, 0, 0, 0, 0, 0, 0] };
  const LG = (s) => (window.NightLingua && NightLingua.attiva ? NightLingua.trPixel(String(s)) : String(s));   // lingue (v0.241): in italiano resta com'è
  const tw5 = (s, px = 0.5) => LG(s).length * 6 * px - px;
  function t5(g, s, x, y, col, px = 0.5, shadow) {
    let cx = x; g.fillStyle = col; s = LG(s);
    for (const ch of String(s).toUpperCase()) { const f = F5[ch] || F5[' '];
      if (shadow) { g.fillStyle = shadow; for (let r2 = 0; r2 < 7; r2++) for (let c = 0; c < 5; c++) if (f[r2] & (16 >> c)) g.fillRect(cx + c * px + px, y + r2 * px + px, px, px); g.fillStyle = col; }
      for (let r2 = 0; r2 < 7; r2++) for (let c = 0; c < 5; c++) if (f[r2] & (16 >> c)) g.fillRect(cx + c * px, y + r2 * px, px, px);
      cx += 6 * px; }
    return cx - x;
  }
  // scritta al neon col carattere leggibile: tubo colorato, anima bianca, alone
  function neon5(g, s, x, y, rgb, px, on) {
    const w = tw5(s, px), lit = on > 0.1;
    if (lit) glow(g, x + w / 2, y + px * 3.5, w * 0.65, rgb, 0.32 * on, 0.45);
    t5(g, s, x + px * 0.5, y + px * 0.5, 'rgba(0,0,0,.55)', px);
    t5(g, s, x, y, lit ? `rgb(${rgb})` : '#4a4458', px);
    if (lit) { g.save(); g.globalAlpha = 0.4 * on; t5(g, s, x, y, '#ffffff', px); g.restore(); }   // l'anima chiara del tubo, sopra le stesse lettere
  }
  // cartello: fondo, bordo, righe di testo centrate [testo, colore, px, dy]
  function sign(g, x, y, w, h, bgc, lines, border = INK) { R(g, x - 0.5, y - 0.5, w + 1, h + 1, border); R(g, x, y, w, h, bgc); R(g, x, y, w, 0.5, mix(bgc, '#ffffff', 0.3)); for (const [s, c, px, dy] of lines) t5(g, s, x + (w - tw5(s, px)) / 2, y + dy, c, px); }
  // piastrelle (muri o pavimenti dritti) con le fughe e un po' di variazione
  function tiles(g, x, y, w, h, tw, th, base, grout, r, offset) {
    R(g, x, y, w, h, grout);
    for (let yy = y, row = 0; yy < y + h; yy += th, row++) for (let xx = x - (offset && row % 2 ? tw / 2 : 0); xx < x + w; xx += tw) {
      const c = mix(base, r() < 0.5 ? '#ffffff' : '#000000', r() * 0.06); R(g, Math.max(x, xx + 0.5), yy + 0.5, Math.min(tw - 1, x + w - xx - 0.5), th - 1, c); R(g, Math.max(x, xx + 0.5), yy + 0.5, Math.min(tw - 1, x + w - xx - 0.5), 0.5, mix(c, '#ffffff', 0.25)); }
  }
  // pavimento in prospettiva: righe che si allargano verso chi guarda, fughe che vanno al punto di fuga
  function floorP(g, y0, y1, c0, c1, r, vx = W / 2) {
    R(g, 0, y0, W, y1 - y0, c0);
    let y = y0, k = 0; while (y < y1) { const hh = 2 + (y - y0) * 0.16; R(g, 0, y, W, hh, k % 2 ? c0 : c1); R(g, 0, y, W, 0.5, mix(c1, '#000000', 0.25)); y += hh; k++; }
    g.strokeStyle = mix(c1, '#000000', 0.3); g.lineWidth = 0.5; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(vx + i * 22, y0); g.lineTo(vx + i * 22 * (1 + (y1 - y0) / 40), y1); g.stroke(); }
    smooth(g, 0, y0, W, y1 - y0, [[0, 'rgba(6,4,10,.45)'], [0.5, 'rgba(6,4,10,.1)'], [1, 'rgba(6,4,10,.3)']]);
  }
  // tubo fluorescente col suo corpo e la luce (fl 0..1 per lo sfarfallio)
  function tube(g, x, y, w, fl = 1, rgb = '230,245,255') { R(g, x - 1, y - 1, w + 2, 4, '#2a2c34'); R(g, x, y, w, 2, fl > 0.5 ? '#f4fff8' : '#8a9a92'); if (fl > 0.5) { glow(g, x + w / 2, y + 2, w * 0.9, rgb, 0.22 * fl, 0.45); cone(g, x + w / 2, y + 3, w, w * 2.2, 160, rgb, 0.04 * fl); } }
  // finestra sulla notte (sfondo statico) e quello che passa (in dyn): traffico, la tua auto, la pioggia
  function winStatic(g, x, y, w, h, r, opt) { R(g, x - 4, y - 4, w + 8, h + 8, INK); NI.kit.outside(g, x, y, w, h, r, opt || {}); }
  function winDyn(g, S, x, y, w, h, t, seed, carX, carBase, extra) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (extra) extra(g);
    traffic(g, x, y, w, h, t, seed);
    if (S.car && carX !== undefined) g.drawImage(S.car, carX, carBase - S.car.height / SS, S.car.width / SS, S.car.height / SS);
    rain(g, x, y, w, h, t, 0.25);
    g.restore(); drops(g, x, y, w, h, rng(seed + 9));
  }
  // una persona (stessa pixel art del protagonista), anche girata a sinistra
  function pg(g, x, foot, s, look, t, o = {}) {
    if (typeof pgStanding !== 'function') return;
    g.save(); if (o.left) { g.translate(x * 2, 0); g.scale(-1, 1); }
    pgStanding(g, x, foot, s, o.ph || 0, !!o.walk, look, o.light ?? 0.15, t + (o.seed || 0), o.pose || 'idle');
    g.restore();
  }
  // va avanti e indietro tra due punti, fermandosi: { x, walk, left }
  function pace(t, a, b, stop = 3, speed = 40) { const d = Math.abs(b - a) / speed, T = 2 * (stop + d), tt = t % T;
    if (tt < stop) return { x: a, walk: false, left: a > b }; if (tt < stop + d) { const f = (tt - stop) / d; return { x: a + (b - a) * f, walk: true, left: b < a, ph: (tt - stop) * 1.6 }; }
    if (tt < 2 * stop + d) return { x: b, walk: false, left: b < a ? false : true }; const f = (tt - 2 * stop - d) / d; return { x: b + (a - b) * f, walk: true, left: a < b, ph: (tt - 2 * stop - d) * 1.6 }; }
  // bancone frontale (primo piano): piano, fronte colorata a pannelli, zoccolo
  function counterFront(g, y, h, top, faceBase, r, opt = {}) {
    const F = ramp(faceBase);
    R(g, 0, y, W, 8, top); R(g, 0, y, W, 1, mix(top, '#ffffff', 0.5)); R(g, 0, y + 7, W, 1, mix(top, '#000000', 0.5)); R(g, 0, y + 8, W, 2, 'rgba(10,6,12,.5)');
    R(g, 0, y + 10, W, h - 10, F.b);
    if (opt.stripes) for (let x = 0; x < W; x += 4) R(g, x, y + 10, 0.5, h - 10, F.d);
    if (opt.band) { R(g, 0, y + opt.band, W, 5, opt.bandCol); R(g, 0, y + opt.band, W, 1, mix(opt.bandCol, '#ffffff', 0.4)); }
    R(g, 0, y + h - 12, W, 12, F.dd); R(g, 0, y + h - 12, W, 1, F.d);
    smooth(g, 0, y + 10, W, h - 10, [[0, 'rgba(6,4,10,.35)'], [0.3, 'rgba(6,4,10,0)'], [1, 'rgba(6,4,10,.35)']]);
  }
  // pacchi sugli scaffali (market): scatole, bottiglie, lattine, con etichette e cartellini dei prezzi
  function stock(g, x, y, w, r, cols) {
    let xx = x + 1; const C = cols || ['#c42a1a', '#2a6ad8', '#e8b030', '#2a9a4a', '#f4f1e6', '#8a2a8a', '#ff7a3a', '#1a1a1a'];
    while (xx < x + w - 6) { const k = r(), c = C[Math.floor(r() * C.length)];
      if (k < 0.5) { const bw = 6 + Math.floor(r() * 5), bh = 9 + Math.floor(r() * 9); R(g, xx - 0.5, y - bh - 0.5, bw + 1, bh + 0.5, INK); R(g, xx, y - bh, bw, bh, c); R(g, xx, y - bh, bw, 1, mix(c, '#ffffff', 0.35)); R(g, xx + bw - 1.5, y - bh, 1.5, bh, mix(c, '#000000', 0.3)); R(g, xx + 1, y - bh * 0.6, bw - 2, bh * 0.25, '#f4f1e6'); xx += bw + 1; }
      else if (k < 0.8) { for (let q = 0; q < 3; q++) { R(g, xx + q * 4 - 0.5, y - 8.5, 4, 8.5, INK); R(g, xx + q * 4, y - 8, 3, 8, c); R(g, xx + q * 4, y - 8, 3, 1, '#c8ccd4'); R(g, xx + q * 4 + 0.5, y - 6, 0.5, 5, 'rgba(255,255,255,.5)'); } xx += 13; }
      else { const bw = 4; R(g, xx - 0.5, y - 15, bw + 1, 15, INK); R(g, xx, y - 12, bw, 12, c); R(g, xx + 1, y - 15, 2, 3, c); R(g, xx + 0.5, y - 10, 1, 8, 'rgba(255,255,255,.5)'); xx += bw + 1.5; } }
    R(g, x, y, w, 2.5, '#8a8f9e'); R(g, x, y, w, 0.5, '#d8dce4');
    for (let px = x + 8; px < x + w - 8; px += 26) { R(g, px, y + 0.5, 9, 3, '#ffe24a'); t5(g, (1 + Math.floor(r() * 4)) + ',' + (Math.floor(r() * 9)) + '0', px + 0.5, y + 0.8, '#1a1a1a', 0.35); }
  }

  const HD = { bar: BAR };
  // chi ti serve in ogni locale (stesse scelte dell'editor del personaggio): Rossana al benzinaio, Phill Grill alla cassa della Sosta 24
  // (cam: il cameriere che passa), Tito al Motel 4Ever, Nico in officina, Luca, Jeshka a Russian Kùstòm, Rocco Lostallone all'Autosalone,
  // Massimo Lo Sfascio allo sfascio
  const LOOK = {
    benz: { pelle: 1, capelli: 'lunghi', capCol: 2, testa: 'niente', testaCol: 0, sopra: 'felpa', sopraCol: 3, barba: 'no', occhiali: 'no' },
    cass: { pelle: 0, capelli: 'rasati', capCol: 2, testa: 'cappellino', testaCol: 0, sopra: 'felpa', sopraCol: 2, barba: 'corta', occhiali: 'no' },
    cam: { pelle: 3, capelli: 'corti', capCol: 1, testa: 'cappellino', testaCol: 1, sopra: 'camicia', sopraCol: 2, barba: 'piena', occhiali: 'no' },
    port: { pelle: 1, capelli: 'ricci', capCol: 4, testa: 'niente', testaCol: 0, sopra: 'camicia', sopraCol: 5, barba: 'corta', occhiali: 'vista', x: { pazzo: true } },   // Tito: vecchio e pazzo
    luca: { pelle: 2, capelli: 'corti', capCol: 0, testa: 'rovescio', testaCol: 5, sopra: 'felpa', sopraCol: 1, barba: 'corta', occhiali: 'no' },
    nico: { pelle: 2, capelli: 'corti', capCol: 0, testa: 'cappellino', testaCol: 2, sopra: 'felpa', sopraCol: 1, barba: 'corta', occhiali: 'sole', x: { canotta: true, tatuaggi: true, catena: true } },   // Nico: giovane, canotta, braccia tatuate, catenina e occhiali da sole
    neon: { pelle: 3, capelli: 'lunghi', capCol: 0, testa: 'niente', testaCol: 0, sopra: 'felpa', sopraCol: 1, barba: 'no', occhiali: 'no' },
    vend: { pelle: 3, capelli: 'rasati', capCol: 0, testa: 'niente', testaCol: 0, sopra: 'pelle', sopraCol: 4, barba: 'corta', occhiali: 'sole', x: { muscoli: true, canotta: true, catena: true } },   // Rocco Lostallone: fisicato, canotta attillata
    ferro: { pelle: 3, capelli: 'lunghi', capCol: 5, testa: 'berretto', testaCol: 2, sopra: 'giubbotto', sopraCol: 5, barba: 'piena', occhiali: 'no', x: { barbone: true } },   // Massimo Lo Sfascio: barbone
  };
  const frontCache = (S, fn) => { S.front = document.createElement('canvas'); S.front.width = W * SS; S.front.height = H * SS; const f = S.front.getContext('2d'); f.setTransform(SS, 0, 0, SS, 0, 0); f.imageSmoothingEnabled = false; fn(f, rng(91)); };
  // pompa di benzina (vista da dentro, oltre la vetrata)
  const pump = (g, x, y, h) => { R(g, x - 0.5, y - 0.5, 19, h + 1, INK); R(g, x, y, 18, h, '#e8ecf0'); R(g, x, y, 18, 6, '#c42a1a'); R(g, x, y + 6, 18, 0.5, '#7a1010'); R(g, x + 3, y + 9, 12, 8, '#0a1a14'); t5(g, '1,84', x + 3.5, y + 11, '#7aff9a', 0.42); R(g, x + 15, y + 20, 3, 10, '#2a2a30'); R(g, x + 2, y + h - 4, 14, 4, '#9aa0ae'); R(g, x + 16, y + 14, 1, 14, '#1a1a1a'); };

  // ---------------------------------------------------------------- BENZINAIO: chiosco notturno, piastrelle bianche, muro delle sigarette,
  // frigo delle bibite, i prezzi a led, il ragazzo col berretto al telefono
  HD.fuel = {
    ss: SS, focus: 330, amb: 'fuel', grade: '120,230,255', gradeA: 0.05,
    static(g, r, S) {
      R(g, 0, 0, W, 8, '#3a3e48'); R(g, 0, 7.5, W, 0.5, '#1a1c22');
      tiles(g, 0, 8, W, 232, 10, 10, '#e2e6e4', '#b4b8b6', r);
      smooth(g, 0, 8, W, 232, [[0, 'rgba(10,14,24,.25)'], [0.4, 'rgba(10,14,24,0)'], [1, 'rgba(10,14,24,.2)']]);
      R(g, 0, 150, W, 4, '#1a6aa8'); R(g, 0, 150, W, 1, '#2ee6ff');                                         // fascia blu della compagnia
      winStatic(g, 10, 20, 290, 150, r, { sky0: '#040610', sky1: '#10162a', road: '#22242e' }); NI.kit.frame(g, 10, 20, 290, 150, '#5a5e6e', 3, 1);
      S.carK = 1.2; S.car = carPic(1.2);
      // tabellone dei prezzi a led
      R(g, 329, 7, 162, 46, INK); R(g, 330, 8, 160, 44, '#0a0a10'); t5(g, 'BENZINA', 336, 15, '#ffb000', 0.75); t5(g, 'DIESEL', 336, 34, '#ffb000', 0.75); R(g, 330, 30, 160, 0.5, '#2a2a30');
      // muro delle sigarette dietro alla cassa, con l'insegna TABACCHI
      sign(g, 362, 56, 96, 13, '#1a3a8a', [['TABACCHI', '#ffffff', 0.9, 3]]);
      R(g, 328, 72, 164, 104, INK); R(g, 330, 74, 160, 100, '#2a2d34');
      for (let k = 0; k < 40; k++) { const px = 335 + (k % 10) * 15.4, py = 78 + Math.floor(k / 10) * 24, c = ['#f4f1e6', '#c42a1a', '#1a3a9a', '#d8c070', '#2a2a2a', '#e8e8f0'][(k * 7) % 6];
        R(g, px - 0.5, py - 0.5, 13, 20, INK); R(g, px, py, 12, 19, c); R(g, px, py, 12, 5, (k % 3) ? '#c42a1a' : '#1a1a1a'); R(g, px + 2, py + 9, 8, 1, '#8a8478'); R(g, px + 2, py + 12, 6, 0.5, '#8a8478'); R(g, px, py + 16, 12, 3, mix(c, '#000000', 0.15)); }
      for (let k = 0; k < 4; k++) R(g, 330, 98 + k * 24, 160, 1.5, '#5a5e66');
      // frigo delle bibite: due ante di vetro, ripiani, l'insegna
      sign(g, 512, 10, 112, 12, '#c42a1a', [['BIBITE FRESCHE', '#ffffff', 0.7, 3]]);
      R(g, 508, 24, 120, 202, INK); R(g, 510, 26, 116, 198, '#3a3e48'); R(g, 510, 26, 116, 1, '#8a8f9e');
      R(g, 515, 31, 106, 188, '#0c1a26');
      for (let k = 0; k < 5; k++) stock(g, 516, 62 + k * 34, 104, r, ['#c42a1a', '#2a9a4a', '#e8b030', '#f4f1e6', '#2a6ad8', '#ff7a3a']);
      smooth(g, 515, 31, 106, 188, [[0, 'rgba(170,230,255,.18)'], [1, 'rgba(170,230,255,.04)']]);
      R(g, 567, 31, 2, 188, '#8a9aa8'); R(g, 562, 100, 1.5, 40, '#c8ccd4'); R(g, 572, 100, 1.5, 40, '#c8ccd4');
      g.save(); g.globalAlpha = 0.08; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(525, 31); g.lineTo(545, 31); g.lineTo(520, 219); g.lineTo(515, 219); g.closePath(); g.fill(); g.restore();
      // retro banco basso: snack e caramelle
      R(g, 320, 176, 186, 64, '#2a2d34'); R(g, 320, 176, 186, 1, '#5a5e66'); stock(g, 324, 206, 176, r); stock(g, 324, 234, 176, r);
      frontCache(S, (f, rr) => {
        counterFront(f, 244, 116, '#1a1c22', '#1a6aa8', rr, { band: 2, bandCol: '#2ee6ff' });
        t5(f, 'BENZINA 24H', 34, 284, '#ffffff', 2.6, 'rgba(0,0,0,.45)'); t5(f, 'APERTO GIORNO E NOTTE', 36, 312, '#9fdcff', 1);
        sign(f, 300, 276, 70, 34, '#ffd23f', [['LAVAGGIO', '#1a3a8a', 0.8, 5], ['AUTO', '#1a3a8a', 1.4, 15]]); sign(f, 386, 280, 58, 28, '#f4f1e6', [['CAFFE', '#7a2a0a', 1, 5], ['1,20 €', '#c42a1a', 0.9, 16]]);
        sign(f, 460, 278, 76, 30, '#c42a1a', [['RICARICHE', '#ffffff', 0.8, 5], ['TELEFONICHE', '#ffffff', 0.7, 16]]); sign(f, 552, 282, 60, 24, '#2a9a4a', [['ARIA E ACQUA', '#ffffff', 0.55, 5], ['GRATIS', '#ffffff', 1, 13]]);
        for (let k = 0; k < 3; k++) { R(f, 30 + k * 18, 326, 12, 12, '#f4f1e6'); t5(f, ['V', 'M', 'B'][k], 33.5 + k * 18, 329, '#1a3a8a', 0.8); }   // adesivi delle carte
        // registratore di cassa, gratta e vinci, accendini, giornali
        R(f, 339.5, 213.5, 61, 31, INK); R(f, 340, 214, 60, 30, '#2a2d34'); R(f, 344, 218, 36, 10, '#0a2a1a'); for (let k = 0; k < 12; k++) R(f, 344 + (k % 4) * 9, 231 + Math.floor(k / 4) * 4, 7, 3, '#5a5e6e'); R(f, 384, 218, 12, 22, '#3a3e48');
        R(f, 229.5, 207.5, 71, 37, INK); R(f, 230, 208, 70, 36, '#ffd23f'); t5(f, 'GRATTA E VINCI', 234, 211, '#c42a1a', 0.5); for (let k = 0; k < 4; k++) { R(f, 234 + k * 16, 218, 13, 23, ['#ff2e88', '#2ee6ff', '#b8ff3a', '#ff7a3a'][k]); R(f, 236 + k * 16, 222, 9, 4, '#e8e8e8'); t5(f, String(k + 1) + '€', 236 + k * 16, 232, '#1a1a1a', 0.45); }
        R(f, 409.5, 221.5, 41, 23, INK); R(f, 410, 222, 40, 22, '#2a2a30'); for (let k = 0; k < 8; k++) { R(f, 413 + k * 4.5, 225, 3, 16, ['#c42a1a', '#2a6ad8', '#2a9a4a', '#ffd23f'][k % 4]); R(f, 413 + k * 4.5, 225, 3, 2, '#c8ccd4'); }
        R(f, 460, 226, 34, 18, '#e8e2cc'); R(f, 460, 226, 34, 1, '#ffffff'); t5(f, 'GIORNALE', 462, 228, '#c43a6a', 0.45); for (let k = 0; k < 4; k++) R(f, 462, 233 + k * 2.5, 28, 0.5, '#8a8478');
      });
    },
    dyn(g, t, S) {
      winDyn(g, S, 10, 20, 290, 150, t, 3, 92, 172, (x) => {
        R(x, 10, 60, 290, 10, '#e8e4dc'); R(x, 70, 70, 230, 2, '#2ee6ff'); R(x, 10, 69.5, 290, 0.5, '#9aa0ae'); for (let lx = 40; lx < 300; lx += 70) glow(x, lx, 74, 56, '220,250,255', 0.35, 0.6);
        R(x, 60, 70, 4, 100, '#9aa0ae'); R(x, 240, 70, 4, 100, '#9aa0ae'); pump(x, 70, 112, 48); pump(x, 216, 112, 48);
      });
      NI.kit.frame(g, 10, 20, 290, 150, '#5a5e6e', 3, 1);
      const p1 = (typeof GAME_FUEL_PRICE !== 'undefined' ? GAME_FUEL_PRICE : 1.95).toFixed(3).replace('.', ',');   // lo stesso prezzo della pompa
      t5(g, p1, 420, 12, '#ff4a2a', 1.2); t5(g, '1,679', 420, 31, '#ff4a2a', 1.2); glow(g, 450, 28, 56, '255,74,42', 0.16, 0.5);
      pg(g, 412, 334, 1.95, LOOK.benz, t, { pose: Math.floor(t / 9) % 3 === 2 ? 'idle' : 'phone', left: true, seed: 3 });
      g.drawImage(S.front, 0, 0, W, H);
      R(g, 344, 218, 36, 10, '#0a2a1a'); t5(g, (12 + Math.floor(t / 3) % 7) + ',' + (10 + Math.floor(t * 7) % 89), 346, 220, '#7aff9a', 0.7);
      glow(g, 568, 120, 96, '170,230,255', 0.22, 1.4);
      for (const lx of [120, 330, 520]) tube(g, lx - 40, 2, 80);
    },
    hot: [{ x: 330, y: 62, w: 160, h: 184, label: 'Rossana · cassa', go: 'top' }, { x: 510, y: 24, w: 116, h: 200, label: 'Frigo e market', go: 'top' }, { x: 10, y: 20, w: 290, h: 150, label: 'Pompe', go: 'top' }],
  };

  // ---------------------------------------------------------------- AUTOGRILL SOSTA 24
  HD.grill = {
    ss: SS, focus: 230, amb: 'grill', grade: '200,255,230', gradeA: 0.04,
    static(g, r, S) {
      tiles(g, 0, 0, W, 40, 32, 20, '#dfe2da', '#b8bcb4', r);
      R(g, 0, 40, W, 112, '#ece6cc'); for (let k = 0; k < 300; k++) P(g, r() * W, 40 + r() * 110, 'rgba(160,150,120,.25)');
      R(g, 0, 150, W, 72, '#c84a1a'); R(g, 0, 150, W, 4, '#ffb000'); R(g, 0, 154, W, 0.5, '#7a2a0a'); for (let x = 0; x < W; x += 3) R(g, x, 154, 0.5, 68, 'rgba(0,0,0,.06)');
      smooth(g, 0, 40, W, 182, [[0, 'rgba(10,14,24,.25)'], [0.5, 'rgba(10,14,24,0)'], [1, 'rgba(10,14,24,.25)']]);
      floorP(g, 222, 252, '#e2ded4', '#c8c4bc', r, 300);
      winStatic(g, 14, 52, 230, 92, r, { sky0: '#05060f', sky1: '#141a30', road: '#20222c' }); NI.kit.frame(g, 14, 52, 230, 92, '#9aa0ae', 3, 1);
      S.carK = 0.9; S.car = carPic(0.9);
      sign(g, 270, 50, 150, 40, '#c84a1a', [['SOSTA 24', '#ffffff', 2.9, 10]], '#5a1a08');
      R(g, 270, 50, 150, 40, 'rgba(0,0,0,0)'); R(g, 274, 84, 142, 2, '#ffb000');
      // lavagna del menu
      R(g, 271, 95, 148, 52, '#5a3a1e'); R(g, 274, 98, 142, 46, '#1e2420');
      const menu = [['PASTO COMPLETO', '12,90'], ['PANINO CALDO', '4,50'], ['CAFFE LUNGO', '1,30'], ['DOCCIA', '5,00']];
      menu.forEach(([a, b], i) => { t5(g, a, 278, 101 + i * 10, '#f0ece2', 0.6); t5(g, b, 412 - tw5(b, 0.6), 101 + i * 10, '#ffd23f', 0.6); });
      // market a destra: scaffali, insegna
      sign(g, 470, 80, 120, 13, '#2a6a3a', [['MARKET', '#ffffff', 1, 3]]);
      R(g, 438, 96, 194, 128, '#5a5e6e'); R(g, 440, 98, 190, 124, '#e8e8ec');
      for (let k = 0; k < 4; k++) stock(g, 442, 124 + k * 30, 186, r);
      // banco del caldo (vetrina riscaldata coi vassoi)
      R(g, 309.5, 195.5, 111, 51, INK); R(g, 310, 196, 110, 50, '#3a3e48'); smooth(g, 313, 199, 104, 34, [[0, 'rgba(255,200,130,.65)'], [1, 'rgba(255,170,90,.35)']]);
      for (let k = 0; k < 4; k++) { R(g, 316 + k * 25, 222, 22, 9, '#c8ccd4'); R(g, 316 + k * 25, 222, 22, 1, '#ffffff'); const c = ['#c87a2a', '#e8c84a', '#7a3a1a', '#c84a2a'][k]; for (let q = 0; q < 5; q++) ell(g, 319 + k * 25 + q * 4, 220 - (q % 2), 2.5, 2, c); }
      t5(g, 'PANINI CALDI', 330, 202, '#5a2a0a', 0.6); R(g, 310, 236, 110, 10, '#2a2d34');
      // tavolino alto dei camionisti
      R(g, 528, 230, 100, 4, '#8a8f9e'); R(g, 528, 230, 100, 1, '#d8dce4'); R(g, 576, 234, 4, 20, '#5a5e6e');
      frontCache(S, (f, rr) => {
        counterFront(f, 246, 114, '#3a3e48', '#c84a1a', rr, { stripes: true, band: 52, bandCol: '#ffb000' });
        t5(f, 'CASSA', 40, 270, '#ffffff', 2.6, 'rgba(0,0,0,.4)'); t5(f, 'PAGA QUI · BAGNI E DOCCE CON LO SCONTRINO', 40, 290, '#ffe0c0', 0.8);
        sign(f, 330, 262, 92, 34, '#f4f1e6', [['MENU CAMIONISTA', '#c84a1a', 0.7, 5], ['PRIMO SECONDO', '#3a3a3a', 0.6, 14], ['ACQUA E CAFFE', '#3a3a3a', 0.6, 22]]);
        sign(f, 440, 262, 80, 34, '#ffd23f', [['DOCCE', '#7a2a0a', 1.4, 6], ['24 ORE SU 24', '#7a2a0a', 0.6, 22]]); sign(f, 536, 266, 70, 26, '#2a6a3a', [['WI-FI', '#ffffff', 1.2, 5], ['GRATIS', '#ffffff', 0.7, 16]]);
        R(f, 149.5, 213.5, 61, 33, INK); R(f, 150, 214, 60, 32, '#2a2d34'); R(f, 156, 218, 48, 12, '#0a2a1a'); for (let k = 0; k < 12; k++) R(f, 156 + (k % 4) * 12, 233 + Math.floor(k / 4) * 4, 10, 3, '#5a5e6e');
        R(f, 229.5, 221.5, 61, 25, INK); R(f, 230, 222, 60, 24, '#f4f1e6'); for (let k = 0; k < 10; k++) { R(f, 233 + k * 5.6, 226, 4, 17, ['#ff2e88', '#2ee6ff', '#ffd23f', '#b8ff3a'][k % 4]); R(f, 233 + k * 5.6, 226, 4, 2, '#ffffff'); }
      });
    },
    dyn(g, t, S) {
      winDyn(g, S, 14, 52, 230, 92, t, 5, 40, 150, (x) => { R(x, 140, 96, 104, 6, '#e8e4dc'); glow(x, 190, 102, 60, '220,255,240', 0.35, 0.4); pump(x, 160, 108, 34); pump(x, 210, 108, 34); });
      NI.kit.frame(g, 14, 52, 230, 92, '#9aa0ae', 3, 1);
      glow(g, 365, 222, 64, '255,170,90', 0.25, 0.6);
      const tr = pace(t, 560, 600, 6, 12);
      pg(g, tr.x, 300, 1.35, LOOK.cam, t, { left: true, seed: 8, walk: tr.walk, ph: tr.ph });
      R(g, 528, 230, 100, 4, '#8a8f9e'); R(g, 528, 230, 100, 1, '#d8dce4'); R(g, 544, 225, 22, 5, '#f4f1e6'); ell(g, 555, 224, 7, 2.5, '#c87a2a'); R(g, 604, 219, 7, 11, '#c42a1a'); R(g, 604, 219, 7, 2, '#ffffff');
      pg(g, 120, 336, 1.92, LOOK.cass, t, { seed: 2 });
      g.drawImage(S.front, 0, 0, W, H);
      R(g, 156, 218, 48, 12, '#0a2a1a'); t5(g, (12 + Math.floor(t / 3) % 7) + ',' + (10 + Math.floor(t * 7) % 89), 160, 220, '#7aff9a', 0.9);
      for (const [k, lx] of [[0, 60], [1, 230], [2, 420], [3, 580]]) tube(g, lx - 40, 34, 80, k === 2 ? (Math.sin(t * 31) > 0.3 || Math.sin(t * 3.1) > 0.6 ? 1 : 0.2) : 1, '230,255,240');
    },
    hot: [{ x: 100, y: 200, w: 120, h: 50, label: 'Phill Grill · cassa', go: 'Servizi' }, { x: 310, y: 196, w: 110, h: 50, label: 'Panini caldi', go: 'Servizi' }, { x: 440, y: 96, w: 190, h: 126, label: 'Market', go: 'Da portare via' }],
  };

  // ---------------------------------------------------------------- MOTEL 4EVER: reception di legno, chiavi numerate (manca la 7)
  HD.motel = {
    ss: SS, focus: 300, amb: 'motel', grade: '255,120,190', gradeA: 0.06,
    static(g, r, S) {
      const WD = ramp('#5a3a24');
      for (let x = 0; x < W; x += 14) { const c = mix(WD.b, r() < 0.5 ? '#000000' : '#ffd8a0', r() * 0.12); R(g, x, 0, 14, 228, c); R(g, x, 0, 0.5, 228, WD.dd); R(g, x + 0.5, 0, 1, 228, WD.l); for (let k = 0; k < 10; k++) R(g, x + 2 + r() * 10, r() * 220, 0.5, 4 + r() * 10, r() < 0.5 ? WD.d : WD.l); if (r() < 0.3) ell(g, x + 7, r() * 220, 1.5, 2.5, WD.dd); }
      smooth(g, 0, 0, W, 228, [[0, 'rgba(10,4,14,.5)'], [0.5, 'rgba(10,4,14,.05)'], [1, 'rgba(10,4,14,.3)']]);
      R(g, 0, 224, W, 4, '#3a2214');
      floorP(g, 228, 252, '#6a2a3a', '#5a1a2a', r, 300);
      winStatic(g, 24, 40, 150, 120, r, { sky0: '#06050c', sky1: '#1a1024' });
      S.carK = 1.0; S.car = carPic(1.0);
      // pannello delle chiavi: ganci d'ottone, targhette numerate, la 7 non c'è
      R(g, 228, 34, 154, 100, INK); R(g, 230, 36, 150, 96, '#3a2214'); R(g, 230, 36, 150, 1, '#6a4a2a'); t5(g, 'CHIAVI', 288, 40, '#e8d8a0', 0.7);
      for (let k = 0; k < 12; k++) { const kx = 246 + (k % 6) * 22, ky = 56 + Math.floor(k / 6) * 38; R(g, kx, ky, 2, 3, '#c8a040'); R(g, kx + 0.5, ky, 1, 1, '#fff2c0'); t5(g, String(k + 1), kx - (k + 1 > 9 ? 2 : 0.5), ky + 26, k === 6 ? '#ff9ac8' : '#e8d8a0', 0.6);
        if (k !== 6) { R(g, kx + 0.5, ky + 3, 1, 6, '#c8a040'); R(g, kx - 2, ky + 9, 6, 9, '#7a1a1a'); R(g, kx - 2, ky + 9, 6, 1, '#b84a3a'); R(g, kx + 0.5, ky + 18, 1, 4, '#d8d8d8'); } }
      // quadro del lago con la cornice dorata
      R(g, 408, 38, 94, 64, INK); R(g, 410, 40, 90, 60, '#c8a040'); R(g, 410, 40, 90, 1, '#fff2a0'); R(g, 414, 44, 82, 52, '#2a4a6a'); smooth(g, 414, 44, 82, 28, [[0, '#f0a060'], [1, '#2a4a6a']]); R(g, 414, 72, 82, 24, '#1a3a2a'); R(g, 420, 64, 70, 8, '#4a6a8a');
      for (let k = 0; k < 6; k++) { g.fillStyle = '#0a1a14'; g.beginPath(); g.moveTo(422 + k * 13, 72); g.lineTo(427 + k * 13, 56 - (k % 2) * 6); g.lineTo(432 + k * 13, 72); g.fill(); }
      // distributore automatico
      R(g, 538, 68, 80, 160, INK); R(g, 540, 70, 76, 156, '#c42a2a'); R(g, 540, 70, 76, 1, '#ff6a5a'); sign(g, 548, 74, 46, 9, '#ffd23f', [['BIBITE', '#8a1a1a', 0.6, 1.5]]);
      R(g, 548, 86, 46, 96, '#0c0e14'); for (let k = 0; k < 15; k++) { const c = ['#ffd23f', '#2ee6ff', '#ff7a3a', '#f4f1e6', '#b8ff3a'][k % 5]; R(g, 552 + (k % 3) * 14, 90 + Math.floor(k / 3) * 18, 10, 13, c); R(g, 552 + (k % 3) * 14, 90 + Math.floor(k / 3) * 18, 10, 2, mix(c, '#ffffff', 0.4)); t5(g, 'A' + (k + 1), 553 + (k % 3) * 14, 104 + Math.floor(k / 3) * 18, '#e8e8e8', 0.32); }
      R(g, 600, 92, 12, 20, '#2a2a30'); R(g, 602, 96, 8, 3, '#7aff9a'); R(g, 604, 104, 4, 6, '#9aa0ae'); R(g, 552, 190, 40, 14, '#1a1a1e');
      R(g, 186, 184, 54, 38, INK); R(g, 188, 186, 50, 34, '#2a2620');   // tv sul mobiletto
      R(g, 180, 220, 66, 6, '#4a2a16');
      frontCache(S, (f, rr) => {
        const F = ramp('#4a2a16');
        R(f, 0, 244, W, 10, '#7a4a2a'); R(f, 0, 244, W, 1.5, '#b07a50'); R(f, 0, 253, W, 1, '#2a1608');
        R(f, 0, 254, W, 106, F.b); for (let y = 254; y < 360; y += 9) { R(f, 0, y, W, 0.5, F.dd); for (let k = 0; k < 20; k++) R(f, rr() * W, y + 2 + rr() * 5, 4 + rr() * 14, 0.5, rr() < 0.5 ? F.l : F.d); }
        for (let x = 30; x < W; x += 150) { R(f, x, 272, 120, 70, F.dd); R(f, x + 1, 273, 118, 68, F.b); R(f, x + 1, 273, 118, 1, F.l); R(f, x + 1, 273, 1, 68, F.l); R(f, x + 1, 340, 118, 1, F.dd); }
        smooth(f, 0, 254, W, 106, [[0, 'rgba(10,4,14,.4)'], [0.4, 'rgba(10,4,14,0)'], [1, 'rgba(10,4,14,.45)']]);
        ell(f, 126, 243, 9, 2, '#8a6a20'); ell(f, 126, 240, 6, 4, '#c8a040'); ell(f, 124.5, 238.5, 2, 1, '#fff2c0'); R(f, 125.5, 235, 1, 2, '#e8c860');   // campanello
        R(f, 299.5, 225.5, 71, 19, INK); R(f, 300, 226, 70, 18, '#f4f1e6'); R(f, 334.5, 226, 1, 18, '#c8c0a8'); t5(f, 'OSPITI', 304, 228, '#3a2a6a', 0.5); for (let k = 0; k < 4; k++) { R(f, 304, 233 + k * 2.5, 26, 0.5, '#8a8478'); R(f, 339, 230 + k * 3, 26, 0.5, '#8a8478'); } R(f, 360, 220, 1.5, 20, '#1a1a8a');
        R(f, 469.5, 199.5, 57, 41, INK); R(f, 470, 200, 56, 40, '#7a4a20'); R(f, 470, 200, 56, 1, '#a87040'); R(f, 470, 214, 56, 2, '#4a2a10'); R(f, 494, 208, 8, 8, '#c8a040'); t5(f, '7', 495.5, 222, '#ffd8ec', 1.4);
      });
    },
    dyn(g, t, S) {
      const fl = Math.sin(t * 9) * Math.sin(t * 2.3) > 0.7 ? 0.3 : 1;
      winDyn(g, S, 24, 40, 150, 120, t, 7, 30, 168, (x) => { neon5(x, 'MOTEL', 104, 50, '255,95,168', 2.2, fl); neon5(x, 'LIBERE', 110, 70, '120,255,160', 1.4, Math.sin(t * 1.5) > -0.6 ? 1 : 0); });
      for (let y = 42; y < 160; y += 7) { R(g, 24, y, 150, 2, 'rgba(200,180,150,.55)'); R(g, 24, y + 2, 150, 0.5, 'rgba(0,0,0,.3)'); }
      NI.kit.frame(g, 24, 40, 150, 120, '#3a2214', 1, 1);
      for (let k = 0; k < 160; k++) P(g, 190 + Math.random() * 46, 188 + Math.random() * 30, Math.random() < 0.5 ? '#d8d8d8' : '#4a4a4a'); glow(g, 213, 203, 40, '200,210,255', 0.18);
      pg(g, 300, 336, 1.92, LOOK.port, t, { seed: 0.4, pose: Math.floor(t / 8) % 4 === 3 ? 'pockets' : 'idle' });
      g.drawImage(S.front, 0, 0, W, H);
      R(g, 400, 0, 1, 20, '#2a2a2a'); ell(g, 401, 25, 8, 6, '#e8c890'); ell(g, 401, 23, 6, 3, '#fff2c8'); glow(g, 401, 28, 120, '255,200,140', 0.42, 0.8);
      for (let k = 0; k < 3; k++) P(g, 401 + Math.cos(t * (2 + k) + k) * (10 + k * 4), 26 + Math.sin(t * (3 + k) + k * 2) * (6 + k * 3), '#d8d0b8', 1);
      glow(g, 90, 80, 90, '255,95,168', 0.15);
      NI.kit.clock(g, 500, 160, 13, '#f4f1e6', '#3a2214');
    },
    hot: [{ x: 210, y: 150, w: 180, h: 100, label: 'Tito · reception', go: 'La stanza 7' }, { x: 470, y: 196, w: 56, h: 46, label: 'La tua cassa', go: 'La tua cassa' }, { x: 24, y: 40, w: 150, h: 120, label: 'Parcheggio', go: 'Parcheggio' }],
  };

  // ---------------------------------------------------------------- OFFICINA NICO: intonaco macchiato, la fossa, il carrello degli attrezzi
  HD.niko = {
    ss: SS, focus: 250, amb: 'niko', grade: '120,200,255', gradeA: 0.05,
    static(g, r, S) {
      R(g, 0, 0, W, 236, '#4c4c42'); for (let k = 0; k < 900; k++) P(g, r() * W, r() * 236, r() < 0.5 ? '#42423a' : '#56564a', 0.5 + r());
      for (let k = 0; k < 14; k++) { const x = r() * W; smooth(g, x, 0, 6 + r() * 10, 150, [[0, 'rgba(30,26,18,0)'], [1, 'rgba(30,26,18,.25)']]); }   // colature
      R(g, 0, 150, W, 86, '#3a5a6a'); R(g, 0, 150, W, 2, '#2a4050'); for (let k = 0; k < 60; k++) R(g, r() * W, 152 + r() * 80, 1 + r() * 4, 0.5 + r(), '#4c4c42');   // zoccolo verde petrolio scrostato
      smooth(g, 0, 0, W, 236, [[0, 'rgba(6,8,12,.45)'], [0.5, 'rgba(6,8,12,0)'], [1, 'rgba(6,8,12,.2)']]);
      R(g, 28, 18, 134, 94, '#2a2a24'); smooth(g, 30, 20, 130, 90, [[0, '#0e1a2a'], [1, '#2a3a50']]); for (let k = 0; k < 90; k++) P(g, 30 + r() * 128, 20 + r() * 88, 'rgba(150,140,110,.35)', 1 + r());
      for (let x = 30; x < 162; x += 26) R(g, x, 20, 1.5, 90, '#2a2a24'); for (let y = 20; y < 112; y += 30) R(g, 30, y, 130, 1.5, '#2a2a24');
      R(g, 178, 24, 54, 70, INK); R(g, 180, 26, 50, 66, '#f4f1e6'); R(g, 184, 30, 42, 24, '#7a1a1a'); ell(g, 205, 46, 12, 4, '#c8c8c8'); R(g, 196, 38, 18, 6, '#c42a2a');
      t5(g, 'NOVEMBRE', 185, 57, '#2a2a2a', 0.6); for (let k = 0; k < 30; k++) { t5(g, String(k + 1), 184 + (k % 7) * 6, 64 + Math.floor(k / 7) * 6, k === 19 ? '#c42a1a' : '#5a5a5a', 0.3); }
      sign(g, 244, 28, 64, 24, '#1a3a9a', [['OLIO', '#ffd23f', 1.6, 6]], '#c8ccd4'); sign(g, 244, 60, 64, 24, '#c42a1a', [['GOMME', '#ffffff', 1.4, 7]], '#c8ccd4');
      sign(g, 326, 26, 150, 22, '#e8e2cc', [['OFFICINA NICO', '#2a4a8a', 1.1, 3], ['TAGLIANDI · REVISIONI', '#5a5a5a', 0.55, 13]], '#5a4a3a');
      R(g, 328, 100, 144, 4, '#5a4a3a'); R(g, 328, 100, 144, 1, '#7a6a5a');
      R(g, 339.5, 77.5, 43, 23, INK); R(g, 340, 78, 42, 22, '#3a2a1a'); R(g, 344, 82, 18, 14, '#c8a040'); for (let k = 0; k < 4; k++) R(g, 366, 82 + k * 3, 12, 1, '#1a1a1a'); t5(g, 'FM', 346, 84, '#3a2a1a', 0.6);
      for (let k = 0; k < 5; k++) { const c = ['#2a6ad8', '#ffd23f', '#c8ccd4', '#c42a1a', '#2a9a4a'][k]; R(g, 391.5 + k * 15, 83.5, 11, 17, INK); R(g, 392 + k * 15, 84, 10, 16, c); R(g, 392 + k * 15, 84, 10, 2, '#e8e8e8'); R(g, 393 + k * 15, 90, 8, 4, '#f4f1e6'); }
      R(g, 0, 236, W, 124, '#5a5a52'); for (let k = 0; k < 500; k++) P(g, r() * W, 236 + r() * 124, r() < 0.5 ? '#525248' : '#646458', 0.5 + r());
      for (let k = 0; k < 30; k++) ell(g, r() * W, 244 + r() * 112, 6 + r() * 24, 2 + r() * 5, `rgba(12,10,8,${0.15 + r() * 0.25})`);
      R(g, 208, 248, 254, 24, '#ffd23f'); for (let x = 208; x < 462; x += 12) R(g, x, 248, 6, 24, '#1a1a1a'); R(g, 212, 252, 246, 18, '#0e0e0c'); smooth(g, 212, 252, 246, 18, [[0, 'rgba(255,230,170,.0)'], [1, 'rgba(255,230,170,.25)']]);
      // compressore, taniche, pila di gomme
      R(g, 495, 166, 52, 70, INK); R(g, 496, 167, 50, 68, '#c42a1a'); R(g, 496, 167, 50, 1, '#ff5a4a'); ell(g, 521, 186, 9, 9, INK); ell(g, 521, 186, 7.5, 7.5, '#f4f1e6'); R(g, 521, 180, 0.6, 6, '#c42a1a'); R(g, 500, 212, 42, 18, '#8a1a1a'); t5(g, 'ARIA', 509, 215, '#ffd8d0', 0.7);
      for (let k = 0; k < 3; k++) { const c = ['#c42a1a', '#2a6a2a', '#c42a1a'][k]; R(g, 455.5 + k * 13, 205.5, 11, 31, INK); R(g, 456 + k * 13, 206, 10, 30, c); R(g, 456 + k * 13, 206, 10, 2, mix(c, '#ffffff', 0.4)); R(g, 458 + k * 13, 202, 4, 4, '#1a1a1a'); }
      for (let k = 0; k < 4; k++) { ell(g, 590, 232 - k * 18, 30, 9, INK); ell(g, 590, 229 - k * 18, 28, 7.5, '#1c1c22'); ell(g, 590, 229 - k * 18, 16, 4, '#0a0a0e'); for (let q = -24; q <= 24; q += 4) R(g, 590 + q, 226 - k * 18 + Math.abs(q) * 0.08, 1.5, 0.5, '#3a3a42'); }
      S.carK = 2.2; S.car = carPic(2.2);
      frontCache(S, (f) => {   // carrello degli attrezzi in primo piano
        R(f, 487, 296, 90, 70, INK); R(f, 488, 297, 88, 70, '#b82418'); R(f, 488, 297, 88, 2, '#e85a48');
        for (let k = 0; k < 4; k++) { R(f, 492, 306 + k * 13, 80, 11, '#9a1e14'); R(f, 492, 306 + k * 13, 80, 1, '#d84a3a'); R(f, 522, 311 + k * 13, 20, 2, '#c8ccd4'); }
        R(f, 490, 290, 84, 7, '#3a3a42'); R(f, 496, 284, 30, 6, '#c8ccd4'); R(f, 530, 286, 22, 4, '#ffd23f'); R(f, 556, 282, 4, 10, '#9aa0ae');
        smooth(f, 487, 296, 90, 64, [[0, 'rgba(6,8,12,0)'], [1, 'rgba(6,8,12,.5)']]);
      });
    },
    dyn(g, t, S) {
      if (S.car) g.drawImage(S.car, 335 - S.car.width / SS / 2, 256 - S.car.height / SS, S.car.width / SS, S.car.height / SS);
      glow(g, 335, 264, 96, '255,230,170', 0.32, 0.3);
      pg(g, 110, 346, 1.95, LOOK.nico, t, { seed: 4.2, pose: Math.floor(t / 10) % 3 === 2 ? 'pockets' : 'idle' });
      g.drawImage(S.front, 0, 0, W, H);
      if (Math.sin(t * 6) > 0) R(g, 378, 82, 2, 2, '#7aff9a');
      for (const [k, lx] of [[0, 120], [1, 330], [2, 540]]) tube(g, lx - 50, 4, 100, k === 1 ? (Math.sin(t * 23) > -0.2 ? 1 : 0.3) : 1);
      cone(g, 95, 20, 120, 200, 210, '200,220,255', 0.05);
      for (let k = 0; k < 14; k++) P(g, 60 + ((k * 37 + t * 4) % 120), 60 + ((k * 53 + Math.sin(t + k) * 20) % 150), 'rgba(255,255,240,.45)', 0.7);
    },
    hot: [{ x: 200, y: 160, w: 270, h: 110, label: 'La tua auto', go: 'top' }, { x: 40, y: 220, w: 150, h: 120, label: 'Nico', go: 'top' }, { x: 560, y: 160, w: 60, h: 76, label: 'Gomme', go: 'top' }],
  };

  // dati del banco prova per lo schermo da Luca: la fisica vera dell'auto in uso (come estimatePeak di sim.js), ricalcolati
  // solo quando cambiano auto o pezzi; c e n = curve di CV e Nm da 1.000 giri al limitatore, da 0 a 1
  let dynoK = '', dynoV = null;
  function dynoDati() {
    const nr = window.nightRun, sim = nr && nr.sim, game = nr && nr.game; if (!sim || !sim.P || !sim.tune || !sim.estimatePeak) return null;
    const tn = sim.tune, tc = tn.turbo || {}, P = sim.P;
    const key = [game && game.car, tn.pw, P.limiter, P.mass, P.mu, tc.max, tc.a, tc.b, tc.cap, tc.twin, tn.camLow, tn.camHigh, tn.boostK, sim.extraPw, sim.boostCtl].join('|');
    if (key === dynoK && dynoV) return dynoV;
    const cvA = [], nmA = [];
    for (let rpm = 1000; rpm <= P.limiter; rpm += Math.max(25, (P.limiter - 1000) / 110)) {
      const frac = tc.twin ? SIM_SS(tc.a, tc.b, rpm) * 0.6 + 0.4 * SIM_SS(3800, 4400, rpm) : Math.pow(SIM_SS(tc.a, tc.b, rpm), 1.3);
      const boost = sim.boostTop(tc) * Math.min(1, frac * 1.18);
      const camK = SIM_SS(3000, 5500, rpm), camF = tn.camLow * (1 - camK) + tn.camHigh * camK;
      const T = Math.max(0, sim.tqAt(rpm) * tn.pw * (sim.extraPw || 1) * camF * Math.max(0, (1 + 0.78 * (tn.boostK || 1) * boost) - 0.1) / 0.9 - (16 + 0.0035 * rpm + 0.9e-6 * rpm * rpm));
      nmA.push(T); cvA.push(T * rpm / 7023);
    }
    const e = sim.estimatePeak(), mc = Math.max(1, ...cvA), mn = Math.max(1, ...nmA), cv = Math.round(e.cv), kg = Math.round(P.mass || 0);
    const car = (typeof CARS !== 'undefined' && game && CARS[game.car]) || null, bar = tc.max > 0.02 ? sim.boostTop(tc) : 0;
    const nome = String((car && (car.short || car.name)) || 'LA TUA AUTO').toUpperCase().normalize('NFD').replace(/[^A-Z0-9 .\/-]/g, '').slice(0, 16);
    dynoK = key;
    dynoV = { nome, cv, nm: Math.round(e.nm), rpmCv: Math.round(e.rpmCv / 50) * 50, rpmNm: Math.round(e.rpmNm / 50) * 50, lim: Math.round(P.limiter),
      et: 5.825 * Math.pow((kg + 75) * 2.2046 / (Math.max(10, cv) * 0.986), 1 / 3) + 0.45 + Math.max(0, 0.35 - ((P.mu || 1.1) - 1.1)), cvRaw: e.cv,   // 400 m come game.etEstimate
      turbo: bar ? 'TURBO ' + bar.toFixed(1).replace('.', ',') + ' BAR' : 'ASPIRATO', kg, kgcv: cv ? ((kg + 75) / cv).toFixed(1).replace('.', ',') : '-',   // col pilota, come nel riquadro dell'officina
      c: cvA.map((v) => v / mc), n: nmA.map((v) => v / mn) };
    return dynoV;
  }

  // fiamme dello scarico sulla tua auto da Luca (v0.160): col gas libero nel negozio si sgasa e le fiamme devono uscire anche
  // qui, non solo sulla strada coperta dalla scena. Stessi disegni della strada (effetti2d.js: fxFlameV, fxFlame, fxMarmitta)
  // e stesso stato del fotogramma (nightRun.fx: flame, fkind, ftier, fkit, fkick, marmitta); scoppi a caso come sulla strada
  function shopFiamme(g, t, S, cx, cy) {
    const nr = window.nightRun, v2 = nr && nr.view2d, vs = nr && nr.fx; if (!v2 || !vs || !v2.fxFlame || !v2.geo) return;
    if (S.car.spriteAuto !== v2.carSprite(1)) return;   // aspettare la carrozzeria aggiornata quando si cambia pezzo o kit
    const st = S.fx || (S.fx = { flame: 0, sus: 0, pal: 'arancio', v: 0, last: t, kick: vs.fkick });
    const dt = Math.max(0, Math.min(0.1, t - st.last)); st.last = t;
    const G = v2.geo(); if (!G || !G.ex) return;
    const k = S.carK, lowPx = Math.round((G.low || 0) * k), up = Math.max(0, -lowPx), kS = k / SS;
    const rx = cx + G.ex[0] * kS, exY = cy + (up + lowPx + G.ex[1] * k) / SS, y0 = 236;   // y0: il riflesso va sul pavimento sotto il ponte, non sulla pedana
    const kit = vs.fkit && typeof FIAMME_KIT !== 'undefined' ? FIAMME_KIT.find((q) => q.id === vs.fkit) : null, tier = vs.ftier || 0, Rn = Math.random;
    const pal = () => (kit && typeof fiammePal === 'function' ? fiammePal(kit, Rn()) : typeof flamePalFor === 'function' ? flamePalFor(tier, Rn()) : 'arancio');
    if (v2.scenaNuova && v2.scenaTick && typeof fiammaTipo === 'function' && !Street2D.fiammeVecchie) {      // le scene di fiamme2d.js, come sulla strada
      const sc = st.sc || (st.sc = { t: 0, flame: 0, popFlash: 0, scene: [], torchT: 0 }); sc.t = v2.st.t;
      if (vs.fev !== undefined) {                                  // eventi di after-fire (v0.208): la scena nasce dall'evento, lo stesso che ha chiesto il botto
        for (const ev of feConsuma(st.feC || (st.feC = {}), vs.fev, vs.fnow)) {
          if (!ev.visible) continue;
          const tipo = Street2D.fiammaForzata || fiammaTipo(tier, ev.kind, kit, { turbo: vs.fturbo }, Rn());
          if (tipo === 'torch') sc.torchT = 0.07 + Rn() * 0.09;
          else v2.scenaNuova(sc, tipo, { R: Rn, tier, pal: fiammaPalTipo(tipo, kit, Rn(), vs.fcol), forza: true, scala: (kit && kit.scala || 1) * (0.55 + 0.7 * ev.strength), kind: ev.kind, pref: typeof fiammaPref === 'function' ? fiammaPref(kit, tipo, ev.kind) : null });
        }
      } else {
      if (vs.fkick !== st.kick) { st.kick = vs.fkick; if (vs.fkick && vs.flame) st.vai = 1; }
      if (vs.fsh !== st.fsh) { st.fsh = vs.fsh; if (vs.fsh && vs.flame) st.vai = 1; }   // il colpo della cambiata (flat-shift) parte nell'istante del taglio
      if ((vs.flame && Rn() < Math.min(0.55, vs.flame * dt * 22 * ((kit && kit.rate) || 1))) || st.vai) {
        const forza = !!st.vai; st.vai = 0;
        const tipo = Street2D.fiammaForzata || fiammaTipo(tier, vs.fkind, kit, { turbo: vs.fturbo }, Rn());
        if (tipo === 'torch') sc.torchT = 0.07 + Rn() * 0.09;
        else v2.scenaNuova(sc, tipo, { R: Rn, tier, pal: fiammaPalTipo(tipo, kit, Rn(), vs.fcol), forza, scala: kit && kit.scala, kind: vs.fkind, pref: typeof fiammaPref === 'function' ? fiammaPref(kit, tipo, vs.fkind) : null });
      }
      }
      sc.torchT = Math.max(0, sc.torchT - dt); sc.flame = Math.max(0, sc.flame - dt * 8); sc.popFlash = Math.max(0, sc.popFlash - dt * 6);
      if ((vs.marmitta || 0) > 0.01 && v2.fxMarmitta) v2.fxMarmitta(g, rx, exY, kS, vs.marmitta, y0);   // terminale rovente
      const stirata = (sc.torchT > 0 || (sc.scene && sc.scene.length)) && v2.fxFlameStretch(g, rx, vs.flen);   // la lunghezza scelta per quest'auto (v0.200, Luca) vale anche dentro da Luca
      if (sc.torchT > 0) v2.fxTorch(g, rx, exY, kS, 1, y0, v2.golaScarico(kS));
      v2.scenaTick(g, dt, { st: sc, rx, exY, k: kS, y0, gola: v2.golaScarico(kS), v: 0, mOf: (px) => px / 30, R: Rn, parts: [] });
      if (stirata) g.restore();
      return;
    }
    const spawn = () => {
      const big = Rn() < 0.35 + (vs.flame || 0) * 0.3;
      st.flame = big ? 1.1 + Rn() * 0.4 : 0.6 + Rn() * 0.4; st.pal = pal();
      st.v = kit && kit.len ? 4 : typeof flameVariant === 'function' ? flameVariant(tier, Rn()) : 0;
    };
    st.flame = Math.max(0, st.flame - dt * 8);
    if (vs.fkick !== st.kick) { st.kick = vs.fkick; if (vs.fkick && vs.flame) spawn(); }
    if (vs.flame && Rn() < Math.min(0.55, vs.flame * dt * 22 * ((kit && kit.rate) || 1))) spawn();
    const susT = vs.flame && (kit || tier !== 0) ? 0.35 + 0.45 * Math.min(1, vs.flame) : 0;
    st.sus = susT > st.sus ? st.sus + (susT - st.sus) * Math.min(1, dt * 10) : Math.max(0, st.sus - dt * 1.6);
    if ((vs.marmitta || 0) > 0.01 && v2.fxMarmitta) v2.fxMarmitta(g, rx, exY, kS, vs.marmitta, y0);   // terminale rovente
    const scalata = (st.flame > 0.05 || st.sus > 0.03) && v2.fxFlameStretch(g, rx, vs.flen);
    if (st.flame > 0.05) v2.fxFlameV(g, rx, exY, kS, st.flame, y0, st.pal, st.v, v2.golaScarico(kS));
    else if (st.sus > 0.03) {
      const fl = (0.12 + 0.28 * st.sus) * (0.7 + 0.6 * Math.abs(Math.sin(t * 7.3)));
      v2.fxFlame(g, rx, exY, kS * 0.85, fl, y0, st.pal, { gola: v2.golaScarico(kS) });
    }
    if (scalata) g.restore();
  }

  // ---------------------------------------------------------------- LUCA GARAGE (Da Luca Tuning, v0.232): un'officina vera,
  // con l'aria di un negozio di tuning dei primi anni 2000. A computer si vede x ≈ 57-531 (il pannello copre il resto): in alto
  // a sinistra il cartello coi dati dell'auto, al centro l'insegna LUCA GARAGE a lampadine e neon, sotto il ponte i motori su
  // cavalletto e un cassettone, a destra la gru con un motore appeso, a sinistra il banco con il turbo e lo scaffale.
  const SH = { sch: { x: 62, y: 3, w: 140, h: 112 }, ins: { x: 206, y: 3, w: 248, h: 42 } };
  // tela piccola (si disegna una volta e si copia): w e h in unità della scena
  const mini = (w, h, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * SS); c.height = Math.ceil(h * SS); const f = c.getContext('2d'); f.setTransform(SS, 0, 0, SS, 0, 0); f.imageSmoothingEnabled = false; fn(f); return c; };
  // scritta al neon già pronta (tubo colorato, anima chiara): { c, w, h, m } con un margine m per l'alone
  const neonTxt = (f, s, m, px, rgb) => { const d = Math.max(1, px * 0.7); f.globalAlpha = 0.1; for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-d * 0.7, -d * 0.7], [d * 0.7, d * 0.7], [-d * 0.7, d * 0.7], [d * 0.7, -d * 0.7]]) t5(f, s, m + dx, m + dy, `rgb(${rgb})`, px);
    f.globalAlpha = 1; t5(f, s, m + px * 0.4, m + px * 0.4, 'rgba(0,0,0,.6)', px); t5(f, s, m, m, `rgb(${rgb})`, px); f.globalAlpha = 0.42; t5(f, s, m, m, '#ffffff', px); f.globalAlpha = 1; };
  const neonTela = (s, px, rgb) => { const m = 4, w = tw5(s, px) + m * 2 + px, h = 7 * px + m * 2 + px; return { m, w, h, c: mini(w, h, (f) => neonTxt(f, s, m, px, rgb)) }; };
  // tubo di neon a strati (alone, tubo, anima chiara): trace(f) disegna il percorso
  const neonTubo = (f, rgb, trace, lw = 1.1) => { for (const [k, a] of [[5, 0.07], [3.2, 0.14], [1.9, 0.34]]) { f.strokeStyle = `rgba(${rgb},${a})`; f.lineWidth = lw * k; f.lineJoin = 'round'; f.lineCap = 'round'; f.beginPath(); trace(f); f.stroke(); }
    f.strokeStyle = `rgb(${rgb})`; f.lineWidth = lw; f.beginPath(); trace(f); f.stroke(); f.strokeStyle = 'rgba(255,255,255,.55)'; f.lineWidth = lw * 0.4; f.beginPath(); trace(f); f.stroke(); };
  // poligono pieno e tubi con le luci (v0.233): (x, y) = angolo in alto a sinistra
  const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  function tuboV(g, x, y, w, h, col) { const C = ramp(col); R(g, x, y, w, h, C.b); R(g, x, y, w * 0.3, h, C.l); R(g, x + w * 0.12, y, Math.max(0.5, w * 0.12), h, C.ll); R(g, x + w * 0.74, y, w * 0.26, h, C.d); }
  function tuboH(g, x, y, w, h, col) { const C = ramp(col); R(g, x, y, w, h, C.b); R(g, x, y, w, h * 0.3, C.l); R(g, x, y + h * 0.1, w, Math.max(0.5, h * 0.12), C.ll); R(g, x, y + h * 0.74, w, h * 0.26, C.d); }
  // turbocompressore di profilo: compressore a sinistra col manicotto blu, cartuccia al centro con la linea dell'olio, turbina a destra
  // (ghisa che ha preso colore col calore), valvola wastegate sopra; k = scala, il piano d'appoggio sta a cy + 20 k
  function turbo2(g, cx, cy, k) {
    const X = (v) => cx + v * k, Y = (v) => cy + v * k;
    const rr = (x, y, w, h, c) => R(g, X(x), Y(y), w * k, h * k, c);
    const ee = (x, y, rx, ry, c) => ell(g, X(x), Y(y), rx * k, ry * k, c);
    const pp = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
    const AL = ramp('#aab2c2'), IR = ramp('#46424e'), ST = ramp('#8a90a0');
    ee(10, 21, 46, 3.2, 'rgba(0,0,0,.35)');
    // turbina: chiocciola scura con il bagliore del calore, bulloni attorno, uscita dello scarico con la flangia
    ee(29, 2, 18, 19.5, INK); ee(29, 2, 17, 18.5, IR.b); ee(24, -4, 12, 11, 'rgba(255,255,255,.08)');
    { const gr = g.createRadialGradient(X(31), Y(5), 1, X(31), Y(5), 17 * k); gr.addColorStop(0, 'rgba(255,130,40,.6)'); gr.addColorStop(1, 'rgba(255,130,40,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(X(29), Y(2), 17 * k, 18.5 * k, 0, 0, 7); g.fill(); }
    g.strokeStyle = IR.dd; g.lineWidth = 0.8 * k; for (const rad of [12, 7]) { g.beginPath(); g.arc(X(29), Y(2), rad * k, 0.5, 5); g.stroke(); }
    for (let q = 0; q < 7; q++) { const a = q * Math.PI * 2 / 7 + 0.3; P(g, X(29 + Math.cos(a) * 14.5), Y(2 + Math.sin(a) * 15.5), '#aab0bc', 1.2 * k); }
    rr(40, -10, 15, 18, INK); rr(40.5, -9.5, 14, 17, IR.b); rr(40.5, -9.5, 14, 3, IR.l); rr(40.5, 4.5, 14, 3, IR.d); rr(40.5, -9.5, 7, 17, 'rgba(255,120,40,.28)');
    rr(53, -12, 4, 22, INK); rr(53.5, -11.5, 3, 21, ST.b); rr(53.5, -11.5, 1, 21, ST.ll); for (const by2 of [-9, -2, 5]) P(g, X(55), Y(by2), '#2a2d34', 1.1 * k);
    // flangia d'ingresso in basso con la guarnizione e i prigionieri
    rr(11, 15, 34, 5, INK); rr(11.5, 15.5, 33, 4, ST.b); rr(11.5, 15.5, 33, 1.2, ST.ll); rr(11.5, 18.4, 33, 1.1, ST.d); for (let q = 0; q < 4; q++) { P(g, X(16 + q * 8), Y(17.2), '#2a2d34', 1.6 * k); P(g, X(16.3 + q * 8), Y(16.9), '#d8dce4', 0.6 * k); }
    // wastegate: capsula con la crimpatura, asta e leva, tubicino del vuoto
    ee(18.5, -29.5, 2.4, 5.6, INK); ee(32, -29.5, 2.4, 5.6, INK); rr(17.5, -35, 15, 11, INK); rr(18, -34.5, 14, 10, ST.b); rr(18, -34.5, 14, 2.5, ST.ll); rr(18, -27, 14, 2.5, ST.d); rr(24.5, -34.5, 1.6, 10, ST.dd); rr(32, -32, 2.4, 6, AL.b); ee(33.4, -29.5, 1.4, 3, AL.ll);
    rr(24.8, -24.5, 1.1, 9, AL.ll); rr(24.8, -16, 7, 1.3, AL.b); P(g, X(31.5), Y(-15.6), '#2a2d34', 1);
    g.strokeStyle = INK; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(X(34), Y(-29)); g.bezierCurveTo(X(40), Y(-29), X(38), Y(-40), X(30), Y(-41)); g.stroke();
    // cartuccia centrale con le alette, l'attacco dell'olio (ottone) e lo scarico dell'olio
    rr(0, -9, 12, 18, INK); rr(0.5, -8.5, 11, 17, ST.b); rr(0.5, -8.5, 11, 3, ST.l); for (let q = 0; q < 5; q++) rr(2 + q * 2, -7, 0.8, 14, ST.d); rr(0.5, 5.5, 11, 3, ST.dd);
    rr(4, -13, 5, 5, INK); rr(4.5, -12.5, 4, 4, '#c8a040'); rr(4.5, -12.5, 1.2, 4, '#f0d078'); rr(4.5, 9, 5, 5, INK); rr(5, 9, 4, 4.5, '#c8a040');
    // fascette V-band
    for (const vx of [-4, 12]) { rr(vx, -13, 4.5, 26, INK); rr(vx + 0.5, -12.5, 3.5, 25, '#7a808e'); rr(vx + 0.5, -12.5, 1.2, 25, '#d8dce4'); rr(vx - 0.5, -15.5, 5.5, 3, INK); rr(vx, -15, 4.5, 2.2, '#c8ccd4'); }
    // compressore: chiocciola in alluminio lucidato e presa d'aria
    ee(-14, 1, 14, 16, INK); ee(-14, 1, 13, 15, AL.b); ee(-17, -3, 9, 10, AL.l); ee(-19.5, -6, 3.2, 3.5, AL.ll); ee(-8, 5, 6, 9, 'rgba(60,70,100,.28)');
    for (let q = 0; q < 6; q++) { const a = 0.6 + q * 0.95; P(g, X(-14 + Math.cos(a) * 11.6), Y(1 + Math.sin(a) * 13.4), '#6a707e', 1.3 * k); } g.strokeStyle = AL.dd; g.lineWidth = 0.9 * k; g.beginPath(); g.arc(X(-14), Y(1), 10 * k, 0.9, 4.2); g.stroke(); g.beginPath(); g.arc(X(-14), Y(1), 5.5 * k, 0.9, 4.2); g.stroke();
    rr(-36, -8, 14, 16, INK); tuboH(g, X(-35.5), Y(-7.5), 13 * k, 15 * k, '#c4cad6'); rr(-38, -9, 3, 18, INK); rr(-37.5, -8.5, 2, 17, AL.b); rr(-37.5, -8.5, 0.8, 17, AL.ll);
    // uscita verso il collettore: collo, flangia, manicotto di silicone blu con la fascetta
    rr(-19, -27, 10, 14, INK); tuboV(g, X(-18.5), Y(-26.5), 9 * k, 14 * k, '#c4cad6'); rr(-20, -29, 12, 3, INK); rr(-19.5, -28.5, 11, 2, ST.b); rr(-19.5, -28.5, 11, 0.7, ST.ll);
    rr(-19.5, -39, 11, 11, INK); rr(-19, -38.5, 10, 10, '#2a64d0'); rr(-19, -38.5, 3, 10, '#6a96f0'); rr(-12, -38.5, 3, 10, '#1a3e90'); for (const hy of [-35.5, -32.5]) rr(-19, hy, 10, 0.7, '#1a3e90');
    rr(-20, -31, 12, 2.2, INK); rr(-19.5, -30.7, 11, 1.5, '#d8dce4'); rr(-19.5, -30.7, 11, 0.5, '#ffffff'); P(g, X(-11), Y(-30.3), INK, 1.1 * k);
    // linea dell'olio: treccia d'acciaio con i raccordi
    g.strokeStyle = INK; g.lineWidth = 2.1 * k; g.beginPath(); g.moveTo(X(6.5), Y(-13)); g.bezierCurveTo(X(10), Y(-26), X(8), Y(-34), X(2), Y(-37)); g.stroke();
    g.strokeStyle = '#8a90a0'; g.lineWidth = 1.2 * k; g.setLineDash([0.9 * k, 0.7 * k]); g.stroke(); g.setLineDash([]);
    rr(-1, -39.5, 5, 3.5, INK); rr(-0.5, -39, 4, 2.5, '#c8a040');
  }
  // filtro dell'aria a cono: manicotto di silicone, collo cromato con la fascetta, cono blu pieghettato, cappello cromato col dado a farfalla
  // x = centro, by = piano su cui poggia
  function filtroCono(g, x, by) {
    const BL = ramp('#2a64d0'), CH = ramp('#c4cad6');
    ell(g, x + 1, by + 0.3, 15, 1.8, 'rgba(0,0,0,.35)');
    R(g, x - 6, by - 6, 12, 6, INK); R(g, x - 5.5, by - 5.5, 11, 5.5, '#1c1e24'); R(g, x - 5.5, by - 5.5, 2.5, 5.5, '#40444e'); R(g, x + 3, by - 5.5, 2.5, 5.5, '#0a0a0e');
    R(g, x - 6, by - 4.2, 12, 1.6, INK); R(g, x - 5.7, by - 4, 11.4, 1.2, '#d8dce4'); P(g, x + 3.5, by - 3.8, INK, 0.8);
    R(g, x - 6, by - 14, 12, 8.5, INK); tuboV(g, x - 5.5, by - 13.5, 11, 8, '#c4cad6'); R(g, x - 7, by - 15, 14, 2.4, INK); R(g, x - 6.5, by - 14.6, 13, 1.6, CH.b); R(g, x - 6.5, by - 14.6, 13, 0.5, CH.ll);
    const yb = by - 15, yt = by - 41, wb = 8.5, wt = 14.5;
    poly(g, [[x - wb - 0.8, yb + 0.5], [x + wb + 0.8, yb + 0.5], [x + wt + 0.8, yt], [x - wt - 0.8, yt]], INK);
    poly(g, [[x - wb, yb], [x + wb, yb], [x + wt, yt], [x - wt, yt]], BL.b);
    for (let i = -7; i <= 7; i++) { const f = i / 7; g.strokeStyle = i % 2 ? BL.l : BL.d; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x + f * wb, yb); g.lineTo(x + f * wt, yt); g.stroke(); }
    { const gr = g.createLinearGradient(x - wt, 0, x + wt, 0); gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(0.35, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(0,0,20,.1)'); gr.addColorStop(1, 'rgba(0,0,20,.4)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - wb, yb); g.lineTo(x + wb, yb); g.lineTo(x + wt, yt); g.lineTo(x - wt, yt); g.closePath(); g.fill(); }
    R(g, x - wb - 1.2, yb - 2.4, wb * 2 + 2.4, 3, INK); R(g, x - wb - 0.8, yb - 2, wb * 2 + 1.6, 2.4, '#2a2d34'); R(g, x - wb - 0.8, yb - 2, wb * 2 + 1.6, 0.6, '#5a606e');
    ell(g, x, yt, wt + 1.2, 3.8, INK); ell(g, x, yt, wt + 0.4, 3.2, CH.b); ell(g, x - 3, yt - 1, wt * 0.62, 1.7, CH.ll); ell(g, x + 2, yt + 0.8, wt * 0.55, 1.5, CH.d);
    R(g, x - 3.5, yt - 4.6, 7, 1.8, INK); R(g, x - 3, yt - 4.3, 6, 1.2, CH.b); R(g, x - 1.2, yt - 2.8, 2.4, 2.4, CH.l);
  }
  // valvola di sfiato (BOV) con la tromba che si apre di lato: base d'acciaio, corpo anodizzato oro, cappello nero; x = centro
  function bov(g, x, by) {
    ell(g, x - 3, by + 0.3, 12, 1.5, 'rgba(0,0,0,.3)');
    R(g, x - 7, by - 3.5, 14, 3.5, INK); R(g, x - 6.5, by - 3, 13, 2.6, '#9aa0ae'); R(g, x - 6.5, by - 3, 13, 0.8, '#e8ecf2'); for (const bx of [-5, 4]) P(g, x + bx, by - 2, '#2a2d34', 1.1);
    poly(g, [[x - 4.5, by - 4], [x - 17.5, by - 15], [x - 17.5, by - 2.5], [x - 4.5, by - 3]], INK);
    poly(g, [[x - 4.5, by - 5], [x - 17, by - 14], [x - 17, by - 3.5], [x - 4.5, by - 4]], '#aab0bc'); poly(g, [[x - 5, by - 6], [x - 17, by - 14], [x - 16, by - 11], [x - 5, by - 4.5]], '#e8ecf2');
    ell(g, x - 17, by - 9, 1.8, 5.8, INK); ell(g, x - 16.6, by - 9, 1.1, 4.6, '#3a3e48');
    R(g, x - 5, by - 14, 10, 11, INK); tuboV(g, x - 4.5, by - 13.5, 9, 10.5, '#d8b030'); R(g, x - 4.5, by - 9, 9, 0.6, '#8a6a10');
    R(g, x - 6.5, by - 18, 13, 5, INK); R(g, x - 6, by - 17.5, 12, 4, '#2a2d34'); R(g, x - 6, by - 17.5, 12, 1, '#6a707e'); R(g, x - 6, by - 14.4, 12, 0.6, '#14161a'); R(g, x - 2.5, by - 19.5, 5, 2, '#d8b030');
    R(g, x + 4, by - 12.5, 4, 1.8, INK); R(g, x + 7.5, by - 13.5, 1.4, 5, INK);   // presa del vuoto
  }
  // centralina d'alluminio con le alette, l'etichetta e il cablaggio che scende sul banco
  function centralina(g, x, by, w) {
    ell(g, x + w / 2, by + 0.3, w / 2 + 1, 1.4, 'rgba(0,0,0,.3)');
    R(g, x - 0.5, by - 10.5, w + 1, 11, INK); R(g, x, by - 10, w, 10, '#9aa0ae'); R(g, x, by - 10, w, 1.6, '#e8ecf2'); R(g, x, by - 1.6, w, 1.6, '#5a606e');
    for (let q = 3; q < w - 9; q += 2.5) { R(g, x + q, by - 8, 0.6, 5.5, '#6a707e'); R(g, x + q + 0.6, by - 8, 0.4, 5.5, '#d0d6e0'); }
    R(g, x + w - 9, by - 9, 8.5, 8, '#1a1c22'); R(g, x + w - 9, by - 9, 8.5, 0.8, '#4a4e5a'); for (let q = 0; q < 6; q++) P(g, x + w - 7.5 + (q % 3) * 2.4, by - 7.5 + Math.floor(q / 3) * 3, '#d8b030', 0.8);
    R(g, x + 2, by - 8.8, 11, 4.6, '#f4f1e6'); t5(g, 'ECU', x + 3.4, by - 7.8, '#1a1208', 0.5); R(g, x + 2, by - 5, 11, 0.5, '#c8c0a8');
    g.lineWidth = 0.9; for (const [c, dy] of [['#c42a1a', -4.5], ['#ffd23f', -3], ['#2a64d0', -1.8]]) { g.strokeStyle = c; g.beginPath(); g.moveTo(x + w, by + dy); g.bezierCurveTo(x + w + 5, by + dy, x + w + 4, by - 0.6, x + w + 8, by - 0.4); g.stroke(); }
  }
  // motore di profilo (coperchio punterie colorato, collettore, cinghia, campana): (x, y) = angolo in basso a sinistra, largo 63, alto 41
  function motoreV(g, x, y, cop, alu) {
    const C = ramp(cop), A = ramp(alu);
    g.fillStyle = '#23262d'; g.beginPath(); g.moveTo(x + 9, y - 6); g.lineTo(x + 49, y - 6); g.lineTo(x + 44, y); g.lineTo(x + 15, y); g.fill(); R(g, x + 10, y - 6, 38, 1, '#5a6070'); R(g, x + 22, y - 0.5, 10, 0.5, '#8a90a0'); R(g, x + 46, y - 4, 7, 3, '#23262d');       // coppa dell'olio (tappo di scarico)
    R(g, x + 6, y - 27, 48, 22, '#3a3e48'); R(g, x + 6, y - 27, 48, 1.5, '#7a808e'); R(g, x + 6, y - 7, 48, 2, '#1e2128');       // blocco
    for (let k = 0; k < 7; k++) R(g, x + 9 + k * 6.5, y - 25, 0.5, 17, '#2a2d34');
    R(g, x + 8, y - 34, 44, 8, C.b); R(g, x + 8, y - 34, 44, 1.5, C.l); R(g, x + 8, y - 27.5, 44, 1.5, C.dd);                    // coperchio punterie
    for (let k = 0; k < 8; k++) R(g, x + 11 + k * 5.3, y - 33, 0.5, 5.5, C.d);
    for (const bx of [10, 31, 50]) P(g, x + bx, y - 31, '#d8dce4', 1);
    R(g, x + 14, y - 41, 30, 7.5, A.b); R(g, x + 14, y - 41, 30, 1.5, A.ll); R(g, x + 14, y - 35, 30, 1.5, A.dd);                // collettore d'aspirazione
    for (let k = 0; k < 4; k++) R(g, x + 17 + k * 7, y - 34, 3, 2, A.d);
    R(g, x + 44, y - 40, 8, 5, A.b); ell(g, x + 52.5, y - 37.5, 1.6, 2.6, '#14161a');                                           // corpo farfallato
    ell(g, x + 4, y - 14, 5.5, 5.5, '#14161a'); ell(g, x + 4, y - 14, 4.2, 4.2, '#6a6e7a'); ell(g, x + 4, y - 14, 1.5, 1.5, '#14161a');   // puleggia
    ell(g, x + 8, y - 31, 3.4, 3.4, '#14161a'); ell(g, x + 8, y - 31, 2.6, 2.6, '#8a8f9e');                                     // alternatore
    g.strokeStyle = '#14161a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 0.5, y - 14); g.lineTo(x + 5, y - 31.5); g.lineTo(x + 11, y - 31); g.stroke();
    for (let k = 0; k < 4; k++) { R(g, x + 15 + k * 7, y - 22 + (k % 2), 2.5, 9 - (k % 2), '#8a4a22'); R(g, x + 15 + k * 7, y - 22 + (k % 2), 0.8, 9 - (k % 2), '#d89a5a'); }   // collettori di scarico: tubi arrugginiti dal calore
    R(g, x + 13, y - 13, 33, 3, '#b86a30'); R(g, x + 13, y - 13, 33, 1, '#e8a868'); R(g, x + 44, y - 13, 4, 12, '#8a4a22'); R(g, x + 44, y - 13, 1, 12, '#d89a5a');
    R(g, x + 31, y - 9.5, 6, 7.5, '#2a5ac8'); R(g, x + 31, y - 9.5, 6, 1.5, '#6a8ae8'); R(g, x + 31, y - 3, 6, 1, '#1a3a8a');      // filtro dell'olio
    for (let k = 0; k < 4; k++) R(g, x + 12 + k * 11, y - 36, 0.8, 3, '#14161a');      // candele e fili
    g.strokeStyle = '#14161a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 54, y - 38); g.quadraticCurveTo(x + 60, y - 30, x + 56, y - 22); g.stroke();      // manicotto dell'acqua
    R(g, x + 54, y - 26, 9, 21, '#4a4e58'); R(g, x + 54, y - 26, 9, 1.5, '#8a90a0'); R(g, x + 61, y - 24, 2, 17, '#2a2d34');   // campana del cambio
  }
  // V8 rosso di profilo, più curato (v0.233): (x, y) = angolo in basso a sinistra della coppa, largo 76, alto 62
  function motoreV8(g, x, y) {
    const RD = ramp('#c42a1a'), AL = ramp('#98a0ae'), BK = ramp('#34363e');
    // campana del cambio e motorino d'avviamento (dietro il blocco)
    R(g, x + 59.5, y - 39.5, 17, 35, INK); R(g, x + 60, y - 39, 16, 34, '#4a4e58'); R(g, x + 60, y - 39, 16, 1.5, '#8a90a0'); R(g, x + 72.5, y - 39, 3.5, 34, '#2e3038'); R(g, x + 63, y - 33, 6, 9, '#3a3e48'); R(g, x + 63, y - 33, 6, 0.6, '#6a707e');
    for (let k = 0; k < 5; k++) P(g, x + 73.4, y - 36 + k * 7, '#c8ccd4', 1);
    R(g, x + 55.5, y - 21, 13, 9, INK); tuboH(g, x + 56, y - 20.5, 12, 8, '#6a707e'); R(g, x + 60, y - 26, 7, 5, INK); R(g, x + 60.5, y - 25.5, 6, 4, '#2a2d34'); P(g, x + 61.5, y - 25.5, '#c42a1a', 1.2);
    g.strokeStyle = '#c42a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 61, y - 25.5); g.bezierCurveTo(x + 57, y - 30, x + 54, y - 27, x + 52, y - 31); g.stroke();
    // coppa dell'olio in alluminio con le alette e il tappo
    poly(g, [[x + 8, y - 9.5], [x + 58, y - 9.5], [x + 52, y], [x + 16, y]], INK); poly(g, [[x + 9, y - 9], [x + 57, y - 9], [x + 51.5, y - 0.8], [x + 16.5, y - 0.8]], AL.b);
    for (let k = 0; k < 14; k++) { R(g, x + 12 + k * 3.4, y - 8, 0.5, 7, AL.d); R(g, x + 12.5 + k * 3.4, y - 8, 0.4, 7, AL.l); }
    R(g, x + 9, y - 9, 48, 1.5, AL.l); R(g, x + 20, y - 1.6, 4.5, 1.6, '#2a2d34'); R(g, x + 20, y - 1.6, 4.5, 0.5, '#8a90a0');
    // blocco: ghisa scura con le nervature, bulloni della flangia, tappi d'ottone, targhetta
    R(g, x + 5.5, y - 31.5, 57, 23, INK); R(g, x + 6, y - 31, 56, 22, BK.b); R(g, x + 6, y - 31, 56, 1.2, BK.ll); R(g, x + 6, y - 11, 56, 2, BK.dd);
    for (let k = 0; k < 8; k++) { R(g, x + 10 + k * 7, y - 28, 0.8, 16, BK.d); R(g, x + 10.8 + k * 7, y - 28, 0.4, 16, BK.l); }
    R(g, x + 6, y - 9.7, 56, 1.4, AL.d); for (let k = 0; k < 12; k++) P(g, x + 9 + k * 4.6, y - 9.5, '#d8dce4', 1);
    for (const px of [17, 34, 50]) { ell(g, x + px, y - 19, 2.2, 2.2, '#5a4010'); ell(g, x + px, y - 19, 1.7, 1.7, '#a8802a'); ell(g, x + px - 0.5, y - 19.5, 0.8, 0.8, '#f0d078'); }
    R(g, x + 25, y - 15, 13, 4.4, INK); R(g, x + 25.5, y - 14.5, 12, 3.4, '#c8ccd4'); t5(g, 'V8', x + 28.2, y - 14, INK, 0.5); R(g, x + 25.5, y - 14.5, 12, 0.5, '#f4f8ff');
    // testate in alluminio con i bulloni
    R(g, x + 6.5, y - 39.5, 55, 9.5, INK); R(g, x + 7, y - 39, 54, 8.5, AL.b); R(g, x + 7, y - 39, 54, 1.5, AL.ll); R(g, x + 7, y - 32, 54, 1.4, AL.d);
    for (let k = 0; k < 9; k++) { P(g, x + 11 + k * 6, y - 36, '#2a2d34', 1.5); P(g, x + 11.3 + k * 6, y - 35.8, '#9aa0ae', 0.6); }
    // collettori di scarico: quattro tubi con la flangia, il collettore e l'uscita, con i riflessi blu e oro del calore
    for (let q = 0; q < 4; q++) { const tx = x + 14 + q * 12.5; tuboV(g, tx, y - 30.5, 4.5, 14.5, '#6a6e7c'); R(g, tx - 1.2, y - 31.2, 6.9, 2, '#d8dce4'); R(g, tx - 1.2, y - 30.7, 6.9, 0.6, '#ffffff'); P(g, tx - 0.4, y - 30.4, '#2a2d34', 1); P(g, tx + 3.6, y - 30.4, '#2a2d34', 1);
      R(g, tx, y - 25, 4.5, 4, 'rgba(210,160,60,.4)'); R(g, tx, y - 21, 4.5, 4, 'rgba(100,130,230,.35)'); }
    R(g, x + 11, y - 18, 47, 5.5, INK); tuboH(g, x + 11.5, y - 17.5, 46, 4.5, '#6a6e7c'); R(g, x + 16, y - 17.5, 14, 4.5, 'rgba(100,130,230,.35)'); R(g, x + 36, y - 17.5, 10, 4.5, 'rgba(210,160,60,.35)');
    R(g, x + 7.5, y - 18, 6, 17, INK); tuboV(g, x + 8, y - 17.5, 5, 16, '#6a6e7c'); R(g, x + 6.5, y - 3, 8, 2.2, '#d8dce4'); R(g, x + 6.5, y - 3, 8, 0.6, '#ffffff'); R(g, x + 8, y - 6, 5, 2, 'rgba(210,160,60,.4)');
    // filtro dell'olio arancione
    R(g, x + 44, y - 12.5, 8, 11, INK); R(g, x + 44.5, y - 12, 7, 10, '#ff7a1a'); R(g, x + 44.5, y - 12, 2, 10, '#ffb060'); R(g, x + 49.5, y - 12, 2, 10, '#c4500a'); R(g, x + 44.5, y - 3, 7, 1.6, '#1a1c22'); R(g, x + 44.5, y - 12.8, 7, 1.4, '#2a2d34');
    // coperchio punterie rosso con la scritta, i bulloni, il tappo dell'olio
    R(g, x + 7.5, y - 51, 53, 12.5, INK); R(g, x + 8, y - 50.5, 52, 11.5, RD.b); R(g, x + 8, y - 50.5, 52, 1.6, RD.ll); R(g, x + 8, y - 40, 52, 1.5, RD.dd);
    R(g, x + 11, y - 47.5, 46, 6.5, RD.d); R(g, x + 11, y - 47.5, 46, 0.8, RD.dd); R(g, x + 11, y - 41.3, 46, 0.6, RD.l);
    R(g, x + 14, y - 46.4, 40, 0.6, '#ffe4dc'); R(g, x + 14, y - 43.6, 40, 0.6, '#ffe4dc'); R(g, x + 14, y - 45.2, 40, 1, RD.dd);   // doppia fascia da corsa sul coperchio
    for (let k = 0; k < 7; k++) { P(g, x + 11.5 + k * 7.6, y - 49.4, '#d8dce4', 1); P(g, x + 11.5 + k * 7.6, y - 41.4, '#d8dce4', 1); }
    R(g, x + 50, y - 55, 7, 4.5, INK); R(g, x + 50.5, y - 54.5, 6, 3.5, '#c8ccd4'); for (let k = 0; k < 4; k++) R(g, x + 51 + k * 1.5, y - 54.5, 0.5, 3.5, '#8a90a0'); R(g, x + 50.5, y - 54.5, 6, 0.7, '#ffffff');
    // collettore d'aspirazione lucidato, rail del carburante oro, corpo farfallato
    for (let q = 0; q < 4; q++) { R(g, x + 15 + q * 10.5, y - 53.5, 4.5, 4, AL.b); R(g, x + 15 + q * 10.5, y - 53.5, 1.4, 4, AL.ll); }
    R(g, x + 11.5, y - 64, 49, 9.5, INK); R(g, x + 12, y - 63.5, 48, 8.5, AL.b); R(g, x + 12, y - 63.5, 48, 2.4, AL.ll); R(g, x + 12, y - 57, 48, 2, AL.d);
    for (let k = 0; k < 6; k++) { R(g, x + 17 + k * 7.5, y - 63.5, 0.7, 8.5, AL.d); R(g, x + 17.7 + k * 7.5, y - 63.5, 0.4, 8.5, AL.l); }
    R(g, x + 14, y - 52.2, 44, 1.6, '#ffb000'); R(g, x + 14, y - 52.2, 44, 0.5, '#ffe08a'); for (let q = 0; q < 8; q++) R(g, x + 17 + q * 5.2, y - 51, 1, 1.5, '#8a6a00');
    R(g, x + 59, y - 63, 10, 9, INK); tuboH(g, x + 59.5, y - 62.5, 9, 8, '#b4bac6'); ell(g, x + 69, y - 58.5, 2, 4, INK); ell(g, x + 68.6, y - 58.5, 1.2, 3, '#5a6070'); R(g, x + 63, y - 65, 3, 2.4, '#2a2d34');
    g.strokeStyle = INK; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x + 66, y - 65); g.bezierCurveTo(x + 70, y - 70, x + 74, y - 66, x + 74, y - 60); g.stroke();
    // manicotto del radiatore in silicone blu con le fascette
    g.strokeStyle = INK; g.lineWidth = 4.2; g.beginPath(); g.moveTo(x + 60.5, y - 37); g.bezierCurveTo(x + 66, y - 38, x + 68, y - 45, x + 62, y - 50); g.stroke();
    g.strokeStyle = '#2a64d0'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#7aa0f0'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x + 61, y - 38.4); g.bezierCurveTo(x + 66, y - 39.2, x + 67.6, y - 45, x + 62, y - 49); g.stroke();
    R(g, x + 58.5, y - 38.5, 3, 3, '#d8dce4'); R(g, x + 59.5, y - 51.5, 3.5, 3, '#d8dce4');
    // parte anteriore: puleggia dell'albero con lo smorzatore, pompa dell'acqua, alternatore e la cinghia
    R(g, x + 0.5, y - 33, 7, 24, INK); R(g, x + 1, y - 32.5, 6, 23, AL.b); R(g, x + 1, y - 32.5, 2, 23, AL.l);
    g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 3.5, y - 16); g.lineTo(x - 1.5, y - 38); g.lineTo(x + 9.5, y - 38); g.lineTo(x + 10, y - 27); g.lineTo(x + 11.5, y - 15); g.closePath(); g.stroke();
    ell(g, x + 4, y - 38, 5.8, 5.8, INK); ell(g, x + 4, y - 38, 5, 5, '#5a606c'); ell(g, x + 3, y - 39, 3.4, 3.4, '#8a90a0'); for (let k = 0; k < 4; k++) R(g, x + 1 + k * 1.8, y - 37, 0.5, 4, '#2a2d34'); ell(g, x + 4, y - 38, 1.3, 1.3, '#14161a');
    ell(g, x + 4, y - 16, 8, 8, INK); ell(g, x + 4, y - 16, 7.2, 7.2, '#1e2026'); ell(g, x + 4, y - 16, 5.6, 5.6, '#4a4e5a'); ell(g, x + 4, y - 16, 4.4, 4.4, '#2a2d34'); ell(g, x + 3.4, y - 16.6, 3, 3, '#8a90a0'); ell(g, x + 4, y - 16, 1.4, 1.4, '#14161a');
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.5; P(g, x + 4 + Math.cos(a) * 4.8, y - 16 + Math.sin(a) * 4.8, '#c8ccd4', 0.8); }
    ell(g, x + 9.5, y - 27, 2.4, 2.4, INK); ell(g, x + 9.5, y - 27, 1.7, 1.7, '#8a90a0');
  }
  // cavalletto da motore: traversa a terra con le ruote, montante col piastrone imbullonato alla campana (x, y come il motore)
  function cavalletto(g, x, y) {
    const RD = ramp('#c42a1a');
    ell(g, x + 40, y + 22.5, 56, 2.6, 'rgba(0,0,0,.38)');
    poly(g, [[x + 77, y + 15], [x + 58, y + 15], [x + 77, y - 3]], INK); poly(g, [[x + 77, y + 13.5], [x + 61, y + 13.5], [x + 77, y - 1]], RD.d);
    R(g, x - 6.5, y + 13.5, 95, 5.5, INK); tuboH(g, x - 6, y + 14, 94, 4.5, '#c42a1a');
    R(g, x + 75.5, y - 45, 9, 61, INK); tuboV(g, x + 76, y - 44.5, 8, 59, '#c42a1a');
    R(g, x + 73.5, y - 46, 4, 40, INK); R(g, x + 74, y - 45.5, 3, 39, '#3a3e48'); R(g, x + 74, y - 45.5, 1, 39, '#8a90a0'); for (let k = 0; k < 4; k++) P(g, x + 75.2, y - 42 + k * 9, '#d8dce4', 1.2);
    R(g, x + 85, y - 10, 3, 14, INK); R(g, x + 85.5, y - 9.5, 2, 13, '#c8ccd4');   // la manovella della vite d'inclinazione
    for (const cx of [x - 2, x + 38, x + 84]) { R(g, cx - 2, y + 19, 4, 2.5, '#6a707e'); ell(g, cx, y + 23, 3, 3, INK); ell(g, cx, y + 23, 2.2, 2.2, '#2a2d34'); ell(g, cx, y + 23, 1, 1, '#9aa0ae'); }
  }
  // cassettone degli attrezzi: sotto il carrello a cinque cassetti, sopra la cassetta a due, maniglie cromate, serratura,
  // un cassetto aperto con le chiavi a bussola, adesivi e, sul coperchio, le chiavi, il martello e una bomboletta; x = sinistra, yG = pavimento
  function cassettone(g, x, yG, w) {
    const RD = ramp('#c42a1a'), CR = ramp('#c4cad6');
    const hs = [6, 6, 7.5, 9, 10.5], hB = 43, yB = yG - 6 - hB, hC = 24, yT = yB - 3 - hC;
    ell(g, x + w / 2, yG + 0.5, w / 2 + 5, 2.6, 'rgba(0,0,0,.4)');
    for (const cx of [x + 5, x + w - 5]) { R(g, cx - 2.6, yG - 7, 5.2, 1.2, '#6a707e'); R(g, cx - 1.2, yG - 6, 2.4, 3, '#6a707e'); ell(g, cx, yG - 2.6, 2.8, 2.8, INK); ell(g, cx, yG - 2.6, 2, 2, '#2a2d34'); ell(g, cx, yG - 2.6, 0.9, 0.9, '#9aa0ae'); }
    const cassetto = (dx, dy, dw, dh) => {
      R(g, dx - 0.5, dy - 0.5, dw + 1, dh + 1, RD.dd); R(g, dx, dy, dw, dh, RD.b); R(g, dx, dy, dw, 0.8, RD.ll); R(g, dx, dy + dh - 0.8, dw, 0.8, RD.d); R(g, dx, dy, 1, dh, RD.l); R(g, dx + dw - 1, dy, 1, dh, RD.d);
      const hx = dx + 4, hw = dw - 8, hy = dy + dh / 2 - 0.9; R(g, hx, hy - 0.5, 1, 2.8, CR.d); R(g, hx + hw - 1, hy - 0.5, 1, 2.8, CR.d);
      R(g, hx, hy, hw, 1.8, CR.b); R(g, hx, hy, hw, 0.5, CR.ll); R(g, hx, hy + 1.3, hw, 0.5, CR.d);
    };
    // carrello di sotto
    R(g, x - 0.5, yB - 0.5, w + 1, hB + 1, INK); R(g, x, yB, w, hB, RD.b); R(g, x, yB, 2.5, hB, RD.l); R(g, x + w - 3, yB, 3, hB, RD.d); R(g, x, yG - 7.6, w, 1.8, RD.dd);
    let yy = yB + 1;
    for (let k = 0; k < 5; k++) {
      const h = hs[k];
      if (k === 2) {   // cassetto aperto: dentro si vedono le chiavi a bussola e a forchetta
        R(g, x + 3, yy - 0.5, w - 6, 3.6, '#101216'); R(g, x + 3, yy - 0.5, w - 6, 0.6, '#2a2d34');
        for (let q = 0; q < 10; q++) { const sh = 1.2 + (q % 3) * 0.7; R(g, x + 4.5 + q * 4, yy + 2.6 - sh, 2.4, sh, q % 4 === 3 ? '#ffd23f' : '#c8ccd4'); R(g, x + 4.5 + q * 4, yy + 2.6 - sh, 0.8, sh, '#ffffff'); }
        cassetto(x + 2.5, yy + 2.6, w - 5, h - 1.4); yy += h + 2.6; continue;
      }
      cassetto(x + 2.5, yy, w - 5, h); if (k === 0) { ell(g, x + w - 7, yy + h / 2, 1.5, 1.5, CR.b); R(g, x + w - 7.2, yy + h / 2 - 1, 0.5, 2, INK); }
      yy += h + 0.5;
    }
    // adesivi sui cassetti: una fiamma e una bandiera a scacchi
    poly(g, [[x + 6, yy - 1.5], [x + 4.6, yy - 4.5], [x + 6.2, yy - 7.5], [x + 6.9, yy - 5], [x + 8.2, yy - 6.4], [x + 8.8, yy - 3.5], [x + 7.6, yy - 1.5]], '#ff7a1a'); poly(g, [[x + 6.2, yy - 1.8], [x + 5.7, yy - 3.8], [x + 6.8, yy - 5], [x + 7.6, yy - 3.4], [x + 7, yy - 1.8]], '#ffd23f');
    for (let q = 0; q < 6; q++) R(g, x + w - 13 + (q % 3) * 2, yy - 6 + Math.floor(q / 3) * 2, 2, 2, (q + Math.floor(q / 3)) % 2 ? INK : '#f4f1e6');
    // maniglia di spinta sul lato
    R(g, x + w, yB + 4, 2.4, 1.4, CR.d); R(g, x + w, yB + 18, 2.4, 1.4, CR.d); R(g, x + w + 2, yB + 3, 1.5, 17, CR.b); R(g, x + w + 2, yB + 3, 0.6, 17, CR.ll);
    // piano d'acciaio e cassetta di sopra
    R(g, x - 2, yB - 3.6, w + 4, 3.6, INK); R(g, x - 1.6, yB - 3.3, w + 3.2, 2.8, CR.b); R(g, x - 1.6, yB - 3.3, w + 3.2, 0.8, CR.ll); R(g, x - 1.6, yB - 1, w + 3.2, 0.6, CR.d);
    const cx0 = x + 2, cw = w - 4;
    R(g, cx0 - 0.5, yT - 0.5, cw + 1, hC + 1, INK); R(g, cx0, yT, cw, hC, RD.b); R(g, cx0, yT, 2, hC, RD.l); R(g, cx0 + cw - 2.5, yT, 2.5, hC, RD.d);
    R(g, cx0, yT, cw, 3, RD.l); R(g, cx0, yT, cw, 0.6, RD.ll); R(g, cx0, yT + 3, cw, 0.6, RD.dd);
    cassetto(cx0 + 2.5, yT + 4, cw - 5, 9.5); cassetto(cx0 + 2.5, yT + 14, cw - 5, 9);
    for (const px2 of [cx0, cx0 + cw - 2.5]) { R(g, px2, yT, 2.5, 3.2, CR.b); R(g, px2, yT + hC - 3.2, 2.5, 3.2, CR.b); P(g, px2 + 0.8, yT + 1, INK, 0.8); }
    // sul coperchio: tre chiavi, un martello, una bomboletta
    for (let q = 0; q < 3; q++) { const wy = yT - 1.7 - q * 1.7; R(g, x + 14, wy, 14, 1.3, CR.b); R(g, x + 14, wy, 14, 0.4, CR.ll); R(g, x + 12.8, wy - 0.6, 2.4, 2.5, CR.b); P(g, x + 13.6, wy + 0.1, '#2a2d34', 0.7); R(g, x + 27, wy - 0.4, 2.2, 2.2, CR.b); P(g, x + 28.2, wy + 0.4, '#2a2d34', 0.7); }
    R(g, x + 31, yT - 2.2, 12, 1.8, '#8a6a42'); R(g, x + 31, yT - 2.2, 12, 0.5, '#c8a070'); R(g, x + 40.5, yT - 4.6, 5, 4.6, INK); R(g, x + 41, yT - 4.2, 4, 3.8, '#9aa0ae'); R(g, x + 41, yT - 4.2, 4, 0.8, '#e8ecf2');
    bomboletta(g, x + w - 14, yT, { h: 20, body: '#2a2c34', band: '#ff7a1a', cap: '#ffb000', l1: 'SVI', l2: 'TA', tc: INK });
  }
  // ---------------------------------------------------------------- oggetti dello scaffale (v0.233): nomi dei prodotti inventati
  // bomboletta spray: corpo con la spalla tonda, etichetta con scritta, bottone e cannuccia; x = sinistra, by = ripiano
  function bomboletta(g, x, by, o) {
    const w = 10, h = o.h || 24, top = by - h, C = ramp(o.body), B = ramp(o.band), cx = x + w / 2;
    R(g, x - 0.5, top + 6, w + 1, h - 5.5, INK); poly(g, [[x - 0.5, top + 6.5], [cx - 3.2, top + 1.2], [cx + 3.2, top + 1.2], [x + w + 0.5, top + 6.5]], INK);
    R(g, x, top + 6, w, h - 6, C.b); poly(g, [[x, top + 6.5], [cx - 2.7, top + 1.9], [cx + 2.7, top + 1.9], [x + w, top + 6.5]], C.b);
    R(g, x + 1, top + 5, 1.5, h - 7, C.l); R(g, x + w - 2.5, top + 6, 2.5, h - 6, C.d); poly(g, [[x + 1, top + 6.2], [cx - 2.2, top + 2.6], [cx - 1, top + 2.6], [x + 2.4, top + 6.2]], C.l);
    R(g, x, by - 1.6, w, 1.6, '#9aa0ae'); R(g, x, by - 1.6, w, 0.5, '#d8dce4');
    const ly = by - h * 0.74, lh = h * 0.56;
    R(g, x, ly, w, lh, B.b); R(g, x, ly, w, 0.5, B.ll); R(g, x, ly + lh - 0.5, w, 0.5, B.dd); R(g, x + 1, ly, 1.2, lh, B.l); R(g, x + w - 2.4, ly, 2.4, lh, B.d);
    if (o.l1) t5(g, o.l1, x + (w - tw5(o.l1, 0.5)) / 2, ly + 2, o.tc || INK, 0.5);
    if (o.l2) t5(g, o.l2, x + (w - tw5(o.l2, 0.5)) / 2, ly + 6.2, o.tc || INK, 0.5);
    R(g, cx - 2, top - 0.2, 4, 1.6, '#d8dce4'); R(g, cx - 2.7, top - 3.8, 5.4, 4, INK); R(g, cx - 2.2, top - 3.3, 4.4, 3.4, o.cap); R(g, cx - 2.2, top - 3.3, 1, 3.4, mix(o.cap, '#ffffff', 0.4)); P(g, cx + 1.3, top - 1.6, INK, 0.8);
    if (o.straw) { R(g, cx + 2.2, top - 2.6, 2.6, 0.8, o.straw); R(g, cx + 4, top - 7.5, 0.9, 5.7, o.straw); }
  }
  // latta d'olio rettangolare con il beccuccio, il manico a staffa e l'etichetta con la goccia
  function lattaOlio(g, x, by, w, h, col) {
    const C = ramp(col), top = by - h;
    poly(g, [[x - 0.5, by + 0.5], [x + w + 0.5, by + 0.5], [x + w + 0.5, top + 3.5], [x + w - 3.5, top - 0.5], [x - 0.5, top - 0.5]], INK);
    poly(g, [[x, by], [x + w, by], [x + w, top + 4], [x + w - 4, top], [x, top]], C.b);
    R(g, x, top, 2.2, h, C.l); R(g, x + w - 2.5, top + 4, 2.5, h - 4, C.d); R(g, x, top, w - 4, 0.9, C.ll); R(g, x, top + 2.5, w, 0.6, C.d); R(g, x, by - 3, w, 0.6, C.d); R(g, x, by - 1.2, w, 1.2, C.dd);
    R(g, x + w - 7.2, top - 3.5, 3.6, 3.5, '#9aa0ae'); R(g, x + w - 7.2, top - 3.5, 1, 3.5, '#e8ecf2'); R(g, x + w - 7.7, top - 5.7, 4.6, 2.4, '#c42a1a'); R(g, x + w - 7.7, top - 5.7, 4.6, 0.6, '#ff7a6a');
    for (const [c, lw2] of [[INK, 2.1], ['#aab0bc', 1]]) { g.strokeStyle = c; g.lineWidth = lw2; g.beginPath(); g.moveTo(x + 3, top); g.bezierCurveTo(x + 3, top - 6.5, x + 10, top - 6.5, x + 10, top); g.stroke(); }
    const lx = x + 2.5, lw = w - 5, ly = by - h * 0.8, lh = h * 0.62;
    R(g, lx, ly, lw, lh, '#f4efe0'); R(g, lx, ly, lw, 0.6, '#ffffff'); R(g, lx, ly + lh - 0.6, lw, 0.6, '#b8b0a0');
    t5(g, 'OLIO', lx + (lw - tw5('OLIO', 0.5)) / 2, ly + 1.4, '#1a1208', 0.5);
    poly(g, [[lx + lw / 2, ly + 5.6], [lx + lw / 2 + 2.2, ly + 8.8], [lx + lw / 2 + 1.2, ly + 10.6], [lx + lw / 2 - 1.2, ly + 10.6], [lx + lw / 2 - 2.2, ly + 8.8]], '#c42a1a'); P(g, lx + lw / 2 - 0.8, ly + 8.4, '#ff9a8a', 0.8);
  }
  // flacone di plastica col manico a destra (olio motore, antigelo): collo e tappo, etichetta a scritta
  function flacone(g, x, by, w, h, col, capc, o = {}) {
    const C = ramp(col), top = by - h, cx = x + w / 2, lab = o.lab || '#f4f1e6';
    poly(g, [[x - 0.5, by + 0.5], [x + w + 0.5, by + 0.5], [x + w + 0.5, top + 6], [cx + 3, top + 1.5], [cx - 3, top + 1.5], [x - 0.5, top + 6]], INK);
    poly(g, [[x, by], [x + w, by], [x + w, top + 6.3], [cx + 2.5, top + 2], [cx - 2.5, top + 2], [x, top + 6.3]], C.b);
    R(g, x + 1, top + 5, 1.6, h - 7, C.l); R(g, x + w - 2.4, top + 6, 2.4, h - 6, C.d);
    R(g, cx - 2.8, top - 2.2, 5.6, 4.2, INK); R(g, cx - 2.3, top - 1.7, 4.6, 3.2, capc); R(g, cx - 2.3, top - 1.7, 1, 3.2, mix(capc, '#ffffff', 0.4));
    for (const [c, lw2] of [[INK, 2.6], [C.d, 1.3]]) { g.strokeStyle = c; g.lineWidth = lw2; g.beginPath(); g.moveTo(x + w - 0.5, top + 7); g.quadraticCurveTo(x + w + 5.5, top + 8, x + w + 0.5, top + 14); g.stroke(); }
    const ly = by - h * 0.64, lh = h * 0.44;
    R(g, x, ly, w, lh, lab); R(g, x, ly, w, 0.5, '#ffffff'); R(g, x, ly + lh - 0.5, w, 0.5, mix(lab, '#000000', 0.35));
    if (o.l1) t5(g, o.l1, x + (w - tw5(o.l1, 0.5)) / 2, ly + 1.4, o.tc || INK, 0.5);
    if (o.l2) t5(g, o.l2, x + (w - tw5(o.l2, 0.5)) / 2, ly + 5.4, o.tc || INK, 0.5);
  }
  // tanica rossa col rilievo a X, la maniglia con il vuoto e il beccuccio giallo
  function tanica(g, x, by, w, h, col) {
    const C = ramp(col), top = by - h;
    R(g, x + w * 0.3 - 0.5, top - 3.6, w * 0.5 + 1, 4.4, INK); R(g, x + w * 0.3, top - 3.1, w * 0.5, 3.6, C.b); R(g, x + w * 0.38, top - 2.1, w * 0.34, 1.6, INK); R(g, x + w * 0.3, top - 3.1, w * 0.5, 0.6, C.ll);
    R(g, x + 0.5, top - 3.6, 4.2, 4.2, INK); R(g, x + 1, top - 3.1, 3.2, 3.2, '#c8ccd4'); R(g, x + 1, top - 5, 3.2, 1.9, '#ffd23f');
    R(g, x - 0.5, top - 0.5, w + 1, h + 1, INK); R(g, x, top, w, h, C.b); R(g, x, top, 2, h, C.l); R(g, x + w - 2.5, top, 2.5, h, C.d); R(g, x, top, w, 0.8, C.ll);
    g.lineWidth = 0.9; g.strokeStyle = C.d; g.beginPath(); g.moveTo(x + 3, top + 3); g.lineTo(x + w - 3, by - 3); g.moveTo(x + w - 3, top + 3); g.lineTo(x + 3, by - 3); g.stroke();
    g.lineWidth = 0.4; g.strokeStyle = C.l; g.beginPath(); g.moveTo(x + 3.6, top + 3); g.lineTo(x + w - 2.4, by - 3); g.moveTo(x + w - 2.4, top + 3); g.lineTo(x + 3.6, by - 3); g.stroke();
    R(g, x + 2, top + 2, w - 4, 0.5, C.d); R(g, x + 2, by - 2.5, w - 4, 0.5, C.d);
  }
  // pistola per il grasso: corpo rosso con la cartuccia, testa e ugello, impugnatura e leva (appoggiata sul ripiano)
  function pistolaGrasso(g, x, by) {
    const RD = ramp('#c42a1a');
    R(g, x - 0.5, by - 12, 4.5, 7.4, INK); R(g, x, by - 11.5, 3.5, 6.4, '#3a3e48'); R(g, x, by - 11.5, 1, 6.4, '#8a90a0');
    R(g, x + 3, by - 12, 16, 8, INK); R(g, x + 3.5, by - 11.5, 15, 7, RD.b); R(g, x + 3.5, by - 11.5, 15, 1.8, RD.l); R(g, x + 3.5, by - 6, 15, 1.5, RD.d); R(g, x + 6, by - 9.4, 9, 2.6, '#f4f1e6'); t5(g, 'GR', x + 7.5, by - 9.1, '#1a1208', 0.45);
    R(g, x + 18.5, by - 11.5, 4.5, 7, INK); R(g, x + 19, by - 11, 3.5, 6, '#aab0bc'); R(g, x + 19, by - 11, 1, 6, '#f4f8ff'); R(g, x + 22.5, by - 9, 5, 2.6, INK); R(g, x + 22.5, by - 8.6, 4.6, 1.7, '#c8ccd4');
    poly(g, [[x + 7, by - 4.2], [x + 13.2, by - 4.2], [x + 12.4, by], [x + 6, by]], INK); poly(g, [[x + 7.4, by - 4], [x + 12.8, by - 4], [x + 12, by - 0.5], [x + 6.8, by - 0.5]], '#3a3e48'); R(g, x + 7.4, by - 4, 1, 3.5, '#6a707e');
    R(g, x + 13, by - 4.2, 1.4, 4, INK); R(g, x + 13.3, by - 3.8, 0.8, 3.3, '#c8ccd4');
  }
  // oliatore a pompa: corpo di latta con la fascia rossa, pompetta col pollice, beccuccio lungo e curvo
  function oliatore(g, x, by) {
    const A = ramp('#c8ccd4');
    poly(g, [[x - 0.5, by + 0.5], [x + 12.5, by + 0.5], [x + 13, by - 5], [x + 10, by - 9.8], [x + 2.5, by - 9.8], [x - 1, by - 5]], INK);
    poly(g, [[x, by], [x + 12, by], [x + 12.5, by - 5], [x + 9.6, by - 9.2], [x + 2.4, by - 9.2], [x - 0.5, by - 5]], A.b);
    R(g, x + 0.5, by - 7, 2, 7, A.ll); R(g, x + 9.5, by - 7, 2.5, 7, A.d); R(g, x - 0.4, by - 3, 13, 2.4, '#c42a1a'); R(g, x - 0.4, by - 3, 13, 0.6, '#ff7a6a');
    R(g, x + 5.7, by - 12.8, 3.6, 3.8, INK); R(g, x + 6.2, by - 12.3, 2.6, 3.4, '#c42a1a'); R(g, x + 4, by - 15, 7.4, 2.6, INK); R(g, x + 4.4, by - 14.6, 6.6, 1.8, '#c42a1a'); R(g, x + 4.4, by - 14.6, 6.6, 0.5, '#ff7a6a');
    for (const [c, lw2] of [[INK, 2.6], ['#b8bec8', 1.4], ['#f0f4fa', 0.5]]) { g.strokeStyle = c; g.lineWidth = lw2; g.beginPath(); g.moveTo(x + 11, by - 6.5 - (lw2 < 1 ? 0.4 : 0)); g.bezierCurveTo(x + 16, by - 8, x + 19, by - 12, x + 23, by - 17.5); g.stroke(); }
    P(g, x + 22.6, by - 18.2, INK, 1.2);
  }
  // lattina di grasso con il coperchio a vite e la fascia
  function lattinaGrasso(g, x, by) {
    R(g, x - 0.5, by - 8.5, 12, 9, INK); R(g, x, by - 8, 11, 8, '#e0b020'); R(g, x, by - 8, 2, 8, '#ffe070'); R(g, x + 8.5, by - 8, 2.5, 8, '#a87a10'); R(g, x, by - 5.2, 11, 2.2, '#c42a1a'); R(g, x, by - 5.2, 11, 0.5, '#ff7a6a');
    R(g, x - 0.8, by - 10, 12.6, 2.4, INK); R(g, x - 0.4, by - 9.7, 11.8, 1.8, '#c8ccd4'); R(g, x - 0.4, by - 9.7, 11.8, 0.5, '#ffffff');
  }
  // straccio rosso appallottolato con le pieghe
  function straccio(g, x, by, w) {
    poly(g, [[x - 0.5, by + 0.4], [x + 1, by - 4.2], [x + 4.5, by - 8], [x + 8.5, by - 6.4], [x + 12, by - 9], [x + 15.5, by - 5.5], [x + w + 0.5, by - 1.5], [x + w + 0.5, by + 0.4]], INK);
    poly(g, [[x, by], [x + 1.5, by - 3.8], [x + 4.8, by - 7.4], [x + 8.5, by - 5.9], [x + 12, by - 8.4], [x + 15.2, by - 5.2], [x + w, by - 1.3], [x + w, by]], '#b82a1c');
    poly(g, [[x + 2, by - 3], [x + 4.8, by - 7], [x + 7, by - 6], [x + 4, by - 2.5]], '#e8503a'); poly(g, [[x + 10, by - 7.5], [x + 12, by - 8.2], [x + 14.5, by - 5.4], [x + 11.5, by - 5.8]], '#e8503a');
    g.strokeStyle = '#7a1410'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x + 5, by - 6); g.lineTo(x + 7, by - 1); g.moveTo(x + 11, by - 7); g.lineTo(x + 12.5, by - 1); g.moveTo(x + 15, by - 4.5); g.lineTo(x + 15.6, by - 0.5); g.stroke();
    R(g, x + 3, by - 2.6, 9, 0.6, '#f4f1e6'); R(g, x + 8, by - 1.6, 9, 0.6, '#f4f1e6');
  }
  // pila di gomme (n pneumatici da 8 unità), vista di lato
  function pila(g, x, y, n, w) {
    for (let i = 0; i < n; i++) { const yy = y - (i + 1) * 8, dx = (i % 3 - 1) * 1.5;
      R(g, x + dx + 3, yy - 0.5, w - 6, 9, INK); ell(g, x + dx + 3.5, yy + 4, 3.5, 4.5, INK); ell(g, x + dx + w - 3.5, yy + 4, 3.5, 4.5, INK);
      R(g, x + dx + 3, yy, w - 6, 8, '#1e2026'); R(g, x + dx + 3, yy, w - 6, 1, '#3a3e48'); R(g, x + dx + 3, yy + 7, w - 6, 1, '#0e0f12');
      ell(g, x + dx + 3.5, yy + 4, 2.6, 3.6, '#2a2d34'); ell(g, x + dx + w - 3.5, yy + 4, 2.6, 3.6, '#2a2d34');
      for (let k = 0; k < w - 12; k += 3) R(g, x + dx + 7 + k, yy + 1.5, 1, 5, '#14161a');
      if (i % 2 === 0) R(g, x + dx + 10, yy + 3, 10, 1, '#d8d8d0'); }
  }
  // fusto dell'olio con gli anelli e l'etichetta
  function fusto(g, x, y, w, h, col) {
    R(g, x - 0.5, y - h - 0.5, w + 1, h + 1, INK); R(g, x, y - h, w, h, col); R(g, x, y - h, 2.5, h, mix(col, '#ffffff', 0.35)); R(g, x + w - 3, y - h, 3, h, mix(col, '#000000', 0.4));
    for (const k of [0.18, 0.5, 0.82]) R(g, x, y - h + h * k, w, 1.2, mix(col, '#000000', 0.35));
    ell(g, x + w / 2, y - h, w / 2, 2.2, mix(col, '#ffffff', 0.2)); ell(g, x + w / 2, y - h, w / 2 - 2, 1.2, mix(col, '#000000', 0.3));
    R(g, x + 4, y - h * 0.68, w - 8, h * 0.2, '#f4f1e6'); t5(g, 'OLIO', x + (w - tw5('OLIO', 0.4)) / 2, y - h * 0.68 + 1.2, INK, 0.4);
  }
  // il cartello dei dati dell'auto (banco prova), già disegnato in una tela: si rifà solo quando cambiano i numeri
  function schedaDisegna(f, w, h, D, A) {
    R(f, 0, 0, w, h, INK); R(f, 1, 1, w - 2, h - 2, '#5a5e6e'); R(f, 1, 1, w - 2, 1, '#9aa0b0'); R(f, 2.5, 2.5, w - 5, h - 5, '#0a1018');
    R(f, 2.5, 2.5, w - 5, 8, '#ffb000'); R(f, 2.5, 2.5, w - 5, 1, '#ffe08a'); R(f, 2.5, 9.5, w - 5, 1, '#b87800');
    t5(f, 'BANCO PROVA', 5, 4.2, '#1a1208', 0.6); P(f, w - 7, 5, '#c42a1a', 2); P(f, w - 7, 5, '#ff6a58', 1);
    if (!D) { t5(f, 'IN ATTESA DELL AUTO', 5, 30, '#9aa2ae', 0.7); return; }
    const dl = (v, dec, unit, buonoSeNeg, y, px) => { if (!A || Math.abs(v) < Math.pow(10, -dec) / 2) return; const ok = buonoSeNeg ? v < 0 : v > 0;
      const s = (v > 0 ? '+' : '-') + Math.abs(v).toFixed(dec).replace('.', ',') + unit; t5(f, s, w - 5 - tw5(s, px), y, ok ? '#5dff8a' : '#ff6a5a', px); };
    t5(f, D.nome, 5, 13.5, '#f4f8ff', 1.1);
    t5(f, D.cv + ' CV', 5, 23, '#ffb000', 1.5, '#5a3a00');
    t5(f, 'A ' + D.rpmCv + ' GIRI', 5, 35, '#c88a1a', 0.7); if (A) dl(A.dcv, Math.abs(A.dcv) < 5 ? 1 : 0, ' CV', false, 33.5, 0.9);
    t5(f, D.nm + ' NM', 5, 42, '#2ee6ff', 1.1, '#0a3a48');
    t5(f, 'A ' + D.rpmNm + ' GIRI', 5, 51.5, '#1aa0b4', 0.7); if (A) dl(A.dnm, Math.abs(A.dnm) < 5 ? 1 : 0, ' NM', false, 50.5, 0.9);
    t5(f, 'LIMITATORE ' + D.lim + ' GIRI', 5, 59, '#c8ccd4', 0.7);
    t5(f, D.turbo, 5, 65.5, '#e0b8ff', 0.7);
    t5(f, D.kg + ' KG  ' + D.kgcv + ' KG/CV', 5, 72, '#c8ccd4', 0.7);
    if (A) { const kgcv0 = (D.kg + 75) / Math.max(10, D.cvRaw), kgcv1 = (D.kg + 75) / Math.max(10, D.cvRaw + A.dcv); dl(kgcv1 - kgcv0, 2, '', true, 71.5, 0.8); }
    t5(f, '400 M  ' + D.et.toFixed(1).replace('.', ',') + ' S', 5, 79, '#ffffff', 0.9, '#303844'); if (A) dl(A.det, 2, ' S', true, 78.5, 0.9);
    // curve di CV e Nm sui giri
    const n = D.c.length, cx0 = 4.5, cw = w - 9, cy0 = h - 5.5, ch = 17;
    for (let k = 0; k <= 4; k++) R(f, cx0, cy0 - k * ch / 4, cw, 0.5, '#16283a');
    for (let k = 0; k <= 6; k++) R(f, cx0 + k * cw / 6, cy0 - ch, 0.5, ch, '#101e2c');
    const linea = (arr, col, k) => { f.strokeStyle = col; f.lineWidth = 0.9; f.beginPath(); for (let i = 0; i < n; i++) { const x = cx0 + i / (n - 1) * cw, y = cy0 - arr[i] * ch * k; if (i) f.lineTo(x, y); else f.moveTo(x, y); } f.stroke(); };
    linea(D.n, '#2ee6ff', 0.88); linea(D.c, '#ffb000', 1);
    t5(f, 'CV', w - 24, 86.5, '#ffb000', 0.5); t5(f, 'NM', w - 14, 86.5, '#2ee6ff', 0.5);
    for (let y = 12; y < h - 3; y += 2) R(f, 2.5, y, w - 5, 0.5, 'rgba(0,0,0,.16)');                // le righe dello schermo
  }

  HD.shop = {
    ss: SS, focus: 300, amb: 'shop', grade: '255,176,0', gradeA: 0.05,
    static(g, r, S) {
      // muro di mattoni scuri, sporco in basso, fascia gialla e nera
      R(g, 0, 0, W, 240, '#262930'); for (let y = 0, row = 0; y < 240; y += 16, row++) for (let x = -(row % 2) * 16; x < W; x += 32) { const c = mix('#30333a', r() < 0.5 ? '#000000' : '#ffffff', r() * 0.06); R(g, x + 0.5, y + 0.5, 31, 15, c); R(g, x + 0.5, y + 0.5, 31, 0.5, mix(c, '#ffffff', 0.12)); }
      smooth(g, 0, 0, W, 240, [[0, 'rgba(6,6,10,.5)'], [0.5, 'rgba(6,6,10,.05)'], [1, 'rgba(6,6,10,.25)']]);
      smooth(g, 0, 190, W, 50, [[0, 'rgba(6,6,10,0)'], [1, 'rgba(6,6,10,.4)']]);
      R(g, 0, 118, W, 7, '#ffb000'); for (let x = 0; x < W; x += 14) { g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(x, 118); g.lineTo(x + 7, 118); g.lineTo(x + 2, 125); g.lineTo(x - 5, 125); g.fill(); }
      // ---- l'insegna: pannello scuro con la cornice di metallo e le lampadine (si accendono in dyn), le scritte al neon sono in cache
      { const b = SH.ins, h2 = (v) => Math.round(v * 2) / 2;
        R(g, b.x - 1, b.y - 1, b.w + 2, b.h + 2, INK); R(g, b.x, b.y, b.w, b.h, '#4a4e5a'); R(g, b.x, b.y, b.w, 1, '#8a90a0'); R(g, b.x, b.y + b.h - 1, b.w, 1, '#2a2d36');
        smooth(g, b.x + 3, b.y + 3, b.w - 6, b.h - 6, [[0, '#1c1630'], [0.5, '#0b0912'], [1, '#150f2a']]); R(g, b.x + 3, b.y + 3, b.w - 6, 0.5, '#3a3050');
        poly(g, [[b.x + 40, b.y + 3], [b.x + 62, b.y + 3], [b.x + 44, b.y + b.h - 3], [b.x + 22, b.y + b.h - 3]], 'rgba(255,255,255,.035)'); poly(g, [[b.x + 68, b.y + 3], [b.x + 74, b.y + 3], [b.x + 56, b.y + b.h - 3], [b.x + 50, b.y + b.h - 3]], 'rgba(255,255,255,.03)');
        for (const [vx, vy] of [[b.x + 4.5, b.y + 4.5], [b.x + b.w - 5.5, b.y + 4.5], [b.x + 4.5, b.y + b.h - 5.5], [b.x + b.w - 5.5, b.y + b.h - 5.5]]) { P(g, vx, vy, '#9aa0b0', 1); P(g, vx + 0.5, vy + 0.5, INK, 0.5); }
        const bp = [new Path2D(), new Path2D(), new Path2D()]; let bi = 0; const bul = (x, y) => bp[bi++ % 3].rect(h2(x), h2(y), 1, 1);
        for (let x = b.x + 5; x <= b.x + b.w - 5; x += 7) { bul(x, b.y + 1); bul(x, b.y + b.h - 2); }
        for (let y = b.y + 8; y < b.y + b.h - 6; y += 7) { bul(b.x + 1, y); bul(b.x + b.w - 2, y); }
        S.bul = bp;
        // cornice di neon: tubo azzurro con gli angoli smussati rosa, e le doppie freccette ai lati (si animano in dyn)
        const fx0 = 7, fy0 = 4.5, fx1 = b.w - 7, fy1 = b.h - 4, c = 5;
        S.nFrame = mini(b.w, b.h, (f) => { neonTubo(f, '46,230,255', (q) => { q.moveTo(fx0 + c + 3, fy0); q.lineTo(fx1 - c - 3, fy0); q.moveTo(fx1, fy0 + c + 3); q.lineTo(fx1, fy1 - c - 3); q.moveTo(fx1 - c - 3, fy1); q.lineTo(fx0 + c + 3, fy1); q.moveTo(fx0, fy1 - c - 3); q.lineTo(fx0, fy0 + c + 3); });
          neonTubo(f, '255,60,170', (q) => { q.moveTo(fx0 + c + 3, fy0); q.lineTo(fx0, fy0 + c + 3); q.moveTo(fx1 - c - 3, fy0); q.lineTo(fx1, fy0 + c + 3); q.moveTo(fx1, fy1 - c - 3); q.lineTo(fx1 - c - 3, fy1); q.moveTo(fx0 + c + 3, fy1); q.lineTo(fx0, fy1 - c - 3); }); });
        S.nChev = [['46,230,255', 0], ['255,60,170', 1]].map(([rgb]) => mini(16, 26, (f) => neonTubo(f, rgb, (q) => { q.moveTo(5, 5); q.lineTo(11, 13); q.lineTo(5, 21); }, 1.4)));
        const px = 2.8, full = tw5('LUCA GARAGE', px);
        S.nLuca = neonTela('LUCA', px, '255,176,0'); S.nGarage = neonTela('GARAGE', px, '255,110,40'); S.nBoost = neonTela('BOOST', 1.3, '255,60,170');
        S.nUnder = { m: 4, w: full + 8, h: 9, c: mini(full + 8, 9, (f) => { neonTubo(f, '255,60,170', (q) => { q.moveTo(4 + 8, 4.5); q.lineTo(4 + full - 8, 4.5); }, 1.1); for (const dx of [4 + 3, 4 + full - 3]) { poly(f, [[dx, 2.4], [dx + 2, 4.5], [dx, 6.6], [dx - 2, 4.5]], '#ff8ad0'); } }) };
        const sub = 'TUNING · PERFORMANCE · 1998', sw = tw5(sub, 0.8), sx = (full - sw) / 2;
        S.nSub = { m: 4, w: full + 8, h: 14 }; S.nSub.c = mini(full + 8, 14, (f) => { f.save(); f.translate(sx, 0); neonTxt(f, sub, 4, 0.8, '46,230,255'); f.restore();
          neonTubo(f, '46,230,255', (q) => { q.moveTo(4 + 4, 4 + 2.8); q.lineTo(4 + sx - 5, 4 + 2.8); q.moveTo(4 + sx + sw + 5, 4 + 2.8); q.lineTo(4 + full - 4, 4 + 2.8); }, 0.9); }); }
      // striscione degli sponsor (nomi inventati) con il bordo a scacchi
      { const x = 222, y = 50, w = 168, h = 13, s = 'TURBO · SCARICHI · CENTRALINE';
        R(g, x - 0.5, y - 0.5, w + 1, h + 1, INK); R(g, x, y, w, h, '#b8201a'); R(g, x, y, w, 1, '#e8503a'); R(g, x, y + h - 1.5, w, 1.5, '#7a1410');
        for (let k = 0; k < w; k += 2) R(g, x + k, y + h, 2, 2, (k / 2) % 2 ? '#f4f1e6' : INK);
        t5(g, s, x + (w - tw5(s, 0.8)) / 2, y + 3.6, '#fff6e0', 0.8, 'rgba(0,0,0,.45)');
        for (const gx of [x + 2, x + w - 3]) { P(g, gx, y + 1.5, '#d8dce4', 1); P(g, gx, y + 1.5, INK, 0.5); } }
      // poster di una macchina al tramonto
      { const x = 398, y = 48, w = 28, h = 24;
        R(g, x - 1, y - 1, w + 2, h + 2, INK); smooth(g, x, y, w, h, [[0, '#2a1a5a'], [0.55, '#b8306a'], [1, '#ff9a3a']]); ell(g, x + 20, y + 14, 6, 6, '#ffd070');
        R(g, x, y + 17, w, 8, '#14101e'); R(g, x + 3, y + 14, 18, 4, '#0a0810'); R(g, x + 7, y + 11.5, 9, 3, '#0a0810'); ell(g, x + 7, y + 19, 2.4, 2.4, '#0a0810'); ell(g, x + 18, y + 19, 2.4, 2.4, '#0a0810');
        t5(g, 'DRIFT', x + 3, y + 2, '#fff2c8', 0.55); }
      // pannello forato con gli attrezzi, a destra
      { const x = 462, y = 66, w = 69, h = 50;
        R(g, x - 1, y - 1, w + 2, h + 2, INK); R(g, x, y, w, h, '#3a5a58'); for (let yy = y + 4; yy < y + h - 2; yy += 5) for (let xx = x + 4; xx < x + w - 2; xx += 5) P(g, xx, yy, '#1e302e', 1);
        const tools = [[4, 4, 3, 30, '#c8ccd4'], [10, 6, 3, 26, '#c42a1a'], [17, 5, 7, 15, '#c42a1a'], [28, 5, 2.5, 30, '#8a6a42'], [24.5, 4, 10, 5, '#8a8f9e'], [38, 6, 2, 20, '#ffb000'], [42, 6, 2, 20, '#2a6ad8'], [46, 6, 2, 20, '#2a9a4a'], [52, 5, 12, 4, '#c8ccd4'], [52, 12, 12, 4, '#c42a1a'], [52, 19, 12, 4, '#c8ccd4'], [18, 26, 14, 8, '#c8ccd4'], [38, 32, 24, 3, '#8a8f9e']];
        for (const [tx, ty, tw, th, c] of tools) { R(g, x + tx + 1, y + ty + 1, tw, th, 'rgba(0,0,0,.4)'); R(g, x + tx, y + ty, tw, th, c); R(g, x + tx, y + ty, 1, th, mix(c, '#ffffff', 0.5)); }
        R(g, x - 1, y + h - 8, w + 2, 2.5, '#5a5e6a'); R(g, x - 1, y + h - 8, w + 2, 0.5, '#9aa0b0'); }
      // scaffale a sinistra: bombolette (sbloccante, spray per i freni, catena...), latte e flaconi d'olio, tanica, pistola del grasso, oliatore (nomi inventati)
      { const sx = 58, sw = 78, ys = [156, 190, 224];
        for (const px2 of [sx, sx + sw - 3]) { R(g, px2 - 0.5, 150, 4, 150, INK); R(g, px2, 150, 3, 150, '#4a5a7a'); R(g, px2, 150, 1, 150, '#8a9aba'); }
        const lat = [{ body: '#2a5ac8', band: '#f2c81a', cap: '#c42a1a', straw: '#d8281a', l1: 'VD', l2: '44', tc: '#1a2a6a', h: 24 },
          { body: '#2a2c34', band: '#ff7a1a', cap: '#ffb000', straw: '#ffb000', l1: 'SVI', l2: 'TA', tc: INK, h: 22 },
          { body: '#e8e4da', band: '#2a9a4a', cap: '#2a9a4a', l1: 'GRA', l2: 'SSO', tc: '#f4f8ff', h: 23 },
          { body: '#c42a1a', band: '#f4f1e6', cap: '#2a2d34', straw: '#2a2d34', l1: 'FRE', l2: 'NI', tc: '#8a1a10', h: 24 },
          { body: '#aab0bc', band: '#2a64d0', cap: '#2a64d0', l1: 'CAT', l2: 'ENA', tc: '#f4f8ff', h: 22 }];
        lat.forEach((o, q) => bomboletta(g, sx + 4 + q * 11.4, ys[0], o));
        lattaOlio(g, sx + 4, ys[1], 18, 21, '#e8a010'); flacone(g, sx + 27, ys[1], 11, 22, '#3a3e48', '#ffd23f', { l1: '5W', l2: '30', lab: '#ffd23f', tc: INK }); flacone(g, sx + 48, ys[1], 14, 18, '#2a9a4a', '#f4f1e6', { l1: 'ANTI', l2: 'GELO', tc: '#1a4a2a' });
        tanica(g, sx + 4, ys[2], 14, 19, '#c42a1a'); pistolaGrasso(g, sx + 21, ys[2]); oliatore(g, sx + 52, ys[2]);
        for (const by of ys) { R(g, sx, by, sw, 3, '#4a5a7a'); R(g, sx, by, sw, 1, '#8a9aba'); R(g, sx, by + 2, sw, 1, '#2a3550'); } }
      // orologio da parete sopra la testa di Luca
      ell(g, 182, 139, 8.5, 8.5, INK); ell(g, 182, 139, 7.5, 7.5, '#c42a1a'); ell(g, 182, 139, 6, 6, '#f4f1e6'); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; R(g, 182 + Math.sin(a) * 5 - 0.25, 139 - Math.cos(a) * 5 - 0.25, 0.5, 0.5, INK); }
      // pila di gomme sotto lo scaffale
      pila(g, 64, 298, 4, 40);
      // pavimento di resina lucido, righe gialle del ponte, macchie d'olio, caditoia
      R(g, 0, 240, W, 120, '#3a3e48'); smooth(g, 0, 240, W, 120, [[0, '#2e323a'], [1, '#444854']]); for (let k = 0; k < 40; k++) R(g, r() * W, 244 + r() * 110, 20 + r() * 40, 0.5, 'rgba(255,255,255,.06)');
      R(g, 0, 240, W, 1.5, '#5a5e6e');
      g.strokeStyle = 'rgba(214,170,30,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(182, 256); g.lineTo(474, 256); g.lineTo(486, 338); g.lineTo(170, 338); g.closePath(); g.stroke();
      ell(g, 372, 324, 22, 3.5, 'rgba(8,6,12,.5)'); ell(g, 372, 324, 14, 2, 'rgba(120,70,220,.2)'); ell(g, 380, 324.5, 8, 1.2, 'rgba(40,200,200,.14)'); ell(g, 262, 332, 9, 2, 'rgba(8,6,12,.45)');
      R(g, 296, 326, 32, 7, INK); R(g, 297, 327, 30, 5, '#23262d'); for (let k = 0; k < 10; k++) R(g, 298 + k * 3, 327, 1, 5, '#5a5e6a');
      // i due montanti rosso del ponte e il loro riflesso sul pavimento
      for (const x of [198, 448]) { R(g, x - 0.5, 118, 13, 162, INK); R(g, x, 118, 12, 162, '#c42a1a'); R(g, x, 118, 3, 162, '#ff5a4a'); R(g, x + 9, 118, 3, 162, '#8a1a10'); R(g, x - 4, 276, 20, 6, '#3a3e48'); R(g, x, 283, 12, 44, 'rgba(255,70,50,.10)'); }
      // gru con il motore appeso: l'albero è fuori campo a destra, si vedono il braccio, il pistone e il basamento
      { g.fillStyle = INK; g.beginPath(); g.moveTo(542, 129); g.lineTo(495, 142); g.lineTo(495, 150); g.lineTo(542, 140); g.fill();
        g.fillStyle = '#2a5ac8'; g.beginPath(); g.moveTo(542, 131); g.lineTo(496, 143.5); g.lineTo(496, 148.5); g.lineTo(542, 138.5); g.fill();
        g.fillStyle = '#6a8ae8'; g.beginPath(); g.moveTo(542, 131); g.lineTo(496, 143.5); g.lineTo(496, 145); g.lineTo(542, 132.5); g.fill();
        g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(540, 300); g.lineTo(507, 148); g.stroke(); g.strokeStyle = '#9aa0b0'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(540, 300); g.lineTo(507, 148); g.stroke();
        g.strokeStyle = '#d8dce4'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(539, 296); g.lineTo(506.4, 148); g.stroke();
        R(g, 483, 315.5, 60, 5.5, INK); R(g, 484, 316.5, 59, 3.5, '#2a5ac8'); R(g, 484, 316.5, 59, 1, '#6a8ae8');
        for (const cx of [488, 524]) { ell(g, cx, 322, 2.4, 2.4, INK); ell(g, cx, 322, 1.3, 1.3, '#9a9eaa'); } }
      // sotto il ponte: un solo motore rosso sul cavalletto e il cassettone degli attrezzi
      cavalletto(g, 248, 284); motoreV8(g, 248, 284);
      cassettone(g, 352, 306, 50);
      // il motore appeso alla gru (in cache: in dyn dondola appena)
      S.mot = mini(70, 56, (f) => { f.strokeStyle = '#aab0be'; f.lineWidth = 1; f.setLineDash([1.6, 1]); f.beginPath(); f.moveTo(35, 2); f.lineTo(17, 15); f.moveTo(35, 2); f.lineTo(53, 15); f.stroke(); f.setLineDash([]);
        R(f, 33, 0, 4, 3.5, '#3a3e48'); R(f, 33, 0, 4, 1, '#8a90a0'); motoreV(f, 4, 56, '#8a3ad8', '#d8b030'); });
      S.carK = 2.3; S.car = carPic(2.3);
      frontCache(S, (f, rr) => {
        // banco da lavoro: piano di legno con le assi e le macchie, fronte d'acciaio coi cassetti, serratura e maniglie, scritta stampata
        R(f, 0, 299, 238, 5, '#8a6a42'); R(f, 0, 299, 238, 1, '#c8a070'); R(f, 0, 304, 238, 2, '#4a3624');
        for (const gx of [34, 71, 118, 150, 197]) R(f, gx, 299, 0.5, 5, '#5a3a1a');
        for (let k = 0; k < 14; k++) R(f, 4 + k * 17 + (k % 3) * 3, 300.5 + (k % 2) * 1.5, 7 + (k % 4) * 3, 0.5, 'rgba(60,36,16,.35)');
        ell(f, 124, 302, 9, 1, 'rgba(20,14,8,.45)'); ell(f, 40, 301.6, 5, 0.8, 'rgba(20,14,8,.4)');
        R(f, 0, 306, 238, 54, '#2a2d34'); R(f, 0, 306, 238, 1, '#4a4e5a');
        for (let k = 0; k < 3; k++) { const dx = 60 + k * 66, dw = Math.min(62, 232 - dx);
          R(f, dx - 0.5, 311.5, dw + 1, 19, INK); R(f, dx, 312, dw, 18, '#454a56'); R(f, dx, 312, dw, 1.2, '#7a808e'); R(f, dx, 312, 1, 18, '#5a606c'); R(f, dx, 328.8, dw, 1.2, '#1a1c22'); R(f, dx + dw - 1, 312, 1, 18, '#2a2d34');
          const hx = dx + dw / 2 - 10; R(f, hx, 317.5, 1.2, 4, '#5a606e'); R(f, hx + 18.8, 317.5, 1.2, 4, '#5a606e'); R(f, hx, 318, 20, 2.2, '#c8ccd4'); R(f, hx, 318, 20, 0.6, '#ffffff'); R(f, hx, 319.7, 20, 0.5, '#7a808e');
          ell(f, dx + dw - 6, 324, 1.7, 1.7, '#9aa0ae'); ell(f, dx + dw - 6.3, 323.7, 0.8, 0.8, '#e8ecf2'); R(f, dx + dw - 6.2, 323, 0.5, 2, INK);
          R(f, dx + 4, 314, 12, 4, '#c8ccd4'); R(f, dx + 4.8, 314.8, 10.4, 2.4, '#f4f1e6'); R(f, dx + 5.6, 315.6, 5, 0.5, '#8a8472'); R(f, dx + 5.6, 316.6, 7, 0.5, '#8a8472'); }
        R(f, 0, 352, 238, 8, '#1a1c22'); for (let x = 0; x < 238; x += 10) { f.fillStyle = '#e0a010'; f.beginPath(); f.moveTo(x, 352); f.lineTo(x + 4, 352); f.lineTo(x - 1, 360); f.lineTo(x - 5, 360); f.fill(); }
        // sopra il banco: turbo, filtro a cono, valvola di sfiato e centralina
        turbo2(f, 101, 283, 0.78); filtroCono(f, 160, 299); bov(f, 192, 299); centralina(f, 206, 299, 27);
        // a destra, in primo piano: un fusto dell'olio e una pila di gomme
        fusto(f, 448, 348, 26, 36, '#2a5ac8'); pila(f, 480, 356, 4, 48);
      });
    },
    dyn(g, t, S) {
      if (S.car) { const y = 152 - S.car.height / SS + Math.sin(t * 0.6) * 0.5, x = 330 - S.car.width / SS / 2; g.drawImage(S.car, x, y, S.car.width / SS, S.car.height / SS); R(g, 210, 153, 240, 4, '#8a8f9e'); R(g, 210, 153, 240, 1, '#d8dce4'); shopFiamme(g, t, S, x, y); }
      // luce: calda sul ponte, viola e azzurra sul pavimento sotto il telaio (neon da tuning)
      glow(g, 330, 162, 160, '255,190,110', 0.12, 0.4); glow(g, 330, 292, 170, '150,70,255', 0.13, 0.22); glow(g, 262, 304, 70, '46,230,255', 0.08, 0.25);
      // il motore appeso alla gru dondola appena
      if (S.mot) { g.save(); g.translate(497, 146); g.rotate(Math.sin(t * 0.7) * 0.022 + Math.sin(t * 1.9) * 0.005); g.drawImage(S.mot, -35, 0, 70, 56); g.restore(); }
      // il cartello dei dati dell'auto: i numeri veri (pezzi montati compresi), le curve e, sopra un pezzo, la differenza
      { const sc = SH.sch, D = dynoDati(), A = window.NightOfficina && NightOfficina.anteprima, ak = A ? A.dcv + '|' + A.dnm + '|' + A.det : '';
        if (!S.scr || S.scrD !== D || S.scrK !== ak) { S.scrD = D; S.scrK = ak; S.scr = mini(sc.w, sc.h, (f) => schedaDisegna(f, sc.w, sc.h, D, A)); }
        // v0.258: con la finestra stretta (pannello largo) la scena si taglia a sinistra e il cartello spariva: segue il bordo
        // della parte visibile e, se serve, si rimpicciolisce (fino a 0,6) per non finire sopra l'auto (che parte da x 210)
        const V = window.NightInterni && NightInterni.vista ? NightInterni.vista() : null;
        const bx = V ? Math.max(sc.x, V.x0 + 3) : sc.x, by = V ? Math.max(sc.y, V.y0 + 3) : sc.y, k = Math.max(0.6, Math.min(1, (206 - bx) / sc.w)), bw = sc.w * k, bh = sc.h * k;
        g.drawImage(S.scr, bx, by, bw, bh); glow(g, bx + bw / 2, by + bh / 2, 96 * k, '70,170,255', 0.07, 0.9);
        if (D) R(g, bx + (4.5 + ((t * 0.12) % 1) * (sc.w - 9)) * k, by + (sc.h - 22.5) * k, 0.5, 17 * k, 'rgba(255,255,255,.25)');
        const hb = this.hot && this.hot[1]; if (hb && hb.label === 'Banco prova') Object.assign(hb, { x: bx, y: by, w: bw, h: bh }); }   // il cursore che scorre i giri
      // l'insegna: lampadine che corrono, cornice di neon che pulsa, freccette che inseguono, LUCA sempre acceso, GARAGE che ogni tanto sfarfalla
      { const b = SH.ins, px = 2.8, fl = Math.sin(t * 11) * Math.sin(t * 4.3) > 0.8 ? 0.2 : 1, ph = Math.floor(t * 7) % 3, ch = Math.floor(t * 4) % 4;
        const wA = 5 * 6 * px, full = tw5('LUCA GARAGE', px), x0 = b.x + (b.w - full) / 2, y0 = b.y + 7.5, A = S.nLuca, B = S.nGarage, cy = b.y + b.h / 2 - 2;
        for (let c = 0; c < 3; c++) { g.fillStyle = (c + ph) % 3 !== 0 ? '#ffe9a0' : '#5a4a2a'; g.fill(S.bul[c]); }
        glow(g, b.x + b.w / 2, b.y + b.h / 2, 150, '90,60,200', 0.1, 0.5);
        g.save(); g.globalAlpha = 0.82 + 0.18 * Math.sin(t * 2.2); g.drawImage(S.nFrame, b.x, b.y, b.w, b.h); g.restore();
        for (let k = 0; k < 2; k++) { const a = ch === k || ch === k + 1 ? 1 : 0.28; g.save(); g.globalAlpha = a; g.drawImage(S.nChev[k], b.x + 12 + k * 7 - 4, cy - 13, 16, 26);
          g.translate(b.x + b.w - 12 - k * 7, 0); g.scale(-1, 1); g.drawImage(S.nChev[1 - k], -4, cy - 13, 16, 26); g.restore(); }
        glow(g, x0 + tw5('LUCA', px) / 2, y0 + px * 3.5, 62, '255,176,0', 0.28, 0.55); glow(g, x0 + wA + tw5('GARAGE', px) / 2, y0 + px * 3.5, 84, '255,110,40', 0.3 * fl, 0.55);
        g.drawImage(A.c, x0 - A.m, y0 - A.m, A.w, A.h); g.save(); g.globalAlpha = fl; g.drawImage(B.c, x0 + wA - B.m, y0 - B.m, B.w, B.h); g.restore();
        g.drawImage(S.nUnder.c, x0 - 4, y0 + 7 * px + 1.8 - 4.5, S.nUnder.w, S.nUnder.h);
        g.drawImage(S.nSub.c, x0 - 4, y0 + 7 * px + 3.6 - 4, S.nSub.w, S.nSub.h);
        // BOOST al neon sulla parete destra, sopra gli attrezzi
        const N = S.nBoost, fb = Math.sin(t * 5.1 + 1) > 0.93 ? 0.3 : 1; glow(g, 484, 52, 34, '255,60,170', 0.22 * fb, 0.6); g.save(); g.globalAlpha = fb; g.drawImage(N.c, 466 - N.m, 48 - N.m, N.w, N.h); g.restore(); }
      { const mm = (t / 60) * Math.PI * 2 * 12 + 1.2, hh = mm / 12; g.strokeStyle = INK; g.lineWidth = 0.7; g.beginPath(); g.moveTo(182, 139); g.lineTo(182 + Math.sin(mm) * 5, 139 - Math.cos(mm) * 5); g.moveTo(182, 139); g.lineTo(182 + Math.sin(hh) * 3.2, 139 - Math.cos(hh) * 3.2); g.stroke(); }
      pg(g, 156, 330, 1.9, LOOK.luca, t, { seed: 5.5, pose: Math.floor(t / 7) % 3 === 1 ? 'pockets' : 'idle' });
      g.drawImage(S.front, 0, 0, W, H);
      for (const lx of [110, 330, 540]) tube(g, lx - 50, 2, 100);
      glow(g, 104, 282, 60, '255,210,150', 0.2);
    },
    hot: [{ x: 210, y: 60, w: 236, h: 100, label: 'La tua auto', go: 'top' }, { x: SH.sch.x, y: SH.sch.y, w: SH.sch.w, h: SH.sch.h, label: 'Banco prova', go: 'top' }, { x: 440, y: 150, w: 90, h: 70, label: 'Swap motore', go: 'top' }, { x: 58, y: 296, w: 180, h: 64, label: 'Pezzi', go: 'top' }],
  };

  // ---------------------------------------------------------------- RUSSIAN KUSTOM: cabina di verniciatura, cerchi, vinile, l'artista con l'aerografo
  HD.style = {
    ss: SS, focus: 420, amb: 'style', grade: '255,46,136', gradeA: 0.07,
    static(g, r, S) {
      R(g, 0, 0, W, 240, '#140c1e'); for (let x = 0; x < W; x += 20) { R(g, x, 0, 19.5, 240, mix('#1a1028', '#000000', r() * 0.2)); R(g, x + 19.5, 0, 0.5, 240, '#0a0610'); }   // pannelli fonoassorbenti
      for (let y = 6; y < 240; y += 10) for (let x = 4; x < W; x += 10) P(g, x, y, '#22183a', 1);
      // campionario dei colori con i nomi
      t5(g, 'COLORI', 18, 20, '#e8d8f8', 0.8);
      const sw = [['ROSA', '#ff2e88'], ['CIANO', '#2ee6ff'], ['LIME', '#b8ff3a'], ['ORO', '#ffd23f'], ['ARANCIO', '#ff7a3a'], ['VIOLA', '#7a2ad8'], ['PERLA', '#f4f1e6'], ['NERO', '#1a1a1a']];
      for (let k = 0; k < 24; k++) { const [nm, c] = sw[k % 8], x = 18 + (k % 6) * 22, y = 30 + Math.floor(k / 6) * 24; R(g, x - 0.5, y - 0.5, 19, 19, INK); R(g, x, y, 18, 14, c); R(g, x, y, 18, 1, mix(c, '#ffffff', 0.5)); R(g, x, y + 14, 18, 4, '#e8e4dc'); t5(g, nm.slice(0, 5), x + 0.5, y + 14.6, '#3a2a4a', 0.3); }
      // muro dei cerchi: razze e canale
      for (let k = 0; k < 6; k++) { const cx = 494 + (k % 3) * 46, cy = 46 + Math.floor(k / 3) * 50, c = ['#c8ccd4', '#ffd23f', '#2a2a30', '#ff2e88', '#c8ccd4', '#2ee6ff'][k];
        ell(g, cx, cy, 21, 21, INK); ell(g, cx, cy, 19.5, 19.5, '#141418'); ell(g, cx, cy, 15, 15, c); ell(g, cx, cy, 13, 13, mix(c, '#000000', 0.35));
        for (let q = 0; q < (k % 2 ? 10 : 5); q++) { const a = q * Math.PI * 2 / (k % 2 ? 10 : 5); g.strokeStyle = c; g.lineWidth = k % 2 ? 1.2 : 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13); g.stroke(); }
        ell(g, cx, cy, 3.5, 3.5, '#3a3a42'); ell(g, cx - 5, cy - 8, 4, 1.5, 'rgba(255,255,255,.45)'); }
      // rotoli di vinile
      for (let k = 0; k < 5; k++) { const c = ['#ff2e88', '#2ee6ff', '#1a1a1a', '#b8ff3a', '#f4f1e6'][k], x = 170 + k * 14; R(g, x - 0.5, 109.5, 11, 101, INK); R(g, x, 110, 10, 100, c); R(g, x + 1, 110, 2, 100, mix(c, '#ffffff', 0.4)); R(g, x + 7, 110, 3, 100, mix(c, '#000000', 0.35)); ell(g, x + 5, 110, 5, 2, mix(c, '#ffffff', 0.2)); ell(g, x + 5, 110, 1.5, 1, INK); }
      // cabina: telaio, filtri, pavimento a grata
      R(g, 238, 18, 234, 8, '#3a3e48'); R(g, 238, 18, 8, 222, '#3a3e48'); R(g, 464, 18, 8, 222, '#3a3e48'); R(g, 238, 18, 234, 1, '#6a6e7a');
      for (let x = 250; x < 460; x += 24) { R(g, x, 26, 20, 10, '#2a2d34'); for (let q = 0; q < 4; q++) R(g, x + 2 + q * 5, 27, 0.5, 8, '#4a4e5a'); }
      R(g, 0, 240, W, 120, '#1a1424'); for (let x = 246; x < 466; x += 6) R(g, x, 240, 0.5, 30, '#2a2236');
      for (let k = 0; k < 18; k++) { const x = r() * W, y = 250 + r() * 100, c = ['#ff2e88', '#2ee6ff', '#b8ff3a', '#ffd23f'][k % 4]; ell(g, x, y, 3 + r() * 6, 1 + r() * 1.5, mix(c, '#1a1424', 0.55)); for (let q = 0; q < 4; q++) ell(g, x + (r() - 0.5) * 16, y + (r() - 0.5) * 4, 0.6, 0.4, mix(c, '#1a1424', 0.4)); }   // vecchie macchie di vernice, spente dal tempo
      S.carK = 1.9; S.car = carPic(1.9);
      frontCache(S, (f, rr) => {
        R(f, 0, 318, W, 8, '#2a2236'); R(f, 0, 318, W, 1, '#4a3a5a'); R(f, 0, 326, W, 34, '#130e1c');
        for (let k = 0; k < 14; k++) { const x = 20 + k * 44, c = ['#ff2e88', '#2ee6ff', '#ffd23f', '#b8ff3a', '#f4f1e6', '#7a2ad8'][k % 6]; if (x > 230 && x < 470) continue;
          R(f, x - 0.5, 295.5, 13, 23, INK); R(f, x, 296, 12, 22, '#c8ccd4'); R(f, x, 300, 12, 12, c); R(f, x + 1, 296, 2, 22, '#ffffff'); R(f, x + 3, 291, 6, 5, c); R(f, x + 5, 289, 2, 2, '#1a1a1a'); t5(f, 'K', x + 4.5, 303, '#ffffff', 0.5); }
      });
    },
    dyn(g, t, S) {
      const hue = (Math.sin(t * 0.35) + 1) / 2, rgb = hue > 0.5 ? '255,46,136' : '46,230,255';
      for (const y of [42, 58]) { R(g, 258, y, 194, 3, `rgb(${rgb})`); R(g, 258, y, 194, 1, '#ffffff'); glow(g, 355, y, 160, rgb, 0.28, 0.35); }
      if (S.car) g.drawImage(S.car, 355 - S.car.width / SS / 2, 246 - S.car.height / SS, S.car.width / SS, S.car.height / SS);
      cone(g, 355, 62, 190, 260, 180, rgb, 0.08);
      const n = Math.min(13, Math.floor(t * 4)), fl = Math.sin(t * 9) * Math.sin(t * 2.7) > 0.85 ? 0.25 : 1;
      if (n > 0) neon5(g, 'RUSSIAN'.slice(0, Math.min(7, n)), 22, 140, '255,46,136', 2.2, fl); if (n > 7) neon5(g, 'KUSTOM'.slice(0, n - 7), 26, 168, '46,230,255', 2.2, 1);
      pg(g, 524, 330, 1.9, LOOK.neon, t, { left: true, seed: 6.6 });
      // l'aerografo: la nuvola di vernice verso l'auto
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 18; k++) { const d = ((t * 60 + k * 9) % 46); ell(g, 500 - d, 262 + Math.sin(k * 1.7 + t * 5) * d * 0.25, 1 + d * 0.04, 1 + d * 0.04, `rgba(${rgb},${0.5 * (1 - d / 46)})`); } g.restore();
      g.drawImage(S.front, 0, 0, W, H);
      const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 4)), 8);
      for (const sx of [196, 590]) { R(g, sx - 0.5, 249.5, 29, 41, INK); R(g, sx, 250, 28, 40, '#16141c'); ell(g, sx + 14, 276, 9 + beat * 1.5, 9 + beat * 1.5, '#2a2d34'); ell(g, sx + 14, 276, 3, 3, '#5a5e6e'); ell(g, sx + 14, 259, 4, 4, '#2a2d34'); }
      glow(g, 70, 150, 120, '255,46,136', 0.12 + beat * 0.05);
    },
    hot: [{ x: 240, y: 30, w: 230, h: 210, label: 'Cabina', go: 'top' }, { x: 470, y: 20, w: 160, h: 110, label: 'Cerchi', go: 'top' }, { x: 10, y: 20, w: 140, h: 100, label: 'Colori', go: 'top' }],
  };

  // ---------------------------------------------------------------- AUTOSALONE NOTTE: vetrata, pedana girevole, faretti, Rocco Lostallone
  HD.dealer = {
    ss: SS, focus: 300, amb: 'dealer', grade: '182,156,255', gradeA: 0.05,
    static(g, r, S) {
      R(g, 0, 0, W, 250, '#1a1826');
      NI.kit.outside(g, 0, 18, W, 200, r, { sky0: '#070818', sky1: '#241a3a' });
      for (let x = 0; x <= W; x += 80) { R(g, x - 2.5, 14, 5, 210, '#0a0a10'); R(g, x - 1, 14, 1.5, 210, '#5a5a70'); }
      R(g, 0, 10, W, 6, '#3a3a4e'); R(g, 0, 10, W, 1, '#6a6a80'); R(g, 0, 218, W, 6, '#2a2838'); R(g, 0, 224, W, 26, '#1c1a2a'); R(g, 0, 224, W, 0.5, '#4a4660');
      R(g, 0, 0, W, 10, '#0e0d16'); R(g, 60, 7, 520, 2, '#3a3a4e');
      for (const lx of [180, 330, 480]) { R(g, lx - 6, 9, 12, 8, '#2a2a36'); R(g, lx - 4, 17, 8, 5, '#5a5a6e'); R(g, lx - 4, 21.5, 8, 0.5, '#fff8e8'); }
      R(g, 250, 10, 1, 16, '#5a5a6e'); R(g, 410, 10, 1, 16, '#5a5a6e'); R(g, 225, 23, 212, 60, INK); R(g, 226, 24, 210, 58, '#120f1e');
      floorP(g, 250, H, '#2a2840', '#232136', r, 330);
      ell(g, 330, 270, 170, 27, INK); ell(g, 330, 266, 167, 24, '#2e2a46'); ell(g, 330, 263, 162, 21, '#4a4670'); ell(g, 330, 262, 150, 17, '#565280'); ell(g, 300, 258, 80, 5, 'rgba(255,255,255,.08)');
      // scrivania, monitor, faldoni, pianta
      R(g, 500, 262, 140, 7, '#d8d4e8'); R(g, 500, 262, 140, 1, '#ffffff'); R(g, 504, 269, 136, 46, '#2a2838'); R(g, 504, 269, 136, 1.5, '#4a4660');
      R(g, 579.5, 221.5, 49, 35, INK); R(g, 580, 222, 48, 34, '#14141c'); R(g, 600, 256, 8, 6, '#14141c');
      for (let k = 0; k < 4; k++) { const c = ['#b69cff', '#ffd23f', '#3b9bff', '#ff3b4a'][k]; R(g, 519.5 + k * 9, 237.5 - (k % 2) * 4, 8, 25 - (k % 2) * 4, INK); R(g, 520 + k * 9, 238 - (k % 2) * 4, 7, 24 - (k % 2) * 4, c); R(g, 521 + k * 9, 242, 5, 3, '#f4f1e6'); }
      R(g, 613.5, 195.5, 23, 33, INK); R(g, 614, 196, 22, 32, '#5a3a2a'); for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#2f8a4a' : '#4fbf6a'; g.beginPath(); g.ellipse(625 + Math.cos(k * 0.8) * 10, 192 - k * 3, 9, 3.5, Math.cos(k) * 0.8, 0, 7); g.fill(); }
      // divanetto, macchinetta del caffè, riviste
      R(g, 3.5, 269.5, 97, 49, INK); R(g, 4, 270, 96, 22, '#4a3660'); R(g, 4, 292, 96, 26, '#3a2a4a'); R(g, 6, 272, 92, 2, '#6a5690'); for (let k = 0; k < 3; k++) R(g, 8 + k * 31, 293, 29, 22, '#43305a');
      R(g, 19.5, 229.5, 29, 49, INK); R(g, 20, 230, 28, 48, '#2a2a36'); R(g, 24, 236, 20, 10, '#0a0a10'); t5(g, 'CAFFE', 25, 238, '#b69cff', 0.55); R(g, 28, 262, 12, 2, '#c8ccd4');
      S.fid = null; NI.kit.dealerCar(S);
    },
    dyn(g, t, S) {
      NI.kit.dealerCar(S);
      traffic(g, 0, 18, W, 200, t, 4);
      for (const lx of [180, 330, 480]) cone(g, lx, 22, 18, 120, 236, '220,210,255', 0.07);
      glow(g, 330, 250, 220, '182,156,255', 0.12, 0.3);
      for (let k = 0; k < 28; k++) { const a = t * 0.9 + k * (Math.PI * 2 / 28), x = 330 + Math.cos(a) * 160, y = 263 + Math.sin(a) * 21; if (Math.sin(a) > -0.2) { R(g, x - 1, y - 1, 2, 2, k % 2 ? '#ffffff' : '#b69cff'); glow(g, x, y, 6, '182,156,255', 0.3); } }
      if (S.feat) {
        const c = S.feat, k = Math.min(1.2, 270 / c.width), w = c.width * k, h = c.height * k, y = 258 - h + Math.sin(t * 0.8) * 0.6;
        g.save(); g.imageSmoothingEnabled = false; g.drawImage(c, 330 - w / 2, y, w, h);
        g.globalAlpha = 0.16; g.scale(1, -1); g.drawImage(c, 330 - w / 2, -(258 * 2 - y) - 4, w, h); g.restore();
        const sx = 330 - w / 2 + ((t * 70) % (w + 120)) - 60; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.12; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(sx, y + 4); g.lineTo(sx + 16, y + 4); g.lineTo(sx - 10, y + h - 14); g.lineTo(sx - 26, y + h - 14); g.closePath(); g.fill(); g.restore();
      }
      const dl = window.nightRun && window.nightRun.game, n = dl && dl.inside ? Math.round((dl.inside.x - VG_STOP0) / VG_STEP) : 0;
      if (dl && dl.dlPrice && S.fid) {
        const p = dl.dlPrice(S.fid, n), deal = dl.dlDeal(n) === S.fid, label = deal ? 'OCCASIONE' : 'IN VETRINA', pr = '€ ' + (p >= 1000 ? Math.floor(p / 1000) + '.' + String(p % 1000).padStart(3, '0') : p);
        const tw = Math.max(tw5(label, 0.7), tw5(pr, 1.5)) + 14;
        R(g, 330 - tw / 2 - 0.5, 285.5, tw + 1, 27, INK); R(g, 330 - tw / 2, 286, tw, 26, '#f4f1e6'); R(g, 330 - tw / 2, 286, tw, 1, '#ffffff');
        t5(g, label, 330 - tw5(label, 0.7) / 2, 289, deal ? '#c43a6a' : '#5a5a70', 0.7); t5(g, pr, 330 - tw5(pr, 1.5) / 2, 297, '#1a1a24', 1.5);
      }
      const fl = Math.sin(t * 7) * Math.sin(t * 2.1) > 0.9 ? 0.3 : 1;
      neon5(g, 'AUTOSALONE', 331 - tw5('AUTOSALONE', 1.3) / 2, 30, '182,156,255', 1.3, fl); neon5(g, 'NOTTE', 331 - tw5('NOTTE', 2.6) / 2, 50, '255,210,63', 2.6, 1);
      R(g, 582, 224, 44, 30, '#1a2a44'); t5(g, 'RATE', 585, 226, '#9ec4ff', 0.45); for (let k = 0; k < 4; k++) { const yy = 233 + ((k * 5 + Math.floor(t * 4)) % 20); R(g, 585, yy, 16 + (k * 7) % 18, 1, '#9ec4ff'); R(g, 610, yy, 10, 1, '#b8ff3a'); }
      glow(g, 604, 238, 30, '160,200,255', 0.18);
      pg(g, 150, 340, 2.05, LOOK.vend, t, { seed: 8.2, pose: Math.floor(t / 7) % 3 === 2 ? 'phone' : 'idle' });
      for (const lx of [180, 330, 480]) glow(g, lx, 22, 30, '255,250,235', 0.35);
    },
    hot: [{ x: 200, y: 110, w: 270, h: 200, label: 'In vetrina', go: () => window.NightDealer && NightDealer.tab(0) }, { x: 100, y: 180, w: 100, h: 140, label: 'Rocco: rate', go: () => window.NightDealer && NightDealer.tab(2) }, { x: 500, y: 200, w: 140, h: 120, label: 'Le tue auto', go: () => window.NightDealer && NightDealer.tab(1) }],
  };

  // ---------------------------------------------------------------- SFASCIO RUGGINE: piazzale di notte, pile di carcasse, gru, fuoco, cane
  HD.junk = {
    ss: SS, focus: 300, amb: 'junk', grade: '255,150,80', gradeA: 0.06,
    static(g, r, S) {
      smooth(g, 0, 0, W, 220, [[0, '#05060e'], [0.6, '#16101e'], [1, '#2a1a24']]);
      for (let k = 0; k < 120; k++) P(g, r() * W, r() * 130, r() < 0.3 ? '#ffffff' : r() < 0.6 ? '#c8ccd4' : '#6a6e7e', r() < 0.1 ? 1 : 0.5);
      ell(g, 560, 46, 15, 15, '#e8e4d0'); ell(g, 567, 42, 13.5, 13.5, '#120e1a'); glow(g, 556, 48, 40, '232,228,208', 0.15);
      for (let x = 0; x < W; x += 6 + Math.floor(r() * 10)) { const h = 10 + r() * 34, w = 8 + r() * 6; R(g, x, 172 - h, w, h, '#100c16'); for (let q = 0; q < h * w / 40; q++) if (r() < 0.4) P(g, x + 1 + r() * (w - 2), 172 - h + 2 + r() * (h - 4), ['#ffcf7a', '#9fd8ff'][Math.floor(r() * 2)]); }
      // pile di auto schiacciate (sagome con i finestrini e la ruggine)
      const cols = ['#5a2e2e', '#2e3a5a', '#4a4a2e', '#3a4a4a', '#5a4a3a', '#2e2e3a', '#6a3a1e', '#4a2a4a'];
      for (const [x0, n0] of [[10, 7], [130, 5], [420, 6], [540, 8]]) for (let k = 0; k < n0; k++) { const y = 196 - k * 13, x = x0 + (k % 2) * 8 + Math.floor(r() * 6), c = cols[Math.floor(r() * cols.length)];
        R(g, x - 0.5, y - 0.5, 85, 12, INK); R(g, x, y, 84, 11, c); R(g, x, y, 84, 1, mix(c, '#ffffff', 0.25)); R(g, x + 14, y + 2, 20, 3, '#1a2030'); R(g, x + 38, y + 2, 18, 3, '#1a2030'); R(g, x, y + 8, 84, 3, 'rgba(0,0,0,.35)');
        for (let q = 0; q < 5; q++) R(g, x + r() * 80, y + 3 + r() * 6, 2 + r() * 6, 1 + r() * 2, 'rgba(120,56,22,.6)'); ell(g, x + 14, y + 10, 4, 2, '#0e0e10'); ell(g, x + 70, y + 10, 4, 2, '#0e0e10'); }
      // rete metallica
      R(g, 0, 150, W, 1.5, '#6a6e7e'); for (let x = 0; x < W; x += 60) { R(g, x, 150, 3, 70, '#4a4e5e'); R(g, x, 150, 1, 70, '#7a7e8e'); }
      g.save(); g.globalAlpha = 0.2; g.strokeStyle = '#8a8f9e'; g.lineWidth = 0.5; for (let x = -80; x < W + 80; x += 6) { g.beginPath(); g.moveTo(x, 152); g.lineTo(x + 66, 218); g.stroke(); g.beginPath(); g.moveTo(x + 66, 152); g.lineTo(x, 218); g.stroke(); } g.restore();
      // terra battuta, pozze d'olio con l'arcobaleno
      smooth(g, 0, 218, W, H - 218, [[0, '#2a2018'], [1, '#16110c']]);
      for (let k = 0; k < 900; k++) P(g, r() * W, 220 + r() * 140, r() < 0.5 ? '#3a2e22' : '#14100a', 0.5 + r() * 0.5);
      for (const [x, y, w] of [[90, 300, 70], [420, 336, 90], [260, 344, 50]]) { ell(g, x, y, w / 2, 5, '#0c0a10'); ell(g, x - 6, y - 1, w / 3, 2, 'rgba(120,80,200,.2)'); ell(g, x + 4, y + 1, w / 4, 1.5, 'rgba(80,200,160,.15)'); }
      // gru: torre e braccio a traliccio
      R(g, 475.5, 29.5, 11, 201, INK); R(g, 476, 30, 10, 200, '#c8a020'); for (let y = 34; y < 230; y += 10) { g.strokeStyle = '#8a6a10'; g.lineWidth = 1; g.beginPath(); g.moveTo(477, y); g.lineTo(485, y + 9); g.stroke(); }
      R(g, 249.5, 25.5, 251, 9, INK); R(g, 250, 26, 250, 8, '#c8a020'); R(g, 250, 26, 250, 1, '#f0d050'); for (let x = 254; x < 496; x += 10) { g.strokeStyle = '#8a6a10'; g.beginPath(); g.moveTo(x, 27); g.lineTo(x + 8, 33); g.stroke(); }
      R(g, 482, 34, 30, 22, '#c8a020'); R(g, 486, 38, 14, 10, '#8ab8d8');   // cabina della gru
      // pila di gomme a destra e lampione a sinistra
      for (let k = 0; k < 4; k++) { ell(g, 560, 320 - k * 13, 35, 10.5, INK); ell(g, 560, 317 - k * 13, 32, 8, '#1e1e24'); ell(g, 560, 317 - k * 13, 17, 4, '#0a0a0e'); for (let q = -28; q <= 28; q += 4) R(g, 560 + q, 313 - k * 13 + Math.abs(q) * 0.06, 1.5, 0.5, '#34343c'); }
      R(g, 39.5, 39.5, 6, 191, INK); R(g, 40, 40, 5, 190, '#2a2d34'); R(g, 40, 38, 34, 5, '#2a2d34'); R(g, 62, 43, 14, 4, '#f4f0d8');
      S.wid = undefined; NI.kit.junkCar(S);
    },
    dyn(g, t, S) {
      NI.kit.junkCar(S);
      cone(g, 69, 46, 14, 220, 270, '255,240,200', 0.09);
      const a = Math.sin(t * 0.55) * 0.18, hx = 290, hy = 34, len = 92, mx = hx + Math.sin(a) * len, my = hy + Math.cos(a) * len;
      g.strokeStyle = '#8a8f9e'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(hx, hy); g.lineTo(mx, my); g.stroke();
      R(g, mx - 16, my, 32, 9, '#4a4e5e'); R(g, mx - 16, my, 32, 1.5, '#8a8f9e'); R(g, mx - 30, my + 10, 60, 18, '#6a3a3a'); R(g, mx - 30, my + 10, 60, 1.5, '#9a5a4a'); R(g, mx - 18, my + 13, 14, 5, '#1a2030'); R(g, mx - 30, my + 22, 60, 6, 'rgba(0,0,0,.35)');
      if (S.wreck) {
        const c = S.wreck, k = Math.min(1.15, 260 / c.width), w = c.width * k, h = c.height * k;
        g.save(); g.imageSmoothingEnabled = false; g.translate(360, 300); g.rotate(-0.02); g.drawImage(c, -w / 2, -h, w, h); g.restore();
        R(g, 454, 250, 2, 40, '#5a4a3a'); sign(g, 432, 252, 48, 28, '#c8b080', [['VENDO', '#3a1a0a', 1, 4], ['TRATTO', '#7a1a0a', 1, 15]], '#5a3a1a');
      } else sign(g, 268, 268, 144, 16, '#3a2a1a', [['OGGI NIENTE CARCASSE', '#c8a870', 0.8, 5]]);
      R(g, 115.5, 269.5, 31, 41, INK); R(g, 116, 270, 30, 40, '#4a4a4a'); R(g, 116, 270, 30, 2, '#6a6a6a'); R(g, 116, 282, 30, 1.5, '#3a3a3a'); R(g, 116, 298, 30, 1.5, '#3a3a3a'); for (let q = 0; q < 6; q++) R(g, 118 + q * 5, 274 + q * 5, 3, 2, 'rgba(120,56,22,.7)');
      for (let k = 0; k < 10; k++) { const f = Math.sin(t * 9 + k * 1.3) * 0.5 + 0.5, h = 8 + f * 16; R(g, 117 + k * 2.8, 270 - h, 2.5, h, k % 3 === 0 ? '#ffd23f' : k % 2 ? '#ff7a1e' : '#ff4a1a'); R(g, 117.5 + k * 2.8, 270 - h * 0.5, 1, h * 0.4, '#fff2a0'); }
      glow(g, 131, 262, 72, '255,130,40', 0.32 + 0.08 * Math.sin(t * 7));
      for (let k = 0; k < 8; k++) { const ph = (t * 0.7 + k * 0.37) % 1; P(g, 125 + Math.sin(k * 3 + t) * 10, 262 - ph * 74, `rgba(255,${150 + k * 12},60,${1 - ph})`, 1); }
      pg(g, 200, 342, 1.85, LOOK.ferro, t, { seed: 3.3 });
      if (Math.sin(t * 1.3) > -0.2) { for (let k = 0; k < 16; k++) { const a2 = -0.6 + Math.random() * 1.2, d = Math.random() * 34; P(g, 226 + Math.cos(a2) * d, 262 + Math.sin(a2) * d * 0.6 + d * 0.2, Math.random() < 0.5 ? '#ffd23f' : '#ffffff', 1); } glow(g, 226, 262, 26, '255,210,120', 0.35); }
      const br = Math.sin(t * 1.4) * 0.8;
      R(g, 298, 334, 58, 6, '#5a2a2a'); R(g, 298, 334, 58, 1, '#8a4a4a');
      ell(g, 326, 330 - br / 2, 21, 8 + br / 2, INK); ell(g, 326, 330 - br / 2, 19.5, 6.8 + br / 2, '#8a6a4a'); ell(g, 322, 327 - br / 2, 12, 3, '#a8885e');
      ell(g, 309, 326, 7, 5.5, INK); ell(g, 309, 326, 6, 4.5, '#8a6a4a'); R(g, 303, 321, 4, 5, '#5a4a2a'); R(g, 304, 327, 2, 0.6, INK); ell(g, 345, 333, 6, 2, '#7a5a3a');
      if ((t % 6) < 2) t5(g, 'Z', 300, 306 - (t % 2) * 6, '#8a8f9e', 0.8);
      glow(g, 69, 50, 26, '255,240,200', 0.4);
    },
    hot: [{ x: 250, y: 200, w: 240, h: 100, label: 'La carcassa', go: 'La carcassa' }, { x: 100, y: 220, w: 140, h: 100, label: 'Massimo · rovista', go: 'Rovista' }, { x: 250, y: 20, w: 240, h: 150, label: 'Pezzi usati', go: 'Pezzi usati' }],
  };

  // le scene di tutti i locali
  for (const id in HD) NI.SCENE[id] = HD[id];
})();
