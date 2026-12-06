// ============================================================================
//  Night Run · gli EVENTI di after-fire (v0.208, dal pacchetto di ricerca «Fiamme» del 29/11/2026)
//  Prima la fiammata al rilascio partiva dal taglio carburante in decelerazione (`sim.cut === 1`, il DFCO): cioè proprio quando NON entra
//  benzina. E grafica, suono e fiamma decidevano ognuno col suo orologio (conteggio dei botti del DSP, probabilità a ogni fotogramma).
//  Qui c'è una sola decisione, fatta una volta, che grafica e suono consumano:
//    1. il RILASCIO si riconosce dal pedale (carico alto → pedale giù), non dal DFCO: si ricorda la fotografia (giri, carico) di quell'istante;
//    2. un evento esiste solo se c'è una CAUSA: mappa pop & bang montata, rimappatura, anti-lag di un kit rally, limitatore a taglio
//       d'accensione, flat-shift, oppure un kit dello scarico (che resta com'era: disponibile su qualunque benzina, i 21 tipi non cambiano);
//    3. l'energia dell'evento (udibile) è una cosa, quanta ne arriva al terminale (visibile) un'altra: catalizzatore e scarico tolgono fuoco,
//       non rumore; il calore dello scarico ha inerzia (una benzina fredda non fa fiammate);
//    4. ogni evento ha un ID che non riparte mai, un orario e una forza: chi disegna e chi suona legge lo stesso evento, e un evento
//       non si perde se il disegno gira a 20 fotogrammi (`feConsuma` lo recupera, e lo scarta se è troppo vecchio).
//  Le soglie sono parametri di GIOCO, non mappe di una centralina vera. Funzioni pure, provate in `test/afterfire.test.js`.
//  Nel gioco: `index.html` costruisce l'`io` di ogni fotogramma e chiama `feTick`; `effetti2d.js` disegna le scene dagli eventi
//  (`vs.fev`, `vs.fnow`); il botto lo chiede `index.html` nell'istante dell'evento (`popBus.askPop`). Interruttore di ritorno al vecchio
//  innesco: `localStorage` `nr_fiamme_ev = '0'` (Sviluppatori).
// ============================================================================
const FE = {
  cat: { oem: 0.06, sport: 0.45, tubolare: 0.7, decat: 1 },                       // quanto fuoco passa al terminale, per catalizzatore (id di cars.js)
  scarico: { oem: 0.55, terminale: 0.85, catback: 0.9, turboback: 1, centrale: 1, race: 1,           // e per scarico (id di cars.js e della Supra)
    hks: 0.9, apexi: 0.9, blitz: 0.9, tomei: 0.95, straight: 1 },
  mappa: { oem: 0, remap: 0.42, standalone: 0.42, haltech: 0.42, link: 0.42, popbang: 0.78 },      // forza della strategia in rilascio, per centralina (popbang = ecuPops)
  als: ['rally', 'gruppob', 'jdmboost'],                                         // i tipi con anti-lag vero (serve il turbo): il turbo da solo non lo è
  udibile: 0.10, visibile: 0.21,                                                  // energia minima per un botto, e per un lampo che arriva fuori dal tubo
  armaGas: 0.45, rilascioGas: 0.15, finestra: 0.9,                                // pedale oltre armaGas = carico; sotto rilascioGas entro `finestra` s = rilascio
  rpmMin: 2200, rpmLim: 2500, rpmAlto: 5000,                                      // sotto non c'è after-fire; rpmAlto cambia solo il carattere (lift/liftHigh), non l'energia
  ritardo: [0.04, 0.09],                                                          // dal rilascio al primo evento (s)
  gapLim: 0.07,                                                                   // due tagli del limitatore più vicini di così sono lo stesso evento
  refrattario: 0.5,                                                               // due rilasci più vicini di così sono lo stesso gruppo: un pedale che sbatte non fa una raffica a ogni colpetto
  maxEta: 0.6, ringN: 16, logN: 240, heatUp: 3.5, heatDown: 11,
};
const feClip = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(+x) ? +x : lo));
let feIdGlobale = 0;                                                              // gli ID non ripartono mai: chi consuma ricorda l'ultimo e non deve azzerarsi al cambio auto
function feCrea(seed, car) {
  return { car: car || '', now: 0, seed: (seed >>> 0) || 1, prevThr: 0, armed: false, armedAt: -1e9, peak: 0, heat: 0.12, glow: 0, lastKind: '', pending: [],
    lastCutN: null, lastShiftN: null, lastLim: -1e9, lastLiftAt: -1e9, ring: [], log: [], reason: '', lastLift: null, n: { fatti: 0, visibili: 0, suoni: 0, fusi: 0 } };
}
function feRnd(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }
function feRiga(s, o) {                                                           // una riga del registro (CSV): un evento o un rilascio che non ha sparato, mai una per fotogramma
  const r = Object.assign({ t: +s.now.toFixed(3), car: s.car, id: 0, kind: '', cause: '', rpm: 0, strength: 0, visible: false, reason: '', heat: +s.heat.toFixed(2) }, o);
  s.log.push(r); if (s.log.length > FE.logN) s.log.shift(); s.reason = r.reason || s.reason; return r;
}
function feCsv(log) {
  const c = ['t', 'car', 'id', 'kind', 'cause', 'rpm', 'strength', 'visible', 'reason', 'heat'];
  return c.join(',') + '\n' + (log || []).map((r) => c.map((k) => (typeof r[k] === 'number' ? +r[k].toFixed(3) : r[k] === undefined ? '' : r[k])).join(',')).join('\n');
}
function feMetti(s, at, ev) { s.pending.push(Object.assign({ at }, ev)); }
// io: { throttle (pedale 0-1), load, rpm, limiter, running, boost 0-1, turbo, diesel, valveClosed,
//       kit ('' o id del tipo), kitMom { lift, limiter, shift, shiftDown } (cosa può sparare il tipo), kitRate,
//       ecu (id), pops (centralina pop & bang), cat (id), exhaust (id), limType ('fuel' | 'soft' | 'spark' | 'stutter'), sparkCut,
//       when { lift, limiter, shift } (Quando escono), cutN (tagli del limitatore, contatore della fisica), shiftN (cambiate, contatore),
//       shiftDown, shiftFlat (flat-shift vera) }
// Dà { now, events (quelli che scattano adesso), heat, glow, reason }.
function feTick(s, dt, io) {
  const h = feClip(dt, 0, 0.25), now = (s.now += h);
  const thr = feClip(io.throttle), rpm = Math.max(0, io.rpm || 0), lim = Math.max(2000, io.limiter || 7000), frac = rpm / lim;
  const kit = io.kit || '', show = kit === 'lancia', turbo = !!io.turbo, als = turbo && FE.als.includes(kit), kmom = io.kitMom || {};
  // con lo swap motore (officina.js, offMerge) i pezzi del motore si chiamano «donatore:id» (supra:decat): conta l'id del pezzo (v0.220)
  const pz = (v) => (typeof v === 'string' && v.includes(':') ? v.slice(v.lastIndexOf(':') + 1) : v);
  const when = io.when || {}, mapK = FE.mappa[io.pops ? 'popbang' : pz(io.ecu) || 'oem'] ?? 0;
  const catV = FE.cat[pz(io.cat)] ?? FE.cat.oem, exV = FE.scarico[pz(io.exhaust)] ?? FE.scarico.oem;
  const ignit = io.limType === 'spark' || io.limType === 'stutter' || (!io.limType && !!io.sparkCut);   // taglio d'accensione: lascia miscela nel tubo; il taglio benzina no
  if (s.lastCutN === null) s.lastCutN = io.cutN | 0;
  if (s.lastShiftN === null) s.lastShiftN = io.shiftN | 0;
  const dCut = (io.cutN | 0) - s.lastCutN, dShift = (io.shiftN | 0) - s.lastShiftN;
  s.lastCutN = io.cutN | 0; s.lastShiftN = io.shiftN | 0;
  // calore dello scarico: ha inerzia, sale con giri, pedale e pressione del turbo e si raffredda piano (normalizzato 0-1, non è una temperatura in °C)
  const heatT = feClip(0.12 + frac * 0.34 + thr * 0.49 + feClip(io.boost) * 0.18);
  s.heat = feClip(s.heat + (heatT - s.heat) * (1 - Math.exp(-h / (heatT > s.heat ? FE.heatUp : FE.heatDown))));
  s.glow *= Math.exp(-h / 0.22);
  const stop = !io.running ? 'motore_spento' : io.valveClosed ? 'valvola_chiusa' : io.diesel && !show ? 'diesel' : '';
  if (stop) {                                                                      // niente eventi, e quelli già in coda svaniscono (valvola chiusa a metà raffica)
    if (stop !== 'motore_spento' && (dCut > 0 || dShift > 0)) s.reason = stop;
    s.prevThr = thr; s.armed = false; s.peak = 0; s.pending.length = 0;
    return { now, events: [], heat: s.heat, glow: s.glow, reason: stop };
  }
  // ---- rilascio: carico alto, poi pedale giù (si guarda il pedale, non il DFCO)
  if (thr >= FE.armaGas) { s.armed = true; s.armedAt = now; s.peak = Math.max(s.peak, feClip(io.load ?? thr)); }
  if (s.armed && s.prevThr >= FE.rilascioGas && thr < FE.rilascioGas && now - s.armedAt < FE.finestra) {
    s.armed = false; s.lastLift = { rpm, load: s.peak, at: now, reason: '', events: 0, visible: 0 };
    const rpmK = feClip((rpm - 2100) / 3200), load = feClip(s.peak), caldo = feClip((s.heat - 0.30) / 0.5);
    const base = (0.38 + 0.35 * rpmK + 0.27 * load) * (0.35 + 0.65 * caldo);
    const kind = rpm >= FE.rpmAlto ? 'liftHigh' : 'lift';
    let no = '';
    if (when.lift === false) no = 'spento_dall_utente';
    else if (kit && !kmom.lift) no = 'il_tipo_non_spara_al_rilascio';
    else if (rpm < FE.rpmMin) no = 'giri_bassi';
    else if (!kit && !mapK) no = 'centralina_originale';
    else if (now - s.lastLiftAt < FE.refrattario) { no = 'troppo_presto'; s.n.fusi++; }
    const modo = show || als ? 1 : kit ? 0.85 : mapK;
    let energia = feClip(modo * base);
    if (kit || show) energia = Math.max(0.32, energia);                           // un tipo montato è un acquisto: qualcosa deve sempre uscire
    const vis = kit || show || als ? energia : energia * catV * exV;
    if (!no && energia < FE.udibile) no = 'energia_bassa';
    if (no) { s.lastLift.reason = no; feRiga(s, { kind, cause: 'rilascio', rpm: Math.round(rpm), reason: no }); }
    else {
      s.lastLiftAt = now;
      const n = show ? 3 : als ? 4 : kit ? 1 + (rpmK > 0.55 && feRnd(s) < 0.6 ? 1 : 0) + ((io.kitRate || 1) >= 1.4 ? 1 : 0) : mapK >= 0.7 ? 2 + (rpmK > 0.45 ? 1 : 0) : 1;
      const gap = show ? 0.2 : als ? 0.13 : kit ? 0.11 : 0.19, causa = als ? 'anti_lag' : show ? 'kit_show' : kit ? 'kit' : mapK >= 0.7 ? 'mappa_pop' : 'rimappatura';
      for (let i = 0; i < n; i++) {
        const fade = 1 - i / (n + 0.6), w = feClip(energia * fade * (0.8 + feRnd(s) * 0.3)), vw = feClip(vis * fade * (0.8 + feRnd(s) * 0.3));
        if (w < FE.udibile) continue;
        const at = now + FE.ritardo[0] + feRnd(s) * (FE.ritardo[1] - FE.ritardo[0]) + i * gap * (0.8 + feRnd(s) * 0.4);
        feMetti(s, at, { kind, cause: causa, rpm, strength: w, visible: kit || show || als ? true : vw >= FE.visibile, riga: 'rilascio', liftAt: now });
      }
    }
    s.peak = 0;
  }
  // ---- limitatore: un evento per ogni TAGLIO (contatore della fisica), non uno per fotogramma; il taglio benzina non lancia miscela nel tubo
  for (let i = 0; i < Math.min(2, Math.max(0, dCut)); i++) {
    let no = '';
    if (when.limiter === false) no = 'spento_dall_utente';
    else if (kit && !kmom.limiter) no = 'il_tipo_non_spara_al_limitatore';
    else if (!kit && !ignit) no = 'taglio_benzina';
    else if (rpm < FE.rpmLim) no = 'giri_bassi';
    else if (now - s.lastLim < FE.gapLim) { s.n.fusi++; continue; }
    if (no) { feRiga(s, { kind: 'limiter', cause: 'limitatore', rpm: Math.round(rpm), reason: no }); continue; }
    s.lastLim = now;
    const energia = Math.max(kit || show ? 0.32 : 0, (kit || show ? 0.75 : 0.78) * (0.35 + 0.65 * s.heat)), vis = kit || show ? energia : energia * catV * exV;
    if (energia >= FE.udibile) feMetti(s, now + 0.02, { kind: 'limiter', cause: kit ? 'kit' : 'taglio_accensione', rpm, strength: energia, visible: kit || show ? true : vis >= FE.visibile, riga: 'limitatore' });
  }
  // ---- cambiata: un evento per cambiata. Con un tipo montato la flat-shift (in salita a gas aperto) e la scalata col suo carattere; senza tipo solo la flat-shift vera
  if (dShift > 0) {
    const kind = io.shiftDown ? 'shiftDown' : 'shift';
    let no = '';
    if (when.shift === false) no = 'spento_dall_utente';
    else if (kit && !kmom[kind]) no = 'il_tipo_non_spara_alla_cambiata';
    else if (kit && !io.shiftDown && !(thr > 0.6 && rpm > 3500)) no = 'cambiata_a_gas_chiuso';
    else if (kit && io.shiftDown && rpm <= 3000) no = 'giri_bassi';
    else if (!kit && !(io.shiftFlat && ignit && !io.shiftDown)) no = 'cambiata_normale';
    if (no) feRiga(s, { kind, cause: 'cambiata', rpm: Math.round(rpm), reason: no });
    else {
      const energia = Math.max(kit || show ? 0.32 : 0, (kit || show ? 0.69 : 0.69) * (0.4 + 0.6 * s.heat)), vis = kit || show ? energia : energia * catV * exV;
      if (energia >= FE.udibile) feMetti(s, now + 0.045, { kind, cause: kit ? 'kit' : 'flat_shift', rpm, strength: energia, visible: kit || show ? true : vis >= FE.visibile, riga: 'cambiata' });
    }
  }
  s.prevThr = thr;
  // ---- consegna: gli eventi che scattano adesso, con ID unico, anche per chi disegna e chi suona
  const eventi = [], resto = [];
  for (const e of s.pending) {
    if (e.at > now + 1e-9) { resto.push(e); continue; }
    const ev = Object.assign({}, e, { id: ++feIdGlobale, sound: true, big: e.strength >= 0.55, late: Math.max(0, now - e.at) });   // ogni evento è udibile (sopra la soglia): il botto lo chiede il ciclo di gioco
    if (s.lastLift && e.liftAt === s.lastLift.at) { s.lastLift.events++; if (ev.visible) s.lastLift.visible++; }
    delete ev.riga; delete ev.liftAt;
    eventi.push(ev); s.n.fatti++; if (ev.visible) { s.n.visibili++; s.glow = Math.max(s.glow, ev.strength * 0.9); s.lastKind = ev.kind; }
    s.ring.push(ev); if (s.ring.length > FE.ringN) s.ring.shift();
    feRiga(s, { id: ev.id, kind: ev.kind, cause: ev.cause, rpm: Math.round(ev.rpm), strength: ev.strength, visible: ev.visible, reason: ev.visible ? 'fiamma' : 'solo_botto' });
  }
  s.pending = resto;
  return { now, events: eventi, heat: s.heat, glow: s.glow, reason: s.reason };
}
// Chi disegna (effetti2d.js, la scena da Luca) legge l'anello degli ultimi eventi a ogni fotogramma e prende solo quelli che non ha ancora visto:
// a 20 fotogrammi non se ne perde nessuno, e uno più vecchio di maxEta s (un blocco lungo, il menu) si scarta invece di sparare in ritardo.
function feConsuma(st, fev, fnow) {
  const dare = [];
  for (const ev of (fev || []).slice().sort((a, b) => a.id - b.id)) {
    if (ev.id <= (st.visto || 0)) continue;
    st.visto = ev.id;
    if (fnow - ev.at > FE.maxEta) { st.persi = (st.persi || 0) + 1; continue; }
    dare.push(ev);
  }
  return dare;
}
if (typeof window !== 'undefined') Object.assign(window, { FE, feCrea, feTick, feConsuma, feCsv });
