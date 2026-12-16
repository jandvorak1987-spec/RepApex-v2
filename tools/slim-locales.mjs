// RepApex: vyřadí z APK jazykové balíčky základu OpenGym, které aplikace nenabízí.
// Nastavení zná jen češtinu a angličtinu; loader základu při chybějícím jazyce
// padá zpět na angličtinu. Skript smaže záznamy z map importů (locales, instr,
// exercise-names, exercise-desc) a soubory, na které už nic neodkazuje.
// Spuštění:  node tools/slim-locales.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';

const KEEP = new Set(['cs', 'en']);
const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../assets/public/assets');
const dry = process.argv.includes('--dry');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
const entryRe = /"\.\.\/(locales|instr|exercise-names|exercise-desc)\/([A-Za-z-]+)\.js":\(\)=>I\(\(\)=>import\(`\.\/([^`]+)`\),\[\],import\.meta\.url\),?/g;

const dropped = new Set();
const mem = new Map(files.map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
let changed = 0;
for (const [f, src] of mem) {
  if (!src.includes('"../locales/') && !src.includes('"../instr/')) continue;
  const out = src.replace(entryRe, (m, kind, lang, file) => {
    if (KEEP.has(lang)) return m;
    dropped.add(file);
    return '';
  }).replace(/,\}\)/g, '})');
  if (out !== src) { changed++; mem.set(f, out); console.log('mapa upravena:', f); }
}
// sw.js: offline seznam (LAZY) bez vyřazených souborů
const swPath = path.join(dir, '../sw.js');
let sw = fs.existsSync(swPath) ? fs.readFileSync(swPath, 'utf8') : '';
const sw0 = sw;
for (const file of dropped) sw = sw.split('\\"./assets/' + file + '\\",').join('').split(',\\"./assets/' + file + '\\"').join('');
const html = fs.readFileSync(path.join(dir, '../index.html'), 'utf8');
let bytes = 0, removed = 0;
const gone = [];
for (const file of dropped) {
  if (!mem.has(file)) continue;
  const used = [...mem].some(([f, s]) => f !== file && !dropped.has(f) && s.includes(file)) || html.includes(file) || sw.includes(file);
  if (used) { console.log('ponechán (odkazovaný):', file); continue; }
  bytes += Buffer.byteLength(mem.get(file)); removed++; gone.push(file);
}
if (!dry) {
  for (const [f, s] of mem) if (s !== fs.readFileSync(path.join(dir, f), 'utf8') && !gone.includes(f)) fs.writeFileSync(path.join(dir, f), s);
  for (const f of gone) fs.unlinkSync(path.join(dir, f));
  if (sw !== sw0) fs.writeFileSync(swPath, sw);
}
console.log(`${dry ? '[zkouška] ' : ''}map: ${changed}, smazáno souborů: ${removed}, ušetřeno ${(bytes / 1e6).toFixed(1)} MB${sw !== sw0 ? ', sw.js upraven' : ''}`);
