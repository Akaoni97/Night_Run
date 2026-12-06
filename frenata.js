// ============================================================================
//  Night Run · La frenata (dopo forature.js, v0.286, chiesto da Nico: «lavoriamo sulla frenata e sul sound della frenata»)
//  Prima la tua auto frenava muta: lo stridio c'era solo per le auto del traffico (skidSound in index.html) e dsp.js
//  riceveva `spin` e `abs` dalla fisica senza farne niente. Qui, tutto fatto a codice in Web Audio (niente registrazioni):
//  - gomme: stridio vero quando blocchi (auto senza ABS) o quando pattini in partenza, che scende di tono col calare della
//    velocità e sul bagnato diventa un fruscio d'acqua; con l'ABS al lavoro il «trrrr» a impulsi della gomma al limite
//    (14 colpi al secondo come la fisica, sim.absPh) con il colpetto sordo della pompa nel pedale;
//  - freni: il soffio delle pastiglie sul disco nelle frenate forti in velocità, il fischio delle pastiglie sotto i 20 km/h
//    (non a ogni frenata: più spesso con le sportive, quasi sempre con quelle da gara fredde o consumate), il cigolio quando
//    l'auto si ferma col freno tirato, il ticchettio del metallo dei dischi roventi che si raffreddano da fermo. Il ferro su
//    ferro con le pastiglie finite c'era già (evento `grind` di sim.js, suonato da dsp.js).
//  - sulla strada: SCREEECH! quando blocchi (prima solo pattinando), più fumo dalle gomme bloccate in velocità, il rosso dei
//    fanali stop che illumina l'asfalto dietro di notte (più forte a fondo, specchio sul bagnato), il muso che affonda e al
//    fermo torna su con un dondolio.
//  Niente in sim.js: la fisica della frenata resta com'è (100-0 in 40-46 m con l'ABS, 54 m con la Golf GTI che blocca).
//  Funzioni pure provate in test/frenata.test.js: frenGomme, frenFreni, frenStato. Suono: NightFrenata.tick(audio, st, vol)
//  dal ciclo di index.html (come NightForature.tick). Prova a mano: NightFrenata.ascolta('blocco'|'abs'|'fischio'|'cigolio'|'tic').
// ============================================================================
const FREN = {
  // stridio delle gomme
  blocco: { v0: 1.2, pieno: 9, tono: [780, 1650] },   // m/s: da quando si sente, quando è pieno; tono (Hz) da fermi a 30 m/s
  pattina: { da: 0.12, tono: 1250 },                  // spin (0-1, come sim.audioParams) oltre cui si sente; tono di base
  abs: { hz: 14, v0: 1.5, pieno: 18 },                // impulsi al secondo, velocità minima e piena
  bagnato: { tono: 0.3, fruscio: 1 },                 // sul bagnato lo stridio resta al 30 %, il resto è fruscio
  // freni
  soffio: { da: 0.25, v: 30 },                        // pedale oltre cui le pastiglie soffiano, piene a 30 m/s
  fischio: { vMax: 5.6, vMin: 0.25, p: { serie: 0.22, sport: 0.55, gara: 0.8, fredde: 0.95, finite: 0.9 }, tono: [3600, 7400] },
  cigolio: { da: 2, freno: 0.15 },                    // m/s da cui si arrivava e pedale minimo per il cigolio al fermo
  tic: { da: 300, pieno: 650, max: 3.2 },             // °C dei dischi: da dove ticchettano, dove sono al massimo, colpi al secondo
  vol: 1,                                             // volume generale della frenata (sopra quello del gioco)
  // sulla strada
  luce: { a: 0.32, aPieno: 0.55, bagnato: 1.8 },      // forza del rosso sull'asfalto (di notte), a fondo, moltiplicatore col bagnato
  dondolo: 0.5,                                       // spinta del muso che torna su quando l'auto si ferma da una frenata forte
};

// ---- parte pura ------------------------------------------------------------------------------------------------------
// le gomme: o = { v (m/s), locked, spin (0-1), abs, wet (0-1+), rulli, inside }. Restituisce i livelli 0-1 e il tono
function frenGomme(o) {
  const v = Math.abs(o.v || 0), wet = Math.min(1, o.wet || 0), cl = (x) => Math.max(0, Math.min(1, x));
  if (o.inside || o.rulli) return { stridio: 0, tono: 0, abs: 0, fruscio: 0 };
  const B = FREN.blocco, tonoV = (lo, hi) => lo + (hi - lo) * cl(v / 30);
  let s = 0, tono = 0;
  if (o.locked && v > B.v0) { s = cl((v - B.v0) / (B.pieno - B.v0)); tono = tonoV(B.tono[0], B.tono[1]); }
  const sp = o.spin || 0;
  if (sp > FREN.pattina.da) {
    const q = cl((sp - FREN.pattina.da) / (1 - FREN.pattina.da)) * 0.85;
    if (q > s) { s = q; tono = FREN.pattina.tono * (0.9 + 0.3 * cl(v / 25)); }
  }
  const A = FREN.abs, abs = o.abs && v > A.v0 ? cl(0.25 + 0.75 * (v - A.v0) / (A.pieno - A.v0)) : 0;
  return { stridio: s * (1 - wet * (1 - FREN.bagnato.tono)), tono, abs: abs * (1 - wet * 0.5), fruscio: Math.max(s, abs * 0.7) * wet * FREN.bagnato.fruscio };
}
// i freni: o = { v, brake (0-1), brakeT (°C), pads (0-1), kit ('serie'|'sport'|'gara'), cold (pastiglie da scaldare), inside }
// m = memoria tra un fotogramma e l'altro { fischia, era, vPrima, fermo }; rnd per il fischio a caso (una volta per frenata).
// Restituisce { soffio, fischio, cigolio (true una volta), tic (colpi al secondo) }
function frenFreni(o, m, rnd) {
  const r = rnd || Math.random, v = Math.abs(o.v || 0), br = o.brake || 0, cl = (x) => Math.max(0, Math.min(1, x)), F = FREN.fischio;
  const out = { soffio: 0, fischio: 0, cigolio: false, tic: 0 };
  if (o.inside) { m.era = false; return out; }
  // il fischio si decide quando si comincia a frenare (non tutte le frenate fischiano)
  const premuto = br > 0.08;
  if (premuto && !m.era) {
    const p = (o.pads ?? 1) < 0.25 ? F.p.finite : o.cold && (o.brakeT ?? 100) < 160 ? F.p.fredde : F.p[o.kit] ?? F.p.serie;
    m.fischia = r() < p;
  }
  m.era = premuto;
  if (premuto && br > FREN.soffio.da && v > 3) out.soffio = cl((br - FREN.soffio.da) / (1 - FREN.soffio.da)) * cl(v / FREN.soffio.v);
  if (premuto && m.fischia && v < F.vMax && v > F.vMin) out.fischio = cl(br * 1.6) * (0.55 + 0.45 * Math.sin(Math.PI * cl((v - F.vMin) / (F.vMax - F.vMin))));
  // il cigolio: l'auto si ferma col freno tirato, arrivando da almeno FREN.cigolio.da
  if (v > FREN.cigolio.da) m.fermo = false;
  if (!m.fermo && (m.vPrima || 0) >= 0.25 && v < 0.25 && br > FREN.cigolio.freno && (m.vMax || 0) > FREN.cigolio.da) { out.cigolio = true; m.fermo = true; m.vMax = 0; }
  m.vMax = Math.max(v > FREN.cigolio.da ? v : 0, m.vMax || 0);
  if (v < 0.1) m.vMax = 0;
  m.vPrima = v;
  // i dischi roventi ticchettano da fermi o quasi (in corsa li copre il resto)
  const T = FREN.tic;
  if ((o.brakeT || 0) > T.da && v < 3) out.tic = T.max * cl(((o.brakeT || 0) - T.da) / (T.pieno - T.da));
  return out;
}
// lo stato della frenata dal gioco vero: sim (SupraSim) e game (StreetGame), m = memoria dei freni
function frenStato(sim, game, m, rnd) {
  const P = sim.P || {}, vw = (sim.ww || 0) * (P.r || 0.31), tn = sim.tune || {}, BK = tn.brakes || {};
  const spin = Math.max(0, Math.min(1, (Math.abs(vw) - Math.abs(sim.v) - 1.5) / 5));   // solo la ruota che gira più dell'auto (sgommata): in frenata conta il blocco o l'ABS
  const kit = BK.cold ? 'gara' : (BK.bk || 1) > 1.02 ? 'sport' : 'serie';
  const inside = !!(game && (game.inside || game.rulli));
  const gomme = frenGomme({ v: sim.v, locked: sim.locked, spin: sim.running || spin ? spin : 0, abs: sim.abs, wet: sim.wet, rulli: game && game.rulli, inside });
  const freni = frenFreni({ v: sim.v, brake: (sim.in && sim.in.brake) || 0, brakeT: sim.brakeT, pads: (tn.maint || {}).pads ?? 1, kit, cold: !!BK.cold, inside }, m, rnd);
  return Object.assign(gomme, freni, { absPh: sim.absPh || 0, v: Math.abs(sim.v) });
}

// ---- il suono ----------------------------------------------------------------------------------------------------------
(function frenataSuono() {
  if (typeof window === 'undefined') return;
  let G = null, rumore = null, mem = {}, absProssimo = 0, ticProssimo = 0, tonoVar = 1, ultimoCtx = null;
  const noise = (ctx) => {
    if (rumore && rumore.sampleRate === ctx.sampleRate) return rumore;
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (rumore = b);
  };
  const uscita = (audio) => audio.comp || audio.ctx.destination;   // dopo il compressore: vale anche l'udito ovattato di sensi.js
  // il grafo che resta acceso: i livelli si muovono a ogni fotogramma (setTargetAtTime), zero = silenzio
  function grafo(audio) {
    const ctx = audio.ctx;
    if (G && ultimoCtx === ctx) return G;
    ultimoCtx = ctx;
    const out = uscita(audio), nb = noise(ctx), g = (v = 0) => { const x = ctx.createGain(); x.gain.value = v; return x; };
    const bq = (type, f, Q) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; if (Q != null) x.Q.value = Q; return x; };
    const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true;
    // lo stridio: rumore in tre bande strette (la gomma che vibra «stick-slip») più una nota a dente di sega che trema,
    // tutto un filo saturato. Il tremolio (lfo) è veloce e irregolare: così non suona come un fischietto
    const sq = g(), sqSat = ctx.createWaveShaper(), curva = new Float32Array(512);
    for (let k = 0; k < 512; k++) { const x = k / 255.5 - 1; curva[k] = Math.tanh(x * 2.2) / Math.tanh(2.2); }
    sqSat.curve = curva;
    const b1 = bq('bandpass', 1300, 14), b2 = bq('bandpass', 1950, 16), b3 = bq('bandpass', 2900, 10), bm = g(1.6);
    src.connect(b1); src.connect(b2); src.connect(b3); b1.connect(bm); b2.connect(bm); b3.connect(bm);
    const osc = ctx.createOscillator(), oscBP = bq('bandpass', 1300, 3), oscG = g(0.08); osc.type = 'sawtooth'; osc.frequency.value = 1300;
    const lfo = ctx.createOscillator(), lfoG = g(38), am = ctx.createOscillator(), amG = g(0.35), sqAm = g(0.65);
    lfo.frequency.value = 17; lfo.connect(lfoG); lfoG.connect(osc.frequency);
    am.type = 'triangle'; am.frequency.value = 23; am.connect(amG); amG.connect(sqAm.gain);
    osc.connect(oscBP); oscBP.connect(oscG); oscG.connect(sqAm); bm.connect(sqAm); sqAm.connect(sqSat); sqSat.connect(sq);
    const sqHP = bq('highpass', 500), sqLP = bq('lowpass', 4200, 0.6), abs = g();   // abs: lo stesso stridio, aperto a impulsi; sopra i 4 kHz solo fruscio: via
    sq.connect(sqHP); sqAm.connect(abs); abs.connect(sqHP); sqHP.connect(sqLP);
    // fruscio: l'acqua sotto le gomme che strisciano, e il soffio delle pastiglie (rumore basso e ruvido)
    const fr = g(), frBP = bq('bandpass', 1600, 0.9); src.connect(frBP); frBP.connect(fr);
    const so = g(), soLP = bq('lowpass', 520, 0.7), soHP = bq('highpass', 70); src.connect(soLP); soLP.connect(soHP); soHP.connect(so);
    // il fischio delle pastiglie: una nota alta e sottile, che trema un poco (non si sente fisso)
    const fi = g(), fiO = ctx.createOscillator(), fiO2 = ctx.createOscillator(), fiO2g = g(0.25), fiT = ctx.createOscillator(), fiTg = g(0.3), fiM = g(0.7);
    fiO.type = 'sine'; fiO2.type = 'sine'; fiT.frequency.value = 6.5; fiT.connect(fiTg); fiTg.connect(fiM.gain);
    fiO.connect(fiM); fiO2.connect(fiO2g); fiO2g.connect(fiM); fiM.connect(fi);
    const mix = g(1); sqLP.connect(mix); fr.connect(mix); so.connect(mix); fi.connect(mix); mix.connect(out);
    const t0 = ctx.currentTime;
    for (const n of [src, osc, lfo, am, fiO, fiO2, fiT]) n.start(t0);
    G = { ctx, sq, abs, osc, oscBP, b1, b2, b3, lfo, fr, so, fi, fiO, fiO2, mix, out };
    return G;
  }
  const verso = (p, v, t, tau) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tau); };
  // un impulso dell'ABS: lo stridio si apre per un attimo, e la pompa dà un colpetto sordo nel pedale
  function impulso(audio, t, a) {
    const ctx = audio.ctx, p = G.abs.gain;
    p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(a, t + 0.008); p.setTargetAtTime(a * 0.12, t + 0.03, 0.012);
    const o = ctx.createOscillator(), go = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.04);
    go.gain.setValueAtTime(0.0001, t); go.gain.linearRampToValueAtTime(a * 0.55, t + 0.004); go.gain.exponentialRampToValueAtTime(0.0004, t + 0.05);
    o.connect(go); go.connect(G.mix); o.start(t); o.stop(t + 0.06);
  }
  // il cigolio al fermo: la pinza che si assesta (una nota bassa e ruvida che scende) e la cassa che torna (tonfo morbido)
  function cigolio(audio, t, a) {
    const ctx = audio.ctx, nb = noise(ctx);
    const o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), go = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(210 + Math.random() * 40, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.28);
    bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 2.2;
    go.gain.setValueAtTime(0.0001, t); go.gain.linearRampToValueAtTime(0.09 * a, t + 0.04); go.gain.setValueAtTime(0.07 * a, t + 0.18); go.gain.exponentialRampToValueAtTime(0.0004, t + 0.34);
    o.connect(bp); bp.connect(go); go.connect(G.mix); o.start(t); o.stop(t + 0.36);
    const s = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), gs = ctx.createGain();
    s.buffer = nb; lp.type = 'lowpass'; lp.frequency.value = 160;
    gs.gain.setValueAtTime(0.0001, t + 0.05); gs.gain.linearRampToValueAtTime(0.35 * a, t + 0.07); gs.gain.exponentialRampToValueAtTime(0.0004, t + 0.22);
    s.connect(lp); lp.connect(gs); gs.connect(G.mix); s.start(t + 0.05, Math.random()); s.stop(t + 0.25);
  }
  // il tic del metallo che si raffredda: un «tink» corto e alto
  function tic(audio, t, a) {
    const ctx = audio.ctx, o = ctx.createOscillator(), go = ctx.createGain(), f = 3200 + Math.random() * 2600;
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.92, t + 0.03);
    go.gain.setValueAtTime(0.0001, t); go.gain.linearRampToValueAtTime(0.05 * a, t + 0.001); go.gain.exponentialRampToValueAtTime(0.0003, t + 0.045);
    o.connect(go); go.connect(G.mix); o.start(t); o.stop(t + 0.05);
  }
  // st = frenStato(...); vol = volume del gioco (0-1); adesso: solo per le prove fuori dal gioco (resa offline)
  function tick(audio, st, vol, muted, adesso) {
    if (!audio || !audio.ctx) return;
    try {
      const Gg = grafo(audio), ctx = audio.ctx, t = adesso != null ? adesso : ctx.currentTime, V = muted || !st ? 0 : vol * FREN.vol;
      st = st || {};
      // stridio: tono che segue la velocità, con un filo di variazione lenta (la gomma non canta mai uguale)
      tonoVar += ((0.94 + Math.random() * 0.12) - tonoVar) * 0.02;
      const f = (st.tono || 1300) * tonoVar;
      verso(Gg.osc.frequency, f, t, 0.08); verso(Gg.oscBP.frequency, f, t, 0.08);
      verso(Gg.b1.frequency, f, t, 0.08); verso(Gg.b2.frequency, f * 1.5, t, 0.08); verso(Gg.b3.frequency, f * 2.23, t, 0.08);
      verso(Gg.lfo.frequency, 13 + Math.random() * 9, t, 0.1);
      verso(Gg.sq.gain, 0.2 * (st.stridio || 0) * V, t, (st.stridio || 0) > 0.02 ? 0.025 : 0.06);
      verso(Gg.fr.gain, 0.09 * (st.fruscio || 0) * V, t, 0.05);
      verso(Gg.so.gain, 0.22 * (st.soffio || 0) * V, t, 0.08);
      // fischio delle pastiglie: due note vicine (battimento lento)
      const nuova = mem.fTono == null, ff = FREN.fischio.tono[0] + (FREN.fischio.tono[1] - FREN.fischio.tono[0]) * (mem.fTono ?? (mem.fTono = Math.random()));
      if (nuova) { Gg.fiO.frequency.setValueAtTime(ff, t); Gg.fiO2.frequency.setValueAtTime(ff * 1.004 + 3, t); }
      verso(Gg.fiO.frequency, ff * (0.995 + Math.random() * 0.01), t, 0.3); verso(Gg.fiO2.frequency, ff * 1.004 + 3, t, 0.3);
      verso(Gg.fi.gain, 0.022 * (st.fischio || 0) * V, t, 0.06);
      if (!(st.fischio > 0)) mem.fTono = undefined;   // la prossima frenata che fischia può fischiare su un'altra nota
      // ABS: impulsi programmati un po' in anticipo, alla frequenza della fisica
      if ((st.abs || 0) > 0.01 && V > 0) {
        const passo = 1 / FREN.abs.hz;
        if (!absProssimo || absProssimo < t) absProssimo = t + 0.01;
        while (absProssimo < t + 0.12) { impulso(audio, absProssimo, 0.17 * st.abs * V * (0.85 + 0.3 * Math.random())); absProssimo += passo * (0.95 + 0.1 * Math.random()); }
      } else { absProssimo = 0; verso(Gg.abs.gain, 0, t, 0.02); }
      if (st.cigolio && V > 0) cigolio(audio, t + 0.01, V);
      if ((st.tic || 0) > 0 && V > 0) {
        if (!ticProssimo || ticProssimo < t) ticProssimo = t + 0.3 + Math.random() / st.tic;
        while (ticProssimo < t + 0.15) { tic(audio, ticProssimo, V * (0.5 + Math.random() * 0.6)); ticProssimo += (0.3 + Math.random() * 1.7) / st.tic; }
      } else ticProssimo = 0;
    } catch (e) { /* audio non disponibile */ }
  }
  // spegne tutto subito (pausa, menu)
  function zitto(audio) { if (G && audio && audio.ctx === G.ctx) { const t = audio.ctx.currentTime; for (const n of [G.sq, G.abs, G.fr, G.so, G.fi]) verso(n.gain, 0, t, 0.02); absProssimo = 0; ticProssimo = 0; } }
  // dal ciclo di index.html: legge sim e game veri
  function passo(audio, game, sim, vol, muted) {
    if (!audio || !audio.ctx || !sim) return null;
    if (muted) { zitto(audio); return null; }
    const st = frenStato(sim, game, mem);
    tick(audio, st, vol, false);
    return st;
  }
  // prova a mano dalla console: un secondo e mezzo di ogni suono
  function ascolta(cosa) {
    const nr = window.nightRun, audio = nr && nr.audio;
    if (!audio || !audio.ctx) return 'audio spento: avvia il motore prima';
    const S = (() => { try { return JSON.parse(localStorage.getItem('banco2jz') || '{}'); } catch (e) { return {}; } })(), vol = (S.vol ?? 70) / 100;
    const fino = performance.now() + 1500, v0 = 25;
    const t0 = performance.now(), id = setInterval(() => {
      const q = (performance.now() - t0) / 1500, v = v0 * (1 - q);
      const st = cosa === 'blocco' ? frenGomme({ v, locked: true }) : cosa === 'abs' ? frenGomme({ v, abs: true }) : cosa === 'pattina' ? frenGomme({ v: 3, spin: 0.9 })
        : cosa === 'fischio' ? { fischio: 0.9 } : cosa === 'soffio' ? { soffio: 0.9 } : cosa === 'tic' ? { tic: 3 } : {};
      if (cosa === 'cigolio' && !ascolta._c) { st.cigolio = true; ascolta._c = 1; }
      tick(audio, st, vol, false);
      if (performance.now() > fino) { clearInterval(id); tick(audio, {}, vol, false); ascolta._c = 0; }
    }, 33);
    return cosa;
  }
  window.NightFrenata = { tick, passo, zitto, ascolta, get stato() { return frenStato(window.nightRun.sim, window.nightRun.game, {}); } };
})();

// ---- sulla strada ------------------------------------------------------------------------------------------------------
if (typeof Street2D !== 'undefined' && typeof document !== 'undefined') {
  const S2 = Street2D.prototype, fxc = S2.fxCar;
  if (fxc) S2.fxCar = function (g, dt, s, game, c) {
    const r = fxc.call(this, g, dt, s, game, c);
    try { if (!(game && game.inside) && !this.senzaAuto) this.frenataFx(g, dt, s, game, c); } catch (e) { /* niente effetto */ }
    return r;
  };
  S2.frenataFx = function (g, dt, s, game, c) {
    const st = this.st, { left, SW, k, y0, GE, carX, dist } = c, v = Math.abs(s.v || 0), R = Math.random, low = this.quality === 'bassa';
    const F = st.fren || (st.fren = { cd: 0, vPrima: 0, accMin: 0 });
    F.cd = Math.max(0, F.cd - dt);
    // SCREEECH! quando blocchi (lo spin in partenza lo scrive già street2d.js)
    if (s.locked && v > 8 && F.cd <= 0 && this.comicEv) { this.comicEv('frenata', left + SW * 0.3, y0 - 46 * k, Math.min(1.3, 0.7 + v / 40)); F.cd = 1.8; }
    // fumo grosso dalle gomme bloccate in velocità (quello piccolo c'è già in effetti2d.js)
    if (s.locked && v > 12 && !low && GE && GE.ax) {
      const PPMv = typeof PPM !== 'undefined' ? PPM : 30;
      const ws = [s.lockF ? left + GE.ax[1] * k : null, s.lockR ? left + GE.ax[0] * k : null].filter((x) => x !== null);
      F.fumo = Math.min(3, (F.fumo || 0) + dt * Math.min(9, (v - 12) * 0.5));
      while (F.fumo >= 1 && ws.length) {
        F.fumo -= 1; const wx = ws[(R() * ws.length) | 0];
        this.parts.push({ k: 'tyre', m: dist + (wx - (4 + R() * 10) * k - carX) / PPMv, y: y0 - 2 - R() * 4, dx: v * PPMv * 0.05 - (30 + R() * 40),
          vy: -(4 + R() * 10), r: 5 + R() * 3, gr: 16 + R() * 8, life: 1, rate: 0.5 + R() * 0.3, a: 0.45, layer: R() < 0.3 ? 0 : 1, v: (R() * 3) | 0 });
      }
    }
    // il rosso dei fanali stop sull'asfalto, dietro l'auto: di notte, più forte a fondo e col bagnato (specchio)
    if ((s.brake || 0) > 0.05 && s.ign !== false && this.lightAdd) {
      const notte = 1 - (this.day || 0) * 0.85, L = FREN.luce, wetK = this.rainOn ? L.bagnato : 1;
      const a = (L.a + (L.aPieno - L.a) * Math.min(1, s.brake)) * notte * wetK;
      this.lightAdd(left - 10 * k, y0 + 1, 46 * k * (this.rainOn ? 1.3 : 1), 7 * k, '255,40,30', a * 0.55);
      this.lightAdd(left - 2 * k, y0 - 22 * k, 18 * k, 12 * k, '255,50,40', a * 0.35);
    }
    // il muso torna su quando l'auto si ferma da una frenata forte (la molla della cassa di street2d.js la porta a riposo)
    F.accMin = Math.min(s.acc || 0, F.accMin * Math.max(0, 1 - dt * 1.5));   // la frenata più forte dell'ultimo mezzo secondo
    if (F.vPrima >= 0.4 && v < 0.4 && (s.brake || 0) > 0.1 && F.accMin < -3.5 && st.pv != null) {
      st.pv += FREN.dondolo * Math.min(1, -F.accMin / 9); F.accMin = 0;
    }
    F.vPrima = v;
  };
}

if (typeof window !== 'undefined') Object.assign(window, { FREN, frenGomme, frenFreni, frenStato });
