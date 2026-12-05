# Storia del progetto bang

## v0.251 · 05/12/2026 · cognato (Luca)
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
