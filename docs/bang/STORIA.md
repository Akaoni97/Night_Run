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

