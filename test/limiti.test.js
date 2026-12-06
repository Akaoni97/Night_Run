// Prove dei limiti variabili dell'autostrada (limiti.js, v0.273): piano a tratti, mix, lavori col rientro, pericoli a 80,
// multe col limite del tratto (niente multa nel libero), autovelox e traffico.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'ruota.js', 'concessionario.js', 'usato.js', 'sfascio.js', 'garage.js', 'documenti.js', 'polizia.js', 'limiti.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame, LIM, limPiano, limTratto, speedFine, POL } = new Function(src + ';return { SupraSim, StreetGame, LIM, limPiano, limTratto, speedFine, POL };')();

const trip = () => {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.money = 10000; game.s.vg.firstDone = true;
  game.nextSpawn = 1e9; game.trafficOn = false; game.nextRoadEvent = 1e9;
  const d = game.docs(); d.ass = d.bollo = d.rev = 1e6;
  return { sim, game };
};

test('limiti: piano sempre uguale, 130 all\'inizio, un buon mix con tanto libero', () => {
  const P = limPiano(400000), tot = {};
  assert.equal(limTratto(1000).v, 130, 'i primi km a 130');
  assert.equal(limTratto(LIM.base.km * 1000 - 1).id, 'base');
  for (const t of P) { assert.ok(t.b > t.a); const k = t.v === null ? 'libero' : t.v; tot[k] = (tot[k] || 0) + (t.b - t.a); }
  const S = P[P.length - 1].b, q = (k) => (tot[k] || 0) / S;
  assert.ok(q('libero') > 0.28 && q('libero') < 0.5, 'libero ' + q('libero'));
  assert.ok(q(150) + q(160) > 0.3, 'veloci');
  assert.ok(q(80) > 0.01 && q(80) < 0.1, 'lavori brevi ' + q(80));
  for (let i = 1; i < P.length; i++) {
    assert.equal(P[i].a, P[i - 1].b, 'tratti attaccati');
    if (P[i].v === 80) assert.ok(P[i - 1].v !== null && P[i - 1].v <= 110, 'prima dei lavori si scende a 110');
    if (P[i].id === 'lavori') assert.ok(P[i].b - P[i].a >= 500 && P[i].b - P[i].a <= 1000);
    if (P[i].id === 'libero') assert.ok(P[i].b - P[i].a >= 4000);
  }
  assert.deepEqual(limTratto(123456), limTratto(123456));
});

test('limiti: multa col limite del tratto, mai nel libero; davanti a un incidente 80', () => {
  assert.equal(speedFine(200, null), null, 'libero: niente multa');
  assert.equal(speedFine(150, 150), null);
  assert.deepEqual(speedFine(92, 80), { over: 7, fine: 42 });
  assert.deepEqual(speedFine(137), { over: 1, fine: 42 }, 'di serie resta 130');
  const { game } = trip();
  const lib = limPiano(200000).find((t) => t.id === 'libero' && t.a > 20000);
  game.s.dist = lib.a + 1000;
  assert.equal(game.speedLimit(), null);
  game.ents.push({ id: 999, kind: 'traffic', lane: 1, x: game.s.dist + 300, v: 0, hazard: true, still: true });
  assert.equal(game.speedLimit(), 80, 'incidente 300 m più avanti');
  assert.equal(game.limInfo().id, 'incidente');
  assert.equal(game.speedLimit(game.s.dist + 600), null, 'passato l\'incidente torna libero');
});

test('limiti: autovelox nel libero non multa, nei lavori sì; cartelli sulla strada', () => {
  const { game } = trip(); POL.off = false;
  const lav = limPiano(200000).find((t) => t.id === 'lavori' && t.a > 20000), lib = limPiano(200000).find((t) => t.id === 'libero' && t.a > 20000);
  // un autovelox in mezzo al libero e uno nei lavori
  const S = game.pol || (game.pol = {}); game.update(1 / 30);
  const st = game.s.pol; st.ctl = [{ k: 'velox', x: lib.a + 2000 }, { k: 'velox', x: (lav.a + lav.b) / 2 }]; st.verb = st.verb || [];
  const passa = (x, kmh) => { game.s.dist = x - 5; game.sim.v = kmh / 3.6; game.polCams(0.1, x - 6); const d0 = game.s.dist; game.s.dist = x + 5; game.polCams(0.1, d0); };
  const n0 = game.s.stat ? 0 : 0, v0 = st.verb.length;
  passa(lib.a + 2000, 240);
  assert.equal(st.verb.length, v0, 'a 240 nel libero niente verbale');
  passa((lav.a + lav.b) / 2, 130);
  assert.ok(st.verb.length > v0 || (game.s.fines || 0) > 0, 'a 130 nei lavori il verbale arriva');
  // cartelli: avvicinandosi a un cambio compare il limsign
  game.ents = []; game._lim = null; game.s.dist = lav.a - 800; game.update(1 / 30);
  assert.ok(game.ents.some((e) => e.kind === 'limsign' && e.lim === 80), 'cartello dei lavori');
  assert.ok(game.ents.some((e) => e.kind === 'limcono'), 'coni del cantiere');
});

test('limiti: nei lavori il traffico non va oltre il limite', () => {
  const { game } = trip();
  const lav = limPiano(200000).find((t) => t.id === 'lavori' && t.a > 20000);
  assert.ok(game.limVMax((lav.a + lav.b) / 2) < 25, 'circa 86 km/h');
  const lib = limPiano(200000).find((t) => t.id === 'libero' && t.a > 20000);
  assert.equal(game.limVMax(lib.a + 100), Infinity);
});
