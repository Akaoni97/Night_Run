'use strict';
// ============================================================================
//  Night Run · NOS (v0.305, chiesto da Luca; dopo salute.js, prima di tachimetro.js)
//  Da Luca Tuning, gruppo «NOS»: l'impianto (una o due bombole da 5 kg di protossido) e la valvola di spurgo.
//  Nel riquadro del NOS si sceglie l'erogazione, da DURATA a POTENZA: più cavalli = meno secondi (si vedono tutti e due),
//  e si ricaricano le bombole. In strada il NOS va col tasto SPAZIO (con il NOS montato la frizione a pedale passa a
//  MAIUSC): a gas aperto e in marcia dà i cavalli scelti, dai 1.800 giri (pieno dai 3.000), con la fiamma blu dedicata
//  dallo scarico (fxNos di effetti2d.js, a sé: le altre fiamme non le tocca); da fermo, con la valvola di spurgo, sputa
//  la nuvola di gas dal cofano come nei film. La bombola si svuota: ~2 minuti a 100 CV con 5 kg (NOS.consumo).
//  Fisica: sim.nosKW (kW in più, letti da sim.js); il calore in più lo conta già salute.js (potenza vera).
//  Stato per auto: carState().nos = { kg, cap, colpo }. Pure e provate in test/nos.test.js: nosDurata, nosColpo, nosFinestra.
// ============================================================================
const NOS = {
  bombola: 5,                               // kg di protossido in una bombola
  consumo: 0.00042,                         // kg al secondo per ogni CV del colpo (5 kg a 100 CV ≈ 2 minuti)
  colpi: [40, 60, 80, 100, 125, 150, 200, 250, 300],   // erogazione in CV, da «durata» a «potenza»
  colpo0: 3,                                // di partenza: 100 CV
  giri: [1800, 3000],                       // da che giri parte e da che giri è pieno
  gas: 0.7,                                 // gas minimo perché entri
  spurgo: { kgs: 0.05, v: 1.5 },            // spurgo da fermo: kg al secondo, sotto che velocità (m/s)
  ricarica: 14,                             // € al kg da Luca
  pezzi: {
    nos: { label: 'Impianto NOS', items: [
      { id: 'no', price: 0, km: 0, brand: '—', name: 'Niente NOS', kg: 0, note: 'Niente protossido d\'azoto.' },
      { id: 'b1', price: 2400, km: 30, brand: 'NOS', name: 'Kit NOS bagnato, una bombola da 5 kg', kg: 5, note: 'Bombola nel bagagliaio, solenoidi e ugello che spruzza protossido e benzina insieme. Col tasto SPAZIO, a gas aperto e in marcia, dà i cavalli che scegli qui sotto: più cavalli, meno secondi.' },
      { id: 'b2', price: 3600, km: 45, brand: 'NOS', name: 'Kit NOS bagnato, due bombole da 5 kg', kg: 10, note: 'Due bombole collegate: il doppio dei secondi a parità di cavalli, oppure colpi grossi che durano ancora un bel po\'. Pesa 10 kg in più.' },
    ] },
    nosspurgo: { label: 'Spurgo NOS', items: [
      { id: 'no', price: 0, km: 0, brand: '—', name: 'Niente spurgo', note: 'Da fermo il tasto del NOS non fa niente.' },
      { id: 'spurgo', price: 450, km: 30, brand: 'NOS', name: 'Valvola di spurgo con LED blu', note: 'Da fermo, col tasto SPAZIO, sputa una nuvola di gas dal cofano: si scarica l\'aria dai tubi e la bombola è pronta. Consuma un filo di NOS ogni volta.' },
    ] },
  },
};

// secondi che dura il NOS con kg di protossido a un colpo di cv CV
function nosDurata(cv, kg) { return cv > 0 && kg > 0 ? kg / (cv * NOS.consumo) : 0; }
// indice del colpo dentro NOS.colpi (anche da valori vecchi o mancanti)
function nosColpo(i) { const n = Math.round(Number.isFinite(+i) ? +i : NOS.colpo0); return Math.max(0, Math.min(NOS.colpi.length - 1, n)); }
// 0-1: quanto entra il NOS a questi giri
function nosFinestra(rpm) { const [a, b] = NOS.giri; return Math.max(0, Math.min(1, (rpm - a) / (b - a))); }
// m:ss
function nosTempo(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

// i due reparti a tutte le auto (come salute.js e impennata.js); la fisica li legge come tune.nosKg e tune.nosSpurgo
(function nosPezzi() {
  if (typeof CARS === 'undefined') return;
  for (const id of Object.keys(CARS)) {
    const c = CARS[id];
    if (!c || !c.tuning || typeof c.params !== 'function' || c.tuning.nos) continue;
    const $ = (p) => Math.round(p * (c.priceK || 1) / 10) * 10;
    for (const k of ['nos', 'nosspurgo']) c.tuning[k] = { label: NOS.pezzi[k].label, items: NOS.pezzi[k].items.map((x) => ({ id: x.id, price: $(x.price), km: x.km, brand: x.brand, name: x.name, note: x.note, sim: { nosKg: x.kg || 0, nosSpurgo: x.id === 'spurgo' }, dsp: {} })) };
    const p0 = c.params;
    c.params = (sel, adj) => {
      const r = p0(sel, adj), s = sel || {};
      const b = NOS.pezzi.nos.items.find((x) => x.id === s.nos) || NOS.pezzi.nos.items[0];
      r.sim.nosKg = b.kg || 0; r.sim.nosSpurgo = s.nosspurgo === 'spurgo';
      return r;
    };
  }
})();

(function nosGioco() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  let premuto = false, fiamma = 0, spurgo = 0, attivo = false, last = 0, vuotaDetta = false, spiegato = false, el = null, fill = null, lab = null;
  const R = () => window.nightRun;
  const stato = () => {
    const g = R() && R().game, sim = R() && R().sim; if (!g || !g.carState || !sim) return null;
    const cs = g.carState(), cap = (sim.tune && sim.tune.nosKg) || 0;
    const n = cs.nos || (cs.nos = { kg: 0, cap: 0, colpo: NOS.colpo0 });
    if (cap > (n.cap || 0)) n.kg = cap;                         // bombola nuova: arriva piena
    n.cap = cap; n.kg = Math.max(0, Math.min(cap, n.kg || 0)); n.colpo = nosColpo(n.colpo);
    return n;
  };
  const say = (t) => { const g = R() && R().game; if (g && g.say) g.say(t, 'info'); };

  // l'indicatore a sinistra, accanto al mini acceleratore: bombola blu che si svuota
  const css = document.createElement('style');
  css.textContent = `
  .nr-nos{position:absolute;left:52px;bottom:26%;width:26px;height:180px;z-index:3;opacity:.55;pointer-events:none;transition:opacity .2s}
  .nr-nos.on{opacity:1}.nr-nos .tr{position:absolute;left:9px;top:0;width:8px;height:150px;border-radius:5px;background:rgba(10,12,22,.65);box-shadow:inset 0 0 0 1px rgba(80,170,255,.4)}
  .nr-nos .fi{position:absolute;left:0;bottom:0;width:100%;border-radius:5px;background:linear-gradient(0deg,#1d4dff,#2ec8ff);transition:box-shadow .15s}
  .nr-nos.on .fi{box-shadow:0 0 10px #3fb4ff,0 0 3px #fff}
  .nr-nos b{position:absolute;left:-10px;right:-10px;top:156px;text-align:center;font:700 10px "Barlow Semi Condensed","Share Tech Mono",sans-serif;color:#9fdcff;text-shadow:0 1px 2px #000;letter-spacing:.04em}
  html.tdash .nr-nos,body.buio .nr-nos{display:none!important}`;
  document.head.appendChild(css);
  function indicatore() {
    if (el) return;
    const radio = document.getElementById('radioBtn'), hud = radio && radio.parentElement; if (!hud) return;
    el = document.createElement('div'); el.className = 'nr-nos'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="tr"><div class="fi"></div></div><b></b>'; hud.appendChild(el);
    fill = el.querySelector('.fi'); lab = el.querySelector('b');
  }

  function passo() {
    requestAnimationFrame(passo);
    const r = R(), sim = r && r.sim, g = r && r.game; if (!sim || !g) return;
    const now = performance.now(), dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    const n = stato(), montato = !!(n && n.cap > 0);
    let kw = 0, sp = 0; attivo = false;
    if (montato && premuto && sim.running && !g.inside && n.kg > 0) {
      const v = Math.abs(sim.v || 0);
      if (v < NOS.spurgo.v && sim.tune.nosSpurgo && (sim.thr || 0) < 0.5) { sp = 1; n.kg = Math.max(0, n.kg - NOS.spurgo.kgs * dt); }
      else if (sim.gear >= 1 && (sim.thr || 0) >= NOS.gas && !sim.shiftSeq) {
        const f = nosFinestra(sim.rpm || 0), cv = NOS.colpi[n.colpo];
        if (f > 0) { kw = cv * 0.7355 * f; attivo = true; n.kg = Math.max(0, n.kg - cv * NOS.consumo * f * dt); }
      }
      if (n.kg <= 0 && !vuotaDetta) { vuotaDetta = true; say('Bombola del NOS vuota: la ricarichi da Luca Tuning'); }
    }
    if (n && n.kg > 0.05) vuotaDetta = false;
    sim.nosKW = kw;
    fiamma += ((attivo ? Math.max(0.35, kw / (NOS.colpi[n.colpo] * 0.7355)) : 0) - fiamma) * Math.min(1, dt * (attivo ? 18 : 9));
    spurgo += (sp - spurgo) * Math.min(1, dt * (sp ? 25 : 6));
    if (montato && !spiegato) { spiegato = true; say('NOS montato: tieni SPAZIO a gas aperto per i cavalli in più (la frizione a pedale ora è su MAIUSC)'); }
    // indicatore
    indicatore();
    if (el) {
      const hp = document.getElementById('hudP'), hg = document.getElementById('hudG');
      const show = montato && !g.inside && ((hp && !hp.hidden) || (hg && !hg.hidden) || (window.NightTachimetro && NightTachimetro.attivo));
      if ((el.style.display !== 'none') !== !!show) el.style.display = show ? '' : 'none';
      if (show) {
        fill.style.height = Math.round(100 * n.kg / n.cap) + '%'; el.classList.toggle('on', attivo || sp > 0);
        const t = 'NOS ' + n.kg.toFixed(1).replace('.', ',') + ' kg'; if (lab.textContent !== t) lab.textContent = t;
      }
    }
  }

  // suono: soffio del protossido (in marcia) e lo sbuffo forte dello spurgo, dal giro principale di index.html
  let A = null;
  function suono(audio, vol, muto) {
    const c = audio && audio.ctx; if (!c || c.state !== 'running' || !audio.comp) return;
    if (!A) {
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const hs = c.createBiquadFilter(); hs.type = 'bandpass'; hs.frequency.value = 3200; hs.Q.value = 0.9;
      const gs = c.createGain(); gs.gain.value = 0;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const gp = c.createGain(); gp.gain.value = 0;
      src.connect(hs); hs.connect(gs); gs.connect(audio.comp); src.connect(hp); hp.connect(gp); gp.connect(audio.comp); src.start();
      A = { gs, gp };
    }
    const t = c.currentTime;
    A.gs.gain.setTargetAtTime(muto ? 0 : 0.05 * vol * fiamma, t, 0.04);
    A.gp.gain.setTargetAtTime(muto ? 0 : 0.22 * vol * spurgo, t, spurgo > 0.5 ? 0.02 : 0.12);
  }

  // il riquadro nel gruppo NOS di Luca Tuning (officina.js): bombole, erogazione da durata a potenza, ricarica
  const E = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function html(ctx) {
    const n = stato(); if (!n || !(n.cap > 0)) return '<p class="of-hint">Monta un impianto NOS (qui sopra) e qui scegli quanti cavalli dà e quanto dura.</p>';
    const manca = n.cap - n.kg, prezzo = Math.ceil(manca * NOS.ricarica), cv = NOS.colpi[n.colpo];
    let h = '<div style="margin:8px 2px;padding:10px;border:1px solid rgba(80,170,255,.45);border-radius:10px;background:rgba(20,60,140,.12)">';
    h += `<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px"><b style="color:#9fdcff;letter-spacing:.05em">EROGAZIONE NOS</b><small style="color:#9fdcff">${E(n.kg.toFixed(1).replace('.', ','))} / ${n.cap} kg · ${nosTempo(nosDurata(cv, n.kg))} a ${cv} CV</small></div>`;
    h += '<div style="display:flex;justify-content:space-between;font-size:11px;color:#8fb4d8;margin-bottom:4px"><span>← DURATA</span><span>POTENZA →</span></div><div style="display:grid;grid-template-columns:repeat(' + NOS.colpi.length + ',1fr);gap:4px">';
    NOS.colpi.forEach((c, i) => {
      const on = i === n.colpo, s = nosDurata(c, n.cap);
      h += `<button type="button" data-nos-colpo="${i}" style="padding:6px 2px;border-radius:7px;border:1px solid ${on ? '#3fb4ff' : 'rgba(255,255,255,.12)'};background:${on ? 'rgba(40,140,255,.3)' : 'rgba(0,0,0,.25)'};color:#fff;font:700 12px inherit;line-height:1.2"><span style="display:block">+${c}</span><small style="font-weight:400;color:#9fc4e8">CV</small><small style="display:block;font-weight:400;color:${on ? '#dff4ff' : '#8aa4c0'}">${nosTempo(s)}</small></button>`;
    });
    h += '</div><p style="margin:8px 0 0;font-size:12px;color:#b8cde6;line-height:1.35">I secondi sono con le bombole piene. Tieni SPAZIO a gas aperto, in marcia, dai 1.800 giri. Colpi grossi scaldano di più il motore (acqua e turbina).</p>';
    h += `<div style="margin-top:8px;display:flex;gap:8px;align-items:center"><button type="button" data-nos-ricarica ${manca < 0.05 ? 'disabled' : ''} style="padding:7px 12px;border-radius:8px;border:1px solid #3fb4ff;background:rgba(40,140,255,.25);color:#fff;font-weight:700">${manca < 0.05 ? 'Bombole piene' : `Ricarica ${E(manca.toFixed(1).replace('.', ','))} kg · € ${prezzo}`}</button><small style="color:#8fb4d8">€ ${NOS.ricarica} al kg</small></div></div>`;
    return h;
  }
  function click(el2, ctx) {
    const n = stato(), g = ctx.game; if (!n) return false;
    if (el2.dataset.nosColpo !== undefined) { n.colpo = nosColpo(el2.dataset.nosColpo); ctx.save && ctx.save(); return true; }
    if (el2.dataset.nosRicarica !== undefined) {
      const manca = n.cap - n.kg, p = Math.ceil(manca * NOS.ricarica); if (manca < 0.05) return false;
      if (g.mode === 'career' && p > g.s.money) { ctx.flash && ctx.flash(`Servono € ${p}`, 2); return false; }
      if (g.mode === 'career') g.s.money -= p;
      n.kg = n.cap; ctx.save && ctx.save(); ctx.flash && ctx.flash('Bombole del NOS piene' + (g.mode === 'career' ? `: − € ${p}` : ''), 2); return true;
    }
    return false;
  }

  window.NightNos = {
    NOS,
    get montato() { const n = stato(); return !!(n && n.cap > 0); },
    stato,   // per l'app OBD (obd.js, v0.313)
    tasto(on) { premuto = !!on; },
    get fiamma() { return fiamma; },
    get spurgo() { return spurgo; },
    get attivo() { return attivo; },
    suono, html, click,
    stato,
  };
  requestAnimationFrame(passo);
})();

if (typeof module !== 'undefined') module.exports = { NOS, nosDurata, nosColpo, nosFinestra, nosTempo };
