// Le lingue (v0.241): i due dizionari hanno le stesse frasi e rispettano i segnaposto.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const R = path.resolve(__dirname, '..');

function dati() {
  const window = {};
  for (const id of ['en', 'pt']) new Function('window', fs.readFileSync(path.join(R, 'lingue', id + '.js'), 'utf8'))(window);
  return window.NR_LINGUA_DATI;
}

test('lingue: inglese e portoghese hanno le stesse frasi e gli stessi {t}', () => {
  const D = dati();
  const en = Object.keys(D.en), pt = new Set(Object.keys(D.pt));
  assert.ok(en.length > 1000, 'dizionario inglese troppo corto');
  assert.deepStrictEqual(en.filter((k) => !pt.has(k)), [], 'frasi solo in inglese');
  assert.deepStrictEqual([...pt].filter((k) => !(k in D.en)), [], 'frasi solo in portoghese');
  const conta = (s, re) => (s.match(re) || []).length;
  for (const id of ['en', 'pt']) for (const [k, v] of Object.entries(D[id])) {
    assert.strictEqual(typeof v, 'string', id + ': ' + k);
    assert.strictEqual(conta(v, /\{t\}/g), conta(k, /\{t\}/g), id + ' {t}: ' + k);
    for (const m of v.match(/\{\d+\}/g) || []) assert.ok(k.includes(m), id + ' ' + m + ' non è nella frase: ' + k);
  }
});

test('lingue: lingua.js si carica prima della sigla e la scelta sta in Grafica', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const s = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(s.indexOf('lingua.js'), 1);
  assert.ok(html.includes('id="linguaSel"'));
  assert.ok(fs.readFileSync(path.join(R, 'menu.js'), 'utf8').includes("labelOf('linguaSel')"));
});
