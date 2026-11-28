'use strict';
// Effetti della schermata principale (v0.191), sopra la regia del titolo (titolo.js, titolo_vivo.js, titolo_regia.css: non li tocca).
// - Entrata cinematografica, una volta, quando la pagina si scopre (dopo la sigla): la città si posa da uno zoom leggero, «NIGHT» si
//   scopre con una lama di luce, «RUN» si accende come un neon che sfarfalla, il sottotitolo si allarga, il pannello della chiave
//   scivola dentro da destra.
// - Poi: un riflesso che attraversa il titolo ogni tanto, «RUN» che respira, grana da pellicola, nebbia bassa sulla strada,
//   pulviscolo nella luce, il fascio dei fari di un'auto che passa, l'anello della chiave che respira, e col mouse la città e il
//   titolo che si spostano di pochi pixel in versi opposti (profondità).
// Solo animazioni di trasformazione e trasparenza (le fa la scheda video): niente disegno a ogni fotogramma. Con «movimento ridotto»
// del sistema niente movimento; `?titolo=fermo` (titolo_vivo.js) lascia anche questi effetti. `window.NightTitoloFx.stato()`.
(function () {
  if (typeof document === 'undefined') return;
  const gate = document.getElementById('gate'), push = gate && gate.querySelector('.nt-push');
  if (!gate || !push || !gate.classList.contains('nt')) return;
  const TFX = { polvere: 16, parallasse: 9, sweep: 14 };   // granelli di pulviscolo, pixel di spostamento col mouse, secondi tra due fari
  const fermo = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `
.gate.nt .nt-fx{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.gate.nt .nt-push,.gate.nt .intro-title{translate:var(--nt-px,0) var(--nt-py,0)}
.gate.nt .intro-title{--nt-px:calc(var(--nt-mx,0) * -1px);--nt-py:calc(var(--nt-my,0) * -1px)}
.gate.nt .nt-push{--nt-px:calc(var(--nt-mx,0) * .6px);--nt-py:calc(var(--nt-my,0) * .4px)}
/* grana da pellicola: una trama di rumore più grande dello schermo che salta di posto (solo trasformazioni) */
.nt-fx-grana{position:absolute;inset:-96px;background-size:192px 192px;opacity:.05;animation:ntGrana .9s steps(6) infinite;will-change:transform}
@keyframes ntGrana{0%{transform:translate(0,0)}17%{transform:translate(-61px,37px)}33%{transform:translate(43px,-71px)}50%{transform:translate(-29px,-23px)}67%{transform:translate(77px,51px)}83%{transform:translate(-83px,13px)}100%{transform:translate(0,0)}}
/* nebbia bassa che scorre sulla strada */
.nt-fx-nebbia{position:absolute;left:-30%;width:160%;height:26%;opacity:.55;will-change:transform}
.nt-fx-nebbia.a{bottom:20%;background:radial-gradient(38% 55% at 25% 60%,#8f7aa62e,transparent 70%),radial-gradient(30% 50% at 70% 50%,#b48ca024,transparent 70%);animation:ntNebbia 48s linear infinite}
.nt-fx-nebbia.b{bottom:6%;opacity:.38;background:radial-gradient(34% 60% at 40% 55%,#a98fb82a,transparent 72%),radial-gradient(26% 46% at 85% 40%,#ffb08a1c,transparent 70%);animation:ntNebbia 67s linear infinite reverse}
@keyframes ntNebbia{from{transform:translateX(-12%)}to{transform:translateX(12%)}}
/* pulviscolo che sale nella luce dei lampioni e dei fari */
.nt-fx-p{position:absolute;bottom:18%;width:2px;height:2px;border-radius:50%;background:#ffd9b0;box-shadow:0 0 6px #ffb36e;opacity:0;animation:ntPolvere var(--d,11s) linear var(--r,0s) infinite}
@keyframes ntPolvere{0%{transform:translate(0,0);opacity:0}12%{opacity:var(--o,.55)}80%{opacity:var(--o,.55)}100%{transform:translate(var(--dx,20px),-46vh);opacity:0}}
/* il fascio dei fari di un'auto che passa (da destra a sinistra, dietro la nostra) */
.nt-fx-fari{position:absolute;top:28%;left:0;width:55vw;height:62%;opacity:0;mix-blend-mode:screen;
  background:radial-gradient(48% 34% at 50% 58%,#ffe9c86b,#ffd09a24 45%,transparent 72%);animation:ntFari var(--nt-sweep,14s) cubic-bezier(.4,0,.6,1) 3s infinite}
@keyframes ntFari{0%{transform:translateX(120vw);opacity:0}6%{opacity:1}22%{opacity:.85}28%{transform:translateX(-60vw);opacity:0}100%{transform:translateX(-60vw);opacity:0}}
/* il titolo: riflesso che lo attraversa (copia del testo con il colore tagliato dalle lettere) e «RUN» che respira */
.gate.nt .intro-title .t1{position:relative}
.gate.nt .t1 .nt-fx-lucido{position:absolute;inset:0;margin:0;color:transparent;text-shadow:none;pointer-events:none;
  background:linear-gradient(105deg,transparent 42%,#fffef6e6 49%,#ffe2c2a8 52%,transparent 58%) no-repeat;background-size:260% 100%;background-position:130% 0;
  -webkit-background-clip:text;background-clip:text;animation:ntLucido 8s ease-in-out 3.2s infinite}
.gate.nt .t1 .nt-fx-lucido em{color:transparent;text-shadow:none}
@keyframes ntLucido{0%{background-position:130% 0}16%{background-position:-30% 0}100%{background-position:-30% 0}}
.gate.nt.nt-fx-pronto .intro-title .t1 em{animation:ntNeon 5.5s ease-in-out infinite}
@keyframes ntNeon{0%,100%{text-shadow:0 3px #411e23,0 18px 48px #170c1ae6,0 0 22px #ff99714d}50%{text-shadow:0 3px #411e23,0 18px 48px #170c1ae6,0 0 34px #ff8a5a8c,0 0 70px #ff6a3a3d}
  91%{opacity:1}92%{opacity:.55}93%{opacity:1}95%{opacity:.7}96%{opacity:1}}
/* l'anello della chiave respira (invito a girarla), finché non la giri */
.gate.nt .night-run-ignition:not(:has([data-cranking])){animation:ntChiave 3.6s ease-in-out infinite}
@keyframes ntChiave{0%,100%{box-shadow:0 12px 32px #09060985,inset 0 0 0 2px #38252d}50%{box-shadow:0 12px 32px #09060985,0 0 26px #d75a3c30,inset 0 0 0 2px #6a3a36}}
/* entrata, una volta */
.gate.nt.nt-fx-attesa .nt-push{opacity:0}
.gate.nt.nt-fx-attesa .intro-title,.gate.nt.nt-fx-attesa .intro-menu,.gate.nt.nt-fx-attesa .nt-luogo{opacity:0}
.gate.nt.nt-fx-in .nt-push{animation:ntInScena 2.6s cubic-bezier(.2,.7,.2,1) both}
@keyframes ntInScena{from{opacity:0;scale:1.08}35%{opacity:1}to{opacity:1;scale:1}}
.gate.nt.nt-fx-in .nt-studio{animation:ntInSu .9s ease-out .5s both}
.gate.nt.nt-fx-in .intro-title .t1{animation:ntInLama 1.1s cubic-bezier(.7,0,.3,1) .8s both}
@keyframes ntInLama{from{clip-path:inset(-20% 100% -20% 0);opacity:1}to{clip-path:inset(-20% 0 -20% 0);opacity:1}}
.gate.nt.nt-fx-in .intro-title .t1::after{content:"";position:absolute;top:-6%;bottom:-6%;width:5px;left:0;background:linear-gradient(#fff0,#fff6e6,#ffb37a,#fff0);box-shadow:0 0 18px #ffb37a,0 0 40px #ff8a5a;opacity:0;animation:ntInRiga 1.1s cubic-bezier(.7,0,.3,1) .8s both}
@keyframes ntInRiga{0%{left:0;opacity:1}92%{opacity:1}100%{left:100%;opacity:0}}
.gate.nt.nt-fx-in .intro-title .t1 em{animation:ntInNeon 1.2s steps(1) 1.75s both}
@keyframes ntInNeon{0%{opacity:.08;text-shadow:none}12%{opacity:1}18%{opacity:.15}26%{opacity:1}31%{opacity:.3}45%,100%{opacity:1}}
.gate.nt.nt-fx-in .intro-title .t2{animation:ntInSpazio 1.3s ease-out 1.9s both}
@keyframes ntInSpazio{from{opacity:0;letter-spacing:.9em}to{opacity:1}}
.gate.nt.nt-fx-in .nt-luogo{animation:ntInSu .8s ease-out 2.4s both}
@keyframes ntInSu{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.gate.nt.nt-fx-in .intro-menu{animation:ntInPannello 1s cubic-bezier(.2,.8,.2,1) 1.2s both}
@keyframes ntInPannello{from{opacity:0;transform:translateX(48px)}to{opacity:1;transform:none}}
@media (max-aspect-ratio: 4/3){@keyframes ntInPannello{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}}
@media (prefers-reduced-motion: reduce){.nt-fx{display:none}.gate.nt .t1 .nt-fx-lucido{display:none}.gate.nt.nt-fx-pronto .intro-title .t1 em,.gate.nt .night-run-ignition{animation:none!important}}
`;
  document.head.appendChild(css);

  // la grana: una trama di rumore fatta una volta (192×192, grigi a caso)
  const grana = () => {
    const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'), im = x.createImageData(192, 192), d = im.data;
    let s = 1234567; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < d.length; i += 4) { const v = 70 + r() * 120; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    x.putImageData(im, 0, 0); return c.toDataURL();
  };
  const fx = document.createElement('div'); fx.className = 'nt-fx'; fx.setAttribute('aria-hidden', 'true');
  if (!fermo) {
    fx.innerHTML = '<div class="nt-fx-nebbia a"></div><div class="nt-fx-nebbia b"></div><div class="nt-fx-fari"></div><div class="nt-fx-grana"></div>';
    fx.querySelector('.nt-fx-grana').style.backgroundImage = `url(${grana()})`;
    let s = 99; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < TFX.polvere; i++) {
      const p = document.createElement('i'); p.className = 'nt-fx-p';
      p.style.cssText = `left:${(4 + r() * 92).toFixed(1)}%;--d:${(9 + r() * 9).toFixed(1)}s;--r:${(-r() * 18).toFixed(1)}s;--dx:${Math.round(-30 + r() * 60)}px;--o:${(0.25 + r() * 0.5).toFixed(2)};transform:scale(${(0.6 + r() * 1.1).toFixed(2)})`;
      fx.appendChild(p);
    }
    fx.style.setProperty('--nt-sweep', TFX.sweep + 's');
  }
  push.appendChild(fx);

  // il riflesso sul titolo: una copia del testo sopra, trasparente, col colore solo dove passa la luce
  const t1 = gate.querySelector('.intro-title .t1');
  if (t1 && !fermo) { const l = document.createElement('span'); l.className = 'nt-fx-lucido'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = t1.innerHTML; t1.appendChild(l); }

  // l'entrata: aspetta che la pagina si scopra (sigla.js toglie il velo) e che la scena sia pronta (nt-on)
  let entrata = false;
  const via = () => {
    if (entrata) return; entrata = true;
    gate.classList.remove('nt-fx-attesa'); gate.classList.add('nt-fx-in');
    setTimeout(() => { gate.classList.remove('nt-fx-in'); gate.classList.add('nt-fx-pronto'); }, 4200);
  };
  if (fermo || navigator.webdriver && !/[?&]titolofx=1\b/.test(location.search)) { gate.classList.add('nt-fx-pronto'); entrata = true; }   // prove automatiche: subito come a fine entrata
  else {
    gate.classList.add('nt-fx-attesa');
    const t0 = performance.now();
    const aspetta = () => {
      const velo = document.getElementById('sigla-velo'), sigla = document.getElementById('sigla');
      const pronta = gate.classList.contains('nt-on') || performance.now() - t0 > 4000;
      if (gate.hidden) { gate.classList.remove('nt-fx-attesa'); return; }
      if (!velo && !sigla && pronta) via(); else if (performance.now() - t0 > 20000) via(); else requestAnimationFrame(aspetta);
    };
    requestAnimationFrame(aspetta);
  }

  // profondità col mouse: la città segue il puntatore di poco, il titolo va al contrario (morbido, solo sul computer)
  if (!fermo && matchMedia && matchMedia('(pointer: fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const passo = () => {
      raf = 0; x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      gate.style.setProperty('--nt-mx', x.toFixed(2)); gate.style.setProperty('--nt-my', y.toFixed(2));
      if (Math.abs(tx - x) > 0.02 || Math.abs(ty - y) > 0.02) raf = requestAnimationFrame(passo);
    };
    gate.addEventListener('pointermove', (e) => {
      if (gate.hidden || gate.classList.contains('nt-avvio')) return;
      tx = (e.clientX / innerWidth - 0.5) * 2 * TFX.parallasse; ty = (e.clientY / innerHeight - 0.5) * 2 * TFX.parallasse * 0.6;
      if (!raf) raf = requestAnimationFrame(passo);
    });
  }
  window.NightTitoloFx = { TFX, via, stato: () => ({ entrata, classi: gate.className, effetti: fx.childElementCount }) };
})();
