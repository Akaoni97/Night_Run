# Storia delle fiamme (cronologia)

Una voce per intervento, dalla più vecchia. Si aggiunge in fondo. Le versioni sono quelle di `VERSIONI.md`.

| Versione | Data | Chi | Cosa e perché |
| --- | --- | --- | --- |
| v0.44-v0.45 | 20/11 | proprietario | Fiamme secondo il tuning: botto, fiamma libera, ossidrica; al rilascio più frequenti, bella fiammata sopra i 5.000 giri. |
| v0.117-v0.120 | 23/11 | proprietario, cognato | Fiamme dal punto vero dello scarico (anche laterale) per 23 auto; allineate al terminale; **marmitta rovente** (si arroventa tenendo i giri alti); `strumenti/scarichi.js`. |
| v0.143 | 24/11 | proprietario | Primo kit di fiamme da Luca Tuning (Ossidrica, Lanciafiamme, Mitraglia, Smeraldo, Neon), scheda Fiamme, anteprima. |
| v0.160 | 24/11 | cognato | Le fiamme escono anche sull'auto in officina mentre sgasi (rulli dal vivo). |
| v0.169-v0.170 | 26/11 | cognato | **Fiamme con carattere**: scena a più spari che cambia forma (`fiamme2d.js`), `fiammaTipo`/`fiammaCopione`, sette bande di colore, lingue, grumi a goccia. |
| v0.200 | 29/11 | cognato | Tre lunghezze delle fiamme salvate per auto con anteprima dal vivo. |
| v0.203 | 29/11 | cognato | **Fiamme per ogni stile di tuning**: 9 stili e 21 tipi, 5 caratteri nuovi (`jdm`, `drift`, `super`, `muscle`, `nitro`), miscela per momento (`mom`), requisiti (turbo, 6 cilindri, diesel), «Quando escono», bagliore, scheda per stili. PR 41. |
| v0.209 | 29/11 | cognato | **Fiamme a eventi** dal pacchetto «Fiamme Research» (`ricerca_v0207/`): rilascio dal pedale e non dal DFCO, `afterfire.js`, evento unico con ID, suono e scena dallo stesso istante, di serie niente fuoco, telemetria e CSV in Sviluppatori. PR 42, merge `225ef34`. 25 test nuovi. |
| v0.230 | 02/12 | cognato | **Fiamme più corte**: metro = Borbottio dello stile Strada (`FIAMMA_REF`), tetto per carattere (`FIAMMA_LUNG`, ≤ 1,15 volte il Borbottio), Lanciafiamme fino al triplo; forma variabile (aderente/slanciata, pezzi incandescenti, seconda lingua); ossidrica e allungamento in velocità ridotti. Perché: rally, drift, drag e Lanciafiamme superavano le 150 unità. |

## Decisioni prese (da non rimettere in discussione senza motivo)
- **Il momento conta più del numero di fiamme** (v0.209): non si chiede più fuoco dappertutto, si chiede causalità.
- **DFCO ≠ rilascio**: `sim.cut === 1` non arma più la fiammata; resta un dato fisico (niente benzina), non un innesco.
- **Di serie niente fuoco**, nemmeno sulla Supra (era 3 scene di borbottio, ora 0): il fuoco viene da centralina, anti-lag, taglio d'accensione, flat-shift o da un tipo di Luca.
- **I tipi di Luca restano disponibili su qualunque benzina** (effetto «nel pacco»): decisione provvisoria, da confermare con Nico (vedi `APERTI.md`).
- **Il catalizzatore toglie il fuoco, non il botto**: energia udibile e visibilità separate.
- **Periodo refrattario 0,5 s** tra due rilasci (un pedale che sbatte generava 242 eventi) e `maxEta` 0,6 s per gli eventi vecchi.
- **Interruttore di ritorno** al vecchio innesco (`nr_fiamme_ev`), da tenere finché Luca non ha sentito e visto tutto a 60 fps.

## Cosa è stato scoperto provando (utile a chi tocca il codice)
- Con audio e senza `sound: true` sull'evento il botto non veniva mai chiesto: i test puri non lo vedevano, lo ha visto solo il gioco vero → ogni evento porta `sound`, c'è un'asserzione.
- Gli id dei cataloghi (Supra: haltech, link, hks, apexi, tomei, blitz, straight; V40: turboback) mancavano nei dizionari `FE`: c'è un test che li legge tutti dai cataloghi veri.
- Il DFCO si innesca solo con pedale < 0,02; il limitatore a ~3,3 s di gas pieno in 1ª-2ª; un test con la fisica vera deve guidare davvero la cambiata.
- Il rilevamento della fiamma su screenshot è falsato dalla carrozzeria rossa: filtrare giallo/bianco o marcare i fotogrammi per ID evento.
- Il test `volano` è instabile su CI (27 contro 18): un rerun basta, non c'entra con le fiamme.
| v0.268 | 06/12 | Taurus | Stato dell’auto legge esito e giri dell’ultimo rilascio, senza confondere i botti di una cambiata. Nessuna regolazione dell’after-fire. |
| v0.275 | 06/12 | cognato | **Calore che corre sotto l'auto**: prima che il terminale si arrossi, un riflesso rosso sotto la scocca parte dal motore (asse davanti) e scorre indietro fino alla marmitta; arriva in fondo quando la marmitta comincia (`marmittaSotto` in `fiamme.js`, da `MARMITTA.sotto` × `inizio` a `inizio`), così i tempi del terminale non cambiano. Niente pezzo rovente a vista, solo il riflesso; di giorno spento, col buio sale (`fxSottoCalore` in `effetti2d.js`, `marmSotto` nello stato di render). |
| v0.276 | 06/12 | cognato | Il calore sotto l'auto anche di giorno, tenue (30 %) come il riflesso della marmitta; di notte pieno. |
| v0.279 | 06/12 | cognato | Calore sotto l'auto rifatto: da dietro la ruota davanti, sotto la ruota dietro, sulla stessa linea e dello stesso colore del riflesso della marmitta e in proporzione; `marmittaCalore` (fiamme.js) lega riflesso e marmitta: sale tirando, rientra alla cambiata, al limitatore arriva e da lì la marmitta parte dal minimo coi tempi di sempre; mollando prima la marmitta, poi il riflesso. |
| v0.280 | 06/12 | cognato | Calore sotto l'auto: mollando non rientra più nel motore, si spegne tutto insieme e piano (`marmittaCalore.i`, `MARMITTA.sotto.accende/coda`), insieme alla marmitta, con un filo in più verso il motore (`SOTTO.motore` in `effetti2d.js`, `marmSottoI` nello stato di render). |
| v0.285 | 06/12 | cognato | Marmitta: tempi per auto (`marmittaTempi`, `MARMITTA.tempo`/`quota`): incandescente al limitatore dopo ~16,5 s (normale di serie), ~14 (turbo di serie), 12-10 (un po' modificata), 9-5 (tanto modificata); stesse proporzioni, anche il raffreddamento più lungo. |
| v0.288 | 07/12 | cognato | Marmitta: `attesa` negli alti giri prima che cominci il lumino rosso (moderna di serie 19 s, turbo di serie 15, medio 12-9, tanto lavorata 5-4), poi calore e marmitta proporzionali (`MARMITTA.dopo`); `w` in `marmittaCalore`. |
| v0.290 | 08/12 | cognato | Marmitta: corsa del rosso dal motore allo scarico il doppio più lenta (`MARMITTA.dopo.sale` 0,36, minimo 3 s), lumino 1-2 s prima (`anticipo`). |
| v0.294 | 08/12 | cognato | Fiamme a eventi definitive: tolto da Sviluppatori l'interruttore «Fiamme a eventi» con telemetria e CSV; `FE_FLAG` sempre vero, `nr_fiamme_ev` cancellata all'avvio (`nightRun.feTel()` resta per la console). |
