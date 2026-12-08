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
Il piano delle **rotture e dei guasti** in 10 punti che ti sono piaciuti (il 4 è già fatto nella v0.319, gli altri da fare uno alla volta,
ognuno col suo codice in DIAGNOSI, una riga nel diario e un tasto in Sviluppatori; ordine consigliato: 1, 2, poi il resto):
1. **Frizione che si consuma**: oggi slitta gratis all'infinito; darle una vita che cala slittando, puzza di bruciato e fumo, poi non tira più (riparazione da Nico o Luca).
2. **NOS che fa danni**: oggi non tocca salute né rotture (`nos.js`); colpo grosso senza iniettori o con miscela magra → pistone bucato.
3. **Centralina che rischia davvero**: il «rischio» della mappa (`centralina.js`) oggi è solo calore e battito; anticipo esagerato tenuto a lungo → rottura da battito in testa, con avviso prima.
4. ~~**Barra del rischio di rottura in DIAGNOSI**~~ **fatto (v0.319)**: barra RISCHIO ROTTURA (secondi in zona rossa di `rottura.js`), P1300 «Motore al limite / oltre il limite», PROTETTO con la protezione motore.
5. **Guasti di mezzo**: manicotto del turbo che si sfila (pressione a zero e fischio strano), radiatore che perde, candela morta (cilindro che manca); si riparano col soccorso o in officina.
6. **Motore freddo che soffre**: tirarlo al limitatore con l'olio sotto i 60 °C consuma un po' il blocco (oggi c'è solo il codice P0128).
7. **Olio vecchio che peggiora tutto**: con l'olio quasi finito la zona rossa rovina il motore più in fretta (il tagliando da Nico conta).
8. **Cambio e trasmissione che cedono**: tanta coppia col cambio di serie gratta le marce; launch con gomme da drag può rompere un semiasse.
9. **Fuorigiri nelle scalate sbagliate** (manuale): oltre il limitatore danno o valvole; prima controllare come si comporta oggi `sim.js`.
10. **Metodo**: uno alla volta, ognuno con codice in DIAGNOSI, voce nel diario (`diaAdd`) e tasto in Sviluppatori per provarlo.

