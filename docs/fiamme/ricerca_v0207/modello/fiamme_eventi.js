/*
 * Night Run · modello di riferimento per gli EVENTI di after-fire (NON è un patch sul gioco).
 * Può essere eseguito in Node e nel browser (classic script).
 * Non scrive su salvataggi o variabili globali del gioco tranne NightFlameEvents.
 * Le soglie sono PARAMETRI DI GAMEPLAY, NON mappe per una ECU reale.
 * Consegna a Claude: adattare a sim.js + audio/EngineDSP + street2d.js usando
 * un unico id evento per grafica e suono. Evitare due sistemi di scoppi concorrenti.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NightFlameEvents = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const clip = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(+x) ? +x : lo));
  const clampIndex = (x) => Math.max(0, Math.floor(Number.isFinite(+x) ? +x : 0));
  const CAT = { stock: 0.06, sport: 0.45, none: 1, open: 1 };
  function create(seed = 1) {
    return { now: 0, sequence: 0, seed: (seed >>> 0) || 1, prevThr: 0,
      armed: false, armedAt: -Infinity, lastLoad: 0, heat: 0,
      pending: [], lastLimiter: false, lastShiftId: null, suppressed: {} };
  }
  function rnd(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }
  function push(s, when, event) {
    s.pending.push({ id: ++s.sequence, at: when, ...event });
  }
  function styleFor(kit, isAnti, rpmFrac) {
    if (kit === 'lancia') return 'drago';
    if (isAnti) return 'rally';
    if (kit === 'crackle' || kit === 'borbottio') return 'tuner';
    return rpmFrac >= 0.72 ? 'race' : 'burble';
  }
  function tick(s, dt, v) {
    const h = clip(dt, 0, 0.25), now = s.now += h;
    const thr = clip(v.throttle ?? 0), rpm = Math.max(0, v.rpm || 0), lim = Math.max(2000, v.limiter || 7000),
      frac = rpm / lim, running = !!v.running, diesel = !!v.diesel, turbo = !!v.turbo,
      kit = v.kit || 'serie', map = v.map || 'stock', ant = map === 'antilag' && turbo,
      catscale = CAT[v.catalyst || 'stock'] ?? CAT.stock,
      valve = v.valveClosed ? 0 : 1, isShow = kit === 'lancia',
      heatInput = v.exhaustHeat;
    const heatTarget = clip(0.12 + frac * 0.34 + thr * 0.49 + clip(v.boost) * 0.18);
    const tau = heatTarget > s.heat ? 3.5 : 11;
    s.heat = heatInput === undefined ? clip(s.heat + (heatTarget - s.heat) * (1 - Math.exp(-h / tau))) : clip(heatInput);
    if (!running || !valve || (diesel && !isShow)) {
      s.prevThr = thr; s.armed = false; s.pending.length = 0;
      s.lastLimiter = !!v.limiterActive; s.lastShiftId = v.shiftId ?? null;
      return { now, events: [], heat: s.heat, reason: !running ? 'motore_spento' : !valve ? 'valvola_chiusa' : 'diesel' };
    }
    // Il colpo di gas (prima del rilascio) memorizza il carico; il trigger nasce
    // al passaggio sotto 15% e non dal DFCO, che può attivarsi dopo o prima.
    if (thr >= 0.45) { s.armed = true; s.armedAt = now; s.lastLoad = Math.max(s.lastLoad, clip(v.load ?? thr)); }
    const lifted = s.armed && s.prevThr >= 0.15 && thr < 0.15 && now - s.armedAt < 0.9;
    if (lifted) {
      s.armed = false;
      const allowed = v.when?.lift !== false;
      const thermal = clip((s.heat - 0.36) / 0.5);
      const load = clip(s.lastLoad);
      const rpmK = clip((rpm - 2100) / 3200);
      const modeK = isShow ? 1 : ant ? 1 : map === 'pops' ? 0.78 : map === 'sport' ? 0.42 : 0;
      // Nessuna fiamma senza strategia che mantenga una frazione di combustibile;
      // la «serie» può fare un lieve rumore residuo a valle ma NON una fiamma lunga.
      const strength = clip(modeK * (0.38 + rpmK * 0.35 + load * 0.27) * (0.35 + thermal * 0.65) * (isShow ? 1 : catscale));
      if (allowed && rpm >= 2200 && (isShow || !diesel) && strength >= 0.10) {
        const n = isShow ? 3 : ant ? 4 : map === 'pops' ? 3 : 1;
        for (let i = 0; i < n; i++) {
          const at = now + 0.05 + i * (isShow ? 0.2 : ant ? 0.14 : map === 'pops' ? 0.19 : 0.12);
          const fade = 1 - i / (n + 0.6);
          const w = clip(strength * fade * (0.8 + rnd(s) * 0.3));
          if (w < 0.08) continue;
          push(s, at, {
            kind: 'lift', style: styleFor(kit, ant, frac), strength: w,
            visible: w >= 0.21, sound: true, rpmAtLift: rpm, reason: ant ? 'anti_lag' : isShow ? 'show_kit' : 'overrun_fuel',
          });
        }
      }
      s.lastLoad = 0;
    }
    // Limitatore: il taglio carburante NON manda miscela nel tubo;
    // il taglio accensione è diverso. Un evento per ogni fronte, non per ogni frame.
    const limiter = !!v.limiterActive;
    if (limiter && !s.lastLimiter && v.when?.limiter !== false &&
      (v.limiterMethod === 'ignition' || v.limiterMethod === 'stutter' || isShow) && rpm > 2500) {
      const strength = clip((isShow ? 0.8 : 0.78 * catscale) * (0.35 + 0.65 * s.heat));
      if (strength > 0.08) push(s, now + 0.03, {
        kind: 'limiter', style: isShow ? 'drago' : 'drag', strength,
        visible: strength >= 0.2, sound: true, reason: 'ignition_cut',
      });
    }
    s.lastLimiter = limiter;
    // Cambiata: NON inventare una fiammata per un cambio normale che taglia il carburante.
    const shiftId = v.shiftId ?? null;
    if (shiftId !== null && shiftId !== s.lastShiftId && v.when?.shift !== false &&
      (v.shiftMethod === 'ignition' || v.flatShift === true) && (isShow || !diesel)) {
      const strength = clip((isShow ? 0.8 : 0.69 * catscale) * (0.4 + 0.6 * s.heat));
      if (strength > 0.09) push(s, now + 0.045, {
        kind: v.shiftDown ? 'shiftDown' : 'shift', style: v.shiftDown ? 'super' : 'jdm',
        strength, visible: strength >= 0.22, sound: true, reason: 'shift_ignition_cut',
      });
    }
    s.lastShiftId = shiftId;
    s.prevThr = thr;
    const events = [], rest = [];
    for (const event of s.pending) {
      if (event.at <= now + 1e-8) events.push({ ...event, lateness: Math.max(0, now - event.at) });
      else rest.push(event);
    }
    s.pending = rest;
    return { now, events, heat: s.heat, pending: rest.length };
  }
  return { create, tick, CAT };
});
