// Turbo Drag Competition e mappa DRAG (v0.307, chiesto da Luca): 4 bar, FORTE 4,8, DRAG tra 5 e 5,2 bar, mai sopra.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js', 'comandi.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { SupraSim, CARS, CMD_BOOST, cmdBoostNext, cmdApply, TURBO_DRAG };')();
const H = 1 / 4000, run = (s, sec, each) => { for (let t = 0; t < sec; t += H) { if (each?.(s, t) === false) return; s.update(H); } };
function tirata(id, pz, k) {
  const c = E.CARS[id], s = new E.SupraSim(), sel = Object.fromEntries(Object.keys(c.tuning).map((x) => [x, c.tuning[x].items[0].id]));
  Object.assign(sel, { clutch: 'race' }, pz);
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.P.rearW = c.driveW; s.cfg.tc = false; s.setIgnition(true);
  let ok = 0; run(s, 4, (x) => { ok = x.running ? ok + H : 0; x.setStarter(ok < 0.4); });
  s.boostCtl = k; s.shift(1);
  run(s, 40, (x) => { x.in.thr = 0.35; if (!x.shiftSeq && x.gear < 3 && x.rpm > 3000) x.shift(x.gear + 1); if (x.gear === 3 && !x.shiftSeq && x.rpm > x.P.limiter * 0.5) return false; });
  let pk = 0; const dopo = [];
  run(s, 8, (x, t) => { x.in.thr = 1; x.in.brake = x.rpm > x.P.limiter * 0.95 ? 0.6 : 0; pk = Math.max(pk, x.pipeP); if (t > 4) dopo.push(x.pipeP); });
  return { s, pk, media: dopo.reduce((a, b) => a + b, 0) / dopo.length };
}
const pezzi = { turbo: 'tb_dragc', ecu: 'standalone', fuel: 'iniettori' };

test('Drag Competition: c\'è da Luca su tutte le auto (non la Supra, che ha il suo catalogo)', () => {
  assert.ok(!E.CARS.supra.tuning.turbo.items.some((x) => x.id === 'tb_dragc'), 'la Supra tiene il suo catalogo');
  for (const id of ['golf', 'v40', 'panda141', 'e36', 'polo']) {
    const c = E.CARS[id], L = (c.tuning || {}).turbo; if (!L) continue;
    const it = L.items.find((x) => x.id === 'tb_dragc'); assert.ok(it, id); assert.ok(it.sim.turbo.drag && it.sim.turbo.picco === 5.2, id);
  }
});

test('Drag Competition: in DRAG la pressione sta tra 5 e 5,2 bar e i picchi non passano 5,2; in FORTE 4,8', () => {
  for (const id of ['golf', 'v40']) {
    const d = tirata(id, pezzi, E.CMD_BOOST[3].k), f = tirata(id, pezzi, E.CMD_BOOST[2].k);
    assert.ok(d.pk <= 5.2 + 1e-9 && d.pk > 5.1, `${id} DRAG picco ${d.pk.toFixed(2)}`);
    assert.ok(d.media >= 5.0 && d.media <= 5.2, `${id} DRAG a regime ${d.media.toFixed(2)}`);
    assert.ok(f.media > 4.5 && f.media < 4.95, `${id} FORTE a regime ${f.media.toFixed(2)}`);
  }
});

test('Drag Competition: senza stand-alone e iniettori la centralina lo tiene basso', () => {
  const c = E.CARS.golf, sel = Object.fromEntries(Object.keys(c.tuning).map((x) => [x, c.tuning[x].items[0].id]));
  const t = (pz) => c.params(Object.assign({}, sel, pz)).sim.turbo;
  assert.ok(t({ turbo: 'tb_dragc' }).max <= 1.3, 'centralina di serie');
  assert.ok(t({ turbo: 'tb_dragc', ecu: 'standalone' }).max <= 2.2, 'stand-alone senza iniettori');
  assert.equal(t(pezzi).max, 4); assert.equal(t(pezzi).cap, E.TURBO_DRAG.picco);
  assert.ok(t({ turbo: 'tb_drag', ecu: 'standalone', fuel: 'iniettori' }).max <= 2.2, 'il Drag Monster resta a 2 bar');
});

test('mappa DRAG: il pulsante TURBO la propone solo col Drag Competition; con un altro turbo vale FORTE', () => {
  const game = { s: {} }, sim = { tune: { turbo: { max: 4, drag: true } } };
  const giro = () => [1, 2, 3, 4].map(() => E.cmdBoostNext(game.s, sim).id);
  assert.deepEqual(giro(), ['forte', 'drag', 'eco', 'norm']);
  E.cmdApply(game, sim, null); assert.equal(sim.boostCtl, 1);
  game.s.cmd.boost = 3; E.cmdApply(game, sim, null); assert.equal(sim.boostCtl, E.CMD_BOOST[3].k);
  const altro = { tune: { turbo: { max: 2 } } }; E.cmdApply(game, altro, null); assert.equal(altro.boostCtl, 1.2, 'era su DRAG: col turbo normale vale FORTE');
  assert.deepEqual([1, 2, 3].map(() => E.cmdBoostNext(game.s, altro).id), ['eco', 'norm', 'forte']);
});
