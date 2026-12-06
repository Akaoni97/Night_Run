import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const src = ['dsp','sim','tuning','schede','suoni','cars','samples','game','viaggio','strada','missioni','valigette','traguardi','ruota','concessionario']
  .map(f => readFileSync(new URL(f+'.js',root),'utf8')).join('\n');
const {SupraSim, StreetGame, CARS, DL_CAT, GAME_TRAFFIC, VG_STOP0, VG_STEP, VG} = new Function(src + '\nreturn {SupraSim, StreetGame, CARS, DL_CAT, GAME_TRAFFIC, VG_STOP0, VG_STEP, VG};')();
const id='cinquecento';
test('Sporting: allestimento, dimensioni e sei sprite coerenti', () => {
  const c=CARS[id];
  assert.ok(c.fwd && !c.turbo && c.cyl===4 && !c.P.abs);
  assert.equal(c.P.mass,735); assert.equal(c.P.wb,2.2); assert.equal(c.P.gears.length,6);
  assert.equal(c.sound,'citta'); assert.equal(DL_CAT(id),'sportive');
  for(const s of ['','_hd','_wheel','_wheel_hd','_paint','_paint_hd']) assert.ok(existsSync(new URL('img/'+id+s+'.png',root)));
});
test('Sporting: il primo Autosalone la offre in prova e in acquisto', () => {
  const g=new StreetGame(new SupraSim(),()=>0.5);g.startTrip();g.s.dist=VG.stop(8).x;g.s.money=10000;
  assert.equal(VG.stop(8).id,'dealer'); assert.equal(g.dlSpec(id).kg,735); assert.equal(g.dlSpec(id).seats,4);
  assert.ok(Math.abs(g.dlSpec(id).cv-54)<=2, JSON.stringify(g.dlSpec(id)));
  assert.equal(g.dlTestStart(id).ok,true);assert.equal(g.dlTestLeft(),3);
  assert.ok(g.s.vg.garage.includes(id));assert.equal(g.s.vg.test.id,id);
  const own=new StreetGame(new SupraSim(),()=>0.5);own.startTrip();own.s.dist=VG.stop(8).x;own.s.money=10000;
  assert.equal(own.dlBuy(id,'cash').ok,true);assert.ok(own.s.vg.owned[id]);
});
