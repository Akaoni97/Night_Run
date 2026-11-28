// La musica della schermata principale (titolo_musica.js, v0.194) e il suono della chiave del nottolino (titolo.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const R = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const { MUS, musVolume } = createRequire(import.meta.url)(path.join(R, 'titolo_musica.js'));

test('musica del titolo: il file c\'è, segue il volume del gioco e si abbassa girando la chiave', () => {
  assert.ok(fs.statSync(path.join(R, MUS.file)).size > 100000, 'manca ' + MUS.file);
  assert.equal(musVolume('{"vol":100}'), MUS.vol);
  assert.equal(musVolume('{"vol":50,"muted":true}'), 0);
  assert.ok(Math.abs(musVolume(null) - 0.8 * MUS.vol) < 1e-9, 'senza salvataggio: volume di serie 80');
  assert.ok(musVolume('{"vol":100}', MUS.chiave) < musVolume('{"vol":100}'));
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const s = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(s[s.indexOf('titolo_fx.js') + 1], 'titolo_musica.js');
});

test('chiave del nottolino: il motore prende sempre e il colpo di gas viene dopo che ha preso', () => {
  const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js'].map((f) => fs.readFileSync(path.join(R, f), 'utf8')).join('\n');
  const { SupraSim, CARS } = new Function(src + ';return { SupraSim, CARS };')();
  const tit = fs.readFileSync(path.join(R, 'titolo.js'), 'utf8');
  const riga = (n) => tit.split('\n').find((l) => l.trim().startsWith('const ' + n + ' ='));
  const { MOT, motoreGas } = new Function(riga('MOT') + '\n' + riga('motoreGas') + '\nreturn { MOT, motoreGas };')();
  for (const id of ['v40', 'panda', 'e36', 'polo']) {
    for (let k = 0; k < 12; k++) {
      const C = CARS[id], tp = C.params(C.presets[0].sel), sim = new SupraSim();
      sim.setCar(Object.assign({}, C.P)); sim.setTune(tp.sim); sim.setIgnition(true); sim.setStarter(true);
      let preso = -1; const DT = 1 / 60;
      for (let f = 0; f < Math.round(MOT.durata / DT); f++) {
        const t = f * DT; if (preso < 0 && sim.running && sim.rpm > 500) preso = t;
        if (t > MOT.motorinoMax && !sim.running) sim.setStarter(false);
        sim.in.thr = motoreGas(preso < 0 ? -1 : t - preso, sim.rpm); sim.update(DT);
      }
      assert.ok(preso > 0 && sim.running, `${id}: il motore deve restare acceso (prima a volte si spegneva)`);
      assert.ok(sim.rpm < 2000, `${id}: alla fine torna verso il minimo (${Math.round(sim.rpm)})`);
    }
  }
});
