// ============================================================================
//  Night Run · Le classifiche online (dopo casino.js, v0.215)
//  Quattro classifiche aperte a tutti i giocatori: chi è arrivato più lontano (km del Viaggio), la velocità più alta,
//  il miglior 400 m (dalla fisica: sim.best400), la vincita più grossa al Casinò. Ogni giocatore ha un soprannome (niente
//  email, niente account) e un numero suo a caso, salvati in questo computer (localStorage nr_cl). Quando migliora un
//  record, il gioco lo manda da solo (al massimo una volta ogni CL.ogni secondi); l'app Classifiche del telefono mostra
//  le prime CL.quanti e la tua posizione.
//  Il servizio è Supabase (database con le API REST): l'indirizzo e la chiave pubblica («anon», fatta per stare nel gioco)
//  vanno in CL.url e CL.chiave. Finché sono vuoti il gioco funziona come prima e l'app dice «non ancora collegata».
//  La tabella, i limiti dei record possibili e i permessi (si scrive e si legge, non si cambia né si cancella) sono in
//  strumenti/classifiche.sql: guida in docs/CLASSIFICHE.md.
// ============================================================================
const CL = {
  url: '',               // es. 'https://abcdefgh.supabase.co' (Supabase → Project Settings → API → Project URL)
  chiave: '',            // la chiave «anon public» dello stesso posto
  quanti: 20,            // righe per classifica
  ogni: 20,              // secondi minimi tra due invii
  versione: 'v0.215',
};
// le classifiche: id, nome, unità, verso (1 = più alto è meglio, -1 = più basso), limiti del possibile (uguali a quelli del database)
const CL_CAT = [
  { id: 'km', nome: 'Più lontano', unita: 'km', verso: 1, min: 0.5, max: 100000, dec: 1 },
  { id: 'vmax', nome: 'Velocità massima', unita: 'km/h', verso: 1, min: 30, max: 480, dec: 0 },
  { id: 'm400', nome: 'Miglior 400 m', unita: 's', verso: -1, min: 6, max: 60, dec: 2 },
  { id: 'casino', nome: 'Vincita al Casinò', unita: '€', verso: 1, min: 10, max: 1000000, dec: 0 },
];

// ---------------------------------------------------------------- parti pure (test/classifiche.test.js)
// il soprannome: 2-16 caratteri tra lettere, numeri, spazio, punto, trattino e trattino basso (lo stesso controllo del database)
function clNome(s) {
  const n = String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  return n.length >= 2 ? n : '';
}
const clCat = (id) => CL_CAT.find((c) => c.id === id);
// un valore si può mandare? (numero vero, dentro i limiti, arrotondato come nella classifica)
function clValido(id, v) { const C = clCat(id); return !!C && Number.isFinite(v) && v >= C.min && v <= C.max; }
const clArrot = (id, v) => { const k = Math.pow(10, clCat(id).dec); return Math.round(v * k) / k; };
// è migliore del record già mandato?
const clMeglio = (id, v, vecchio) => vecchio == null || (clCat(id).verso > 0 ? v > vecchio : v < vecchio);
// i record della partita adesso, da quello che il gioco sa già
function clRecordDi(game, sim) {
  const s = game && game.s || {}, st = s.stat || {}, out = {};
  const km = Math.max(s.far || 0, s.dist || 0) / 1000; if (clValido('km', km)) out.km = clArrot('km', km);
  if (clValido('vmax', st.vmax)) out.vmax = clArrot('vmax', st.vmax);
  const b4 = s.rec && s.rec.m400; if (clValido('m400', b4)) out.m400 = clArrot('m400', b4);
  const cb = s.vg && s.vg.casino && s.vg.casino.best; if (clValido('casino', cb)) out.casino = clArrot('casino', cb);
  return out;
}
// le righe da mandare: solo i record migliorati rispetto a quelli già inviati
function clDaMandare(rec, inviati) {
  const out = []; for (const C of CL_CAT) { const v = rec[C.id]; if (v != null && clMeglio(C.id, v, inviati[C.id])) out.push({ cat: C.id, valore: v }); } return out;
}
// le richieste REST (Supabase / PostgREST)
function clRichiestaInvio(cfg, chi, righe) {
  return { url: cfg.url.replace(/\/$/, '') + '/rest/v1/record', opt: { method: 'POST', headers: { apikey: cfg.chiave, Authorization: 'Bearer ' + cfg.chiave, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(righe.map((r) => ({ giocatore: chi.id, tag: chi.tag, nome: chi.nome, cat: r.cat, valore: r.valore, auto: chi.auto || null, versione: cfg.versione }))) } };
}
function clRichiestaLettura(cfg, cat, quanti) {
  const C = clCat(cat), q = `select=nome,tag,valore,auto,creato&cat=eq.${cat}&order=valore.${C.verso > 0 ? 'desc' : 'asc'},creato.asc&limit=${quanti}`;
  return { url: cfg.url.replace(/\/$/, '') + '/rest/v1/classifica?' + q, opt: { headers: { apikey: cfg.chiave, Authorization: 'Bearer ' + cfg.chiave } } };
}
// la mia posizione: quanti hanno fatto meglio di me (+1)
function clRichiestaPosizione(cfg, cat, v) {
  const C = clCat(cat), op = C.verso > 0 ? 'gt' : 'lt';
  return { url: cfg.url.replace(/\/$/, '') + `/rest/v1/classifica?select=tag&cat=eq.${cat}&valore=${op}.${v}`, opt: { method: 'HEAD', headers: { apikey: cfg.chiave, Authorization: 'Bearer ' + cfg.chiave, Prefer: 'count=exact' } } };
}
const clNumeroDa = (contentRange) => { const m = /\/(\d+)$/.exec(contentRange || ''); return m ? +m[1] : null; };
const clFmt = (id, v) => { const C = clCat(id); const t = Number(v).toLocaleString('it-IT', { minimumFractionDigits: C.dec, maximumFractionDigits: C.dec }); return C.unita === '€' ? '€ ' + t : t + ' ' + C.unita; };

if (typeof module !== 'undefined') module.exports = { CL, CL_CAT, clNome, clValido, clArrot, clMeglio, clRecordDi, clDaMandare, clRichiestaInvio, clRichiestaLettura, clRichiestaPosizione, clNumeroDa, clFmt };

// ---------------------------------------------------------------- nel browser: identità, invii, app del telefono
(function classificheBrowser() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const G = () => window.nightRun && window.nightRun.game, SIM = () => window.nightRun && window.nightRun.sim;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const collegata = () => !!(CL.url && CL.chiave);
  // identità e record già mandati: del computer, non della partita (localStorage nr_cl)
  const casuale = (n) => { const a = new Uint8Array(n); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); return [...a].map((b) => b.toString(16).padStart(2, '0')).join(''); };
  const uuid = () => { const h = casuale(16); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
  function io() {
    let d = null; try { d = JSON.parse(localStorage.getItem('nr_cl') || 'null'); } catch (e) { d = null; }
    if (!d || !d.id) { d = { id: uuid(), tag: casuale(3), nome: '', inviati: {} }; salva(d); }
    d.inviati = d.inviati || {}; return d;
  }
  function salva(d) { try { localStorage.setItem('nr_cl', JSON.stringify(d)); } catch (e) { /* niente */ } }
  const ST = { cat: 'km', righe: {}, pos: {}, stato: '', ultimo: 0, inCorso: false };

  // il miglior 400 m: la fisica lo tiene solo per la sessione, qui si conserva nella partita
  function tieni400() { const g = G(), s = SIM(); if (!g || !s || !s.best400) return; const t = s.best400.t; g.s.rec = g.s.rec || {}; if (Number.isFinite(t) && (!g.s.rec.m400 || t < g.s.rec.m400)) g.s.rec.m400 = t; }
  async function invia(forza) {
    const g = G(); if (!g || !collegata() || ST.inCorso) return;
    const now = Date.now() / 1000; if (!forza && now - ST.ultimo < CL.ogni) return;
    const me = io(); if (!me.nome) return;                            // senza soprannome non si manda niente
    const righe = clDaMandare(clRecordDi(g, SIM()), me.inviati); if (!righe.length) return;
    ST.ultimo = now; ST.inCorso = true;
    const car = typeof CARS !== 'undefined' && CARS[g.car] ? CARS[g.car].name : g.car;
    try {
      const R = clRichiestaInvio(CL, { id: me.id, tag: me.tag, nome: me.nome, auto: car }, righe), r = await fetch(R.url, R.opt);
      if (r.ok) { for (const x of righe) me.inviati[x.cat] = x.valore; salva(me); ST.stato = ''; if (window.telefono && window.telefono.toast && righe.length) window.telefono.toast('Classifiche', 'Record mandato: ' + righe.map((x) => clCat(x.cat).nome.toLowerCase() + ' ' + clFmt(x.cat, x.valore)).join(', ')); }
      else ST.stato = 'Il servizio ha risposto ' + r.status;
    } catch (e) { ST.stato = 'Niente rete: riprovo più tardi'; }
    ST.inCorso = false;
  }
  async function leggi(cat) {
    if (!collegata()) return;
    try {
      const R = clRichiestaLettura(CL, cat, CL.quanti), r = await fetch(R.url, R.opt);
      if (!r.ok) { ST.stato = 'Il servizio ha risposto ' + r.status; return; }
      ST.righe[cat] = await r.json(); ST.stato = '';
      const me = io(), v = me.inviati[cat];
      if (v != null) { const P = clRichiestaPosizione(CL, cat, v), r2 = await fetch(P.url, P.opt); const n = clNumeroDa(r2.headers.get('content-range')); ST.pos[cat] = n == null ? null : n + 1; }
    } catch (e) { ST.stato = 'Niente rete'; }
    if (window.telefono && window.telefono.render) window.telefono.render();
  }
  // ogni 2 secondi: tieni il 400 m e manda i record migliorati
  setInterval(() => { tieni400(); invia(false); }, 2000);

  // ---- il soprannome: una finestrella nella pagina (i tasti scritti in una casella di testo non arrivano al gioco)
  function chiediNome() {
    const me = io(), box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(5,4,12,.75)';
    box.innerHTML = `<form style="display:grid;gap:10px;width:min(360px,90vw);padding:18px;background:#141130;box-shadow:inset 0 0 0 2px #000,inset 0 0 0 4px #ffcf3a;color:#f3efff;font:400 15px/1.4 'Pixelify Sans',sans-serif">
      <b style="font-size:20px;color:#ffcf3a">IL TUO SOPRANNOME</b><span>Si vede nelle classifiche di tutti. Da 2 a 16 lettere o numeri, niente nomi veri.</span>
      <input maxlength="16" value="${esc(me.nome)}" style="font:400 22px 'VT323',monospace;padding:8px;background:#06110a;color:#b8ff3a;border:0;box-shadow:inset 0 0 0 2px #000">
      <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-no style="padding:8px 14px">Annulla</button><button style="padding:8px 14px;background:#ffcf3a;font-weight:700">Salva</button></div></form>`;
    document.body.appendChild(box);
    const inp = box.querySelector('input'); setTimeout(() => inp.focus(), 30);
    const chiudi = () => { box.remove(); if (window.telefono && window.telefono.render) window.telefono.render(); };
    box.querySelector('[data-no]').addEventListener('click', chiudi);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); chiudi(); } });
    box.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault(); const n = clNome(inp.value); if (!n) { inp.style.boxShadow = 'inset 0 0 0 2px #ff3a5a'; return; }
      const d = io(); if (d.nome !== n) { d.nome = n; d.inviati = {}; salva(d); } chiudi(); invia(true);   // nome nuovo: si rimandano i record
    });
  }

  // ---- l'app Classifiche
  const CSS = `.cl-tabs{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;margin-bottom:8px}.cl-tabs button{all:unset;cursor:pointer;text-align:center;padding:6px 4px;border-radius:8px;background:#ffffff14;font-size:12px;font-weight:600}
.cl-tabs button.on{background:#ffcf3a;color:#1a1200}.cl-me{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:#ffcf3a22;margin-bottom:8px;font-size:13px}
.cl-me button{all:unset;cursor:pointer;padding:4px 8px;border-radius:7px;background:#ffcf3a;color:#1a1200;font-weight:700;font-size:12px}
.cl-r{display:grid;grid-template-columns:26px 1fr auto;gap:6px;align-items:center;padding:6px 4px;border-bottom:1px solid #ffffff12;font-size:13px}.cl-r b{font-variant-numeric:tabular-nums}.cl-r small{display:block;color:#9aa0b4;font-size:11px}
.cl-r.io{background:#3ae0ff22;border-radius:8px}.cl-n{font-weight:800;text-align:center;color:#9aa0b4}.cl-r:nth-child(1) .cl-n{color:#ffcf3a}.cl-r:nth-child(2) .cl-n{color:#d8dce8}.cl-r:nth-child(3) .cl-n{color:#e0905a}
.cl-st{color:#ff8a8a;font-size:12px;margin:6px 0}.cl-mio{font-size:12px;color:#9aa0b4;margin-top:8px}`;
  function render() {
    const me = io(), g = G(), rec = g ? clRecordDi(g, SIM()) : {}, C = clCat(ST.cat);
    if (collegata() && !ST.righe[ST.cat] && !ST.chiesto) { ST.chiesto = true; leggi(ST.cat).then(() => { ST.chiesto = false; }); }
    const tabs = CL_CAT.map((c) => `<button data-x="cat" data-v="${c.id}" class="${c.id === ST.cat ? 'on' : ''}">${esc(c.nome)}</button>`).join('');
    const head = `<div class="cl-me"><span>${me.nome ? 'Sei <b>' + esc(me.nome) + '</b>' : 'Scegli un soprannome per entrare in classifica'}</span><button data-x="nome">${me.nome ? 'Cambia' : 'Scegli'}</button></div>`;
    let corpo;
    if (!collegata()) corpo = '<p class="cl-st" style="color:#c8ccd8">Classifiche non ancora collegate: arrivano con un prossimo aggiornamento del gioco. I tuoi record intanto si tengono.</p>';
    else if (!ST.righe[ST.cat]) corpo = '<p class="cen">Carico…</p>';
    else if (!ST.righe[ST.cat].length) corpo = '<p class="cen">Ancora nessuno: il primo record è tuo.</p>';
    else corpo = ST.righe[ST.cat].map((r, i) => `<div class="cl-r${r.tag === me.tag ? ' io' : ''}"><span class="cl-n">${i + 1}</span><div>${esc(r.nome)}<small>${esc(r.auto || '')}</small></div><b>${clFmt(ST.cat, r.valore)}</b></div>`).join('');
    const mio = rec[C.id] != null ? `Il tuo record: <b>${clFmt(C.id, rec[C.id])}</b>${ST.pos[C.id] ? ' · sei ' + ST.pos[C.id] + 'º' : ''}${me.inviati[C.id] == null && collegata() && me.nome ? ' · da mandare' : ''}` : 'Ancora nessun record qui.';
    return `<div class="view app"><div class="nav"><h3>Classifiche</h3></div><div class="body">${head}<div class="cl-tabs">${tabs}</div>${ST.stato ? `<p class="cl-st">${esc(ST.stato)}</p>` : ''}${corpo}<p class="cl-mio">${mio}</p></div></div>`;
  }
  const add = () => {
    if (!window.telefono || !window.telefono.addApp) return false;
    window.telefono.addApp({ id: 'cla', name: 'Classifiche', color: 'linear-gradient(145deg,#ffe07a,#c98a10)', css: CSS,
      icon: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>', render,
      click: (D) => {
        if (D.x === 'cat') { ST.cat = D.v; ST.righe[D.v] = null; window.telefono.render(); }
        else if (D.x === 'nome') chiediNome();
      } });
    if (window.telefono.install) window.telefono.install('cla');
    return true;
  };
  if (!add()) addEventListener('load', add);
  window.NightClassifiche = { invia: () => invia(true), leggi, nome: chiediNome, get io() { return io(); }, get collegata() { return collegata(); }, ST };
})();
