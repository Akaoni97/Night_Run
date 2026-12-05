# Aperti del progetto bang

## Da sentire (Luca)
- Il **botto pulito** (v0.262) sul PC vero: carattere, volume, quanti per rilascio. Si tara in `dsp.js` (`popG` livello,
  `popNext` distanza tra i botti, la riga `pd = ...` per corpo, schiocco, colpo sordo, boato) e con `voice.pop` per auto.
- Se piace di più il corpo più lungo di prima: allungare `w.dec` (fattore 1,5 col botto pulito) e `bDec` (0,75).
- I campioni `mappa/pop_bang` asciutti: se sono troppi insieme al botto sintetizzato, abbassare `CMP.g.mappa`.

## Da fare
- Una registrazione vera con licenza libera (CC0) come base: da qui non se ne scaricano (rete chiusa, i pacchetti trovati sono
  a pagamento). Se Luca ne trova una che gli piace (Freesound, filtro CC0), basta allegarla: si pulisce e si mette nei kit.
- Scheda **Suoni** dell'officina: scegliere il carattere del botto per auto (oggi lo dà `voice.pop`).
- Anti-lag (`mappa/antilag`): resta il campione di prima, col riverbero del gruppo scarico.
- Libreria di file (`bang.js`): spenta; rifarla con più medi se si vuole tenerla, o toglierla.
