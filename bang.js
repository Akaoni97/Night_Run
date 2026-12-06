// ============================================================================
// Progetto bang · i botti dello scarico da una libreria di file puliti (v0.253, chiesto da Luca; fascicolo in docs/bang/)
// ----------------------------------------------------------------------------
// Prima i botti li sintetizzava dsp.js (rumore che rimbalzava nel tubo e saturava: sporco, con l'eco, troppo forte).
// Adesso dsp.js decide ancora QUANDO c'è un botto (rilascio, limitatore, taglio, kit delle fiamme, askPop) e lo conta
// (popN: la fiamma esce con lui), ma non lo suona più: lo suona questo file, scegliendo un file di audio/bang/ secondo lo
// scarico e il motore montati. Secco, niente riverbero.
//
//  · Libreria: BANG_LIB (id → nome, quanti file). File fatti a codice da strumenti/bang/genera.py (audio/bang/<id>/n.wav).
//  · Scelta pura: bangScegli(info, momento) con info = cmpInfo(...) di campioni.js. Provata in test/bang.test.js.
//  · Agganci in index.html: NightBang.attach(ctx, uscita) in ensureAudio, NightBang.sync(info, {vol, view}) in dspCfg
//    (dà il flag fx.bang che zittisce i botti sintetizzati in dsp.js), NightBang.pop(msg) quando il motore audio manda un botto.
//  · Interruttore (v0.262: SPENTA di serie, si accende con localStorage nr_bang = '1' o da Sviluppatori; di serie il botto è quello pulito di dsp.js). Anche
//    NightBang.acceso(false) dalla console o da Sviluppatori.
//  · BANG_FORZA: localStorage nr_bang_forza = '<id>' fa suonare sempre quel botto (per provarli uno per uno).
// ============================================================================
const BANG_VER = 1;                          // alzalo quando cambi un file: i browser che l'hanno in memoria (sw.js) lo riscaricano
const BANG_DIR = 'audio/bang/';
const BANG_LIB = {
  pieno:    { nome: 'Botto pieno', n: 4, nota: 'Corposo e rotondo, schiocco netto davanti: lo scarico sportivo.' },
  secco:    { nome: 'Colpo secco', n: 4, nota: 'Una fucilata: tubo dritto, scarichi aperti e da gara.' },
  cannone:  { nome: 'Cannonata', n: 4, nota: 'BOOM basso e lungo: sei cilindri e motori grossi.' },
  schiocco: { nome: 'Schiocco', n: 4, nota: 'Pak! alto e veloce: le piccole e i tricilindrici.' },
  doppio:   { nome: 'Pa-BAM', n: 4, nota: 'Due colpi, piccolo e pieno: limitatore a taglio, 2-step, anti-lag.' },
};
const BANG = {
  g: 0.2,                                    // livello generale (Luca: i botti di prima erano troppo alti)
  big: 1.45,                                 // quanto in più un botto grosso
  gap: 0.09,                                 // secondi minimi tra due botti (sotto si fondono e gracchiano: «gratta»)
  gapCaso: 0.07,                             // più un tanto a caso, così non sembra una mitragliatrice
  gapLim: 0.03,                              // al limitatore basta questo: decide il ritmo dei tagli
  voci: 4,                                   // botti insieme al massimo
  vista: { g: [0.55, 1.0, 0.45], lp: [2400, 20000, 3200] },   // abitacolo, fuori, cofano aperto
};

// quale botto per questo scarico e questo momento (momento: 'rilascio' o 'limitatore'; big = botto grosso)
function bangScegli(x, momento, big) {
  x = x || {};
  if (momento === 'limitatore') return ['2step', '3step', 'stutter'].includes(x.limId) ? 'doppio' : 'secco';
  if (x.cyl >= 6) return 'cannone';
  if (['race', 'straight', 'centrale', 'turboback'].includes(x.exId) || x.decat) return 'secco';
  if (x.cyl <= 3 || !x.exLv) return big ? 'pieno' : 'schiocco';
  return 'pieno';
}
// quanto forte suona un botto: a = forza decisa da dsp.js (0,2-2,5 circa), big, preparazione dello scarico
function bangGain(a, big) {
  const k = Math.max(0.3, Math.min(1.3, (+a || 0.8) / 1.1));
  return BANG.g * k * (big ? BANG.big : 1);
}

const NightBang = (() => {
  let ctx = null, out = null, lp = null, on = false, info = null, vol = 0.8, view = 1, last = 0, wait = 0, ritmo = false, voci = [];
  try { on = localStorage.getItem('nr_bang') === '1'; } catch (e) { on = false; }   // v0.262: spenta di serie (Luca: «non si sentono»); il botto pulito lo fa dsp.js
  const buf = {};                            // 'id/n' → AudioBuffer (o una promessa mentre scarica)
  const forza = () => { try { const f = localStorage.getItem('nr_bang_forza'); return f && BANG_LIB[f] ? f : null; } catch (e) { return null; } };

  function carica(id) {
    const L = BANG_LIB[id]; if (!L || !ctx) return;
    for (let i = 1; i <= L.n; i++) {
      const k = id + '/' + i; if (buf[k]) continue;
      buf[k] = fetch(BANG_DIR + k + '.wav?v=' + BANG_VER).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a))
        .then((b) => { buf[k] = b; return b; }).catch(() => { delete buf[k]; });
    }
  }
  function caricaUsati() { if (!ctx) return; const f = forza(); if (f) { carica(f); return; } for (const m of ['rilascio', 'limitatore']) for (const b of [false, true]) carica(bangScegli(info, m, b)); }

  function attach(c, dest) {
    if (ctx) return;
    ctx = c; out = ctx.createGain(); lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
    lp.connect(out); out.connect(dest); applica(); caricaUsati();
  }
  function applica() {
    if (!out) return;
    const v = Math.max(0, Math.min(2, view | 0));
    out.gain.value = vol * BANG.vista.g[v];
    lp.frequency.value = BANG.vista.lp[v];
  }
  // dspCfg: cosa c'è montato, volume e punto d'ascolto. Ritorna true se i botti li suona la libreria (dsp.js li zittisce)
  function sync(i, o) {
    info = i || info; if (o) { if (o.vol !== undefined) vol = o.vol; if (o.view !== undefined) view = o.view; }
    applica(); caricaUsati();
    return on;
  }
  // un botto dal motore audio: { pop: quanti, big, a: forza, c: tipo di taglio (1 rilascio, 2 limitatore, 3 launch), k: 'bur' se è il borbottio }
  function pop(m) {
    if (!ctx || !m || !m.pop || (!on && !m.id) || m.k === 'bur') return;
    if (ritmo && (m.c === 2 || m.c === 3) && m.k !== 'ask' && m.k !== 'seq' && !m.id) return;   // col limitatore a ritmo suonano solo i tagli della sequenza (eventi chiesti), non gli scoppi a caso   // il borbottio resta sintetizzato
    const lim = m.c === 2 || m.c === 3, big = !!m.big;
    const t = ctx.currentTime; if (t - last < (lim ? BANG.gapLim : wait)) return;   // al limitatore conta il ritmo dei tagli (centralina.js): niente attesa a caso
    const id = (m.id && BANG_LIB[m.id] ? m.id : null) || forza() || bangScegli(info, lim ? 'limitatore' : 'rilascio', big), L = BANG_LIB[id];
    const n = 1 + Math.floor(Math.random() * L.n), b = buf[id + '/' + n];
    if (!b || typeof b.then === 'function') { carica(id); return; }
    voci = voci.filter((s) => s.fine > t);
    if (voci.length >= BANG.voci) { const v0 = voci.shift(); try { v0.src.stop(); } catch (e) { /* già finito */ } }
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; src.playbackRate.value = (big ? 0.95 : 1) * (0.96 + 0.08 * Math.random());
    g.gain.value = bangGain(m.a, big) * (0.9 + 0.2 * Math.random());
    src.connect(g); g.connect(lp); src.start(t);
    voci.push({ src, fine: t + b.duration / src.playbackRate.value });
    last = t; wait = BANG.gap + BANG.gapCaso * Math.random(); NightBang.n++;
  }
  // un colpo secco a un tempo preciso (anteprima del ritmo del limitatore): fra quanti secondi, quanto forte
  function colpo(id, fra, k) {
    if (!ctx || !BANG_LIB[id]) return false;
    const L = BANG_LIB[id], b = buf[id + '/' + (1 + Math.floor(Math.random() * L.n))];
    if (!b || typeof b.then === 'function') { carica(id); return false; }
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; src.playbackRate.value = 0.97 + 0.06 * Math.random(); g.gain.value = BANG.g * 1.4 * (k || 1);
    src.connect(g); g.connect(lp); src.start(ctx.currentTime + (fra || 0)); return true;
  }
  // ascolta un botto della libreria (officina, Sviluppatori, console)
  function suona(id, big) {
    if (!ctx || !BANG_LIB[id]) return false;
    carica(id); const att = [];
    for (let i = 1; i <= BANG_LIB[id].n; i++) if (buf[id + '/' + i] && buf[id + '/' + i].then) att.push(buf[id + '/' + i]);
    Promise.all(att).then(() => { last = 0; pop({ pop: 1, big: !!big, a: 1.1, id }); });
    return true;
  }
  function acceso(v) { if (v === undefined) return on; on = !!v; try { localStorage.setItem('nr_bang', on ? '1' : '0'); } catch (e) { /* */ } if (window.nightRun && nightRun.audioCfg) nightRun.audioCfg(); return on; }
  return { n: 0, set ritmo(v) { ritmo = !!v; }, attach, sync, pop, suona, colpo, carica, acceso, get on() { return on; }, get scelto() { return { rilascio: bangScegli(info, 'rilascio'), grosso: bangScegli(info, 'rilascio', true), limitatore: bangScegli(info, 'limitatore') }; } };
})();
if (typeof window !== 'undefined') window.NightBang = NightBang;
if (typeof module !== 'undefined') module.exports = { BANG_LIB, BANG, bangScegli, bangGain };
