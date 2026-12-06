import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../menu.js', import.meta.url), 'utf8');
const read = new Function(src.slice(0, src.indexOf('(() => {')) + '\nreturn nrStatoMontati;')();
test('stato auto: solo selezione attiva, anche per parti con ID del motore donatore', () => {
  const T = { exhaust:{label:'Scarico',items:[{id:'oem'},{id:'race',name:'Trofeo'},{id:'turbo',name:'Non montato'}]},
    ecu:{label:'Elettronica',items:[{id:'e36:oem'},{id:'e36:popbang',name:'Mappa su swap'}]},
    turbo:{label:'Turbo',items:[{id:'none'},{id:'big',name:'Grande'}]} };
  const G = [{id:'scarico',nome:'Scarico',cats:['exhaust']},{id:'motore',nome:'Motore',cats:['turbo']}];
  const a = read(T,{exhaust:'race',ecu:'e36:popbang',turbo:'none'},G);
  assert.deepEqual(a.map(g=>g.id),['scarico','altro']);
  assert.deepEqual(a.flatMap(g=>g.righe.map(r=>r.name)),['Trofeo','Mappa su swap']);
  assert.deepEqual(read(T,{exhaust:'oem',ecu:'manca',turbo:'none'},G),[]);
});
