'use strict';
// ============================================================================
//  Night Run · L'auto di cortesia di Nico (v0.312, chiesto da Luca; dopo rottura.js)
//  All'Officina Nico, sotto i servizi, un riquadro «Auto di cortesia»: una Panda 141 bianca un po' sistemata (pezzi di
//  livello 1-2 in CORT.pezzi: niente di esagerato, fiamme piccole). Si sblocca una volta pagando Nico (CORT.prezzo) e
//  resta in officina: non la puoi usare quando vuoi. Te la presta solo se il motore della tua auto è fuso (rottura.js) e
//  non hai i soldi per il Cambio motore: «Prendi la Panda di cortesia» → guidi la Panda, la tua resta da Nico (nel
//  garage, ferma). Quando torni da un'Officina Nico: «Riprendi la tua …» → la Panda torna a Nico e sei di nuovo sulla
//  tua, pronta per il Cambio motore. La ⓘ spiega e dà il consiglio di Nico: non spingere troppo la prima auto.
//  Se nel garage hai già una Panda 141 tua, Nico presta quella che hai (niente doppioni).
//  Stato in game.s.vg.cort = { on (sbloccata), lasciata (id della tua auto ferma da Nico), aggiunta (la Panda è entrata
//  nel garage per il prestito) }. Pure su StreetGame: cortStato, cortSblocca, cortPrendi, cortRidai. Test: test/cortesia.test.js
// ============================================================================
const CORT = {
  auto: 'panda141',
  prezzo: 2500,                         // € per sbloccarla, una volta sola
  colore: '#eceee8',                    // bianca
  // i pezzi montati da Nico: aspirazione 2, scarico e collettore 1, turbo 1, cilindrata 2, il resto leggero o di serie
  pezzi: { intake: 'cono', exhaust: 'terminale', cat: 'sport', turbo: 'tb_basso', intercooler: 'fmic', special: 'sp2', suspension: 'springs', brakes: 'pastiglie', tires: 'sport', radiatore: 'alu' },
  docKm: 100000,                        // assicurazione, bollo e revisione li paga Nico
};

(function cortGioco() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  const C = (g) => { const v = g.s.vg; return v ? (v.cort || (v.cort = { on: false, lasciata: null, aggiunta: false })) : null; };
  const nome = (id) => (typeof CARS !== 'undefined' && CARS[id] ? CARS[id].name : id);
  const rotto = (g) => (g.motoreRotto ? g.motoreRotto() : null);

  // a che punto siamo: 'chiusa' (da sbloccare), 'pronta' (in officina, il tuo motore va), 'serve' (motore fuso: te la presta),
  // 'fuori' (la stai guidando: la tua è qui), 'altra' (prestata, ma adesso guidi un'altra auto)
  P.cortStato = function () {
    const c = C(this); if (!c) return 'chiusa';
    if (c.lasciata) return this.car === CORT.auto ? 'fuori' : 'altra';
    if (!c.on) return 'chiusa';
    return rotto(this) && this.car !== CORT.auto ? 'serve' : 'pronta';
  };
  P.cortSblocca = function () {
    const c = C(this); if (!c) return { ok: false, why: 'Solo nel Viaggio' };
    if (c.on) return { ok: false, why: 'Ce l\'hai già' };
    const p = Math.round(CORT.prezzo * (this.disc ? this.disc() : 1) / 50) * 50;
    if ((this.s.money || 0) < p) return { ok: false, why: `Nico vuole € ${p.toLocaleString('it-IT')}` };
    this.s.money -= p; c.on = true;
    this.say(`Auto di cortesia sbloccata (− € ${p.toLocaleString('it-IT')}). Nico: «La Panda resta qui. Se fondi, sai dove trovarla»`, 'buy');
    return { ok: true, paid: p };
  };
  // te la presta: la tua (col motore fuso) resta da Nico, tu esci con la Panda. cambia(id) = come si cambia auto (nel browser dlSwap)
  P.cortPrendi = function (cambia) {
    const c = C(this), st = this.cortStato();
    if (st === 'chiusa') return { ok: false, why: 'Prima va sbloccata' };
    if (st !== 'serve') return { ok: false, why: 'Nico te la presta solo se il motore della tua auto è fuso' };
    const v = this.s.vg, mia = this.car;
    c.aggiunta = !v.garage.includes(CORT.auto);
    if (c.aggiunta) { v.garage.push(CORT.auto); if (v.owned) v.owned[CORT.auto] = true; }
    const s = this.carState(CORT.auto); s.fuel = 1; s.damage = 0;
    if (c.aggiunta) { const k = (this.s.dist || 0) / 1000; s.docs = { ass: k + CORT.docKm, bollo: k + CORT.docKm, rev: k + CORT.docKm }; s.cortesia = true; }
    c.lasciata = mia;
    const r = (cambia || ((id) => (this.dlSwap ? this.dlSwap(id) : (this.s.carId = id, { ok: true }))))(CORT.auto);
    if (r && r.ok === false) { c.lasciata = null; if (c.aggiunta) { v.garage = v.garage.filter((x) => x !== CORT.auto); c.aggiunta = false; } return { ok: false, why: r.why || 'Non si cambia auto adesso' }; }
    this.say(`Nico ti dà le chiavi della Panda. La tua ${nome(mia)} resta qui da lui.`, 'good');
    return { ok: true, lasciata: mia };
  };
  // la ridai a Nico e riprendi la tua (si fa in un'Officina Nico)
  P.cortRidai = function (cambia) {
    const c = C(this); if (!c || !c.lasciata) return { ok: false, why: 'Non hai l\'auto di cortesia' };
    const mia = c.lasciata, v = this.s.vg;
    if (this.car !== mia) {
      const r = (cambia || ((id) => (this.dlSwap ? this.dlSwap(id) : (this.s.carId = id, { ok: true }))))(mia);
      if (r && r.ok === false) return { ok: false, why: r.why || 'Non si cambia auto adesso' };
    }
    if (c.aggiunta) { v.garage = v.garage.filter((x) => x !== CORT.auto); if (v.owned) delete v.owned[CORT.auto]; }
    c.lasciata = null; c.aggiunta = false;
    this.say(`La Panda torna a Nico. Sei di nuovo sulla tua ${nome(mia)}${rotto(this) ? ': il Cambio motore è qui sopra' : ''}.`, 'good');
    return { ok: true, mia };
  };
  // la Panda prestata non si vende
  if (P.dlSell) { const ds = P.dlSell; P.dlSell = function (id) { const c = C(this); if (c && c.lasciata && c.aggiunta && id === CORT.auto) return { ok: false, why: 'È l\'auto di cortesia di Nico: va ridata a lui' }; return ds.call(this, id); }; }
})();

// ---------------------------------------------------------------- il riquadro all'Officina Nico
(function cortBrowser() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const fmt = (n) => Math.round(n).toLocaleString('it-IT');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // i pezzi di Nico e la vernice bianca sulla Panda (S.tunes, S.paints di index.html), segnati come posseduti
  function prepara(game, S) {
    if (!S || typeof CARS === 'undefined' || !CARS[CORT.auto]) return;
    const id = CORT.auto, cat = CARS[id].tuning || {}, own = game.s.owned || (game.s.owned = {});
    if (game.cortStato() === 'serve' && !(game.s.vg.garage || []).includes(id)) {   // solo la Panda di Nico: una tua resta com'è
      S.tunes = S.tunes || {}; const t = S.tunes[id] = Object.assign({}, S.tunes[id] || {});
      for (const k of Object.keys(cat)) t[k] = cat[k].items[0].id;
      for (const [k, v] of Object.entries(CORT.pezzi)) if (cat[k] && cat[k].items.some((x) => x.id === v)) { t[k] = v; own[id + '|' + k + ':' + v] = true; }
      S.paints = S.paints || {}; S.paints[id] = CORT.colore;
    }
  }
  function panel(body, I, ctx) {
    const g = window.nightRun && window.nightRun.game; if (!g || !g.s.vg || I.id !== 'niko') return;
    const box = document.createElement('div'); box.className = 'panel cort-box';
    box.style.cssText = 'margin-top:10px;padding:10px 12px;border:1px solid rgba(255,214,90,.35);border-radius:10px;background:linear-gradient(180deg,rgba(255,214,90,.07),rgba(0,0,0,.15))';
    body.appendChild(box);
    let info = false;
    const draw = () => {
      const st = g.cortStato(), c = g.s.vg.cort || {}, mia = c.lasciata && CARS[c.lasciata] ? CARS[c.lasciata].name : '';
      const prezzo = Math.round(CORT.prezzo * (g.disc ? g.disc() : 1) / 50) * 50;
      const testo = {
        chiusa: `Una Panda 141 bianca, sistemata da Nico (aspirazione, scarico, un turbo piccolo, cilindrata maggiorata). Sbloccala ora: se un giorno fondi il motore e non hai i soldi per ripararlo, te la presta.`,
        pronta: 'La Panda è qui in officina, pronta. Te la presta solo se il motore della tua auto è fuso.',
        serve: 'Il motore della tua auto è fuso. Se non hai i soldi per il Cambio motore, Nico ti presta la Panda: la tua resta qui e torni a prenderla quando vuoi.',
        fuori: `Stai guidando la Panda di cortesia. La tua ${esc(mia)} è qui da Nico: riprendila e la Panda torna in officina.`,
        altra: `La Panda di cortesia è nel tuo garage e la tua ${esc(mia)} è qui da Nico: riprendila e la Panda torna in officina.`,
      }[st];
      const btn = {
        chiusa: `<button type="button" class="kbtn go" data-cort="sblocca" ${g.s.money < prezzo ? 'disabled' : ''}>Sblocca l'auto di cortesia · € ${fmt(prezzo)}</button>`,
        pronta: '<button type="button" class="kbtn" disabled>In officina · ti serve solo col motore fuso</button>',
        serve: '<button type="button" class="kbtn go" data-cort="prendi">Prendi la Panda di cortesia</button>',
        fuori: `<button type="button" class="kbtn go" data-cort="ridai">Riprendi la tua ${esc(mia)}</button>`,
        altra: `<button type="button" class="kbtn go" data-cort="ridai">Riprendi la tua ${esc(mia)}</button>`,
      }[st];
      box.innerHTML = `<div style="display:flex;align-items:center;gap:8px"><b style="font:400 15px/1 var(--f-display,inherit);letter-spacing:.06em;text-transform:uppercase;color:#ffd65a">Auto di cortesia</b>
        <button type="button" data-cort="info" title="Come funziona" style="margin-left:auto;width:22px;height:22px;border-radius:50%;border:1px solid rgba(255,214,90,.6);background:${info ? 'rgba(255,214,90,.25)' : 'transparent'};color:#ffd65a;font:700 13px/1 serif;cursor:pointer">i</button></div>
        <p style="margin:6px 0 8px;font-size:13px;line-height:1.35;opacity:.9">${testo}</p>
        ${info ? `<div style="margin:0 0 8px;padding:8px 10px;border-left:3px solid #ffd65a;background:rgba(0,0,0,.25);font-size:12.5px;line-height:1.4">
          <b>Come funziona.</b> Quest'auto si usa solo quando il tuo bolide ha il motore fuso e non hai i soldi per ripararlo. Si sblocca una volta (€ ${fmt(prezzo)}) e resta da Nico: in qualunque Officina Nico te la presta, tu lasci lì la tua e torni a riprenderla quando hai messo da parte i soldi del motore nuovo.<br>
          <b>Il consiglio di Nico.</b> «Non spingere troppo la tua prima macchina: pensa all'affidabilità. Radiatore, olio, protezione motore. Se la fai scoppiare resti a piedi… e ti tocca il pandino.»</div>` : ''}
        ${btn}`;
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cort]'); if (!b) return;
      const a = b.dataset.cort;
      if (a === 'info') { info = !info; draw(); return; }
      let r = null;
      const cambia = (id) => { const x = g.dlSwap ? g.dlSwap(id) : { ok: false }; return x; };
      if (a === 'sblocca') r = g.cortSblocca();
      if (a === 'prendi') { prepara(g, ctx && ctx.S); r = g.cortPrendi(cambia); }
      if (a === 'ridai') r = g.cortRidai(cambia);
      if (r && !r.ok && r.why && ctx && ctx.flash) ctx.flash(r.why, 2.4);
      if (r && r.ok && ctx && ctx.save) ctx.save();
      draw();
    });
    draw();
  }
  window.NightCortesia = { CORT, panel };
})();

if (typeof module !== 'undefined') module.exports = { CORT };
