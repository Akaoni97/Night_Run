'use strict';
// ============================================================================
//  Night Run · Serbatoio maggiorato (v0.316, chiesto da Luca; dopo nos.js)
//  Da Luca Tuning, gruppo Motore: reparto «Serbatoio» su tutte le auto. tankK moltiplica il serbatoio dell'auto
//  (sim.js, setTune: cambiandolo sulla stessa auto i litri dentro restano quelli). Il peso della benzina in più lo conta già
//  sim.massNow (0,74 kg al litro).
//  Test in test/benzina.test.js.
// ============================================================================
const BENZ_SERBATOIO = { label: 'Serbatoio', items: [
  { id: 'oem', price: 0, km: 0, brand: '—', name: 'Originale', k: 1, note: 'Il serbatoio di serie. Con un motore molto spinto a gas aperto si svuota in fretta: tieni d\'occhio l\'autonomia.' },
  { id: 'magg', price: 450, km: 10, brand: 'Officina', name: 'Maggiorato (+35 %)', k: 1.35, note: 'Serbatoio rifatto più capiente nello stesso posto: un terzo di litri in più, qualche chilo in più quando è pieno.' },
  { id: 'rally', price: 1200, km: 25, brand: 'ATL', name: 'Da rally (+70 %)', k: 1.7, note: 'Serbatoio di sicurezza in alluminio con la schiuma dentro, da rally: quasi il doppio dei litri. Pieno pesa, e si sente nello scatto.' },
  { id: 'endurance', price: 2400, km: 45, brand: 'Fuel Safe', name: 'Cella endurance (doppio)', k: 2, note: 'Cella da gara di durata col doppio dei litri di serie: per i motori da mille cavalli che bevono come spugne. Pieno sono decine di chili in più.' },
] };
function benzSerbatoio(id) { return (BENZ_SERBATOIO.items.find((x) => x.id === id) || BENZ_SERBATOIO.items[0]).k; }

(function benzinaPezzi() {
  if (typeof CARS === 'undefined') return;
  for (const id of Object.keys(CARS)) {
    const c = CARS[id];
    if (!c || !c.tuning || typeof c.params !== 'function' || c.tuning.serbatoio) continue;
    const $ = (p) => Math.round(p * (c.priceK || 1) / 10) * 10;
    c.tuning.serbatoio = { label: BENZ_SERBATOIO.label, items: BENZ_SERBATOIO.items.map((x) => ({ id: x.id, price: $(x.price), km: x.km, brand: x.brand, name: x.name, note: x.note, sim: { tankK: x.k }, dsp: {} })) };
    const p0 = c.params;
    c.params = (sel, adj) => { const r = p0(sel, adj); r.sim.tankK = benzSerbatoio((sel || {}).serbatoio); return r; };
  }
})();

if (typeof module !== 'undefined') module.exports = { BENZ_SERBATOIO, benzSerbatoio };
if (typeof window !== 'undefined') Object.assign(window, { BENZ_SERBATOIO, benzSerbatoio });
