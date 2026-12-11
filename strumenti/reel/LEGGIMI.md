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

## Trailer da 0,3 secondi (v0.225)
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

## Lampi da 0,3 secondi esatti (v0.226)
Un solo colpo da 3 decimi di secondo (18 fotogrammi a 60 fps), 1080 × 1920: inglese grande, italiano piccolo. Tre modi: `limiter`
(Supra al limitatore con fiammate a ritmo e barra dei giri che rimbalza), `neon` (il neon di Russian Kùstòm che si accende), `flame`.
```bash
node strumenti/reel/trailer03.js OUT/lim  --limiter 1 --kit drift --col blu --gear 3 --rpm0 5600 --sec 1.6 --pattern "0:1"
node strumenti/reel/trailer03.js OUT/neon --neon '#b07bff' --neonon 30 --kit nessuno --gear 3 --rpm0 3600 --sec 1.4 --pattern "0:0.4"
node strumenti/reel/flash03_testo.js OUT/testo                # testi in TESTI (tag, due righe grandi, sottotitolo italiano)
python3 strumenti/reel/flash03.py OUT/lim  --modo limiter --testo OUT/testo/testo_limiter.png --out OUT/flash_limiter.mp4 --start 41
python3 strumenti/reel/flash03.py OUT/neon --modo neon    --testo OUT/testo/testo_neon.png    --out OUT/flash_neon.mp4 --neonon 30 --cx 1000 --cy 1100
python3 strumenti/reel/flash03.py OUT/riprese --modo flame --testo OUT/testo/testo_flame.png  --out OUT/flash_flame.mp4 --start 56
```
`--ripeti 10` allunga a 3 s (minimo di Instagram Reels). Un video da 0,3 s sta bene in Storie, annunci e loop; i Reels lo rifiutano.

## Reel «garage»: tutte le auto, una dopo l'altra (v0.229)
Una pubblicità verticale 9:16 di 69 s (a 125 BPM: una macchina ogni 4 tempi, 1,92 s) che presenta in sequenza le 32 auto del gioco
(senza autobus, furgone, ambulanza, carro attrezzi e Doblò), ognuna nella sua città, di notte, con la scheda animata in stile Need for
Speed Underground (marca, nome, luogo, frase in inglese con la riga italiana piccola, barre CV, Nm, kg), colpo di zoom a tempo di musica,
bagliore, righe di velocità, sbavatura rosso-blu e il passaggio alla prossima con una rotazione a scatto. Apertura con logo e contatore
fino a 32, chiusura con la griglia di tutte le auto e «NIGHT RUN · IN DEVELOPMENT». Musica `audio/house/midnight_redline.mp3` montata a
battute, motore vero di ogni auto (`teaser_audio.mjs`), «whoosh» ai passaggi. Niente «gratis», «free» né indirizzo del repository.
Ordine, luoghi e testi: `strumenti/reel/garage_dati.json` (CV, Nm e kg vengono dalle schede del gioco).
```bash
RANGE=0-8 node strumenti/reel/garage.js OUT/riprese          # le riprese (4 processi insieme con RANGE=0-8, 8-16, 16-24, 24-32; ~25 minuti)
node strumenti/teaser_audio.mjs OUT/riprese                  # il motore di ogni ripresa
RANGE=0-8 node strumenti/reel/garage_card.js OUT             # le schede animate (idem 4 processi)
node strumenti/reel/garage_titoli.js OUT                     # apertura e chiusura
python3 strumenti/reel/garage.py OUT                         # il montaggio → OUT/video_muto.mp4 (2.074 fotogrammi, ~15 minuti)
python3 strumenti/reel/garage_audio.py OUT                   # musica, motori, whoosh → OUT/night_run_garage.mp4
```
`SEC` (di serie 2,8) allunga le riprese, `--solo A-B` di `garage.py` rifà solo certi fotogrammi.

## Reel della centralina (v0.270)
Verticale 9:16 di 34 s sulla scheda **Centralina** di Da Luca Tuning: gancio con la Supra al limitatore a ritmo, l'officina, la
centralina che si compra, le mappe pronte coi cavalli che salgono (+32 CV con Pista), l'anticipo troppo alto che fa il battito in
testa (−18 CV), il limitatore a ritmo con la sequenza che si accende a tempo coi botti, prima/dopo (limitatore di serie e ritmo
«Galoppo») e chiusura. Due versioni: tutta in inglese (anche la scheda del gioco ripresa in inglese) e tutta in italiano; suono del motore vero a tempo coi fotogrammi (un botto
per ogni taglio, come nel gioco), house del gioco sotto la scheda.
```bash
node strumenti/reel/centralina_ui.js OUT/ui                       # la scheda passo per passo, a densità doppia (passi.json: dove tocca il dito)
node strumenti/reel/centralina_ui.js OUT/ui_en --lingua en        # la stessa scheda in inglese (stampa le frasi senza traduzione)
node strumenti/reel/trailer03.js OUT/strada_cuore   --limiter 1 --kit drift --col blu --gear 3 --rpm0 6900 --sec 4 --pattern "0:1" --sel '{"ecu":"popbang","limiter":"msd"}' --ritmo cuore
node strumenti/reel/trailer03.js OUT/strada_galoppo --limiter 1 --kit drift --col blu --gear 3 --rpm0 6900 --sec 4 --pattern "0:1" --sel '{"ecu":"popbang","limiter":"msd"}' --ritmo galoppo
node strumenti/reel/trailer03.js OUT/strada_serie   --limiter 1 --kit nessuno --gear 3 --rpm0 6900 --sec 3 --pattern "0:1" --sel '{"limiter":"oem","ecu":"oem"}'
node strumenti/reel/centralina_audio.mjs OUT/strada_cuore 4       # e così per strada_galoppo (4) e strada_serie (3): OUT/strada_X/suono.wav
node strumenti/reel/centralina_testi.js OUT/testi                 # scritte e cartellini in inglese e in italiano (TESTI e BOLLI)
LINGUA=en python3 strumenti/reel/centralina.py OUT                # → OUT/night_run_centralina_en.mp4 (SOLO=12.5 fa un fotogramma solo in PNG)
LINGUA=it python3 strumenti/reel/centralina.py OUT                # → OUT/night_run_centralina_it.mp4
```
La scaletta (tempi, foto, cartellini) è in `SCALETTA` di `centralina.py`. `trailer03.js` ha preso `--sel` (pezzi in più) e `--ritmo`
(melodia di `ECU_RITMI`) e con loro salva `log.json`; `strumenti/ascolta.mjs` ha `GAIN=0.5` (abbassa il WAV) e con `RITMO` senza
`BANG` chiede un botto a ogni taglio, come gli eventi di after-fire del gioco.

## Reel «Panda Stage 1»: lo scarico che diventa rovente (07/12/2026)
Verticale 9:16 di ~35 s a 30 fps, chiesto da Luca: Fiat Panda 1000 Fire (la 141) con le modifiche di primo livello (terminale,
filtro a pannello, mappa rivista, collettore 4-1, camme sportive, kit 1.1, gomme, molle, autobloccante, frizione, pastiglie,
alleggerimento; **niente turbo**), 3ª tirata, cambiata tranquilla, 4ª a fondo fino al limitatore finché il calore corre sotto
l'auto e il terminale si arrossa (la marmitta vera del gioco, `marmittaCalore`), poi molla in 4ª e mette la 5ª: lo scarico si
raffredda. Gancio, titolo con i pezzi, cruscotto (marcia, giri, km/h, temperatura dello scarico da `meta.json`), zoom sullo
scarico, tratti accelerati, chiusura. Il cruscotto sta basso e compatto: sotto l'auto si deve vedere lo scarico. Suono: il motore vero rifatto dal registro della ripresa.
```bash
node strumenti/reel/trailer03.js OUT/panda141 --car panda141 --preset stock --paint orig --kit nessuno --col naturale \
  --fps 30 --jpg 1 --sec 52 --gear 3 --rpm0 3000 \
  --sel '{"exhaust":"terminale","intake":"pannello","ecu":"remap","fuel":"pompa","tires":"sport","suspension":"springs","final":"lsd","clutch":"sport","brakes":"pastiglie","weight":"s1","cat":"sport","cams":"sport","special":"sp1"}' \
  --marce "0:3:1,6.4:3:0,6.6:4:0,7.1:4:0.5,7.6:4:1,33:4:0,34.6:5:0,35.4:5:0.2"      # ~15 minuti
CATPOP=1 EVENTI=1 node strumenti/reel/centralina_audio.mjs OUT/panda141 52 1 1 0.5   # OUT/panda141/suono.wav
python3 strumenti/reel/panda.py OUT                                                 # → OUT/night_run_panda141.mp4 (~4 minuti)
```
`trailer03.js` ha preso `--marce` (copione `secondo:marcia:gas`), `--fps`, `--jpg 1` e in `meta.json` marcia, `marm` (terminale
0-1) e `sotto` (calore sotto l'auto). `panda.py` vuole i caratteri del gioco in TTF in `OUT/font` (`russo`, `silkb`, `vt`,
`barlow`: `TTFont(woff2).flavor = None` di fontTools); scaletta in `SEG`, `SOLO=12.3` fa un fotogramma PNG.

## Reel «Delta Stage 1» (11/12/2026, v0.333)
Come quello della Panda, con la Lancia Delta HF Integrale col passo giusto della v0.321: primo livello di pezzi (turbo e integrale),
3ª, 4ª a fondo fino al limitatore (6.800 giri) finché il calore corre sotto e lo scarico si arroventa, poi la 5ª e si raffredda. ~30 s.
I comandi (ripresa con `trailer03.js --car delta`, suono con `centralina_audio.mjs`, montaggio con `delta.py`) sono in testa a
`strumenti/reel/delta.py`. Dove sta l'auto nell'inquadratura (`car_left`) è misurato sui fotogrammi della Delta: per un'altra auto va rimisurato.
