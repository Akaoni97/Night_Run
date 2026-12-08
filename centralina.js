// ============================================================================
//  Night Run · Centralina programmabile (v0.260, chiesto da Luca)
// ----------------------------------------------------------------------------
//  La centralina non è più solo un pezzo da comprare: da Luca Tuning si programma. Tre parti:
//   1. Mappa motore: miscela, anticipo, pressione del turbo, fasatura delle camme, scoppi in rilascio. Ogni regolazione
//      dice subito quanti CV e Nm dà o toglie, e quanto rischia (affidabilità, temperatura, consumo). Fisica vera un po'
//      romanzata: la miscela magra e l'anticipo spingono finché non arriva il battito in testa, poi la centralina toglie.
//   2. Limitatore a ritmo: il limitatore taglia seguendo una sequenza di 16 passi (taglio / scoppio) a un tempo scelto,
//      come ai raduni dove il limitatore «suona». Melodie pronte o a mano, anche al launch. Serve il taglio d'accensione.
//   3. Acquisto delle centraline (gli stessi pezzi del reparto Centralina): si comprano e si montano qui.
//  Più la centralina è seria, più cose si possono toccare: originale niente, rimappatura le basi, stand-alone tutto, pop & bang
//  anche gli scoppi (livello = posizione nel catalogo `ecu` dell'auto).
//
//  Stato per partita: game.s.ecu[auto] = { mix, adv, boost, vvt, pop, rit: { on, passi: '1010…', ms, dove } }. Tutto a zero
//  (o assente) = l'auto va esattamente come prima (regola del progetto: Supra e V40 di serie intatte).
//  Parte pura (test/centralina.test.js): ECU_PAR, ECU_MAPPE, ECU_RITMI, ecuLivello, ecuRange, ecuNorm, ecuEffetti, ecuApplica,
//  ecuRitmo. Agganci: NightCentralina.applica(TP, game, carId) in applySettings di index.html (prima di sim.setTune),
//  NightCentralina.html(ctx) / click / input nella scheda Centralina di officina.js; sim.js legge P.limSeq, tune.knock,
//  tune.fuelK, tune.heat.
// ============================================================================

// i parametri della mappa: passi interi, 0 = di serie. liv = livello di centralina che serve (1 rimappatura, 2 stand-alone, 3 pop & bang)
const ECU_PAR = [
  { id: 'mix', nome: 'Miscela', sx: 'Ricca', dx: 'Magra', min: -3, max: 3, liv: 1,
    spiega: 'Quanta benzina entra a ogni scoppio. Magra spinge di più ma scalda; ricca è più sicura e beve di più.' },
  { id: 'adv', nome: 'Anticipo', sx: 'Prudente', dx: 'Aggressivo', min: -3, max: 4, liv: 1, unita: '°', passo: 2,
    spiega: 'Quando scocca la scintilla. Più anticipo dà più coppia, fino al battito in testa: lì la centralina toglie e perdi.' },
  { id: 'boost', nome: 'Pressione turbo', sx: 'Morbida', dx: 'Cattiva', min: -4, max: 2, liv: 1, turbo: true, unita: '%', passo: 5,
    spiega: 'Quanta pressione lasci al turbo rispetto al massimo che reggono centralina e benzina. Oltre il 100 % è sovrapressione.' },
  { id: 'vvt', nome: 'Fasatura camme', sx: 'Coppia in basso', dx: 'Allungo', min: -3, max: 3, liv: 2,
    spiega: 'Sposta dove il motore spinge: in basso per uscire forte dalle curve, in alto per tirare fino al limitatore.' },
  { id: 'pop', nome: 'Scoppi in rilascio', sx: 'Spenti', dx: 'Folli', min: -2, max: 2, liv: 3, pop: true,
    spiega: 'Benzina e anticipo ritardato quando molli: quanto scoppia e fiammeggia lo scarico. Niente potenza in più.' },
];
// fin dove si arriva con la rimappatura (liv 1); la stand-alone sblocca tutta la corsa
const ECU_RIMAP = { mix: [-3, 2], adv: [-3, 2], boost: [-4, 0] };
// mappe pronte: un tocco e sono tutte le manopole insieme
const ECU_MAPPE = [
  { id: 'serie', nome: 'Di serie', nota: 'Tutto come esce dalla fabbrica.', v: { mix: 0, adv: 0, boost: 0, vvt: 0, pop: 0 } },
  { id: 'eco', nome: 'Eco', nota: 'Miscela un filo magra, turbo morbido: consuma meno, spinge un po\' meno.', v: { mix: 1, adv: 1, boost: -3, vvt: -1, pop: -2 } },
  { id: 'strada', nome: 'Strada', nota: 'Più pronta in basso, sempre affidabile. Quella da tutti i giorni.', v: { mix: 1, adv: 1, boost: 0, vvt: -1, pop: 0 } },
  { id: 'pista', nome: 'Pista', nota: 'Tutto per i cavalli in alto, al limite del sicuro.', v: { mix: 1, adv: 2, boost: 1, vvt: 1, pop: 1 } },
  { id: 'show', nome: 'Raduno', nota: 'Scoppi al massimo e miscela ricca per tenere fresco il motore.', v: { mix: -1, adv: 0, boost: 0, vvt: 0, pop: 2 } },
];
// melodie del limitatore: 16 passi, 0 = il motore spinge, 1 = colpo (taglio d'accensione, scoppio secco), 2 = BOTTO (accento: taglio
// più lungo, scoppio grosso e basso). ms = durata di un passo, sw = swing (i passi dispari arrivano più tardi: 0 dritto, 0,33 shuffle).
// v0.272: accenti e swing per dare musica al limitatore (prima tutti i colpi uguali e due colpi di fila erano un taglio solo)
const ECU_RITMI = [
  { id: 'mitraglia', nome: 'Mitragliatrice', passi: '2111211121112111', ms: 42, sw: 0, nota: 'TA-ta-ta-ta fitto, l\'accento su ogni battuta.' },
  { id: 'galoppo', nome: 'Galoppo', passi: '2011201120112011', ms: 55, sw: 0, nota: 'TAM-ta-ta, TAM-ta-ta: il cavallo che parte.' },
  { id: 'cuore', nome: 'Battito', passi: '1200000012000000', ms: 70, sw: 0, nota: 'tu-TUM… tu-TUM. Da fermo fa paura.' },
  { id: 'tamburo', nome: 'Cassa e rullata', passi: '2000100020001112', ms: 50, sw: 0, nota: 'Cassa dritta in quattro e la rullata che rientra.' },
  { id: 'dembow', nome: 'Reggaeton', passi: '2001201020012010', ms: 75, sw: 0, nota: 'BUM-ta-BUM-ta: il dembow del raduno.' },
  { id: 'clave', nome: 'Clave', passi: '2002002000202000', ms: 60, sw: 0, nota: 'Tre e due, il giro latino: tre botti, pausa, due.' },
  { id: 'shuffle', nome: 'Shuffle', passi: '2010201020102012', ms: 55, sw: 0.33, nota: 'Ondeggia: i colpi in levare arrivano in ritardo.' },
  { id: 'trap', nome: 'Trap', passi: '2001011120010111', ms: 38, sw: 0, nota: 'Botto grosso e raffiche fitte come un charleston.' },
  { id: 'rally', nome: 'Anti-lag', passi: '2101101211010110', ms: 40, sw: 0.1, nota: 'Sporco e irregolare, da prova speciale.' },
  { id: 'stomp', nome: 'Stomp', passi: '1010200010102000', ms: 75, sw: 0, nota: 'Pum-pum-BAM, pum-pum-BAM: lo stadio.' },
  { id: 'morse', nome: 'S.O.S.', passi: '1010102002002000', ms: 55, sw: 0, nota: 'Tre corti, tre lunghi… lo capisce solo chi sa.' },
];
const ECU_SWING = [[0, 'Dritto'], [0.15, 'Morbido'], [0.33, 'Shuffle']];
const ECU = {
  passi: 16, msMin: 25, msMax: 160,     // tempo di un passo del ritmo (v0.272: fino a 160 ms per i giri lenti)
  sicurezza: 280,                       // giri sopra il limitatore (o il launch) dove taglia comunque: il motore non si stacca
  zona: 180,                            // il ritmo comincia sotto il limitatore di tanti giri
};

// livello della centralina montata: 0 originale, 1 rimappatura, 2 stand-alone, 3 pop & bang (posizione nel catalogo dell'auto)
function ecuLivello(T, sel) {
  const c = T && T.ecu; if (!c || !c.items) return 0;
  const id = (sel || {}).ecu, i = Math.max(0, c.items.findIndex((x) => x.id === id));
  const it = c.items[i] || {};
  if (it.sim && it.sim.pops) return 3;
  return Math.min(i, 2);
}
// corsa di un parametro con questa centralina e quest'auto (null = non si tocca)
function ecuRange(p, liv, info) {
  const P = typeof p === 'string' ? ECU_PAR.find((q) => q.id === p) : p;
  if (!P || liv < P.liv) return null;
  if (P.turbo && !(info && info.turbo)) return null;
  if (P.pop && (info && info.diesel)) return null;
  if (info && info.diesel && (P.id === 'mix' || P.id === 'adv')) return liv >= 1 ? { min: -2, max: 2 } : null;   // sul diesel: «gasolio» e «anticipo d'iniezione», corsa più corta
  if (liv === 1 && ECU_RIMAP[P.id]) return { min: ECU_RIMAP[P.id][0], max: ECU_RIMAP[P.id][1] };
  return { min: P.min, max: P.max };
}
// mappa ripulita: solo numeri interi nella corsa permessa
function ecuNorm(m, liv, info) {
  const o = {};
  for (const P of ECU_PAR) {
    const r = ecuRange(P, liv, info), v = Math.round(+((m || {})[P.id]) || 0);
    o[P.id] = r ? Math.max(r.min, Math.min(r.max, v)) : 0;
  }
  return o;
}
// cosa fa la mappa: moltiplicatori per la fisica e i numeri per il giocatore
//  pw = potenza, camLow/camHigh = coppia in basso e in alto, boostK = pressione, knock 0-1 = battito in testa, heat = calore,
//  fuelK = consumo, rischio 0-2 (sopra 1 rosso), popK = scoppi
function ecuEffetti(m, info) {
  m = m || {}; info = info || {};
  const mix = m.mix || 0, adv = m.adv || 0, b = info.turbo ? (m.boost || 0) : 0, vvt = m.vvt || 0, pop = m.pop || 0;
  // miscela: verso il magro qualche cavallo (fino al +2,4 %), verso il ricco ne perdi un poco
  const mixP = mix > 0 ? [0, 0.012, 0.02, 0.024][mix] : 0.012 * mix;
  // anticipo: +0,9 % a passo finché regge; il limite scende col turbo e con la pressione, sale con la miscela ricca
  const lim = (info.turbo ? 2.5 : 3) - 0.5 * Math.max(0, b) + 0.5 * Math.max(0, -mix) - 0.5 * Math.max(0, mix - 1);
  const oltre = Math.max(0, adv - lim);
  const advP = 0.009 * Math.min(adv, lim) - 0.025 * oltre;
  const knock = Math.max(0, Math.min(1, oltre / 2 + 0.35 * Math.max(0, mix - 2) + (info.turbo ? 0.25 * Math.max(0, b - 1) : 0)));
  const rischio = Math.max(0, 0.17 * Math.max(0, mix) - 0.07 * Math.max(0, -mix) + 0.1 * Math.max(0, adv) + 0.3 * oltre + 0.2 * Math.max(0, b) - 0.04 * Math.max(0, -b) + 0.04 * Math.abs(vvt));
  return {
    pw: (1 + mixP) * (1 + advP) * (1 - 0.06 * knock),
    boostK: 1 + 0.05 * b,
    camLow: vvt > 0 ? 1 - 0.025 * vvt : 1 + 0.03 * -vvt,
    camHigh: vvt > 0 ? 1 + 0.018 * vvt : 1 - 0.025 * -vvt,
    knock, heat: Math.min(2, rischio) * 0.5, fuelK: Math.max(0.8, 1 - 0.04 * mix + 0.012 * Math.max(0, adv) + 0.05 * Math.max(0, b)),
    rischio: Math.min(2, rischio), limAnticipo: lim,
    popK: [0, 0.55, 1, 1.4, 1.9][pop + 2], popOn: pop > -2,
  };
}
// applica la mappa ai parametri della fisica e del suono (TP = { sim, dsp } di tuningParams). Mappa vuota = niente cambia
function ecuApplica(TP, m, info) {
  if (!TP || !TP.sim) return TP;
  const e = ecuEffetti(m, info), s = TP.sim, neutra = !m || ECU_PAR.every((P) => !(m[P.id] | 0));
  if (neutra) return TP;
  s.pw = (s.pw || 1) * e.pw;
  s.camLow = (s.camLow ?? 1) * e.camLow; s.camHigh = (s.camHigh ?? 1) * e.camHigh;
  if (s.turbo && s.turbo.max > 0 && e.boostK !== 1) { s.turbo = Object.assign({}, s.turbo, { max: s.turbo.max * e.boostK }); if (s.turbo.cap > 0) s.turbo.cap *= e.boostK; }
  s.knock = e.knock; s.fuelK = e.fuelK; s.heat = e.heat;
  if (s.ecuPops && !e.popOn) s.ecuPops = false;
  s.ecuPopK = e.popK;
  return TP;
}
// il ritmo del limitatore per la fisica: { passi: [2,0,1,…], ms, sw, lim, lch } o null (spento, o senza taglio d'accensione)
const ECU_PASSI_RE = /^[012]{16}$/;
function ecuRitmo(r, spark) {
  if (!r || !r.on || !spark) return null;
  const p = String(r.passi || '').replace(/[^012]/g, '').slice(0, ECU.passi);
  if (p.length < 2 || !/[12]/.test(p)) return null;
  const ms = Math.max(ECU.msMin, Math.min(ECU.msMax, Math.round(+r.ms || 50)));
  const sw = Math.max(0, Math.min(0.45, +r.sw || 0));
  return { passi: p.split('').map(Number), ms, sw, lim: r.dove !== 'launch', lch: r.dove !== 'lim' };
}
// anteprima: quando suona ogni passo (secondi dall'inizio), con lo swing; stessa regola di seqPasso in sim.js e dsp.js
function ecuTempi(n, ms, sw) { const t = [], m = ms / 1000; for (let k = 0; k < n; k++) t.push(Math.floor(k / 2) * 2 * m + (k % 2 ? m * (1 + (sw || 0)) : 0)); return t; }

const NightCentralina = (() => {
  const base = {};                                                   // auto → parametri della fisica prima della mappa (per i CV in anteprima)
  const st = (g, car) => { g.s.ecu = g.s.ecu || {}; return (g.s.ecu[car] = g.s.ecu[car] || {}); };
  const info0 = (g, TP) => ({ turbo: !!(TP && TP.sim && TP.sim.turbo && TP.sim.turbo.max > 0 && !TP.sim.turbo.sc), diesel: !!(TP && TP.dsp && TP.dsp.voice && TP.dsp.voice.diesel) });
  let infoNow = {}, livNow = 0;

  // applySettings: TP appena calcolato, prima di sim.setTune
  function applica(TP, g, car, sel) {
    if (!TP || !g || !g.s) return TP;
    const T = typeof TUNING !== 'undefined' ? TUNING : null; sel = sel || (window.nightRun && nightRun.sel) || {};
    livNow = ecuLivello(T, sel); infoNow = info0(g, TP);
    base[car] = JSON.parse(JSON.stringify(TP.sim));
    const s = st(g, car), m = ecuNorm(s, livNow, infoNow);
    return ecuApplica(TP, m, infoNow);
  }
  // limitatore a ritmo per la fisica (chiamata in applySettings dopo sim.setTune)
  function ritmo(g, car, sim) { const s = g && g.s && g.s.ecu && g.s.ecu[car]; return ecuRitmo(s && s.rit, !!(sim && sim.tune && sim.tune.sparkCut)); }
  // CV e Nm con una mappa (fisica usa e getta, stesso calcolo del banco)
  function picco(ctx, m) {
    const car = ctx.game.car, B = base[car]; if (!B) return null;
    try {
      const TP = { sim: JSON.parse(JSON.stringify(B)), dsp: {} }; ecuApplica(TP, ecuNorm(m, livNow, infoNow), infoNow);
      const s = new SupraSim(); s.setCar(car === 'supra' ? null : Object.assign({}, ctx.sim.P)); s.setTune(TP.sim);
      const r = s.estimatePeak(), tn = s.tune, tc = tn.turbo || {}, rpm = 3000;          // e la coppia in basso, a 3.000 giri (stesso calcolo di estimatePeak)
      const frac = tc.twin ? SIM_SS(tc.a, tc.b, rpm) * 0.6 + 0.4 * SIM_SS(3800, 4400, rpm) : Math.pow(SIM_SS(tc.a, tc.b, rpm), 1.3);
      const bo = (tc.max > 0 ? s.boostTop(tc) : 0) * Math.min(1, frac * 1.18), camK = SIM_SS(3000, 5500, rpm), camF = tn.camLow * (1 - camK) + tn.camHigh * camK;
      r.basso = s.tqAt(rpm) * tn.pw * (s.extraPw || 1) * camF * Math.max(0, (1 + 0.78 * (tn.boostK || 1) * bo) - 0.1) / 0.9 - (16 + 0.0035 * rpm + 0.9e-6 * rpm * rpm);
      return r;
    } catch (e) { return null; }
  }

  // ---------------------------------------------------------------- grafica
  const E = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => Math.round(n).toLocaleString('it-IT');
  const sgn = (n, d = 0) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n).toFixed(d).replace('.', ',');
  const css = `
.ecu { --e-acc: #ffb347; --e-line: #3a3348; --e-dim: #9a93a6; --e-ok: #6cf0a0; --e-warn: #ffc94a; --e-bad: #ff5c5c; display: grid; gap: 12px; margin-top: 8px; font-family: var(--f-text, system-ui, sans-serif); }
.ecu * { box-sizing: border-box; }
.ecu-card { position: relative; padding: 13px 14px 14px; background: linear-gradient(180deg, #1f1b29, #16131e); box-shadow: inset 0 0 0 1px var(--e-line), 0 6px 18px rgba(0,0,0,.28); }
.ecu-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--c, var(--e-acc)); box-shadow: 0 0 12px var(--c, var(--e-acc)); }
.ecu-t { display: flex; align-items: center; gap: 9px; margin: 0 0 9px; font: 700 13px/1 var(--f-data, monospace); letter-spacing: .1em; text-transform: uppercase; color: #fff; }
.ecu-t i { font-style: normal; font-size: 10px; padding: 3px 5px; color: #1a1206; background: var(--c, var(--e-acc)); letter-spacing: .05em; }
.ecu-t em { margin-left: auto; font: 700 10px/1 var(--f-data, monospace); font-style: normal; letter-spacing: .12em; color: var(--e-dim); }
.ecu-p { margin: 0 0 9px; font-size: 12px; line-height: 1.45; color: var(--e-dim); }
/* schermo: CV, Nm, affidabilità */
.ecu-scr { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; }
.ecu-scr > div { padding: 8px 10px; background: #07090a; box-shadow: inset 0 0 0 1px #1f2a1f, inset 0 0 16px rgba(108,240,160,.05); }
.ecu-scr small { display: block; font: 700 9px/1 var(--f-data, monospace); letter-spacing: .18em; color: #6f8f6a; text-transform: uppercase; }
.ecu-scr b { display: block; margin-top: 4px; font: 700 22px/1 var(--f-data, monospace); color: #d8ffe0; }
.ecu-scr u { text-decoration: none; font: 700 12px/1 var(--f-data, monospace); }
.ecu-up { color: var(--e-ok); } .ecu-dn { color: var(--e-bad); } .ecu-eq { color: var(--e-dim); }
.ecu-bar { height: 7px; margin-top: 7px; background: #1a1a20; position: relative; overflow: hidden; }
.ecu-bar span { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(90deg, var(--e-ok), var(--e-warn) 60%, var(--e-bad)); background-size: 220px 100%; }
/* centraline da comprare */
.ecu-buy { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
.ecu-b { text-align: left; padding: 10px 11px; cursor: pointer; border: 0; color: #ece6da; background: rgba(0,0,0,.28); box-shadow: inset 0 0 0 1px var(--e-line); font: 12px/1.3 var(--f-text, sans-serif); display: flex; flex-direction: column; gap: 4px; }
.ecu-b b { font: 700 12px/1.2 var(--f-data, monospace); letter-spacing: .05em; text-transform: uppercase; color: #fff; }
.ecu-b small { color: var(--e-dim); }
.ecu-b u { text-decoration: none; margin-top: auto; font: 700 11px/1 var(--f-data, monospace); color: var(--e-acc); }
.ecu-b.on { box-shadow: inset 0 0 0 2px var(--e-acc), 0 0 14px rgba(255,179,71,.2); background: rgba(255,179,71,.08); }
.ecu-b.on u { color: var(--e-ok); }
.ecu-b:disabled { opacity: .45; cursor: default; }
.ecu-b:not(:disabled):hover { box-shadow: inset 0 0 0 1px var(--e-acc); }
.ecu-lv { display: flex; gap: 3px; } .ecu-lv span { width: 14px; height: 4px; background: #3a3348; } .ecu-lv span.on { background: var(--e-acc); }
/* manopole a tacche */
.ecu-k { display: grid; grid-template-columns: 1fr auto; grid-template-areas: "n d" "t t" "s s"; gap: 5px 10px; align-items: end; padding: 10px 0 9px; border-top: 1px solid rgba(255,255,255,.06); }
.ecu-k:first-of-type { border-top: 0; }
.ecu-k > b { grid-area: n; font: 700 12px/1.2 var(--f-data, monospace); letter-spacing: .07em; text-transform: uppercase; color: #fff; }
.ecu-k > .ecu-tr { grid-area: t; }
.ecu-k > small { grid-area: s; font-size: 11px; line-height: 1.35; color: var(--e-dim); }
.ecu-k.off { opacity: .4; }
.ecu-tr { display: grid; grid-template-columns: auto 1fr auto; gap: 8px; align-items: center; font: 700 10px/1 var(--f-data, monospace); letter-spacing: .08em; color: var(--e-dim); text-transform: uppercase; }
.ecu-tk { display: flex; gap: 3px; }
.ecu-tk button { flex: 1; height: 26px; padding: 0; border: 0; cursor: pointer; background: #241f30; box-shadow: inset 0 0 0 1px #3a3348; position: relative; }
.ecu-tk button.z::after { content: ""; position: absolute; left: 50%; top: -4px; bottom: -4px; width: 1px; background: rgba(255,255,255,.35); }
.ecu-tk button.f { background: linear-gradient(180deg, color-mix(in srgb, var(--kc, #ffb347) 70%, #fff 0%), var(--kc, #ffb347)); box-shadow: 0 0 8px var(--kc, #ffb347); }
.ecu-tk button.cur { outline: 2px solid #fff; outline-offset: 1px; z-index: 1; }
.ecu-tk button:disabled { cursor: default; background: #16131c; box-shadow: none; }
.ecu-k .d { grid-area: d; text-align: right; font: 700 13px/1.2 var(--f-data, monospace); color: #fff; }
.ecu-k .d small { display: inline; margin-left: 6px; font-size: 11px; font-weight: 700; }
.ecu-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.ecu-chip { padding: 7px 10px; border: 0; cursor: pointer; font: 700 11px/1 var(--f-data, monospace); letter-spacing: .06em; text-transform: uppercase; color: #ece6da; background: linear-gradient(180deg, #2e2840, #241f33); box-shadow: inset 0 0 0 1px var(--e-line), inset 0 -2px 0 rgba(0,0,0,.35); }
.ecu-chip:hover { box-shadow: inset 0 0 0 1px var(--c, var(--e-acc)); }
.ecu-chip.on { color: #1a1206; background: var(--c, var(--e-acc)); }
.ecu-lock { padding: 10px 12px; font-size: 12px; color: #ffd27a; background: rgba(255,179,71,.07); box-shadow: inset 0 0 0 1px rgba(255,179,71,.3); }
/* sequencer del limitatore */
.ecu-seq { display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 4px; margin: 4px 0 8px; }
.ecu-seq button { aspect-ratio: 1 / 1.25; padding: 0; border: 0; cursor: pointer; background: #1b1724; box-shadow: inset 0 0 0 1px #3a3348; position: relative; }
.ecu-seq button:nth-child(4n+1) { box-shadow: inset 0 0 0 1px #5a5068; }
.ecu-seq button.x { background: radial-gradient(circle at 50% 60%, #fff3c8, #ff8a2a 45%, #c2300a); box-shadow: 0 0 10px rgba(255,120,40,.6); }
.ecu-seq button.xx { background: radial-gradient(circle at 50% 55%, #ffffff, #ffd06a 30%, #ff3d2a 70%, #7a0c06); box-shadow: 0 0 16px rgba(255,80,40,.9), inset 0 0 0 2px #fff3c8; }
.ecu-seq button.xx::after { content: '!'; position: absolute; inset: 0; display: grid; place-items: center; font: 900 12px/1 var(--f-data, monospace); color: #3a0a04; }
.ecu-seq button.xx.pl { transform: scale(1.2); }
.ecu-leg { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: -2px 0 8px; font: 700 10px/1.2 var(--f-data, monospace); letter-spacing: .06em; color: var(--e-dim); text-transform: uppercase; }
.ecu-leg i { display: inline-block; width: 10px; height: 12px; margin-right: 5px; vertical-align: -2px; background: #1b1724; box-shadow: inset 0 0 0 1px #3a3348; }
.ecu-leg i.x { background: #ff8a2a; box-shadow: none; } .ecu-leg i.xx { background: #ff3d2a; box-shadow: 0 0 6px #ff3d2a; }
.ecu-seq button.pl { outline: 2px solid #6cf0a0; outline-offset: 1px; }
.ecu-seq button.x.pl { transform: scale(1.12); }
.ecu-row { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; }
.ecu-row label { display: flex; align-items: center; gap: 8px; font: 700 11px/1 var(--f-data, monospace); letter-spacing: .06em; color: var(--e-dim); text-transform: uppercase; }
.ecu-row input[type=range] { width: 150px; accent-color: var(--c, #ffb347); }
.ecu-row output { min-width: 58px; font: 700 12px/1 var(--f-data, monospace); color: #fff; }
.ecu-go { padding: 9px 13px; border: 0; cursor: pointer; font: 700 12px/1 var(--f-data, monospace); letter-spacing: .06em; color: #1a1206; background: linear-gradient(180deg, #ffc56a, #ff9f2e); box-shadow: inset 0 -3px 0 rgba(0,0,0,.25); }
.ecu-go.sec { color: #ece6da; background: linear-gradient(180deg, #2e2840, #241f33); box-shadow: inset 0 0 0 1px var(--e-line); }
.ecu-sw { display: flex; align-items: center; gap: 10px; cursor: pointer; font: 700 12px/1.2 var(--f-data, monospace); color: #ece6da; }
.ecu-sw input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.ecu-sw .lv { position: relative; width: 42px; height: 22px; background: #2a2536; box-shadow: inset 0 0 0 1px #4a4458; }
.ecu-sw .lv::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; background: #8a8496; transition: transform .15s; }
.ecu-sw input:checked + .lv { background: var(--c, #ffb347); box-shadow: 0 0 12px var(--c, #ffb347); }
.ecu-sw input:checked + .lv::after { transform: translateX(20px); background: #fff; }
@media (max-width: 620px) { .ecu-seq { grid-template-columns: repeat(8, 1fr); } }`;

  function stileOnce() { if (document.getElementById('ecuCss')) return; const s = document.createElement('style'); s.id = 'ecuCss'; s.textContent = css; document.head.appendChild(s); }

  // la scheda: html(ctx) dà la stringa, click/input rispondono (officina.js li chiama come per i Suoni)
  function html(ctx, extra) {
    stileOnce();
    const g = ctx.game, car = g.car, T = typeof TUNING !== 'undefined' ? TUNING : {}, sel = ctx.S.tune || {};
    livNow = ecuLivello(T, sel);
    const s = st(g, car), m = ecuNorm(s, livNow, infoNow), e = ecuEffetti(m, infoNow);
    const p0 = picco(ctx, {}), p1 = picco(ctx, m) || ctx.sim.estimatePeak();
    let h = '<div class="ecu">';
    // ---- schermo
    const dcv = p0 ? p1.cv - p0.cv : 0, dnm = p0 ? p1.nm - p0.nm : 0, cls = (d) => (d > 0.4 ? 'ecu-up' : d < -0.4 ? 'ecu-dn' : 'ecu-eq');
    const aff = Math.round(Math.max(0, 100 - e.rischio * 50)), cons = Math.round((e.fuelK - 1) * 100);
    h += `<div class="ecu-scr">
      <div><small>Potenza</small><b>${fmt(Math.round(p1.cv))} <u class="${cls(dcv)}">${sgn(Math.round(dcv))}</u></b><small>CV · mappa</small></div>
      <div><small>Coppia</small><b>${fmt(Math.round(p1.nm))} <u class="${cls(dnm)}">${sgn(Math.round(dnm))}</u></b><small>${p0 && p1.basso != null ? `a 3.000 giri <span class="${cls(p1.basso - p0.basso)}">${sgn(Math.round(p1.basso - p0.basso))} Nm</span>` : 'Nm · mappa'}</small></div>
      <div><small>Affidabilità</small><b style="color:${aff > 66 ? 'var(--e-ok)' : aff > 40 ? 'var(--e-warn)' : 'var(--e-bad)'}">${aff} %</b><div class="ecu-bar"><span style="width:${Math.min(100, e.rischio * 50)}%"></span></div></div>
      <div><small>Consumo</small><b class="${cons > 0 ? 'ecu-dn' : cons < 0 ? 'ecu-up' : ''}" style="font-size:20px">${cons ? sgn(cons) + ' %' : 'come prima'}</b><small>${e.knock > 0.05 ? '⚠ battito in testa' : e.heat > 0.5 ? 'scalda di più' : 'temperatura ok'}</small></div>
    </div>`;
    // ---- centraline (acquisto qui)
    const items = (T.ecu && T.ecu.items) || [];
    if (items.length) {
      h += `<div class="ecu-card" style="--c:#ffb347"><div class="ecu-t"><i>01</i>Centralina<em>${E((items.find((x) => x.id === sel.ecu) || items[0]).name || '')}</em></div><div class="ecu-buy">`;
      items.forEach((it, i) => {
        const lv = it.sim && it.sim.pops ? 3 : Math.min(i, 2), own = !it.price || (g.owns && g.owns('ecu', it.id)), on = sel.ecu === it.id || (!sel.ecu && i === 0);
        const km = g.partKm ? g.partKm('ecu', it) : 0, lock = g.mode === 'career' && km > (g.s.far || g.s.dist || 0) / 1000;
        const cosa = ['Niente da regolare', 'Miscela, anticipo, turbo', 'Tutto + camme + ritmo del limitatore', 'Tutto + scoppi in rilascio'][lv];
        h += `<button type="button" class="ecu-b${on ? ' on' : ''}" data-ecu-buy="${E(it.id)}" ${lock ? 'disabled' : ''}><span class="ecu-lv">${[1, 2, 3].map((q) => `<span class="${q <= lv ? 'on' : ''}"></span>`).join('')}</span><b>${E(it.brand || '')} ${E(it.name || '')}</b><small>${cosa}</small><u>${on ? 'Montata' : lock ? 'Dai ' + km + ' km' : own ? 'Tua · monta' : '€ ' + fmt(it.price)}</u></button>`;
      });
      h += '</div></div>';
    }
    // ---- mappa
    h += `<div class="ecu-card" style="--c:#5fd4ff"><div class="ecu-t"><i>02</i>Mappa motore<em>${livNow ? 'tocca le tacche' : ''}</em></div>`;
    if (!livNow) h += '<p class="ecu-lock">La centralina originale non si programma. Monta una rimappatura (qui sopra) e puoi regolare miscela, anticipo e turbo; con la stand-alone anche camme e ritmo del limitatore.</p>';
    else {
      h += `<div class="ecu-chips">${ECU_MAPPE.map((M) => `<button type="button" class="ecu-chip${ECU_PAR.every((P) => (m[P.id] | 0) === (ecuNorm(M.v, livNow, infoNow)[P.id] | 0)) ? ' on' : ''}" data-ecu-mappa="${M.id}" title="${E(M.nota)}">${E(M.nome)}</button>`).join('')}</div>`;
      for (const P of ECU_PAR) {
        const r = ecuRange(P, livNow, infoNow), r0 = ecuRange(P, 3, infoNow);
        if (!r0) continue;                                                // il turbo su un aspirato, gli scoppi su un diesel: non esistono
        const v = m[P.id] | 0, kc = v > 0 ? '#ff9f2e' : v < 0 ? '#5fd4ff' : '#8a8496';
        let d = '';
        if (r && v) { const pp = picco(ctx, Object.assign({}, m, { [P.id]: 0 })); const dd = pp ? p1.cv - pp.cv : 0; d = Math.abs(dd) >= 0.5 ? `<span class="${cls(dd)}">${sgn(Math.round(dd))} CV</span>` : '<span class="ecu-eq">±0 CV</span>'; }
        const val = P.unita ? sgn(v * (P.passo || 1)) + ' ' + P.unita : v ? sgn(v) : 'serie';
        h += `<div class="ecu-k${r ? '' : ' off'}"><b>${E(P.nome)}</b>`
          + `<div class="ecu-tr"><span>${E(P.sx)}</span><div class="ecu-tk" style="--kc:${kc}">`;
        for (let q = r0.min; q <= r0.max; q++) {
          const ok = r && q >= r.min && q <= r.max, fill = v !== 0 && ((v > 0 && q > 0 && q <= v) || (v < 0 && q < 0 && q >= v));
          h += `<button type="button" class="${q === 0 ? 'z ' : ''}${fill ? 'f ' : ''}${q === v ? 'cur' : ''}" data-ecu-k="${P.id}" data-v="${q}" ${ok ? '' : 'disabled'} aria-label="${E(P.nome)} ${q}"></button>`;
        }
        h += `</div><span>${E(P.dx)}</span></div><div class="d">${r ? val : '🔒'}${r ? (d ? `<small>· ${d}</small>` : '') : `<small class="ecu-eq">${P.liv === 2 ? 'serve la stand-alone' : 'serve la mappa pop & bang'}</small>`}</div><small>${E(P.spiega)}</small></div>`;
      }
      if (e.knock > 0.05) h += `<p class="ecu-lock" style="color:#ffb3ad;background:rgba(255,92,92,.08);box-shadow:inset 0 0 0 1px rgba(255,92,92,.35)">⚠ Battito in testa: con questa miscela e questa pressione l'anticipo regge fino a ${sgn(Math.round(e.limAnticipo * 2))}°. La centralina toglie, perdi cavalli e il motore scalda. Togli anticipo o arricchisci.</p>`;
    }
    h += '</div>';
    // ---- limitatore a ritmo
    const R = s.rit || {}, spark = !!(ctx.sim.tune && ctx.sim.tune.sparkCut), puo = livNow >= 2 || spark;
    const passi = (R.passi && ECU_PASSI_RE.test(R.passi)) ? R.passi : ECU_RITMI[0].passi, ms = R.ms || ECU_RITMI[0].ms, sw = +R.sw || 0;
    h += `<div class="ecu-card" style="--c:#ff5c8a"><div class="ecu-t"><i>03</i>Limitatore a ritmo<em>${R.on && spark ? 'acceso' : 'spento'}</em></div>`
      + '<p class="ecu-p">Al limitatore (o al launch) il motore non rimbalza a caso: taglia seguendo la tua sequenza. Ogni casella accesa è un taglio d\'accensione, cioè uno scoppio; quelle col punto esclamativo sono i BOTTI, più grossi e più bassi: sono loro a fare la melodia. Da fermo, gas a fondo: suona.</p>';
    // tipo di limitatore (il reparto Limitatore, comprato qui)
    const LI = (T.limiter && T.limiter.items) || [];
    if (LI.length) {
      h += '<div class="ecu-buy" style="margin-bottom:10px">';
      LI.forEach((it, i) => {
        const on = sel.limiter === it.id || (!sel.limiter && i === 0), own = !it.price || (g.owns && g.owns('limiter', it.id));
        const km = g.partKm ? g.partKm('limiter', it) : 0, lock = g.mode === 'career' && km > (g.s.far || g.s.dist || 0) / 1000;
        const corto = { oem: 'Rimbalza piano, niente scoppi', soft: 'Galleggia ronzando', msd: 'Taglia le scintille: bang', '2step': '+ launch da fermo', '3step': '+ cambiate in pieno', stutter: 'Brap-brap a tempo' }[String(it.id).split(':').pop()] || '';
        h += `<button type="button" class="ecu-b${on ? ' on' : ''}" style="--e-acc:#ff5c8a" data-lim-buy="${E(it.id)}" ${lock ? 'disabled' : ''} title="${E(it.note || '')}"><b>${E(it.name || '')}</b><small>${E(corto)}</small><u>${on ? 'Montato' : lock ? 'Dai ' + km + ' km' : own ? 'Tuo · monta' : '€ ' + fmt(it.price)}</u></button>`;
      });
      h += '</div>';
    }
    if (!spark) h += '<p class="ecu-lock">Il ritmo vuole il taglio d\'accensione: monta un limitatore MSD, 2-step, 3-step o stutter (qui sopra) o una centralina stand-alone.</p>';
    h += `<div class="ecu-chips">${ECU_RITMI.map((Q) => `<button type="button" class="ecu-chip${R.on && passi === Q.passi && ms === Q.ms && Math.abs(sw - Q.sw) < 0.01 ? ' on' : ''}" style="--c:#ff5c8a" data-ecu-rit="${Q.id}" title="${E(Q.nota)}">${E(Q.nome)}</button>`).join('')}</div>`;
    h += `<div class="ecu-seq" data-ecu-seq>${passi.split('').map((c, i) => `<button type="button" class="${c === '2' ? 'xx' : c === '1' ? 'x' : ''}" data-ecu-step="${i}" aria-label="passo ${i + 1}"></button>`).join('')}</div>`;
    h += '<div class="ecu-leg"><span><i></i>spinge</span><span><i class="x"></i>colpo</span><span><i class="xx"></i>botto</span><span>tocca la casella per cambiarla</span></div>';
    h += `<div class="ecu-row"><label class="ecu-sw" style="--c:#ff5c8a"><input type="checkbox" data-ecu-ron ${R.on ? 'checked' : ''} ${spark ? '' : 'disabled'}><span class="lv"></span>Ritmo acceso</label>`
      + `<label>Tempo <input type="range" min="${ECU.msMin}" max="${ECU.msMax}" step="5" value="${ms}" data-ecu-ms style="direction:rtl"><output data-ecu-mso>${Math.round(60000 / (ms * 4))} bpm</output></label>`
      + `<label>Swing <select data-ecu-sw style="background:#0e0c14;color:#fff;border:1px solid #3a3348;padding:5px">${ECU_SWING.map(([v, n]) => `<option value="${v}" ${Math.abs(sw - v) < 0.01 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`
      + `<label>Dove <select data-ecu-dove style="background:#0e0c14;color:#fff;border:1px solid #3a3348;padding:5px">${[['entrambi', 'Limitatore e launch'], ['lim', 'Solo limitatore'], ['launch', 'Solo launch']].map(([v, n]) => `<option value="${v}" ${(R.dove || 'entrambi') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`
      + `<button type="button" class="ecu-go sec" data-ecu-play>▶ Ascolta</button><button type="button" class="ecu-go sec" data-ecu-clear>Svuota</button></div>`;
    h += '</div>';
    // ---- limitatore e launch: giri, discesa, durata, launch (il riquadro della pagina che index.html presta, v0.256 di Nico)
    if (extra) h += `<div class="ecu-card" style="--c:#9fb4ff"><div class="ecu-t"><i>04</i>Giri del limitatore e launch</div><p class="ecu-p">A che giri taglia, di quanto scende, quanto dura il taglio e a che giri tiene il launch. Gratis: sono solo numeri.</p>${extra}</div>`;
    // ---- protezione motore (salute.js, v0.296): di serie accesa; la disattivazione si compra una volta, poi si cambia gratis
    if (window.NightSalute && NightSalute.prot) {
      const pr = NightSalute.prot();
      h += `<div class="ecu-card" style="--c:#ff7a45"><div class="ecu-t"><i>05</i>Protezione motore<em>${pr.attiva ? 'attiva' : 'tolta'}</em></div>`
        + '<p class="ecu-p">Di serie la centralina protegge il motore: un filo prima che acqua, olio o turbina arrivino in zona critica toglie un quarto della potenza finché non si raffredda. Niente fumo, niente usura, ma la macchina si siede.</p>'
        + '<p class="ecu-p">Senza protezione il motore va dove lo porti: l\'acqua bollente fa uscire vapore dal cofano e lo fa singhiozzare (−10 %), la turbina rovente fuma da dietro, arrossa i collettori e la pressione va e viene (−20 %), l\'olio bollente ticchetta e si consuma. I tagli si sommano e finché esce fumo il motore si consuma tre volte più in fretta: la revisione da Nico la paghi tu.</p>'
        + `<div class="ecu-row"><button type="button" class="ecu-go${pr.attiva ? '' : ' sec'}" data-ecu-prot>${pr.comprata ? (pr.attiva ? 'Togli la protezione' : 'Rimetti la protezione') : 'Togli la protezione · € ' + fmt(pr.prezzo)}</button>`
        + `<small style="opacity:.75">${pr.comprata ? 'Già sbloccata su questa auto: la cambi gratis quando vuoi.' : 'Si paga una volta per auto, poi si toglie e si rimette gratis.'}</small></div></div>`;
    }
    // ---- presa OBD (obd.js, v0.313): sblocca l'app OBD nel telefono
    if (window.NightObd) h += NightObd.carta(ctx);
    h += '</div>';
    return h;
  }

  // ascolta il ritmo senza guidare (v0.272): il botto vero del gioco (dsp.js suona la sequenza col suo orologio, anche a motore
  // spento); se l'audio non gira ancora, i file della libreria (bang.js). Le caselle si accendono a tempo, swing compreso
  let play = null;
  function ascolta(box, passi, ms, sw) {
    const ferma = () => { if (play) play.forEach(clearTimeout); play = null; box.querySelectorAll('.pl').forEach((b) => b.classList.remove('pl')); };
    if (play) { ferma(); if (window.nightRun && nightRun.dspMsg) nightRun.dspMsg({ ascolta: null }); return false; }
    const p = passi.split('').map(Number), giri = 2, n = p.length, tt = ecuTempi(n * giri, ms, sw);
    const vero = !!(window.nightRun && nightRun.dspMsg && nightRun.dspMsg({ ascolta: { passi: p, ms, sw, giri } }));
    if (!vero && !(window.NightBang && NightBang.colpo)) return null;
    play = tt.map((t, k) => setTimeout(() => {
      const bs = box.querySelectorAll('[data-ecu-step]'); bs.forEach((b) => b.classList.remove('pl'));
      if (bs[k % n]) bs[k % n].classList.add('pl');
      const v = p[k % n]; if (!vero && v) NightBang.colpo(v === 2 ? 'pieno' : 'secco', 0, v === 2 ? 1 : 0.7);
    }, t * 1000));
    play.push(setTimeout(ferma, (tt[tt.length - 1] + ms / 1000) * 1000 + 60));
    return true;
  }

  function salva(ctx) { ctx.apply && ctx.apply(); ctx.save && ctx.save(); ctx.after && ctx.after(); }   // apply = applySettings: la mappa entra subito nella fisica
  // clic nella scheda: true = ridisegna
  function click(el, ctx) {
    const g = ctx.game, car = g.car, s = st(g, car);
    if (el.dataset.ecuBuy) { ctx.mount('ecu', el.dataset.ecuBuy); return true; }
    if (el.dataset.ecuObd !== undefined && window.NightObd) {
      const r = NightObd.compra(ctx);
      if (!r.ok) { ctx.flash && ctx.flash(r.why || 'Non si può', 2); return false; }
      salva(ctx); ctx.flash && ctx.flash('Presa OBD montata: nel telefono c\'è l\'app OBD', 2.4); return true;
    }
    if (el.dataset.ecuProt !== undefined && window.NightSalute) {
      const r = NightSalute.protCambia();
      if (!r.ok) { ctx.flash && ctx.flash(r.why || 'Non si può', 2); return false; }
      salva(ctx); ctx.flash && ctx.flash(r.off ? 'Protezione motore tolta' + (r.pagato ? ': − € ' + fmt(r.pagato) : '') + '. Occhio alle temperature' : 'Protezione motore rimessa', 2.2); return true;
    }
    if (el.dataset.limBuy) { ctx.mount('limiter', el.dataset.limBuy); return true; }
    if (el.dataset.ecuMappa) { const M = ECU_MAPPE.find((q) => q.id === el.dataset.ecuMappa); Object.assign(s, ecuNorm(M.v, livNow, infoNow)); salva(ctx); ctx.flash && ctx.flash('Mappa ' + M.nome + ' caricata', 1.8); return true; }
    if (el.dataset.ecuK) { s[el.dataset.ecuK] = +el.dataset.v; salva(ctx); return true; }
    const R = (s.rit = s.rit || { passi: ECU_RITMI[0].passi, ms: ECU_RITMI[0].ms, sw: 0, dove: 'entrambi' });
    if (!ECU_PASSI_RE.test(R.passi || '')) R.passi = ECU_RITMI[0].passi;
    if (el.dataset.ecuRit) { const Q = ECU_RITMI.find((q) => q.id === el.dataset.ecuRit); R.passi = Q.passi; R.ms = Q.ms; R.sw = Q.sw || 0; if (ctx.sim.tune && ctx.sim.tune.sparkCut) R.on = true; salva(ctx); return true; }
    // una casella: spinge → colpo → BOTTO → spinge
    if (el.dataset.ecuStep !== undefined) { const i = +el.dataset.ecuStep, a = R.passi.split(''); a[i] = a[i] === '0' ? '1' : a[i] === '1' ? '2' : '0'; R.passi = a.join(''); salva(ctx); el.classList.toggle('x', a[i] === '1'); el.classList.toggle('xx', a[i] === '2'); return false; }
    if (el.dataset.ecuClear !== undefined) { R.passi = '0'.repeat(16); salva(ctx); return true; }
    if (el.dataset.ecuPlay !== undefined) { const r = ascolta(el.closest('.ecu'), R.passi, R.ms || 50, +R.sw || 0); if (r === null) ctx.flash && ctx.flash("Accendi il motore: l'audio parte col primo gesto", 2); return false; }
    return false;
  }
  function input(el, ctx) {
    const g = ctx.game, s = st(g, g.car), R = (s.rit = s.rit || { passi: ECU_RITMI[0].passi, ms: ECU_RITMI[0].ms, sw: 0, dove: 'entrambi' });
    if (el.matches('[data-ecu-sw]')) { R.sw = +el.value || 0; salva(ctx); return false; }
    if (el.matches('[data-ecu-ms]')) { R.ms = +el.value; const o = el.parentElement.querySelector('[data-ecu-mso]'); if (o) o.textContent = Math.round(60000 / (R.ms * 4)) + ' bpm'; salva(ctx); return false; }
    if (el.matches('[data-ecu-ron]')) { R.on = el.checked; salva(ctx); ctx.flash && ctx.flash(R.on ? 'Ritmo del limitatore acceso: da fermo, gas a fondo' : 'Limitatore normale', 2); return true; }
    if (el.matches('[data-ecu-dove]')) { R.dove = el.value; salva(ctx); return false; }
    return false;
  }
  return { applica, ritmo, html, click, input, picco, get livello() { return livNow; } };
})();

if (typeof window !== 'undefined') window.NightCentralina = NightCentralina;
if (typeof module !== 'undefined') module.exports = { ECU_PAR, ECU_MAPPE, ECU_RITMI, ECU_SWING, ECU, ecuLivello, ecuRange, ecuNorm, ecuEffetti, ecuApplica, ecuRitmo, ecuTempi };
