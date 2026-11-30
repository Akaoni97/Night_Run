// Costruisce la DEMO di Night Run (v0.216): una copia del gioco da caricare su itch.io (HTML) o da cui fare l'eseguibile.
// Fino al km 50, niente storia tranne il prologo (demo.js nella radice spiega cosa fa dentro il gioco).
// Uso (dalla radice del repository):  node strumenti/demo.js <cartella di uscita> [--zip file.zip]
//   - copia solo i file del gioco tracciati da git (niente test, strumenti, documenti, desktop, materiale della storia);
//   - lascia fuori i file della storia e gli Sviluppatori (DEMO_FUORI) e toglie i loro <script> da index.html;
//   - svuota gli eventi strani (VG_ODD in viaggio.js);
//   - mette window.NR_DEMO = true in testa alla pagina e carica demo.js in fondo;
//   - controlla che non resti niente della storia e che i file siano meno di DEMO_MAX_FILE (limite di itch.io).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

const DEMO_FUORI = ['chat_dati.js', 'chat_modifiche.js', 'chat.js', 'regia.js', 'storia.js', 'jeshka.js', 'sviluppatori.js'];
const DEMO_CARTELLE_FUORI = ['test/', 'strumenti/', 'docs/', 'materiale_chat/', 'desktop/', '.claude/', '.github/'];
const DEMO_TIENI_MD = ['LICENZE.md'];          // le licenze (caratteri, suoni) devono viaggiare col gioco
const DEMO_MAX_FILE = 1000;

// toglie il contenuto di un elenco «const NOME = [ ... ];» contando le parentesi (stringhe e commenti esclusi)
function svuotaElenco(src, nome) {
  const i = src.indexOf(`const ${nome} = [`); if (i < 0) throw new Error(`${nome} non trovato`);
  let k = src.indexOf('[', i), prof = 0, q = null;
  for (; k < src.length; k++) {
    const c = src[k], d = src[k + 1];
    if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
    if (c === '/' && d === '/') { k = src.indexOf('\n', k); continue; }
    if (c === '/' && d === '*') { k = src.indexOf('*/', k) + 1; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '[') prof++;
    else if (c === ']' && --prof === 0) break;
  }
  const dopo = src[k + 1] === ';' ? k + 2 : k + 1;
  return src.slice(0, src.indexOf('[', i)) + '[];   // nella demo: vuoto (strumenti/demo.js)' + src.slice(dopo);
}
// la pagina: via gli script esclusi, dentro il segno della demo e demo.js
function paginaDemo(html) {
  for (const f of DEMO_FUORI) html = html.replace(new RegExp(`[ \\t]*<script src="${f.replace('.', '\\.')}"></script>[^\\n]*\\n`, 'g'), '');
  html = html.replace('<head>', '<head>\n<script>window.NR_DEMO = true;</script>');
  html = html.replace(/<title>([^<]*)<\/title>/, (m, t) => `<title>${t} · Demo</title>`);
  const ultimo = html.lastIndexOf('<script src="leggibile.js"></script>');
  if (ultimo < 0) throw new Error('leggibile.js non trovato in index.html');
  return html.slice(0, ultimo) + '<script src="demo.js"></script>   <!-- la demo: limite dei km, fine, storia spenta -->\n' + html.slice(ultimo);
}
const fuori = (f) => DEMO_CARTELLE_FUORI.some((c) => f.startsWith(c)) || DEMO_FUORI.includes(f) || (f.endsWith('.md') && !f.includes('/') && !DEMO_TIENI_MD.includes(f)) || ['.gitignore'].includes(f);

function costruisci(out, root = path.resolve(__dirname, '..')) {
  const files = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean).filter((f) => !fuori(f));
  if (!files.includes('demo.js')) files.push('demo.js');                     // il file della demo c'è sempre, anche prima del commit
  fs.rmSync(out, { recursive: true, force: true });
  let byte = 0;
  for (const f of files) { const da = path.join(root, f), a = path.join(out, f); if (!fs.existsSync(da)) continue; fs.mkdirSync(path.dirname(a), { recursive: true }); fs.copyFileSync(da, a); byte += fs.statSync(a).size; }
  const pag = path.join(out, 'index.html'); fs.writeFileSync(pag, paginaDemo(fs.readFileSync(pag, 'utf8')));
  const vg = path.join(out, 'viaggio.js'); fs.writeFileSync(vg, svuotaElenco(fs.readFileSync(vg, 'utf8'), 'VG_ODD'));
  // controlli: niente storia, niente Sviluppatori, non troppi file
  const html = fs.readFileSync(pag, 'utf8');
  for (const f of DEMO_FUORI) { if (fs.existsSync(path.join(out, f))) throw new Error(`${f} è rimasto nella demo`); if (html.includes(`src="${f}"`)) throw new Error(`index.html carica ancora ${f}`); }
  if (!html.includes('src="demo.js"') || !html.includes('NR_DEMO')) throw new Error('demo.js non è collegato');
  if (files.length > DEMO_MAX_FILE) throw new Error(`troppi file per itch.io: ${files.length}`);
  return { file: files.length, mb: Math.round(byte / 1e6) };
}

if (require.main === module) {
  const a = process.argv.slice(2), out = a.find((x) => !x.startsWith('--') && a[a.indexOf(x) - 1] !== '--zip');
  if (!out) { console.error('uso: node strumenti/demo.js <cartella> [--zip file.zip]'); process.exit(1); }
  const r = costruisci(path.resolve(out));
  console.log(`demo in ${out}: ${r.file} file, ${r.mb} MB`);
  const zi = a.indexOf('--zip');
  if (zi >= 0) { const z = path.resolve(a[zi + 1]); fs.rmSync(z, { force: true }); execFileSync('zip', ['-qr', z, '.'], { cwd: path.resolve(out) }); console.log(`zip: ${a[zi + 1]} (${Math.round(fs.statSync(z).size / 1e6)} MB) · su itch.io: «HTML», index.html nella radice`); }
}
module.exports = { costruisci, svuotaElenco, paginaDemo, DEMO_FUORI };
