# Avvisi importanti

Cose che l'altro deve sapere **subito**. L'hook di inizio sessione (`.claude/hooks/session-start.sh`) mostra questo file
per primo a ogni sessione di Claude, finché la voce c'è.

**Per Claude**: se c'è un avviso per chi ti sta parlando (proprietario o cognato), diglielo all'inizio della tua prima
risposta, in parole semplici, prima di qualunque altra cosa. Quando lui ti dice che l'ha letto, togli la sua voce da
questo file (commit con `Per:` suo) e caricala su `main`.

Formato: `## data · per chi · da chi` e due o tre righe.

## 08/12/2026 · per proprietario (Nico) · da cognato (Luca)
Col NOS (v0.305, `nos.js`) vanno disegnate le **bombole che si vedono nel posteriore** di tutte le auto che hanno il NOS montato
(`sim.tune.nosKg` > 0, una o due): appena visibili, per un quarto o un quinto, come uno stencil. Praticamente **una cunetta blu**,
su tutte le macchine.

## 08/12/2026 · per cognato (Luca) · da Claude (sessione di Luca)
Il piano delle **rotture e dei guasti**: restano da fare questi (quelli fatti si tolgono da qui; già fatti: barra del rischio
di rottura in DIAGNOSI v0.319, frizione che si consuma v0.320). Uno alla volta, ognuno col suo codice in DIAGNOSI, una riga nel
diario (`diaAdd`) e un tasto in Sviluppatori per provarlo; consigliato partire dal NOS:
1. **NOS che fa danni**: oggi non tocca salute né rotture (`nos.js`); colpo grosso senza iniettori o con miscela magra → pistone bucato.
2. **Centralina che rischia davvero**: il «rischio» della mappa (`centralina.js`) oggi è solo calore e battito; anticipo esagerato tenuto a lungo → rottura da battito in testa, con avviso prima.
3. **Guasti di mezzo**: manicotto del turbo che si sfila (pressione a zero e fischio strano), radiatore che perde, candela morta (cilindro che manca); si riparano col soccorso o in officina.
4. **Motore freddo che soffre**: tirarlo al limitatore con l'olio sotto i 60 °C consuma un po' il blocco (oggi c'è solo il codice P0128).
5. **Olio vecchio che peggiora tutto**: con l'olio quasi finito la zona rossa rovina il motore più in fretta (il tagliando da Nico conta).
6. **Cambio e trasmissione che cedono**: tanta coppia col cambio di serie gratta le marce; launch con gomme da drag può rompere un semiasse.
7. **Fuorigiri nelle scalate sbagliate** (manuale): oltre il limitatore danno o valvole; prima controllare come si comporta oggi `sim.js`.
8. **La protezione motore come scelta, non come pulsante facile/difficile**: quando taglia, la differenza si deve sentire subito (potenza che cala, suono, spia); quando la togli, il gioco deve farti capire cosa rischi. La barra del rischio di rottura serve proprio a farti alzare il piede *prima* che sia troppo tardi (da collegare bene: avvisi chiari quando sale, anche senza aprire la DIAGNOSI).
