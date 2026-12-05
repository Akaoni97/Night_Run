# Aperti del progetto bang

## Da sentire (Luca)
- I cinque botti uno per uno (catalogo) e sopra il motore (V40 catback, Golf scarico da gara, Supra HKS): carattere,
  volume, quanti per rilascio. Si tara in `bang.js` (`BANG.g`, `gap`, `gapCaso`) e nelle ricette di `genera.py`.
- Sul PC vero, non solo nei WAV: il gioco ha un compressore sull'uscita che nei WAV di `ascolta.mjs` non c'è (negli MP3
  mandati è simulato con ffmpeg).

## Da fare
- Scheda **Suoni** dell'officina: ascoltare e scegliere il botto a mano per auto (oggi lo sceglie `bangScegli`).
- Interruttore nella scheda Sviluppatori (oggi solo `localStorage` `nr_bang` o `NightBang.acceso(false)` in console).
- Anti-lag (`mappa/antilag`): resta il campione di prima; deciderne uno della libreria.
- Più botti: V8 e muscle (sotto più lungo), rotativo, botto in galleria (un'eco voluta solo lì? Luca non vuole eco: chiedere).
- Il borbottio al rilascio (`addBurble`) resta sintetizzato: da rivedere dopo i botti se serve.
