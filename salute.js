'use strict';
// ============================================================================
//  Night Run · La salute del motore (v0.292, dopo game.js e prima di tachimetro.js)
//  Il calore lo fa sim.js (acqua, olio, collettore/turbina: waterT, oilT, egt); qui si decide quanto è spinto il motore
//  e cosa succede se lo tieni troppo caldo. Leggero, fatto per succedere ogni tanto, alla BeamNG ma in piccolo:
//  - stress (sim.saluteStress): 0 sulle auto di serie o quasi, cresce coi CV in più rispetto a quelli di serie
//    (×2,8 i CV → ~0,9; ×4,9 → ~2). Più stress = acqua, olio e collettore più caldi a manetta (sim.js).
//  - tre componenti con la loro salute (1 nuovo, 0 finito), nello stato dell'auto (game.maint(): testata, turbina,
//    blocco; maint.motore = il peggiore, per il servizio «Revisione motore» da Nico): calano solo quando stai oltre la
//    loro soglia (acqua oltre SAL.acqua.danno, collettore oltre SAL.egt.danno, olio oltre SAL.olio.danno, battito in testa
//    della centralina) e un filo coi km se il motore è molto spinto.
//  - conseguenze leggere: protezione della centralina (meno potenza finché non si raffredda), guarnizione rovinata (acqua
//    più calda, vapore bianco dallo scarico), turbina stanca (meno pressione, fumo scuro), blocco segnato (meno potenza,
//    battito, fumo blu). Il motore non si ferma mai: si ripara da Nico (Revisione motore).
//  - problemi() per il contachilometri (tachimetro.js): cosa sta andando storto e quanto (sev 0-1), il peggiore prima.
//  Funzioni pure provate in test/salute.test.js: salStress, salSev, salProblemi, salDanno.
// ============================================================================
const SAL = {
  stress: { da: 1.15, k: 0.55, max: 2.2 },                 // stress = (CV / CV di serie − da) × k, tra 0 e max
  acqua: { avviso: 104, rosso: 118, danno: 112, tempo: 80 },   // °C; tempo = s per consumare tutta la testata a 15 °C oltre
  olio: { avviso: 122, rosso: 140, danno: 130, tempo: 120 },
  egt: { avviso: 880, rosso: 1020, danno: 950, tempo: 90 },
  protezione: { acqua: 118, olio: 140, egt: 1000, pw: 0.75 },  // oltre una di queste la centralina toglie potenza (pw)
  km: { stress: 0.4, testata: 0.0008, turbina: 0.0012, blocco: 0.0008 },   // usura per km (× stress) sopra stress 0,4
  battito: 1 / 400,                                         // salute del blocco persa al secondo col battito pieno
  servizio: { id: 'motore', name: 'Revisione motore', km: 0, price: 650, note: 'Testata, turbina e blocco: guarnizione, girante, fasce e bronzine nuove.' },
};

// stress del motore dai CV di adesso e da quelli di serie
function salStress(cv, cv0) {
  if (!(cv > 0) || !(cv0 > 0)) return 0;
  return Math.max(0, Math.min(SAL.stress.max, (cv / cv0 - SAL.stress.da) * SAL.stress.k));
}
// gravità 0-1 di una grandezza fra la soglia d'avviso e quella rossa
function salSev(v, avviso, rosso) {
  return Math.max(0, Math.min(1, (v - avviso) / (rosso - avviso)));
}
// salute persa in dt secondi stando a v oltre la soglia di danno (tutta in «tempo» secondi a 15 unità oltre;
// per il collettore la scala è 150 °C)
function salDanno(v, soglia, tempo, scala = 15, dt = 1) {
  return v > soglia ? (v - soglia) / scala * dt / tempo : 0;
}
// i problemi da mostrare: d = { waterT, oilT, egt, oilP, turbo, testata, turbina, blocco, olioVecchio, protezione }
// torna [{ id, sev }] col peggiore prima (solo quelli con sev > 0)
function salProblemi(d) {
  const p = [];
  const add = (id, sev) => { if (sev > 0.01) p.push({ id, sev: Math.min(1, sev) }); };
  add('acqua', Math.max(salSev(d.waterT, SAL.acqua.avviso, SAL.acqua.rosso), (d.testata ?? 1) < 0.5 ? 0.35 + (0.5 - d.testata) : 0));
  add('olioT', salSev(d.oilT, SAL.olio.avviso, SAL.olio.rosso));
  add('egt', Math.max(salSev(d.egt, SAL.egt.avviso, SAL.egt.rosso), d.turbo && (d.turbina ?? 1) < 0.5 ? 0.35 + (0.5 - d.turbina) : 0));
  add('oilP', Math.max(d.olioVecchio ? 0.5 : 0, (d.blocco ?? 1) < 0.5 ? 0.35 + (0.5 - d.blocco) : 0));
  p.sort((a, b) => b.sev - a.sev);
  return p;
}

// il servizio «Revisione motore» da Nico (game.service lo gestisce: maint.motore = la salute peggiore)
if (typeof GAME_SERVICES !== 'undefined' && !GAME_SERVICES.some((s) => s.id === SAL.servizio.id)) GAME_SERVICES.push(SAL.servizio);

(function saluteGioco() {
  if (typeof window === 'undefined') return;
  const cv0Cache = {};
  let cvKey = '', cvNow = 0, odoPrima = null, prot = 0, msgT = {}, problemiUltimi = [], fumo = null, last = 0;

  // CV di serie dell'auto: catalogo coi primi pezzi di ogni reparto, su una simulazione a parte (una volta per auto)
  function cvSerie(car) {
    if (cv0Cache[car]) return cv0Cache[car];
    try {
      const c = CARS[car]; if (!c || !c.tuning || typeof c.params !== 'function') return 0;
      const sel = {}; for (const k of Object.keys(c.tuning)) sel[k] = c.tuning[k].items[0].id;
      const s = new SupraSim(); if (c.P) s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim);
      return (cv0Cache[car] = s.estimatePeak().cv || 0);
    } catch (e) { return 0; }
  }
  const avvisa = (id, testo, ogni = 60) => {
    const t = performance.now() / 1000; if (t - (msgT[id] || -1e9) < ogni) return;
    msgT[id] = t; const g = window.nightRun && window.nightRun.game; if (g && g.say) g.say(testo, 'info');
  };

  function passo() {
    requestAnimationFrame(passo);
    const R = window.nightRun, sim = R && R.sim, game = R && R.game; if (!sim || !game || !game.maint) return;
    const now = performance.now(), dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    const m = game.maint();
    for (const k of ['testata', 'turbina', 'blocco']) if (typeof m[k] !== 'number') m[k] = 1;
    if (typeof m.motore !== 'number') m.motore = Math.min(m.testata, m.turbina, m.blocco);
    // stress: ricalcolato solo quando cambiano i pezzi
    const tn = sim.tune || {}, tc = tn.turbo || {};
    const key = [game.car, tn.pw, tc.max, sim.P && sim.P.limiter, sim.extraPw, tn.boostK].join('|');
    if (key !== cvKey) { cvKey = key; try { cvNow = sim.estimatePeak().cv; } catch (e) { cvNow = 0; } }
    const stress = salStress(cvNow, cvSerie(game.car)), turbo = !!(tc.max > 0.05);
    sim.saluteStress = stress;
    if (!sim.running || !(dt > 0)) { sim.salutePw = sim.salutePw ?? 1; return; }
    // componenti: calano solo oltre la soglia (e un filo coi km se molto spinto)
    m.testata = Math.max(0, m.testata - salDanno(sim.waterT, SAL.acqua.danno, SAL.acqua.tempo, 15, dt));
    m.blocco = Math.max(0, m.blocco - salDanno(sim.oilT, SAL.olio.danno, SAL.olio.tempo, 15, dt) - (tn.knock || 0) * (sim.thr > 0.6 && sim.rpm > 2500 ? 1 : 0) * SAL.battito * dt);
    if (turbo) m.turbina = Math.max(0, m.turbina - salDanno(sim.egt || 0, SAL.egt.danno, SAL.egt.tempo, 150, dt));
    const odo = game.odo || 0;
    if (odoPrima !== null && odo > odoPrima && odo - odoPrima < 1 && stress > SAL.km.stress) {
      const km = (odo - odoPrima) * stress;
      m.testata = Math.max(0, m.testata - km * SAL.km.testata); m.blocco = Math.max(0, m.blocco - km * SAL.km.blocco);
      if (turbo) m.turbina = Math.max(0, m.turbina - km * SAL.km.turbina);
    }
    odoPrima = odo;
    m.motore = Math.min(m.testata, m.blocco, turbo ? m.turbina : 1);
    // protezione: la centralina toglie potenza finché non si raffredda (con un po' d'isteresi)
    const P = SAL.protezione, caldo = sim.waterT > P.acqua || sim.oilT > P.olio || (turbo && (sim.egt || 0) > P.egt);
    const fresco = sim.waterT < P.acqua - 6 && sim.oilT < P.olio - 8 && (!turbo || (sim.egt || 0) < P.egt - 80);
    if (caldo) prot = 1; else if (fresco) prot = 0;
    // conseguenze permanenti (leggere) e protezione
    const pwDanni = (0.95 + 0.05 * Math.min(1, m.testata / 0.5)) * (0.85 + 0.15 * Math.min(1, m.blocco / 0.5));
    const pwT = pwDanni * (prot ? P.pw : 1);
    sim.salutePw = (sim.salutePw ?? 1) + (pwT - (sim.salutePw ?? 1)) * Math.min(1, dt * 1.5);
    sim.saluteBoostK = turbo ? 0.7 + 0.3 * Math.min(1, m.turbina / 0.5) : 1;
    sim.saluteAcqua = m.testata < 0.5 ? (0.5 - m.testata) * 24 : 0;
    sim.saluteKnock = m.blocco < 0.5 ? (0.5 - m.blocco) * 0.8 : 0;
    fumo = m.testata < 0.35 ? { tipo: 'steam', n: 0.6 + (0.35 - m.testata) * 3 } : m.blocco < 0.3 ? { tipo: 'mist', n: 0.5 + (0.3 - m.blocco) * 3 } : turbo && m.turbina < 0.3 ? { tipo: 'soot', n: 0.4 + (0.3 - m.turbina) * 2 } : null;
    // problemi per il contachilometri e avvisi a voce (rari)
    problemiUltimi = salProblemi({ waterT: sim.waterT, oilT: sim.oilT, egt: sim.egt || 0, turbo, testata: m.testata, turbina: m.turbina, blocco: m.blocco, olioVecchio: (m.oil ?? 1) < 0.12 });
    if (sim.waterT > SAL.acqua.avviso + 4) avvisa('acqua', 'L\'acqua sta salendo: molla un po\' il gas');
    if (turbo && (sim.egt || 0) > SAL.egt.avviso + 40) avvisa('egt', 'Turbina rovente: il collettore è al limite');
    else if (!turbo && (sim.egt || 0) > SAL.egt.avviso) avvisa('egt', 'Collettori di scarico roventi');
    if (sim.oilT > SAL.olio.avviso + 4) avvisa('olio', 'Olio bollente: il motore soffre');
    if (prot) avvisa('prot', 'Protezione motore: la centralina toglie potenza finché non si raffredda', 40);
    if (m.testata < 0.5) avvisa('testata', 'La guarnizione della testa non tiene più: Revisione motore da Nico', 300);
    if (turbo && m.turbina < 0.5) avvisa('turbina', 'La turbina è stanca: spinge meno. Revisione motore da Nico', 300);
    if (m.blocco < 0.5) avvisa('blocco', 'Il motore batte: fasce e bronzine da rifare. Revisione motore da Nico', 300);
  }
  window.NightSalute = {
    SAL,
    problemi: () => problemiUltimi,
    get fumo() { return fumo; },
    get protezione() { return !!prot; },
    stato() { const g = window.nightRun && window.nightRun.game, m = g && g.maint ? g.maint() : {}; return { testata: m.testata ?? 1, turbina: m.turbina ?? 1, blocco: m.blocco ?? 1, stress: (window.nightRun && window.nightRun.sim && window.nightRun.sim.saluteStress) || 0 }; },
  };
  requestAnimationFrame(passo);
})();

if (typeof module !== 'undefined') module.exports = { SAL, salStress, salSev, salDanno, salProblemi };
