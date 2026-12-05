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

test('lingua: si cambia anche a partita in corso (Impostazioni → Lingua, salva e riprende in strada)', () => {
  const leggi = (f) => fs.readFileSync(path.join(R, f), 'utf8');
  const L = leggi('lingua.js'), M = leggi('menu.js'), H = leggi('index.html');
  assert.ok(L.includes('const cambia = ') && L.includes("sessionStorage.setItem('nr_riprendi', '1')") && L.includes('panel: () => pannello()'));
  // il riquadro va dichiarato prima del ritorno anticipato in italiano
  assert.ok(L.indexOf('function pannello()') < L.indexOf('if (!attiva) { dopo(); return; }'));
  assert.ok(M.includes("['lingua', 'Lingua', [panel('Lingua del gioco', [NightLingua.panel()])]]"));
  assert.ok(H.includes("sessionStorage.getItem('nr_riprendi')"));
  for (const f of ['en', 'pt']) assert.ok(leggi(`lingue/${f}.js`).includes('"Lingua del gioco"'));
});

test('lingua: il programma per Windows copia anche i dizionari (lingue/) e le altre cartelle del gioco', () => {
  const copia = fs.readFileSync(path.join(R, 'desktop', 'copia-gioco.js'), 'utf8');
  const lista = (copia.match(/for \(const dir of \[([^\]]+)\]\)/) || [])[1] || '';
  const cartelle = new Set([...lista.matchAll(/'([^']+)'/g)].map((m) => m[1]));
  assert.ok(cartelle.has('lingue'), 'senza lingue/ il programma resta in italiano');
  // ogni cartella da cui index.html carica script, stili o immagini dev'essere copiata
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([a-z_]+)\/[^"]+"/g)) assert.ok(cartelle.has(m[1]), m[1]);
});
