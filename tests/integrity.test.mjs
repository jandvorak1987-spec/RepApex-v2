// Kontrola celku před vydáním: odkazy na soubory, syntaxe vlastních skriptů, verze.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'assets/public');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('index.html odkazuje jen na existující soubory', () => {
  const html = read('assets/public/index.html');
  const refs = [...html.matchAll(/(?:src|href)="\.?\/?([^"#?:]+\.(?:js|css))(?:\?[^"]*)?"/g)].map((m) => m[1]);
  assert.ok(refs.length > 40, 'načteno málo odkazů: ' + refs.length);
  const missing = refs.filter((r) => !fs.existsSync(path.join(pub, r)));
  assert.deepEqual(missing, []);
});

test('offline seznam sw.js odkazuje jen na existující soubory', () => {
  const sw = read('assets/public/sw.js');
  const refs = [...sw.matchAll(/\.\/(assets\/[A-Za-z0-9_.-]+\.(?:js|css))/g)].map((m) => m[1]);
  const missing = [...new Set(refs)].filter((r) => !fs.existsSync(path.join(pub, r)));
  assert.deepEqual(missing, []);
});

test('dynamické importy v balíčcích základu vedou na existující soubory', () => {
  const dir = path.join(pub, 'assets');
  const missing = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of s.matchAll(/import\(`\.\/([A-Za-z0-9_.-]+\.js)`\)/g)) if (!fs.existsSync(path.join(dir, m[1]))) missing.push(f + ' → ' + m[1]);
  }
  assert.deepEqual(missing, []);
});

test('vlastní skripty mají platnou syntaxi', () => {
  const own = [
    ...fs.readdirSync(pub).filter((f) => /^(repapex|opengym|hybrid)-.*\.js$/.test(f)),
    ...fs.readdirSync(path.join(pub, 'src')).filter((f) => f.endsWith('.js')).map((f) => 'src/' + f),
  ];
  const bad = [];
  for (const f of own) {
    const r = spawnSync(process.execPath, ['--check', path.join(pub, f)], { encoding: 'utf8' });
    if (r.status !== 0) bad.push(f + ': ' + (r.stderr.split('\n').find((l) => /Error/.test(l)) || r.stderr.slice(0, 120)));
  }
  assert.deepEqual(bad, []);
});

test('kopie src/ v kořeni odpovídá assets/public/src/', () => {
  const diff = fs.readdirSync(path.join(pub, 'src')).filter((f) => {
    const a = path.join(pub, 'src', f), b = path.join(root, 'src', f);
    return !fs.existsSync(b) || !fs.readFileSync(a).equals(fs.readFileSync(b));
  });
  assert.deepEqual(diff, [], 'spusť: cp assets/public/src/* src/');
});

test('verze sedí na všech místech', () => {
  const v = read('apktool.yml').match(/versionName:\s*(\S+)/)[1];
  assert.match(read('assets/public/opengym-addons.js'), new RegExp(`COACH_VERSION='${v.replace(/\./g, '\\.')}'`));
  assert.match(read('assets/public/src/repapex-v2.js'), new RegExp(`version: '${v.replace(/\./g, '\\.')}'`));
  assert.match(read('assets/public/sw.js'), new RegExp('repapex-v' + v.replace(/\./g, '-')));
  assert.match(read('README.md'), new RegExp('^# RepApex v' + v.replace(/\./g, '\\.'), 'm'));
});

test('na úložiště základu sahá jen propojovací modul (repapex-bridge.js)', () => {
  const own = [
    ...fs.readdirSync(path.join(pub, 'src')).filter((f) => f.endsWith('.js')).map((f) => 'src/' + f),
    ...fs.readdirSync(pub).filter((f) => /^opengym-.*\.js$/.test(f)),
  ];
  const direct = own.filter((f) => f !== 'src/repapex-bridge.js' && /useStore-[\w-]+\.js/.test(fs.readFileSync(path.join(pub, f), 'utf8')));
  assert.deepEqual(direct, []);
  const bridge = fs.readFileSync(path.join(pub, 'src/repapex-bridge.js'), 'utf8');
  const target = bridge.match(/from '\.\.\/assets\/(useStore-[\w-]+\.js)'/)?.[1];
  assert.ok(target && fs.existsSync(path.join(pub, 'assets', target)), 'propojovací modul míří na neexistující úložiště: ' + target);
});
