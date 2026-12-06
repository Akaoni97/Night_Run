# Aperti del progetto bang

## Da sentire (Luca)
- v0.271: botto un pelo più forte, botti al limitatore al doppio, limitatore a ritmo nuovo (video `Limitatore a ritmo 106.mp4`). Se
  il motore nel ritmo cala troppo: `sqG` 0,4 → 0,5 in `dsp.js`; se i colpi sono troppo secchi: profondità del duck col ritmo 0,95.
- Il botto della v0.267 (come il video) sul PC vero: fragore, volume, coda. Si tara in `this.botto` di `dsp.js` (`corpo`
  raffica, `coda` e `codaRT` la coda per strada/città/galleria, `codaK` quanto è forte la coda per ambiente, `bur` il
  borbottio sotto), `popG` livello generale, `pcDk` quanto si abbassa il motore, `pcRaf`/`popNext` il ritmo delle raffiche.
- Se la coda in galleria è troppa: `codaRT[2]` o `codaK[2]` più bassi.
- I campioni `mappa/pop_bang` ora sono della stessa famiglia: se insieme al botto sintetizzato sono troppi, abbassare `CMP.g.mappa`.

## Da fare
- Una registrazione vera con licenza libera (CC0) come base: da qui non se ne scaricano (rete chiusa, i pacchetti trovati sono
  a pagamento). Se Luca ne trova una che gli piace (Freesound, filtro CC0), basta allegarla: si pulisce e si mette nei kit.
- Scheda **Suoni** dell'officina: scegliere il carattere del botto per auto (oggi lo dà `voice.pop`).
- Anti-lag (`mappa/antilag`): resta il campione di prima, col riverbero del gruppo scarico.
- Libreria di file (`bang.js`): spenta; rifarla con più medi se si vuole tenerla, o toglierla.
