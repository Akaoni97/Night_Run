# Il riferimento: il video di Luca (06/12/2026)

Luca ha mandato uno short di YouTube, «Top 5 pops and Bangs from cars» di TierLoop (21/08/2025), e ha chiesto i botti
«il più possibile simili a questi, come fragore, volume, eco». Più che il motore gli interessa **il botto**.
La registrazione non è nostra e non entra nel repository: è servita solo da misura. I botti del gioco sono fatti a codice.

Le cinque macchine: n.5 Golf nera con la livrea Coca-Cola (strada di notte), n.4 Supra mk4 (strada), n.3 Golf mk3 «pops
master» (raduno, fiammate), n.2 Golf GTI bianca (raduno, colpi singoli), n.1 cabriolet bianca (raduno, il più forte: la
gente salta). Misure con `strumenti/bang/misura.py` (attacchi trovati sopra i 2 kHz, finestra di 12 ms; vedi `PROVE.md`).

## Com'è fatto un botto
| | n.1 (il più forte) | n.3 | n.5 |
| --- | --- | --- | --- |
| Botti / distanza in raffica | 22 · mediana 150 ms | 22 · 226 ms | 36 · 152 ms (doppi a 62-80 ms) |
| Forma (dB sotto i primi 12 ms) a 15-30 / 30-60 / 60-100 ms | −3 / −7 / −9 | −5 / −8 / −10 | −5 / −5 / −6 |
| Bande nel colpo (dB): <150, 150-400, 400-1k, 1-2,5k, 2,5-6k, >6k | −18 −11 −7 −5 −7 −12 | −10 −7 −7 −9 −12 −21 | −11 −3 −8 −14 −16 −28 |
| Stacco nella banda 300 Hz-8 kHz (98 % contro 20 % delle finestre da 10 ms, 4 s in raffica) | 15,8 dB | 18,1 dB | 17,0 dB |

- **Fragore**: l'attacco è istantaneo e il botto è una **raffica di rumore larga** (da 150 Hz a 6 kHz, il massimo tra 400 Hz e
  2,5 kHz) che resta piena 12-20 ms e sfarfalla, non un colpo sordo né un fischio. Poi crolla.
- **Eco**: nessuna ripetizione distinta. Dopo il botto c'è una coda morbida di strada (gli alti calano di ~20-25 dB in 100 ms),
  che tra un botto e l'altro sparisce.
- **Volume / ritmo**: raffiche di 3-7 botti a 110-180 ms, poi pausa (0,3-1 s); tra un botto e l'altro quasi silenzio.
  Il video è molto compresso (YouTube e telefono): i picchi sono tutti a −3 dB e il sotto i 150 Hz è tagliato dal microfono.

## Il nostro dopo la v0.267 (Golf, giro, gioco intero col compressore e i campioni)
| | città | strada | galleria | v0.262 città |
| --- | --- | --- | --- | --- |
| Stacco 300 Hz-8 kHz | 12-16,5 dB | 15,7-16,3 dB | 14-15,7 dB | 13,4-15,1 dB |
| Botto da solo (strada): dB a 30 / 60 / 100 / 150 / 300 ms | −8 / −15 / −23 / −32 / −52 | | | |
| Bande nel colpo | −14 −13 −8 −6 −7 −10 | | | |
