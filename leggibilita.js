'use strict';
// ============================================================================
//  Night Run · Leggibilità da pilota (v0.193, dopo radar.js e prima di leggibile.js)
//  Sul computer l'interfaccia della strada si legge con la coda dell'occhio, senza staccare lo sguardo dall'auto:
//  - Contachilometri digitale in basso, sotto l'auto, accanto alla barra delle tappe: velocità grande, marcia, barra dei
//    giri (lampeggia verde nella zona della cambiata perfetta, rossa al limitatore) e il cartello del limite (si accende
//    d'arancio oltre il limite, di rosso quando scatterebbe la multa). Impostazioni → Grafica → Contachilometri:
//    «digitale» (il quadro coi quadranti si nasconde), «quadranti, come prima» o «tutti e due». Il tasto J (STRUM.)
//    accende e spegne anche questo.
//  - Pulsanti di guida compatti: solo le icone, quelli spenti più tenui; passando col mouse tornano grandi con le scritte.
//  - Radio: spenta è un bottoncino; accesa, dopo qualche secondo dall'ultimo cambio si fa più bassa (passandoci sopra o
//    cambiando stazione torna intera). Il pulsante dello schermo intero le sta accanto, così il radar sale.
//  - Barra in alto: TASTI e RIAVVIA stanno nel menu (Impostazioni → Comandi; scheda Partita, Esc).
//  - Frecce ◀ ▶ dei comandi al tocco quasi trasparenti col mouse; contatore FPS che non copre la barra delle tappe;
//    velo scuro leggero in alto e in basso, dietro l'interfaccia.
//  - Grandezza del contachilometri e del radar (Impostazioni → Grafica).
//  Al tocco (html.tdash) non cambia niente: lì c'è già la disposizione del telefono. Scelte in localStorage `nr_leg`.
//  Pure e provate in test/leggibilita.test.js: legLimite, legGiri, legScelte.
// ============================================================================
const LEG = { radioQuieta: 6, misura: 400, scale: [0.85, 1, 1.15, 1.3],
  def: { tach: 'nuovo', btn: 'compatti', radio: 'auto', barra: 'pulita', scala: 1 } };

// 0 sotto il limite, 1 oltre il limite, 2 oltre la tolleranza (la multa: speedFine di game.js, tolleranza 5 %, almeno 5 km/h)
function legLimite(kmh, lim) {
  if (lim === null || lim === undefined || !(kmh > lim)) return 0;   // null = tratto libero (limiti.js): niente limite
  return kmh - Math.max(5, kmh * 0.05) > lim ? 2 : 1;
}
// la barra dei giri: quanto è piena (0-1) e in che zona (stessa regola di shiftZone in index.html: la cambiata perfetta dai
// 420 giri sotto il limitatore fino a 30 sotto)
function legGiri(rpm, lim, cut) {
  const k = Math.max(0, Math.min(1, rpm / (lim || 7000)));
  const zona = cut || rpm >= lim - 30 ? 'taglio' : rpm >= lim - 420 ? 'cambia' : rpm >= lim - 1500 ? 'alto' : 'normale';
  return { k, zona };
}
// le scelte salvate, con i valori di serie per quello che manca o non vale
function legScelte(raw) {
  let o = {}; try { o = typeof raw === 'string' ? JSON.parse(raw) || {} : raw || {}; } catch (e) { o = {}; }
  const D = LEG.def, ok = (v, l) => (l.includes(v) ? v : undefined);
  return {
    tach: ok(o.tach, ['nuovo', 'vecchio', 'tutti']) || D.tach,
    btn: ok(o.btn, ['compatti', 'grandi']) || D.btn,
    radio: ok(o.radio, ['auto', 'grande']) || D.radio,
    barra: ok(o.barra, ['pulita', 'completa']) || D.barra,
    scala: LEG.scale.includes(+o.scala) ? +o.scala : D.scala,
  };
}

(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const H = document.documentElement, $ = (id) => document.getElementById(id);
  const radio = $('radioBtn'), hud = radio && radio.parentElement;
  if (!hud) return;
  let S = legScelte((() => { try { return localStorage.getItem('nr_leg'); } catch (e) { return null; } })());

  const css = document.createElement('style');
  css.textContent = `
/* ---- contachilometri digitale */
.lg-tach{position:absolute;z-index:3;pointer-events:none;display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:calc(10px*var(--lg-k,1));
  padding:calc(5px*var(--lg-k,1)) calc(10px*var(--lg-k,1)) calc(9px*var(--lg-k,1)) calc(8px*var(--lg-k,1));border-radius:10px;
  background:linear-gradient(180deg,rgba(18,16,26,.86),rgba(8,7,12,.9));box-shadow:inset 0 0 0 1px rgba(255,179,71,.22),0 8px 22px rgba(0,0,0,.45);
  -webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);font-variant-numeric:tabular-nums}
.lg-tach[hidden]{display:none}
.lg-lim{width:calc(34px*var(--lg-k,1));height:calc(34px*var(--lg-k,1));border-radius:50%;display:grid;place-items:center;background:#f4f0e6;box-shadow:inset 0 0 0 calc(4px*var(--lg-k,1)) #d8282b;
  color:#111;font:700 calc(13px*var(--lg-k,1))/1 var(--f-data);letter-spacing:-.04em;transition:transform .15s}
.lg-tach.over1 .lg-lim{box-shadow:inset 0 0 0 calc(4px*var(--lg-k,1)) #ff9a1f,0 0 10px rgba(255,154,31,.6)}
.lg-lim.lib b{display:none}
.lg-lim.lib{background:repeating-linear-gradient(135deg,#f4f0e6 0 calc(3px*var(--lg-k,1)),#2a2a30 calc(3px*var(--lg-k,1)) calc(4.4px*var(--lg-k,1)));box-shadow:inset 0 0 0 calc(2px*var(--lg-k,1)) #f4f0e6}
.lg-lim.nuovo{animation:lgNuovo .7s ease-out}
@keyframes lgNuovo{0%{transform:scale(1.5);box-shadow:0 0 18px #ffd27a}}
.lg-tach.over2 .lg-lim{background:#ff3b30;color:#fff;box-shadow:inset 0 0 0 calc(4px*var(--lg-k,1)) #ffd0cc,0 0 14px rgba(255,59,48,.8);animation:lgPulse .5s steps(2) infinite}
@keyframes lgPulse{50%{transform:scale(1.1)}}
.lg-v{display:grid;justify-items:end;line-height:1}
.lg-v b{font:400 calc(40px*var(--lg-k,1))/.9 var(--f-data);color:#fff6e4;min-width:3ch;text-align:right;text-shadow:0 0 12px rgba(255,200,120,.35)}
.lg-v small,.lg-g small{font:600 calc(9px*var(--lg-k,1))/1 var(--f-data);letter-spacing:.16em;color:#a8936a;margin-top:2px}
.lg-tach.over1 .lg-v b{color:#ffc56a}.lg-tach.over2 .lg-v b{color:#ff7a6a}
.lg-g{display:grid;justify-items:center;line-height:1;padding-left:calc(10px*var(--lg-k,1));border-left:1px solid rgba(255,179,71,.22)}
.lg-g b{font:400 calc(30px*var(--lg-k,1))/.95 var(--f-display);color:#ffb347;min-width:1.6ch;text-align:center}
.lg-rpm{position:absolute;left:8px;right:8px;bottom:4px;height:calc(3px*var(--lg-k,1));border-radius:2px;background:rgba(255,255,255,.08);overflow:hidden}
.lg-rpm i{display:block;height:100%;width:0;border-radius:2px;background:linear-gradient(90deg,#4fbf2a,#b8ff3a 70%,#ffd23f)}
.lg-tach.z-alto .lg-rpm i{background:linear-gradient(90deg,#4fbf2a,#b8ff3a 55%,#ff9a1f)}
.lg-tach.z-cambia .lg-rpm i{background:#b8ff3a;box-shadow:0 0 8px #b8ff3a;animation:lgBlink .14s steps(2) infinite}
.lg-tach.z-taglio .lg-rpm i{background:#ff3a3a;box-shadow:0 0 8px #ff3a3a;animation:lgBlink .1s steps(2) infinite}
.lg-tach.z-cambia .lg-g b{color:#b8ff3a}.lg-tach.z-taglio .lg-g b{color:#ff5a4a}
.lg-tach.spento{opacity:.55}
@keyframes lgBlink{50%{opacity:.35}}
html.leg-tach-nuovo:not(.tdash) .hud-col #hudP,html.leg-tach-nuovo:not(.tdash) .hud-col .q-zoom{display:none!important}

/* ---- pulsanti di guida compatti: solo icone; col mouse sopra tornano come prima */
html.leg-btn:not(.tdash):not(.classico) .hud-col .dash-btns:not(:hover){grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;padding:4px}
html.leg-btn:not(.tdash):not(.classico) .hud-col .dash-btns:not(:hover) button{min-height:26px;padding:0;gap:0;font-size:0;letter-spacing:0}
html.leg-btn:not(.tdash):not(.classico) .hud-col .dash-btns:not(:hover) button b{display:none}
html.leg-btn:not(.tdash):not(.classico) .hud-col .dash-btns:not(:hover) button::before{width:15px;height:15px}
html.leg-btn:not(.tdash):not(.classico) .hud-col .dash-btns:not(:hover) button:not([aria-pressed="true"]):not(.a1):not(.a2):not(.hot){opacity:.55}

/* ---- radio: spenta un bottoncino, accesa più bassa quando nessuno la guarda */
html.leg-radio:not(.tdash) .radio-chip.rv2{transition:height .25s,width .25s,box-shadow .2s}
html.leg-radio:not(.tdash) .radio-chip.rv2.rvoff{width:168px;height:30px;grid-template-columns:minmax(0,1fr) auto;padding:0 8px}
html.leg-radio:not(.tdash) .radio-chip.rv2.rvoff :is(.rv-eq,.rv-spec,.rv-bot,.rv-prog){display:none}
html.leg-radio:not(.tdash) .radio-chip.rv2.rvoff .rv-key i{display:none}
html.leg-radio:not(.tdash) .radio-chip.rv2.lg-quieta:not(:hover):not(.rvoff){height:38px;padding-bottom:3px}
html.leg-radio:not(.tdash) .radio-chip.rv2.lg-quieta:not(:hover):not(.rvoff) .rv-eq{height:22px}
html.leg-radio:not(.tdash) .radio-chip.rv2.lg-quieta:not(:hover):not(.rvoff) :is(.rv-spec,.rv-key){display:none}
html.leg-radio:not(.tdash) .radio-chip.rv2.lg-quieta:not(:hover):not(.rvoff) .rv-mid{gap:1px}
html.leg-radio:not(.tdash) .radio-chip.rv2.lg-quieta:not(:hover):not(.rvoff) .rv-f{font-size:13px}
html.leg-radio:not(.tdash) .radio-chip.rv2.lg-quieta:not(:hover):not(.rvoff) .rv-t{font-size:12px}
html.leg-radio:not(.tdash) .fsbtn{top:12px;right:calc(20px + var(--lg-rw,330px))}
html.leg-radio:not(.tdash) .fsdock{top:12px;right:calc(62px + var(--lg-rw,330px))}

/* ---- finestre strette (anche al tocco, v0.197): la barra in alto non allarga più la pagina oltre lo schermo
   (a 932 px usciva di 17 px e tagliava radio, TELEFONO e GAS): via il sottotitolo, e la barra non spinge mai la colonna */
html.game .wrap{grid-template-columns:minmax(0,1fr)}
html.game header.top{min-width:0}
@media (max-width:1100px){html.game header.top h1 small{display:none}}
/* ---- gruppi dei pannelli dei locali che si chiudono (index.html, chiudibile) */
.vg-group.vg-chiudibile h4{cursor:pointer;user-select:none}
.vg-group.vg-chiudibile h4:hover{filter:brightness(1.25)}
.vg-group.vg-chiudibile h4 .vg-conta{order:3;flex:none;opacity:.75;letter-spacing:.08em}
.vg-group.chiuso .row{display:none!important}
.vg-group.chiuso h4{margin-bottom:0!important}
/* ---- scritte più grandi sul computer (v0.197): niente testo da leggere sotto i 12 px (le etichette maiuscole a 11) */
html:not(.tdash) .chip b,html:not(.tdash) .hud-tag b{font-size:11px!important}
html:not(.tdash) .hud-tag em,html:not(.tdash) #vgInfo{font-size:12.5px!important}
html:not(.tdash) #gameMenu small,html:not(.tdash) #gmSummary small{font-size:12.5px!important}
html:not(.tdash) #gmSummary h3,html:not(.tdash) #gameMenu .gm-main i{font-size:12px!important}
html:not(.tdash) #placeBody small{font-size:12.5px!important}
html:not(.tdash) #placeBody h4{font-size:12px!important}
html:not(.tdash) #placeBody .hint,html:not(.tdash) #placeBody p{font-size:max(13px,1em)}
html:not(.tdash) .radio-chip.rv2 .rv-sta{font-size:12px}
html:not(.tdash) .lg-v small,html:not(.tdash) .lg-g small{font-size:calc(10px*var(--lg-k,1))}
/* ---- barra in alto più pulita: TASTI e RIAVVIA sono nel menu */
html.leg-barra:not(.tdash) #tastiBtn,html.leg-barra:not(.tdash) #riavviaBtn{display:none}

/* ---- col mouse le frecce del tocco quasi trasparenti (si usano A e D) */
@media (hover:hover) and (pointer:fine){html:not(.tdash) .lanebtn{opacity:.2;transition:opacity .2s}html:not(.tdash) .lanebtn:hover,html:not(.tdash) .lanebtn:focus-visible{opacity:1}}

/* ---- contatore FPS: in basso a sinistra ma senza arrivare al contachilometri e alla barra delle tappe */
html:not(.tdash) #fpsBox{left:82px!important;bottom:10px!important;max-width:max(150px,calc(50% - 490px));white-space:normal;font-size:11px!important}

/* ---- velo dietro l'interfaccia: in alto e in basso, sul cielo e sul marciapiede, mai sulla carreggiata */
html:not(.tdash) #roadStage>.hud::before{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(5,4,10,.42),rgba(5,4,10,.16) 14%,transparent 26%),linear-gradient(0deg,rgba(5,4,10,.34),transparent 9%)}
html:not(.tdash) body.inplace #roadStage>.hud::before{display:none}
`;
  document.head.appendChild(css);

  // ---- il contachilometri digitale
  const tach = document.createElement('div'); tach.className = 'lg-tach'; tach.id = 'tachDig'; tach.hidden = true; tach.setAttribute('aria-hidden', 'true');
  tach.innerHTML = '<div class="lg-lim"><b>130</b></div><div class="lg-v"><b>0</b><small>KM/H</small></div><div class="lg-g"><b>N</b><small>MARCIA</small></div><div class="lg-rpm"><i></i></div>';
  hud.appendChild(tach);
  const tLim = tach.querySelector('.lg-lim b'), tV = tach.querySelector('.lg-v b'), tG = tach.querySelector('.lg-g b'), tBar = tach.querySelector('.lg-rpm i');
  tLim.textContent = typeof GAME_SPEED_LIMIT !== 'undefined' ? GAME_SPEED_LIMIT : 130;

  // la strada si sta disegnando? (dentro i locali, sul titolo e nel prologo no): lo dice il radar, chiamato a ogni fotogramma
  let strada = 0;
  if (typeof Street2D !== 'undefined') {
    const P = Street2D.prototype, prima = P.drawLaneRadar;
    P.drawLaneRadar = function (...a) { if (window.nightRun && this === window.nightRun.view2d) strada = performance.now(); return prima.apply(this, a); };
  }

  // dove: a sinistra della barra delle tappe, allineato in basso; senza barra, a sinistra del centro
  function misura() {
    const h = hud.getBoundingClientRect(), mm = $('miniMap'), m = mm && !mm.hidden && mm.offsetParent ? mm.getBoundingClientRect() : null;
    const w = tach.offsetWidth || 180;
    const right = m ? m.left - 10 : h.left + h.width / 2 - 200, bottom = m ? h.bottom - m.bottom : 12;
    tach.style.left = Math.round(Math.max(12, right - w - h.left)) + 'px';
    tach.style.bottom = Math.round(bottom) + 'px';
    H.style.setProperty('--lg-rw', (radio.offsetWidth || 330) + 'px');
  }

  let ultV = -1, ultG = '', ultC = '', misT = 0, ultLim;
  function passo() {
    requestAnimationFrame(passo);
    const R = window.nightRun, sim = R && R.sim, g = R && R.game, now = performance.now();
    const hp = $('hudP'), hg = $('hudG'), strum = (hp && !hp.hidden) || (hg && !hg.hidden);
    const vedi = !(window.NightTachimetro && !NightTachimetro.rotto) && S.tach !== 'vecchio' && !H.classList.contains('tdash') && sim && g && !g.inside && now - strada < 200 && strum && !document.body.classList.contains('buio');
    if (tach.hidden === vedi) tach.hidden = !vedi;
    if (!vedi) return;
    if (now - misT > LEG.misura) { misT = now; misura(); }
    const kmh = Math.round(Math.abs(sim.v) * 3.6), lim = (sim.P && sim.P.limiter) || 7000, acceso = !!sim.ign;
    const gear = R.gearLabel ? R.gearLabel(true) : String(sim.gear);
    const G = legGiri(acceso ? sim.rpm || 0 : 0, lim, acceso && sim.cut === 2);
    // il limite del tratto (limiti.js); cambia → il cartello si gonfia un attimo
    const limV = g.speedLimit ? g.speedLimit() : (typeof GAME_SPEED_LIMIT !== 'undefined' ? GAME_SPEED_LIMIT : 130);
    if (limV !== ultLim) {
      const box = tLim.parentNode; tLim.textContent = limV === null ? '' : limV;
      box.classList.toggle('lib', limV === null);
      if (ultLim !== undefined) { box.classList.remove('nuovo'); void box.offsetWidth; box.classList.add('nuovo'); }
      ultLim = limV;
    }
    const L = legLimite(kmh, limV);
    if (kmh !== ultV) { ultV = kmh; tV.textContent = kmh; }
    if (gear !== ultG) { ultG = gear; tG.textContent = gear; }
    const cls = 'lg-tach z-' + G.zona + (L ? ' over' + L : '') + (acceso ? '' : ' spento');
    if (cls !== ultC) { ultC = cls; tach.className = cls; }
    tBar.style.width = (G.k * 100).toFixed(1) + '%';
  }
  requestAnimationFrame(passo);

  // ---- radio quieta: dopo LEG.radioQuieta s dall'ultimo cambio si fa più bassa
  let radioT = 0;
  const sveglia = () => { radioT = performance.now(); radio.classList.remove('lg-quieta'); };
  new MutationObserver(sveglia).observe(radio, { subtree: true, characterData: true, childList: true });
  setInterval(() => { if (performance.now() - radioT > LEG.radioQuieta * 1000 && !radio.classList.contains('lg-quieta')) radio.classList.add('lg-quieta'); }, 500);
  sveglia();

  // ---- scelte e classi sulla pagina
  function applica() {
    H.classList.toggle('leg-tach-nuovo', S.tach === 'nuovo');
    H.classList.toggle('leg-btn', S.btn === 'compatti');
    H.classList.toggle('leg-radio', S.radio === 'auto');
    H.classList.toggle('leg-barra', S.barra === 'pulita');
    H.style.setProperty('--lg-k', S.scala);
    if (window.NightRadar) NightRadar.scala = S.scala;
    misT = 0; window.dispatchEvent(new Event('resize'));   // il quadro e la colonna in alto si rimisurano
  }
  function salva() { try { localStorage.setItem('nr_leg', JSON.stringify(S)); } catch (e) { /* niente */ } applica(); }

  // le scelte in Impostazioni → Grafica, accanto a «Interfaccia»
  const vicino = $('hudModeSel') && $('hudModeSel').closest('label');
  const VOCI = [
    ['tach', 'Contachilometri', 'Contachilometri sulla strada', [['nuovo', 'nuovo, in basso al centro'], ['vecchio', 'quadranti, come prima'], ['tutti', 'tutti e due']]],
    ['btn', 'Pulsanti di guida', 'Pulsanti di guida in alto a sinistra', [['compatti', 'compatti · icone'], ['grandi', 'grandi · con le scritte']]],
    ['radio', 'Radio', 'Riquadro della radio', [['auto', 'si rimpicciolisce'], ['grande', 'sempre grande']]],
    ['barra', 'Barra in alto', 'Pulsanti della barra in alto', [['pulita', 'MENU, BAGAGLIAIO, TELEFONO'], ['completa', 'anche TASTI e RIAVVIA']]],
    ['scala', 'Grandezza radar e km/h', 'Grandezza del radar e del contachilometri digitale', LEG.scale.map((k) => [String(k), Math.round(k * 100) + ' %'])],
  ];
  let dopo = vicino;
  for (const [k, nome, aria, opz] of VOCI) {
    const l = document.createElement('label'); l.className = 'kbtn qsel'; l.textContent = nome + ' ';
    const s = document.createElement('select'); s.id = 'leg_' + k; s.setAttribute('aria-label', aria);
    for (const [v, t] of opz) { const o = document.createElement('option'); o.value = v; o.textContent = t; s.appendChild(o); }
    s.value = String(S[k]);
    s.addEventListener('change', () => { S[k] = k === 'scala' ? +s.value : s.value; S = legScelte(S); salva(); });
    l.appendChild(s);
    if (dopo && dopo.parentNode) { dopo.parentNode.insertBefore(l, dopo.nextSibling); dopo = l; }
  }
  applica();
  window.NightLeggibilita = { get scelte() { return Object.assign({}, S); }, metti(k, v) { S[k] = v; S = legScelte(S); salva(); const s = $('leg_' + k); if (s) s.value = String(S[k]); }, tela: tach };
})();

if (typeof module !== 'undefined') module.exports = { LEG, legLimite, legGiri, legScelte };
