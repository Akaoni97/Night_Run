const { test } = require('node:test');
const assert = require('node:assert/strict');
const F = require('../modello/fiamme_eventi.js');
const base = { running: true, rpm: 4100, limiter: 6900, throttle: 0.75, load: 0.8,
  turbo: false, diesel: false, kit: 'crackle', map: 'pops', catalyst: 'none',
  valveClosed: false, exhaustHeat: 0.93, when: { lift:true, limiter:true, shift:true } };
function run(s, seq, overrides={}) {
  const got=[]; for(const [duration, throttle, other] of seq) {
    const n=Math.ceil(duration / 0.02);
    for(let i=0;i<n;i++) {
      const o={...base,...overrides,...(other||{}), throttle};
      got.push(...F.tick(s,duration/n,o).events);
    }
  } return got;
}
function release(s, override={}) { return run(s, [[0.2,0.75],[0.1,0.30],[0.8,0.02]], override); }
test('fiamma: rilascio da 4100 RPM con mappa pop + scarico aperto produce evento dopo il gas, non prima', () => {
 const s=F.create(44), ev=release(s); assert.ok(ev.length >=2, JSON.stringify(ev));
 assert.ok(ev.every(x=>x.kind==='lift' && x.at >0.29)); assert.ok(ev.some(x=>x.visible));
 assert.equal(new Set(ev.map(x=>x.id)).size,ev.length); assert.ok(ev.every(x=>x.sound));
});
test('fiamma: DFCO di serie a 4100 giri NON produce fiamme continue', () => {
 const s=F.create(44),ev=release(s,{map:'stock',kit:'serie',catalyst:'none'});
 assert.deepEqual(ev,[]);
});
test('fiamma: catalizzatore di serie taglia la fiammata visibile anche con mappa', () => {
 const ev=release(F.create(31),{catalyst:'stock'}); assert.equal(ev.filter(x=>x.visible).length,0);
});
test('fiamma: gas parziale continuo non crea raffiche senza un evento di rilascio',()=>{
 const ev=run(F.create(),[[3,0.35]],{map:'pops',catalyst:'none'});assert.equal(ev.length,0);
});
test('fiamma: a 1700 RPM non compare uno show gratuito',()=>{
 const ev=release(F.create(),{rpm:1700});assert.deepEqual(ev,[]);
});
test('fiamma: il kit show è un caso a parte e funziona anche per diesel',()=>{
 const ev=release(F.create(),{rpm:4100,diesel:true,kit:'lancia',map:'stock'});assert.ok(ev.some(x=>x.visible));
});
test('fiamma: diesel senza kit show rimane spento',()=>{
 const ev=release(F.create(),{diesel:true,kit:'crackle'});assert.deepEqual(ev,[]);
});
test('fiamma: valve chiusa blocca eventi e pulisce la coda senza perdite al riavvio',()=>{
 const s=F.create();run(s,[[0.2,.8],[0.02,.01]],{catalyst:'none'});
 const r=F.tick(s,.03,{...base,valveClosed:true}); assert.equal(r.events.length,0);assert.equal(s.pending.length,0);
});
test('fiamma: doppio rilascio separato produce due famiglie di eventi',()=>{
 const s=F.create(13),a=release(s),b=release(s);
 assert.ok(a.length>=2 && b.length>=2);assert.ok(b[0].id>a[a.length-1].id);
});
test('fiamma: limitatore a taglio carburante non produce fiamma, a taglio accensione sì',()=>{
 const s1=F.create(),s2=F.create(); const q={...base,throttle:.95,rpm:6900,limiterActive:true,catalyst:'none'};
 F.tick(s1,.02,{...q,limiterActive:false});F.tick(s2,.02,{...q,limiterActive:false});
 F.tick(s1,.02,{...q,limiterMethod:'fuel'});F.tick(s2,.02,{...q,limiterMethod:'ignition'});
 const one=F.tick(s1,.06,{...q,limiterMethod:'fuel'}).events;
 const two=F.tick(s2,.06,{...q,limiterMethod:'ignition'}).events;
 assert.equal(one.length,0);assert.equal(two.length,1);assert.equal(two[0].kind,'limiter');
});
test('fiamma: niente 30 fiamme in 30 fotogrammi mentre si resta al limitatore',()=>{
 const s=F.create();const q={...base,throttle:1,rpm:6900,limiterActive:true,limiterMethod:'ignition'};
 const got=run(s,[[0.65,1,q]],{catalyst:'none'});assert.equal(got.filter(x=>x.kind==='limiter').length,1);
});
test('fiamma: cambiata innesca solo con taglio accensione/flat shift',()=>{
 const s1=F.create(),s2=F.create();const q={...base,shiftId:42};
 F.tick(s1,.02,{...q,shiftMethod:'fuel',catalyst:'none'});F.tick(s2,.02,{...q,shiftMethod:'ignition',catalyst:'none'});
 const fuel=F.tick(s1,.09,{...q,shiftMethod:'fuel',catalyst:'none'}).events;
 const ign=F.tick(s2,.09,{...q,shiftMethod:'ignition',catalyst:'none'}).events;
 assert.equal(fuel.length,0);assert.equal(ign.length,1);assert.equal(ign[0].kind,'shift');
});
test('fiamma: non viene perso l’evento in caso di frame lento da 180 ms',()=>{
 const s=F.create();F.tick(s,.05,{...base,throttle:.9});F.tick(s,.04,{...base,throttle:.02});
 const ev=F.tick(s,.18,{...base,throttle:.02});assert.ok(ev.events.length>=1);
 assert.ok(ev.events.every(e=>e.lateness<=.18));
});
test('fiamma: lo switch per evento spegne soltanto il rilascio',()=>{
 const ev=release(F.create(),{when:{lift:false,limiter:true,shift:true}});assert.equal(ev.length,0);
});
test('fiamma: nessun evento se il motore è spento',()=>{
 const s=F.create();const ev=release(s,{running:false});assert.deepEqual(ev,[]);
});
test('fiamma: temporizzazione indipendente dalla frequenza di aggiornamento',()=>{
 const render=(h)=>{const s=F.create(78),out=[];const phase=[[.24,.8],[.12,.3],[1,.02]];for(const [seconds,gas] of phase){const n=Math.round(seconds/h);for(let i=0;i<n;i++)out.push(...F.tick(s,seconds/n,{...base,throttle:gas}).events);}return out.map(x=>x.at.toFixed(3));};
 const a=render(.02).map(Number), b=render(.01).map(Number);assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<=.0201,`evento ${i}: ${a[i]} vs ${b[i]}`);
});
