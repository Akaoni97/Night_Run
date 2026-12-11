import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const files = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js'];
const src = files.map((f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n');
const { SupraSim, StreetGame, VG, CARS } = new Function(src + ';return { SupraSim, StreetGame, VG, CARS };')();

const dt = 1 / 60;
function panda() {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5);
  game.startTrip();
  game.switchCar('panda');
  sim.setCar({ ...CARS.panda.P });
  game.vgInherit();
  game.s.vg.firstDone = true;
  game.s.vg.tutEnd = true;
  game.prompt = null;
  game.placesOn = true;
  game.trafficOn = false;
  sim.cfg.autoClutch = true;
  sim.setTune({ maint: game.maint() });
  sim.damage = 0.30;
  game.s.money = 1000;
  const step = (secondi, thr = 0) => {
    for (let i = 0; i < secondi * 60; i++) {
      const o = game.control({ thr, brake: 0 }, dt);
      sim.in.thr = o.thr; sim.in.brake = o.brake;
      sim.update(dt); game.update(dt);
    }
  };
  return { sim, game, step };
}

test('motel: la Panda si raffredda dopo il sonno e riparte con gas leggero, conservando l’usura', () => {
  const { sim, game, step } = panda();
  const motel = VG.stop(5);
  assert.equal(motel.id, 'motel');
  game.s.dist = motel.x + 50;
  Object.assign(sim, { waterT: 108, oilT: 125, egt: 780, soak: 0.55, iat: 0.45 });
  game.enterPlace(game.nearPlace());
  step(8);
  assert.equal(game.inside?.phase, 'shop');
  assert.ok(sim.waterT > 70, 'motore caldo prima del sonno');
  assert.equal(game.vgSleep().ok, true);
  assert.ok(sim.waterT < 30 && sim.oilT < 30 && sim.soak === 0 && sim.iat === 0);
  assert.equal(game.maint().oil, 0.22);
  assert.equal(game.maint().plugs, 0.35);
  assert.equal(sim.damage, 0.30);
  game.exitPlace();
  step(5);
  assert.equal(game.inside, null);
  assert.ok(sim.running && sim.rpm >= 500, "riavvio automatico dopo il sonno");
  sim.setIgnition(false);
  sim.setStarter(true);
  sim.catchAt = 0.95;
  step(1.6, 0.18);
  sim.setStarter(false);
  step(3);
  assert.ok(sim.running && sim.rpm >= 500, `ripartenza a ${sim.rpm.toFixed(0)} giri`);
});

test('accosto: bar, benzinaio, autogrill e motel lasciano la Panda pronta a ripartire in prima', () => {
  const { sim, game, step } = panda();
  sim.setStarter(true);
  step(2);
  assert.ok(sim.running);
  for (const n of [0, 1, 2, 5]) {
    const tappa = VG.stop(n);
    sim.ferma();
    sim.gear = 1;
    game.s.dist = tappa.x + 2;
    assert.equal(game.enterPlace(game.nearPlace()), true, tappa.id);
    step(8);
    assert.equal(game.inside?.phase, 'shop', tappa.id);
    assert.ok(sim.running && sim.clutch === 1, tappa.id);
    game.exitPlace();
    step(5);
    assert.equal(game.inside, null, tappa.id);
    step(3, 0.7);
    assert.ok(sim.running && sim.v > 1, `${tappa.id}: ${sim.rpm.toFixed(0)} giri, ${sim.v.toFixed(1)} m/s`);
  }
});

test('avviamento: un po’ di gas anticipa l’aggancio a caldo con le candele usurate', () => {
  const giri = (gas) => {
    const { sim, step } = panda();
    Object.assign(sim, { waterT: 108, oilT: 125, egt: 780, soak: 0.55, iat: 0.45 });
    sim.setStarter(true);
    sim.catchAt = 0.95;
    step(0.85, gas);
    return sim.running;
  };
  assert.equal(giri(0), false);
  assert.equal(giri(0.25), true);
});

test('uscita: se il riavvio assistito non riesce, il motorino si libera per un nuovo tentativo', () => {
  const { sim, game, step } = panda();
  const tappa = VG.stop(5);
  game.s.dist = tappa.x + 2;
  game.enterPlace(game.nearPlace());
  step(8);
  game.exitPlace();
  while (!sim.starter && game.inside) step(dt);
  assert.ok(sim.starter);
  sim.catchAt = 30;
  step(4);
  assert.equal(game.inside, null);
  assert.equal(sim.running, false);
  assert.equal(sim.starter, false);
  sim.setStarter(true);
  step(2, 0.18);
  assert.ok(sim.running);
});
