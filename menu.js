// ============================================================================
//  Schermata di gioco compatta: la strada riempie la finestra, in alto una barra sottile (soldi, reputazione,
//  ricercato, MENU); tutto il resto (officina, bagagliaio, comandi di guida, vista, quadro, extra,
//  partita) va in un menu a schede che si apre col pulsante MENU o col tasto Tab e si chiude con Esc o Tab.
//  I pannelli non vengono riscritti: si spostano nelle schede, quindi il resto del gioco li trova come prima.
//  Sui telefoni compaiono anche i comandi al tocco sulla strada: pedali, palette del cambio, AVVIA.
// ============================================================================
// Catalogo attivo (anche dopo uno swap): solo pezzi davvero montati, mai quelli in anteprima o soltanto comprati.
function nrStatoMontati(catalogo, selezione, gruppi) {
  const parti = new Map();
  for (const [id, cat] of Object.entries(catalogo || {})) {
    const i = cat.items?.findIndex(it => it.id === selezione?.[id]) ?? -1;
    if (i > 0) parti.set(id, { cat: cat.label || id, name: cat.items[i].name, brand: cat.items[i].brand });
  }
  const lista = [];
  for (const g of gruppi || []) {
    const righe = g.cats.flatMap(id => { const r = parti.get(id); parti.delete(id); return r ? [r] : []; });
    if (righe.length) lista.push({ id: g.id, name: g.nome, righe });
  }
  if (parti.size) lista.push({ id: 'altro', name: 'Altro', righe: [...parti.values()] });
  return lista;
}

(() => {
  const $ = (id) => document.getElementById(id);
  const q = (sel) => document.querySelector(sel);
  const wrap = q('.wrap'), road = q('section.road'), stage = $('roadStage');
  if (!wrap || !road || !stage) return;
  document.documentElement.classList.add('game');

  // icone delle schede (disegnate a tratto, prendono il colore della scheda)
  const ICO = {
    partita: '<path d="M4 21V4m0 1c3-2 5-2 8 0s5 2 8 0v10c-3 2-5 2-8 0s-5-2-8 0"/><path d="M9 4v9m6-7v9M4 10c3-2 5-2 8 0s5 2 8 0"/>',
    garage: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    bagagliaio: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12c5 2 13 2 18 0m-9 0v3"/>',
    guida: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="m3.3 9 6.4 2m4.6 0 6.4-2M12 14.5V21"/>',
    quadro: '<path d="M4 19a9 9 0 1 1 16 0ZM6.5 13h1m4.5-5v1m4.2 3.8 1.3-.8M12 16l3-4"/><circle cx="12" cy="16" r=".7"/>',
    svil: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16"/>',
    aiuto: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 3 3v2m0 3h.01"/>',
    aggiornamenti: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/>',
    imp: '<path d="M4 6h6m4 0h6M4 12h11m4 0h1M4 18h2m4 0h10"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  };
  const PIXEL_TABS = { partita: 'flag', garage: 'wrench', bagagliaio: 'box', guida: 'wheel', quadro: 'gauge', imp: 'settings', aiuto: 'info', aggiornamenti: 'download', svil: 'code' };
  // pezzi della pagina che si spostano: un riquadro col titolo, e il blocco (.field) che contiene un controllo
  const panel = (title, els, cls = '') => { const box = document.createElement('div'); box.className = 'panel ' + cls; const h = document.createElement('h2'); h.textContent = title; box.appendChild(h); for (const el of els) if (el) box.appendChild(el); return box; };
  const fieldOf = (id) => { const el = $(id); return el ? el.closest('.field') || el : null; };
  const labelOf = (id) => { const el = $(id); return el ? el.closest('label') || el : null; };
  // Impostazioni: tutte le regolazioni in un posto solo, divise in sottoschede (Grafica, Audio, Comandi, Guida).
  // I controlli sono quelli di sempre (stessi id): si spostano qui da Vista, Guida ed Extra.
  function impostazioni() {
    const wrapI = document.createElement('div'); wrapI.className = 'gm-imp';
    const bar = document.createElement('div'); bar.className = 'gm-subs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Impostazioni');
    wrapI.appendChild(bar);
    const keys = q('section.extras .keys'), keysPanel = keys && keys.closest('.panel');
    const tasti = document.createElement('button'); tasti.type = 'button'; tasti.className = 'kbtn'; tasti.innerHTML = 'Cambia i tasti<small>scegli tu cosa fa ogni tasto</small>';
    tasti.addEventListener('click', () => { if (window.nightTasti) { close(); window.nightTasti.open(); } });
    const tastiP = document.createElement('p'); tastiP.className = 'hint'; tastiP.textContent = 'I tasti cambiati restano salvati in questo browser. Qui sotto i comandi di serie.';
    const joy = document.createElement('button'); joy.type = 'button'; joy.className = 'kbtn'; joy.innerHTML = 'Joystick, volante e pedali<small>assegna i comandi, anche su dispositivi diversi</small>';
    joy.addEventListener('click', () => { if (window.nightPad) { close(); window.nightPad.open(); } });
    const joyP = document.createElement('p'); joyP.className = 'hint'; joyP.textContent = 'Un pad Xbox funziona da solo. Volante, pedali, cambio a H e joystick strani si assegnano qui.';
    const SUBS = [
      // v0.261: riquadri divisi per argomento (le scelte di leggibilita.js si mettono da sole dopo «Interfaccia», nel secondo)
      ['grafica', 'Grafica', [panel('Qualità, ora e meteo', [labelOf('linguaSel'), labelOf('q3d'), labelOf('clockSel'), labelOf('meteoSel'), labelOf('fpsSel'), labelOf('pausaSel')], 'gm-row'), panel('Strumenti a schermo', [labelOf('hudModeSel')], 'gm-row'), panel('Scritte sulla strada', [labelOf('animeSel'), labelOf('reaSel'), labelOf('pensSel')], 'gm-row'), window.NightPrest ? panel('Prestazioni', [NightPrest.panel()]) : null, q('section.uiprefs')]],
      ['audio', 'Audio', [panel('Volumi e ascolto', [fieldOf('vol'), fieldOf('radioVol'), q('.seg[data-k="view"]') && q('.seg[data-k="view"]').closest('.field')]), q('section.extras .samples')]],
      ['comandi', 'Tasti', [panel('Tasti', [tasti, tastiP]),
        panel('Scorciatoie', ['mapBtn', 'fsBtn2', 'photoBtn', 'replayBtn'].map($), 'gm-row'), panel('Joystick e volante', [joy, joyP]), keysPanel]],
      ['guida', 'Guida', [panel('Aiuti alla guida', [q('section.deck .setup .toggles'), labelOf('suggSel')])]],
      window.NightLingua && NightLingua.panel ? ['lingua', 'Lingua', [panel('Lingua del gioco', [NightLingua.panel()])]] : null,
    ];
    const pagesI = {};
    for (const [id, name, els] of SUBS.filter(Boolean)) {
      const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.textContent = name; b.dataset.sub = id; bar.appendChild(b);
      const pg = document.createElement('div'); pg.className = 'gm-subpage'; pg.dataset.sub = id; pg.hidden = true; for (const el of els) if (el) pg.appendChild(el); wrapI.appendChild(pg);
      pagesI[id] = { b, pg }; b.addEventListener('click', () => sub(id));
    }
    let cur = 'grafica';
    function sub(id) { cur = id; for (const k in pagesI) { pagesI[k].pg.hidden = k !== id; pagesI[k].b.setAttribute('aria-selected', String(k === id)); } body.scrollTop = 0; window.dispatchEvent(new Event('resize')); }
    sub(cur); wrapI.sub = sub;
    return wrapI;
  }
  // le schede: nome, titolo, sottotitolo, colore, pezzi della pagina da spostarci
  const TABS = [
    ['partita', 'Partita', 'Il viaggio, l\'auto, le modalità', '#ffb347', () => {
      const sum = document.createElement('div'); sum.className = 'gm-summary'; sum.id = 'gmSummary';
      const box = document.createElement('div'); box.className = 'panel top-moved';
      const h = document.createElement('h2'); h.textContent = 'Modalità e auto'; box.appendChild(h);
      const azioni = document.createElement('div'); azioni.className = 'gm-azioni';
      const auto = q('.carsel');
      if (auto) auto.querySelector('b').textContent = 'Cambia auto';
      for (const el of [$('modeSw'), auto]) if (el) azioni.appendChild(el);
      box.appendChild(azioni);
      const note = document.createElement('div'); note.className = 'gm-note';
      for (const el of [$('btnNew'), $('audioState')]) if (el) note.appendChild(el);
      const tag = $('carTag'); if (tag) { const p = document.createElement('p'); p.className = 'hint'; p.appendChild(tag); note.appendChild(p); }
      box.appendChild(note);
      const saves = window.NightSalvataggi && NightSalvataggi.panel();
      if (saves) saves.classList.add('gm-saves');
      const stats = document.createElement('details'); stats.className = 'gm-statistiche';
      stats.innerHTML = '<summary>Statistiche</summary><div class="gs-nums"></div>';
      const stato = document.createElement('button'); stato.type = 'button'; stato.className = 'kbtn gm-stato-link';
      stato.textContent = 'Stato dell’auto'; stato.addEventListener('click', () => show('garage'));
      azioni.appendChild(stato);
      return [sum, box, saves, stats];
    }],
    // v0.256 (Nico): qui si guarda soltanto come sta l'auto; i lavori si fanno nei locali (pulsanti nascosti nel menu, vedi lo stile sotto)
    ['garage', 'Stato dell\'auto', 'Condizioni, manutenzione, rapporti, chilometri', '#ff7a3a', () => { const p = document.createElement('p'); p.className = 'hint'; p.textContent = 'Qui vedi come sta l\'auto. Tagliando, candele, freni, carrozzeria, gomme e lavaggio si fanno da Nico (Officina Nico, O sulla mappa); pezzi, swap del motore e centralina (limitatore e launch) da Luca Tuning (L).'; const scheda = document.createElement('section'); scheda.id = 'gmAutoMontati'; return [p, scheda, q('section.tuning')]; }],
    ['bagagliaio', 'Bagagliaio', 'Quello che porti con te', '#2ee6ff', () => [$('trunkPanel')]],
    ['imp', 'Impostazioni', 'Grafica, audio, comandi, aiuti alla guida', '#7fd3ff', () => [impostazioni()]],
    ['aiuto', 'Come si gioca', 'Regole, tappe e primi passi', '#ffd082', () => [$('comeSiGioca')]],
    ['aggiornamenti', 'Aggiornamenti', 'Versione e aggiornamenti del gioco', '#8fe8a6', () => [window.NightAggiorna && NightAggiorna.panel()]],
    ['svil', 'Sviluppatori', 'Soldi e modifiche sbloccate', '#ff6a8a', () => [window.NightDev && NightDev.panel()]],
  ];
  // v0.256: le schede Guida e Quadro e dati non ci sono più. Avviamento e comandi dell'auto sono sulla strada (tasti e pulsanti),
  // il cambio e gli aiuti in Impostazioni → Guida, limitatore e launch da Luca Tuning (scheda Centralina di officina.js, che
  // prende `section.deck .panel.setup` finché sei dentro). Quadro grande e telemetria restano nella pagina, nascosti, per chi li aggiorna.
  { const via = document.createElement('div'); via.id = 'gmFuori'; via.hidden = true; document.body.appendChild(via);
    for (const el of [q('section.deck'), $('cluster'), q('section.tele')]) if (el) via.appendChild(el);
    // la spunta del launch control sta con limitatore e launch (Centralina da Luca), non tra gli aiuti alla guida
    const lc = labelOf('tLaunch'), st = q('section.deck .panel.setup'); if (lc && st) st.insertBefore(lc, st.querySelector('.field')); }
  // stile delle sottoschede delle Impostazioni
  { const css = document.createElement('style'); css.textContent = '.gm-subs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px;position:sticky;top:0;z-index:2;padding:6px 0;background:inherit}'
    + '.gm-subs button{padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:var(--fg,#eee);font:600 13px/1 var(--f-data,monospace);letter-spacing:.08em;text-transform:uppercase;cursor:pointer}'
    + '.gm-subs button[aria-selected=true]{background:var(--acc,#7fd3ff);color:#0b0a08;border-color:transparent}.gm-subpage{display:grid;gap:14px}.gm-subpage[hidden]{display:none}'
    + '.gm-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.gm-row>h2{flex-basis:100%}.gm-imp .panel .toggles{display:grid;gap:8px}'
    + '.gamemenu .services .kbtn{display:none!important}';   // Stato dell'auto: niente «Fai», «Lava», Carrozziere, Gomme nuove (si fanno da Nico)
    document.head.appendChild(css); }
  // il riquadro rimasto (limitatore, launch, strumenti del tuning) va da Luca, scheda Centralina: un titolo che dice cosa c'è
  { const h = q('section.deck .setup h2'); if (h && h.firstChild && h.firstChild.nodeType === 3) h.firstChild.textContent = 'Limitatore e launch '; }

  // quello che resta vuoto dopo gli spostamenti (la barra sotto la strada, il riquadro degli extra) si nasconde
  const hideEmpty = () => { for (const el of [q('.roadbar'), q('section.extras')]) if (el && !el.querySelector('button, input, select, li, .keys')) el.hidden = true; };
  // messaggi (flash) sopra la strada invece che dentro il quadro grande
  const msg = $('msg'); if (msg) stage.appendChild(msg);

  // il menu di pausa: barra laterale con le schede, testata, contenuto
  const menu = document.createElement('div'); menu.className = 'gamemenu'; menu.id = 'gameMenu'; menu.hidden = true;
  menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-labelledby', 'gmTitle');
  menu.innerHTML = '<div class="gm-shell"><aside class="gm-rail"><div class="gm-logo">Night <em>Run</em><small>in pausa</small></div><nav class="gm-tabs" role="tablist" aria-label="Sezioni"></nav>'
    + '<button type="button" class="gm-back" id="gmClose"><b>Riprendi</b><kbd>Tab</kbd><kbd>Esc</kbd></button></aside>'
    + '<main class="gm-main"><header class="gm-head"><h2 id="gmTitle">Partita</h2><p id="gmSub"></p><i class="gm-mark" aria-hidden="true"></i></header><div class="gm-body"></div></main></div>';
  document.body.appendChild(menu);
  const nav = menu.querySelector('.gm-tabs'), body = menu.querySelector('.gm-body'), pages = {};
  for (const [id, title, sub, col, get] of TABS) {
    const els = get().filter(Boolean); if (!els.length) continue;
    const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.dataset.tab = id; b.setAttribute('aria-selected', 'false'); b.style.setProperty('--tc', col);
    b.setAttribute('aria-label', title);
    b.innerHTML = `<svg class="gm-tab-icon" viewBox="0 0 24 24" aria-hidden="true">${ICO[id] || ''}</svg><span><b>${title}</b><small>${sub}</small></span>`;
    b.addEventListener('click', () => show(id)); nav.appendChild(b);
    const pg = document.createElement('section'); pg.className = 'gm-page'; pg.hidden = true; pg.dataset.tab = id;
    for (const el of els) pg.appendChild(el);
    body.appendChild(pg); pages[id] = { b, pg, title, sub, col };
  }
  hideEmpty();
  let last = 'partita';
  function show(id) {
    if (!pages[id] || pages[id].b.hidden) id = Object.keys(pages)[0];
    last = id;
    menu.dataset.page = id;
    for (const k in pages) { const on = k === id; pages[k].pg.hidden = !on; pages[k].b.setAttribute('aria-selected', on ? 'true' : 'false'); }
    menu.style.setProperty('--acc', pages[id].col);
    if (window.NightPremium) menu.style.setProperty('--menu-px', NightPremium.url(PIXEL_TABS[id]));
    $('gmTitle').textContent = pages[id].title; $('gmSub').textContent = pages[id].sub;
    if (id === 'partita') summary();
    if (id === 'garage') statoAuto();
    body.scrollTop = 0;
    window.dispatchEvent(new Event('resize'));          // il quadro grande e i grafici si ridisegnano alla misura nuova
  }
  function open(id) {
    menu.hidden = false; show(id || last);
  }
  // scheda riassuntiva della partita: l'auto disegnata e i numeri che contano
  const fmt = (n, d = 0) => Number(n || 0).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
  function summary() {
    const el = $('gmSummary'), NR = window.nightRun; if (!el || !NR) return;
    const g = NR.game, v2 = NR.view2d, s = g.s, vg = s.vg, car = (typeof CARS !== 'undefined' && CARS[g.car]) || { name: g.car };
    const goal = g.vgGoal ? g.vgGoal() : null;
    const stat = (k, v, cls = '') => `<div class="gs-stat ${cls}"><small>${k}</small><b>${v}</b></div>`;
    el.innerHTML = `<div class="gs-car"><div class="gs-intro"><small class="gs-kicker" aria-hidden="true">Partita</small><b>${car.name}</b><span>${car.engine || ''}</span><small class="gs-mode">${vg ? 'Il Viaggio' : g.mode === 'free' ? 'Città libera' : 'Città'}</small></div><canvas width="10" height="10" aria-hidden="true"></canvas></div>`
      + '<div class="gs-stats">' + stat('Contanti', '€ ' + fmt(s.money), 'money') + stat(vg ? 'Km del viaggio' : 'Km', fmt((s.dist || 0) / 1000, 1))
      + (vg ? stat('Lavori fatti', fmt(vg.jobs)) + stat('Guadagnato', '€ ' + fmt(vg.earned)) : '') + '</div>'
      + (goal ? `<div class="gs-goal"><small>${goal.title}</small><b>${goal.text}</b><span>${goal.left > 0.05 ? 'tra ' + fmt(goal.left, 1) + ' km · ' : ''}paga € ${fmt(goal.pay)}${goal.note ? ' · ' + goal.note : ''}</span></div>` : '');
    const stats = menu.querySelector('.gm-statistiche');
    stats.hidden = !g.statList;
    stats.querySelector('.gs-nums').innerHTML = g.statList ? g.statList().map((x) => stat(x.nome, x.testo)).join('') : '';
    // Profilo completo: il canvas della carrozzeria non contiene le ruote che girano sulla strada.
    const cv = el.querySelector('canvas');
    try {
      const spr = v2 && v2.carSprite ? v2.carSprite(1) : null, src = spr && (spr.hd || spr);
      if (!src || !src.width) { cv.hidden = true; return; }
      const geo = v2.geo(), scale = 2, pad = 2;
      cv.width = (spr.width + pad * 2) * scale;
      cv.height = (Math.max(spr.height, Math.ceil(geo.wy + geo.wr)) + pad * 2) * scale;
      const ctx = cv.getContext('2d');
      ctx.scale(scale, scale); ctx.translate(pad, pad);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spr.hd2 || src, 0, 0, spr.width, spr.height);
      if (spr.img) {
        const ruota = v2.wheelFn();
        geo.ax.forEach((ax, i) => ruota(ctx, ax, geo.wy, 1, 0, 0, i === 0));
      } else {
        geo.ax.forEach((ax) => v2.wheel(ctx, ax + 1, geo.wy, geo.wr, 0, 0));
      }
    } catch (e) { cv.hidden = true; }
  }

  // Stato dell'auto: rilettura all'apertura, anche se arrivi dal menu Partita. Nessun aggiornamento per fotogramma.
  function statoAuto() {
    const el = $('gmAutoMontati'), n = window.nightRun;
    if (!el || !n) return;
    const g = n.game, id = g.car, car = CARS[id], s = g.s;
    const esc = (x) => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    const tr = (x) => window.NightLingua ? NightLingua.tr(x) : x;
    const txt = (x) => esc(tr(x));
    const groups = typeof OFF_GRUPPI !== 'undefined' ? [...OFF_GRUPPI.slice(0, 1).map(x => ({ ...x, cats: x.cats.filter(k => !['ecu', 'limiter'].includes(k)) })), { id: 'ecu', nome: 'Centralina', cats: ['ecu', 'limiter'] }, ...OFF_GRUPPI.slice(1)] : [];
    const liste = nrStatoMontati(TUNING, n.sel, groups);
    const donor = typeof offSwapOf === 'function' && offSwapOf(g, id);
    if (donor) liste.unshift({ id: 'motore', name: 'Swap motore', righe: [{ cat: CARS[donor]?.name, name: offEngineName(donor) }] });
    const icone = {
      motore: '<rect x="4" y="7" width="14" height="10" rx="2"/><path d="M1 10v5m0-2h3m14-2h3v6h-3M8 7V4m5 3V4"/>',
      ecu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4m-13-3h6"/>',
      turbo: '<path d="M14 4h7v4h-5a6.5 6.5 0 1 1-4-1"/><circle cx="11" cy="13" r="2"/>',
      scarico: '<path d="M3 9h9l5 4h4v4h-6l-5-4H3z"/>',
      trasm: '<circle cx="12" cy="12" r="6"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4m-3-7-3 3m-8 8-3 3M5 5l3 3m8 8 3 3"/>',
      telaio: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 10V4m2 9 5 4m-9-4-5 4"/>',
      fiamme: '<path d="M12 3c1 6-4 7-4 12-1-2-2-4-3-4-5 9 7 14 12 7 3-4 0-7-2-10 0 3-1 4-2 4 1-3 0-7-1-9Z"/>',
    };
    const ic = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icone[key] || ICO.garage) + '</svg>';
    const kit = fiammeKit(s,id), moments = fiammeQuando(s,id), allowed = fiammeMomenti(kit);
    const reason = n.ultimoRilascio?.(), valve = n.exh?.(), match = kit && fiammeAdatta(kit, fiammeInfo(id,n.sim));
    const style = FIAMME_COLORI.find(c => c.id === s.fiamme?.col?.[id])?.nome || 'Naturale';
    const leng = fiammeLunghezza(s,id).nome;
    const blocks = { spento_dall_utente:'Rilascio disattivato.', il_tipo_non_spara_al_rilascio:'Il kit non spara al rilascio.', giri_bassi:'Giri troppo bassi.', centralina_originale:'Centralina di serie e nessun kit.', energia_bassa:'Energia troppo bassa per uno scoppio.', troppo_presto:'Rilascio troppo vicino al precedente.' };
    let verdict = 'Nessun rilascio registrato.';
    if (reason) verdict = reason.visible ? 'Fiammata generata.' : reason.events ? 'Solo botti: sotto la soglia per vedere il fuoco.' : blocks[reason.reason] || 'Nessuna fiammata rilevata.';
    const rpm = reason && Math.round(reason.rpm);
    const mode = [[ 'lift','Al rilascio del gas' ],[ 'limiter','Al limitatore' ],[ 'shift','Alle cambiate' ]];
    const card = (x) => '<section class="nr-mounted-card"><h3>'+ic(x.id)+txt(x.name)+'</h3><dl>'+x.righe.map(r=>'<div><dt>'+txt(r.cat)+'</dt><dd>'+(r.brand && !['—','Su misura','Integrata'].includes(r.brand) ? '<span>'+esc(r.brand)+'</span> ' : '')+txt(r.name)+'</dd></div>').join('')+'</dl></section>';
    el.innerHTML =
      '<div class="nr-mounted-head"><div><h2>'+txt('Potenziamenti montati')+'</h2><p>'+esc(car?.name || id)+' · '+txt(g.mode === 'free' ? 'Modalità libera' : s.vg ? 'Il Viaggio' : 'Carriera')+'</p></div></div>'
      + '<div class="nr-mounted-grid">'+(liste.length ? liste.map(card).join('') : '<p class="nr-mounted-empty">'+txt('Tutto di serie. Non ci sono potenziamenti montati.')+'</p>')+'</div>'
      + '<section class="nr-mounted-card nr-mounted-fire"><h3>'+ic('fiamme')+txt('Fiamme e scarico')+'</h3>'
      + '<div class="nr-mounted-flags"><b>'+txt(kit?.nome || 'Come viene')+'</b><span>'+txt(style)+'</span><span>'+txt(leng)+'</span>'
      + (valve?.valve ? '<span class="'+(valve.closed ? 'nr-fire-off' : 'nr-fire-on')+'">'+txt(valve.closed ? 'Valvola chiusa' : 'Valvola aperta')+'</span>' : '')+'</div>'
      + (match && !match.ok ? '<p class="nr-mounted-alert">'+txt(match.why)+'</p>' : '')
      + '<div class="nr-mounted-flags">'+mode.map(([k,label])=>'<span class="'+(moments[k] && allowed[k] ? 'nr-fire-on' : 'nr-fire-off')+'">'+txt(label)+' · '+txt(moments[k] && allowed[k] ? 'Attivo' : 'Non attivo')+'</span>').join('')+'</div>'
      + '<p class="nr-mounted-result"><b>'+txt('Ultimo rilascio')+'</b>'+(rpm ? '<span>'+fmt(rpm)+' RPM</span>' : '')+'<span>'+txt(verdict)+'</span></p></section>';
  }

  const aggiornaPartita = () => {
    if (!menu.hidden) requestAnimationFrame(() => { if (!menu.hidden && last === 'partita') summary(); else if (!menu.hidden && last === 'garage') statoAuto(); });
  };
  $('carSw')?.addEventListener('change', aggiornaPartita);
  $('modeSw')?.addEventListener('click', aggiornaPartita);

  function close() { menu.hidden = true; window.dispatchEvent(new Event('resize')); }
  menu.addEventListener('click', (e) => { if (e.target === menu) close(); });
  $('gmClose').addEventListener('click', close);
  window.gameMenu = { open, close, get isOpen() { return !menu.hidden; }, get tab() { return last; } };

  // pulsante MENU nella barra in alto
  const top = q('header.top');
  const mb = document.createElement('button'); mb.type = 'button'; mb.className = 'menubtn'; mb.id = 'menuBtn'; mb.innerHTML = '<i aria-hidden="true"></i>MENU<kbd>Tab</kbd>';
  mb.addEventListener('click', () => (menu.hidden ? open() : close()));
  if (top) top.appendChild(mb);
  // BAGAGLIAIO tra MENU e TELEFONO (telefono.js si aggiunge dopo): apre dritto la scheda del bagagliaio, un altro clic la chiude
  const tb = document.createElement('button'); tb.type = 'button'; tb.className = 'menubtn'; tb.id = 'trunkBtn'; tb.title = 'Bagagliaio (B)';
  tb.innerHTML = '<i aria-hidden="true"></i>BAGAGLIAIO<kbd>B</kbd>';
  tb.addEventListener('click', () => { if (!menu.hidden && last === 'bagagliaio') close(); else open('bagagliaio'); });
  if (top) top.appendChild(tb);

  // Tab apre e chiude, Esc chiude (prima degli altri tasti del gioco)
  window.addEventListener('keydown', (e) => {
    const gate = $('gate'); if (gate && !gate.hidden && getComputedStyle(gate).display !== 'none') return;   // durante la sigla no
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); e.stopImmediatePropagation(); if (menu.hidden) open(); else close(); return; }
    if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  }, true);

  // ---------------------------------------------------------------- comandi al tocco (solo dove il puntatore è un dito)
  //  pollice destro: FRENO e GAS in basso a destra, sopra le palette del cambio (▼ sopra il freno, ▲ sopra il gas)
  //  con in mezzo la marcia inserita; pollice sinistro: ◀ ▶ affiancati (CSS); AVVIA rotondo accanto al cruscotto,
  //  lontano dai pedali. I tasti mandano gli stessi eventi della tastiera, già "tradotti" (_nr) così che i tasti
  //  cambiati dal giocatore in TASTI non li blocchino.
  const send = (type, key) => { const ev = new KeyboardEvent(type, { key, bubbles: true, cancelable: true }); ev._nr = true; window.dispatchEvent(ev); };
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* niente */ } };
  const tp = document.createElement('div'); tp.className = 'touchpedals'; tp.setAttribute('role', 'group'); tp.setAttribute('aria-label', 'Pedali e cambio');
  tp.innerHTML = '<button type="button" class="tp-sh tp-dn" aria-label="Marcia giù"><i aria-hidden="true">▼</i><small>GIÙ</small></button>'
    + '<b class="tp-gear" aria-live="polite" aria-label="Marcia inserita">N</b>'
    + '<button type="button" class="tp-sh tp-up" aria-label="Marcia su"><i aria-hidden="true">▲</i><small>SU</small></button>'
    + '<button type="button" class="tp-brk" aria-label="Freno">FRENO</button>'
    + '<button type="button" class="tp-gas" aria-label="Gas">GAS</button>';
  const [bDn, gearEl, bUp, bBrk, bGas] = tp.children;
  // tengono premuto il tasto finché il dito resta sul pulsante
  const hold = (btn, key, ms) => {
    const down = (e) => { e.preventDefault(); if (btn.classList.contains('on')) return; btn.classList.add('on'); if (ms) buzz(ms); send('keydown', key); };
    const up = () => { if (!btn.classList.contains('on')) return; btn.classList.remove('on'); send('keyup', key); };
    btn.addEventListener('pointerdown', down); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) btn.addEventListener(ev, up);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  hold(bBrk, 's'); hold(bGas, 'w'); hold(bDn, 'q', 12); hold(bUp, 'e', 12);
  const hud = stage.querySelector('.hud'); if (hud) hud.appendChild(tp);

  // AVVIA: un tocco gira la chiave; a motore acceso sparisce (da telefono non si spegne per sbaglio mentre si guida)
  const st = document.createElement('button'); st.type = 'button'; st.className = 'tp-start'; st.setAttribute('aria-label', 'Accensione: avvia il motore');
  st.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8"/><path d="M6.6 6.6a7.5 7.5 0 1 0 10.8 0"/></svg><small>AVVIA</small>';
  st.addEventListener('click', () => { buzz(20); if (window.nightRun) window.nightRun.engineTap(); });
  const dash = $('dash'); if (dash) dash.appendChild(st); else if (hud) hud.appendChild(st);

  // stato: marcia inserita (o quella che sta entrando) e AVVIA solo a motore spento
  let lastG = null;
  setInterval(() => {
    const n = window.nightRun, sim = n && n.sim; if (!sim) return;
    st.hidden = !!sim.running;
    // accanto al bordo destro vero del cruscotto (il quadro disegnato può sporgere oltre la griglia di #dash)
    if (!st.hidden && dash && st.parentNode === dash) {
      let r = 0; for (const el of dash.children) if (el !== st && el.offsetParent) r = Math.max(r, el.offsetLeft + el.offsetWidth);
      const x = (r || dash.offsetWidth) + (innerHeight <= 520 ? 10 : 14) + 'px'; if (st.style.left !== x) st.style.left = x;
    }
    const g = sim.shiftSeq ? sim.shiftSeq.target : sim.gear, lv = n.levaNow, t = n.gearLabel ? n.gearLabel(true) : g === -1 ? 'R' : g === 0 ? 'N' : String(g);
    if (t !== lastG) { lastG = t; gearEl.textContent = t; gearEl.classList.remove('pop'); void gearEl.offsetWidth; gearEl.classList.add('pop'); }
    // spente a fine corsa (aria-disabled e non disabled: un pulsante disabilitato sotto il dito non riceve il rilascio)
    // col cambio automatico le palette spostano la leva (▲ verso D, ▼ verso P)
    bUp.setAttribute('aria-disabled', String(lv ? lv === 'S' : g >= (sim.topGear ? sim.topGear() : 6))); bDn.setAttribute('aria-disabled', String(lv ? lv === 'P' : g <= 0));
  }, 120);

  // ---------------------------------------------------------------- telefono: meno roba sulla strada, schermo intero a portata di dito
  // al tocco (deciso all'avvio): in alto a sinistra il quadro strumenti con AVVIA accanto; in basso a sinistra, sopra ◀ ▶,
  // due pulsanti STRUMENTI e DATI che aprono due finestrelle: le funzioni dell'auto (la fila AUTO, TC... e i comandi di
  // comandi.js, a tessere) e i dati del viaggio (ora, lavoro, bisogni, carico: il riquadro che prima stava in alto a sinistra).
  // I pezzi della pagina si spostano, non si rifanno: chi li cerca per id li trova come prima.
  if (matchMedia('(pointer: coarse)').matches && dash && hud) {
    document.documentElement.classList.add('tdash');
    const cock = document.createElement('div'); cock.className = 'tcock';
    const hp = $('hudP'); if (hp) cock.appendChild(hp);
    cock.appendChild(st); hud.appendChild(cock);
    const ICON = {
      str: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
      dati: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
    };
    const bar = document.createElement('div'); bar.className = 'tbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Finestre');
    const mkBtn = (id, label) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.p = id; b.setAttribute('aria-expanded', 'false'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg><span>${label}</span>`; bar.appendChild(b); return b; };
    const bStr = mkBtn('str', 'STRUMENTI'), bDati = mkBtn('dati', 'DATI');
    // finestrella STRUMENTI = #dash stesso (con le sue file di pulsanti), con una testata
    const head = (title, sub) => { const h = document.createElement('header'); h.className = 'tpan-h'; h.innerHTML = `<b>${title}</b><small>${sub}</small><button type="button" aria-label="Chiudi">✕</button>`; return h; };
    dash.classList.add('tpan', 'tpan-str'); dash.insertBefore(head('Strumenti', 'Funzioni dell\'auto'), dash.firstChild);
    // finestrella DATI con il riquadro hud-l
    const dati = document.createElement('div'); dati.className = 'tpan tpan-dati'; dati.appendChild(head('Dati', 'Viaggio, lavoro, bisogni'));
    const hl = q('.hud-l'); if (hl) dati.appendChild(hl);
    // tessera LEGGERA: grafica a densità normale e senza bagliore, per provare da telefono senza scatti
    // (è la qualità "leggera" delle impostazioni: un altro tocco torna a quella di prima)
    const qs = $('q3d');
    if (qs) {
      const row = document.createElement('div'); row.className = 'dash-btns'; row.setAttribute('role', 'group');
      const leg = document.createElement('button'); leg.type = 'button'; leg.id = 'tLeg'; leg.textContent = 'LEGGERA'; leg.title = 'Grafica leggera per le prove da telefono';
      let prima = qs.value === 'leggera' ? 'alta' : qs.value;
      const sync = () => leg.setAttribute('aria-pressed', String(qs.value === 'leggera'));
      leg.addEventListener('click', () => {
        if (qs.value !== 'leggera') prima = qs.value;
        qs.value = qs.value === 'leggera' ? prima : 'leggera'; qs.dispatchEvent(new Event('change', { bubbles: true })); sync();
      });
      qs.addEventListener('change', sync); row.appendChild(leg); dash.appendChild(row); setTimeout(sync, 0);
    }
    hud.appendChild(dati); hud.appendChild(bar);
    const pans = { str: [bStr, dash], dati: [bDati, dati] };
    let aperta = null;
    const apri = (id) => {
      aperta = aperta === id ? null : id;
      for (const k in pans) { const on = k === aperta; pans[k][1].classList.toggle('open', on); pans[k][0].setAttribute('aria-expanded', String(on)); }
    };
    bStr.addEventListener('click', () => apri('str')); bDati.addEventListener('click', () => apri('dati'));
    for (const k in pans) pans[k][1].querySelector('.tpan-h button').addEventListener('click', () => { if (aperta === k) apri(k); });
    // un tocco sulla strada fuori dalle finestre (anche sui pedali) le chiude
    stage.addEventListener('pointerdown', (e) => { if (aperta && !e.target.closest('.tpan, .tbar')) apri(aperta); }, true);
  }
  // SCHERMO INTERO nella barra in alto (dopo TELEFONO e TASTI, che si aggiungono dopo questo file): usa lo stesso pulsante della strada
  const fsb = $('fsBtn');
  setTimeout(() => {
    if (!top || !fsb) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'menubtn fstop'; b.id = 'fsTop'; b.title = 'Schermo intero (Z)';
    b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 5V1h4M11 1h4v4M15 11v4h-4M5 15H1v-4"/></svg><span>SCHERMO INTERO</span>';
    b.addEventListener('click', () => fsb.click()); top.appendChild(b);
  }, 0);
  // a schermo intero la barra in alto non si vede: MENU e TELEFONO restano accanto al pulsante per uscire
  const dock = document.createElement('div'); dock.className = 'fsdock';
  dock.innerHTML = '<button type="button" data-a="menu" aria-label="Menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg></button>'
    + '<button type="button" data-a="tel" aria-label="Telefono"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="1.5" width="8" height="13" rx="1.6"/><path d="M7 12.2h2"/></svg></button>';
  dock.insertAdjacentHTML('beforeend', '<button type="button" data-a="trunk" aria-label="Bagagliaio"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5.5l6-3 6 3v6l-6 3-6-3z"/><path d="M2 5.5l6 3 6-3M8 8.5v6"/></svg></button>');
  dock.insertBefore(dock.lastChild, dock.children[1]);   // MENU, BAGAGLIAIO, TELEFONO
  dock.children[0].addEventListener('click', () => open());
  dock.children[1].addEventListener('click', () => open('bagagliaio'));
  dock.children[2].addEventListener('click', () => { const t = $('telBtn'); if (t) t.click(); else if (window.telefono && window.telefono.open) window.telefono.open(); });
  if (hud) hud.appendChild(dock);

  // telefono in verticale: la strada è larga e i comandi non ci stanno, si chiede di girarlo (si può giocare lo stesso)
  const gira = document.createElement('div'); gira.className = 'gira'; gira.setAttribute('role', 'dialog'); gira.setAttribute('aria-label', 'Gira il telefono');
  gira.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="8" width="20" height="36" rx="3"/><path d="M44 50a14 14 0 0 1-20 4M24 54l-1-6 6 1"/></svg>'
    + '<b>Gira il telefono</b><span>Night Run si guida in orizzontale: strada larga, pedali sotto i pollici.</span><button type="button">Gioca lo stesso</button>';
  gira.querySelector('button').addEventListener('click', () => { document.documentElement.classList.add('gira-no'); });
  document.body.appendChild(gira);

  window.dispatchEvent(new Event('resize'));
})();

// ---------------------------------------------------------------- computer: quadro e pulsanti in alto a sinistra (v0.155)
// Prima stavano in basso a sinistra e coprivano l'auto, le fiamme dello scarico e chi arriva da dietro (volanti, traffico).
// Ora c'è una colonna sola in alto a sinistra: il riquadro del viaggio, sotto i pulsanti, sotto il quadro strumenti (#hudP)
// (v0.166, proposta di Luca: prima il quadro stava sopra i pulsanti). Il tasto ⤢ sull'angolo del quadro lo ingrandisce
// (il doppio) e lo rimette piccolo; la scelta si ricorda in localStorage nr_quadro_grande.
// La colonna sta nel cielo e sui palazzi: se la finestra è stretta (la strada comincia più in alto) si rimpicciolisce da sola
// finché non tocca la carreggiata (col quadro grande può scendere di più). Al tocco (html.tdash) resta tutto come prima:
// lì ci sono STRUMENTI e DATI.
(function cruscottoInAlto() {
  if (typeof document === 'undefined' || document.documentElement.classList.contains('tdash')) return;
  const dash = document.getElementById('dash'), hl = document.querySelector('.hud-l'), hud = hl && hl.parentElement;
  if (!dash || !hl || !hud) return;
  const col = document.createElement('div'); col.className = 'hud-col';
  hud.insertBefore(col, hl); col.appendChild(hl); col.appendChild(dash);
  // il quadro grande: un clic lo raddoppia, un altro lo rimette com'era
  const zb = document.createElement('button'); zb.type = 'button'; zb.className = 'q-zoom'; zb.textContent = '⤢';
  const leggi = () => { try { return localStorage.getItem('nr_quadro_grande') === '1'; } catch (e) { return false; } };
  const metti = (on) => {
    col.classList.toggle('qgrande', on);
    zb.setAttribute('aria-pressed', String(on)); zb.title = on ? 'Quadro piccolo' : 'Ingrandisci il quadro';
    zb.setAttribute('aria-label', zb.title);
    try { localStorage.setItem('nr_quadro_grande', on ? '1' : '0'); } catch (e) { /* niente */ }
    adatta(); window.dispatchEvent(new Event('resize'));     // il quadro si ridisegna alla misura nuova
  };
  zb.addEventListener('click', (e) => { e.stopPropagation(); metti(!col.classList.contains('qgrande')); zb.blur(); });
  dash.appendChild(zb);
  // la carreggiata comincia a y 236 di 360 nella scena (il marciapiede lontano poco sopra): la colonna non scende oltre il marciapiede;
  // col quadro grande (scelto dal giocatore) può arrivare più in basso, sulla corsia lontana
  const STRADA = 0.6, STRADA_GRANDE = 0.82;
  // v0.212: nel programma per Windows la colonna era scivolata in su (riquadro del viaggio sparito, pulsanti tagliati sotto la
  // barra): un contenitore della strada era stato «scorso». Lì non si scorre mai: se succede, si rimette a zero.
  const fermi = () => { for (let e = col.parentElement; e && e !== document.body; e = e.parentElement) if (e.scrollTop || e.scrollLeft) { e.scrollTop = 0; e.scrollLeft = 0; } };
  document.addEventListener('scroll', (ev) => { if (ev.target && ev.target.nodeType === 1 && ev.target.contains(col)) fermi(); }, true);
  function adatta() {
    fermi();
    col.style.transform = '';
    const h = col.offsetHeight, H = hud.clientHeight; if (!h || !H) return;
    const lim = col.classList.contains('qgrande') ? STRADA_GRANDE : STRADA;
    const k = Math.max(0.6, Math.min(1, (H * lim - 12) / h));
    col.style.transform = k < 0.995 ? `scale(${k.toFixed(3)})` : '';
  }
  if (leggi()) metti(true);
  addEventListener('resize', adatta); setInterval(adatta, 700); adatta();   // anche quando il riquadro cambia (un lavoro, i bisogni, i comandi)
})();
