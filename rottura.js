'use strict';
// ============================================================================
//  Night Run · Il motore che si rompe davvero (v0.303, chiesto da Luca; dopo salute.js e forature.js)
//  salute.js fa scaldare e consumare il motore; qui c'è il male estremo: SENZA la protezione motore (Luca Tuning,
//  scheda Centralina), tenendo a lungo acqua, olio o turbina nella zona rossa, a un certo punto (non si sa quando: è
//  una sorpresa, e capita di rado) il motore si rompe. Quattro modi, scelti da cosa stava soffrendo di più:
//  - BOTTO: un colpo enorme (biella fuori dal blocco), silenzio assoluto, fumo nero, una chiazza d'olio che si allarga
//  - BIELLE: un battito metallico che cresce, il motore gira sempre peggio, poi un CLONK e si spegne
//  - GRIPPATO: stridio di metallo che gratta, il motore si ingolfa e si blocca di colpo, vapore dal cofano
//  - TURBINA (solo col turbo): un fischio che sale come una sirena, la turbina va in pezzi, fumata enorme, il motore
//    tossisce e muore
//  Il motore resta rotto (game.maint().rotto, si salva) finché da Nico non fai il «Cambio motore» (costa tanto: ROT.cambio).
//  Non parte più: col botto o grippato il motorino fa solo «clac», con gli altri gira a vuoto. Il carro attrezzi di Nico
//  (soccorso.js, servizio Traino) ti porta all'Officina Nico.
//  Il pilota lo dice (pensieri.js, game.vgThink); i suoni sono fatti a codice (Web Audio), niente registrazioni.
//  Pure e provate in test/rottura.test.js: rotAbuso, rotTipo, rotPasso, rotCopione, rotCambioPrezzo.
//  Prova (Sviluppatori o console): NightRottura.rompi('botto'|'bielle'|'grippato'|'turbina'), NightRottura.ripara().
// ============================================================================
const ROT = {
  // la zona rossa vera: da «da» (nessun rischio) a «pieno» (rischio pieno) per grandezza; l'abuso è il massimo dei tre
  zona: { acqua: { da: 115, pieno: 126 }, olio: { da: 140, pieno: 156 }, egt: { da: 1030, pieno: 1100 } },   // egt dalla soglia di danno di salute.js (v0.301)
  gas: 0.5,                      // con meno gas di così (o motore al minimo) l'abuso non si accumula
  minimo: [45, 75],              // s di abuso pieno prima che possa succedere (a caso tra i due, ogni volta diverso)
  rate: 1 / 80,                  // dopo il minimo: probabilità al secondo ad abuso pieno (in media ~80 s in più). v0.304: V40 al massimo senza raffreddamento al limitatore si rompe tra 4 e 6,5 min (mediana 4,7)
  salute: 2,                     // col motore già malandato (game.maint().motore → 0) il rischio fino a ×(1 + salute)
  calo: 0.35,                    // s di abuso persi al secondo fuori dalla zona rossa (raffreddandosi si torna indietro piano)
  // v0.306 (Luca): quanto aiuta il raffreddamento montato (rotRaff: radiatori, radiatore dell'olio, bendaggi, intercooler).
  // Senza niente il minimo scende al 12 % e il rischio dopo il minimo ×7: si scassa quasi subito; con tutto, i tempi di prima.
  // Un motore di serie (stress di salute.js sotto «serie») non si rompe mai: scalda, ma non esplode
  fresco: { minimo: 0.12, rate: 6 }, serie: 0.05,
  // le sequenze: t = secondi dall'inizio; muore = quando si spegne; pw = potenza che resta prima di morire (da 1 a pw)
  copioni: {
    botto: { muore: 0, pw: 1, chiazza: 1.7, spande: 22 },
    bielle: { muore: 5.5, pw: 0.35, chiazza: 1.1, spande: 18 },
    grippato: { muore: 3.2, pw: 0.12, chiazza: 0.6, spande: 14 },
    turbina: { muore: 6.2, rompe: 2.2, pw: 0.3, chiazza: 1.0, spande: 16 },
  },
  cambio: { base: 1800, perCv: 18, min: 2500 },   // € del «Cambio motore» da Nico: base + CV × perCv, arrotondato
  frasi: {
    prima: { bielle: ['Ma che cazzo è sto rumore?!', 'Cos\'è sto battito?! No, no, no…'], grippato: ['Sta grattando… no no no NO!', 'Che cazzo è sto stridio?!'], turbina: ['Cos\'è sto fischio?! La turbina!', 'Ma che sirena è?! La turbina!'] },
    dopo: {
      botto: ['MINCHIA! È ESPLOSO TUTTO!', 'Ho fuso tutto. Ho fuso tutto il motore.', 'Porca… è scoppiato il motore. È scoppiato.'],
      bielle: ['Ecco. Biella fuori. Ho fuso tutto.', 'Minchia, ho fuso il motore.'],
      grippato: ['Grippato. Fermo come un sasso.', 'Si è piantato. Ho fuso tutto.'],
      turbina: ['Turbina esplosa… e il motore le è andato dietro.', 'Ho fuso la turbina. E pure il motore, minchia.'],
    },
    guarda: ['Fuma tutto. Pure l\'olio per terra. È finita.', 'Guarda che macello… questo non riparte più.', 'Minchia che puzza di bruciato. Addio motore.'],
    fermo: ['E adesso chi glielo dice a Nico…', 'Silenzio. Che bel silenzio di merda.', 'Va bene. Respira. Chiama Nico.'],
  },
};

// quanto stai maltrattando il motore adesso: 0 fuori dalla zona rossa, 1 a pieno. d = { waterT, oilT, egt, turbo }
function rotAbuso(d) {
  const Z = ROT.zona, f = (v, q) => Math.max(0, Math.min(1, ((v || 0) - q.da) / (q.pieno - q.da)));
  const a = { acqua: f(d.waterT, Z.acqua), olio: f(d.oilT, Z.olio), egt: f(d.egt, Z.egt) };
  return { a: Math.max(a.acqua, a.olio, a.egt), acqua: a.acqua, olio: a.olio, egt: a.egt };
}
// che rottura: dipende da cosa soffriva di più, con un po' di caso (r 0-1). ab = rotAbuso
function rotTipo(ab, turbo, r) {
  const w = { botto: 0.3 + 0.6 * ab.olio, bielle: 0.15 + 0.9 * ab.olio, grippato: 0.15 + 0.9 * ab.acqua, turbina: turbo ? 0.2 + 1.2 * ab.egt : 0 };
  if (!turbo) w.botto += 0.4 * ab.egt;     // aspirato coi collettori incandescenti: salta tutto
  const tot = w.botto + w.bielle + w.grippato + w.turbina;
  let x = (r || 0) * tot;
  for (const k of ['botto', 'bielle', 'grippato', 'turbina']) { if ((x -= w[k]) < 0) return k; }
  return 'botto';
}
// un passo del rischio. st = { t, soglia } (t = secondi di abuso accumulati, soglia = minimo di questa volta);
// d = { waterT, oilT, egt, turbo, gas, rpm, minimo, protezione, motore }; rnd = funzione 0-1. Torna { st, rompe, ab }
// 0-1: quanto raffreddamento c'è montato (tune di sim.js): radiatore dell'acqua, dell'olio, bendaggi e, col turbo, intercooler
function rotRaff(tn, turbo) {
  tn = tn || {}; const cl = (x) => Math.max(0, Math.min(1, x));
  const ic = turbo ? cl(1 - (tn.ic ? tn.ic.heat : 1.5) / 1.5) : 1;
  return (cl(((tn.coolW || 1) - 1) / 1.8) + cl(((tn.coolO || 1) - 1) / 3.5) + cl((tn.bendSoak || 0) / 0.65) + ic) / 4;
}
function rotPasso(st, dt, d, rnd) {
  const s = { t: (st && st.t) || 0, soglia: st && st.soglia ? st.soglia : ROT.minimo[0] + (ROT.minimo[1] - ROT.minimo[0]) * rnd() };
  const ab = rotAbuso(d), raff = d.raff ?? 1, F = ROT.fresco;
  const tira = (d.stress ?? 1) >= ROT.serie && !d.protezione && (d.gas || 0) >= ROT.gas && (d.rpm || 0) > (d.minimo || 900) * 1.4;
  if (tira && ab.a > 0) s.t += dt * ab.a; else s.t = Math.max(0, s.t - dt * ROT.calo);
  let rompe = false;
  if (tira && ab.a > 0 && s.t >= s.soglia * (F.minimo + (1 - F.minimo) * raff)) {
    const p = ROT.rate * (1 + F.rate * (1 - raff)) * ab.a * (1 + ROT.salute * (1 - Math.max(0, Math.min(1, d.motore ?? 1)))) * dt;
    if (rnd() < p) rompe = true;
  }
  return { st: s, rompe, ab };
}
// a che punto è la rottura di quel tipo dopo e secondi: { pw, morto, fase }
function rotCopione(tipo, e) {
  const C = ROT.copioni[tipo] || ROT.copioni.botto;
  if (e >= C.muore) return { pw: 0, morto: true, fase: 'morto' };
  if (tipo === 'turbina') {
    if (e < C.rompe) return { pw: 1 - 0.25 * (e / C.rompe), morto: false, fase: 'fischio' };
    const q = (e - C.rompe) / (C.muore - C.rompe);
    return { pw: C.pw * (1 - 0.6 * q), morto: false, fase: 'tossisce' };
  }
  const q = e / C.muore;
  return { pw: 1 - (1 - C.pw) * q * q, morto: false, fase: tipo === 'bielle' ? 'batte' : 'gratta' };
}
// il prezzo del cambio motore (prima dello sconto di Nico)
function rotCambioPrezzo(cv) {
  const C = ROT.cambio;
  return Math.max(C.min, Math.round((C.base + Math.max(0, cv || 0) * C.perCv) / 50) * 50);
}

// la scena dopo la rottura (v0.308, Luca): l'auto si trascina in corsia d'emergenza, il pilota scende, va davanti al cofano a
// guardare il motore che fuma, torna e risale. Metri dal centro dell'auto, secondi; rotScena(t) dà la posa per cgDraw di
// cambiogomma.js (stesso disegno del cambio gomma), null fuori dalla scena.
const ROT_SCENA = { porta: 0.3, cofano: 2.05, giro: 1.45, walkV: 1.3, scende: 0.8, sale: 0.75, guarda: 6.5, z: 1 };   // cofano: davanti al motore, dal lato del marciapiede (non nel fascio dei fari)
function rotScenaDur() { const S = ROT_SCENA, w = Math.abs(S.cofano - S.porta) / S.walkV; return S.scende + w + S.guarda + w + S.sale; }
function rotScena(t) {
  const S = ROT_SCENA, w = Math.abs(S.cofano - S.porta) / S.walkV, ez = (u) => u * u * (3 - 2 * u), cl = (u) => Math.max(0, Math.min(1, u));
  const zDi = (x) => -1 + (1 + S.z) * ez(cl((x - S.giro) / (S.cofano - S.giro)));   // gira intorno al muso: dal lato strada a quello del marciapiede
  if (t < 0) return null;
  if (t < S.scende) { const ing = ez(t / S.scende); return { k: 'out', x: S.porta - ing * 0.26, lato: 'strada', z: -ing, dir: -1, ingresso: ing, u: t / S.scende, fase: 'scende' }; }
  t -= S.scende;
  if (t < w) { const u = ez(t / w), x = S.porta + (S.cofano - S.porta) * u; return { k: 'walk', x, lato: 'strada', z: zDi(x), dir: 1, walk: true, ph: (x - S.porta) / 1.1, u: t / w, fase: 'va' }; }
  t -= w;
  if (t < S.guarda) return { k: 'guarda', x: S.cofano, lato: 'vicino', z: S.z, dir: -1, u: t / S.guarda, fase: 'guarda' };
  t -= S.guarda;
  if (t < w) { const u = ez(t / w), x = S.cofano - (S.cofano - S.porta) * u; return { k: 'walk', x, lato: 'strada', z: zDi(x), dir: -1, walk: true, ph: (S.cofano - x) / 1.1, u: t / w, fase: 'torna' }; }
  t -= w;
  if (t < S.sale) { const ing = ez(1 - t / S.sale); return { k: 'in', x: S.porta - ing * 0.26, lato: 'strada', z: -ing, dir: 1, ingresso: ing, u: t / S.sale, fase: 'sale' }; }
  return null;
}

// il servizio da Nico: si vede nella lista (barra al 100 % = motore sano) e si fa solo col motore rotto
const ROT_SERVIZIO = { id: 'cambiomotore', name: 'Cambio motore', km: 0, price: ROT.cambio.min, note: 'Motore fuso: Nico ne monta uno nuovo, uguale a quello di serie della tua auto. I pezzi di Luca restano tuoi.' };
if (typeof GAME_SERVICES !== 'undefined' && !GAME_SERVICES.some((s) => s.id === ROT_SERVIZIO.id)) GAME_SERVICES.push(ROT_SERVIZIO);

// ---- la partita: rotto, cambio motore e traino
(function rotGioco() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  P.motoreRotto = function () { const m = this.maint ? this.maint() : null; return m && m.rotto ? m.rotto : null; };
  const cv = (g) => { try { return g.sim.estimatePeak().cv || 0; } catch (e) { return 0; } };
  const sc0 = P.serviceCost;
  P.serviceCost = function (id) {
    if (id !== ROT_SERVIZIO.id) return sc0.call(this, id);
    if (this.mode !== 'career') return 0;
    return Math.round(rotCambioPrezzo(cv(this)) * (this.disc ? this.disc() : 1) / 50) * 50;
  };
  const sv0 = P.service;
  P.service = function (id) {
    const m = this.maint();
    if (id === 'motore' && m.rotto) return { ok: false, why: 'Il motore è fuso: la revisione non basta, serve il Cambio motore' };
    if (id !== ROT_SERVIZIO.id) return sv0.call(this, id);
    if (!m.rotto) return { ok: false, why: 'Il motore gira: non c\'è niente da cambiare' };
    const c = this.serviceCost(id);
    if (c > this.s.money) return { ok: false, why: `Il motore nuovo costa € ${c}` };
    this.s.money -= c;
    m.rotto = null; m.cambiomotore = 1; m.testata = 1; m.turbina = 1; m.blocco = 1; m.motore = 1; m.oil = 1;
    if (this.diaAdd) this.diaAdd('auto', 'Motore nuovo da Nico');
    this.say(`Cambio motore${c ? `: − € ${c}` : ''}. Nico: «Questo trattalo bene, eh»`, 'buy');
    return { ok: true };
  };
})();

(function rotBrowser() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  let aggancia = null, rischio = { t: 0, soglia: 0 }, ev = null, last = 0, avviato = false, chiazze = [], tentT = 0, chiestoKey = null;
  const R = () => window.nightRun, rnd = Math.random;
  const coda = [];                                       // suoni da suonare: { k, t }

  function inizia(tipo, game, sim) {
    const m = game.maint();
    ev = { tipo, t: 0, morto: false, fermo: false, detto: false, partT: 0, botto: tipo === 'botto' };
    m.rotto = tipo; m.cambiomotore = 0;
    rischio = { t: 0, soglia: 0 };
    sim.bloccato = tipo === 'botto' || tipo === 'grippato';
    if (tipo !== 'botto') { coda.push({ k: tipo === 'bielle' ? 'battitoVia' : tipo === 'grippato' ? 'grattaVia' : 'fischioVia' }); game.vgThink && game.vgThink(pesca(ROT.frasi.prima[tipo]), true); }
    if (game.statAdd) game.statAdd('motoriFusi');
  }
  const pesca = (a) => a[Math.floor(rnd() * a.length) % a.length];

  function muori(game, sim) {
    ev.morto = true; ev.mortoT = ev.t;
    sim.rotto = true; sim.running = false; sim.stalled = true;
    coda.push({ k: ev.tipo === 'botto' ? 'botto' : ev.tipo === 'bielle' ? 'clonk' : ev.tipo === 'grippato' ? 'blocca' : 'tossisce' });
    if (game.vgThink) game.vgThink(pesca(ROT.frasi.dopo[ev.tipo]), true);
    if (game.diaAdd) game.diaAdd('guasto', { botto: 'Il motore è esploso', bielle: 'Biella fuori: motore fuso', grippato: 'Motore grippato', turbina: 'Turbina esplosa, motore fuso' }[ev.tipo], true);
    // si trascina da solo in corsia d'emergenza (anche da fermo) e si ferma; poi il pilota scende a guardare (v0.308)
    // una fermata della polizia appena cominciata (agente ancora in macchina) aspetta: prima la scena del motore (v0.311)
    { const S = game.pol && game.pol.stop;
      if (S && game.ap && !game.ap.rottura && !game.prompt && (!game.pol.ag || game.pol.ag.ph === 'attesa')) { S.rotto = true; S.partito = false; if (game.pol.ag) { game.pol.ag = null; S.ag = null; } game.ap = null; } }
    if (!game.ap && !game.inside && game.stopAt) {
      game.lane = 0; game.manualT = 0; game.free = false; game.latV = 0;
      game.stopAt(null, () => {});
      const ap = game.ap; ap.enter = true; ap.rottura = true;
      ap.gomma = { i: 0, tl: null, t: 0, go: false, fast: 1, colpo: 0 };         // street2d.js disegna la scena come il cambio gomma
      ap.motore = { t: 0, go: false, fast: 1 };
      ev.scena = true;
      ap.tick = (dt) => {
        if (game.ap !== ap) return;
        game.lane = 0;
        const Z0 = typeof GAME_LANE_Z !== 'undefined' ? GAME_LANE_Z[0] : 6.1;
        if (Math.abs(game.laneZ - Z0) >= 0.08 || Math.abs(sim.v) >= 0.25) return;
        const M = ap.motore; M.go = true; M.t += (dt || 0) * (M.fast || 1);
        if (!M.porta && M.t > 0.1) { M.porta = 1; coda.push({ k: 'portiera' }); }
        if (!M.detto && M.t > rotScenaDur() * 0.45) { M.detto = 1; if (game.vgThink) game.vgThink(pesca(ROT.frasi.guarda), true); }
        if (!M.chiude && M.t > rotScenaDur() - 0.4) { M.chiude = 1; coda.push({ k: 'portiera' }); }
        if (M.t >= rotScenaDur()) { game.ap = null; ev.scenaFatta = true; }
      };
    }
  }

  function chiedi(game) {
    if (game.prompt || game.inside || game.soc || (game.pol && game.pol.stop)) return;   // con la polizia ferma lì, prima lei
    const key = game.car + ':' + (ev ? ev.tipo : 'r');
    if (chiestoKey === key) return; chiestoKey = key;
    game.ask({ kind: 'soccorso', title: 'Il motore è andato', time: 45,
      text: 'Il motore è fuso: non ripartirà. Il carro attrezzi di Nico ti porta in officina, lì si fa il Cambio motore.',
      options: [
        { label: 'Chiama il carro attrezzi (app)', act: () => { if (window.socPre) window.socPre(['traino']); if (window.telefono && window.telefono.show) window.telefono.show('soc'); } },
        { label: 'Resto un attimo qui', act: () => { if (game.vgThink) game.vgThink(pesca(ROT.frasi.fermo), true); } },
      ], onTimeout: () => {} });
  }

  function passo() {
    requestAnimationFrame(passo);
    const r = R(), sim = r && r.sim, game = r && r.game; if (!sim || !game || !game.maint) return;
    const now = performance.now(), dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    if (aggancia) { try { aggancia(); } catch (e) { /* senza scena */ } }   // ogni giro: si aggancia appena cambiogomma.js c'è (una volta sola, _rot)
    if (!avviato) {   // il motorino: col motore rotto dice «clac» o gira a vuoto, e il gioco te lo ricorda
      avviato = true; const ss = sim.setStarter;
      sim.setStarter = function (on) {
        if (on && this.rotto && !this.running && !this.starter) { coda.push({ k: this.bloccato ? 'clac' : 'avaria' }); const t = performance.now(); if (t - tentT > 4000) { tentT = t; const g = R().game; if (g && g.say) g.say(this.bloccato ? 'Il motorino fa solo «clac»: il motore è bloccato. Serve il carro attrezzi' : 'Gira ma non parte: il motore è fuso. Serve il carro attrezzi', 'bad'); } }
        if (on && this.bloccato && this.rotto && !this.running) { this.starter = false; return; }
        return ss.call(this, on);
      };
    }
    const m = game.maint(), rottoOra = m.rotto || null;
    if (!ev || ev.morto) { sim.rotto = !!rottoOra; sim.bloccato = rottoOra === 'botto' || rottoOra === 'grippato'; }
    if (!rottoOra && ev) ev = null;                                           // cambio motore fatto (o cambio d'auto)
    if (!rottoOra) chiestoKey = null;
    // la sequenza in corso
    if (ev && !ev.morto) {
      ev.t += dt;
      const c = rotCopione(ev.tipo, ev.t);
      if (c.morto || !sim.running) muori(game, sim);
      else {
        let pw = c.pw;
        if (c.fase === 'tossisce') pw *= Math.sin(ev.t * 23) * Math.sin(ev.t * 7.3) > 0.2 ? 0.15 : 1;          // colpi persi
        if (c.fase === 'batte') sim.saluteKnock = Math.min(1, (sim.saluteKnock || 0) + 0.5 + 0.5 * (ev.t / ROT.copioni.bielle.muore));
        sim.salutePw = (sim.salutePw ?? 1) * pw;
        if (ev.tipo === 'turbina' && !ev.rotta && ev.t >= ROT.copioni.turbina.rompe) { ev.rotta = true; coda.push({ k: 'turbinaRotta' }); }
      }
    }
    if (ev && ev.morto) {
      ev.t += dt;
      if (!ev.fermo && Math.abs(sim.v) < 0.3) { ev.fermo = true; ev.fermoT = ev.t; }
      if (ev.fermo && (!ev.scena ? ev.t - ev.fermoT > 2.5 : ev.scenaFatta || !(game.ap && game.ap.rottura))) chiedi(game);
    } else if (rottoOra && !ev && Math.abs(sim.v) < 0.3 && sim.ign) chiedi(game);   // rotto da una partita salvata
    // il rischio: solo nel Viaggio, in strada, motore acceso, senza protezione
    if (!ev && !rottoOra && sim.running && game.mode === 'career' && game.s.vg && !game.inside && !game.soc && !game.rulli && window.NightSalute) {
      const tc = (sim.tune && sim.tune.turbo) || {}, prot = NightSalute.prot ? NightSalute.prot().attiva : true;
      const o = rotPasso(rischio, dt, { waterT: sim.waterT, oilT: sim.oilT, egt: sim.egt || 0, turbo: tc.max > 0.05, gas: sim.thr ?? (sim.in && sim.in.thr), rpm: sim.rpm, minimo: sim.P && sim.P.idle, protezione: prot, motore: m.motore, stress: sim.saluteStress || 0, raff: rotRaff(sim.tune, tc.max > 0.05) }, rnd);
      rischio = o.st;
      if (o.rompe) inizia(rotTipo(o.ab, tc.max > 0.05, rnd()), game, sim);
    }
  }

  // ---------------------------------------------------------------- sulla strada: pezzi, fumo, la chiazza d'olio
  if (typeof Street2D !== 'undefined') {
    const S2 = Street2D.prototype, fxc = S2.fxCar, rifl = S2.vitaRiflessi;
    if (fxc) S2.fxCar = function (g, dt, s, game, c) {
      const out = fxc.call(this, g, dt, s, game, c);
      try { if (game && game === (R() && R().game) && !game.inside) rotFx.call(this, g, dt, s, game, c); } catch (e) { /* niente effetto */ }
      return out;
    };
    const PPM = 30;
    function rotFx(g, dt, s, game, c) {
      const { left, SW, k, y0, top, GE, carX, dist } = c, Rn = Math.random, low = this.quality === 'bassa';
      this._rotC = { carX, dist, y0, left, SW, k };
      const mOf = (px) => dist + (px - carX) / PPM, v = Math.abs(s.v || 0);
      const cofX = GE && GE.head ? left + (GE.head[0] - 26) * k : left + SW * 0.72, cofY = GE && GE.head ? top + (GE.head[1] - 4) * k : y0 - 22;
      if (!ev) return;
      const st = this.st;
      // il botto: pezzi di metallo, scintille, vampata, scossa e la scritta
      if (ev.morto && !ev.partT && ev.tipo === 'botto') {
        ev.partT = 1; st.trauma = 1; st.crashJolt = 1.2;
        for (let q = 0; q < (low ? 10 : 26); q++) this.parts.push({ k: 'shard', m: mOf(cofX + (Rn() - 0.5) * 30), y: y0 - 4 - Rn() * 14, vy: -60 - Rn() * 150, dx: v * PPM * 0.5 + (Rn() - 0.5) * 220, life: 1, rate: 0.12 + Rn() * 0.1, gy: y0 - Rn() * 5, col: Rn() < 0.5 ? '#8a8f99' : Rn() < 0.7 ? '#2a2b30' : '#c9ccd2', sz: Rn() < 0.4 ? 2 : 1, layer: q % 3 ? 1 : 0 });
        for (let q = 0; q < (low ? 8 : 22); q++) this.parts.push({ k: 'spark', m: mOf(cofX + (Rn() - 0.5) * 20), y: y0 - 2, vy: -30 - Rn() * 90, dx: v * PPM * 0.5 + (Rn() - 0.5) * 260, life: 1, rate: 1 + Rn(), gy: y0, layer: 1 });
        for (let q = 0; q < (low ? 4 : 10); q++) this.parts.push({ k: 'soot', m: mOf(cofX + (Rn() - 0.5) * 24), y: cofY, vy: -18 - Rn() * 20, dx: v * PPM * 0.2 + (Rn() - 0.5) * 40, r: 5 + Rn() * 5, gr: 22, a: 0.6, life: 1, rate: 0.35 + Rn() * 0.2, v: (Rn() * 3) | 0 });
        if (this.light) this.light(g, cofX, y0 - 8, 70, 30, '#ffb04a', 0.5, 3);
        if (this.comic) this.comic('KA-BOOM!', cofX + 10, cofY - 26, '#ff5a2a', 5, '#2a0a06');
      }
      if (ev.morto && !ev.partT && ev.tipo !== 'botto') {
        ev.partT = 1; st.trauma = Math.max(st.trauma || 0, 0.5);
        if (this.comic) this.comic({ bielle: 'CLONK!', grippato: 'KRRRK!', turbina: 'PFFFF…' }[ev.tipo], cofX + 6, cofY - 20, '#ffd23f', 4, '#1a1206');
      }
      if (ev.tipo === 'turbina' && ev.rotta && !ev.turbFx) {
        ev.turbFx = 1; st.trauma = Math.max(st.trauma || 0, 0.6);
        if (this.comic) this.comic('KRASH!', cofX - 10, cofY - 24, '#c8f0ff', 4, '#06141a');
        for (let q = 0; q < (low ? 8 : 18); q++) this.parts.push({ k: 'shard', m: mOf(cofX + (Rn() - 0.5) * 16), y: cofY + 6, vy: -50 - Rn() * 120, dx: v * PPM * 0.5 + (Rn() - 0.5) * 200, life: 1, rate: 0.14 + Rn() * 0.1, gy: y0 - Rn() * 5, col: Rn() < 0.6 ? '#b8bec8' : '#5a5e66', sz: 1, layer: 1 });
      }
      // fumo: dal cofano (nero col botto, vapore col grippaggio, grigio con le bielle), da dietro con la turbina
      const e = ev.morto ? ev.t - ev.mortoT : 0, dura = ev.morto ? Math.max(0, 1 - e / 14) : 1;
      let tipo = null, n = 0, daDietro = false;
      if (ev.tipo === 'botto' && ev.morto) { tipo = 'soot'; n = 2.2 * dura; }
      else if (ev.tipo === 'grippato') { tipo = 'steam'; n = ev.morto ? 2.4 * dura : 1 + 2 * Math.min(1, ev.t / 3); }
      else if (ev.tipo === 'bielle') { tipo = 'mist'; n = ev.morto ? 1.4 * dura : 0.6 * Math.min(1, ev.t / 5); }
      else if (ev.tipo === 'turbina' && ev.rotta) { tipo = 'mist'; n = ev.morto ? 1.6 * dura : 4.5; daDietro = !ev.morto; }
      if (tipo && n > 0.02) {
        const key = 'eRot'; st[key] = (st[key] || 0) + n * (low ? 5 : 12) * dt;
        let q = 0;
        while (st[key] >= 1 && q++ < 10) {
          st[key] -= 1;
          if (daDietro) this.parts.push({ k: tipo, m: mOf(c.rx - 2), y: c.exY, vy: -6 - Rn() * 6, dx: v * PPM * 0.3 - 20, r: 3 + Rn() * 2, gr: 18, a: 0.5, life: 1, v: (Rn() * 3) | 0 });
          else this.parts.push({ k: tipo, m: mOf(cofX + (Rn() - 0.5) * 22), y: cofY, vy: -14 - Rn() * 12, dx: v * PPM * 0.12 + (Rn() - 0.5) * 10, r: 2.5 + Rn() * 2.5, gr: tipo === 'soot' ? 18 : 14, a: tipo === 'soot' ? 0.5 : 0.4, life: 1, v: (Rn() * 3) | 0 });
        }
        if (st[key] > 2) st[key] = 0;
      }
      // a terra e fermo: comincia la chiazza d'olio sotto il motore
      if (ev.morto && ev.fermo && !ev.chiazza) {
        const C = ROT.copioni[ev.tipo];
        ev.chiazza = { m: mOf(left + SW * 0.66), r: C.chiazza, spande: C.spande, t0: performance.now() / 1000, seme: Math.floor(Rn() * 1000) };
        chiazze.push(ev.chiazza); if (chiazze.length > 3) chiazze.shift();
      }
    }
    // la scena: il pilota che scende a guardare il motore, con lo stesso disegno del cambio gomma (cambiogomma.js)
    // cambiogomma.js si carica dopo: gli agganci si mettono al primo giro, quando ci sono tutti (aggancia())
    aggancia = function () {
    const cgS0 = S2.cgStart, cgT0 = S2.cgStatus;
    if (!cgS0 || cgS0._rot) return;
    S2.cgStart = function (G) {
      const g = R() && R().game, M = g && g.ap && g.ap.motore;
      if (M && G === g.ap.gomma) return M.go ? rotScena(M.t) : null;
      return cgS0.call(this, G);
    };
    S2.cgStart._rot = true;
    if (cgT0) S2.cgStatus = function (g, m, center, y) {
      const gm = R() && R().game; if (!(gm && gm.ap && gm.ap.motore)) return cgT0.call(this, g, m, center, y);
      const text = { scende: 'MOTORE FUSO · SCENDI', va: 'VAI A GUARDARE IL MOTORE', guarda: 'IL MOTORE E ANDATO', torna: 'TORNI IN AUTO', sale: 'RISALI E CHIAMA NICO' }[m.fase] || 'MOTORE FUSO';
      const w = this.textW(text, 1), left = Math.round(center - w / 2 - 10);
      g.fillStyle = 'rgba(22,8,8,.92)'; g.fillRect(left, y, w + 20, 14);
      g.fillStyle = '#ff5a3c'; g.fillRect(left, y + 13, Math.round((w + 20) * Math.min(1, gm.ap.motore.t / rotScenaDur())), 1);
      this.text(g, text, left + 10, y + 4, '#ffe2d6', 1);
    };
    };
    // la chiazza si disegna con i riflessi sull'asfalto: sotto le auto
    if (rifl) S2.vitaRiflessi = function (g, dist, t, bg, dt, s) {
      const out = rifl.apply(this, arguments);
      try { if (chiazze.length && this._rotC && this === (R() && R().view2d)) disegnaChiazze.call(this, g, dist); } catch (e) { /* niente chiazza */ }
      return out;
    };
    function disegnaChiazze(g, dist) {
      const C = this._rotC, now = performance.now() / 1000;
      for (const h of chiazze) {
        const dx = (h.m - dist) * PPM; if (Math.abs(dx) > 900) continue;
        const q = Math.min(1, (now - h.t0) / h.spande), e = 1 - Math.pow(1 - q, 2.2);
        const rx = Math.max(2, h.r * PPM * e), ry = Math.max(1, rx * 0.17), x = C.carX + dx, y = C.y0 + 1;
        let sd = h.seme; const rr = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
        g.save();
        // macchia scura irregolare: un'ellisse grande e quattro lobi
        g.fillStyle = 'rgba(6,6,9,.88)';
        g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
        for (let i = 0; i < 4; i++) { const ox = (rr() - 0.5) * rx * 1.3, oy = (rr() - 0.5) * ry * 0.8, s = 0.35 + rr() * 0.4; g.beginPath(); g.ellipse(x + ox, y + oy, rx * s, ry * s, 0, 0, Math.PI * 2); g.fill(); }
        // la luce dei lampioni che ci si specchia e l'iride dell'olio
        const gr = g.createLinearGradient(x - rx, 0, x + rx, 0);
        gr.addColorStop(0, 'rgba(90,60,160,0)'); gr.addColorStop(0.35, 'rgba(90,70,170,.22)'); gr.addColorStop(0.55, 'rgba(60,150,160,.2)'); gr.addColorStop(0.75, 'rgba(160,120,60,.16)'); gr.addColorStop(1, 'rgba(90,60,160,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(x - rx * 0.1, y - ry * 0.25, rx * 0.7, ry * 0.32, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,240,220,.12)'; g.fillRect(Math.round(x - rx * 0.5), Math.round(y - ry * 0.45), Math.max(2, Math.round(rx * 0.35)), 1);
        g.restore();
      }
    }
  }

  // ---------------------------------------------------------------- i suoni, fatti a codice
  let rumore = null, cont = {}, battT = 0;
  const noise = (c) => {
    if (rumore && rumore.sampleRate === c.sampleRate) return rumore;
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (rumore = b);
  };
  function burst(c, out, t, { dur, vol, type = 'lowpass', f0, f1, q = 0.7, att = 0.002 }) {
    const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  function tono(c, out, t, { f0, f1, dur, vol, type = 'sine', att = 0.003 }) {
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  const anello = (c, out, t, base, vol, dur) => { for (const k of [1, 2.71, 4.4, 6.17, 8.6]) tono(c, out, t, { f0: base * k * (0.97 + Math.random() * 0.06), dur: dur * (0.6 + Math.random() * 0.6), vol: vol / k }); };
  const SUONI = {
    // il botto: colpo basso che scende, schianto, corpo, metallo che risuona, pezzi che cadono, olio che sfrigola
    botto(c, out, t, v) {
      tono(c, out, t, { f0: 85, f1: 26, dur: 1.1, vol: 0.95 * v });
      burst(c, out, t, { dur: 0.7, vol: 1.1 * v, f0: 9000, f1: 400 });
      burst(c, out, t + 0.01, { dur: 1.6, vol: 0.7 * v, type: 'bandpass', f0: 190, q: 1 });
      anello(c, out, t + 0.02, 420, 0.22 * v, 2.2);
      for (let i = 0; i < 16; i++) { const tt = t + 0.12 + Math.random() * 1.4; burst(c, out, tt, { dur: 0.03 + Math.random() * 0.05, vol: (0.05 + Math.random() * 0.12) * v, type: 'bandpass', f0: 2000 + Math.random() * 4000, q: 8 }); }
      const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t + 0.3); g.gain.exponentialRampToValueAtTime(0.09 * v, t + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 5);
      s.connect(hp); hp.connect(g); g.connect(out); s.start(t + 0.3); s.stop(t + 5.1);
    },
    // un colpo di biella
    batt(c, out, t, v) { burst(c, out, t, { dur: 0.05, vol: 0.35 * v, type: 'bandpass', f0: 1050 + Math.random() * 300, q: 5 }); tono(c, out, t, { f0: 360 + Math.random() * 60, dur: 0.08, vol: 0.18 * v, type: 'triangle' }); },
    clonk(c, out, t, v) { tono(c, out, t, { f0: 170, f1: 70, dur: 0.6, vol: 0.7 * v, type: 'triangle' }); burst(c, out, t, { dur: 0.45, vol: 0.6 * v, type: 'bandpass', f0: 700, q: 1.5 }); anello(c, out, t, 300, 0.16 * v, 1.4); SUONI.cola(c, out, t + 0.4, v); },
    blocca(c, out, t, v) { tono(c, out, t, { f0: 110, f1: 40, dur: 0.5, vol: 0.8 * v }); burst(c, out, t, { dur: 0.35, vol: 0.7 * v, f0: 3000, f1: 300 }); anello(c, out, t, 520, 0.1 * v, 0.9); SUONI.cola(c, out, t + 0.3, v); },
    // la turbina che va in pezzi: schianto acuto e frammenti che tintinnano
    turbinaRotta(c, out, t, v) {
      // v0.306 (Luca: «manca il boom»): il BOOM della chiocciola che si apre, poi le schegge
      tono(c, out, t, { f0: 95, f1: 30, dur: 0.9, vol: 0.85 * v });
      burst(c, out, t, { dur: 0.55, vol: 1.0 * v, f0: 7000, f1: 500 });
      burst(c, out, t, { dur: 0.3, vol: 0.9 * v, type: 'highpass', f0: 2500 });
      tono(c, out, t, { f0: 140, f1: 60, dur: 0.35, vol: 0.5 * v });
      for (let i = 0; i < 26; i++) tono(c, out, t + 0.03 + Math.random() * 0.9, { f0: 3000 + Math.random() * 6000, dur: 0.04 + Math.random() * 0.1, vol: (0.03 + Math.random() * 0.07) * v });
      burst(c, out, t + 0.1, { dur: 2.8, vol: 0.18 * v, type: 'bandpass', f0: 900, f1: 500, q: 0.8, att: 0.2 });   // l'aria e l'olio che escono
    },
    // il motore che tossisce e muore
    tossisce(c, out, t, v) { for (let i = 0; i < 4; i++) burst(c, out, t + i * (0.22 + Math.random() * 0.2), { dur: 0.12, vol: (0.5 - i * 0.1) * v, f0: 500, f1: 120 }); SUONI.cola(c, out, t + 1.1, v); },
    // dopo: metallo caldo che ticchetta e qualcosa che sfrigola
    cola(c, out, t, v) { for (let i = 0; i < 9; i++) tono(c, out, t + 0.5 + i * (0.4 + Math.random() * 0.7), { f0: 2400 + Math.random() * 2600, dur: 0.03, vol: 0.03 * v, type: 'square' }); },
    portiera(c, out, t, v) { burst(c, out, t, { dur: 0.12, vol: 0.3 * v, type: 'bandpass', f0: 275, q: 0.85 }); },
    clac(c, out, t, v) { burst(c, out, t, { dur: 0.06, vol: 0.4 * v, type: 'bandpass', f0: 1400, q: 3 }); tono(c, out, t, { f0: 230, f1: 120, dur: 0.12, vol: 0.3 * v, type: 'triangle' }); },
    avaria(c, out, t, v) { for (let i = 0; i < 6; i++) SUONI.batt(c, out, t + 0.15 + i * 0.16, v * 0.7); },
  };
  // i suoni che durano: il battito, lo stridio, il fischio della turbina (chiamato dal giro principale come NightSalute.suono)
  function suono(audio, sim, vol, muto) {
    const c = audio && audio.ctx; if (!c || c.state !== 'running') return;
    const out = audio.comp || c.destination, t = c.currentTime, v = muto ? 0 : vol;
    while (coda.length) { const q = coda.shift(); if (SUONI[q.k] && v > 0) SUONI[q.k](c, out, t + 0.01, v); }
    const vivo = ev && !ev.morto;
    // battito delle bielle: colpi a metà dei giri, sempre più forti
    if (vivo && ev.tipo === 'bielle' && v > 0 && t > battT) {
      const q = Math.min(1, ev.t / ROT.copioni.bielle.muore);
      battT = t + Math.max(0.035, 120 / Math.max(700, sim.rpm || 800)); SUONI.batt(c, out, t, v * (0.35 + 0.9 * q));
    }
    // stridio (grippato) e fischio (turbina): due voci continue che si accendono e si spengono
    const voce = (id, on, crea, aggiorna) => {
      if (on && !cont[id]) cont[id] = crea();
      if (cont[id]) { const n = cont[id]; if (on) aggiorna(n); else { n.g.gain.setTargetAtTime(0.0001, t, 0.05); setTimeout(() => { try { n.stop(); } catch (e) { /* già fermo */ } }, 400); delete cont[id]; } }
    };
    voce('gratta', vivo && ev.tipo === 'grippato' && v > 0, () => {
      const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 9; bp.frequency.value = 1800;
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 140;
      const ws = c.createWaveShaper(); const cu = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cu[i] = Math.tanh(x * 4); } ws.curve = cu;
      const og = c.createGain(); og.gain.value = 0.25; const g = c.createGain(); g.gain.value = 0.0001;
      s.connect(bp); bp.connect(g); o.connect(ws); ws.connect(og); og.connect(g); g.connect(out); s.start(); o.start();
      return { g, bp, o, stop() { s.stop(); o.stop(); } };
    }, (n) => { const q = Math.min(1, ev.t / ROT.copioni.grippato.muore); n.g.gain.setTargetAtTime((0.1 + 0.35 * q) * v, t, 0.08); n.bp.frequency.setTargetAtTime(1400 + 1800 * q + 400 * Math.sin(t * 13), t, 0.03); n.o.frequency.setTargetAtTime(Math.max(45, (sim.rpm || 1000) / 60 * 2), t, 0.05); });
    voce('fischio', vivo && ev.tipo === 'turbina' && !ev.rotta && v > 0, () => {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 2600;
      const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 2600 * 1.5;
      const g = c.createGain(); g.gain.value = 0.0001; const g2 = c.createGain(); g2.gain.value = 0.3;
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); o.start(); o2.start();
      return { g, o, o2, stop() { o.stop(); o2.stop(); } };
    }, (n) => { const q = Math.min(1, ev.t / ROT.copioni.turbina.rompe); const f = 2600 + 6400 * q * q + 120 * Math.sin(t * 31); n.o.frequency.setTargetAtTime(f, t, 0.02); n.o2.frequency.setTargetAtTime(f * 1.5, t, 0.02); n.g.gain.setTargetAtTime((0.04 + 0.14 * q) * v, t, 0.05); });
    // v0.306 (Luca): dopo il boom la turbina mezza esplosa ronza e sferraglia («bzz»): girante storta che striscia
    voce('bzz', vivo && ev.tipo === 'turbina' && ev.rotta && v > 0, () => {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 110;
      const lfo = c.createOscillator(); lfo.frequency.value = 23; const lg = c.createGain(); lg.gain.value = 0.5;
      const am = c.createGain(); am.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain);
      const ws = c.createWaveShaper(); const cu = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cu[i] = Math.tanh(x * 6); } ws.curve = cu;
      const s2 = c.createBufferSource(); s2.buffer = noise(c); s2.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 4;
      const g = c.createGain(); g.gain.value = 0.0001;
      o.connect(ws); ws.connect(am); am.connect(g); s2.connect(bp); bp.connect(g); g.connect(out); o.start(); lfo.start(); s2.start();
      return { g, o, lfo, bp, stop() { o.stop(); lfo.stop(); s2.stop(); } };
    }, (n) => {
      const rpm = Math.max(700, sim.rpm || 800), q = Math.max(0, 1 - (ev.t - ROT.copioni.turbina.rompe) / (ROT.copioni.turbina.muore - ROT.copioni.turbina.rompe));
      n.o.frequency.setTargetAtTime(70 + rpm / 40 + 15 * Math.sin(t * 7), t, 0.03); n.lfo.frequency.setTargetAtTime(14 + rpm / 300, t, 0.05);
      n.bp.frequency.setTargetAtTime(700 + rpm / 6, t, 0.05); n.g.gain.setTargetAtTime((0.12 + 0.18 * q) * v, t, 0.06);
    });
  }

  // U durante la scena la accelera ×3 (prima di cambiogomma.js, che userebbe lo stesso tasto per il cambio gomma)
  window.addEventListener('keydown', (e) => {
    const g = R() && R().game, M = g && g.ap && g.ap.motore;
    if (!M || e.repeat || (e.key !== 'u' && e.key !== 'U')) return;
    e.preventDefault(); e.stopImmediatePropagation(); M.fast = M.fast > 1 ? 1 : 3;
  }, true);

  window.NightRottura = {
    ROT,
    suono,
    provaRischio(t, soglia) { rischio = { t: +t || 0, soglia: +soglia || 0 }; },   // per provare la barra della DIAGNOSI (v0.319)
    get stato() { const g = R() && R().game; return { ev: ev ? { tipo: ev.tipo, t: +ev.t.toFixed(1), morto: ev.morto, fermo: ev.fermo } : null, rotto: g && g.motoreRotto ? g.motoreRotto() : null, rischio: { t: +rischio.t.toFixed(1), soglia: +rischio.soglia.toFixed(1) } }; },
    // prova: rompe subito (tipo a scelta), ripara gratis
    rompi(tipo) { const r = R(); if (!r || !r.sim.running) return 'Accendi il motore prima'; if (ev && !ev.morto) return 'Si sta già rompendo'; inizia(ROT.copioni[tipo] ? tipo : 'botto', r.game, r.sim); return ev.tipo; },
    ripara() { const r = R(); if (!r) return false; const m = r.game.maint(); m.rotto = null; m.cambiomotore = 1; ev = null; r.sim.rotto = false; r.sim.bloccato = false; chiazze = []; return true; },
  };
  requestAnimationFrame(passo);
})();

if (typeof module !== 'undefined') module.exports = { ROT, ROT_SERVIZIO, ROT_SCENA, rotScena, rotScenaDur, rotAbuso, rotTipo, rotPasso, rotRaff, rotCopione, rotCambioPrezzo };
