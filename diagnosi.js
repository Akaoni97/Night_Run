'use strict';
// ============================================================================
//  Night Run · Diagnosi (v0.313, chiesta da Luca; dopo nos.js)
//  Il tasto DIAGNOSI del cruscotto (dove prima c'era MAPPA: la mappa resta sul tasto T e nel menu) apre sotto i pulsanti
//  un riquadro tipo lettore OBD con i codici guasto dell'auto, scritti in modo tecnico ma alla buona, e dove si sistemano.
//  Mentre è aperto, il riquadro del viaggio (km, ora, lavoro, bisogni) si toglie per fare spazio: restano tasti e quadro.
//  Il tasto ha un pallino: verde tutto a posto, ambra o rosso col numero dei codici; lampeggia una volta se ne arriva
//  uno rosso nuovo. In fondo lo storico degli ultimi fatti (urti, surriscaldamenti, gomme) per capire da dove viene.
//  Pura e provata in test/diagnosi.test.js: diagCodici(d) → [{ cod, sev 0-2, tit, txt, dove }] dal più grave.
// ============================================================================
const DIAG = {
  aggiorna: 0.5,          // s tra un controllo e l'altro col riquadro aperto
  storico: 4,             // fatti tenuti nello storico
  urto: 0.03,             // carrozzeria che sale di colpo di almeno così = un urto
  gomme: ['anteriore sinistra', 'anteriore destra', 'posteriore sinistra', 'posteriore destra'],
};
const DIAG_PCT = (x) => Math.round(Math.max(0, Math.min(1, x)) * 100);

// d = { running, waterT, oilT, egt, turbo, oilP, m: { oil, plugs, pads, testata, turbina, blocco, rotto }, dmg, tyres: [4 bar],
// fuel, brakeT, prot, protOn, stanco, kmh }. sev: 0 da sapere, 1 da guardare (ambra), 2 da sistemare subito (rosso)
function diagCodici(d) {
  const out = [], m = d.m || {}, add = (cod, sev, tit, txt, dove) => out.push({ cod, sev, tit, txt, dove: dove || '' });
  const w = d.waterT || 0, o = d.oilT || 0, e = d.egt || 0;
  if (m.rotto) add('P0000', 2, 'Motore fuso', 'Non c\'è codice che tenga: è andato. Si cambia tutto il motore.', 'Nico · Cambio motore');
  // temperature (solo quando è caldo davvero)
  if (w >= 112) add('P0217', 2, `Acqua a ${Math.round(w)} °C`, 'Sta bollendo. Molla il gas o prepara il funerale.', 'Raffreddamento da Luca');
  else if (w >= 104) add('P0217', 1, `Acqua a ${Math.round(w)} °C`, 'Calda. Ancora un po\' così e parte il vapore dal cofano.', 'Raffreddamento da Luca');
  else if (d.running && w < 70) add('P0128', 0, `Motore freddo: ${Math.round(w)} °C`, 'Lascialo scaldare prima di tirarlo per il collo.');
  if (o >= 130) add('P0196', 2, `Olio a ${Math.round(o)} °C`, 'Olio bollente: perde pressione e il blocco soffre.', 'Radiatore dell\'olio da Luca');
  else if (o >= 122) add('P0196', 1, `Olio a ${Math.round(o)} °C`, 'L\'olio è caldo. Le punterie cominciano a lamentarsi.', 'Radiatore dell\'olio da Luca');
  if (e >= 1000) add('P0544', 2, `${d.turbo ? 'Turbina' : 'Collettori'} a ${Math.round(e)} °C`, d.turbo ? 'Rovente: oltre i 1000 la girante si cuoce.' : 'Collettori incandescenti: il motore perde colpi.', 'Intercooler e bendaggi da Luca');
  else if (e >= 950) add('P0544', 1, `${d.turbo ? 'Turbina' : 'Collettori'} a ${Math.round(e)} °C`, 'Sta salendo oltre il normale. Respira un attimo.', 'Intercooler e bendaggi da Luca');
  if (d.prot) add('P1290', 1, 'Protezione motore attiva', 'La centralina ti sta togliendo un quarto della potenza finché non si raffredda.');
  // pezzi del motore
  const pezzo = (v, cod, nome, mezzo, quasi) => {
    if (v === undefined || v >= 0.85) return;
    add(cod, v < 0.3 ? 2 : v < 0.6 ? 1 : 0, `${nome} al ${DIAG_PCT(v)} %`, v < 0.3 ? quasi : mezzo, 'Nico · Revisione motore');
  };
  pezzo(m.testata, 'P1336', 'Guarnizione della testa', 'Comincia a trafilare: l\'acqua scalda prima.', 'Trafila: vapore bianco dallo scarico e acqua che sale da sola.');
  if (d.turbo) pezzo(m.turbina, 'P0299', 'Turbina', 'Soffia meno di prima: la girante ha visto la morte.', 'Girante segnata: pressione giù e fumo scuro.');
  pezzo(m.blocco, 'P0300', 'Fasce e bronzine', 'Il blocco è stanco: comincia a battere.', 'Batte in testa e beve olio: fumo azzurrino.');
  if (d.stanco) add('P0101', 1, 'Motore stanco', 'Gli manca il 15 % di potenza: ha bisogno della revisione.', 'Nico · Revisione');
  // manutenzione
  if ((m.oil ?? 1) < 0.12) add('P0520', 2, `Olio al ${DIAG_PCT(m.oil)} %`, 'Il motore sta bevendo aria. Cambialo adesso.', 'Nico · Cambio olio');
  else if ((m.oil ?? 1) < 0.3) add('P0520', 1, `Olio al ${DIAG_PCT(m.oil)} %`, 'È ora di cambiarlo, prima che diventi catrame.', 'Nico · Cambio olio');
  if ((m.plugs ?? 1) < 0.2 || ((m.plugs ?? 1) < 0.4 && d.minimoBasso)) {
    add('P0301', 1, `Candele al ${DIAG_PCT(m.plugs)} %`, d.minimoBasso ? 'Minimo irregolare. Fai controllare le candele da Nico.' : 'Scintilla debole: il motore tossisce.', 'Nico · Candele');
  }
  if ((m.pads ?? 1) < 0.15) add('C1214', (m.pads ?? 1) < 0.06 ? 2 : 1, `Pastiglie al ${DIAG_PCT(m.pads)} %`, (m.pads ?? 1) < 0.06 ? 'Ferro su ferro. Frena come una speranza.' : 'Quasi finite: frenano sempre meno.', 'Nico · Freni');
  if ((d.brakeT || 0) > 480) add('C0040', 1, `Dischi a ${Math.round(d.brakeT)} °C`, 'Freni bollenti: la frenata si allunga.');
  // gomme
  (d.tyres || []).forEach((p, i) => {
    if (p < 0.5) add('C075' + i, 2, `Gomma ${DIAG.gomme[i]} a terra`, 'Sei sul cerchio. Fermati prima di grattare l\'asfalto.', 'Ruota di scorta o soccorso');
    else if (p < 1.9) add('C075' + i, p < 1.6 ? 2 : 1, `Gomma ${DIAG.gomme[i]} a ${p.toFixed(1).replace('.', ',')} bar`, 'Si affloscia come le tue scuse: tiene meno.', 'Compressore del benzinaio');
    else if (p > 2.7) add('C076' + i, 0, `Gomma ${DIAG.gomme[i]} a ${p.toFixed(1).replace('.', ',')} bar`, 'Troppo gonfia: salta sulle buche e tiene meno.', 'Compressore del benzinaio');
  });
  // carrozzeria
  const dmg = d.dmg || 0;
  if (dmg >= 0.6) add('B1001', 2, `Carrozzeria al ${DIAG_PCT(dmg)} % di danni`, 'Il muso è un origami: da qui il fumo dal cofano e la spia del motore.', 'Nico · Carrozzeria');
  else if (dmg >= 0.35) add('B1001', 1, `Carrozzeria al ${DIAG_PCT(dmg)} % di danni`, 'Botta seria: un faro è andato.', 'Nico · Carrozzeria');
  else if (dmg >= 0.1) add('B1001', 0, `Carrozzeria al ${DIAG_PCT(dmg)} % di danni`, 'Qualche bozzo. Niente che una pacca non sistemi.', 'Nico · Carrozzeria');
  if ((d.frizVita ?? 1) < 0.5) add('P0810', d.frizVita < 0.25 ? 2 : 1, d.frizVita < 0.08 ? 'Frizione bruciata' : 'Frizione consumata', `Frizione al ${DIAG_PCT(d.frizVita)} %: ${d.frizVita < 0.25 ? 'regge sempre meno coppia, slitta e si consuma ancora più in fretta.' : 'ancora un po\' e comincia a slittare anche con poca coppia.'} Non farla slittare a gas pieno.`, 'Nico · Frizione nuova');   // v0.320
  if (d.friz) add('P0811', 2, 'Frizione che slitta', `Il motore dà più coppia di quella che la frizione regge${d.frizNm ? ' (' + Math.round(d.frizNm) + ' Nm)' : ''}: i giri salgono ma la macchina non spinge, e in alto non passa i 200. Da Luca, Trasmissione: rinforzata o da corsa.`, 'Luca');   // v0.318
  if (d.finito) add('P0219', 1, 'Limitatore in ultima', `In ultima sei al limitatore${d.finitoKmh ? ' a ' + Math.round(d.finitoKmh) + ' km/h' : ''}: il motore ce la farebbe, è il cambio che è finito. Da Luca, Trasmissione: marce lunghe, da corsa o doppia frizione.`, 'Luca');   // v0.318
  if (d.rischio && (d.rischio.oltre || d.rischio.k > 0.6)) add('P1300', 2, d.rischio.oltre ? 'Motore oltre il limite' : 'Motore al limite', d.rischio.oltre ? 'Hai tirato troppo in zona rossa: adesso può rompersi da un momento all\'altro. Molla il gas e fallo raffreddare, subito.' : 'Troppo tempo in zona rossa: ancora un po\' e il motore può saltare. Gas giù finché la barra del rischio non scende.', 'Gas giù · raffreddamento da Luca');   // v0.319
  if ((d.fuel ?? 1) < 0.12) add('P0460', 1, 'Riserva', 'Benzina agli sgoccioli: il prossimo benzinaio è tuo amico.', 'Benzinaio');
  const urg = (c) => (c.cod === 'P0000' ? 2 : c.cod === 'P1300' ? 1 : 0);   // motore fuso e rischio di rottura in cima ai rossi (v0.319)
  return out.sort((a, b) => b.sev - a.sev || urg(b) - urg(a));
}
// riassunto per le barrette: motore, gomme, carrozzeria (0-1, 1 = sano)
// rischio di rottura (v0.319): il conto dei secondi in zona rossa di rottura.js (NightRottura.stato.rischio = { t, soglia }).
// 0 = tranquillo, 1 = è passato il minimo e può rompersi da un momento all'altro. Con la protezione motore non si accumula.
function diagRischio(r, prot, minimo = 45) {
  if (prot) return { k: 0, oltre: false, prot: true };
  const t = (r && r.t) || 0, sg = (r && r.soglia) || 0, den = sg > 0 ? sg : minimo;
  return { k: Math.max(0, Math.min(1, t / den)), oltre: sg > 0 && t >= sg, prot: false };
}
function diagSalute(d) {
  const m = d.m || {}, t = d.tyres || [2.3, 2.3, 2.3, 2.3];
  return {
    motore: m.rotto ? 0 : Math.min(m.testata ?? 1, m.blocco ?? 1, d.turbo ? m.turbina ?? 1 : 1, (m.oil ?? 1) < 0.12 ? 0.3 : 1),
    gomme: Math.max(0, Math.min(1, (Math.min(...t) - 0.5) / 1.8)),
    carrozzeria: 1 - Math.max(0, Math.min(1, d.dmg || 0)),
  };
}

(function diagnosi() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const R = () => window.nightRun;
  let aperto = false, box = null, btn = null, firma = '', rossiPrima = 0, storico = [], dmgPrima = null, caldo = false, gommaBassa = [0, 0, 0, 0];
  const css = document.createElement('style');
  css.textContent = `
  #dbDiag{position:relative}#dbDiag::after{content:attr(data-n);position:absolute;top:-5px;right:-5px;min-width:14px;height:14px;padding:0 3px;border-radius:7px;font:700 9px/14px sans-serif;color:#05110a;background:#3ad46a;box-shadow:0 0 6px #3ad46a}
  #dbDiag[data-liv="1"]::after{background:#ffb000;box-shadow:0 0 6px #ffb000;color:#1a1000}#dbDiag[data-liv="2"]::after{background:#ff3a2a;box-shadow:0 0 8px #ff3a2a;color:#fff}
  #dbDiag.nuovo{animation:diagPulsa .5s 3}@keyframes diagPulsa{50%{filter:brightness(1.8);transform:scale(1.08)}}
  html.diag-on .hud-col .hud-l,html.diag-on .hud-l{display:none!important}
  .diag-box{margin-top:6px;width:100%;max-width:340px;box-sizing:border-box;padding:8px 9px;border-radius:9px;background:rgba(6,10,16,.88);box-shadow:inset 0 0 0 1px rgba(80,200,140,.35),0 6px 18px rgba(0,0,0,.5);color:#d8f5e4;font:12px/1.3 "Barlow Semi Condensed",system-ui,sans-serif;pointer-events:auto}
  .diag-box[hidden]{display:none}.diag-h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
  .diag-h b{font:700 11px "Share Tech Mono",monospace;letter-spacing:.12em;color:#6cf0a6}.diag-h button{background:none;border:0;color:#9fbfae;font-size:14px;cursor:pointer;padding:0 2px}
  .diag-bars{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:7px}.diag-bars div{font-size:10px;color:#9fbfae;letter-spacing:.04em}
  .diag-bars i{display:block;height:5px;margin-top:2px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.diag-bars i u{display:block;height:100%;border-radius:3px}
  .diag-ris{display:flex;align-items:center;gap:7px;margin:-2px 0 7px;font-size:10px;color:#9fbfae;letter-spacing:.04em}.diag-ris i{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.diag-ris i u{display:block;height:100%;border-radius:3px;transition:width .4s}.diag-ris b{min-width:58px;text-align:right;color:#fff;font:700 11px "Share Tech Mono",monospace}
  .diag-ris.oltre b{color:#ff4a3a;animation:diagP .5s steps(2) infinite}@keyframes diagP{50%{opacity:.35}}
  .diag-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px;max-height:46vh;overflow:auto}
  .diag-l li{display:grid;grid-template-columns:44px 1fr;gap:6px;padding:5px 6px;border-radius:7px;background:rgba(255,255,255,.04);box-shadow:inset 3px 0 0 var(--c)}
  .diag-l code{font:700 11px "Share Tech Mono",monospace;color:var(--c)}.diag-l b{display:block;color:#fff;font-weight:700}.diag-l span{color:#b9cfc3}
  .diag-l em{display:block;font-style:normal;font-size:10.5px;color:var(--c);opacity:.9;margin-top:1px}
  .diag-ok{padding:8px;text-align:center;color:#6cf0a6}.diag-st{margin-top:7px;padding-top:6px;border-top:1px solid rgba(255,255,255,.08);font-size:10.5px;color:#8fa99b}
  .diag-st b{color:#cfe8da;font-weight:600}`;
  document.head.appendChild(css);
  const COL = ['#5fd4ff', '#ffb000', '#ff4a3a'];
  const E = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // frizione che slitta (v0.318): giri del motore ben sopra quelli della marcia, a gas aperto e in movimento; si ricorda per 40 s
  let frizT = 0;
  function frizione(sim, dt) {
    const g = sim.gear, ra = g >= 1 && sim.ratio ? Math.abs(sim.wo * sim.ratio(g)) * 9.5493 : 0;
    const slitta = g >= 1 && !sim.shiftSeq && (sim.in ? sim.in.thr : 0) > 0.7 && Math.abs(sim.v) > 8 && (sim.clutch ?? 0) < 0.1 && sim.rpm - ra > 450;
    frizT = slitta ? 40 : Math.max(0, frizT - dt);
    const top = sim.P && sim.P.gears ? sim.P.gears.length - 1 : 0, alto = g === top && top > 0 && !slitta && (sim.in ? sim.in.thr : 0) > 0.8 && sim.P.limiter && sim.rpm > sim.P.limiter * 0.97;
    if (alto) { finT = 30; finKmh = Math.abs(sim.v) * 3.6; } else finT = Math.max(0, finT - dt);
  }
  let finT = 0, finKmh = 0;
  function dati() {
    const r = R(), sim = r && r.sim, g = r && r.game; if (!sim || !g) return null;
    const m = g.maint ? g.maint() : {}, cs = g.carState ? g.carState() : {}, T = g.tyres ? g.tyres() : { p: [2.3, 2.3, 2.3, 2.3] };
    return {
      running: !!sim.running, waterT: sim.waterT, oilT: sim.oilT, egt: sim.egt || 0, turbo: !!(sim.tune && sim.tune.turbo && sim.tune.turbo.max > 0.05),
      minimoBasso: sim.running && sim.rpm < sim.P.idle * 0.75 && Math.abs(sim.v) < 1.2 && sim.in.thr < 0.03,
      m, dmg: sim.damage || 0, tyres: T.p.slice(), fuel: sim.fuel, brakeT: sim.brakeT || 0, stanco: !!cs.tired,
      prot: !!(window.NightSalute && NightSalute.protezione), kmh: Math.abs(sim.v || 0) * 3.6,
      rischio: diagRischio(window.NightRottura && NightRottura.stato && NightRottura.stato.rischio, !!(window.NightSalute && NightSalute.prot && NightSalute.prot().attiva), typeof ROT !== 'undefined' ? ROT.minimo[0] : 45),
      frizVita: window.NightFrizione ? NightFrizione.vita : 1,
      friz: frizT > 0, frizNm: sim.P && sim.P.clutchMax, finito: finT > 0, finitoKmh: finKmh,
    };
  }
  function fatto(testo) {
    const g = R() && R().game, km = g ? (g.odo || 0) : 0;
    storico.unshift({ testo, km }); if (storico.length > DIAG.storico) storico.length = DIAG.storico;
  }
  function osserva(d) {
    if (dmgPrima !== null && d.dmg - dmgPrima >= DIAG.urto) fatto(`Urto a ${Math.round(d.kmh)} km/h: carrozzeria +${DIAG_PCT(d.dmg - dmgPrima)} %`);
    dmgPrima = d.dmg;
    const c = d.waterT >= 112 || d.oilT >= 130 || d.egt >= 1000;
    if (c && !caldo) fatto(d.waterT >= 112 ? `Acqua oltre i 112 °C` : d.oilT >= 130 ? 'Olio oltre i 130 °C' : (d.turbo ? 'Turbina' : 'Collettori') + ' oltre i 1000 °C');
    caldo = c;
    d.tyres.forEach((p, i) => { const b = p < 1.6 ? 1 : 0; if (b && !gommaBassa[i]) fatto(`Gomma ${DIAG.gomme[i]} giù a ${p.toFixed(1).replace('.', ',')} bar`); gommaBassa[i] = b; });
  }
  function html(d, cod) {
    const s = diagSalute(d), bar = (n, v) => `<div>${n}<i><u style="width:${DIAG_PCT(v)}%;background:${v > 0.6 ? '#3ad46a' : v > 0.3 ? '#ffb000' : '#ff4a3a'}"></u></i></div>`;
    let h = `<div class="diag-h"><b>DIAGNOSI · OBD</b><button type="button" data-diag-x aria-label="Chiudi la diagnosi">✕</button></div>`;
    h += `<div class="diag-bars">${bar('MOTORE', s.motore)}${bar('GOMME', s.gomme)}${bar('CARROZZERIA', s.carrozzeria)}</div>`;
    { const r = d.rischio || { k: 0 }, k = r.k, col = r.oltre ? '#ff2a2a' : k > 0.6 ? '#ff4a3a' : k > 0.3 ? '#ffb000' : '#3ad46a';
      h += `<div class="diag-ris${r.oltre ? ' oltre' : ''}"><span>RISCHIO ROTTURA</span><i><u style="width:${Math.max(r.prot ? 0 : 2, DIAG_PCT(k))}%;background:${col}"></u></i><b>${r.prot ? 'PROTETTO' : r.oltre ? 'OLTRE!' : DIAG_PCT(k) + ' %'}</b></div>`; }
    h += cod.length ? `<ul class="diag-l">${cod.map((c) => `<li style="--c:${COL[c.sev]}"><code>${E(c.cod)}</code><div><b>${E(c.tit)}</b><span>${E(c.txt)}</span>${c.dove ? `<em>→ ${E(c.dove)}</em>` : ''}</div></li>`).join('')}</ul>`
      : '<div class="diag-ok">Nessun codice guasto. Sta bene, per ora.</div>';
    if (storico.length) {
      const g = R() && R().game, km = g ? (g.odo || 0) : 0;
      h += `<div class="diag-st">${storico.map((f) => `<div><b>${E(f.testo)}</b> · ${(km - f.km) < 0.1 ? 'adesso' : (km - f.km).toFixed(1).replace('.', ',') + ' km fa'}</div>`).join('')}</div>`;
    }
    return h;
  }
  function metti() {
    if (!btn) return;
    { const r = R(); if (r && r.sim) frizione(r.sim, DIAG.aggiorna); }
    const d = dati(); if (!d) return;
    osserva(d);
    const cod = diagCodici(d), rossi = cod.filter((c) => c.sev === 2).length, liv = cod.length ? Math.max(...cod.map((c) => c.sev)) : -1;
    const n = cod.filter((c) => c.sev > 0).length;
    btn.dataset.liv = String(Math.max(0, liv)); btn.dataset.n = n ? String(n) : '✓';
    if (rossi > rossiPrima) { btn.classList.remove('nuovo'); void btn.offsetWidth; btn.classList.add('nuovo'); }
    rossiPrima = rossi;
    if (aperto && box) {
      const f = JSON.stringify([cod, storico.map((s) => s.testo), Math.round((R().game.odo || 0) * 10)]);
      if (f !== firma) { firma = f; box.innerHTML = html(d, cod); }
    }
  }
  function apri(on) {
    aperto = on === undefined ? !aperto : !!on;
    document.documentElement.classList.toggle('diag-on', aperto);
    if (box) { const dash = document.getElementById('dash'); if (dash && box.previousElementSibling !== dash) dash.parentElement.insertBefore(box, dash.nextSibling); box.hidden = !aperto; }   // menu.js sposta il cruscotto nella colonna: il riquadro lo segue
    if (btn) btn.setAttribute('aria-pressed', String(aperto));
    firma = ''; metti(); window.dispatchEvent(new Event('resize'));   // la colonna in alto a sinistra si ricalcola
  }
  function monta() {
    btn = document.getElementById('dbDiag'); const dash = document.getElementById('dash');
    if (!btn || !dash) return false;
    box = document.createElement('div'); box.className = 'diag-box'; box.hidden = true; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Diagnosi dell\'auto');
    dash.parentElement.insertBefore(box, dash.nextSibling);
    btn.addEventListener('click', (e) => { e.stopPropagation(); apri(); btn.blur(); });
    box.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('[data-diag-x]')) apri(false); });
    setInterval(metti, DIAG.aggiorna * 1000); metti();
    return true;
  }
  if (!monta()) addEventListener('load', monta);
  window.NightDiagnosi = { apri, get aperto() { return aperto; }, codici: () => { const d = dati(); return d ? diagCodici(d) : []; } };
})();

if (typeof module !== 'undefined') module.exports = { DIAG, diagCodici, diagSalute, diagRischio };
