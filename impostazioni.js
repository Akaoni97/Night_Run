// Impostazioni premium (v0.261, chiesto da Nico): il menu Impostazioni (menu.js) con le sottoschede a banner, una testata
// illustrata per ogni sottoscheda, riquadri a card con l'icona e ogni regolazione su una riga grande e leggibile
// (icona, nome, cosa fa, scelta a destra). Non cambia nessun controllo: stessi id, stessi ascoltatori. Aggiunge solo
// pezzi di contorno (icone, descrizioni) e lo stile. Vale con Street Racing, Street Premium e GT Notturno; con Racing
// pixel (menu_pixel.css) e Classico le aggiunte sono nascoste e resta tutto com'era.
// Le regolazioni nuove che arrivano dopo (Prestazioni ridisegna il suo riquadro) si sistemano da sole (MutationObserver).

// icone a tratto 24×24 (stroke = currentColor)
const IMP_ICO = {
  grafica: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M7 12l3-3 2 2 3-4 2 3"/>',
  audio: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
  comandi: '<rect x="2.5" y="7" width="19" height="10" rx="2"/><path d="M6 10.5h1M9 10.5h1M12 10.5h1M15 10.5h1M18 10.5h0M7 13.5h10"/>',
  guida: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3v6.8M3.6 14.5l6.4-1.6M20.4 14.5L14 12.9"/>',
  lingua: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  qualita: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>',
  ora: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  meteo: '<path d="M7 17a4 4 0 01-.4-8 5.5 5.5 0 0110.6 1.5A3.3 3.3 0 0117 17z"/><path d="M9 20l-1 2M13 20l-1 2M17 20l-1 2"/>',
  fps: '<path d="M4 18a8 8 0 1116 0"/><path d="M12 18l4-6"/><circle cx="12" cy="18" r="1.3"/>',
  pausa: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  quadro: '<rect x="3" y="5" width="18" height="13" rx="3"/><path d="M7 14a5 5 0 0110 0"/><path d="M12 14l2.5-3"/>',
  tach: '<path d="M3 16a9 9 0 0118 0"/><path d="M7 16h1M16 16h1M12 8v1"/><path d="M12 16l3.5-4.5"/>',
  pulsanti: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-5"/><circle cx="15.5" cy="14" r="2.6"/><path d="M6 12h4M6 15h4"/>',
  barra: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6 6.5h4"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/><circle cx="15.5" cy="9" r="1"/>',
  fumetto: '<path d="M4 5h16v10H9l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  verso: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><ellipse cx="12" cy="15.5" rx="2" ry="2.4"/>',
  pensiero: '<path d="M7 14a4 4 0 01.5-8 5 5 0 019.3 1A3.5 3.5 0 0116.5 14z"/><circle cx="8" cy="18" r="1.4"/><circle cx="5" cy="21" r=".9"/>',
  preset: '<path d="M5 3v4M3 5h4M18 15v6M15 18h6"/><path d="M14 4l1.4 3.6L19 9l-3.6 1.4L14 14l-1.4-3.6L9 9l3.6-1.4z"/>',
  densita: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  bagliore: '<circle cx="12" cy="12" r="3"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4"/>',
  lampione: '<path d="M8 21h8M12 21V7a3 3 0 013-3h3"/><path d="M15.5 4.5L20 7h-5z"/><path d="M17 10l1 3M19.5 9.5l2 2"/>',
  vita: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
  passanti: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6l-3 8M12 13l3 8M8 10l4-2 4 3"/>',
  gomme: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  cambio: '<circle cx="6" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v10M12 7v10M18 7v5H6"/>',
  frizione: '<path d="M8 4h8l-1 9H9z"/><path d="M12 13v5M8 20h8"/>',
  doppietta: '<path d="M4 14l4-4 4 4 4-4 4 4"/><path d="M4 19h16"/>',
  auto: '<path d="M3 15l2-5a2 2 0 012-1.5h10A2 2 0 0119 10l2 5v3H3z"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/><path d="M9 5h6M12 3v3"/>',
  trazione: '<path d="M4 20c4-1 5-6 8-6s4 5 8 6"/><path d="M12 4v7M9 8l3 3 3-3"/>',
  lampadina: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
  volume: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 010 6"/>',
  musica: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  orecchio: '<path d="M7 9a5 5 0 0110 0c0 3-3 4-3 7a3 3 0 01-6 0"/><path d="M10 10a2 2 0 014 0"/>',
  campioni: '<path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4"/>',
  tastiera: '<rect x="2.5" y="7" width="19" height="10" rx="2"/><path d="M6 10.5h1M9 10.5h1M12 10.5h1M15 10.5h1M7 13.5h10"/>',
  joystick: '<path d="M6 9h12a4 4 0 014 4v1a4 4 0 01-7 2.6L14 16h-4l-1 .6A4 4 0 012 14v-1a4 4 0 014-4z"/><path d="M7 12v3M5.5 13.5h3"/><circle cx="16" cy="12.5" r=".8"/><circle cx="18" cy="14.5" r=".8"/>',
  scorciatoie: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  elenco: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="5" cy="6" r="1.2"/><circle cx="5" cy="12" r="1.2"/><circle cx="5" cy="18" r="1.2"/>',
  stile: '<path d="M12 3a9 9 0 100 18c1 0 1.5-.8 1.5-1.6 0-1.4-1.5-1.6-1.5-3 0-1 .8-1.4 1.8-1.4H17a4 4 0 004-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  ingranaggio: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
};

// le sottoschede: icona, colore, riga sotto il nome, testo della testata
const IMP_SUB = {
  grafica: ['grafica', '#5fd0ff', 'Qualità, mondo, schermo', 'Come appare la notte: qualità del disegno, ora e meteo, strumenti a schermo e stile dei pannelli.'],
  audio: ['audio', '#ff6ec7', 'Volumi, ascolto, campioni', 'Il motore, la radio e da dove li senti. Qui carichi anche i tuoi campioni audio.'],
  comandi: ['comandi', '#ffb347', 'Tastiera, pad, volante', 'Scegli i tuoi tasti, collega joystick, volante e pedali. Sotto, tutti i comandi di serie.'],
  guida: ['guida', '#6ff0a0', 'Cambio e aiuti', 'Quanto ti aiuta l\'auto: cambio, frizione, doppietta, controllo di trazione e guida automatica.'],
  lingua: ['lingua', '#c79bff', 'Italiano · English · Português', 'La lingua di tutto il gioco. Cambiandola la pagina si ricarica e riparti da dove eri.'],
};

// ogni regolazione: icona e una riga che dice cosa fa (chiave = id del controllo, o «pr_» + data-k per Prestazioni)
const IMP_VOCI = {
  linguaSel: ['lingua', 'La lingua di menu, telefono, storia e scritte'],
  q3d: ['qualita', 'Alta è la più bella; leggera serve per provare da telefono'],
  clockSel: ['ora', 'Dinamica segue il viaggio, oppure fissa l\'ora che vuoi'],
  meteoSel: ['meteo', 'Dinamico secondo il paesaggio, o un tempo fisso (tasto K)'],
  fpsSel: ['fps', 'Mostra i fotogrammi al secondo in un angolo'],
  pausaSel: ['pausa', 'Il gioco si ferma quando passi a un\'altra finestra'],
  hudModeSel: ['quadro', 'Essenziale mostra solo l\'indispensabile, Meccanico tutti gli strumenti'],
  leg_tach: ['tach', 'Velocità, marcia e giri sotto l\'auto, i quadranti o tutti e due'],
  leg_btn: ['pulsanti', 'I pulsanti in alto a sinistra: icone piccole o con le scritte'],
  leg_radio: ['radio', 'La radio si fa piccola quando non la tocchi, o resta grande'],
  leg_barra: ['barra', 'Quali pulsanti stanno nella barra in alto'],
  leg_scala: ['radar', 'Quanto sono grandi il radar e il contachilometri digitale'],
  animeSel: ['fumetto', 'SCREEECH! e BOOM! sulla strada, e il lampo delle cambiate perfette'],
  reaSel: ['verso', 'Le vignette con i versi del pilota quando l\'auto spinge'],
  pensSel: ['pensiero', 'I pensieri del protagonista in basso: tutti, solo la storia o spenti'],
  pr_preset: ['preset', 'Una scelta pronta: se il gioco scatta, prova Fluida'],
  pr_densita: ['densita', 'Doppia è in alta definizione, normale è più veloce'],
  pr_bagliore: ['bagliore', 'L\'alone morbido intorno a fari, insegne e lampioni'],
  pr_luci: ['lampione', 'Coni dei lampioni e luce dei fari di notte'],
  pr_vita: ['vita', 'Foglie, cartacce, falene, stormi e fuochi d\'artificio'],
  pr_passanti: ['passanti', 'Gente sui marciapiedi disegnata a pixel come il protagonista'],
  pr_gomme: ['gomme', 'Fianco che gira, battistrada, gomma bagnata che luccica'],
  pr_fps: ['film', 'Un tetto ai fotogrammi per scaldare meno il computer'],
  nrFont: ['stile', 'Il carattere dei testi di menu, pannelli e telefono'],
  vol: ['volume', 'Il volume di tutto il gioco'],
  radioVol: ['musica', 'Il volume della radio rispetto al motore'],
  smpStock: ['campioni', 'La Supra con i campioni di serie'],
  tBox: ['cambio', 'Le marce le cambia l\'auto: tu usi la leva P R N D S'],
  tAuto: ['frizione', 'Partenze e cambiate senza toccare la frizione'],
  tRev: ['doppietta', 'In scalata il motore dà un colpo di gas da solo'],
  tLane: ['auto', 'AUTO 1: dopo 5 secondi senza tasti guida lei'],
  tTc: ['trazione', 'Toglie potenza quando le ruote slittano'],
  tPops: ['campioni', ''],
  suggSel: ['lampadina', 'I consigli dei primi minuti, uno alla volta'],
};
// icona dei riquadri, dal primo controllo che contengono
const IMP_PANNELLO = { q3d: 'qualita', hudModeSel: 'quadro', animeSel: 'fumetto', pr_preset: 'densita', nrFont: 'stile', vol: 'volume', smpIn: 'campioni', smpDir: 'campioni', tBox: 'cambio' };

(function impostazioniPremium() {
  if (typeof document === 'undefined') return;
  const svg = (k, cls) => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IMP_ICO[k] || IMP_ICO.ingranaggio}</svg>`;
  const chiave = (el) => el ? (el.id || (el.dataset && el.dataset.k ? 'pr_' + el.dataset.k : '')) : '';
  // skyline della testata (sagome di palazzi, finestre accese e un'antenna): disegnata una volta, in SVG
  const SKY = (() => {
    let x = 0, p = 'M0 120', w = '', r = 7;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    while (x < 1200) {
      const bw = 26 + rnd() * 54, bh = 26 + rnd() * 70;
      p += ` L${x.toFixed(0)} ${(120 - bh).toFixed(0)} L${(x + bw).toFixed(0)} ${(120 - bh).toFixed(0)}`;
      for (let i = 0; i < 4; i++) if (rnd() < 0.35) w += `<rect x="${(x + 5 + rnd() * (bw - 10)).toFixed(0)}" y="${(124 - bh + rnd() * (bh - 12)).toFixed(0)}" width="3" height="3"/>`;
      if (rnd() < 0.12) p += ` L${(x + bw / 2).toFixed(0)} ${(120 - bh).toFixed(0)} L${(x + bw / 2).toFixed(0)} ${(92 - bh).toFixed(0)} L${(x + bw / 2 + 1).toFixed(0)} ${(120 - bh).toFixed(0)}`;
      x += bw + rnd() * 6;
    }
    return `<svg class="st-sky" viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${p} L1200 120 Z"/><g class="st-win">${w}</g></svg>`;
  })();

  // una regolazione con la tendina (label.qsel): icona, nome con la riga che spiega, scelta a destra
  function voceQsel(l) {
    if (l.dataset.st) return; const s = l.querySelector('select'); if (!s) return; l.dataset.st = '1';
    const v = IMP_VOCI[chiave(s)] || ['ingranaggio', ''];
    const nome = document.createElement('b'); nome.className = 'st-n';
    for (const n of [...l.childNodes]) if (n !== s && n.nodeType === 3) nome.appendChild(n);   // il testo resta lo stesso nodo (lingua.js lo traduce)
    const t = document.createElement('span'); t.className = 'st-t'; t.appendChild(nome);
    if (v[1]) { const d = document.createElement('small'); d.className = 'st-d'; d.textContent = v[1]; t.appendChild(d); }
    const ic = document.createElement('span'); ic.className = 'st-ico'; ic.innerHTML = svg(v[0], 'st-svg');
    l.insertBefore(t, s); l.insertBefore(ic, t); l.classList.add('st-voce');
  }
  // un interruttore (label.tg): stessa riga, la levetta a destra
  function voceTg(l) {
    if (l.dataset.st) return; const i = l.querySelector('input'); if (!i || i.type !== 'checkbox') return; l.dataset.st = '1';
    const v = IMP_VOCI[i.id] || ['ingranaggio', ''];
    const nome = document.createElement('b'); nome.className = 'st-n';
    for (const n of [...l.childNodes]) if (n !== i && (n.nodeType === 3 || (n.nodeType === 1 && !n.matches('input')))) nome.appendChild(n);
    const t = document.createElement('span'); t.className = 'st-t'; t.appendChild(nome);
    if (v[1]) { const d = document.createElement('small'); d.className = 'st-d'; d.textContent = v[1]; t.appendChild(d); }
    const ic = document.createElement('span'); ic.className = 'st-ico'; ic.innerHTML = svg(v[0], 'st-svg');
    l.insertBefore(ic, l.firstChild); l.insertBefore(t, ic.nextSibling); l.classList.add('st-voce', 'st-sw');
  }
  // un cursore (.field con span, input range e output): riga con icona, nome e valore grande
  function voceRange(f) {
    if (f.dataset.st) return; const r = f.querySelector('input[type=range]'), sp = f.querySelector(':scope > span'); if (!r || !sp) return; f.dataset.st = '1';
    const v = IMP_VOCI[r.id] || ['ingranaggio', ''];
    const head = document.createElement('div'); head.className = 'st-rh';
    const ic = document.createElement('span'); ic.className = 'st-ico'; ic.innerHTML = svg(v[0], 'st-svg');
    const t = document.createElement('span'); t.className = 'st-t'; sp.classList.add('st-n'); t.appendChild(sp);
    if (v[1]) { const d = document.createElement('small'); d.className = 'st-d'; d.textContent = v[1]; t.appendChild(d); }
    head.appendChild(ic); head.appendChild(t); f.insertBefore(head, f.firstChild); f.classList.add('st-range');
    const out = f.querySelector('output'); const tinta = () => { const p = (r.value - r.min) / ((r.max - r.min) || 1) * 100; r.style.setProperty('--st-p', p + '%'); };
    r.addEventListener('input', tinta); tinta(); if (out) out.classList.add('st-out');
  }
  // un pulsante grande (Cambia i tasti, Joystick): card d'azione con icona e freccia
  function azione(b, ico) {
    if (b.dataset.st) return; b.dataset.st = '1'; b.dataset.ico = ico; b.classList.add('st-az');
    const ic = document.createElement('span'); ic.className = 'st-ico'; ic.innerHTML = svg(ico, 'st-svg');
    const fr = document.createElement('span'); fr.className = 'st-fr'; fr.textContent = '›';
    b.insertBefore(ic, b.firstChild); b.appendChild(fr);
  }
  function pannello(pn) {
    if (pn.dataset.st) return; const h = pn.querySelector(':scope > h2'); if (!h) return; pn.dataset.st = '1'; pn.classList.add('st-card');
    let k = 'ingranaggio';
    for (const el of pn.querySelectorAll('select, input')) { const c = chiave(el); if (IMP_PANNELLO[c]) { k = IMP_PANNELLO[c]; break; } }
    const az = pn.querySelector('.st-az'); if (az) k = az.dataset.ico;
    if (pn.closest('.uiprefs') || pn.classList.contains('uiprefs')) k = 'stile';
    if (k === 'ingranaggio') { if (pn.querySelector('.keys')) k = 'elenco'; else if (pn.querySelector('#mapBtn, #fsBtn2')) k = 'scorciatoie'; else if (pn.querySelector('.lng, [data-lingua], .lingua')) k = 'lingua'; }
    const ic = document.createElement('span'); ic.className = 'st-hico'; ic.innerHTML = svg(k, 'st-svg');
    h.insertBefore(ic, h.firstChild);
  }
  function sistema(root) {
    root.querySelectorAll('.gm-subpage[data-sub="comandi"] .panel > button.kbtn:not([id])').forEach((b) => azione(b, /joy|pad|volante/i.test(b.innerHTML) ? 'joystick' : 'tastiera'));
    root.querySelectorAll('.panel').forEach(pannello);
    root.querySelectorAll('label.qsel').forEach(voceQsel);
    root.querySelectorAll('label.tg').forEach(voceTg);
    root.querySelectorAll('.field').forEach(voceRange);
    root.querySelectorAll('.gm-subpage[data-sub="comandi"] .panel > button.kbtn:not([id])').forEach((b) => azione(b, /joy|pad|volante/i.test(b.innerHTML) ? 'joystick' : 'tastiera'));
  }
  // sottoschede e testate
  function banner(wrap) {
    if (wrap.dataset.st) return; wrap.dataset.st = '1'; wrap.classList.add('st-on');
    for (const b of wrap.querySelectorAll('.gm-subs > button')) {
      const id = b.dataset.sub, S = IMP_SUB[id]; if (!S) continue;
      b.style.setProperty('--sc', S[1]); b.classList.add('st-tab');
      const nome = document.createElement('b'); nome.className = 'st-tn'; for (const n of [...b.childNodes]) nome.appendChild(n);
      b.innerHTML = svg(S[0], 'st-tico'); b.appendChild(nome);
      const sm = document.createElement('small'); sm.textContent = S[2]; b.appendChild(sm);
    }
    for (const pg of wrap.querySelectorAll('.gm-subpage')) {
      const id = pg.dataset.sub, S = IMP_SUB[id]; if (!S) continue;
      pg.style.setProperty('--sc', S[1]);
      const b = wrap.querySelector(`.gm-subs > button[data-sub="${id}"] .st-tn`);
      const hero = document.createElement('div'); hero.className = 'st-hero'; hero.setAttribute('aria-hidden', 'true');
      hero.innerHTML = `<div class="st-hero-tx"><span class="st-kick">Impostazioni</span><b class="st-ht"></b><p></p></div>${svg(S[0], 'st-big')}${SKY}<i class="st-road"></i>`;
      hero.querySelector('.st-ht').textContent = b ? b.textContent : id; hero.querySelector('p').textContent = S[3];
      pg.insertBefore(hero, pg.firstChild);
    }
  }
  const css = `
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on{--st-bg:rgba(14,18,28,.72);--st-line:rgba(255,255,255,.08);--st-tx:#eef2fa;--st-mu:#9aa6bc}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;padding:4px 0 12px;margin:0 0 6px;border:0;background:#0b1019;box-shadow:0 14px 14px -10px #0b1019;position:sticky;top:0;z-index:3}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs button.st-tab{position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:12px;align-items:center;text-align:left;padding:14px 16px 13px;min-height:68px;border-radius:14px;clip-path:none;border:1px solid color-mix(in srgb,var(--sc) 22%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--sc) 10%,#0d121c),#0b0f17 70%);color:var(--st-tx);box-shadow:inset 0 1px 0 rgba(255,255,255,.05);text-transform:none;letter-spacing:0;overflow:hidden;transition:transform .15s,border-color .15s,box-shadow .2s}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs button.st-tab::after{content:"";position:absolute;inset:auto 0 0 0;height:3px;background:var(--sc);transform:scaleX(0);transform-origin:left;transition:transform .25s}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs button.st-tab:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--sc) 55%,transparent)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs button.st-tab[aria-selected=true]{background:linear-gradient(135deg,color-mix(in srgb,var(--sc) 34%,#101622),color-mix(in srgb,var(--sc) 8%,#0b0f17) 80%);border-color:color-mix(in srgb,var(--sc) 80%,transparent);box-shadow:0 10px 30px -12px var(--sc),inset 0 1px 0 rgba(255,255,255,.12);color:#fff}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs button.st-tab[aria-selected=true]::after{transform:scaleX(1)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .st-tico{grid-row:1/3;width:30px;height:30px;color:var(--sc);filter:drop-shadow(0 0 8px color-mix(in srgb,var(--sc) 60%,transparent))}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .st-tn{font:700 17px/1.1 var(--f-display,sans-serif);letter-spacing:.06em;text-transform:uppercase}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs small{font:500 12.5px/1.2 var(--f-body,sans-serif);color:var(--st-mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs button[aria-selected=true] small{color:color-mix(in srgb,var(--sc) 35%,#fff)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subpage{gap:18px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hero{position:relative;min-height:150px;border-radius:18px;overflow:hidden;padding:26px 30px;display:flex;align-items:center;border:1px solid color-mix(in srgb,var(--sc) 30%,transparent);background:radial-gradient(120% 140% at 85% 0%,color-mix(in srgb,var(--sc) 38%,transparent),transparent 55%),radial-gradient(80% 120% at 0% 100%,color-mix(in srgb,var(--sc) 14%,transparent),transparent 60%),linear-gradient(180deg,#0d1220,#070a12);box-shadow:0 24px 50px -30px var(--sc)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hero::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 22px,color-mix(in srgb,var(--sc) 9%,transparent) 22px 24px);mask:linear-gradient(90deg,transparent 30%,#000 75%);pointer-events:none}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hero-tx{position:relative;z-index:2;max-width:62%}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-kick{display:inline-block;font:600 11px/1 var(--f-data,monospace);letter-spacing:.28em;text-transform:uppercase;color:var(--sc);padding:5px 9px;border:1px solid color-mix(in srgb,var(--sc) 45%,transparent);border-radius:999px;margin-bottom:10px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-ht{display:block;font:800 40px/1 var(--f-display,sans-serif);letter-spacing:.04em;text-transform:uppercase;color:#fff;text-shadow:0 0 24px color-mix(in srgb,var(--sc) 55%,transparent)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hero p{margin:10px 0 0;font:400 16px/1.45 var(--f-body,sans-serif);color:#c8d0e0}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-big{position:absolute;right:46px;top:50%;width:120px;height:120px;transform:translateY(-58%) rotate(-8deg);color:var(--sc);opacity:.9;stroke-width:1.1;filter:drop-shadow(0 0 18px color-mix(in srgb,var(--sc) 70%,transparent));z-index:1}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-sky{position:absolute;left:0;right:0;bottom:0;width:100%;height:72%;fill:color-mix(in srgb,var(--sc) 10%,#060912);z-index:0;-webkit-mask:linear-gradient(90deg,transparent 42%,#000 78%);mask:linear-gradient(90deg,transparent 42%,#000 78%);filter:drop-shadow(0 -1px 0 color-mix(in srgb,var(--sc) 45%,transparent)) drop-shadow(0 -8px 14px color-mix(in srgb,var(--sc) 20%,transparent))}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-sky .st-win{fill:#ffd99a;opacity:.7}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-road{position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,transparent,var(--sc) 30%,#fff 50%,var(--sc) 70%,transparent);opacity:.7;z-index:2}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card{border-radius:16px;clip-path:none;padding:0 0 14px;background:var(--st-bg);border:1px solid var(--st-line);box-shadow:0 18px 40px -28px #000,inset 0 1px 0 rgba(255,255,255,.04);overflow:hidden}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card>h2{display:flex;align-items:center;gap:12px;margin:0 0 6px;padding:14px 18px;font:700 18px/1.1 var(--f-display,sans-serif);letter-spacing:.07em;text-transform:uppercase;color:#fff;background:linear-gradient(90deg,color-mix(in srgb,var(--sc) 16%,transparent),transparent 70%);border-bottom:1px solid var(--st-line);flex-basis:100%;justify-content:flex-start;text-align:left}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card>h2>:not(.st-hico){margin-left:auto}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card>h2::before{display:none}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hico{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;flex:none;background:color-mix(in srgb,var(--sc) 18%,transparent);color:var(--sc);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--sc) 40%,transparent)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hico .st-svg{width:20px;height:20px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card>:not(h2){margin-left:16px;margin-right:16px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card.gm-row,:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .gm-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(400px,1fr));gap:8px;align-items:stretch}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card.gm-row>h2{grid-column:1/-1;margin-left:0;margin-right:0}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .toggles{display:grid;grid-template-columns:repeat(auto-fill,minmax(400px,1fr));gap:8px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-voce{display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:14px;min-height:62px;margin:0;padding:10px 14px;border-radius:12px;clip-path:none;border:1px solid rgba(255,255,255,.06);background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,.012));color:var(--st-tx);text-transform:none;letter-spacing:0;font:inherit;text-align:left;justify-items:start;cursor:pointer;transition:border-color .15s,background .15s;box-shadow:none}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-voce:hover{border-color:color-mix(in srgb,var(--sc) 45%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--sc) 9%,transparent),rgba(255,255,255,.012))}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-voce[hidden]{display:none}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-ico{display:grid;place-items:center;width:40px;height:40px;border-radius:11px;background:rgba(255,255,255,.05);color:var(--sc);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-ico .st-svg{width:22px;height:22px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-t{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;text-align:left;justify-self:stretch}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-n{font:600 16px/1.2 var(--f-body,sans-serif);letter-spacing:.01em;color:#fff;text-transform:none}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-d{font:400 13px/1.3 var(--f-body,sans-serif);color:var(--st-mu);letter-spacing:0;text-transform:none}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-voce select{justify-self:end;min-width:150px;max-width:230px;height:38px;padding:0 34px 0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#0a0e16 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23cfd8e8' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 12px center/12px 8px;-webkit-appearance:none;appearance:none;color:#fff;font:600 14px/1 var(--f-body,sans-serif);cursor:pointer}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-voce select:focus-visible{outline:2px solid var(--sc);outline-offset:2px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-voce select option{background:#0d1220;color:#fff}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-sw input{order:3;justify-self:end;width:46px;height:26px;border-radius:999px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-sw input::after{top:4px;left:4px;width:18px;height:18px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-sw input:checked{background:var(--sc);box-shadow:0 0 14px color-mix(in srgb,var(--sc) 55%,transparent)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp label.st-sw input:checked::after{transform:translateX(20px)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-range{display:grid;grid-template-columns:1fr;gap:10px;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.06);background:rgba(255,255,255,.025)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-rh{display:grid;grid-template-columns:40px 1fr;gap:14px;align-items:center}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-range>.vol,:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-range>div:not(.st-rh){display:flex;align-items:center;gap:14px;padding-left:54px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-range input[type=range]{flex:1;-webkit-appearance:none;appearance:none;height:8px;border-radius:999px;background:linear-gradient(90deg,var(--sc) var(--st-p,50%),rgba(255,255,255,.1) var(--st-p,50%));outline:none}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-range input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px color-mix(in srgb,var(--sc) 40%,transparent),0 2px 6px #000;cursor:pointer}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-range input[type=range]::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 0 4px color-mix(in srgb,var(--sc) 40%,transparent)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-out{min-width:56px;text-align:center;padding:6px 10px;border-radius:9px;background:color-mix(in srgb,var(--sc) 16%,#0a0e16);color:#fff;font:700 16px/1 var(--f-data,monospace);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--sc) 40%,transparent)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-range .seg{margin-left:54px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp button.st-az{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:16px;width:100%;min-height:76px;padding:12px 18px;text-align:left;border-radius:14px;clip-path:none;border:1px solid color-mix(in srgb,var(--sc) 30%,transparent);background:linear-gradient(120deg,color-mix(in srgb,var(--sc) 14%,#0d121c),#0b0f17 75%);color:#fff;font:700 18px/1.15 var(--f-display,sans-serif);letter-spacing:.05em;text-transform:uppercase;cursor:pointer;transition:transform .15s,box-shadow .2s}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp button.st-az:hover{transform:translateY(-2px);box-shadow:0 14px 30px -16px var(--sc)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp button.st-az .st-ico{grid-row:1/3;width:44px;height:44px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp button.st-az small{grid-column:2;display:block;margin-top:3px;font:400 13.5px/1.3 var(--f-body,sans-serif);letter-spacing:0;text-transform:none;color:var(--st-mu)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp button.st-az .st-fr{grid-column:3;grid-row:1/3;font:300 34px/1 var(--f-body,sans-serif);color:var(--sc)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .hint{font:400 14px/1.45 var(--f-body,sans-serif);color:var(--st-mu)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card>.gm-row:not(label){gap:10px}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .gm-subpage[data-sub=comandi] .st-card.gm-row{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .gm-subpage[data-sub=comandi] .st-card.gm-row>button{min-height:64px;border-radius:12px;clip-path:none;font:700 15px/1.2 var(--f-display,sans-serif);letter-spacing:.05em}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .gm-subpage[data-sub=comandi] .st-card.gm-row>button small{display:inline-block;margin-top:6px;padding:3px 9px;border-radius:6px;background:#0a0e16;border:1px solid rgba(255,255,255,.18);border-bottom-width:3px;font:700 13px/1 var(--f-data,monospace);color:#fff}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .keys{grid-template-columns:auto 1fr;gap:0;font:400 15px/1.35 var(--f-body,sans-serif);color:#dfe5f0}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .keys>div{padding:9px 6px;border-bottom:1px solid rgba(255,255,255,.05)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .keys>div:nth-child(4n+1),:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .keys>div:nth-child(4n+2){background:rgba(255,255,255,.02)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .keys kbd{min-width:24px;padding:4px 7px;border-radius:6px;background:#0a0e16;border:1px solid rgba(255,255,255,.2);border-bottom-width:3px;color:#fff;font:700 12.5px/1 var(--f-data,monospace);text-align:center}
:root.pixel #gameMenu .gm-imp .st-ico,:root.classico #gameMenu .gm-imp .st-ico,:root.pixel #gameMenu .gm-imp .st-d,:root.classico #gameMenu .gm-imp .st-d,:root.pixel #gameMenu .gm-imp .st-hero,:root.classico #gameMenu .gm-imp .st-hero,:root.pixel #gameMenu .gm-imp .st-hico,:root.classico #gameMenu .gm-imp .st-hico,:root.pixel #gameMenu .gm-imp .st-tico,:root.classico #gameMenu .gm-imp .st-tico,:root.pixel #gameMenu .gm-imp .gm-subs small,:root.classico #gameMenu .gm-imp .gm-subs small,:root.pixel #gameMenu .gm-imp .st-fr,:root.classico #gameMenu .gm-imp .st-fr{display:none!important}
:root.pixel #gameMenu .gm-imp .st-t,:root.classico #gameMenu .gm-imp .st-t,:root.pixel #gameMenu .gm-imp .st-rh,:root.classico #gameMenu .gm-imp .st-rh{display:contents}
:root.pixel #gameMenu .gm-imp .st-n,:root.classico #gameMenu .gm-imp .st-n{font:inherit;color:inherit}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .seg{display:flex;gap:6px;padding:5px;border-radius:12px;background:#080b12;border:1px solid rgba(255,255,255,.08)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .seg button{min-height:40px;border-radius:9px;font:600 14.5px/1 var(--f-body,sans-serif);color:#aeb8ca;transition:background .15s,color .15s}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .seg button:hover{background:rgba(255,255,255,.05);color:#fff}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .seg button[aria-pressed="true"]{background:linear-gradient(180deg,color-mix(in srgb,var(--sc) 90%,#fff),var(--sc));color:#081018;box-shadow:0 6px 18px -8px var(--sc)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card select:not(label.st-voce select){height:42px;padding:0 38px 0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#0a0e16 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23cfd8e8' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 14px center/12px 8px;-webkit-appearance:none;appearance:none;color:#fff;font:600 15px/1 var(--f-body,sans-serif)}
:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .field>span:not(.st-n),:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .lab{font:600 11.5px/1 var(--f-data,monospace);letter-spacing:.2em;color:color-mix(in srgb,var(--sc) 70%,#fff)}
@media (max-width:900px){:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hero{min-height:110px;padding:18px}:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-ht{font-size:28px}:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-big{width:70px;height:70px;right:16px}:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-hero-tx{max-width:75%}:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card.gm-row,:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .gm-row,:root:not(.pixel):not(.classico) #gameMenu .gm-imp .st-card .toggles{grid-template-columns:1fr}:root:not(.pixel):not(.classico) #gameMenu .gm-imp .gm-subs small{display:none}:root:not(.pixel):not(.classico) #gameMenu .gm-imp.st-on .gm-subs{grid-template-columns:repeat(auto-fit,minmax(110px,1fr))}}
@media (prefers-reduced-motion:reduce){:root #gameMenu .gm-imp *{transition:none!important}}
`;
  function avvia() {
    const wrap = document.querySelector('#gameMenu .gm-imp'); if (!wrap) return false;
    if (!document.getElementById('stImpCss')) { const st = document.createElement('style'); st.id = 'stImpCss'; st.textContent = css; document.head.appendChild(st); }
    banner(wrap); sistema(wrap);
    let t = 0; new MutationObserver(() => { if (t) return; t = requestAnimationFrame(() => { t = 0; sistema(wrap); }); }).observe(wrap, { childList: true, subtree: true });
    return true;
  }
  if (!avvia()) document.addEventListener('DOMContentLoaded', avvia, { once: true });
  window.NightImpostazioni = { sistema: () => { const w = document.querySelector('#gameMenu .gm-imp'); if (w) sistema(w); } };
})();

if (typeof window !== 'undefined') Object.assign(window, { IMP_ICO, IMP_SUB, IMP_VOCI });
if (typeof module !== 'undefined') module.exports = { IMP_ICO, IMP_SUB, IMP_VOCI };
