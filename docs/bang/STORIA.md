# Storia del progetto bang

## v0.253 · 05/12/2026 · cognato (Luca)
- Luca: il bang è sporco, troppo eco, troppo alto, gratta. Prima i botti erano rumore sintetizzato in `dsp.js` che
  passava nel tubo risonante e saturava (`tanh`), più i campioni della centralina col riverbero di `CMP_ENV`, spesso tutti
  e due insieme e a raffica.
- Nasce la libreria: cinque botti (pieno, secco, cannone, schiocco, doppio), quattro varianti l'uno, fatti a codice
  (schiocco d'attacco, botta nei medi, nota che cade, sub, coda corta), secchi, -1 dBFS. `bang.js` li suona uno per
  botto di `dsp.js`, che non li suona più (`popMute`).
- Meno e più distanziati: almeno 90 ms + fino a 70 ms a caso tra due botti (prima anche 8-25 al secondo: «gratta»),
  livello generale 0,2, al massimo 4 insieme.
- `strumenti/ascolta.mjs`: `BANG=1` (o `BANG=<id>`) mette i botti della libreria come nel gioco, `SEL='{...}'` monta
  qualunque pezzo.

## v0.262 · 05/12/2026 · cognato (Luca)
- Luca: la libreria «fa cagare / non si sente»; quello di prima andava quasi bene, era da fare nitido, senza riverbero né eco.
  Misurato: i file della libreria avevano quasi tutto sotto i 120 Hz (dalle casse del PC e del telefono non arriva) e il livello
  0,2 li lasciava 12 dB sotto il vecchio botto nella banda che si sente. Il botto di prima invece girava nel tubo che risuona
  (coda di 150-400 ms), passava dall'eco dell'ambiente (in città rimbalzi a 19-53 ms, in galleria riverbero forte) e arrivava
  contro il tetto dell'uscita (`tanh`): saturazione, il «grattato». In più raffiche di crepitii a 4-10 ms e botti senza respiro.
- **Botto pulito** in `dsp.js` (`fx.popClean`, di serie nel gioco da `dspCfg`): stessa voce di prima (altezza, schiocco, colpo
  sordo, boato dell'auto in `voice.pop`) più l'onda d'urto a N dell'inizio (1-2 ms) e un corpo nei medi bassi (banda a 230 Hz ×
  altezza dei botti) che si sente anche dalle casse piccole; niente tubo, niente eco, niente tetto (solo uno morbido suo oltre ~0,5),
  tagliato sotto i 55 Hz; coda sotto i -30 dB dopo 150 ms; i botti nati da soli almeno 80-180 ms l'uno dall'altro, le sgranate
  sono «pa-pa-pam» (colpi distinti a 35-70 ms), un filo più alti ai giri alti (come dicono anche quelli di BeamNG). Anche il
  borbottio va all'uscita a parte. `localStorage` `nr_botti_vecchi = '1'` (Sviluppatori) rimette quello di prima.
- Campioni dei pezzi: i botti di centralina e limitatore su un gruppo asciutto (`botti`, niente riverbero né eco); la centralina
  pop & bang porta `mappa/pop_bang` (botti separati) invece del crepitio fitto `mappa/crackle`.
- Libreria di file (`bang.js`): **spenta di serie**, resta come prova (Sviluppatori o `nr_bang = '1'`).
- Online: nessuna registrazione vera di botti con licenza libera raggiungibile da qui (i pacchetti di backfire trovati sono a
  pagamento); dalla letteratura sul suono procedurale (esplosioni, spari) l'idea dell'onda d'urto a N all'inizio.

## v0.267 · 06/12/2026 · cognato (Luca)
- Luca manda il video di riferimento (short «Top 5 pops and Bangs from cars»): vuole i botti così, «come fragore, volume, eco».
  Misure in `RIFERIMENTO.md`: il botto vero è una raffica di rumore larga che resta piena 12-20 ms e poi crolla, con una coda di
  strada morbida senza ripetizioni, a raffiche di 3-7 botti a ~150 ms con le pause.
- **Botto pulito rifatto** in `dsp.js` (solo con `fx.popClean`, quello di serie): raffica di rumore rosa (banda 130 Hz-7 kHz,
  più cupa o più chiara secondo `voice.pop.f` e `crack`) piena 11-18 ms che sfarfalla ogni 1-4 ms, poi giù (tau 9 ms), sopra la
  voce di prima più bassa; onda d'urto a N come prima. Coda di strada diversa a destra e a sinistra (si apre ai lati, non è un
  rimbalzo): −7 dB a 30 ms, −21 a 100 ms in strada, più lunga e più bassa in città e in galleria (`botto.codaRT`, `codaK`).
  Il botto fa abbassare motore e borbottio per un attimo (fino a −4,4 dB, `pcDk`); borbottio a metà sotto i botti
  (`botto.bur`); botti nati da soli a raffiche (3-7 a 110-180 ms, poi 0,25-0,9 s, `pcRaf`), «pa-pa-pam» a 60-90 ms.
  `popG` 0,72 (era 0,85): niente tetto, niente saturazione. Manopole in `this.botto` nel costruttore.
- Campioni `mappa/pop_bang` e `limitatore/colpi` rifatti con la stessa ricetta (`botto_strada` in
  `strumenti/campioni_pezzi.py`, senza saturazione né slap), `CMP_VER` 6.
- `strumenti/ascolta.mjs`: l'ambiente (5° argomento) e `POPS` non arrivavano più alla prova (erano finiti in un commento).

## v0.272 · 06/12/2026 · cognato (Luca)
- Luca: botti «bellissimi, nitidi, corposi», ma un pelo più presenti. `popG` 0,82 (era 0,72), duck sotto il botto −6 dB (era −4,4),
  `cmpLimG`: il 100 % è il vecchio 200 % (al limitatore erano a metà: con il motore a gas pieno non uscivano).
- Il limite vero: a gas pieno il motore è quasi al massimo dell'uscita e il botto (tetto 0,98) non può stargli sopra di molto;
  nel limitatore a ritmo il motore scende di 8 dB e quasi tace sotto ogni colpo, così il botto esce (stacco 300 Hz-8 kHz ~11 dB contro ~5).
- Limitatore a ritmo suonato da `dsp.js` (sequencer al campione, `addSeqPop`): accenti, swing, un botto per colpo esatto. Dettagli in `DIARIO.md`.
- v0.294 (08/12, cognato): **suoni definitivi** (Luca: «vanno benissimo così»). Tolti da Sviluppatori «Botto pulito» e «Libreria di file (prova)»: il botto pulito di `dsp.js` è l'unico (`bottiVecchi()` sempre falso), la libreria `bang.js` resta nel codice ma spenta (si accende solo da console con `NightBang.acceso(true)`), le vecchie chiavi `nr_botti_vecchi`, `nr_bang`, `nr_bang_forza` si cancellano all'avvio (con la libreria accesa da una prova vecchia Luca sentiva sparire i botti).
