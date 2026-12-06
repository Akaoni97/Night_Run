// Centralina programmabile (v0.260, centralina.js): mappa motore e limitatore a ritmo
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../centralina.js');

const carica = () => {
  const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
  return new Function(src + ';return { SupraSim, CARS };')();
};

test('mappa vuota o tutta a zero: la fisica non cambia (Supra e V40 come prima)', () => {
  const TP = { sim: { pw: 1.07, camLow: 1, camHigh: 1, turbo: { max: 0.8 } }, dsp: {} }, prima = JSON.stringify(TP);
  C.ecuApplica(TP, {}, { turbo: true }); assert.strictEqual(JSON.stringify(TP), prima);
  C.ecuApplica(TP, { mix: 0, adv: 0, boost: 0, vvt: 0, pop: 0 }, { turbo: true }); assert.strictEqual(JSON.stringify(TP), prima);
});

test('livelli: originale niente, rimappatura le basi a corsa corta, stand-alone tutto, pop & bang anche gli scoppi', () => {
  const T = { ecu: { items: [{ id: 'oem' }, { id: 'remap' }, { id: 'standalone' }, { id: 'popbang', sim: { pops: true } }] } };
  assert.strictEqual(C.ecuLivello(T, { ecu: 'oem' }), 0);
  assert.strictEqual(C.ecuLivello(T, { ecu: 'remap' }), 1);
  assert.strictEqual(C.ecuLivello(T, { ecu: 'standalone' }), 2);
  assert.strictEqual(C.ecuLivello(T, { ecu: 'popbang' }), 3);
  assert.strictEqual(C.ecuRange('mix', 0, {}), null);
  assert.deepStrictEqual(C.ecuRange('mix', 1, {}), { min: -3, max: 2 });
  assert.strictEqual(C.ecuRange('vvt', 1, {}), null);
  assert.ok(C.ecuRange('vvt', 2, {}));
  assert.strictEqual(C.ecuRange('pop', 2, {}), null);
  assert.ok(C.ecuRange('pop', 3, {}));
  assert.strictEqual(C.ecuRange('boost', 3, { turbo: false }), null, 'niente turbo sugli aspirati');
  assert.strictEqual(C.ecuRange('pop', 3, { diesel: true }), null, 'niente scoppi sui diesel');
  assert.deepStrictEqual(C.ecuNorm({ mix: 9, adv: -9, vvt: 3 }, 1, {}), { mix: 2, adv: -3, boost: 0, vvt: 0, pop: 0 });
});

test('fisica romanzata: magra e anticipo spingono, troppo anticipo batte e perde, ricca è più sicura', () => {
  const e0 = C.ecuEffetti({}, {}), magra = C.ecuEffetti({ mix: 2 }, {}), ricca = C.ecuEffetti({ mix: -2 }, {});
  assert.ok(magra.pw > e0.pw && ricca.pw < e0.pw);
  assert.ok(magra.rischio > e0.rischio && ricca.rischio === 0);
  assert.ok(magra.fuelK < 1 && ricca.fuelK > 1, 'magra beve meno, ricca di più');
  const giusto = C.ecuEffetti({ adv: 2 }, {}), troppo = C.ecuEffetti({ adv: 4, mix: 3 }, { turbo: true, }), turbo = C.ecuEffetti({ adv: 4, boost: 2 }, { turbo: true });
  assert.ok(giusto.pw > e0.pw && giusto.knock === 0);
  assert.ok(troppo.knock > 0 && turbo.knock > 0, 'col turbo e la miscela magra l\'anticipo batte');
  assert.ok(turbo.pw < C.ecuEffetti({ adv: 2, boost: 2 }, { turbo: true }).pw, 'oltre il battito si perde');
  const basso = C.ecuEffetti({ vvt: -3 }, {}), alto = C.ecuEffetti({ vvt: 3 }, {});
  assert.ok(basso.camLow > 1 && basso.camHigh < 1 && alto.camHigh > 1 && alto.camLow < 1);
  assert.strictEqual(C.ecuEffetti({ pop: -2 }, {}).popOn, false);
});

test('ogni mappa pronta è dentro la corsa della stand-alone pop & bang', () => {
  for (const M of C.ECU_MAPPE) assert.deepStrictEqual(C.ecuNorm(M.v, 3, { turbo: true }), Object.assign({ mix: 0, adv: 0, boost: 0, vvt: 0, pop: 0 }, M.v), M.id);
});

test('la mappa Pista dà cavalli veri sulla V40 (stessa fisica del banco)', () => {
  const { SupraSim, CARS } = carica(), c = CARS.v40, sel = Object.assign({}, c.presets[0].sel, { ecu: 'standalone' });
  const picco = (m) => { const TP = c.params(sel); C.ecuApplica(TP, C.ecuNorm(m, 2, {}), {}); const s = new SupraSim(); s.setCar(Object.assign({}, c.P)); s.setTune(TP.sim); return s.estimatePeak(); };
  const a = picco({}), b = picco(C.ECU_MAPPE.find((q) => q.id === 'pista').v);
  assert.ok(b.cv - a.cv > 4 && b.cv - a.cv < a.cv * 0.10, `+${(b.cv - a.cv).toFixed(1)} CV su ${a.cv.toFixed(0)}`);
});

test('ritmo: serve il taglio d\'accensione, passi validi, tempo nei limiti', () => {
  assert.strictEqual(C.ecuRitmo({ on: true, passi: '1010101010101010', ms: 45 }, false), null);
  assert.strictEqual(C.ecuRitmo({ on: false, passi: '1010101010101010', ms: 45 }, true), null);
  assert.strictEqual(C.ecuRitmo({ on: true, passi: '0000000000000000', ms: 45 }, true), null);
  const r = C.ecuRitmo({ on: true, passi: '1000100010001000', ms: 999, dove: 'lim' }, true);
  assert.strictEqual(r.ms, C.ECU.msMax); assert.strictEqual(r.passi.length, 16); assert.ok(r.lim && !r.lch);
  for (const Q of C.ECU_RITMI) { assert.ok(/^[012]{16}$/.test(Q.passi), Q.id); assert.ok(Q.ms >= C.ECU.msMin && Q.ms <= C.ECU.msMax); assert.ok(Q.sw >= 0 && Q.sw <= 0.45); }
  assert.ok(C.ECU_RITMI.filter((Q) => Q.passi.includes('2')).length >= 8, 'le melodie hanno gli accenti (v0.270)');
  const q = C.ecuRitmo({ on: true, passi: '2010201020102010', ms: 60, sw: 0.9 }, true);
  assert.deepStrictEqual(q.passi.slice(0, 4), [2, 0, 1, 0]); assert.strictEqual(q.sw, 0.45, 'swing nei limiti');
  const tt = C.ecuTempi(4, 100, 0.33); assert.ok(Math.abs(tt[1] - 0.133) < 1e-9 && Math.abs(tt[2] - 0.2) < 1e-9, 'swing: il passo dispari arriva dopo');
});

test('limitatore a ritmo nella fisica: taglia quante volte dice la sequenza e il motore non scappa', () => {
  const { SupraSim, CARS } = carica(), c = CARS.v40, TP = c.params(Object.assign({}, c.presets[0].sel, { ecu: 'standalone' }));
  const prova = (passi, ms) => {
    const s = new SupraSim(); s.setCar(Object.assign({}, c.P)); s.setTune(TP.sim); s.P.mass = c.mass;
    s.setIgnition(true); for (let t = 0; t < 4; t += 1 / 60) { s.setStarter(t < 1.2); s.update(1 / 60); }
    s.P.limSeq = passi ? C.ecuRitmo({ on: true, passi, ms }, true) : null;
    for (let t = 0; t < 1.5; t += 1 / 60) { s.in.thr = 1; s.update(1 / 60); }
    const n0 = s.cutN | 0; let mx = 0;
    for (let t = 0; t < 3; t += 1 / 60) { s.in.thr = 1; s.update(1 / 60); mx = Math.max(mx, s.rpm); }
    return { tagli: (s.cutN | 0) - n0, mx, lim: s.P.limiter };
  };
  const radi = prova('1000000010000000', 60), fitti = prova('1010101010101010', 45), fila = prova('1111000011110000', 50);
  assert.ok(Math.abs(radi.tagli - 3 / 0.48) <= 2, `radi: ${radi.tagli} tagli in 3 s (attesi ~6)`);
  assert.ok(fitti.tagli > radi.tagli * 3, `fitti: ${fitti.tagli}`);
  // v0.270: quattro colpi di fila sono quattro tagli (prima un taglio lungo solo): 8 colpi a giro di 0,8 s → ~30 in 3 s
  assert.ok(Math.abs(fila.tagli - 30) <= 4, `colpi di fila: ${fila.tagli} tagli in 3 s (attesi ~30)`);
  assert.ok(radi.mx < radi.lim + 400 && fitti.mx < fitti.lim + 400 && fila.mx < fila.lim + 400, 'oltre il limitatore + 300 taglia comunque');
});

test('limitatore a ritmo: l\'accento taglia più a lungo, i colpi si contano (seqN), il suono parte dalla fisica (T.seq)', () => {
  const { SupraSim, CARS } = carica(), c = CARS.v40, TP = c.params(Object.assign({}, c.presets[0].sel, { ecu: 'standalone' }));
  const prova = (passi) => {
    const s = new SupraSim(); s.setCar(Object.assign({}, c.P)); s.setTune(TP.sim); s.P.mass = c.mass;
    s.setIgnition(true); for (let t = 0; t < 4; t += 1 / 60) { s.setStarter(t < 1.2); s.update(1 / 60); }
    s.P.limSeq = C.ecuRitmo({ on: true, passi, ms: 60 }, true);
    for (let t = 0; t < 1.5; t += 1 / 60) { s.in.thr = 1; s.update(1 / 60); }
    let tagliato = 0, tot = 0, seq = 0; const n0 = s.seqN | 0;
    for (let t = 0; t < 3; t += 1 / 400) { s.in.thr = 1; s.update(1 / 400); tot++; if (s.cut === 2) tagliato++; if (s.audioParams().seq) seq++; }
    return { quota: tagliato / tot, colpi: (s.seqN | 0) - n0, seq: seq / tot, big: s.seqBig };
  };
  const piano = prova('1000100010001000'), forte = prova('2000200020002000');
  assert.ok(forte.quota > piano.quota * 1.3, `accento: taglio ${(forte.quota * 100).toFixed(0)} % contro ${(piano.quota * 100).toFixed(0)} %`);
  assert.ok(Math.abs(piano.colpi - 3 / 0.24) <= 2, `colpi contati: ${piano.colpi} (attesi ~12)`);
  assert.ok(forte.big === true && piano.big === false, 'seqBig dice se l\'ultimo colpo era un accento');
  assert.ok(piano.seq > 0.95, 'audioParams.seq acceso per tutto il ritmo');
});
