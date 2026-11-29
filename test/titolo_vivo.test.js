// Schermata iniziale viva (titolo_vivo.js, v0.174): caricata dopo titolo.js, disegna con una copia del gioco e non tocca la partita.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const R = path.resolve(__dirname, '..');

test('titolo_vivo.js viene subito dopo titolo.js e usa una copia del gioco', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const script = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(script[script.indexOf('titolo.js') + 1], 'titolo_vivo.js');
  const src = fs.readFileSync(path.join(R, 'titolo_vivo.js'), 'utf8');
  assert.match(src, /Object\.create\(G\)/);                 // la partita vera non si tocca
  assert.match(src, /st\.s = Object\.assign\(\{\}, G\.s/);   // km suoi
  assert.match(src, /titolo=fermo/);                        // il quadro di prima resta per le prove
});

test('v0.199: lo sfondo vivo del titolo è solo città e traffico, senza auto del giocatore né protagonista', () => {
  const fs = require('node:fs'), path = require('node:path');
  const src = fs.readFileSync(path.join(__dirname, '..', 'titolo_vivo.js'), 'utf8');
  assert.match(src, /v\.senzaAuto = true/);
  assert.doesNotMatch(src, /setCar\('e36'/, 'niente più la E36 blu');
  assert.match(src, /traffico: \[1, 2, 3\]/);
  const s2d = fs.readFileSync(path.join(__dirname, '..', 'street2d.js'), 'utf8');
  assert.match(s2d, /const entA = this\.senzaAuto \? 0/);
});

test('v0.201: corsie larghe uguali, ruote dentro la corsia (la terza non più sulla riga del bordo); nel titolo i pesanti a destra', () => {
  const fs = require('node:fs'), path = require('node:path');
  const s2d = fs.readFileSync(path.join(__dirname, '..', 'street2d.js'), 'utf8');
  const laneY = new Function('return ' + /laneY\(z\) \{[^\n]*\}/.exec(s2d)[0].replace(/^laneY\(z\) \{/, 'function (z) {'))();
  const righe = JSON.parse(/const STRADA_RIGHE = (\[[^\]]*\])/.exec(s2d)[1]);
  const bande = [[238, righe[0]], [righe[0], righe[1]], [righe[1], 335]];   // corsia 3, 2, 1
  [-3.5, 0, 3.5].forEach((z, i) => { const y = laneY(z), [a, b] = bande[i]; assert.ok(y > a + 12 && y < b, `corsia ${3 - i}: ruote a ${y}, corsia tra ${a} e ${b}`); });
  const larg = bande.map(([a, b]) => b - a); assert.ok(Math.max(...larg) - Math.min(...larg) <= 4, 'corsie larghe quasi uguali: ' + larg);
  const tv = fs.readFileSync(path.join(__dirname, '..', 'titolo_vivo.js'), 'utf8');
  assert.match(tv, /\(e\.len \|\| 0\) > 8 && lane !== 1/);
});
