// RepApex: připraví vydání – zvedne verzi na všech místech, zkopíruje src/ a spustí testy.
// Použití:  node tools/release.mjs 3.9.0 "krátký popis verze"
// Popis se vloží jako nadpis nové sekce README („## Verze X – popis“), body doplň ručně.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [version, title] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || '')) { console.error('Použití: node tools/release.mjs X.Y.Z "popis"'); process.exit(1); }
const p = (f) => path.join(root, f);
const edit = (f, fn) => { const s = fs.readFileSync(p(f), 'utf8'); const o = fn(s); if (o === s) throw new Error('Beze změny: ' + f); fs.writeFileSync(p(f), o); };

edit('apktool.yml', (s) => s.replace(/versionCode: (\d+)/, (_, n) => 'versionCode: ' + (Number(n) + 1)).replace(/versionName: \S+/, 'versionName: ' + version));
edit('assets/public/sw.js', (s) => s.replace(/opengym-rt-repapex-v[\d-]+/, 'opengym-rt-repapex-v' + version.replace(/\./g, '-')));
edit('assets/public/opengym-addons.js', (s) => s.replace(/COACH_VERSION='[^']+'/, `COACH_VERSION='${version}'`));
edit('assets/public/src/repapex-v2.js', (s) => s.replace(/version: '[^']+'/, `version: '${version}'`));
edit('README.md', (s) => {
  let o = s.replace(/^# RepApex v\S+/m, '# RepApex v' + version);
  if (title && !o.includes('## Verze ' + version)) o = o.replace(/^## Verze /m, `## Verze ${version} – ${title}\n\n- \n\n## Verze `);
  return o;
});
for (const f of fs.readdirSync(p('assets/public/src'))) fs.copyFileSync(p('assets/public/src/' + f), p('src/' + f));
console.log('Verze ' + version + ' nastavena, src/ zkopírováno. Testy:');
const r = spawnSync(process.execPath, ['--test', 'tests/*.test.mjs'], { cwd: root, stdio: 'inherit', shell: false });
process.exit(r.status ?? 1);
