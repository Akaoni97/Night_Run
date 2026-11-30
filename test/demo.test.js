// La demo (strumenti/demo.js e demo.js, v0.216): fino al km 50, niente storia tranne il prologo, niente Sviluppatori.
// Si costruisce davvero in una cartella temporanea e si controlla cosa c'è dentro.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const R = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const req = createRequire(import.meta.url);
const B = req(path.join(R, 'strumenti/demo.js')), D = req(path.join(R, 'demo.js'));

test('demo: la copia non ha storia né Sviluppatori, carica demo.js, svuota gli eventi strani, sta nei limiti di itch.io', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-demo-'));
  try {
    const r = B.costruisci(out);
    assert.ok(r.file < 1000, `${r.file} file`);
    for (const f of B.DEMO_FUORI) assert.ok(!fs.existsSync(path.join(out, f)), `${f} non deve esserci`);
    for (const d of ['test', 'strumenti', 'docs', 'materiale_chat', 'desktop']) assert.ok(!fs.existsSync(path.join(out, d)), `${d}/ non deve esserci`);
    assert.ok(fs.existsSync(path.join(out, 'prologo.js')), 'il prologo resta');
    assert.ok(fs.existsSync(path.join(out, 'LICENZE.md')), 'le licenze viaggiano col gioco');
    const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
    assert.match(html, /window\.NR_DEMO = true/); assert.match(html, /<script src="demo\.js"><\/script>[^\n]*\n<script src="leggibile\.js">/);
    for (const f of B.DEMO_FUORI) assert.ok(!html.includes(`src="${f}"`), f);
    // ogni script che la pagina carica esiste nella copia
    for (const m of html.matchAll(/<script src="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(out, m[1])), `manca ${m[1]}`);
    const vg = fs.readFileSync(path.join(out, 'viaggio.js'), 'utf8');
    assert.match(vg, /const VG_ODD = \[\];/); assert.doesNotMatch(vg, /id: 'specchio'/);
    new Function(vg);                                         // il file svuotato resta JavaScript valido
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});

test('demo: finisce al km 50 e il gioco completo non la carica', () => {
  assert.equal(D.DEMO.km, 50); assert.equal(D.demoFase(49.9), 'gioca'); assert.equal(D.demoFase(50), 'fine');
  assert.ok(D.DEMO.torna < D.DEMO.km);
  assert.ok(!fs.readFileSync(path.join(R, 'index.html'), 'utf8').includes('demo.js'), 'index.html del gioco non carica la demo');
  assert.equal(B.svuotaElenco('const X = [1, "]", [2], // ]\n 3];\nconst Y = 1;', 'X'), 'const X = [];   // nella demo: vuoto (strumenti/demo.js)\nconst Y = 1;');
});
