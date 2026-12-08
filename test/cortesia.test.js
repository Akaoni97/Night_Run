// L'auto di cortesia di Nico (cortesia.js, v0.312): si sblocca, te la presta solo col motore fuso, la ridai e riprendi la tua
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'ruota.js', 'concessionario.js', 'rottura.js', 'cortesia.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame, CORT } = new Function(src + ';return { SupraSim, StreetGame, CORT };')();
const trip = (money = 10000) => { const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.dist = 50000; game.s.money = money; return { sim, game }; };

test('cortesia: sblocco una volta, poi resta in officina finché il motore va', () => {
  const { game } = trip(3000);
  assert.equal(game.cortStato(), 'chiusa');
  assert.equal(game.cortPrendi().ok, false, 'chiusa: niente prestito');
  const r = game.cortSblocca(); assert.ok(r.ok); assert.equal(game.s.money, 3000 - CORT.prezzo);
  assert.equal(game.cortSblocca().ok, false, 'si paga una volta');
  assert.equal(game.cortStato(), 'pronta');
  assert.match(game.cortPrendi().why, /motore/, 'col motore sano non te la presta');
  assert.ok(CORT.prezzo >= 2000 && CORT.prezzo <= 3000);
});

test('cortesia: col motore fuso esci con la Panda, la tua resta da Nico; poi la riprendi e la Panda torna a lui', () => {
  const { game } = trip(5000); game.cortSblocca();
  const mia = game.car; game.maint().rotto = 'botto';
  assert.equal(game.cortStato(), 'serve');
  const r = game.cortPrendi(); assert.ok(r.ok, r.why);
  assert.equal(game.car, CORT.auto); assert.equal(game.cortStato(), 'fuori');
  assert.ok(game.s.vg.garage.includes(CORT.auto) && game.s.vg.garage.includes(mia), 'nel garage tutte e due');
  assert.equal(game.motoreRotto(), null, 'la Panda parte');
  assert.ok(game.docScaduti ? game.docScaduti().length === 0 : true, 'documenti della Panda in regola');
  if (game.dlSell) assert.equal(game.dlSell(CORT.auto).ok, false, 'la Panda di Nico non si vende');
  const b = game.cortRidai(); assert.ok(b.ok);
  assert.equal(game.car, mia); assert.equal(game.motoreRotto(), 'botto', 'la tua è ancora da cambiare');
  assert.ok(!game.s.vg.garage.includes(CORT.auto), 'la Panda è tornata a Nico');
  assert.equal(game.cortStato(), 'serve', 'e resta sbloccata per la prossima volta');
});
