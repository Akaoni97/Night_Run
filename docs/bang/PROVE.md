# Prove del progetto bang

- Test: `node --test test/bang.test.js` (file presenti, mono 16 bit, niente saturazione, niente coda oltre 0,3 s, niente
  click, scelta per scarico, `popMute` di serie a 1).
- Rifare i file: `python3 strumenti/bang/genera.py` (tutti) o `... pieno secco`; `--catalogo /tmp/bang.wav` li mette in fila.
  Dopo aver cambiato un file alzare `BANG_VER` in `bang.js`.
- Sopra il motore, fuori dal browser:
  `POPS=1 SEL='{"ecu":"popbang","exhaust":"catback","cat":"sport","limiter":"msd"}' BANG=1 node strumenti/ascolta.mjs v40 scoppi /tmp/nuovo.wav 1`
  (senza `BANG` = i botti di prima, per il confronto; `BANG=cannone` forza un botto).
- Per Luca un MP3 col compressore del gioco:
  `ffmpeg -i in.wav -af "acompressor=threshold=-8dB:ratio=4:attack=3:release=120:knee=6,alimiter=limit=0.97" out.mp3`
- Nel gioco (console): `NightBang.suona('pieno')`, `NightBang.scelto`, `NightBang.n`, `NightBang.acceso(false)`;
  `localStorage.nr_bang_forza = 'secco'` fa suonare sempre quello.
- **Botto pulito (v0.267) come il video**: il gioco intero (compressore e campioni) col copione `giro` e la misura dei botti:
  `PULITO=1 NODE_PATH=/opt/npm-tools/node_modules node strumenti/ascolta_campioni.js golf '{"ecu":"popbang","exhaust":"catback","cat":"sport","__pops":1}' giro /tmp/golf.wav 1 1`
  poi `python3 strumenti/bang/misura.py /tmp/golf.wav 7.6 10.2` (rilascio): forma, bande e stacco da confrontare con
  `RIFERIMENTO.md`. Solo `dsp.js`: `SEL='{"ecu":"popbang"}' POPS=1 PULITO=1 node strumenti/ascolta.mjs golf rilascio /tmp/r.wav 1 1`.
- Rifare i campioni della stessa famiglia: `python3 strumenti/campioni_pezzi.py mappa/pop_bang limitatore/colpi` (poi `CMP_VER`).
- **Video col suono del gioco** (v0.272, per farlo vedere a chi non ha il computer): `NODE_PATH=/opt/npm-tools/node_modules node strumenti/filmato_botti.js out.mp4 [auto] ['{pezzi}']`
  (di serie 106 Rallye con pop & bang, scarico da gara, decat, MSD: prima, seconda, terza e quarta al limitatore, poi rilascio);
  `RITMI=mitraglia,dembow,shuffle SEC=3.6` = limitatore a ritmo da fermo, un ritmo dopo l'altro. Circa 5 minuti per 30 secondi.
- Limitatore a ritmo misurato: `ascolta_campioni.js p106 '{"ecu":"popbang","limiter":"msd","__pops":1,"__ritmo":{"passi":"2001201020012010","ms":75}}' limitatore /tmp/r.wav 1 1`.

