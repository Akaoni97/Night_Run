# Come si provano le fiamme

## Test automatici (dalla radice, Node 22+)
```bash
node --test test/afterfire.test.js test/fiamme.test.js
node --test test/*.test.js
```
- `test/afterfire.test.js` (25): controllore a eventi, registro CSV, periodo refrattario, **tutti gli id dei cataloghi**
  (`TUNING_SUPRA`, `TUNING_V40`, `CARS`), contatori della fisica e **tre prove con la fisica vera** (E36 di serie: DFCO ma niente fuoco;
  pop & bang + decat + scarico da gara: eventi dopo il pedale mentre il DFCO è in corso; limitatore: un evento per taglio).
- `test/fiamme.test.js` (30): livelli, stili, tipi, momenti, caratteri, kit, colori, lunghezze, «Quando escono».
- Il pacchetto di ricerca ha il suo prototipo e 16 test indipendenti: `node --test docs/fiamme/ricerca_v0207/test/test_fiamme_eventi.test.js` (non fa parte della suite di `test/`).
- Il test `volano` è instabile su CI: un rerun, non toccarlo.

## Nel gioco (con il server locale)
```bash
python3 -m http.server 8765
```
Aprire `http://localhost:8765/index.html`, **cliccare la pagina** (senza un gesto vero l'audio resta sospeso), guidare.
- **Sviluppatori → «Fiamme · eventi di after-fire»**: interruttore del vecchio innesco (`nr_fiamme_ev`, ricarica), telemetria ogni 0,5 s, «Copia il registro (CSV)».
- Console: `nightRun.feTel()` (stato), `nightRun.feTel().csv()` (colonne `t,car,id,kind,cause,rpm,strength,visible,reason,heat`),
  `nightRun.feVisto(id)`, `nightRun.applica()`.
- Le righe del CSV senza fiamma hanno `reason`: `centralina_originale`, `il_tipo_non_spara_al_rilascio`, `giri_bassi`, `troppo_presto`, `energia_bassa`, `spento_dall_utente`...
- Prova a mano della scena: `Street2D.fiammaForzata = 'rally'` (tutte di quel tipo), `view2d.flamePal` (colore fisso).

## Strumenti
- `node strumenti/prova.js ...`: copione nel browser (vedi skill `night-run-prova`). Scenari e passi utili: `tappa:...`, `js:nightRun.engineTap()`, `js:nightRun.leva('D')`.
- `node strumenti/scarichi.js [--out cartella] [--solo id,id] [--nuda] [--rossa 0.8]`: foglio ingrandito per auto con la fiamma (o la marmitta rovente) nel punto dove la mette il gioco.
- `node strumenti/ascolta.mjs <auto> scoppi <file.wav>` (`POPS=1`) e `scoppi` / `rilascio` come copioni: il suono fuori dal browser.
- `node strumenti/ascolta_campioni.js ...`: campioni dei pezzi insieme a fisica e sintesi.
- `node strumenti/fumo.js`: prova di fumo (anche su GitHub).

## Cosa controllare dopo una modifica
1. E36 di serie, rilascio a 4.000-4.500 giri: **0 eventi**, `reason = centralina_originale`.
2. Pop & bang + decat + scarico da gara: 2-3 eventi in ~0,4 s, il primo 40-90 ms dopo il pedale.
3. Eventi = botti chiesti = scene disegnate (persi 0); conteggi nella telemetria.
4. 20, 30 e 60 fps danno gli stessi eventi.
5. Interruttore spento: il vecchio innesco funziona senza errori di console.
6. Tutti i tipi di Luca comprati, montati e salvati: dopo ricarica sono ancora lì.
