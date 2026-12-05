// Progetto bang (v0.251): libreria dei botti dello scarico (bang.js, audio/bang/, docs/bang/)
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
  assert.ok((src.match(/\* this\.popMute/g) || []).length >= 4);
});
