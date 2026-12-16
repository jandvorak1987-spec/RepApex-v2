import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rampPcts, rampWeights, dropKg, calibKgFrom, epley, firstInt, stepOf, isWarm, isWork } from '../assets/public/src/repapex-ramp-core.js';

test('rozcvička: procenta podle počtu sérií', () => {
  assert.deepEqual(rampPcts(1), [60]);
  assert.deepEqual(rampPcts(3), [40, 60, 80]);
  assert.deepEqual(rampPcts(5), [35, 48, 60, 73, 85]);
  assert.deepEqual(rampPcts(0), []);
});

test('rozcvička: velká činka 140 kg, 4 série, min. prázdná osa', () => {
  assert.deepEqual(rampWeights(140, 4, 'barbell').map((x) => x.kg), [55, 77.5, 97.5, 120]);
  assert.equal(rampWeights(30, 1, 'barbell')[0].kg, 20);
});

test('rozcvička: jednoručky po 2 kg, kladka po 2,5 kg', () => {
  assert.deepEqual(rampWeights(32, 2, 'dumbbell').map((x) => x.kg), [16, 24]);
  assert.deepEqual(rampWeights(55, 3, 'cable').map((x) => x.kg), [22.5, 32.5, 45]);
});

test('rozcvička: série, která by nebyla lehčí než pracovní, se vynechá', () => {
  assert.deepEqual(rampWeights(20, 1, 'barbell'), [null]);
  assert.deepEqual(rampWeights(0, 3, 'barbell'), []);
});

test('drop set: −20 % po 2,5 kg, v librách po 5', () => {
  assert.equal(dropKg(100), 80);
  assert.equal(dropKg(30, 20), 25);
  assert.equal(dropKg(25, 20), 20);
  assert.equal(dropKg(100, 30, 'lb'), 70);
  assert.equal(dropKg(0), 0);
  assert.equal(dropKg(2.5, 50), 2.5);
});

test('kalibrace: 20 kg × 15 jednoručky → 22 kg na 11 s RIR 0', () => {
  const c = calibKgFrom({ w: 20, r: 15 }, 11, 0, 'dumbbell');
  assert.equal(c.kg, 22);
  assert.equal(Math.round(c.e1), 30);
});

test('kalibrace: Epley omezený na 15 opakování, bez dat nic', () => {
  assert.equal(epley(100, 30), epley(100, 15));
  assert.equal(calibKgFrom({ w: 0, r: 10 }, 8, 1, 'barbell'), null);
  assert.equal(calibKgFrom({ w: 60, r: 10 }, 10, 1, 'barbell').kg, 57.5);
});

test('RIR „0,1“ a „1–2“ se čtou jako první celé číslo', () => {
  assert.equal(firstInt('0,1'), 0);
  assert.equal(firstInt('1–2'), 1);
  assert.equal(firstInt(undefined), null);
});

test('typy sérií a krok vybavení', () => {
  assert.equal(isWarm({ phase: 'warmup' }), true);
  assert.equal(isWork({ rpMini: true }), false);
  assert.equal(isWork({ w: 50 }), true);
  assert.deepEqual(stepOf('ez barbell'), { step: 2.5, min: 20 });
  assert.deepEqual(stepOf('kettlebell'), { step: 2, min: 2 });
});
