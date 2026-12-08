'use strict';
// ============================================================================
//  Night Run · La frizione che si consuma (v0.320, punto 1 del piano delle rotture di Luca; dopo benzina.js)
//  Prima la frizione che non reggeva la coppia slittava gratis per sempre. Ora ha una vita (carState().maint.friz, 1 = nuova):
//  - si consuma con l'energia dello slittamento (coppia trasmessa × differenza di giri tra motore e cambio), solo in marcia,
//    a gas aperto e fuori dalle cambiate; le partenze da fermo pesano poco (FRIZ.partenza);
//  - fino al 60 % non si sente; sotto regge sempre meno coppia (sim.frizK su sim.js: cap della frizione), quindi slitta di più
//    e si consuma ancora più in fretta: puzza di bruciato, fumo da sotto, poi quasi non tira più (FRIZ.minCap);
//  - si cambia da Nico (servizio «Frizione nuova») o montando un'altra frizione da Luca (cambia la coppia che regge: torna nuova).
//  DIAGNOSI: P0810 (diagnosi.js legge NightFrizione.vita). Sviluppatori: «Consuma la frizione» / «Frizione nuova».
//  Pure: frizCap, frizPasso. Test in test/frizione_usura.test.js.
// ============================================================================
const FRIZ = {
  energia: 9000,              // kJ di slittamento che consumano una frizione nuova (V40 da 467 CV con la frizione di serie: ~2 minuti a gas pieno)
  sente: 0.6,                 // sopra questa vita regge come nuova
  minCap: 0.3,                // a vita zero regge il 30 % della coppia
  slitta: 150,                // giri di differenza oltre cui conta come slittamento
  partenza: 0.25,             // sotto i 4 m/s (partenze) consuma un quarto
  dopoCambio: 0.6,            // s dopo una cambiata in cui non conta (innesto normale)
  avvisi: [0.5, 0.25, 0.08],  // soglie dei messaggi
  puzza: 25,                  // kW di slittamento oltre cui si sente la puzza e, consumata, esce fumo
  servizio: { id: 'friz', name: 'Frizione nuova', km: 0, price: 380, note: 'Disco, spingidisco e reggispinta nuovi: la frizione torna a reggere tutta la coppia per cui è fatta.' },
};
// quanta coppia regge (× quella del pezzo) con questa vita
function frizCap(vita) {
  const v = Math.max(0, Math.min(1, vita ?? 1));
  return v >= FRIZ.sente ? 1 : FRIZ.minCap + (1 - FRIZ.minCap) * (v / FRIZ.sente);
}
// un passo: kW di slittamento → nuova vita
function frizPasso(vita, kw, dt) { return Math.max(0, (vita ?? 1) - Math.max(0, kw) * dt / FRIZ.energia); }

if (typeof GAME_SERVICES !== 'undefined' && !GAME_SERVICES.some((s) => s.id === FRIZ.servizio.id)) GAME_SERVICES.push(FRIZ.servizio);

(function frizioneGioco() {
  if (typeof window === 'undefined') return;
  const R = () => window.nightRun, G = () => R() && R().game;
  let cambioT = 0, gearPrima = 0, kwOra = 0, fumoAcc = 0, avvisoT = 0;
  const m = () => { const g = G(); if (!g || !g.maint) return null; const x = g.maint(); if (x.friz === undefined) x.friz = 1; return x; };
  function passo(dt) {
    const r = R(), g = G(), sim = r && r.sim; if (!g || !sim || !sim.P) return;
    const M = m(); if (!M) return;
    const cs = g.carState ? g.carState() : {};
    // frizione nuova montata da Luca (o swap che la cambia): torna nuova
    if (cs.frizCap !== sim.P.clutchMax) { if (cs.frizCap !== undefined) M.friz = 1; cs.frizCap = sim.P.clutchMax; }
    sim.frizK = frizCap(M.friz);
    if (sim.gear !== gearPrima) { cambioT = FRIZ.dopoCambio; gearPrima = sim.gear; }
    cambioT = Math.max(0, cambioT - dt);
    kwOra = 0;
    if (sim.running && sim.gear >= 1 && !sim.shiftSeq && cambioT <= 0 && (sim.clutch ?? 0) < 0.1 && !(g.inside && !g.rulli)) {
      const wi = Math.abs(sim.wo * sim.ratio(sim.gear)), we = sim.rpm / 9.5493, d = we - wi;
      if (d * 9.5493 > FRIZ.slitta && (sim.in ? sim.in.thr : 0) > 0.3) {
        kwOra = Math.abs(sim.Tc || 0) * d / 1000 * (Math.abs(sim.v) < 4 ? FRIZ.partenza : 1);
        const prima = M.friz;
        if (!(window.NightDev && NightDev.dev && NightDev.dev.indistruttibile)) M.friz = frizPasso(M.friz, kwOra, dt);
        for (const s of FRIZ.avvisi) if (prima > s && M.friz <= s) avviso(s);
      }
    }
    avvisoT = Math.max(0, avvisoT - dt);
    if (kwOra > FRIZ.puzza && M.friz < FRIZ.sente && avvisoT <= 0) { avvisoT = 60; g.say && g.say('Puzza di frizione bruciata: slitta e si sta consumando', 'warn'); }
  }
  function avviso(s) {
    const g = G(); if (!g) return;
    const pc = Math.round(s * 100);
    if (s <= FRIZ.avvisi[2]) {
      g.say && g.say('La frizione è bruciata: quasi non tira più. Da Nico: Frizione nuova', 'bad');
      if (g.diaAdd) try { g.diaAdd('frizione', 'Frizione bruciata: slittava troppo', false); } catch (e) { /* diario non pronto */ }
    } else g.say && g.say(`Frizione al ${pc} %: ${s <= FRIZ.avvisi[1] ? 'slitta sempre di più, cambiala presto (Nico)' : 'comincia a sentirsi, non farla slittare'}`, 'warn');
  }
  // fumo da sotto l'auto quando una frizione già consumata slitta forte
  if (typeof Street2D !== 'undefined') {
    const S2 = Street2D.prototype, fxc = S2.fxCar;
    if (fxc) S2.fxCar = function (g, dt, s, game, c) {
      const ret = fxc.call(this, g, dt, s, game, c);
      try {
        const M = game && game.maint ? game.maint() : null;
        if (M && kwOra > FRIZ.puzza && (M.friz ?? 1) < FRIZ.sente && !(game.inside) && this.quality !== 'bassa' && c && c.GE) {
          const { left, k, y0, carX, dist, SW } = c, PPMv = typeof PPM !== 'undefined' ? PPM : 30, R = Math.random, v = Math.abs(s.v || 0);
          fumoAcc = Math.min(3, fumoAcc + dt * Math.min(8, kwOra / 12) * (1.4 - (M.friz ?? 1)));
          while (fumoAcc >= 1) {
            fumoAcc -= 1; const x = left + SW * (0.45 + R() * 0.2);
            this.parts.push({ k: 'tyre', m: dist + (x - carX) / PPMv, y: y0 - 1 - R() * 3, dx: v * PPMv * 0.05 - (20 + R() * 30), vy: -(3 + R() * 7), r: 4 + R() * 3, gr: 12 + R() * 6, life: 1, rate: 0.6 + R() * 0.3, a: 0.32, layer: 1, v: (R() * 3) | 0 });
          }
        }
      } catch (e) { /* niente fumo */ }
      return ret;
    };
  }
  let last = 0;
  (function giro(t) { const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t; try { passo(dt); } catch (e) { /* partita non pronta */ } requestAnimationFrame(giro); })(0);
  window.NightFrizione = {
    FRIZ,
    get vita() { const M = m(); return M ? M.friz : 1; },
    get slitta() { return kwOra; },
    consuma(v) { const M = m(); if (M) M.friz = Math.max(0, Math.min(1, v ?? 0.2)); return M ? M.friz : null; },
    nuova() { const M = m(); if (M) M.friz = 1; return !!M; },
  };
})();

if (typeof module !== 'undefined') module.exports = { FRIZ, frizCap, frizPasso };
