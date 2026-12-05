// Progetto bang (v0.253): libreria dei botti dello scarico (bang.js, audio/bang/, docs/bang/)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { BANG_LIB, bangScegli, bangGain } = require('../bang.js');

const DIR = path.join(__dirname, '..', 'audio', 'bang');

function leggiWav(f) {
  const b = fs.readFileSync(f);
  assert.strictEqual(b.toString('ascii', 0, 4), 'RIFF', f);
  const sr = b.readUInt32LE(24), bits = b.readUInt16LE(34), ch = b.readUInt16LE(22);
  let o = 12; while (b.toString('ascii', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4);
  const n = b.readUInt32LE(o + 4) / 2, x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = b.readInt16LE(o + 8 + 2 * i) / 32768;
  return { sr, bits, ch, x };
}

test('ogni botto della libreria ha i suoi file, mono 16 bit, corti', () => {
  for (const [id, L] of Object.entries(BANG_LIB)) {
    for (let i = 1; i <= L.n; i++) {
      const f = path.join(DIR, id, i + '.wav');
      assert.ok(fs.existsSync(f), 'manca ' + f);
      const w = leggiWav(f);
      assert.strictEqual(w.ch, 1); assert.strictEqual(w.bits, 16);
      assert.ok(w.x.length / w.sr < 1.0, id + ' troppo lungo (niente code da eco)');
    }
  }
  const cartelle = fs.readdirSync(DIR).filter((d) => fs.statSync(path.join(DIR, d)).isDirectory());
  assert.deepStrictEqual(cartelle.sort(), Object.keys(BANG_LIB).sort(), 'catalogo e cartella non coincidono');
});

test('i botti sono puliti: niente saturazione, niente coda lunga, finiscono in silenzio', () => {
  for (const id of Object.keys(BANG_LIB)) {
    const { x, sr } = leggiWav(path.join(DIR, id, '1.wav'));
    let sat = 0, pk = 0; for (const v of x) { if (Math.abs(v) > 0.999) sat++; pk = Math.max(pk, Math.abs(v)); }
    assert.strictEqual(sat, 0, id + ' satura');
    // dopo 0,3 s quasi niente: un'eco o un riverbero lascerebbero energia
    const rms = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
    const testa = rms(0, Math.round(0.08 * sr)), coda = rms(Math.round(0.3 * sr), x.length);
    assert.ok(20 * Math.log10(coda / testa + 1e-12) < -18, id + ': coda troppo forte');
    assert.ok(Math.abs(x[x.length - 1]) < 0.002, id + ': finisce con un click');
  }
});

test('scelta del botto secondo scarico, motore e momento', () => {
  assert.strictEqual(bangScegli({ cyl: 4, exLv: 2, exId: 'catback' }, 'rilascio'), 'pieno');
  assert.strictEqual(bangScegli({ cyl: 6, exLv: 1 }, 'rilascio'), 'cannone');
  assert.strictEqual(bangScegli({ cyl: 4, exLv: 3, exId: 'race' }, 'rilascio'), 'secco');
  assert.strictEqual(bangScegli({ cyl: 4, exLv: 1, decat: true }, 'rilascio'), 'secco');
  assert.strictEqual(bangScegli({ cyl: 3, exLv: 1 }, 'rilascio'), 'schiocco');
  assert.strictEqual(bangScegli({ cyl: 3, exLv: 1 }, 'rilascio', true), 'pieno');
  assert.strictEqual(bangScegli({ limId: '2step' }, 'limitatore'), 'doppio');
  assert.strictEqual(bangScegli({ limId: 'oem' }, 'limitatore'), 'secco');
  assert.strictEqual(bangScegli(null, 'rilascio'), 'schiocco');      // niente info: di serie
  for (const id of ['pieno', 'secco', 'cannone', 'schiocco', 'doppio']) assert.ok(BANG_LIB[id]);
});

test('volume: il botto grosso più forte, sempre con un tetto', () => {
  assert.ok(bangGain(1, true) > bangGain(1, false));
  assert.ok(bangGain(99, true) <= 1.0, 'tetto');
  assert.ok(bangGain(0, false) > 0);
});

test('dsp.js: senza il flag bang i botti si sentono come prima, col flag si contano ma non suonano', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'dsp.js'), 'utf8');
  assert.ok(/this\.popMute = fx\.bang \? 0 : 1/.test(src));
  assert.ok(/this\.popMute = 1;/.test(src), 'di serie 1: Supra e V40 come prima');
  assert.ok(/const pOld = this\.popClean \? 0 : this\.popMute;/.test(src) && /popDry = pd \* this\.popMute;/.test(src), 'la libreria zittisce sia il botto di prima sia quello pulito');
  assert.ok((src.match(/\* pOld/g) || []).length >= 4);
});

// ---- botto pulito (v0.262, dsp.js fx.popClean): il botto di prima, senza tubo che risuona, eco e saturazione
const dspPop = (env, pulito, auto = 'v40') => {
  const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
  const { EngineDSP, CARS } = new Function(src + ';return { EngineDSP, CARS };')();
  const c = CARS[auto], sel = Object.assign({}, c.presets[0].sel, { ecu: 'popbang' }), tp = c.params(sel);
  const SR = 48000, d = new EngineDSP(SR), B = 128, N = SR, L = new Float32Array(N), bl = new Float32Array(B), br = new Float32Array(B);
  d.msg({ cfg: { tune: tp.dsp, view: 1, vol: 0.8, pops: 1, fx: { popClean: pulito } } }); d.msg({ env });
  const p = { rpm: 0, charge: 0, air: 0, thr: 0, boost: 0, turbo: 0, cut: 0, ovr: 0, running: 0, starter: 0, speed: 0 };
  for (let i = 0; i < N; i += B) { d.msg({ p, ev: [], pop: i === B * 40 ? 1 : undefined }); d.render(bl, br, B); L.set(bl.subarray(0, Math.min(B, N - i)), i); }
  const t0 = B * 40, rms = (a, b) => { let s = 0; for (let i = t0 + a; i < t0 + b; i++) s += L[i] * L[i]; return Math.sqrt(s / (b - a)); };
  let pk = 0; for (let i = t0; i < t0 + SR * 0.1; i++) pk = Math.max(pk, Math.abs(L[i]));
  return { pk, testa: rms(0, SR * 0.04), coda: rms(SR * 0.15, SR * 0.5) };
};

test('botto pulito: niente coda né eco (uguale in strada, città e galleria), niente tetto, si sente', () => {
  const db = (a, b) => 20 * Math.log10(a / b);
  for (const env of [0, 1, 2]) {
    const v = dspPop(env, 0), n = dspPop(env, 1);
    assert.ok(db(n.coda, n.testa) < -28, `ambiente ${env}: coda pulita ${db(n.coda, n.testa).toFixed(1)} dB`);
    assert.ok(db(v.coda, v.testa) > db(n.coda, n.testa) + 10, `ambiente ${env}: prima la coda era molto più lunga`);
    assert.ok(n.pk < 0.98, 'non arriva al tetto: niente saturazione'); assert.ok(n.pk > 0.4, 'si sente: picco ' + n.pk.toFixed(2));
  }
  const a = dspPop(0, 1), b = dspPop(2, 1);
  assert.ok(Math.abs(a.testa - b.testa) / a.testa < 0.02 && Math.abs(a.coda - b.coda) / a.coda < 0.05, 'la galleria non aggiunge niente al botto pulito');
});

test('botto pulito: senza il flag dsp.js resta quello di prima (Supra e V40 come prima)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'dsp.js'), 'utf8');
  assert.ok(/this\.popClean = 0;/.test(src) && /this\.popClean = fx\.popClean \? 1 : 0;/.test(src));
  const ix = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(/popClean: bottiVecchi\(\) \? 0 : 1/.test(ix), 'nel gioco è acceso di serie');
});
