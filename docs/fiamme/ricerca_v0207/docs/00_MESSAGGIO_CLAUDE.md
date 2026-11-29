# MESSAGGIO DA LUCA A CLAUDE · PRIORITÀ FISICA FIAMME

Claude, ho fatto analizzare **la versione reale v0.207** di Night Run e un'ampia serie di fonti tecniche (MoTeC, Haltech, Hondata, HPA, Garrett e documentazione sui catalizzatori). Ti consegno un pacchetto di ricerca, una diagnosi puntuale e un prototipo di logica a eventi già testato. **Non limitarti a spostare una soglia RPM o ad aumentare il numero delle fiammate.** Il problema è *quando* il gioco le fa apparire, soprattutto quando lascio il gas ai medi giri.

## Cosa voglio vedere come giocatore

Sono su una benzina calda a 3.500–4.500 giri, spingo, poi alzo il piede. La macchina si comporta davvero come il suo motore e il suo scarico:

- **Di serie**, centralina originale e catalizzatore presente: normalmente **non sputa fuoco**. Al massimo un piccolo borbottio plausibile.
- **Con scarico aperto e mappa crackle**, dopo il rilascio sento 2–4 colpi coerenti. Qualche fiammella corta può comparire anche sotto i 5.000 giri se caldo e alimentato; non la voglio a ogni frame e non la voglio sempre identica.
- **Con turbo e anti-lag reale**, si sentono colpi più decisi e il turbo ha un motivo per restare più in pressione. Il semplice turbo, senza ALS, non equivale a fiamme automatiche.
- **Al limitatore**, distinguere taglio benzina da taglio accensione. Una sgasata non deve fare 50 fiammate perché il render va a 50 FPS.
- **In cambiata**, la fiammata JDM/drag ha senso solo dove esiste il tipo di cut e il momento del kit. Cambio normale e flat-shift non sono la stessa cosa.
- **Il motore, lo scoppio e la fiamma** devono «suonare» insieme. Se la fiamma parte in un fotogramma e il botto mezzo secondo dopo, per me è sbagliato.
- **I kit da Luca** (21 tipi + «Come viene», nove stili, lunghezze, colori e selettore «Quando escono») devono restare disponibili con gli acquisti conservati. Non buttare via tutta la grafica: ha già effetti bellissimi, va sistemato l'innesco.

## Il difetto tecnico che ho individuato

`sim.js:397–401` imposta `cut === 1` quando c'è **DFCO**, il taglio di carburante in decelerazione. `index.html:3665–3669` prende proprio `cut === 1` per l'innesco `lift` e gli dà una finestra di 1,6–2,8 s. La grafica `effetti2d.js:613–616` aspetta spesso il contatore `popBus` del DSP e controlla `fkind`/intensità proprio quando arriva il messaggio. Se il pop è asincrono o la finestra è chiusa, **il disegno potrebbe saltare** (questa seconda causa va verificata con log, non è provata).

Ti chiedo una **correzione di architettura minima ma vera**:

1. **Rileva il rilascio dal pedale** e memorizza RPM/carico in quell'istante (evento `THROTTLE_LIFT`). Non riconoscerlo dall'entrata in DFCO.
2. **Introduci uno stato transitorio di combustibile/after-fire** coerente con ECU stock, mappa pop e ALS; se c'è DFCO pieno non simulare una raffica infinita di carburante bruciato.
3. **Unifica i segnali** `fiamma/suono/lampo` in eventi con `ID` e timestamp, in modo che il render e `EngineDSP` non decidano separatamente quando sparare.
4. **Rispetta realmente** il catalizzatore, lo scarico, la temperatura, il tipo limitatore e i requisiti del kit; niente cutoff netto «sotto 5000 zero, sopra 5000 enorme».
5. **Preserva e riusa** le scene già ottime di `fiamme2d.js` e `fiammaCopione`; sincronizza un vero trigger col carattere del kit.
6. **Aggiungi una scheda di debug sviluppatori** (anche minimale) con ultimo evento, RPM del rilascio, motivo «non ha sparato», delta audio/video e log CSV.
7. **Scrivi i test del bug**, non soltanto quelli di catalogo: 4.100 RPM rilascio con pop map, stock, catalizzatore, ALS, limiter fuel/spark, 20/30/60 FPS, audio on/off, cambio vettura e salvataggi.
8. **Prova sul gioco reale**, dentro e fuori Luca Tuning, con V40, 205, E36, Supra e diesel. Riporta eventuali limiti che non sei riuscito a verificare, senza spacciarli per completati.

## File del pacchetto

`01_RICERCA_FISICA.md` = teoria e fonti; `02_AUDIT_REPO_V0207.md` = punti precisi del codice; `03_ARCHITETTURA_E_INTEGRAZIONE.md` = design, API, pseudocodice, istruzioni; `04_TEST_E_SCENARI.md` = 22 scenari P0 e controllo 21 kit; `05_FONTI_URL.md` = URL originali; `modello/fiamme_eventi.js` = prototipo puro che genera eventi; `test/test_fiamme_eventi.test.js` = prove automatiche.

**NOTA:** Il prototipo del pacchetto è un riferimento di logica, **non** un patch da incollare integralmente. Non usa tutti i segnali della `SupraSim` e non ha già i callback per EngineDSP. È tuo compito adattarlo senza introdurre regressioni.

## Come voglio la consegna finale da te

- Un commit con versione incrementata in `VERSIONI.md`, entry in `DIARIO.md` e indicazione tecnica in `MODIFICHE_CODEX.md` solo se pertinente, secondo regole di `AGENTS.md`.
- Modifica minima ai file pertinenti, senza rifare l'officina, l'economia o le auto.
- Tabella **prima/dopo**: scenario 205 a 4.000 RPM stock vs crackle, V40 a 4.200, E36 con scarico, Supra con ALS, limitatore fuel vs spark.
- Risultati dei **test automatici** reali (conteggio) e della prova grafica/audio nel browser, possibilmente con telemetria e video.
- Dimostrazione che tutti gli stili, i colori, le lunghezze, gli acquisti e i salvataggi sono intatti.
- Chiarezza nel distinguere *correzione implementata*, *calibrazione approssimata* e *lavori ancora aperti*.

**Obiettivo finale:** premere il gas, sentire il motore lavorare, mollare a 4.000 giri e capire immediatamente, da un botto e una fiammella (oppure dal loro giusto silenzio), che **la meccanica dietro è coerente**. La fiamma deve avere una causa, non un numero casuale.

*Non modificare `main` con push forzati; prima aggiornati sull'ultima versione. Luca vuole una meccanica che funzioni, non soltanto un effetto scenografico più vistoso.*
