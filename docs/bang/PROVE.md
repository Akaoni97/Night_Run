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
