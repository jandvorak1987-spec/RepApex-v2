// Opravy z revize 3.13.4: smyčka překreslování, zrušené dokončení, fotky v záloze, HELMS, kouč.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { daysFromTitles, weekdayOf } from '../assets/public/src/repapex-plan-days-core.js';
import { nextLog, pendingObsolete } from '../assets/public/src/repapex-stale-core.js';

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/public');
const read = (f) => fs.readFileSync(path.join(pub, f), 'utf8');
const helms = JSON.parse(read('program-data/helms-40-12w.json'));
const working = (w) => w.sessions.flatMap((s) => s.exercises).flatMap((e) => e.sets).filter((x) => x.kind === 'working').length;

test('mutace třídy beze změny hodnoty se odběratelům nedoručí', () => {
  let notify, frames = [];
  const document = { documentElement: {} };
  const window = {};
  vm.runInNewContext(read('repapex-dom-observer.js'), {
    window, document, console,
    MutationObserver: class { constructor(cb) { notify = cb; } observe() {} },
    requestAnimationFrame: (f) => frames.push(f),
  });
  let calls = 0;
  window.RepApexDomObserver.subscribe(() => { calls++; }, { attributes: true });
  const target = { nodeType: 1, closest: () => null, getAttribute: () => 'a b' };
  const send = (oldValue) => { notify([{ type: 'attributes', attributeName: 'class', target, oldValue }]); frames.splice(0).forEach((f) => f()); };
  send('a b'); assert.equal(calls, 0);
  send('a'); assert.equal(calls, 1);
});

test('zrušené „Uložit s koncem“ přestane platit po další sérii', () => {
  const a = { id: 'x', start: 1000, entries: [{ sets: [{ w: 20, r: 8, done: true }, { w: 20, r: 8 }] }] };
  const log = nextLog(null, a, 5000);
  const pending = { start: 1000, end: 6000, created: 900000 };
  assert.equal(pendingObsolete(pending, a, log), false);
  a.entries[0].sets[1].done = true;
  assert.equal(pendingObsolete(pending, a, nextLog(log, a, 950000)), true);
  assert.equal(pendingObsolete(pending, { ...a, start: 2 }, nextLog(log, a, 950000)), false);
});

test('všechna tři místa zálohy přidávají fotky strojů', () => {
  assert.equal(read('assets/Settings-DofXrfs5.js').split('RepApexBackup?.withPhotos').length - 1, 2);
  assert.equal(read('assets/useStore-DndfNqgN.js').split('RepApexBackup?.withPhotos').length - 1, 1);
});

test('HELMS: deload má o třetinu méně sérií a poznámky sedí s předpisem', () => {
  const full = working(helms.weeks[0]);
  for (const n of [4, 8, 12]) {
    const ratio = working(helms.weeks[n - 1]) / full;
    assert.ok(ratio > 0.63 && ratio < 0.70, `týden ${n}: ${ratio}`);
  }
  const pack = new Map(JSON.parse(read('program-translations/helms-40-12w.cs.json')));
  for (const w of helms.weeks) for (const e of w.sessions.flatMap((s) => s.exercises)) {
    const n = e.sets.filter((x) => x.kind === 'working').length;
    assert.match(e.shortNote.split('\n')[0], new RegExp(`(^|\\+ )${n}× `));
    assert.ok(pack.has(e.shortNote), 'chybí překlad: ' + e.shortNote);
  }
});

test('dny plánu se čtou z názvů tréninků', () => {
  assert.deepEqual(daysFromTitles(helms.weeks[0].sessions.map((s) => s.title)), [1, 2, 4, 5, 6]);
  assert.deepEqual(daysFromTitles(['Po · Upper A', 'Út · Lower A', 'Čt · Upper B', 'So · Lower B']), [1, 2, 4, 6]);
  assert.deepEqual(daysFromTitles(['WEEK 1 - MONDAY', 'WEEK 1 - SATURDAY']), [1, 6]);
  assert.equal(daysFromTitles(['Den 1 · Prsa', 'Den 2 · Záda']), null);
  assert.equal(daysFromTitles(['Pondělí A', 'Pondělí B']), null);
  assert.equal(weekdayOf('Po tréninku protažení'), null);
});

test('kouč nepíše „objem -100 %“, když v posledních 7 dnech nebyl trénink', () => {
  const src = read('repapex-coach-core.js');
  assert.match(src, /volW2 === 0 \? 'posledních 7 dní bez zapsaného tréninku'/);
  assert.doesNotMatch(src, /oproti předchozímu týdnu/);
});
