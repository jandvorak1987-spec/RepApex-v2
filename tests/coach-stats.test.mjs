import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const C = req('../assets/public/repapex-coach-core.js');
const St = req('../assets/public/opengym-stats-core.js');

test('Epley 100 × 10 ≈ 133 kg', () => {
  assert.equal(Math.round(C.epley(100, 10)), 133);
});

test('rest-pause se přičítá k hlavní sérii, drop set ne', () => {
  const g = C.performedGroups({ sets: [
    { w: 100, r: 8, done: true },
    { w: 80, r: 6, done: true, rpMini: true, dropMini: true, rpOf: 0 },
    { w: 100, r: 3, done: true, rpMini: true, rpOf: 0 },
  ] }, 'kg');
  assert.equal(g.length, 1);
  assert.equal(g[0].reps, 11);
  assert.equal(g[0].rpReps, 3);
});

test('rozcvička a nehotové série nejsou pracovní série', () => {
  assert.equal(St.workingSet({ w: 100, r: 5, done: true }), true);
  assert.equal(St.workingSet({ w: 50, r: 5, done: true, warmup: true }), false);
});
