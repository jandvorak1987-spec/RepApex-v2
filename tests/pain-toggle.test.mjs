// Bolest kloubu: nabídka „Jak moc?“ jde znovu sbalit bez zápisu a výběr jde zrušit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'assets/public/src/repapex-planreview.js'), 'utf8');
const pain = src.slice(src.indexOf('function ensurePainButton()'), src.indexOf('// ---- Plánování bez observeru'));

test('otevřená nabídka má tlačítko pro sbalení zpátky', () => {
  assert.match(pain, /data-close="1"[^>]*aria-expanded="true"/);
  assert.match(pain, /data-open="1"[^>]*aria-expanded="false"/);
  assert.match(pain, /\[data-close\][\s\S]*?el\.dataset\.open = '';/);
});

test('sbalení nic nezapisuje do paměti bolesti', () => {
  const close = pain.slice(pain.indexOf("querySelector('[data-close]')"), pain.indexOf('const bindPain'));
  assert.doesNotMatch(close, /saveMem|m\.pain/);
});

test('stav otevření je v podpisu a vázaný na cvik, po výběru se resetuje', () => {
  assert.match(pain, /const sig = `\$\{entry\.id\}\|\$\{logged\?\.level \|\| 0\}\|\$\{open \? 'open' : 'closed'\}`/);
  assert.match(pain, /el\?\.dataset\.for === entry\.id/);
  const bind = pain.slice(pain.indexOf('const bindPain'));
  assert.match(bind, /el\.dataset\.open = '';/);
});

test('zapsanou bolest jde zrušit tlačítkem Zrušit', () => {
  assert.match(pain, /Bolest kloubu zapsána[\s\S]*?data-pain="0">Zrušit/);
});
