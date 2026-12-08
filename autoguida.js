'use strict';
// ============================================================================
//  Night Run · La velocità di AUTO 1 (v0.317, chiesto da Luca; dopo limiti.js)
//  Nel Viaggio AUTO 1 non tiene più la velocità a cui l'hai lasciata: segue i limiti come una persona.
//  - col limite: gira tra il limite e 5 km/h sotto (160 → 155-160, 130 → 125-130, 80 → 75-80), cambia ogni tanto e piano;
//  - tratto libero: sceglie una velocità tra 200 e 220 km/h (la tiene per tutto il tratto; se l'auto non ci arriva va al massimo);
//  - guarda avanti: rallenta per tempo prima di un limite più basso (frenata dolce AUTO.decel), e se è sopra frena.
//  Il traffico lo gestisce game.js (si accoda e frena, game.blocked/blockBrake) come prima: qui solo la velocità voluta.
//  Pura: autoMeta(st, info, dt, rnd) → km/h voluti; st = stato di AUTO 1 (in index.html), info = { lim(x), x, v }.
//  Test in test/autoguida.test.js.
// ============================================================================
const AUTO = {
  sotto: [0, 5],        // km/h sotto il limite: gira qui dentro
  cambia: [7, 15],      // secondi tra un ritocco e l'altro
  scivola: 1.2,         // km/h al secondo con cui la velocità voluta va verso quella nuova
  libero: [200, 220],   // km/h nei tratti senza limite
  decel: 2.2,           // m/s² della frenata con cui si prepara a un limite più basso
  passo: 40,            // m tra un controllo e l'altro guardando avanti
  vista: 1600,          // m al massimo guardando avanti
  lampeggia: 3,         // secondi bloccato dietro qualcuno prima di lampeggiare (index.html, autoDrive)
  lampeggiaPausa: 8,    // secondi prima di poter lampeggiare di nuovo
};
// il limite (km/h) che conta adesso, guardando avanti: lim(x) → km/h o null (libero)
function autoLimite(lim, x, v) {
  const fino = Math.min(AUTO.vista, (v * v) / (2 * AUTO.decel) + 120);
  let m = Infinity;
  for (let dx = 0; dx <= fino; dx += AUTO.passo) {
    const L = lim(x + dx); if (L === null || L === undefined) continue;
    const ms = L / 3.6, ok = Math.sqrt(ms * ms + 2 * AUTO.decel * Math.max(0, dx - 60)) * 3.6;   // a quanto posso andare qui per arrivarci in tempo
    if (ok < m) m = ok;
  }
  return m === Infinity ? null : m;
}
function autoMeta(st, info, dt, rnd = Math.random) {
  const L0 = info.lim(info.x), Lv = autoLimite(info.lim, info.x, info.v);
  // tratto nuovo (cambia il limite di adesso): nuova scelta subito
  if (st.L !== L0) { st.L = L0; st.t = 0; st.lib = AUTO.libero[0] + rnd() * (AUTO.libero[1] - AUTO.libero[0]); st.sotto = AUTO.sotto[0] + rnd() * (AUTO.sotto[1] - AUTO.sotto[0]); st.s = st.sotto; }
  st.t -= dt;
  if (st.t <= 0) { st.t = AUTO.cambia[0] + rnd() * (AUTO.cambia[1] - AUTO.cambia[0]); st.sotto = AUTO.sotto[0] + rnd() * (AUTO.sotto[1] - AUTO.sotto[0]); }
  if (st.s === undefined) st.s = st.sotto;
  st.s += Math.max(-AUTO.scivola * dt, Math.min(AUTO.scivola * dt, st.sotto - st.s));
  const base = L0 === null || L0 === undefined ? st.lib : L0 - st.s;
  return Lv === null ? base : Math.min(base, Lv - st.s);   // Lv: il limite più basso che arriva, già allungato con la frenata
}

if (typeof module !== 'undefined') module.exports = { AUTO, autoLimite, autoMeta };
if (typeof window !== 'undefined') Object.assign(window, { AUTO, autoLimite, autoMeta });
