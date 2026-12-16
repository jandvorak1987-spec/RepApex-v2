import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../assets/public/opengym-programs-core.js');

const S = { unit: 'kg', workouts: [], routines: [] };
const routineWith = (extra) => ({ id: 'r1', pdf: { prescriptions: { x1: {
  rows: [
    { kind: 'warmup', repsMin: 10, repsMax: 10 },
    { kind: 'working', weight: 100, repsMin: 8, repsMax: 10 },
    { kind: 'working', weight: 100, repsMin: 8, repsMax: 10 },
  ], ...extra } } } });
const kinds = (rows) => rows.map((s) => (s.warmup ? 'W' : s.dropMini ? 'D' : s.rpMini ? 'R' : 'P'));

test('drop set: podřádky za poslední pracovní sérií se snižující se vahou', () => {
  const rows = P.activeRows(S, { id: 'x1', sets: [] }, routineWith({ dropSet: { count: 2, pct: 20 } }), {});
  assert.deepEqual(kinds(rows), ['W', 'P', 'P', 'D', 'D']);
  assert.deepEqual(rows.slice(3).map((s) => s.w), [80, 65]);
  assert.equal(rows[2].restSec, 5, 'po hlavní sérii jen přehození váhy');
  assert.equal(rows[3].restSec, 5);
  assert.ok(rows[4].restSec >= 60, 'plná pauza až po posledním dropu');
  assert.ok(rows.slice(3).every((s) => s.rpOf === 2 && s.dropPct === 20));
});

test('bez drop setu žádné podřádky', () => {
  const rows = P.activeRows(S, { id: 'x1', sets: [] }, routineWith({}), {});
  assert.deepEqual(kinds(rows), ['W', 'P', 'P']);
});

test('dropsetOf čte počet z textu (double/triple)', () => {
  assert.deepEqual(P.dropsetOf({ notes: 'triple drop set' }, []), { count: 3, pct: 20 });
  assert.equal(P.dropsetOf({ notes: 'double drop set' }, [])?.count, 2);
  assert.equal(P.dropsetOf({ notes: 'nic' }, []), null);
});

test('roundWeight: kg po 0,5, lb po 1', () => {
  assert.equal(P.roundWeight(101.3, 'kg', 0), 101.5);
  assert.equal(P.roundWeight(101.3, 'lb', 0), 101);
  assert.equal(P.roundWeight(0, 'kg', 0), 0);
});

test('pauzy rest-pause: mikro mezi bloky, plná po posledním', () => {
  assert.equal(P.restSecForSet({ kind: 'rp-mini', microRestSec: 15, fullRestSec: 120, isLastMini: false }), 15);
  assert.equal(P.restSecForSet({ kind: 'rp-mini', microRestSec: 15, fullRestSec: 120, isLastMini: true }), 120);
  assert.equal(P.restSecForSet({ kind: 'warmup', restSeconds: 0 }), null);
});
