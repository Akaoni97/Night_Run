// ============================================================================
//  Night Run · La demo (v0.216). Entra SOLO nella copia fatta da strumenti/demo.js (index.html del gioco non lo carica).
//  Fino al km DEMO.km del Viaggio (tutti i locali del primo giro, Casinò compreso, e l'arrivo a Roma), niente storia tranne
//  il prologo: i file della storia (chat, regia, regista, Jeshka) e gli Sviluppatori non ci sono proprio, gli eventi
//  strani sono vuoti (li svuota lo script), qui si spengono la radio che disturba e «Quella dietro».
//  Al km DEMO.km: schermata «Fine della demo» coi tuoi record; si può tornare al km DEMO.torna e continuare a girare.
//  Le classifiche online restano (senza «Più lontano», che nella demo finirebbe per tutti al km 50).
// ============================================================================
const DEMO = {
  km: 50,                 // dove finisce
  torna: 27,              // «continua a girare»: si riparte da qui (Autosalone, Sfascio, Casinò davanti)
  link: [],               // [['Instagram', 'https://...'], ...]: i profili, da mettere prima di pubblicare
  testo: 'Il viaggio continua nel gioco completo: le capitali d\'Europa, la notte, e tutto quello che c\'è in fondo all\'autostrada.',
};
// è la demo? (lo script mette window.NR_DEMO = true in testa alla pagina)
const demoOn = () => typeof window !== 'undefined' && !!window.NR_DEMO;
// a che punto sei: 'gioca' prima del limite, 'fine' oltre
const demoFase = (km) => (km >= DEMO.km ? 'fine' : 'gioca');
if (typeof module !== 'undefined') module.exports = { DEMO, demoFase };

(function demoBrowser() {
  if (!demoOn() || typeof document === 'undefined') return;
  document.documentElement.classList.add('demo');
  // ---- la storia spenta (quello che sta in file che nella demo restano)
  if (typeof VG_ODD !== 'undefined') VG_ODD.length = 0;
  if (typeof CL_CAT !== 'undefined') { const i = CL_CAT.findIndex((c) => c.id === 'km'); if (i >= 0) CL_CAT.splice(i, 1); }
  if (typeof NOTTE !== 'undefined') NOTTE.radioP = 0;
  const G = () => window.nightRun && window.nightRun.game;

  // ---- la scritta DEMO, piccola, in basso a sinistra (anche sul titolo)
  const css = document.createElement('style');
  css.textContent = `.demo-tag{position:fixed;left:8px;bottom:6px;z-index:95;pointer-events:none;font:700 12px/1 "Silkscreen","Share Tech Mono",monospace;letter-spacing:.18em;color:#ffcf3a;background:rgba(10,8,24,.75);padding:4px 7px;box-shadow:inset 0 0 0 1px #ffcf3a66}
.demo-fine{position:fixed;inset:0;z-index:96;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 30%,rgba(60,20,90,.92),rgba(5,4,12,.97));color:#f3efff;font:400 16px/1.45 "Pixelify Sans",sans-serif;padding:16px}
.demo-fine[hidden]{display:none}.demo-fine .b{display:grid;gap:14px;width:min(620px,100%);text-align:center}
.demo-fine h2{margin:0;font:700 clamp(34px,6vw,58px)/1 "Pixelify Sans",sans-serif;color:#ffcf3a;text-shadow:3px 3px 0 #000,6px 6px 0 #5a0a1a;letter-spacing:.04em}
.demo-fine .rec{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.demo-fine .rec div{background:#06110a;box-shadow:inset 0 0 0 2px #000,inset 0 0 0 4px #1f3a22;padding:8px}
.demo-fine .rec small{display:block;font:400 11px/1.2 "Silkscreen",monospace;color:#8fca83;letter-spacing:.06em}.demo-fine .rec b{font:400 28px/1 "VT323",monospace;color:#b8ff3a}
.demo-fine .az{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.demo-fine button,.demo-fine a{font:700 15px/1 "Pixelify Sans",sans-serif;letter-spacing:.05em;text-transform:uppercase;padding:12px 16px;border:0;cursor:pointer;color:#fff;background:#3a1030;box-shadow:inset 0 0 0 2px #000,inset 0 4px 0 #6a2a5a;text-decoration:none}
.demo-fine .oro{color:#2a1200;background:#ffcf3a;box-shadow:inset 0 0 0 2px #000,inset 0 4px 0 #fff0a8}`;
  document.head.appendChild(css);
  const tag = document.createElement('div'); tag.className = 'demo-tag'; tag.textContent = 'DEMO · FINO AL KM ' + DEMO.km;

  // ---- la fine della demo
  const fine = document.createElement('div'); fine.className = 'demo-fine'; fine.hidden = true; fine.setAttribute('role', 'dialog');
  const fmt = (n, d = 0) => Number(n || 0).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
  function mostra() {
    const g = G(); if (!g) return;
    const st = (g.s.stat || {}), rec = g.s.rec || {}, cas = (g.s.vg && g.s.vg.casino) || {};
    const voci = [['Km del viaggio', fmt(g.s.dist / 1000, 1)], ['Velocità massima', st.vmax ? fmt(st.vmax) + ' km/h' : '—'], ['Miglior 400 m', rec.m400 ? fmt(rec.m400, 2) + ' s' : '—'], ['Al Casinò', cas.best ? '€ ' + fmt(cas.best) : '—']];
    fine.innerHTML = `<div class="b"><h2>FINE DELLA DEMO</h2><p>Sei arrivato al km ${DEMO.km}. ${DEMO.testo}</p>
      <div class="rec">${voci.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
      <p>I tuoi record restano: velocità, 400 m e Casinò vanno anche nelle classifiche online (app Classifiche del telefono).</p>
      <div class="az"><button type="button" class="oro" data-k="torna">Continua a girare · dal km ${DEMO.torna}</button>${DEMO.link.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div>`;
    fine.hidden = false;
    if (g.sim && g.sim.ferma) g.sim.ferma(); else if (g.sim) g.sim.v = 0;
  }
  fine.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k=torna]'); if (!b) return;
    const g = G(); if (!g) return;
    g.s.dist = g.s.far = DEMO.torna * 1000; if (g.sim && g.sim.ferma) g.sim.ferma();
    if (window.nightRun && window.nightRun.save) window.nightRun.save();
    fine.hidden = true;
  });
  // finché è aperta i tasti non arrivano al gioco
  window.addEventListener('keydown', (e) => { if (!fine.hidden) { e.stopImmediatePropagation(); if (e.key === 'Enter') fine.querySelector('[data-k=torna]').click(); } }, true);

  const monta = () => {
    document.body.appendChild(tag); document.body.appendChild(fine);
    setInterval(() => {
      const g = G(); if (!g || !g.s || !g.s.vg) return;
      g.s.vg.seen = g.s.vg.seen || {}; g.s.vg.seen.quellaDietro = true;           // niente «Quella dietro»
      if (fine.hidden && g.mode !== 'free' && g.s.vg.on && !g.inside && demoFase((g.s.dist || 0) / 1000) === 'fine') mostra();
    }, 300);
  };
  if (document.body) monta(); else addEventListener('DOMContentLoaded', monta);
  window.NightDemo = { DEMO, mostra, get aperta() { return !fine.hidden; } };
})();
