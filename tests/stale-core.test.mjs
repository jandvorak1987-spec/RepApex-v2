import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextLog, lastActivity, isStale, fixedEnd, estimate, span, STALE_MS } from '../assets/public/src/repapex-stale-core.js';

const H = 3600e3, M = 60e3;
const T0 = Date.UTC(2026, 11, 16, 17, 0);
const act = (done) => ({ id: 'w1', start: T0, entries: [{ sets: done.map(([w, r, d = true]) => ({ w, r, done: d })) }] });

test('zapomenutý trénink: nový trénink bez sérií začíná časem startu', () => {
  assert.deepEqual(nextLog(null, act([]), T0 + 5 * M), { id: 'w1', sig: '', at: T0 });
});

test('zapomenutý trénink: odškrtnutá série posune poslední aktivitu, jiné změny ne', () => {
  let log = nextLog(null, act([]), T0 + M);
  log = nextLog(log, act([[20, 10]]), T0 + 10 * M);
  assert.equal(log.at, T0 + 10 * M);
  const same = nextLog(log, act([[20, 10], [22, '', false]]), T0 + 30 * M);
  assert.equal(same.at, T0 + 10 * M, 'nezapsaná série čas neposouvá');
  assert.equal(nextLog(same, act([[20, 12]]), T0 + 40 * M).at, T0 + 40 * M, 'oprava hodnot ano');
});

test('zapomenutý trénink: starý trénink bez záznamu se odhadne podle počtu sérií', () => {
  const a = act([[20, 10], [20, 10], [20, 10], [20, 10]]);
  assert.equal(estimate(a, T0 + 20 * H), T0 + 12 * M);
  assert.equal(nextLog(null, a, T0 + 20 * H).at, T0 + 12 * M);
  assert.equal(lastActivity(a, { id: 'jiny', at: 1 }, T0 + 20 * H), T0 + 12 * M);
});

test('zapomenutý trénink: ptá se až po 3 h nečinnosti', () => {
  const a = act([[20, 10]]);
  assert.equal(isStale(a, T0, T0 + STALE_MS - 1), false);
  assert.equal(isStale(a, T0, T0 + STALE_MS + 1), true);
  assert.equal(isStale(null, T0, T0 + 9 * H), false);
});

test('zapomenutý trénink: konec = poslední série + 2 min, nejméně minuta po startu', () => {
  const a = act([[20, 10]]);
  assert.equal(fixedEnd(a, T0 + 50 * M), T0 + 52 * M);
  assert.equal(fixedEnd(a, T0 - 10 * M), T0 + M);
});

test('zapomenutý trénink: srozumitelná délka', () => {
  assert.equal(span(45 * M), '45 min');
  assert.equal(span(3 * H + 20 * M), '3 h 20 min');
  assert.equal(span(21 * H), '21 h');
  assert.equal(span(50 * H), '2 dny');
  assert.equal(span(6 * 24 * H), '6 dní');
});
