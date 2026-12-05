// ============================================================================
//  Night Run · Lingue (v0.241): italiano (di serie), inglese e portoghese.
//  Secondo script della pagina, subito dopo leggero.js. In italiano non fa niente: il gioco resta com'è.
//  Con un'altra lingua carica il dizionario lingue/<lingua>.js (NR_LINGUA_DATI[lingua]) e traduce:
//   · le scritte della pagina (textContent, innerText, testi nuovi messi con innerHTML, anche nel telefono
//     in Shadow DOM) e gli attributi title, placeholder, aria-label, alt;
//   · le scritte disegnate (fillText, strokeText, Street2D.text a pixel: lì solo maiuscole senza accenti).
//  Il dizionario è «frase italiana → traduzione». Le frasi coi numeri dentro si scrivono una volta sola coi segnaposto:
//  «tra {0} km» → «in {0} km» vale per tutti i numeri. Quello che non è nel dizionario resta in italiano.
//  Scelta: alla prima apertura una schermata con le tre lingue (mai nelle prove automatiche), poi
//  localStorage nr_lingua; si cambia dalla schermata iniziale o da Impostazioni → Grafica (ricarica la pagina).
//  Prove: ?lingua=en / ?lingua=pt / ?lingua=it; ?lingua=raccogli registra le frasi italiane viste
//  (NightLingua.raccolte()) per sapere cosa manca nei dizionari.
// ============================================================================
(() => {
  const LINGUE = [
    { id: 'it', nome: 'Italiano', invito: 'Scegli la lingua', riavvia: 'Riavvia in italiano', nota: 'Il gioco salva la partita, si riavvia e riprendi da dove eri.', col: ['#1f9d55', '#f4f4f4', '#d33a3a'] },
    // inglese e portoghese (del Brasile) con la bandiera semplificata: a strisce sembrerebbero altre
    { id: 'en', nome: 'English', invito: 'Choose your language', riavvia: 'Restart in English', nota: 'The game saves your progress, restarts and you carry on right where you were.', col: ['#22357a'],
      svg: '<svg viewBox="0 0 60 30" preserveAspectRatio="none"><rect width="60" height="30" fill="#22357a"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#c8323c" stroke-width="2"/><path d="M30 0V30M0 15H60" stroke="#fff" stroke-width="10"/><path d="M30 0V30M0 15H60" stroke="#c8323c" stroke-width="6"/></svg>' },
    { id: 'pt', nome: 'Português', invito: 'Escolha o idioma', riavvia: 'Reiniciar em português', nota: 'O jogo salva a partida, reinicia e você continua de onde parou.', col: ['#1f9d55'],
      svg: '<svg viewBox="0 0 60 42" preserveAspectRatio="none"><rect width="60" height="42" fill="#1f9d55"/><path d="M30 4L56 21L30 38L4 21Z" fill="#f2c230"/><circle cx="30" cy="21" r="10" fill="#22357a"/><path d="M20.5 18.5Q30 16 39.5 22" stroke="#fff" stroke-width="1.6" fill="none"/></svg>' },
  ];
  const ok = (v) => LINGUE.some((l) => l.id === v);
  let qs = null; try { qs = new URLSearchParams(location.search).get('lingua'); } catch (e) { /* niente */ }
  let salvata = null; try { salvata = localStorage.getItem('nr_lingua'); } catch (e) { /* niente memoria */ }
  const raccogli = qs === 'raccogli';
  const lingua = ok(qs) ? qs : ok(salvata) ? salvata : 'it';
  const auto = typeof navigator !== 'undefined' && navigator.webdriver;
  document.documentElement.lang = lingua;

  const scegli = (id) => {
    try { localStorage.setItem('nr_lingua', id); } catch (e) { /* niente memoria */ }
    if (id !== lingua || ok(qs)) {
      try { const u = new URL(location.href); u.searchParams.delete('lingua'); location.replace(u.href); } catch (e) { location.reload(); }
      return true;
    }
    return false;
  };
  // Cambio di lingua a partita in corso (Impostazioni → Lingua, v0.248): salva, ricarica e riprende da dove eri,
  // senza sigla né schermata iniziale (`sessionStorage` `nr_riprendi`, letto da `index.html` all'avvio).
  const cambia = (id) => {
    if (!ok(id) || id === lingua) return 'uguale';
    const nr = window.nightRun, g = nr && nr.game;
    if (g && g.inside) return 'locale';                          // dentro un locale no: prima si esce
    const inGioco = (() => { const gt = document.getElementById('gate'); return !!(gt && (gt.hidden || gt.classList.contains('out'))); })();
    try { if (nr && nr.save) nr.save(); } catch (e) { /* si va avanti */ }
    if (inGioco && g && g.s && g.s.vg && g.s.vg.prologo) { try { sessionStorage.setItem('nr_riprendi', '1'); } catch (e) { /* niente */ } }
    window.__nrRiavvia = true;                                   // il gioco non risalva mentre la pagina si chiude (riavvia.js)
    scegli(id);
    return 'ok';
  };
  // La scelta della lingua prende i tasti prima di tutti (anche della sigla, che aspetta il primo tasto):
  // l'ascoltatore si registra subito, al caricamento, e passa i tasti alla finestra quando è aperta.
  let guardia = null;
  for (const t of ['keydown', 'keyup']) window.addEventListener(t, (e) => { if (guardia) guardia(e); }, true);

  // ------------------------------------------------------------ la traduzione
  const D = (window.NR_LINGUA_DATI = window.NR_LINGUA_DATI || {});
  const attiva = lingua !== 'it' || raccogli;
  let esatte = null, modelli = null, maiusc = null, fatte = null, testi = null;
  const cache = new Map(), visti = new Set(), mancano = new Set();
  const NUM = /\d+(?:[.,']\d+)*/g;
  const pulisci = (s) => s.replace(/\s+/g, ' ').trim();
  const senzaAccenti = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  function prepara() {
    esatte = new Map(); modelli = new Map(); maiusc = new Map(); fatte = new Set(); testi = [];
    const d = D[lingua] || {};
    for (const k in d) {
      const kk = pulisci(k), v = d[k];
      if (kk.includes('{t}')) {   // {t} = un pezzo di testo qualunque (un nome), tradotto a sua volta se si può
        // un {t} in fondo può essere vuoto (le frasi che aggiungono un pezzo solo a volte: «danni al 14 %» e «danni al 14 % · …»)
        const re = new RegExp('^' + kk.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{t\}$/, '(.*?)').replace(/\{t\}/g, '(.+?)').replace(/\{(\d+)\}/g, '(\\d+(?:[.,\']\\d+)*)') + '$');
        // filtro rapido: la parte fissa più lunga deve esserci (con tante frasi le espressioni costano)
        const lit = kk.split(/\{(?:t|\d+)\}/).sort((x, y) => y.length - x.length)[0] || '';
        testi.push([re, kk, v, lit]); continue;
      }
      if (kk.includes('{0}')) modelli.set(kk, v); else esatte.set(kk, v);
      const up = kk.toUpperCase();
      if (!maiusc.has(up)) maiusc.set(up, v.toUpperCase());
      { const f = pulisci(v).replace(/\{\d+\}/g, '{n}').replace(NUM, '{n}'); fatte.add(f); fatte.add(f.toUpperCase()); }   // già tradotte: non si toccano e non «mancano»
    }
  }
  function cerca(k) {
    let v = esatte.get(k);
    if (v != null) return v;
    if (k.length > 1 && k === k.toUpperCase() && /[A-Z]/.test(k)) { v = maiusc.get(k); if (v != null) return v; }
    // prima la frase coi soli numeri (più precisa), poi i modelli con {t}
    if (/\d/.test(k)) {
      const nums = []; let i = 0;
      const mod = k.replace(NUM, (m) => { nums.push(m); return '{' + (i++) + '}'; });
      v = modelli.get(mod);
      if (v == null && mod === mod.toUpperCase()) v = maiusc.get(mod);
      if (v != null) return v.replace(/\{(\d+)\}/g, (m, n) => nums[+n] != null ? nums[+n] : m);
    }
    return conTesto(k);
  }
  function conTesto(k) {
    for (const [re, kk, v, lit] of testi) {
      if (lit && !k.includes(lit)) continue;
      const m = re.exec(k); if (!m) continue;
      const ord = [...kk.matchAll(/\{(t|\d+)\}/g)].map((x) => x[1]);
      const tt = [], nn = {};
      ord.forEach((o, i) => { if (o === 't') tt.push(m[i + 1]); else nn[o] = m[i + 1]; });
      let j = 0, lungo = false;
      // un {t} è un nome: se è una frase lunga che non si sa tradurre, il modello non è quello giusto
      // («{t} per {t}» non deve prendere qualunque frase con dentro un «per»)
      const r = v.replace(/\{(t|\d+)\}/g, (x, o) => { if (o !== 't') return nn[o] != null ? nn[o] : x; const p = tt[j++]; if (!p) return ''; const c = cerca(p); if (c == null && p.length > 40) lungo = true; return c != null ? c : p; });
      if (lungo || r === k) continue;   // non ha tradotto niente: magari un altro modello sì
      return r;
    }
    return null;
  }
  function tr(s) {
    if (!attiva || s == null) return s;
    s = String(s);
    if (s.length < 2 || s.length > 600) return s;
    const c = cache.get(s);
    if (c !== undefined) return c;
    const k = pulisci(s);
    let out = s;
    if (k && /[A-Za-zÀ-ú]/.test(k)) {
      if (raccogli) visti.add(k.replace(NUM, (m, o) => '{n}'));
      else {
        if (!esatte) prepara();
        const v = cerca(k);
        if (v != null) { const a = s.match(/^\s*/)[0], b = s.match(/\s*$/)[0]; out = a + v + b; }
        else if (mancano.size < 5000) { const kn = k.replace(NUM, '{n}'); if (!fatte.has(kn)) mancano.add(kn); }
      }
    }
    if (cache.size > 6000) cache.clear();
    cache.set(s, out);
    return out;
  }
  // per le scritte a pixel (solo maiuscole ASCII)
  const trPixel = (s) => { const t = tr(s); return t === s ? s : senzaAccenti(t); };

  window.NightLingua = {
    lingua, LINGUE, tr, trPixel, scegli, cambia, apri: () => apri(), panel: () => pannello(),
    raccolte: () => [...visti].sort(),
    mancanti: () => [...mancano].sort(),   // le frasi viste che il dizionario non ha (per completarlo)
    get attiva() { return attiva; },
  };
  window.T = tr;   // per chi scrive testi nuovi: T('frase') la traduce se c'è

  // avviso breve con la striscia del gioco se c'è
  const avvisa = (t) => { try { const g = window.nightRun && window.nightRun.game; if (g && g.say) g.say(t); else alert(tr(t)); } catch (e) { /* niente */ } };
  // il riquadro di Impostazioni → Lingua: tre bandiere, poi la conferma scritta nella lingua scelta
  const LCSS = `.nl-pan{display:grid;gap:10px}.nl-row{display:flex;flex-wrap:wrap;gap:10px}
.nl-b{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px 14px;min-width:170px;background:rgba(10,12,22,.6);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1);font:600 15px/1.2 "Barlow Semi Condensed",system-ui,sans-serif;color:#e8dcc0}
.nl-b:hover,.nl-b:focus-visible{box-shadow:inset 0 0 0 2px rgba(255,179,71,.7)}.nl-b.on{box-shadow:inset 0 0 0 2px #7cf0a0}.nl-b.sel{box-shadow:inset 0 0 0 2px #ffb347;background:rgba(40,30,12,.75)}
.nl-b i{display:block;width:36px;height:22px;flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.6)}.nl-b i svg{display:block;width:100%;height:100%}.nl-b small{display:block;font-size:11px;color:#9fd8a8;font-weight:500}
.nl-ok{display:grid;gap:8px;padding:10px 12px;background:rgba(40,30,12,.55);box-shadow:inset 0 0 0 1px rgba(255,179,71,.45)}.nl-ok[hidden]{display:none}.nl-ok p{margin:0;font:500 14px/1.35 "Barlow Semi Condensed",system-ui,sans-serif;color:#f2ead8}
.nl-ok .nl-az{display:flex;gap:8px;flex-wrap:wrap}`;
  function pannello() {
    if (!document.getElementById('nl-css')) { const st = document.createElement('style'); st.id = 'nl-css'; st.textContent = LCSS; document.head.appendChild(st); }
    const w = document.createElement('div'); w.className = 'nl-pan';
    const p = document.createElement('p'); p.className = 'hint';
    p.textContent = 'Scegli la lingua: il gioco salva la partita, si riavvia e ti rimette dove eri.';
    const row = document.createElement('div'); row.className = 'nl-row';
    const conf = document.createElement('div'); conf.className = 'nl-ok'; conf.hidden = true; conf.setAttribute('translate', 'no');
    const cp = document.createElement('p'), az = document.createElement('div'); az.className = 'nl-az';
    const si = document.createElement('button'); si.type = 'button'; si.className = 'kbtn';
    const no = document.createElement('button'); no.type = 'button'; no.className = 'kbtn'; no.textContent = '✕';
    az.append(si, no); conf.append(cp, az);
    let scelta = null;
    const btn = LINGUE.map((l) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'nl-b' + (l.id === lingua ? ' on' : ''); b.setAttribute('translate', 'no');
      b.dataset.lingua = l.id;
      const band = l.svg || '<svg viewBox="0 0 3 2" preserveAspectRatio="none">' + l.col.map((c, k) => '<rect x="' + k + '" width="1" height="2" fill="' + c + '"/>').join('') + '</svg>';
      b.innerHTML = `<i>${band}</i><span>${l.nome}${l.id === lingua ? '<small>✓</small>' : ''}</span>`;
      b.addEventListener('click', () => {
        if (l.id === lingua) { scelta = null; conf.hidden = true; btn.forEach((x) => x.classList.remove('sel')); return; }
        scelta = l.id; btn.forEach((x) => x.classList.toggle('sel', x === b));
        cp.textContent = l.nota || ''; si.textContent = '↻ ' + (l.riavvia || l.nome); conf.hidden = false;
        setTimeout(() => si.focus({ preventScroll: true }), 20);
      });
      row.appendChild(b); return b;
    });
    si.addEventListener('click', () => {
      if (!scelta) return;
      if (cambia(scelta) === 'locale') { conf.hidden = true; avvisa('Esci prima dal locale: la lingua si cambia in strada.'); }
    });
    no.addEventListener('click', () => { scelta = null; conf.hidden = true; btn.forEach((x) => x.classList.remove('sel')); });
    w.append(p, row, conf);
    return w;
  }

  if (!attiva) { dopo(); return; }

  // il dizionario della lingua, prima degli altri script
  if (!raccogli) document.write('<script src="lingue/' + lingua + '.js"><\/script>');

  // ------------------------------------------------------------ la pagina
  const def = (proto, name, make) => {
    const d = proto && Object.getOwnPropertyDescriptor(proto, name);
    if (!d || !d.set || !d.get || !d.configurable) return;
    Object.defineProperty(proto, name, { configurable: true, enumerable: d.enumerable, get: d.get, set: make(d.set) });
  };
  def(Node.prototype, 'textContent', (set) => function (v) { set.call(this, this.nodeType === 1 && v != null && this.nodeName !== 'STYLE' && this.nodeName !== 'SCRIPT' ? tr(v) : v); });
  def(HTMLElement.prototype, 'innerText', (set) => function (v) { set.call(this, v != null ? tr(v) : v); });
  const ATTR = /^(title|placeholder|aria-label|alt)$/;
  const sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) { return sa.call(this, n, ATTR.test(n) && v != null ? tr(v) : v); };

  const SALTA = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1 };
  function nodo(n) {
    if (n.nodeType === 3) {
      const p = n.parentNode;
      if (p && SALTA[p.nodeName]) return;
      const d = n.data; if (d.length < 2) return;
      const t = tr(d); if (t !== d) n.data = t;
    } else if (n.nodeType === 1) {
      if (SALTA[n.nodeName] || n.translate === false) return;
      for (const a of ['title', 'placeholder', 'aria-label', 'alt']) {
        const v = n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) sa.call(n, a, t); }
      }
      if (n.nodeName === 'INPUT' && (n.type === 'button' || n.type === 'submit') && n.value) { const t = tr(n.value); if (t !== n.value) n.value = t; }
      for (let c = n.firstChild; c; c = c.nextSibling) nodo(c);
      if (n.shadowRoot) guarda(n.shadowRoot);
    } else if (n.nodeType === 11) {
      for (let c = n.firstChild; c; c = c.nextSibling) nodo(c);
    }
  }
  const obs = new MutationObserver((lista) => {
    for (const m of lista) {
      if (m.type === 'childList') for (const n of m.addedNodes) nodo(n);
      else if (m.type === 'characterData') nodo(m.target);
      else if (m.type === 'attributes' && m.target.nodeType === 1) {
        const v = m.target.getAttribute(m.attributeName); if (v) { const t = tr(v); if (t !== v) sa.call(m.target, m.attributeName, t); }
      }
    }
  });
  const OPZ = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label', 'alt'] };
  const guardati = new WeakSet();
  function guarda(radice) { if (guardati.has(radice)) return; guardati.add(radice); obs.observe(radice, OPZ); nodo(radice); }
  const ash = Element.prototype.attachShadow;
  if (ash) Element.prototype.attachShadow = function (o) { const r = ash.call(this, o); try { guarda(r); } catch (e) { /* niente */ } return r; };
  obs.observe(document.documentElement, OPZ);

  // ------------------------------------------------------------ le scritte disegnate
  const C2 = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (C2) for (const f of ['fillText', 'strokeText', 'measureText']) {
    const o = C2[f]; C2[f] = function (s, ...r) { return o.call(this, typeof s === 'string' ? tr(s) : s, ...r); };
  }
  document.addEventListener('DOMContentLoaded', () => {
    nodo(document.body);
    try {
      if (typeof Street2D !== 'undefined' && Street2D.prototype.text) {
        const o = Street2D.prototype.text;
        Street2D.prototype.text = function (g, s, ...r) { return o.call(this, g, typeof s === 'string' ? trPixel(s) : s, ...r); };
      }
    } catch (e) { /* niente */ }
  });
  dopo();

  // ------------------------------------------------------------ la scelta: prima apertura, schermata iniziale, impostazioni
  function apri() {
    if (document.getElementById('nrLingua')) return;
    const ov = document.createElement('div'); ov.id = 'nrLingua'; ov.translate = false;
    const st = document.createElement('style');
    st.textContent = `#nrLingua{position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#1b1630,#07060c 70%);color:#f3eee6;font:16px/1.3 system-ui,sans-serif}
#nrLingua .nl-box{display:flex;flex-direction:column;align-items:center;gap:22px;padding:24px}
#nrLingua h1{margin:0;font:400 46px/1 "Pixelify Sans","Silkscreen",monospace;letter-spacing:2px;color:#ffcf5a;text-shadow:0 0 18px #ff8a3c88}
#nrLingua .nl-inv{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:60px;color:#bfb6d0;font-size:15px}
#nrLingua .nl-inv b{color:#fff;font-size:18px;font-weight:600}
#nrLingua .nl-row{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}
#nrLingua button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:10px;width:170px;padding:18px 10px 14px;background:#191527;border:2px solid #3b3354;box-shadow:0 4px 0 #000}
#nrLingua button:hover,#nrLingua button:focus-visible,#nrLingua button.on{border-color:#ffcf5a;background:#241d38;transform:translateY(-2px)}
#nrLingua .nl-band{display:flex;width:84px;height:54px;border:2px solid #000}
#nrLingua .nl-band i{flex:1}
#nrLingua .nl-band svg{width:100%;height:100%;display:block}
#nrLingua .nl-nome{font:600 20px/1 system-ui,sans-serif}
#nrLingua .nl-tasto{font:12px/1 monospace;color:#8f86a6}`;
    ov.appendChild(st);
    const box = document.createElement('div'); box.className = 'nl-box';
    box.innerHTML = '<h1>NIGHT RUN</h1><div class="nl-inv"></div><div class="nl-row"></div>';
    const inv = box.querySelector('.nl-inv'), row = box.querySelector('.nl-row');
    // l'invito nelle tre lingue
    for (const l of LINGUE) { const e = document.createElement(l.id === lingua ? 'b' : 'span'); e.textContent = l.invito; inv.appendChild(e); }
    let sel = Math.max(0, LINGUE.findIndex((l) => l.id === lingua));
    const btn = LINGUE.map((l, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.lingua = l.id;
      b.innerHTML = '<span class="nl-band">' + (l.svg || l.col.map((c) => '<i style="background:' + c + '"></i>').join('')) + '</span><span class="nl-nome"></span><span class="nl-tasto"></span>';
      b.querySelector('.nl-nome').textContent = l.nome; b.querySelector('.nl-tasto').textContent = String(i + 1);
      b.addEventListener('click', (e) => { e.stopPropagation(); fatto(l.id); });
      b.addEventListener('mouseenter', () => { sel = i; segna(); });
      row.appendChild(b); return b;
    });
    const segna = () => btn.forEach((b, i) => b.classList.toggle('on', i === sel));
    segna();
    ov.appendChild(box);
    const tasti = (e) => {
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.type !== 'keydown') return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { sel = (sel + LINGUE.length - 1) % LINGUE.length; segna(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Tab') { sel = (sel + 1) % LINGUE.length; segna(); }
      else if (e.key === 'Enter' || e.key === ' ') fatto(LINGUE[sel].id);
      else if (/^[1-3]$/.test(e.key)) fatto(LINGUE[+e.key - 1].id);
      else if (e.key === 'Escape' && salvata) chiudi();
    };
    const gesti = (e) => { if (!ov.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } };
    function chiudi() {
      guardia = null;
      for (const t of ['pointerdown', 'mousedown', 'touchstart']) window.removeEventListener(t, gesti, true);
      ov.remove();
    }
    function fatto(id) { if (!scegli(id)) chiudi(); }
    guardia = tasti;
    for (const t of ['pointerdown', 'mousedown', 'touchstart']) window.addEventListener(t, gesti, true);
    (document.body || document.documentElement).appendChild(ov);
    setTimeout(() => btn[sel].focus({ preventScroll: true }), 30);
  }

  function dopo() {
    // prima apertura: si sceglie la lingua (mai nelle prove automatiche né con ?lingua=)
    if (!salvata && !qs && !auto) {
      if (document.body) apri(); else document.addEventListener('DOMContentLoaded', apri, { once: true });
    }
    document.addEventListener('DOMContentLoaded', () => {
      // Impostazioni → Grafica → Lingua
      const s = document.getElementById('linguaSel');
      if (s) {
        s.value = lingua;
        s.addEventListener('change', () => {
          if (cambia(s.value) === 'locale') { s.value = lingua; avvisa('Esci prima dal locale: la lingua si cambia in strada.'); }
        });
      }
    });
  }
})();
