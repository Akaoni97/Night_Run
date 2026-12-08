// ============================================================================
//  Night Run · Sviluppatori (prima di menu.js)
//  Scheda "Sviluppatori" del menu (Tab): strumenti per provare il gioco senza giocarlo tutto. Soldi a piacere e tutte le modifiche
//  (pezzi dell'officina e estetica) sbloccate per l'auto in uso o per tutte quelle del garage. Non serve per giocare: cambia il salvataggio.
//  v0.255: layout a banco prova (stato in alto, quattro sezioni a schede, interruttori a levetta, botti del progetto bang).
//  window.NightDev.panel() dà il pannello (lo usa menu.js), .setMoney(n) / .addMoney(n) / .unlock(carId) / .unlockAll() fanno le cose da codice.
// ============================================================================
(function () {
  const G = () => window.nightRun && window.nightRun.game;
  const fmt = (n) => Math.round(n).toLocaleString('it-IT');
  const save = () => { try { window.nightRun.save(); } catch (e) { /* niente */ } };

  function setMoney(n) { const g = G(); if (!g || !isFinite(n)) return false; g.s.money = Math.max(0, Math.round(n)); save(); return true; }
  function addMoney(n) { const g = G(); return !!g && setMoney((g.s.money || 0) + n); }

  // tutte le modifiche di Luca Tuning per un'auto, come se le avessi comprate (km e prezzo non contano più; v0.310 controllato
  // pezzo per pezzo con game.owns/partLocked): pezzi di ogni reparto (anche NOS, raffreddamento, centralina, limitatore e,
  // con uno swap montato, i pezzi del motore nuovo), estetica, tutti i motori dello swap, la protezione motore da togliere;
  // e una volta per tutte le auto i suoni dei pezzi e i tipi e i colori delle fiamme.
  function unlock(carId) {
    const g = G(); if (!g) return 0;
    const id = carId || g.car, pre = id === 'supra' ? '' : id + '|', own = g.s.owned || (g.s.owned = {});
    const cat = id === 'supra' ? TUNING_SUPRA : (CARS[id] && CARS[id].tuning) || {};
    const cos = Object.assign({}, typeof GAME_COSMETICS !== 'undefined' ? GAME_COSMETICS : {}, (CARS[id] && CARS[id].body) || {});
    if (id !== 'supra') { delete cos.stripe; delete cos.tint; delete cos.decal; }
    let n = 0;
    const mark = (key) => { if (!own[key]) { own[key] = true; n++; } };
    for (const k of Object.keys(cat)) for (const it of (cat[k].items || [])) mark(pre + k + ':' + it.id);
    if (id === g.car && typeof TUNING !== 'undefined') for (const k of Object.keys(TUNING)) for (const it of (TUNING[k].items || [])) mark(pre + k + ':' + it.id);   // swap: i reparti «donatore:pezzo»
    for (const k of Object.keys(cos)) for (const it of (cos[k].items || [])) mark(pre + 'cos:' + k + ':' + it.id);
    // swap motore: tutti i motori (rimontarli è gratis)
    const sw = g.s.swapOwn || (g.s.swapOwn = {});
    if (id !== 'supra') for (const d of Object.keys(CARS)) if (d !== id && d !== 'supra' && CARS[d].tuning && !sw[id + '|' + d]) { sw[id + '|' + d] = 1; n++; }
    // protezione motore (carta 05 della Centralina): comprata, resta accesa finché non la spegni tu
    const st = g.carState ? g.carState(id) : null; if (st && !st.protComprata) { st.protComprata = true; n++; }
    n += unlockComuni(g);
    save();
    return n;
  }
  // suoni dei pezzi (campioni.js) e fiamme (fiamme.js): si comprano una volta e valgono per tutte le auto
  function unlockComuni(g) {
    let n = 0;
    if (typeof CMP_KIT !== 'undefined' && typeof cmpStato === 'function') { const o = cmpStato(g).own; for (const k of Object.keys(CMP_KIT)) if (CMP_KIT[k].prezzo && !o[k]) { o[k] = 1; n++; } }
    if (typeof FIAMME_KIT !== 'undefined') {
      const f = (typeof fiammeMigra === 'function' && fiammeMigra(g.s)) || g.s.fiamme || (g.s.fiamme = { own: {}, mont: {}, col: {}, mig: 1 }); f.own = f.own || {};
      for (const k of FIAMME_KIT.concat(typeof FIAMME_COLORI !== 'undefined' ? FIAMME_COLORI : [])) if (k.prezzo && !f.own[k.id]) { f.own[k.id] = true; n++; }
    }
    return n;
  }
  // «per tutte le auto»: ogni auto del gioco, anche quelle che non hai ancora (quando le compri le trovi già sbloccate)
  function unlockAll() {
    const g = G(); if (!g) return 0;
    const ids = new Set(Object.keys(CARS).filter((id) => CARS[id].tuning)); ids.add(g.car);
    let n = 0; for (const id of ids) n += unlock(id);
    return n;
  }
  // le auto del concessionario che si sbloccano coi km (VG_SHOP): tutte in salone subito (concessionario.js, game.s.vg.dlTutte)
  function autoSalone() {
    const g = G(); if (!g || !g.s.vg) return 0;
    const k = (g.s.dist || 0) / 1000, prima = typeof VG_SHOP !== 'undefined' ? VG_SHOP.filter((q) => q.car && q.km > k).length : 0;
    g.s.vg.dlTutte = true; save();
    return prima;
  }

  // ---- teletrasporto: a un km, o davanti alla prossima tappa di un tipo (come fa strumenti/prova.js), da fermi
  const TAPPE = [['bar', 'Bar'], ['fuel', 'Benzinaio'], ['grill', 'Autogrill'], ['niko', 'Officina Nico'], ['shop', 'Luca Tuning'], ['style', 'Russian Kùstòm'], ['motel', 'Motel'], ['dealer', 'Autosalone'], ['junk', 'Sfascio'], ['casino', 'Casinò'], ['meet', 'Ritrovo']];
  let tutSaltato = false;
  function vaiKm(km) {
    const g = G(); if (!g || !isFinite(km) || km < 0) return false;
    // il primo lavoro (tutorial di missioni.js) riporta sempre al Bar Sport chi lo salta: col teletrasporto lo diamo per fatto
    const v = g.s.vg; if (v && !v.firstDone) { v.firstDone = true; tutSaltato = true; if (g.s.trunk) g.s.trunk = g.s.trunk.filter((it) => !it.first); if (g.applyMass) g.applyMass(); }
    g.s.dist = km * 1000; g.s.far = Math.max(g.s.far || 0, g.s.dist); if (g.sim.ferma) g.sim.ferma(); else g.sim.v = 0; save(); return true;
  }
  function vaiTappa(id) {
    const g = G(); if (!g) return null;
    if (!g.s.vg) {                     // città (carriera o libera): solo i negozi di GAME_PLACES, dove la città li ha (le tappe del Viaggio qui non ci sono)
      if (!g.placesOn || !g.placesBetween) return null;
      const p = g.placesBetween(g.s.dist + 20, g.s.dist + 20 + 2 * GAME_PLACE_CYCLE).find((q) => q.id === id);
      if (!p) return null;
      vaiKm((p.x - 9) / 1000); return p.x / 1000;
    }
    if (typeof VG === 'undefined') return null;
    let n = Math.max(0, Math.ceil((g.s.dist + 20 - VG_STOP0) / VG_STEP));
    for (let j = 0; j < 400 && VG.stop(n).id !== id; j++) n++;
    if (VG.stop(n).id !== id) return null;
    const x = VG.stopX(n); vaiKm((x - 9) / 1000); return x / 1000;
  }
  // ---- bisogni, benzina, danni: una volta (riempi, ripara) o sempre (infiniti, indistruttibile: si rimettono al massimo ogni 0,3 s)
  function riempi() {
    const g = G(); if (!g) return false;
    const N = g.s.vg && g.s.vg.needs; if (N) { N.food = N.water = N.sleep = N.wash = N.pee = N.poo = 1; }
    g.sim.fuel = 1; save(); return true;
  }
  function ripara() {
    const g = G(); if (!g) return false;
    g.sim.damage = 0; g.sim.tireWear = 0; save(); return true;
  }
  const DEVK = 'nr_dev', dev = (() => { try { return JSON.parse(localStorage.getItem(DEVK) || '{}') || {}; } catch (e) { return {}; } })();
  const devSet = (k, v) => { dev[k] = !!v; try { localStorage.setItem(DEVK, JSON.stringify(dev)); } catch (e) { /* ignora */ } };
  setInterval(() => {
    const g = G(); if (!g || !g.sim) return;
    if (dev.bisogni) { const N = g.s.vg && g.s.vg.needs; if (N) { N.food = N.water = N.sleep = N.wash = N.pee = N.poo = 1; } g.sim.fuel = 1; }
    if (dev.indistruttibile) { g.sim.damage = 0; g.sim.tireWear = 0; }
  }, 300);
  // ---- meteo e ora: gli stessi selettori delle Impostazioni
  function scegli(id, v) { const el = document.getElementById(id); if (!el) return false; el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); return el.value === v; }
  // ---- storia: un flag di chat/storia (chatDebug e storiaDebug) e tutte le app del telefono
  function flag(f) { const g = G(); if (!g || !f || !window.chatDebug) return false; window.chatDebug.flag(f); save(); return true; }
  // «Sblocca Luca Garage»: l'app che ti porta da Luca Tuning, senza aspettare il cartellone (lucagarage.js)
  function luca() { if (!window.telefono || !window.telefono.install) return false; window.telefono.install('lug'); save(); return true; }
  function appTutte() {
    if (!window.telefono || typeof TEL_APP_OFFERS === 'undefined') return 0;
    let n = 0; for (const o of TEL_APP_OFFERS) { window.telefono.install(o.app); n++; } save(); return n;
  }

  // «Disabilita polizia»: la polizia si vede ma non può fermarti, multarti né inseguirti; autovelox e Tutor non multano (polizia.js, POL.off)
  // quantità di traffico in percento (0-100, di serie 100 = come il gioco): si ricorda nel browser; abbassandola sparisce subito
  // la parte in più delle auto fuori dallo schermo (non incidenti, auto ferme, sfidanti)
  function traffico(p) {
    const g = G(); p = Math.max(0, Math.min(100, Math.round(+p))); if (!isFinite(p)) return null;
    try { if (p >= 100) localStorage.removeItem('nr_traffico'); else localStorage.setItem('nr_traffico', String(p)); } catch (e) { /* niente localStorage */ }
    if (!g) return p;
    const k = p / 100, d = g.s.dist, prima = g.trafficK ?? 1; g.trafficK = k;
    if (k < prima && Array.isArray(g.ents)) {
      const via = (e) => e.kind === 'traffic' && !e.hazard && !e.still && !e.racing && !e.gara && !e.parked && Math.abs(e.x - d) > 25 && Math.random() > k / prima;
      g.ents = g.ents.filter((e) => !via(e));
    }
    return p;
  }
  function polizia(v) { const g = G(); if (!g || !g.polOffSet) return false; const r = g.polOffSet(v === undefined ? !POL.off : v); save(); return r; }

  // icone del banco prova (v0.255): disegni semplici a tratto, colore dalla scheda (currentColor)
  const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square">${d}</svg>`;
  const IC = {
    soldi: sv('<rect x="2" y="6" width="20" height="12"/><circle cx="12" cy="12" r="3"/><path d="M6 9v6M18 9v6"/>'),
    vai: sv('<path d="M4 20 12 4l8 16"/><path d="M12 9v3M12 15v2"/>'),
    bis: sv('<path d="M5 21V5h8v16M5 11h8M13 8h3l3 3v8a2 2 0 0 1-4 0v-4h-2"/>'),
    danni: sv('<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>'),
    pezzi: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>'),
    meteo: sv('<path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"/>'),
    pol: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    tel: sv('<rect x="6" y="2" width="12" height="20"/><path d="M10 18h4"/>'),
    bang: sv('<path d="M12 2l2.2 5.6L20 6l-3 5 5 3-6 .8L17 21l-5-4-5 4 1-6.2-6-.8 5-3-3-5 5.8 1.6z"/>'),
    wheel: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>'),
    fuoco: sv('<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-3 8-2-1-3-3-3-4-2 2-3 5-3 8 0 4 3 7 7 7z"/>'),
  };

  let box = null;
  function panel() {
    if (box) return box;
    box = document.createElement('div'); box.className = 'panel dev dk';
    box.innerHTML = `<style>
/* v0.255 · scheda Sviluppatori rifatta (Luca: «un layout più cazzuto, premium»): banco prova a schede, stato in alto, interruttori a levetta.
   Classi tutte dk-* (non h3, non .dv): gli stili delle interfacce Racing pixel e Street Racing non le toccano, così resta uguale in tutte e tre. */
.dev.dk { --dk-acc: #ffb347; --dk-ink: #1a1206; --dk-bg: #14121b; --dk-card: linear-gradient(180deg, #1f1b29, #17141f); --dk-line: #3a3348; --dk-txt: #ece6da; --dk-dim: #9a93a6; --dk-lcd: #b8ff3a; gap: 14px; }
.dev.dk * { box-sizing: border-box; }
.dk-hero { position: relative; overflow: hidden; padding: 16px 18px 14px; background: radial-gradient(120% 140% at 100% 0, rgba(255,179,71,.18), transparent 55%), linear-gradient(135deg, #221c2e, #121018 70%); box-shadow: inset 0 0 0 1px var(--dk-line), inset 0 1px 0 rgba(255,210,122,.25); }
.dk-hero::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 5px; background: repeating-linear-gradient(135deg, #ffb347 0 10px, #15121c 10px 20px); opacity: .9; }
.dk-hero::after { content: "DEV"; position: absolute; right: 30%; top: 2px; font: 900 86px/1 var(--f-display, sans-serif); font-style: italic; letter-spacing: -.02em; color: rgba(255,179,71,.07); pointer-events: none; }
.dk-top { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.dk-tit { font: 400 30px/1 var(--f-display, sans-serif); font-style: italic; letter-spacing: .05em; text-transform: uppercase; color: #fff; text-shadow: 0 2px 0 #000, 0 0 18px rgba(255,179,71,.25); }
.dk-tag { font: 700 10px/1 var(--f-data, monospace); letter-spacing: .18em; padding: 4px 7px; color: var(--dk-ink); background: var(--dk-acc); text-transform: uppercase; }
.dk-sub { margin: 6px 0 12px; font: 13px/1.4 var(--f-text, system-ui, sans-serif); color: var(--dk-dim); max-width: 60ch; }
.dk-stato { display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; }
.dk-cash { display: flex; flex-direction: column; justify-content: center; padding: 6px 12px; background: #0b0f08; box-shadow: inset 0 0 0 1px #2c3a1a, inset 0 0 18px rgba(184,255,58,.08); min-width: 170px; }
.dk-cash small { font: 700 9px/1 var(--f-data, monospace); letter-spacing: .2em; color: #6f8f3a; text-transform: uppercase; }
.dk-cash b { font: 700 24px/1.1 var(--f-data, monospace); color: var(--dk-lcd); text-shadow: 0 0 10px rgba(184,255,58,.35); letter-spacing: .03em; }
.dk-chip { display: flex; flex-direction: column; justify-content: center; padding: 6px 11px; background: rgba(0,0,0,.35); box-shadow: inset 0 0 0 1px var(--dk-line); min-width: 84px; }
.dk-chip small { font: 700 9px/1 var(--f-data, monospace); letter-spacing: .18em; color: var(--dk-dim); text-transform: uppercase; }
.dk-chip b { font: 700 15px/1.3 var(--f-data, monospace); color: #fff; }
.dk-flags { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-left: auto; }
.dk-flag { font: 700 10px/1 var(--f-data, monospace); letter-spacing: .12em; padding: 6px 8px; text-transform: uppercase; color: #ff9f6a; background: rgba(255,120,60,.12); box-shadow: inset 0 0 0 1px rgba(255,140,80,.45); }
.dk-flag.ok { color: #8fe0a0; background: rgba(120,220,140,.1); box-shadow: inset 0 0 0 1px rgba(120,220,140,.4); }
.dk-sez { display: flex; align-items: center; gap: 10px; margin: 6px 0 -4px; font: 700 11px/1 var(--f-data, monospace); letter-spacing: .22em; text-transform: uppercase; color: var(--dk-acc); }
.dk-sez i { font-style: normal; color: var(--dk-ink); background: var(--dk-acc); padding: 3px 5px; letter-spacing: .05em; }
.dk-sez::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(255,179,71,.5), transparent); }
.dk-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.dk-card { position: relative; padding: 13px 14px 14px 17px; background: var(--dk-card); box-shadow: inset 0 0 0 1px var(--dk-line), 0 6px 16px rgba(0,0,0,.25); display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dk-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--c, var(--dk-acc)); box-shadow: 0 0 12px var(--c, var(--dk-acc)); }
.dk-card.wide { grid-column: 1 / -1; }
.dk-h { display: flex; align-items: center; gap: 10px; }
.dk-ic { width: 30px; height: 30px; flex: none; display: grid; place-items: center; background: rgba(255,255,255,.05); box-shadow: inset 0 0 0 1px var(--dk-line); color: var(--c, var(--dk-acc)); }
.dk-ic svg { width: 18px; height: 18px; }
.dk-h b { font: 700 14px/1.1 var(--f-data, monospace); letter-spacing: .08em; text-transform: uppercase; color: #fff; }
.dk-h em { margin-left: auto; font: 700 9px/1 var(--f-data, monospace); font-style: normal; letter-spacing: .15em; padding: 4px 6px; color: #ffd27a; box-shadow: inset 0 0 0 1px rgba(255,210,122,.4); text-transform: uppercase; }
.dk-p { margin: 0; font: 12px/1.45 var(--f-text, system-ui, sans-serif); color: var(--dk-dim); }
.dk-p code { color: #ffd27a; }
.dk-row { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; }
.dk-sr { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 6px 10px; padding: 8px 10px; box-shadow: inset 0 0 0 1px var(--dk-line); background: #0e0c14; }
.dk-sr small { font: 700 9px/1 var(--f-data, monospace); letter-spacing: .18em; color: var(--dk-dim); text-transform: uppercase; }
.dk-sr b { justify-self: end; font: 700 14px/1 var(--f-data, monospace); color: var(--dk-lcd); }
.dk-sr input[type=range] { grid-column: 1 / -1; width: 100%; accent-color: var(--c, var(--dk-acc)); }
.dk-row input[type=number], .dk-row input[type=text] { flex: 1 1 130px; min-width: 0; padding: 9px 11px; background: #0e0c14; color: #fff; border: 0; box-shadow: inset 0 0 0 1px var(--dk-line), inset 0 2px 6px rgba(0,0,0,.5); font: 700 15px/1 var(--f-data, monospace); border-radius: 0; }
.dk-row input:focus { outline: none; box-shadow: inset 0 0 0 1px var(--dk-acc), 0 0 0 3px rgba(255,179,71,.18); }
.dk-b { padding: 9px 12px; border: 0; border-radius: 0; cursor: pointer; font: 700 12px/1 var(--f-data, monospace); letter-spacing: .06em; color: var(--dk-txt); background: linear-gradient(180deg, #2e2840, #241f33); box-shadow: inset 0 0 0 1px var(--dk-line), inset 0 -3px 0 rgba(0,0,0,.35); transition: transform .08s, box-shadow .12s, color .12s; }
.dk-b:hover { color: #fff; box-shadow: inset 0 0 0 1px var(--c, var(--dk-acc)), inset 0 -3px 0 rgba(0,0,0,.35), 0 0 12px rgba(255,179,71,.18); }
.dk-b:active { transform: translateY(1px); box-shadow: inset 0 0 0 1px var(--c, var(--dk-acc)); }
.dk-b.go { color: var(--dk-ink); background: linear-gradient(180deg, #ffc56a, #ff9f2e); box-shadow: inset 0 -3px 0 rgba(0,0,0,.25), 0 0 14px rgba(255,170,60,.25); }
.dk-b.go:hover { color: #000; }
.dk-b.no { color: #ff9b8a; }
.dk-b.on { color: var(--dk-ink); background: var(--c, var(--dk-acc)); box-shadow: inset 0 -3px 0 rgba(0,0,0,.25); }
.dk-seg { display: flex; flex-wrap: wrap; gap: 0; box-shadow: inset 0 0 0 1px var(--dk-line); background: #0e0c14; padding: 3px; }
.dk-seg .dk-b { flex: 1 1 auto; background: transparent; box-shadow: none; padding: 8px 9px; }
.dk-seg .dk-b.on { background: var(--c, var(--dk-acc)); }
.dk-seg small { flex-basis: 100%; padding: 4px 6px 3px; font: 700 9px/1 var(--f-data, monospace); letter-spacing: .18em; color: var(--dk-dim); text-transform: uppercase; }
.dk-sw { display: flex; align-items: center; gap: 12px; padding: 9px 10px; cursor: pointer; background: rgba(0,0,0,.25); box-shadow: inset 0 0 0 1px var(--dk-line); font: 700 13px/1.25 var(--f-data, monospace); color: var(--dk-txt); user-select: none; }
.dk-sw input { position: absolute !important; opacity: 0 !important; width: 1px !important; height: 1px !important; margin: 0 !important; pointer-events: none; }
.dk-sw .lv { position: relative; flex: none; width: 42px; height: 22px; background: #2a2536; box-shadow: inset 0 0 0 1px #4a4458, inset 0 2px 5px rgba(0,0,0,.5); transition: background .15s; }
.dk-sw .lv::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; background: #8a8496; transition: transform .15s, background .15s; }
.dk-sw input:checked + .lv { background: var(--c, var(--dk-acc)); box-shadow: 0 0 12px var(--c, var(--dk-acc)); }
.dk-sw input:checked + .lv::after { transform: translateX(20px); background: #fff; }
.dk-sw input:focus-visible + .lv { outline: 2px solid #fff; outline-offset: 2px; }
.dk-sw:hover { box-shadow: inset 0 0 0 1px var(--c, var(--dk-acc)); }
.dk-tel { margin: 0; padding: 9px 10px; white-space: pre-wrap; font: 11px/1.55 ui-monospace, monospace; color: #b8ffa0; background: #07090a; box-shadow: inset 0 0 0 1px #1f2a1f; min-height: 3.2em; }
.dk-res { position: sticky; bottom: 0; z-index: 2; margin: 0; padding: 9px 12px; min-height: 1.3em; font: 700 12px/1.3 var(--f-data, monospace); color: #8fe0a0; background: rgba(10,14,10,.92); box-shadow: inset 3px 0 0 #8fe0a0, 0 -6px 14px rgba(0,0,0,.35); backdrop-filter: blur(2px); }
.dk-res:empty { display: none; }
@media (max-width: 760px) { .dk-grid { grid-template-columns: 1fr; } .dk-card.wide { grid-column: auto; } .dk-flags { margin-left: 0; } .dk-tit { font-size: 23px; } }
</style>
<div class="dk-hero">
  <div class="dk-top"><div class="dk-tit">Zona test</div><span class="dk-tag">Dev</span></div>
  <p class="dk-sub">Strumenti per provare il gioco senza giocarlo tutto. Cambiano il salvataggio: non servono per giocare.</p>
  <div class="dk-stato">
    <div class="dk-cash"><small>Contanti</small><b id="devCash">€ 0</b></div>
    <div class="dk-chip"><small>Auto</small><b id="devSAuto">-</b></div>
    <div class="dk-chip"><small>Km</small><b id="devSKm">-</b></div>
    <div class="dk-flags" id="devFlags"></div>
  </div>
</div>

<div class="dk-sez"><i>01</i>Partita</div>
<div class="dk-grid">
  <div class="dk-card" style="--c:#b8ff3a">
    <div class="dk-h"><span class="dk-ic">${IC.soldi}</span><b>Soldi</b></div>
    <div class="dk-row"><input id="devMoney" type="number" min="0" step="100" inputmode="numeric" placeholder="importo"><button type="button" id="devSet" class="dk-b go">Imposta</button></div>
    <div class="dk-row" id="devAdd"><button type="button" class="dk-b" data-n="1000">+1K</button><button type="button" class="dk-b" data-n="10000">+10K</button><button type="button" class="dk-b" data-n="100000">+100K</button><button type="button" class="dk-b" data-n="1000000">+1M</button><button type="button" class="dk-b no" data-n="0">Azzera</button></div>
  </div>
  <div class="dk-card" style="--c:#5fd4ff">
    <div class="dk-h"><span class="dk-ic">${IC.vai}</span><b>Vai a</b></div>
    <div class="dk-row"><input id="devKm" type="number" min="0" step="0.5" inputmode="decimal" placeholder="km"><button type="button" id="devVai" class="dk-b go">Vai al km</button></div>
    <div class="dk-row" id="devTappe">${TAPPE.map(([id, n]) => `<button type="button" class="dk-b" data-t="${id}">${n}</button>`).join('')}</div>
  </div>
</div>

<div class="dk-sez"><i>02</i>Auto e pilota</div>
<div class="dk-grid">
  <div class="dk-card" style="--c:#ffd27a">
    <div class="dk-h"><span class="dk-ic">${IC.bis}</span><b>Bisogni e benzina</b></div>
    <button type="button" id="devRiempi" class="dk-b go">Riempi tutto</button>
    <label class="dk-sw"><input type="checkbox" id="devBis"><span class="lv"></span><span>Bisogni e benzina infiniti</span></label>
  </div>
  <div class="dk-card" style="--c:#ff7a5c">
    <div class="dk-h"><span class="dk-ic">${IC.danni}</span><b>Danni e usura</b></div>
    <button type="button" id="devRipara" class="dk-b go">Ripara tutto</button>
    <button type="button" id="devFrizGiu" class="dk-b">Consuma la frizione (20 %)</button> <button type="button" id="devFrizSu" class="dk-b">Frizione nuova</button>
    <label class="dk-sw"><input type="checkbox" id="devInd"><span class="lv"></span><span>Indistruttibile · carrozzeria e gomme sempre a posto</span></label>
  </div>
  <div class="dk-card wide" style="--c:#ffb347">
    <div class="dk-h"><span class="dk-ic">${IC.pezzi}</span><b>Modifiche</b></div>
    <p class="dk-p">Tutte le modifiche di Luca Tuning, senza pagarle e senza chilometri: pezzi di ogni reparto (motore, turbo, scarico, centralina, limitatore, raffreddamento, NOS...), estetica, motori dello swap, protezione motore, suoni dei pezzi e fiamme. Poi si montano come sempre. Le auto del concessionario arrivano tutte in salone subito.</p>
    <div class="dk-row"><button type="button" id="devUnlock" class="dk-b go">Sblocca modifiche per questa auto</button><button type="button" id="devUnlockAll" class="dk-b">Sblocca modifiche per tutte le auto</button><button type="button" id="devSalone" class="dk-b">Sblocca le auto del concessionario</button></div>
  </div>
</div>

<div class="dk-sez"><i>03</i>Mondo</div>
<div class="dk-grid">
  <div class="dk-card" style="--c:#9fb4ff">
    <div class="dk-h"><span class="dk-ic">${IC.meteo}</span><b>Meteo e ora</b></div>
    <div class="dk-seg" id="devMeteo"><small>Meteo</small>${[['auto', 'Dinamico'], ['sereno', 'Sereno'], ['pioggia', 'Pioggia'], ['nebbia', 'Nebbia'], ['neve', 'Neve'], ['vento', 'Vento']].map(([v, n]) => `<button type="button" class="dk-b" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="dk-seg" id="devOra"><small>Ora</small>${[['auto', 'Dinamica'], ['giorno', 'Giorno'], ['tramonto', 'Tramonto'], ['notte', 'Notte']].map(([v, n]) => `<button type="button" class="dk-b" data-v="${v}">${n}</button>`).join('')}</div>
  </div>
  <div class="dk-card" style="--c:#5f8bff">
    <div class="dk-h"><span class="dk-ic">${IC.pol}</span><b>Traffico e polizia</b></div>
    <div class="dk-sr"><small>Traffico</small><b id="devTrafV">100 %</b><input type="range" id="devTraf" min="0" max="100" step="1" value="100" aria-label="Quantità di traffico"></div>
    <div class="dk-row" id="devTrafP"><button type="button" class="dk-b" data-p="0">0 %</button><button type="button" class="dk-b" data-p="1">1 %</button><button type="button" class="dk-b" data-p="10">10 %</button><button type="button" class="dk-b" data-p="50">50 %</button><button type="button" class="dk-b" data-p="100">100 %</button></div>
    <p class="dk-p">100 % è il traffico normale del gioco; 0 % strada vuota. Incidenti, posti di controllo e sfidanti restano. Resta in questo browser.</p>
    <label class="dk-sw"><input type="checkbox" id="devPol"><span class="lv"></span><span>Disabilita polizia</span></label>
    <p class="dk-p">La polizia si vede ma non ferma, non multa e non insegue; autovelox e Tutor non fanno niente, il ricercato si azzera. Resta in questo browser finché non la togli.</p>
  </div>
  <div class="dk-card wide" style="--c:#d58bff">
    <div class="dk-h"><span class="dk-ic">${IC.tel}</span><b>Storia e telefono</b></div>
    <p class="dk-p">Le app si installano senza aspettare i cartelloni.</p>
    <div class="dk-row"><button type="button" id="devApp" class="dk-b">Installa tutte le app</button><button type="button" id="devLuca" class="dk-b">Sblocca Luca Garage</button><button type="button" id="devPorta" class="dk-b">Vai a L'ultima porta</button></div>
  </div>
</div>

<div class="dk-sez"><i>04</i>Laboratorio</div>
<div class="dk-grid">
  <div class="dk-card" style="--c:#ffa040">
    <div class="dk-h"><span class="dk-ic">${IC.wheel}</span><b>Impennata</b><em>In prova</em></div>
    <label class="dk-sw"><input type="checkbox" id="devImp"><span class="lv"></span><span>Progetto impennata</span></label>
    <p class="dk-p">Le trazioni posteriori hanno in officina barre di reazione e wheelie bar; il muso si alza solo se gomme, peso e motore lo permettono. Ricarica la pagina.</p>
  </div>
</div>
<p class="dk-res" id="devRes" aria-live="polite"></p>`;
    const $ = (id) => box.querySelector('#' + id), say = (t) => { $('devRes').textContent = t; };
    const upd = () => {                                                      // stato in alto: contanti, auto, km, interruttori accesi; meteo e ora scelti
      const g = G(); if (!g) return;
      $('devCash').textContent = '€ ' + fmt(g.s.money || 0);
      const car = typeof CARS !== 'undefined' && CARS[g.car]; $('devSAuto').textContent = (car && (car.short || car.name)) || g.car || '-';
      $('devSKm').textContent = ((g.s.dist || 0) / 1000).toFixed(1).replace('.', ',');
      const tk = Math.round((g.trafficK ?? 1) * 100);
      if (document.activeElement !== $('devTraf')) { $('devTraf').value = tk; $('devTrafV').textContent = trafLab(tk); }
      const on = [[dev.bisogni, 'Bisogni ∞'], [dev.indistruttibile, 'Indistruttibile'], [tk < 100, 'Traffico ' + tk + ' %'], [typeof POL !== 'undefined' && POL.off, 'Polizia off'], [typeof IMP !== 'undefined' && IMP.on, 'Impennata']].filter((x) => x[0]);
      const html = on.length ? on.map((x) => `<span class="dk-flag">${x[1]}</span>`).join('') : '<span class="dk-flag ok">Tutto di serie</span>';
      if ($('devFlags').innerHTML !== html) $('devFlags').innerHTML = html;
      for (const [box2, sel] of [['devMeteo', 'meteoSel'], ['devOra', 'clockSel']]) { const el = document.getElementById(sel), v = el ? el.value : ''; for (const b of $(box2).querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === v); }
    };
    $('devSet').addEventListener('click', () => { const v = parseFloat($('devMoney').value); if (!isFinite(v) || v < 0) { say('Scrivi un importo.'); return; } setMoney(v); upd(); say('Contanti: € ' + fmt(v)); });
    $('devMoney').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') $('devSet').click(); });   // i tasti del gioco non devono muovere l'auto mentre si scrive
    $('devAdd').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const n = +b.dataset.n; if (n) addMoney(n); else setMoney(0); upd(); say(n ? '+ € ' + fmt(n) : 'Contanti azzerati'); });
    $('devKm').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') $('devVai').click(); });
    $('devVai').addEventListener('click', () => { const k = parseFloat($('devKm').value); tutSaltato = false; say(vaiKm(k) ? `Sei al km ${k.toString().replace('.', ',')}, fermo.` + (tutSaltato ? ' Primo lavoro dato per fatto.' : '') : 'Scrivi un km.'); });
    $('devTappe').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; tutSaltato = false; const k = vaiTappa(b.dataset.t); say(k === null ? (G() && !G().s.vg ? (G().placesOn ? 'In città ci sono solo Benzinaio, Luca Tuning, Niko e Russian Kùstòm: il resto è nel Viaggio.' : 'In questo posto non ci sono negozi.') : 'Tappa non trovata.') : `Davanti a ${b.textContent}, km ${k.toFixed(1).replace('.', ',')}.` + (tutSaltato ? ' Primo lavoro dato per fatto.' : '')); });
    $('devRiempi').addEventListener('click', () => say(riempi() ? 'Fame, sete, sonno, igiene e benzina al massimo.' : 'Serve una partita in corso.'));
    $('devFrizGiu').addEventListener('click', () => say(window.NightFrizione && NightFrizione.consuma(0.2) !== null ? 'Frizione al 20 %: slitta con poca coppia.' : 'Serve una partita in corso.'));
    $('devFrizSu').addEventListener('click', () => say(window.NightFrizione && NightFrizione.nuova() ? 'Frizione nuova.' : 'Serve una partita in corso.'));
    $('devRipara').addEventListener('click', () => say(ripara() ? 'Carrozzeria e gomme come nuove.' : 'Serve una partita in corso.'));
    $('devBis').checked = !!dev.bisogni; $('devBis').addEventListener('change', (e) => { devSet('bisogni', e.target.checked); upd(); say(e.target.checked ? 'Bisogni e benzina fissi al massimo.' : 'Bisogni e benzina tornano a scendere.'); });
    $('devInd').checked = !!dev.indistruttibile; $('devInd').addEventListener('change', (e) => { devSet('indistruttibile', e.target.checked); upd(); say(e.target.checked ? 'Indistruttibile: danni e usura restano a zero.' : 'Danni e usura tornano normali.'); });
    $('devMeteo').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) say(scegli('meteoSel', b.dataset.v) ? 'Meteo: ' + b.textContent.toLowerCase() + '.' : 'Meteo non cambiato.'); upd(); });
    $('devOra').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) say(scegli('clockSel', b.dataset.v) ? 'Ora: ' + b.textContent.toLowerCase() + '.' : 'Ora non cambiata.'); upd(); });
    $('devApp').addEventListener('click', () => { const n = appTutte(); say(n ? `${n} app installate (aprile dal telefono, tasto 0).` : 'Telefono non pronto.'); });
    $('devLuca').addEventListener('click', () => say(luca() ? 'Luca Garage sbloccata: aprila dal telefono (tasto 0), ti porta da Luca Tuning.' : 'Telefono non pronto.'));
    $('devPorta').addEventListener('click', () => { const g = G(); if (g && g.vgPorta) { g.vgPorta(); say("L'ultima porta."); } else say('Non disponibile.'); });
    const trafLab = (p) => p >= 100 ? '100 % · come il gioco' : p <= 0 ? '0 % · strada vuota' : p + ' %';
    const trafSet = (p) => { const r = traffico(p); if (r === null) return; $('devTraf').value = r; $('devTrafV').textContent = trafLab(r); upd(); say(r >= 100 ? 'Traffico normale.' : r <= 0 ? 'Traffico spento: niente auto nuove sulla strada.' : `Traffico al ${r} %.`); };
    $('devTraf').addEventListener('input', (e) => { $('devTrafV').textContent = trafLab(+e.target.value); });
    $('devTraf').addEventListener('change', (e) => trafSet(e.target.value));
    $('devTrafP').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) trafSet(b.dataset.p); });
    $('devPol').checked = typeof POL !== 'undefined' && !!POL.off;
    $('devPol').addEventListener('change', (e) => { const r = polizia(e.target.checked); e.target.checked = r; upd(); say(r ? 'Polizia disabilitata: non ti ferma, non multa, non insegue.' : 'Polizia di nuovo in servizio.'); });
    $('devUnlock').addEventListener('click', () => { const g = G(), n = unlock(); say(`${n ? n + ' modifiche sbloccate' : 'Era già tutto sbloccato'} per ${g && g.car ? g.car : "quest'auto"}.`); });
    $('devUnlockAll').addEventListener('click', () => { const n = unlockAll(); say(n ? `${n} modifiche sbloccate su tutte le auto.` : 'Era già tutto sbloccato.'); });
    $('devSalone').addEventListener('click', () => { const n = autoSalone(); say(n ? `${n} auto sbloccate: all'Autosalone Notte sono tutte in vendita.` : 'Al concessionario era già tutto in vendita.'); });
    $('devImp').checked = typeof IMP !== 'undefined' && !!IMP.on;
    $('devImp').addEventListener('change', (e) => {
      try { localStorage.setItem('nr_impennata', e.target.checked ? '1' : '0'); } catch (er) { /* niente localStorage */ }
      say(e.target.checked ? 'Progetto impennata acceso: ricarico…' : 'Progetto impennata spento: ricarico…');
      save(); setTimeout(() => location.reload(), 400);
    });
    setInterval(() => { if (box.offsetParent) upd(); }, 500); upd();
    return box;
  }
  window.NightDev = { panel, setMoney, addMoney, unlock, unlockAll, autoSalone, polizia, traffico, vaiKm, vaiTappa, riempi, ripara, flag, appTutte, luca, dev };
})();
