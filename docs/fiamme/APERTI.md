# Fiamme: aperti, approssimati, da decidere, idee

Ultimo aggiornamento: v0.268 (06/12/2026). **Chi chiude o apre qualcosa lo scrive qui.** Le voci attive per il controllo della
sera stanno in `SOSPESI.md` (n. 40 e 41): qui il dettaglio tecnico.

## Da provare
- [ ] Verificare sulla copia di Nico la Sporting in Libera: il pannello Stato dell’auto mostra il kit effettivo, i momenti e l’ultimo rilascio. Nei test in strada, con mappa Pop & Bang e collettore sportivo si possono avere solo botti fino a scarico più caldo; Crackle da mappa ha generato fiamme già al primo rilascio.
- [ ] **Sul PC a 60 fps, ad orecchio**: V40, 205, E36, Supra e un diesel; mollare il gas a 3.000-5.000 giri di serie, con scarico sportivo, con mappa pop & bang, con decat. Sembra troppo severo o troppo generoso? Il test è stato fatto solo in browser senza scheda audio vera (latenza stimata 42 ms, delta fiamma-botto ~8 ms).
- [ ] Cambiata JDM (flat-shift a gas pieno), scalata supercar, drift al limitatore, V8 (6 cilindri), nitro, rally e drag con la nuova logica a eventi.
- [ ] Fiamme in officina da Luca e sui rulli con `nr_fiamme_ev` acceso e spento.
- [ ] **Lunghezze v0.230 a 60 fps sul PC**: strada e rulli di Luca, di giorno e di notte, con Borbottio, Fiammata grossa, Drift da gara, Gruppo B, Nitro e Lanciafiamme. Troppo corte? Le manopole sono `FIAMMA_LUNG`, `FIAMMA_LK` (lunghezza per carattere) e `FIAMMA_ZL`, `FIAMMA_RICCA` (forma) in `fiamme.js`. Provato solo il disegno su un foglio di confronto.
- [ ] **«Lunga» (×1,3) e il tetto**: la regolazione per auto sta sopra il tetto (Lanciafiamme ~3,9 volte il Borbottio): va limitata?

## Approssimato (parametri di gioco, non mappe vere)
- `FE.mappa` (oem 0, remap/standalone/haltech/link 0,42, popbang 0,78), `FE.cat`, `FE.scarico`, soglie `udibile` 0,10 e `visibile` 0,21, ritardo del primo evento 0,04-0,09 s, numero dei colpi per rilascio, calore con inerzia 3,5 s su / 11 s giù.
- Cadenza degli scoppi non legata ai cilindri.

## Aperto (non fatto)
1. **Anti-lag come pezzo vero**: oggi è solo dei tipi rally/Gruppo B/Big turbo (col turbo); un turbo con pop & bang spara come mappa pop.
2. **Bus audio unico**: i borbottii e gli scoppi autonomi del DSP (`dsp.js`) e i campioni dei pezzi (`campioni.js`) restano a parte; un botto del DSP e uno dell'evento possono suonare uno dopo l'altro.
3. **Calore dello scarico da temperatura vera e usura** (oggi solo inerzia in `FE`; la marmitta rovente `fiamme.js` ha il suo conto a parte).
4. **Due bocche dello scarico** per il tipo Supercar.

## Da decidere con Nico (persona, non il personaggio)
- Tenere i tipi di Luca come «effetto nel pacco» (oggi spara su qualunque benzina) o chiedere pezzi veri (centralina, anti-lag, scarico)?
- Prezzi dei 21 tipi (500-4.000 €): troppo cari/economici?
- La cambiata con un tipo montato esce solo oltre il 60 % di gas: va bene?

## Idee in coda (non promesse)
- Kit ABS e pinze colorate per le auto (non fiamme, ma si incrociano con l'estetica Luca Tuning).
- Contatore nella scheda Fiamme: «ultimo evento: giri, forza, causa» anche per il giocatore (oggi è solo in Sviluppatori).
- Tracce CSV confrontabili tra auto per tarare `FE` a numeri (la telemetria c'è: `nightRun.feTel().csv()`).

## Come chiudere una voce
Cancellare la riga, scrivere in `STORIA.md` cosa si è fatto (versione, data, chi), aggiornare `SOSPESI.md` se era lì.
