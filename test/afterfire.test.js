// Gli eventi di after-fire (v0.208, afterfire.js): il rilascio si riconosce dal pedale e non dal taglio carburante (DFCO), ogni evento ha una causa,
// un ID e un orario, grafica e suono leggono lo stesso evento e nessun evento si perde a 20 fotogrammi. Qui: la logica pura; in fondo la prova
// con la fisica vera (SupraSim) che è il test del difetto: il DFCO scatta ma l'auto di serie non spara.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const leggi = (f) => readFileSync(new URL(f, dir), 'utf8');
const A = new Function(leggi('afterfire.js') + ';return { FE, feCrea, feTick, feConsuma, feCsv };')();

const base = { running: true, rpm: 4100, limiter: 6900, throttle: 0.75, load: 0.8, boost: 0, turbo: false, diesel: false, kit: '', kitMom: null, kitRate: 1,
  ecu: 'oem', pops: false, cat: 'oem', exhaust: 'oem', limType: 'fuel', sparkCut: false, valveClosed: false, when: { lift: true, limiter: true, shift: true }, cutN: 0, shiftN: 0 };
const POPS = { ecu: 'popbang', pops: true, cat: 'decat', exhaust: 'race' };
// una sequenza di tratti [secondi, pedale, override], a passi di dt (fotogrammi): dà tutti gli eventi
function corri(s, tratti, o = {}, dt = 1 / 60) {
  const ev = [];
  for (const [dur, thr, altro] of tratti) for (let t = 0; t < dur - 1e-9; t += dt) ev.push(...A.feTick(s, dt, Object.assign({}, base, o, altro || {}, { throttle: thr })).events);
  return ev;
}
const rilascio = (s, o, dt) => corri(s, [[4, 0.8], [0.1, 0.3], [1.2, 0.02]], o, dt);   // tiro a lungo (si scalda lo scarico), poi il piede giù
const kitMom = (m) => Object.assign({ lift: true, limiter: true, shift: true, shiftDown: true }, m);

test('after-fire: rilascio a 4.100 giri con mappa pop & bang e scarico aperto: eventi DOPO il piede giù, con ID e orario', () => {
  const s = A.feCrea(7), ev = rilascio(s, POPS);
  assert.ok(ev.length >= 2, JSON.stringify(ev));
  assert.ok(ev.every((e) => e.kind === 'lift' && e.at > 4.1), 'nessun evento prima di aver mollato il gas');
  assert.ok(ev.some((e) => e.visible) && ev.every((e) => e.strength > 0 && e.sound === true), 'ogni evento chiede il suo botto');
  assert.equal(new Set(ev.map((e) => e.id)).size, ev.length, 'ID tutti diversi');
  assert.ok(ev.every((e, i) => i === 0 || e.id > ev[i - 1].id && e.at >= ev[i - 1].at), 'in ordine');
  assert.ok(ev[0].at - 4.1 >= 0.04 && ev[0].at - 4.1 < 0.25, 'il primo entro un attimo, non dopo mezzo secondo');
});

test('after-fire: l\'auto di serie (centralina e catalizzatore originali) a 4.100 giri non spara, anche se il DFCO è in corso', () => {
  const s = A.feCrea(7), ev = rilascio(s, {});
  assert.deepEqual(ev, []);
  assert.equal(s.log.at(-1).reason, 'centralina_originale');
  assert.equal(s.log.at(-1).rpm >= 4000, true, 'la fotografia del rilascio c\'è anche quando non spara');
});

test('after-fire: il catalizzatore toglie il fuoco, non il rumore (pop udibili, fiamme no)', () => {
  const stock = rilascio(A.feCrea(31), Object.assign({}, POPS, { cat: 'oem', exhaust: 'oem' }));
  assert.ok(stock.length >= 2 && stock.every((e) => !e.visible), 'con cat e scarico di serie: botti ma niente lampo');
  const sport = rilascio(A.feCrea(31), Object.assign({}, POPS, { cat: 'sport', exhaust: 'catback' }));
  const aperto = rilascio(A.feCrea(31), POPS);
  const vis = (x) => x.filter((e) => e.visible).length;
  assert.ok(vis(aperto) >= vis(sport) && vis(aperto) > vis(stock), 'più è aperto più fuoco arriva fuori');
});

test('after-fire: la rimappatura da sola fa poco; la mappa pop & bang di più; il turbo da solo non è anti-lag', () => {
  const remap = rilascio(A.feCrea(5), { ecu: 'remap', cat: 'decat', exhaust: 'race' }), pop = rilascio(A.feCrea(5), POPS);
  assert.ok(remap.length < pop.length, 'la rimappatura spara meno della mappa pop');
  const turbo = rilascio(A.feCrea(5), { turbo: true, boost: 0.8, cat: 'decat', exhaust: 'race' });
  assert.deepEqual(turbo, [], 'turbo montato ma centralina originale e nessun kit: niente anti-lag gratis');
});

test('after-fire: gas parziale costante o giri bassi non fanno raffiche da rilascio', () => {
  assert.deepEqual(corri(A.feCrea(), [[3, 0.35]], POPS), [], 'pedale al 35 % costante');
  assert.deepEqual(rilascio(A.feCrea(), Object.assign({}, POPS, { rpm: 1700 })), [], 'a 1.700 giri non c\'è show gratuito');
  assert.deepEqual(corri(A.feCrea(), [[4, 0.3], [1, 0.02]], POPS), [], 'da un carico leggero (30 %) non c\'è niente da bruciare');
});

test('after-fire: due rilasci distinti sono due gruppi di eventi, nessuno perso', () => {
  const s = A.feCrea(13), a = rilascio(s, POPS), b = rilascio(s, POPS);
  assert.ok(a.length >= 2 && b.length >= 2);
  assert.ok(b[0].id > a.at(-1).id);
});

test('after-fire: un pedale che sbatte (colpetti ogni 0,2 s) non fa una raffica a ogni colpo: periodo refrattario, e lo dice il registro', () => {
  const s = A.feCrea(8), ev = [];
  for (let i = 0; i < 8; i++) ev.push(...corri(s, [[0.1, 0.8], [0.1, 0.02]], POPS));
  const una = rilascio(A.feCrea(8), POPS);
  assert.ok(ev.length <= una.length + 4, `8 colpetti in 1,6 s: ${ev.length} eventi (un rilascio: ${una.length})`);
  assert.ok(s.log.some((r) => r.reason === 'troppo_presto') && s.n.fusi > 0);
});

test('after-fire: stessa scena a 20, 30 e 60 fotogrammi: stessi eventi (il tempo è quello della simulazione, non dei frame)', () => {
  const n = [20, 30, 60].map((f) => rilascio(A.feCrea(44), POPS, 1 / f).length);
  assert.equal(new Set(n).size, 1, `eventi a 20/30/60 fps: ${n}`);
  assert.ok(n[0] >= 2);
});

test('after-fire: un fotogramma bloccato per 180 ms con il rilascio dentro non perde l\'evento: arriva in ritardo, ma arriva', () => {
  const s = A.feCrea(2); let ev = corri(s, [[4, 0.8]], POPS, 1 / 60);
  ev = ev.concat(corri(s, [[0.18, 0.02]], POPS, 0.18));                               // un solo passo lungo: pedale giù
  ev = ev.concat(corri(s, [[1, 0.02]], POPS, 1 / 60));
  assert.ok(ev.length >= 2, 'eventi dopo il blocco');
  assert.ok(ev.some((e) => e.late > 0), 'segnato il ritardo');
});

test('after-fire: valvola dello scarico chiusa: niente eventi e quelli in coda svaniscono; riaperta, niente fantasmi', () => {
  const s = A.feCrea(3); corri(s, [[4, 0.8]], POPS);
  A.feTick(s, 1 / 60, Object.assign({}, base, POPS, { throttle: 0.02 }));              // il rilascio mette in coda i suoi eventi
  assert.ok(s.pending.length > 0);
  const r = A.feTick(s, 1 / 60, Object.assign({}, base, POPS, { throttle: 0.02, valveClosed: true }));
  assert.equal(r.events.length, 0); assert.equal(s.pending.length, 0); assert.equal(r.reason, 'valvola_chiusa');
  assert.deepEqual(corri(s, [[1, 0.02]], POPS), [], 'riaperta la valvola non esce niente dalla coda cancellata');
});

test('after-fire: diesel senza lanciafiamme resta spento; il lanciafiamme (candela nello scarico) spara anche sul diesel', () => {
  assert.deepEqual(rilascio(A.feCrea(), Object.assign({}, POPS, { diesel: true })), []);
  assert.deepEqual(rilascio(A.feCrea(), { diesel: true, kit: 'crackle', kitMom: kitMom() }), []);
  const ev = rilascio(A.feCrea(), { diesel: true, kit: 'lancia', kitMom: kitMom() });
  assert.ok(ev.length >= 3 && ev.every((e) => e.visible && e.cause === 'kit_show'));
});

test('after-fire: un tipo di Luca resta disponibile su qualunque benzina, anche di serie, ma spara dal rilascio vero e non da un conto di botti', () => {
  const ev = rilascio(A.feCrea(9), { kit: 'crackle', kitMom: kitMom(), kitRate: 1.15 });
  assert.ok(ev.length >= 1 && ev.every((e) => e.visible && e.cause === 'kit'), 'serie + tipo: la fiamma c\'è');
  assert.ok(ev.length <= 4, 'una raffica corta, non una finestra di 2,8 s');
  assert.deepEqual(corri(A.feCrea(9), [[3, 0.35]], { kit: 'crackle', kitMom: kitMom() }), [], 'ma non a gas costante');
  const mitra = rilascio(A.feCrea(9), { kit: 'mitraglia', kitMom: kitMom(), kitRate: 2.2 });
  assert.ok(mitra.length > ev.length, 'la mitraglia fa più colpi del crackle');
});

test('after-fire: «Quando escono» e i momenti del tipo vengono prima di tutto', () => {
  assert.deepEqual(rilascio(A.feCrea(9), { kit: 'crackle', kitMom: kitMom(), when: { lift: false, limiter: true, shift: true } }), [], 'rilascio spento');
  const s = A.feCrea(9), ev = rilascio(s, { kit: 'drag', kitMom: kitMom({ lift: false }) });
  assert.deepEqual(ev, [], 'la dragster non spara al rilascio');
  assert.equal(s.log.at(-1).reason, 'il_tipo_non_spara_al_rilascio');
});

test('after-fire: l\'anti-lag di un tipo rally col turbo è una raffica di colpi decisi, non una fiamma continua', () => {
  const ev = rilascio(A.feCrea(21), { kit: 'rally', kitMom: kitMom(), turbo: true, boost: 0.9 });
  assert.ok(ev.length >= 3 && ev.length <= 4 && ev.every((e) => e.cause === 'anti_lag' && e.visible));
  assert.ok(ev[0].strength > ev.at(-1).strength, 'i colpi calano');
  const senza = rilascio(A.feCrea(21), { kit: 'rally', kitMom: kitMom(), turbo: false });
  assert.ok(senza.every((e) => e.cause !== 'anti_lag'), 'senza turbo non è anti-lag');
});

test('after-fire: limitatore: un evento per taglio d\'accensione, nessuno col taglio benzina e mai uno per fotogramma', () => {
  const tagli = (o, nTagli) => { const s = A.feCrea(1); const ev = []; let c = 0;
    for (let i = 0; i < 90; i++) { if (i % 6 === 1 && c < nTagli) c++; ev.push(...A.feTick(s, 1 / 60, Object.assign({}, base, { throttle: 1, rpm: 6900, cat: 'decat', exhaust: 'race' }, o, { cutN: c })).events); } return ev; };
  assert.deepEqual(tagli({ limType: 'fuel' }, 4), [], 'taglio benzina: nessun lampo garantito');
  assert.deepEqual(tagli({ limType: 'soft' }, 4), []);
  const spark = tagli({ limType: 'spark' }, 4);
  assert.equal(spark.length, 4, 'quattro tagli, quattro eventi');
  assert.ok(spark.every((e) => e.kind === 'limiter' && e.cause === 'taglio_accensione'));
  assert.deepEqual(tagli({ limType: 'spark' }, 0), [], 'al limitatore senza nuovi tagli: niente, anche dopo 90 fotogrammi');
  assert.equal(tagli({ kit: 'drift', kitMom: kitMom(), limType: 'fuel' }, 3).length, 3, 'il tipo di Luca spara anche col taglio benzina (resta com\'era)');
  assert.deepEqual(tagli({ kit: 'drag', kitMom: kitMom({ limiter: false }), limType: 'spark' }, 3), []);
});

test('after-fire: cambiata: la flat-shift vera sì, la cambiata normale no; i tipi di Luca col loro carattere', () => {
  const cambia = (o, thr = 0.9, rpm = 5200) => { const s = A.feCrea(4); corri(s, [[3, 0.9]], Object.assign({ rpm }, o)); return A.feTick(s, 0.05, Object.assign({}, base, { rpm, throttle: thr, shiftN: 1 }, o)).events.concat(A.feTick(s, 0.1, Object.assign({}, base, { rpm, throttle: thr, shiftN: 1 }, o)).events); };
  assert.deepEqual(cambia({ limType: 'fuel' }), [], 'cambiata normale: niente flat-shift gratis');
  assert.deepEqual(cambia({ limType: 'spark', shiftFlat: false, cat: 'decat', exhaust: 'race' }), [], 'taglio d\'accensione ma non è una flat-shift');
  const flat = cambia({ limType: 'spark', shiftFlat: true, cat: 'decat', exhaust: 'race' });
  assert.equal(flat.length, 1); assert.equal(flat[0].kind, 'shift'); assert.equal(flat[0].cause, 'flat_shift');
  const jdm = cambia({ kit: 'jdm', kitMom: kitMom() });
  assert.equal(jdm.length, 1); assert.equal(jdm[0].cause, 'kit');
  assert.deepEqual(cambia({ kit: 'jdm', kitMom: kitMom(), when: { lift: true, limiter: true, shift: false } }), [], 'cambiate spente');
  assert.deepEqual(cambia({ kit: 'jdm', kitMom: kitMom() }, 0.2), [], 'cambiata a gas chiuso: niente');
  const giu = cambia({ kit: 'super', kitMom: kitMom(), shiftDown: true }, 0.3, 4500);
  assert.equal(giu.length, 1); assert.equal(giu[0].kind, 'shiftDown');
  assert.deepEqual(cambia({ kit: 'drag', kitMom: kitMom({ shiftDown: false }), shiftDown: true }, 0.3, 4500), [], 'la dragster non spara alla scalata');
});

test('after-fire: chi disegna prende ogni evento una volta sola, non ne perde a 20 fps e scarta quelli troppo vecchi', () => {
  const s = A.feCrea(6), st = {}; let presi = [], fatti = [];
  const passi = [[4, 0.8], [0.1, 0.3], [1.2, 0.02]];
  for (const [dur, thr] of passi) for (let t = 0; t < dur; t += 0.05) {                  // 20 fotogrammi al secondo
    const r = A.feTick(s, 0.05, Object.assign({}, base, POPS, { throttle: thr }));
    fatti.push(...r.events); presi.push(...A.feConsuma(st, s.ring, s.now));
  }
  assert.ok(fatti.length >= 2);
  assert.deepEqual(presi.map((e) => e.id), fatti.map((e) => e.id), 'gli stessi eventi, una volta sola');
  assert.deepEqual(A.feConsuma(st, s.ring, s.now), [], 'seconda lettura: niente di nuovo (nessun doppione)');
  const vecchio = A.feConsuma({}, [{ id: 99999, at: 1, strength: 0.5, visible: true }], 10);
  assert.deepEqual(vecchio, [], 'un evento di 9 s fa non spara in ritardo');
  const st2 = {}; A.feConsuma(st2, [{ id: 99999, at: 1, strength: 0.5 }], 10); assert.equal(st2.persi, 1, 'e lo si conta');
});

test('after-fire: cambio auto: lo stato riparte pulito ma gli ID no, quindi chi disegna non si blocca', () => {
  const a = A.feCrea(1, 'e36'), b = A.feCrea(1, 'v40');
  const ea = rilascio(a, POPS), eb = rilascio(b, POPS);
  assert.ok(eb[0].id > ea.at(-1).id);
  assert.equal(b.car, 'v40'); assert.equal(b.ring.every((e) => e.id > ea.at(-1).id), true, 'niente fantasmi dell\'auto di prima');
});

test('after-fire: il registro dice perché non ha sparato e si esporta in CSV', () => {
  const s = A.feCrea(2); rilascio(s, {}); rilascio(s, POPS);
  const motivi = new Set(s.log.map((r) => r.reason));
  assert.ok(motivi.has('centralina_originale') && motivi.has('fiamma'));
  const csv = A.feCsv(s.log).split('\n');
  assert.equal(csv[0], 't,car,id,kind,cause,rpm,strength,visible,reason,heat');
  assert.equal(csv.length, s.log.length + 1);
  assert.ok(s.log.length <= A.FE.logN);
});

// ---------------------------------------------------------------- con la fisica vera: il test del difetto
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js'].map(leggi).join('\n');
const E = new Function(src + ';return { CARS, SupraSim, TUNING_SUPRA, TUNING_V40 }')();
const H = 1 / 240;
function crea(id, pezzi) {
  const c = E.CARS[id], sel = Object.assign(Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id])), pezzi);
  const s = new E.SupraSim(); s.setCar(Object.assign({}, c.P)); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW;
  const p = c.params(sel); s.setTune(p.sim); s.setIgnition(true);
  Object.assign(s.cfg, { autoClutch: true, pops: !!p.sim.ecuPops });
  let ok = 0; for (let t = 0; t < 4; t += H) { ok = s.running ? ok + H : 0; s.setStarter(ok < 0.4); s.update(H); s.events.length = 0; }
  return { s, p, sel };
}
// tira in terza fino a ~4.100 giri a pedale 75 %, poi lascia: dà gli eventi del controllore guardando il pedale, e quanto è durato il DFCO
function manovra(id, pezzi, pedaleGiu = 0) {
  const { s, p, sel } = crea(id, pezzi), fe = A.feCrea(5, id), ev = [], t0 = { v: null }; let dfco = 0, lift = null, t = 0, fotogramma = 0;
  s.shift(1); for (let i = 0; i < 240 * 2.9; i++) { s.in.thr = 0.9; s.in.clutch = 0; s.update(H); s.events.length = 0; }   // la prima fino a ~16 m/s, poi la terza: i giri ricadono a ~4.000
  s.shift(3); s.setTune(p.sim);
  const io = (thr) => ({ running: s.running, throttle: thr, load: thr, rpm: s.rpm, limiter: s.P.limiter, boost: 0, turbo: ((p.sim.turbo && p.sim.turbo.max) || 0) > 0, diesel: false,
    kit: '', kitMom: null, ecu: sel.ecu, pops: !!p.sim.ecuPops, cat: sel.cat, exhaust: sel.exhaust, limType: (s.tune && s.tune.limType) || 'fuel', sparkCut: !!p.sim.sparkCut,
    when: { lift: true, limiter: true, shift: true }, cutN: s.cutN | 0, shiftN: s.shiftN | 0 });
  const passo = (thr, sec) => { for (let k = 0; k < sec * 60; k++) { s.in.thr = thr; s.in.clutch = 0; for (let j = 0; j < 4; j++) { s.update(H); s.events.length = 0; } t += 1 / 60; fotogramma++;
    if (s.cut === 1) dfco++; if (lift === null && thr < 0.15 && s.cut === 1) lift = { t, rpm: s.rpm }; ev.push(...A.feTick(fe, 1 / 60, io(thr)).events.map((e) => Object.assign(e, { fotogramma, cut: s.cut }))); } };
  passo(0.75, 0.6);                                                                      // la cambiata si completa (i giri crollano a ~2.800)
  let guard = 0; while (s.rpm < 3950 && guard++ < 60) passo(0.75, 0.25);              // poi sale in terza fino a ~4.000 giri
  passo(0.75, 0.5); const rpm0 = s.rpm; lift = null; const tLift = t; passo(pedaleGiu, 3);
  return { ev, dfco: dfco / 60, rpm0, tLift, lift, s, fe };
}

test('after-fire con la fisica vera: E36 di serie a ~4.100 giri, piede giù: il DFCO scatta ma il fuoco no', () => {
  const r = manovra('e36', {});
  assert.ok(r.rpm0 > 3500, `giri al rilascio ${r.rpm0}`);
  assert.ok(r.dfco > 0.5, `il taglio carburante in decelerazione c'è (${r.dfco.toFixed(2)} s): è quello che il vecchio innesco scambiava per carburante`);
  assert.deepEqual(r.ev.filter((e) => e.visible), [], 'di serie: nessuna fiamma');
});

test('after-fire con la fisica vera: E36 con mappa pop & bang, decat e scarico da gara: eventi DOPO il pedale, mentre il motore è in DFCO', () => {
  const r = manovra('e36', { ecu: 'popbang', cat: 'decat', exhaust: 'race' });
  assert.ok(r.ev.length >= 2, `eventi ${r.ev.length}`);
  assert.ok(r.ev.every((e) => e.at >= r.tLift - 0.1), 'nessun evento prima del rilascio');
  assert.ok(r.ev.some((e) => e.visible && e.cut === 1), 'almeno una fiamma esce mentre il DFCO è attivo: l\'innesco non dipende dal taglio');
  assert.ok(r.ev[0].at - r.tLift < 0.3, `il primo entro ${(r.ev[0].at - r.tLift).toFixed(2)} s`);
  assert.ok(r.ev.length <= 4, 'una raffica breve');
});

test('after-fire con la fisica vera: il limitatore a taglio d\'accensione conta un evento per taglio (e col taglio benzina nessuno)', () => {
  const corse = (pezzi) => { const { s, p, sel } = crea('e36', pezzi), fe = A.feCrea(5), ev = []; s.shift(1); s.setTune(p.sim);
    for (let k = 0; k < 240 * 6; k++) { s.in.thr = 1; s.in.clutch = 0; s.update(H); s.events.length = 0;
      if (k % 4 === 0) ev.push(...A.feTick(fe, 1 / 60, { running: s.running, throttle: 1, load: 1, rpm: s.rpm, limiter: s.P.limiter, cat: sel.cat, exhaust: sel.exhaust, ecu: sel.ecu, limType: (s.tune && s.tune.limType) || (p.sim.sparkCut ? 'spark' : 'fuel'), sparkCut: !!p.sim.sparkCut,
        when: { lift: true, limiter: true, shift: true }, cutN: s.cutN | 0, shiftN: s.shiftN | 0 }).events); }
    return { ev, tagli: s.cutN | 0 }; };
  const fuel = corse({}), spark = corse({ ecu: 'standalone', cat: 'decat', exhaust: 'race' });
  assert.ok(fuel.tagli > 0 && fuel.ev.length === 0, `taglio benzina: ${fuel.tagli} tagli, ${fuel.ev.length} eventi`);
  if ((spark.tagli | 0) > 0) assert.ok(spark.ev.length > 0 && spark.ev.length <= spark.tagli, `accensione: ${spark.tagli} tagli, ${spark.ev.length} eventi`);
});

test('afterfire.js è caricato da index.html, dopo fiamme.js e prima di effetti2d.js; la fisica espone i contatori', () => {
  const html = leggi('index.html'), a = html.indexOf('afterfire.js');
  assert.ok(a > html.indexOf('src="fiamme.js"') && a < html.indexOf('src="effetti2d.js"'));
  const sim = leggi('sim.js'); assert.match(sim, /this\.cutN = /); assert.match(sim, /this\.shiftN = /);
});

test('after-fire: il modulo conosce TUTTI gli id di centralina, catalizzatore e scarico di tutte le auto (un pezzo nuovo non resta fuori in silenzio)', () => {
  const cataloghi = [E.TUNING_SUPRA, E.TUNING_V40, ...Object.values(E.CARS).map((c) => c.tuning)], mancano = new Set();
  for (const T of cataloghi) for (const [reparto, mappa] of [['ecu', A.FE.mappa], ['cat', A.FE.cat], ['exhaust', A.FE.scarico]])
    if (T[reparto]) for (const it of T[reparto].items) if (!(it.id in mappa)) mancano.add(reparto + ':' + it.id);
  assert.deepEqual([...mancano], []);
});

test('after-fire: la fisica ricorda com\'era l\'ultima cambiata (scalata e flat-shift) anche se il fotogramma la vede dopo', () => {
  const { s } = crea('e36', {}); s.shift(1); for (let i = 0; i < 240; i++) { s.in.thr = 0.9; s.in.clutch = 0; s.update(H); s.events.length = 0; }
  const n = s.shiftN; s.shift(2); assert.equal(s.shiftN, n + 1); assert.equal(s.shiftDownLast, false);
  for (let i = 0; i < 240; i++) { s.in.thr = 0.5; s.update(H); s.events.length = 0; }
  s.shift(1); assert.equal(s.shiftDownLast, true, 'scalata'); assert.equal(s.shiftN, n + 2);
});

test('after-fire: con lo swap motore (pezzi «supra:decat», «supra:straight») le fiamme escono come coi pezzi dell\'auto (v0.220)', () => {
  const swap = { ecu: 'supra:popbang', pops: true, cat: 'supra:decat', exhaust: 'supra:straight' };
  const a = rilascio(A.feCrea(7), POPS), b = rilascio(A.feCrea(7), swap), oem = rilascio(A.feCrea(7), { ecu: 'supra:popbang', pops: true, cat: 'oem', exhaust: 'oem' });
  assert.ok(b.some((e) => e.visible), 'con lo swap si vedono le fiamme');
  assert.equal(b.filter((e) => e.visible).length, a.filter((e) => e.visible).length, 'stessi eventi visibili dei pezzi senza prefisso');
  assert.ok(b.filter((e) => e.visible).length > oem.filter((e) => e.visible).length, 'il catalizzatore tolto conta anche con lo swap');
});

test('stato auto: l’ultimo rilascio distingue filtro, fiamma e comando spento senza contare una cambiata', () => {
  const muted = A.feCrea(7);
  rilascio(muted, { ...POPS, cat: 'oem', exhaust: 'oem' });
  assert.ok(muted.lastLift.events > 0);
  assert.equal(muted.lastLift.visible, 0);
  const open = A.feCrea(7);
  rilascio(open, POPS);
  assert.ok(open.lastLift.visible > 0);
  const old = { ...open.lastLift };
  corri(open, [[1, 0.8, { shiftN: 1, shiftFlat: true }]], { ...POPS, limType: 'spark' });
  assert.deepEqual(open.lastLift, old);
  const off = A.feCrea(7);
  rilascio(off, { ...POPS, when: { lift: false } });
  assert.equal(off.lastLift.reason, 'spento_dall_utente');
  assert.equal(off.lastLift.events, 0);
});
