// Gomme di trazione (v0.287, Luca: «sgomma sempre»): scala della mescola più ampia, larghezza regolabile e un numero di
// grip; impennate che col 4-link da drag arrivano anche in terza quando il turbo entra.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const carica = (imp) => new Function(`var localStorage = { getItem: (k) => k === 'nr_impennata' ? '${imp ? 1 : 0}' : null };\n`
  + ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js', 'impennata.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n')
  + ';return { CARS, TUNING, SupraSim, gommaState, gommaResolve, gommaW0 }')();
const E = carica(false), ON = carica(true);
const H = 1 / 1500;

function sel(c, gomma, extra) {
  const s = {};
  for (const k of Object.keys(c.tuning)) {
    const it = c.tuning[k].items;
    s[k] = ['limiter', 'flywheel', 'gearbox', 'reazione', 'wheeliebar'].includes(k) ? it[0].id : k === 'tires' ? (it.find((x) => x.id === gomma) || it[0]).id : it[it.length - 1].id;
  }
  return Object.assign(s, extra);
}
// gas a fondo da fermo con la frizione automatica, cambiata al limitatore: quota di tempo oltre il picco della gomma in 2ª-3ª
function corsa(X, id, gomma, adj, extra) {
  const c = X.CARS[id], s = new X.SupraSim();
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel(c, gomma, extra), adj).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW;
  s.cfg.autoClutch = true; s.setIgnition(true); for (let t = 0; t < 3; t += H) { s.setStarter(t < 1.2); s.update(H); } s.events.length = 0; s.tireT = 60;
  const ty = s.tune.tyre, kpk = Math.tan(Math.PI / (2 * Math.max(1.05, ty.C))) / ty.B, n = s.P.gears.length - 1;
  let t = 0, tot = 0, ov = 0, t100 = 0; const deg = {}; s.shift(1);
  while (t < 25 && s.kmh < 190) {
    s.in.thr = 1; if (!s.shiftSeq && s.gear < n && s.rpm > s.P.limiter - 150) s.shift(s.gear + 1);
    s.update(H); t += H; s.events.length = 0; if (!t100 && s.kmh >= 100) t100 = t;
    if (s.shiftSeq) continue;
    if (s.gear === 2 || s.gear === 3) { tot++; if (Math.abs(s.kap) > kpk * 1.3) ov++; }
    deg[s.gear] = Math.max(deg[s.gear] || 0, (s.whTh || 0) * 57.3);
  }
  return { ov: ov / Math.max(1, tot), t100, deg };
}

test('gomme: ogni auto ha la scala originali → sportive → semi-slick → radiali da drag → slick, grip sempre più alto', () => {
  for (const id of Object.keys(E.CARS).filter((i) => E.CARS[i].tuning)) {
    const cat = E.CARS[id].tuning.tires, mu = cat.items.map((x) => x.sim.mu);
    assert.ok(cat.items.length >= 5, `${id}: ${cat.items.map((x) => x.id)}`);
    for (let i = 1; i < mu.length; i++) assert.ok(mu[i] > mu[i - 1], `${id}: grip in salita`);
    assert.ok(mu[mu.length - 1] / mu[0] >= 1.85, `${id}: la slick vale almeno 1,85 volte l'originale`);
    assert.ok(cat.w0 >= 135 && cat.w0 <= 300, `${id}: larghezza originale ${cat.w0}`);
  }
  assert.equal(E.gommaW0('Energy 195/55 R15'), 195);
  assert.equal(E.CARS.v40.tuning.tires.w0, 195); assert.equal(E.TUNING.tires.w0, 265);
});

test('gomme: larghezza regolabile, originale = come prima, più larga = più grip, limite per mescola', () => {
  const cat = E.CARS.e30.tuning.tires, oem = cat.items[0], slick = cat.items[cat.items.length - 1];
  const r0 = E.gommaResolve(oem, {}, cat.w0);
  assert.equal(r0.mu, oem.sim.mu); assert.equal(r0.tyre, oem.sim.tyre);          // di serie non cambia niente
  const s0 = E.gommaState(oem, { tw: 999 }, cat.w0), s1 = E.gommaState(slick, { tw: 999 }, cat.w0);
  assert.ok(s1.max > s0.max, 'la slick si fa più larga della stradale');
  assert.ok(s1.grip > Math.round(slick.sim.mu * 100) * 1.1, `grip della slick larga ${s1.grip}`);
  const st = E.gommaState(slick, { tw: cat.w0 - 100 }, cat.w0);
  assert.ok(st.w >= st.min && st.k < 1, 'più stretta: meno grip');
  const lr = E.gommaResolve(slick, { tw: 999 }, cat.w0);
  assert.ok(lr.tyre.wk > 1 && lr.tyre.crr > slick.sim.tyre.crr, 'più larga: regge più carico e ha un filo più di attrito');
});

test('gomme: con le slick larghe una trazione posteriore molto preparata non sgomma più in seconda e terza', () => {
  for (const id of ['e30', 'b2002']) {
    const oem = corsa(E, id, 'oem'), semi = corsa(E, id, 'semislick'), slick = corsa(E, id, 'slick', { tw: 999 });
    assert.ok(oem.ov > 0.4, `${id} con le originali sgomma (${oem.ov.toFixed(2)})`);
    assert.ok(slick.ov < 0.1, `${id} con le slick larghe tiene (${slick.ov.toFixed(2)})`);
    assert.ok(slick.t100 < semi.t100 && semi.t100 < oem.t100, `${id} 0-100: ${oem.t100.toFixed(2)} → ${semi.t100.toFixed(2)} → ${slick.t100.toFixed(2)}`);
  }
});

test('impennata: col 4-link da drag il turbo che entra alza il muso anche in terza; col ponte di serie no', () => {
  const drag = corsa(ON, 'e30', 'slick', { tw: 999 }, { reazione: 'drag' }), serie = corsa(ON, 'e30', 'slick', { tw: 999 }, { reazione: 'oem' });
  assert.ok(drag.deg[3] > 4, `in terza col 4-link da drag: ${(drag.deg[3] || 0).toFixed(1)}°`);
  assert.ok((serie.deg[3] || 0) < 1, `in terza col ponte di serie: ${(serie.deg[3] || 0).toFixed(1)}°`);
});
