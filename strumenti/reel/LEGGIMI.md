# Reel di presentazione (Instagram, TikTok, Shorts)

Video verticale 9:16 di circa 50 s con il gioco vero: schermata iniziale, editor del personaggio (la coda), prologo,
garage, quattro capitali, polizia, semaforo sul bagnato, officina di Luca, telefono, Supra col turbo. Ogni scritta è in
inglese con la traduzione italiana. Il suono dei motori è quello del gioco (`strumenti/teaser_audio.mjs`), sotto c'è
`audio/redline_at_midnight.mp3` (da controllare i diritti: vedi `LICENZE.md`). Niente nomi o profili nel video.

Serve Node con Playwright (Chromium) e `ffmpeg`. Dalla radice del repository, con `OUT` una cartella fuori dal repository:

```bash
node strumenti/reel/riprese.js OUT/riprese          # ~20 minuti: registra le riprese di strada (SHOTS in testa al file)
node strumenti/teaser_audio.mjs OUT/riprese         # il suono dei motori, uno per ripresa
node strumenti/reel/fermi.js OUT/fermi              # titolo, editor col codino, prologo, garage (e `prova.js` per l'officina: vedi sotto)
node strumenti/prova.js --vista 1920x1080 --out OUT/fermi soldi:50000 tappa:shop entra aspetta:1500 foto:officina
node strumenti/reel/cartelli.js OUT/cartelli        # le scritte in PNG trasparente (testi in CARDS)
python3 strumenti/reel/monta.py OUT                 # monta OUT/night_run_reel.mp4 (SEG in monta.py: ordine e durate)
```

Per rifarlo dopo un cambio del gioco basta rilanciare i passi che servono. `PROVA=1` nelle riprese fa un fotogramma
per ripresa (controllo veloce); `SOLO=02_roma` ne rifà una sola. Prima di ogni ripresa si mette la leva in D (dopo il
prologo è in P e l'auto non si muoverebbe). I video non vanno nel repository.

## Trailer da 0,3 secondi (v0.214)
Per Instagram, TikTok e Shorts: una fiammata allo scarico di 0,3 s (18 fotogrammi a 60 fps) ripetuta in loop, in verticale 9:16,
con gancio e tre righe in italiano e in inglese. Ripetuta 10 volte fa 3 s, il minimo dei Reels. Senza suono (si aggiunge il suono di
tendenza di Instagram). Niente lampi bianchi a schermo intero: a 3,3 ripetizioni al secondo darebbero fastidio.

```bash
node strumenti/reel/trailer03.js OUT/riprese                 # il gioco vero a 60 fps: fiammata di una Supra col kit Gruppo B blu (opzioni in testa al file)
node strumenti/reel/trailer03_testo.js OUT/testo             # le scritte in PNG (testi in TESTI, da cambiare a ogni patch)
python3 strumenti/reel/trailer03.py OUT --start 56 --cs 860 --cx 720 --cy 1100   # OUT/night_run_0-3s_it.mp4, _en.mp4 e le celle cella_it.mp4, cella_en.mp4
```
`--start` è il primo fotogramma della cella (di serie il primo evento di after-fire, 56 dà la fiammata più grossa), `--cs/--cx/--cy` il
quadrato di gioco ingrandito (in pixel del gioco, 2560 × 1440), `--ripeti` quante volte (di serie 10). Cambiare auto, kit o colore con
`--car`, `--kit`, `--col` di `trailer03.js`. Aggiornare il numero della patch e le righe in `TESTI` di `trailer03_testo.js`.
