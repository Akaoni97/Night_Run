# La demo di Night Run (v0.216)

Una copia del gioco da far provare gratis: **fino al km 50** (tutti i locali del primo giro, Casinò compreso, e l'arrivo
a Roma), **niente storia tranne il prologo**, niente scheda Sviluppatori. Al km 50 esce «Fine della demo» coi record
del giocatore; si può tornare al km 27 e continuare a girare. Le classifiche online valgono anche lì (velocità massima,
miglior 400 m, Casinò; «Più lontano» no, finirebbe per tutti al km 50).

## Costruirla (un comando, dalla radice del repository)

    node strumenti/demo.js ../night-run-demo --zip ../night-run-demo.zip

Viene una cartella (da provare con `node strumenti/prova.js --radice ../night-run-demo ...`) e uno zip di ~95 MB.
Ogni volta che il gioco cambia si rifà con lo stesso comando. Cosa resta fuori e perché: in testa a `strumenti/demo.js`;
cosa fa dentro il gioco: `demo.js`. In un gioco nel browser tutto quello che c'è si può leggere: per questo i file della
storia nella demo **non ci sono proprio**, non sono solo nascosti.

## Metterla su itch.io (gratis)
1. Account su https://itch.io → **Upload new project**.
2. Titolo «Night Run: The Last Highway (Demo)», **Kind of project: HTML**, prezzo **No payments** (o «gratis, offerta
   libera»).
3. **Uploads**: carica lo zip e spunta **This file will be played in the browser**.
4. **Embed options**: grandezza 1280 × 720, spunta **Fullscreen button** e **Mobile friendly** se volete.
5. Copertina (630 × 500) e qualche foto: le possiamo fare dal gioco. Poi **Save** e **Public** quando siete pronti.

Prima di pubblicare: mettere i link ai vostri profili in `DEMO.link` (`demo.js`), così compaiono nella schermata finale.

## Versione per Windows della demo
Si può fare con lo stesso programma di `desktop/` puntandolo alla cartella della demo: è il passo dopo, quando decidete
se serve oltre a quella nel browser.
