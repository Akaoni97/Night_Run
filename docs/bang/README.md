# Progetto bang · il fascicolo dei botti dello scarico

Un posto solo per il suono dei botti (pop & bang, scoppi in rilascio, colpi al limitatore), come `docs/fiamme/` per le
fiamme: si legge qui, si lavora, si **aggiorna qui**. Aperto il 05/12/2026 (v0.253) su richiesta di Luca: «il sound del
bang è sporco, troppo eco, troppo alto, sembra che gratti. Lo voglio nitido, pulito, corposo, cazzuto».

Ordine di lettura:
1. `MAPPA.md` · chi decide quando c'è un botto, chi lo suona, dove stanno i file.
2. `STORIA.md` · versioni e decisioni.
3. `APERTI.md` · cosa manca e cosa va deciso. **Da tenere aggiornato.**
4. `PROVE.md` · come si prova e come si fanno sentire i botti a Luca.
5. `RIFERIMENTO.md` · il video di botti che piace a Luca, misurato (v0.267): la forma a cui somigliare.

## Regole
- **Nitido prima di tutto**: niente riverbero metallico, niente eco a ripetizioni, niente saturazione pesante sui botti.
  Dalla v0.267 c'è una coda di strada morbida come nel video di riferimento (`RIFERIMENTO.md`), non un effetto sopra.
- **La libreria si allarga, non si riscrive**: un botto nuovo = una ricetta in `strumenti/bang/genera.py` + una voce in
  `BANG_LIB` di `bang.js`. I file sono sempre fatti a codice (niente registrazioni di altri).
- **Il quando resta a `dsp.js`** (e agli eventi di after-fire di `docs/fiamme/`): il botto e la fiamma restano uniti
  (`popN`). Dalla v0.262 il botto di serie è il **botto pulito** di `dsp.js` (`fx.popClean`); la libreria di file di `bang.js`
  è spenta e resta come prova.
- Si giudica a orecchio, sul PC: i numeri dicono che non satura e non ha code, non che è bello. Mandare sempre un MP3.
- Dopo ogni intervento: una voce in `STORIA.md`, aggiornare `APERTI.md`, oltre a `VERSIONI.md` e `DIARIO.md`.
