'use strict';
// ============================================================================
// La schermata iniziale viva (v0.174, scelta da Nico tra cinque sfondi): dietro il nottolino, al posto del quadro fermo di
// titolo.js, il motore del gioco disegna Roma di notte, in via del Corso, in tempo reale. v0.199 (Nico): niente auto del
// giocatore né protagonista, solo la città e il traffico. La ripresa scorre piano (`TV.v`) e nelle tre corsie passano auto del
// traffico vere (`spawnTraffic` del gioco): quasi tutte più veloci, che entrano da sinistra, qualcuna più lenta che si
// supera; luci, insegne, passanti e la cupola sullo sfondo. L'auto della copia c'è ma non si disegna (`senzaAuto` di street2d.js).
// La partita non si tocca: si disegna con una copia del gioco (`Object.create(game)`) che ha km, luogo, corsia e traffico
// suoi; la tela è un secondo Street2D. Si ferma quando la schermata iniziale se ne va. `?titolo=fermo` rimette il quadro
// di prima (prove). `window.NightTitoloVivo` = { on, stato }.
// ============================================================================
(function titoloVivo() {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof Street2D === 'undefined') return;
  const gate = document.getElementById('gate'), cam = gate && gate.querySelector('.nt-cam');
  if (!gate || !cam || /[?&]titolo=fermo\b/.test(location.search)) return;
  const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TV = {
    luogo: 'roma', km: [49.2, 53.4],   // via del Corso, con la cupola; arrivati in fondo si riparte dall'inizio
    v: 6,                              // m/s della ripresa (~22 km/h: si guarda la città)
    corsia: 1, traffico: [1, 2, 3],    // la ripresa segue la corsia di destra; il traffico in tutte e tre
    maxAuto: 8, ritmo: 2.2,             // auto nuove al secondo (circa)
  };
  const css = document.createElement('style');
  css.textContent = '.gate.nt.nt-vivo .nt-bg,.gate.nt.nt-vivo .nt-scena{display:none!important}'
    + '.gate.nt .nt-vivo-tela{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.4s}'
    + '.gate.nt.nt-vivo.nt-on .nt-vivo-tela{opacity:1}';
  document.head.appendChild(css);
  const cv = document.createElement('canvas'); cv.className = 'nt-vivo-tela'; cv.setAttribute('aria-hidden', 'true');
  cam.insertBefore(cv, cam.firstChild);
  gate.classList.add('nt-vivo');

  let v = null, st = null, last = 0, raf = 0, attivo = true, misura;
  // la copia del gioco: eredita metodi e dati, ma km, luogo, corsia, entità ed effetti sono suoi
  function prepara() {
    const NR = window.nightRun, G = NR && NR.game;
    if (!G || !G.s || typeof GAME_LOCS === 'undefined') return false;
    st = Object.create(G);
    st.s = Object.assign({}, G.s, { dist: TV.km[0] * 1000 });
    st.loc = GAME_LOCS.find((l) => l.id === TV.luogo) || G.loc;
    st.ents = []; st.fx = []; st.out = []; st.inside = null; st.ap = null; st.prompt = null;
    st.laneZ = GAME_LANE_Z[TV.corsia]; st.lane = TV.corsia;
    v = new Street2D(cv);
    v.camFx = false; v.comicsOn = false; v.reaOn = false;
    v.camHold = () => 0.52;
    v.st.lz = st.laneZ;
    if (typeof ResizeObserver !== 'undefined') {
      misura = new ResizeObserver(() => v.resize());
      misura.observe(cv);
    }
    try { v.quality = document.getElementById('q3d').value || 'alta'; } catch (e) { v.quality = 'alta'; }
    v.paintMirror = () => {}; v.drawLaneRadar = () => {};     // niente specchietto né radar delle corsie: è uno sfondo
    v.senzaAuto = true;                                       // niente auto del giocatore né protagonista (v0.199)
    if (v.drawDriver) v.drawDriver = () => {};
    // il disegno dell'auto è una tela vuota grande uguale: ombra proiettata, contorno e riflessi (che non guardano la
    // trasparenza) non lasciano la sagoma
    const vuote = new Map(), carSprite = v.carSprite;
    v.carSprite = function (k) {
      const s0 = carSprite.call(this, k); let e = vuote.get(s0);
      if (!e) { e = document.createElement('canvas'); e.width = s0.width; e.height = s0.height; if (s0.geo) e.geo = s0.geo; vuote.set(s0, e); }
      return e;
    };
    return true;
  }
  // il traffico: nasce davanti se va più piano di noi, dietro se va più forte; sparisce lontano dallo schermo
  function traffico(dt) {
    const d = st.s.dist;
    // chi raggiunge quello davanti nella sua corsia rallenta alla sua velocità, a distanza (niente auto che si attraversano)
    for (const e of st.ents) {
      let capo = null;
      for (const q of st.ents) if (q !== e && q.lane === e.lane && q.x > e.x && (!capo || q.x < capo.x)) capo = q;
      if (capo) { const gap = capo.x - e.x - ((capo.len || 4.4) + (e.len || 4.4)) / 2; if (gap < 9) e.v = Math.min(e.v, gap < 4 ? capo.v * 0.9 : capo.v); }
    }
    for (const e of st.ents) e.x += (e.v || 0) * dt;
    st.ents = st.ents.filter((e) => e.x > d - 32 && e.x < d + 40);   // lo schermo mostra ~21 m di strada: si nasce appena fuori
    if (st.ents.length < TV.maxAuto && Math.random() < dt * TV.ritmo) {
      // corsia libera vicino all'ingresso (niente auto una sopra l'altra); più veloci a sinistra, come in autostrada
      let lane = TV.traffico[Math.floor(Math.random() * TV.traffico.length)];
      const davanti = Math.random() < 0.2, x0 = d + (davanti ? 16 + Math.random() * 8 : -17 - Math.random() * 8);
      if (!st.ents.some((q) => q.lane === lane && Math.abs(q.x - x0) < 22)) {
        const e = st.spawnTraffic(x0, lane);
        // camion e autobus (oltre 8 m) solo nella corsia di destra, come nel gioco (strada.js: i pesanti non vanno in terza)
        if (e && (e.len || 0) > 8 && lane !== 1) { if (st.ents.some((q) => q !== e && q.lane === 1 && Math.abs(q.x - x0) < 24)) { st.ents = st.ents.filter((q) => q !== e); return; } e.lane = 1; e._z = undefined; }
        if (e) { const k = lane === 3 ? 2.6 : lane === 2 ? 2.2 : 1.8; e.v = e.vT = e.vBase = davanti ? TV.v * (0.4 + Math.random() * 0.3) : TV.v * (k + Math.random() * 0.8); e.acc = 0; }
      }
    }
  }
  function frame(now) {
    raf = 0;
    if (!attivo) return;
    if (gate.hidden) { ferma(); return; }
    if (movimentoRidotto.matches && now - last < 180) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!v && !prepara()) { raf = requestAnimationFrame(frame); return; }
    if (!st._pieno) { st._pieno = true; for (let i = 0; i < 40; i++) traffico(0.25); }   // la strada parte già col suo traffico
    const passo = movimentoRidotto.matches ? 0 : dt, vel = passo ? TV.v : 0;
    st.s.dist += TV.v * passo;
    if (st.s.dist > TV.km[1] * 1000) { st.s.dist = TV.km[0] * 1000; st.ents = []; }
    if (passo) traffico(passo);
    try { v.update(passo, { v: vel, ww: vel / 0.322, acc: 0, pz: 0, rpm: 0, thr: 0, gear: 0, running: false, ign: false, lamps: false }, st); }   // a motore spento: niente fari, fumo né scritte dell'auto che non c'è
    catch (e) { console.warn('Titolo vivo: torno al quadro fermo', e); ferma(true); return; }
    raf = requestAnimationFrame(frame);
  }
  function ferma(torna) {
    attivo = false; if (raf) cancelAnimationFrame(raf); raf = 0;
    if (misura) misura.disconnect();
    if (torna) gate.classList.remove('nt-vivo');   // se qualcosa va storto si rivede il quadro di prima
  }
  raf = requestAnimationFrame(frame);
  window.NightTitoloVivo = { get on() { return attivo; }, stato: () => ({ km: st ? st.s.dist / 1000 : null, auto: st ? st.ents.length : 0 }), TV };
})();
