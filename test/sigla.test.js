// La sigla deve intercettare i tasti prima degli altri script e usare il marchio originale.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const R = path.resolve(__dirname, '..');

test('la sigla si carica subito dopo leggero.js e lingua.js, prima di ogni altro script', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const script = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(script[0], 'leggero.js');
  // lingua.js (v0.241) sta tra le due: la scelta della lingua prende i tasti prima della sigla e ne traduce le scritte
  assert.strictEqual(script[1], 'lingua.js');
  assert.strictEqual(script[2], 'sigla.js');
});

test('la sigla e il titolo usano il logo originale a 2048×1152', () => {
  const logo = 'img/dms/duo-maniacs-studio.png';
  const png = fs.readFileSync(path.join(R, logo));
  assert.strictEqual(png.toString('hex', 1, 4), '504e47');
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  assert.deepStrictEqual([w, h], [2048, 1152]);
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  assert.ok(html.includes(`src="${logo}"`));
  const src = fs.readFileSync(path.join(R, 'sigla.js'), 'utf8');
  assert.ok(src.includes(`img: '${logo}'`));
  assert.doesNotMatch(src, /image-rendering:\s*pixelated/);
  assert.match(src, /navigator\.webdriver/);
  assert.match(src, /sessionStorage/);
});

test('nel browser la sigla aspetta un tasto (per poter suonare), il secondo la salta; nel programma per Windows parte da sola', () => {
  const src = fs.readFileSync(path.join(R, 'sigla.js'), 'utf8');
  assert.match(src, /tasto: [^,]*'PREMI UN TASTO'/);
  assert.match(src, /let premuto = !SIG\.tasto \|\| !!window\.nightUpdate;/);
  assert.match(src, /if \(!premuto\) \{ premuto = true;[^}]*return; \}\s*chiudi\(true\);/);
  assert.match(src, /NightSigla\.suono\(\)/);
});

test('la sigla ha il suo suono (versione calda), che parte col tasto', () => {
  const src = fs.readFileSync(path.join(R, 'sigla.js'), 'utf8');
  const m = /audio: '([^']+)'/.exec(src); assert.ok(m, 'manca SIG.audio');
  assert.ok(fs.statSync(path.join(R, m[1])).size > 20000, 'manca il file ' + m[1]);
  assert.match(src, /suono: suona/);
});
