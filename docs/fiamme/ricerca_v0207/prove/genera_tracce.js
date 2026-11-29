const F = require('../modello/fiamme_eventi.js');
const fs=require('node:fs');
const out=[];
const base={running:true,rpm:4100,limiter:6900,load:0.8,exhaustHeat:.94,valveClosed:false,
  turbo:false,diesel:false,catalyst:'none',kit:'crackle',when:{lift:true,limiter:true,shift:true}};
for(const scenario of [
 {name:'205_originale',map:'stock',catalyst:'stock'},
 {name:'205_scarico_mappa_crackle',map:'pops',catalyst:'none'},
 {name:'205_crackle_cat_originale',map:'pops',catalyst:'stock'},
 {name:'supra_als',map:'antilag',catalyst:'none',turbo:true,kit:'rally'},
 {name:'diesel_normale',map:'stock',catalyst:'none',diesel:true},
]){
 const s=F.create(13);const cfg={...base,...scenario};
 for(const [dur,thr] of [[.4,.8],[.14,.3],[1.7,.02]]){
  const n=Math.round(dur/.01);
  for(let i=0;i<n;i++) {
   const {events}=F.tick(s,dur/n,{...cfg,throttle:thr});
   for(const e of events) out.push({scenario:scenario.name,...e});
  }
 }
}
const h='scenario,id,tempo_s,tipo,stile,intensita,visibile,audio,causa';
const csv=[h,...out.map(x=>[x.scenario,x.id,x.at.toFixed(3),x.kind,x.style,x.strength.toFixed(3),x.visible?1:0,x.sound?1:0,x.reason].join(','))].join('\n')+'\n';
fs.writeFileSync(__dirname+'/tracce_rilascio_4100rpm.csv',csv);
console.log('Generati',out.length,'eventi in 5 casi');
console.log(csv);
