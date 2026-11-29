# Fiamme, scoppi e after-fire · il fascicolo

Un posto solo per tutto quello che riguarda le fiamme dello scarico, così chi arriva (Luca, Nico, Claude, Kimi...)
non riparte da zero: si legge qui, si lavora, si **aggiorna qui**.

Partire da questo ordine:
1. `MAPPA.md` · quali file fanno cosa e come scorre un evento dalla fisica allo schermo e alle orecchie.
2. `STORIA.md` · cronologia delle versioni (v0.44 → oggi) con le decisioni prese e il perché.
3. `APERTI.md` · cosa manca, cosa è approssimato, cosa va deciso con Nico, idee in coda. **Da tenere aggiornato.**
4. `PROVE.md` · come si prova (test, gioco vero, telemetria, CSV, strumenti).
5. `ricerca_v0207/` · il pacchetto «Fiamme Research» consegnato da Luca il 29/11/2026 (diagnosi, fisica, audit del
   codice, architettura, scenari di prova, fonti, prototipo con i suoi 16 test e i log). È la base teorica della v0.209:
   non si modifica, si cita.

## Regole di lavoro (valgono sopra tutto il resto)
- **Causalità prima dell'effetto**: una fiamma esiste solo se c'è una causa meccanica (pop & bang, rimappatura, anti-lag,
  taglio d'accensione, flat-shift) o se è un tipo scelto da Luca Tuning. Il rilascio si riconosce dal **pedale**, non dal
  DFCO (`sim.cut === 1` = niente benzina in decelerazione).
- **Un solo evento** (`afterfire.js`) per fiamma, botto e lampo, con ID e orario di simulazione. Niente più orologi
  separati per grafica e suono, niente caso a ogni fotogramma.
- **Il catalizzatore toglie fuoco, non rumore.** Energia (udibile) e visibilità (dopo catalizzatore e scarico) sono due numeri.
- I **21 tipi, 9 stili, colori, lunghezze, «Quando escono», requisiti e salvataggi** si conservano: ogni ampliamento
  non deve rompere acquisti e partite già fatte (niente migrazioni senza avvisare).
- Parametri nuovi con valori che lasciano tutto com'era; le manopole stanno in `FE` (`afterfire.js`), nei copioni di
  `fiammaCopione` e in `FIAMME_KIT` (`fiamme.js`).
- Il gioco è pensato per il PC: fiamme e suono si giudicano lì, a 60 fps, ad orecchio. Mai dichiarare «provato» ciò che
  non è stato eseguito: scrivere nel diario cosa si è verificato nel gioco vero e cosa no.
- Dopo ogni intervento sulle fiamme: aggiornare **`STORIA.md`** (una voce) e **`APERTI.md`** (cosa si chiude, cosa si
  apre), oltre a `VERSIONI.md`, `DIARIO.md` e, se serve, `SOSPESI.md`.
