'use strict';
// ============================================================================
//  Night Run · La musica della schermata principale (v0.194, dopo titolo_fx.js)
//  «Midnight Gear Shift» (audio/titolo/midnight_gear_shift.mp3, del proprietario, fatta con Gemini come le altre canzoni)
//  suona in loop sulla schermata principale, dopo la sigla. Entra sfumando; quando giri la chiave del nottolino si abbassa
//  (se la lasci prima che parta torna su), e quando la schermata sparisce sfuma e si ferma. Volume dal volume generale
//  del gioco (`banco2jz`: vol, muted) per `MUS.vol`. Il browser la lascia partire solo dopo il primo clic o tasto
//  (la sigla si salta così): finché non si può, riprova da sola. Pulsante «Musica» in basso nel pannello, accanto a
//  «Come si gioca»: si ricorda in localStorage `nr_musica_titolo` ('0' = spenta). Mai nelle prove automatiche
//  (navigator.webdriver), salvo `?musica=1`. window.NightMusicaTitolo.stato().
// ============================================================================
const MUS = { file: 'audio/titolo/midnight_gear_shift.mp3', vol: 0.6, entra: 2.2, esce: 1.4, chiave: 0.3 };
// il volume giusto: generale del gioco × MUS.vol × quanto è abbassata (la chiave)
function musVolume(salvato, k) {
  let o = {}; try { o = typeof salvato === 'string' ? JSON.parse(salvato) || {} : salvato || {}; } catch (e) { o = {}; }
  if (o.muted) return 0;
  const v = Number.isFinite(+o.vol) ? Math.max(0, Math.min(100, +o.vol)) : 80;
  return v / 100 * MUS.vol * (k ?? 1);
}

(function () {
  if (typeof document === 'undefined' || typeof Audio === 'undefined') return;
  let forza = false; try { forza = new URLSearchParams(location.search).get('musica') === '1'; } catch (e) { /* niente */ }
  if (navigator.webdriver && !forza) return;
  const gate = document.getElementById('gate'); if (!gate) return;
  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let accesa = ls('nr_musica_titolo') !== '0', el = null, livello = 0, giu = 1, finita = false, ultimo = performance.now();

  const sulTitolo = () => !gate.hidden && !gate.classList.contains('out') && !(window.NightSigla && NightSigla.aperta) && !(window.NightPrologo && NightPrologo.playing);
  const vuole = () => accesa && !finita && !document.hidden && sulTitolo();
  function carica() {
    if (el) return el;
    el = new Audio(MUS.file); el.loop = true; el.preload = 'auto'; el.volume = 0;
    return el;
  }
  // ogni 100 ms: parte se può, sale e scende piano verso il volume voluto, si ferma quando il titolo sparisce
  setInterval(() => {
    const now = performance.now(), dt = Math.min(0.3, (now - ultimo) / 1000); ultimo = now;
    const v = vuole();
    if (!v && !el) return;
    const a = carica();
    if (v && a.paused && (!navigator.userActivation || navigator.userActivation.hasBeenActive || forza)) a.play().catch(() => { /* aspetta un clic o un tasto */ });
    const meta = v ? musVolume(ls('banco2jz'), giu) : 0, passo = dt / (v ? MUS.entra : MUS.esce) * Math.max(0.15, musVolume(ls('banco2jz'), 1));
    livello += Math.sign(meta - livello) * Math.min(Math.abs(meta - livello), passo);
    a.volume = Math.max(0, Math.min(1, livello));
    if (!v && livello <= 0.001 && !a.paused) { a.pause(); if (!sulTitolo() && gate.hidden) finita = true; }   // si è partiti: la musica del titolo ha finito
  }, 100);

  // la chiave del nottolino: la musica si abbassa mentre giri, torna su se la lasci prima che parta
  const aggancia = () => {
    const T = window.NightTitolo; if (!T || !T.motorino || T.motorino._mus) return !!(T && T.motorino && T.motorino._mus);
    const prima = T.motorino;
    T.motorino = function (...a) {
      giu = MUS.chiave;
      const stop = prima.apply(this, a);
      return () => { giu = 1; if (typeof stop === 'function') stop(); };
    };
    T.motorino._mus = true; return true;
  };
  if (!aggancia()) { const t = setInterval(() => { if (aggancia()) clearInterval(t); }, 300); setTimeout(() => clearInterval(t), 15000); }

  // il pulsante Musica nel pannello del titolo
  const metti = () => {
    const pie = gate.querySelector('.nt-pie'); if (!pie) return false;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nt-aiuto nt-musica';
    const scrivi = () => { b.textContent = accesa ? '♪ Musica' : '♪ Musica spenta'; b.setAttribute('aria-pressed', String(accesa)); b.title = accesa ? 'Spegni la musica della schermata principale' : 'Accendi la musica della schermata principale'; b.style.opacity = accesa ? '' : '.55'; };
    b.addEventListener('click', (e) => { e.stopPropagation(); accesa = !accesa; try { localStorage.setItem('nr_musica_titolo', accesa ? '1' : '0'); } catch (err) { /* niente */ } scrivi(); });
    scrivi(); const aiuto = pie.querySelector('.nt-aiuto'); if (aiuto && aiuto.nextSibling) pie.insertBefore(b, aiuto.nextSibling); else pie.appendChild(b);
    return true;
  };
  if (!metti()) { const t = setInterval(() => { if (metti()) clearInterval(t); }, 300); setTimeout(() => clearInterval(t), 15000); }

  window.NightMusicaTitolo = { stato: () => ({ accesa, suona: !!(el && !el.paused), volume: el ? +el.volume.toFixed(3) : 0, finita }) };
})();

if (typeof module !== 'undefined') module.exports = { MUS, musVolume };
