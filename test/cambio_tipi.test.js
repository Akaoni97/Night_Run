// I cambi di Luca Tuning (v0.280): cinque livelli su ogni auto, ognuno con la sua cambiata (frizione automatica: tempo, giri che
// scendono, marcia che entra a metà con l'evento clunk del suo tipo, coppia che torna); doppia frizione a 7 marce senza buco.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { CARS, CAR_IDS, SupraSim, SIM_GB, TUNING, tuningParams, GB_TEMPI, gbState, gbGears, gbVtop }')();
const H = 1 / 240;
const drive = (s, sec, each) => { for (let t = 0; t < sec; t += H) { each?.(s, t); s.update(H); } };
const serie = (c) => Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));

function crea(id, gb, auto = true) {
  const c = E.CARS[id], s = new E.SupraSim(); s.setCar(Object.assign({}, c.P));
  s.setTune(c.params(Object.assign(serie(c), { gearbox: gb })).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW;
  s.cfg.autoClutch = auto; s.setIgnition(true); drive(s, 4, (x, t) => x.setStarter(t < 1.2)); s.events.length = 0;
  return s;
}
// a gas pieno in 2ª fino a 5.000 giri, poi 2→3: quanto dura, come scendono i giri, quando entra la marcia e con che suono
function cambiata(id, gb) {
  const s = crea(id, gb); s.shift(1);
  drive(s, 20, (x) => { x.in.thr = 1; if (!x.shiftSeq && x.gear === 1 && x.rpm > 4500) x.shift(2); if (x.gear === 2 && !x.shiftSeq && x.rpm > 5000) return; });
  while (s.gear < 2 || s.shiftSeq || s.rpm < 5000) { s.in.thr = 1; if (!s.shiftSeq && s.gear === 1 && s.rpm > 4500) s.shift(2); s.update(H); }
  s.events.length = 0; s.shift(3);
  let t = 0, tIn = null, gb2 = null; const giri = [];
  while (s.shiftSeq && t < 2) {
    s.in.thr = 1; s.update(H); t += H; giri.push(s.rpm);
    const ev = s.events.find((e) => e.type === 'clunk'); if (ev && tIn === null) { tIn = t; gb2 = ev.gb; } s.events.length = 0;
  }
  return { dur: t, tIn, gb: gb2, giri, gears: s.P.gears.length - 1 };
}

test('cambi: ogni auto ha originale, lunghi, finale regolabile, da corsa a 6 marce e doppia frizione a 7', () => {
  for (const id of E.CAR_IDS.filter((i) => E.CARS[i].tuning)) {
    const L = E.CARS[id].tuning.gearbox.items, ids = L.map((x) => x.id);
    for (const k of ['oem', 'lungo', 'sport', 'race', 'dct']) assert.ok(ids.includes(k), `${id}: manca ${k}`);
    for (const it of L) assert.ok(E.SIM_GB[it.sim.tipo], `${id}/${it.id}: cambiata ${it.sim.tipo}`);
    assert.equal(L.find((x) => x.id === 'race').gb.base.length - 1, 6, `${id}: il cambio da corsa ha 6 marce`);
    assert.equal(L.find((x) => x.id === 'dct').sim.gears.length - 1, 7, `${id}: la doppia frizione ha 7 marce`);
    const g7 = L.find((x) => x.id === 'dct').sim.gears; for (let i = 2; i < g7.length; i++) assert.ok(g7[i] < g7[i - 1], `${id}: marce della doppia frizione in ordine`);
  }
  const sup = E.TUNING.gearbox.items.map((x) => x.id);
  for (const k of ['lungo', 'sport', 'race', 'dct']) assert.ok(sup.includes(k), `supra: manca ${k}`);
  assert.equal(E.tuningParams(Object.fromEntries(Object.keys(E.TUNING).map((k) => [k, E.TUNING[k].items[0].id]))).sim.gbTipo, 'serie');
});

test('cambi: più è sportivo, più la cambiata è rapida; di serie i giri scendono piano e la marcia entra a metà col suono morbido', () => {
  const R = Object.fromEntries(['oem', 'lungo', 'sport', 'race', 'dct'].map((g) => [g, cambiata('golf', g)]));
  assert.ok(R.oem.dur > 0.35 && R.oem.dur < 0.5, 'di serie circa 0,4 s: ' + R.oem.dur.toFixed(3));
  assert.ok(R.oem.dur > R.lungo.dur && R.lungo.dur > R.sport.dur && R.sport.dur > R.race.dur && R.race.dur > R.dct.dur, JSON.stringify(Object.fromEntries(Object.entries(R).map(([k, v]) => [k, +v.dur.toFixed(3)]))));
  assert.ok(R.dct.dur < 0.1);
  // di serie: la marcia entra verso metà, prima i giri scendono gradualmente (niente salto)
  assert.ok(R.oem.tIn > R.oem.dur * 0.4 && R.oem.tIn < R.oem.dur * 0.6, 'innesto a metà');
  const g = R.oem.giri, met = Math.floor(g.length * 0.45);
  assert.ok(g[met] < g[0] - 300, 'i giri scendono prima dell\'innesto');
  for (let i = 1; i < met; i++) assert.ok(g[i - 1] - g[i] < 60, 'scendono piano, senza salti');
  assert.equal(R.oem.gb, 'serie'); assert.equal(R.race.gb, 'race'); assert.equal(R.dct.gb, 'dct');
  // doppia frizione: la marcia entra subito
  assert.ok(R.dct.tIn < 0.01);
  assert.equal(R.race.gears, 6); assert.equal(R.dct.gears, 7);
});

test('cambi: con la frizione a pedale la cambiata la fai tu; la doppia frizione parte da ferma senza spegnersi', () => {
  const m = crea('golf', 'oem', false); m.in.clutch = 1; assert.ok(m.shift(1)); assert.equal(m.gear, 1, 'marcia subito, la frizione è tua'); assert.ok(!m.shiftSeq);
  const d = crea('v40', 'dct'); d.shift(1);
  drive(d, 3, (x) => { x.in.thr = 1; });
  assert.ok(d.running, 'motore acceso'); assert.ok(d.v * 3.6 > 30, 'parte: ' + (d.v * 3.6).toFixed(0) + ' km/h');
});

test('cambi: da corsa e doppia frizione si regolano marcia per marcia e l\'ultima arriva a 400 km/h al limitatore (v0.295)', () => {
  for (const id of ['golf', 'e30', 'v40', 'panda141']) {
    const c = E.CARS[id]; if (!c) continue;
    for (const gb of ['race', 'dct']) {
      const it = c.tuning.gearbox.items.find((x) => x.id === gb), st = E.gbState(it, null), n = it.gb.base.length - 1;
      assert.equal(st.mode, 'each', `${id} ${gb}: regolabile marcia per marcia`);
      assert.equal(n, gb === 'race' ? 6 : 7);
      const gr = st.mul.map((m, i) => (i === n ? st.min : m)), g = E.gbGears(it, { gr }), sel = Object.assign(serie(c), { gearbox: gb });
      assert.deepEqual(c.params(sel, { gr }).sim.gears, g, `${id} ${gb}: i rapporti arrivano alla fisica`);
      const v = E.gbVtop(c.P, g); assert.ok(v >= 395 && v <= 410, `${id} ${gb}: ultima al limitatore ${v.toFixed(0)} km/h`);
      assert.deepEqual(c.params(sel, { gr }).sim.gears.slice(1, n), c.params(sel, null).sim.gears.slice(1, n), `${id} ${gb}: le altre marce non si muovono`);
    }
  }
});
