'use strict';
// ============================================================================
//  Night Run · Presa OBD e app OBD (v0.313, chiesta da Luca; dopo diagnosi.js, prima di tachimetro.js)
//  Da Luca Tuning, scheda Centralina, carta 06: si compra la presa OBD (una volta sola, la sposti tu da un'auto
//  all'altra). Sblocca nel telefono l'app OBD, per ritoccare la macchina mentre guidi senza tornare da Luca:
//  - LIMITATORE: melodia del limitatore a ritmo (le stesse di centralina.js: preset, 16 caselle, tempo, dove), acceso o spento
//  - FIAMMATA: solo la lunghezza (piccola, media, grande); il tipo resta quello scelto da Luca
//  - TURBO: mappa ECO / NORMALE / FORTE (/ DRAG col turbo da drag), la stessa del tasto TURBO del cruscotto
//  - NOS: l'erogazione, se il NOS è montato
//  - in cima i dati dal vivo (giri, pressione, acqua, olio, scarico)
//  Stato: game.s.obd = { on, fiamma: { auto: 'p'|'m'|'g' } }; la melodia sta in game.s.ecu[auto].rit (centralina.js),
//  la mappa turbo in game.s.cmd.boost (comandi.js), il NOS in carState().nos. Pure in test/diagnosi.test.js: OBD, obdFiamma.
// ============================================================================
const OBD = {
  prezzo: 250,
  fiamme: [{ id: 'p', nome: 'Piccola', k: 0.6 }, { id: 'm', nome: 'Media', k: 1 }, { id: 'g', nome: 'Grande', k: 1.6 }],
  passoMs: 5,                 // di quanto cambia il tempo della melodia col − e il +
};
// moltiplicatore della lunghezza della fiammata per l'auto (game.s.obd)
function obdFiamma(s, car) {
  const id = s && s.obd && s.obd.fiamma && s.obd.fiamma[car];
  return (OBD.fiamme.find((f) => f.id === id) || OBD.fiamme[1]).k;
}

(function obdGioco() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const R = () => window.nightRun, G = () => R() && R().game;
  const stato = (g) => (g.s.obd = g.s.obd || { on: false, fiamma: {} });
  const E = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const salva = () => { const r = R(); if (r && r.applySettings) r.applySettings(); if (r && r.save) r.save(); };

  // ---- la carta nella Centralina di Luca (centralina.js la mette in fondo, il clic passa da NightObd.compra)
  function carta(ctx) {
    const g = ctx.game, on = stato(g).on;
    return `<div class="ecu-card" style="--c:#4fd1ff"><div class="ecu-t"><i>06</i>Presa OBD<em>${on ? 'comprata' : 'da comprare'}</em></div>`
      + '<p class="ecu-p">Una presa OBD sotto il volante, collegata al telefono: sblocca l\'app <b>OBD</b> per ritoccare la macchina mentre guidi, senza tornare qui. Ci cambi la <b>melodia del limitatore</b> (accesa o spenta, preset, caselle e tempo), la <b>lunghezza della fiammata</b> (piccola, media, grande), la <b>mappa del turbo</b> e l\'<b>erogazione del NOS</b>, e vedi i dati del motore dal vivo.</p>'
      + `<div class="ecu-row"><button type="button" class="ecu-go${on ? ' sec' : ''}" data-ecu-obd ${on ? 'disabled' : ''}>${on ? 'Già tua: apri l\'app OBD nel telefono' : 'Compra la presa OBD · € ' + OBD.prezzo}</button>`
      + '<small style="opacity:.75">Una volta sola: la sposti tu da un\'auto all\'altra.</small></div></div>';
  }
  function compra(ctx) {
    const g = ctx.game, o = stato(g); if (o.on) return { ok: false, why: 'Ce l\'hai già' };
    if (g.mode === 'career' && OBD.prezzo > g.s.money) return { ok: false, why: `Servono € ${OBD.prezzo}` };
    if (g.mode === 'career') g.s.money -= OBD.prezzo;
    o.on = true; if (window.telefono && window.telefono.install) window.telefono.install('obd');
    return { ok: true };
  }

  // ---- l'app nel telefono
  const CSS = `
  .obd{padding:2px 2px 12px;color:#dff6ff;font:13px/1.3 system-ui,sans-serif}.obd h2{margin:0 0 8px;font-size:12px;letter-spacing:.1em;color:#4fd1ff;font-weight:700;text-transform:uppercase}
  .obd-card{margin:6px 0;padding:16px 14px;border-radius:16px;background:linear-gradient(160deg,rgba(79,209,255,.16),rgba(11,58,102,.35));box-shadow:inset 0 0 0 1px rgba(79,209,255,.25);text-align:center;display:grid;gap:8px;justify-items:center}
  .obd-card svg{width:44px;height:44px;fill:none;stroke:#4fd1ff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.obd-card b{font-size:15px;color:#fff}.obd-card p{margin:0;color:#9fb9c6;font-size:12.5px}.obd-card .tag{background:rgba(79,209,255,.18);color:#bfefff}
  .obd-live{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:10px}.obd-live div{background:rgba(79,209,255,.08);border-radius:7px;padding:5px 2px;text-align:center}
  .obd-live b{display:block;font:700 14px "Share Tech Mono",monospace;color:#fff}.obd-live small{font-size:9px;color:#8fb8c9;letter-spacing:.05em}
  .obd-s{margin:10px 0 4px;display:flex;justify-content:space-between;align-items:center}.obd-s b{font-size:12px;letter-spacing:.1em;color:#9fdcff}
  .obd-sw{border:0;border-radius:12px;padding:4px 12px;font-weight:700;background:#334;color:#bbb}.obd-sw.on{background:#22c55e;color:#04140a}
  .obd-ch{display:flex;flex-wrap:wrap;gap:5px}.obd-ch button{border:1px solid rgba(255,255,255,.15);background:rgba(0,0,0,.3);color:#e8f6ff;border-radius:14px;padding:5px 9px;font-size:12px}
  .obd-ch button.on{border-color:#4fd1ff;background:rgba(79,209,255,.25);color:#fff}
  .obd-seq{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:6px 0}.obd-seq button{height:26px;border-radius:6px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#fff;font-weight:800}
  .obd-seq button.x{background:#ff5c8a}.obd-seq button.xx{background:#ffd23f;color:#3a1d00}
  .obd-row{display:flex;gap:6px;align-items:center}.obd-row button{border:0;border-radius:8px;width:34px;height:30px;font-size:18px;background:rgba(255,255,255,.1);color:#fff}
  .obd-row span{flex:1;text-align:center;font:700 13px "Share Tech Mono",monospace}
  .obd-p{font-size:11.5px;color:#9fb9c6;margin:4px 0 0}.obd-lock{padding:18px 6px;text-align:center;color:#9fb9c6}`;
  function render() {
    const g = G(), r = R(); if (!g || !r) return '<div class="view app"><div class="nav"><h3>OBD</h3></div><div class="body"><div class="obd">…</div></div></div>';
    const o = stato(g), sim = r.sim, car = g.car;
    if (!o.on) return `<div class="view app"><div class="nav"><h3>OBD</h3></div><div class="body"><div class="obd"><div class="obd-card"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 11h.01M10 11h.01M13 11h.01M16 11h.01M8 14h8"/></svg><b>Manca la presa OBD</b><p>La monta Luca, nella scheda Centralina di Da Luca Tuning. Poi da qui vedi i dati dal vivo e regoli limitatore, fiammata, turbo e NOS.</p><span class="tag">€ ${OBD.prezzo}</span></div></div></div></div>`;
    const tc = sim.tune && sim.tune.turbo, turbo = !!(tc && tc.max > 0.05);
    let h = '<div class="view app"><div class="nav"><h3>OBD</h3></div><div class="body"><div class="obd"><h2>' + E((typeof CARS !== 'undefined' && CARS[car] && (CARS[car].short || CARS[car].name)) || car) + '</h2>';
    const live = [[sim.running ? Math.round(sim.rpm / 10) * 10 : 0, 'GIRI'], [turbo ? (Math.max(0, sim.mapB ?? sim.pipeP ?? 0)).toFixed(1).replace('.', ',') : '—', 'BAR'], [Math.round(sim.waterT), 'ACQUA'], [Math.round(sim.oilT), 'OLIO'], [Math.round(sim.egt || 0), turbo ? 'TURBINA' : 'SCARICO']];
    h += `<div class="obd-live">${live.map(([v, n]) => `<div><b>${E(v)}</b><small>${n}</small></div>`).join('')}</div>`;
    // limitatore
    const ecu = (g.s.ecu = g.s.ecu || {}), s = (ecu[car] = ecu[car] || {}), spark = !!(sim.tune && sim.tune.sparkCut);
    const RT = (s.rit = s.rit || { passi: ECU_RITMI[0].passi, ms: ECU_RITMI[0].ms, sw: 0, dove: 'entrambi' });
    if (!ECU_PASSI_RE.test(RT.passi || '')) RT.passi = ECU_RITMI[0].passi;
    h += `<div class="obd-s"><b>LIMITATORE</b><button class="obd-sw${RT.on && spark ? ' on' : ''}" data-x="rit" ${spark ? '' : 'disabled'}>${RT.on && spark ? 'ACCESO' : 'SPENTO'}</button></div>`;
    if (!spark) h += '<p class="obd-p">Il ritmo vuole il taglio d\'accensione: da Luca un limitatore MSD, 2-step, 3-step o stutter, o la centralina stand-alone.</p>';
    else {
      h += `<div class="obd-ch">${ECU_RITMI.map((Q) => `<button class="${RT.passi === Q.passi && RT.ms === Q.ms ? 'on' : ''}" data-x="preset" data-id="${Q.id}">${E(Q.nome)}</button>`).join('')}</div>`;
      h += `<div class="obd-seq">${RT.passi.split('').map((c, i) => `<button class="${c === '2' ? 'xx' : c === '1' ? 'x' : ''}" data-x="step" data-i="${i}">${c === '2' ? '!' : c === '1' ? '•' : ''}</button>`).join('')}</div>`;
      h += `<div class="obd-row"><button data-x="ms" data-d="1" aria-label="Più lento">−</button><span>${Math.round(60000 / (RT.ms * 4))} BPM · ${RT.ms} ms</span><button data-x="ms" data-d="-1" aria-label="Più veloce">+</button></div>`;
      h += `<div class="obd-ch" style="margin-top:6px">${[['lim', 'Limitatore'], ['launch', 'Launch'], ['entrambi', 'Tutti e due']].map(([v, n]) => `<button class="${(RT.dove || 'entrambi') === v ? 'on' : ''}" data-x="dove" data-v="${v}">${n}</button>`).join('')}</div>`;
      h += '<p class="obd-p">Tocca una casella: vuota → colpo • → BOTTO ! → vuota. Gas a fondo al limitatore per sentirla.</p>';
    }
    // fiammata
    const fl = (o.fiamma && o.fiamma[car]) || 'm';
    h += `<div class="obd-s"><b>FIAMMATA · LUNGHEZZA</b></div><div class="obd-ch">${OBD.fiamme.map((f) => `<button class="${fl === f.id ? 'on' : ''}" data-x="fiamma" data-id="${f.id}">${f.nome}</button>`).join('')}</div>`;
    h += '<p class="obd-p">Cambia solo quanto è lunga: il tipo di fiammata resta quello scelto da Luca.</p>';
    // turbo
    if (turbo && typeof CMD_BOOST !== 'undefined') {
      const c = cmdState(g.s), dr = cmdDrag(sim), cur = cmdBoostOra(c, sim).id;
      h += `<div class="obd-s"><b>MAPPA TURBO</b></div><div class="obd-ch">${CMD_BOOST.filter((b) => !b.drag || dr).map((b, i) => `<button class="${cur === b.id ? 'on' : ''}" data-x="boost" data-i="${CMD_BOOST.indexOf(b)}">${b.label}</button>`).join('')}</div>`;
    }
    // NOS
    if (window.NightNos && NightNos.montato && typeof NOS !== 'undefined') {
      const n = NightNos.stato();
      h += `<div class="obd-s"><b>NOS · ${n.kg.toFixed(1).replace('.', ',')} kg</b></div><div class="obd-ch">${NOS.colpi.map((cv, i) => `<button class="${n.colpo === i ? 'on' : ''}" data-x="nos" data-i="${i}">+${cv}</button>`).join('')}</div>`;
    }
    h += '<div class="obd-ch" style="margin-top:12px"><button data-x="agg">↻ Aggiorna i dati</button></div></div></div></div>';
    return h;
  }
  function click(D) {
    const g = G(), r = R(); if (!g || !r) return;
    const car = g.car, s = (g.s.ecu = g.s.ecu || {})[car] = (g.s.ecu[car] || {}), RT = (s.rit = s.rit || { passi: ECU_RITMI[0].passi, ms: ECU_RITMI[0].ms, sw: 0, dove: 'entrambi' });
    let cambia = true;
    if (D.x === 'rit') RT.on = !RT.on;
    else if (D.x === 'preset') { const Q = ECU_RITMI.find((q) => q.id === D.id); if (Q) { RT.passi = Q.passi; RT.ms = Q.ms; RT.sw = Q.sw || 0; RT.on = true; } }
    else if (D.x === 'step') { const a = RT.passi.split(''), i = +D.i; a[i] = a[i] === '0' ? '1' : a[i] === '1' ? '2' : '0'; RT.passi = a.join(''); }
    else if (D.x === 'ms') RT.ms = Math.max(ECU.msMin, Math.min(ECU.msMax, (RT.ms || 50) + (+D.d) * OBD.passoMs));
    else if (D.x === 'dove') RT.dove = D.v;
    else if (D.x === 'fiamma') { const o = stato(g); o.fiamma = o.fiamma || {}; o.fiamma[car] = D.id; cambia = false; if (r.save) r.save(); }
    else if (D.x === 'boost') { cmdState(g.s).boost = +D.i; cambia = false; if (r.save) r.save(); }
    else if (D.x === 'nos') { const n = NightNos.stato(); n.colpo = nosColpo(+D.i); cambia = false; if (r.save) r.save(); }
    else cambia = false;
    if (cambia) salva();
    if (window.telefono) window.telefono.render();
  }
  const add = () => {
    if (!window.telefono || !window.telefono.addApp) return false;
    window.telefono.addApp({ id: 'obd', name: 'OBD', color: 'linear-gradient(145deg,#4fd1ff,#0b3a66)', css: CSS,
      icon: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 11h.01M10 11h.01M13 11h.01M16 11h.01M8 14h8"/>', render, click });
    return true;
  };
  if (!add()) addEventListener('load', add);
  // chi aveva già comprato la presa ritrova l'app (salvataggi caricati dopo)
  setInterval(() => { const g = G(); if (g && g.s && g.s.obd && g.s.obd.on && window.telefono && window.telefono.install && !(g.s.tel && g.s.tel.apps && g.s.tel.apps.obd)) { try { window.telefono.install('obd'); } catch (e) { /* telefono non pronto */ } } }, 3000);
  window.NightObd = { OBD, carta, compra, get fiamma() { const g = G(); return g ? obdFiamma(g.s, g.car) : 1; } };
})();

if (typeof module !== 'undefined') module.exports = { OBD, obdFiamma };
