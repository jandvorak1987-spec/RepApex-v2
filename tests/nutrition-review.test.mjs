import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitByDay, bmr } from '../assets/public/src/repapex-nutrition-core.js';
import { e1rm, shiftRange } from '../assets/public/src/repapex-planreview-core.js';

test('výživa: tréninkový den má víc kalorií než volný, týden sedí na průměr', () => {
  const s = splitByDay({ kcal: 2500, protein: 180, fat: 70, carbs: 290 }, 4);
  assert.ok(s.training.kcal > s.rest.kcal);
  assert.equal(s.training.protein, s.rest.protein, 'bílkoviny stejné každý den');
  assert.ok(Math.abs(s.weekly - 2500 * 7) <= 50);
});

test('výživa: BMR muž 80 kg / 180 cm / 30 let (Mifflin-St Jeor)', () => {
  assert.equal(Math.round(bmr({ weight: 80, height: 180, age: 30, sex: 'm' })), 1780);
});

test('hodnocení plánu: e1RM a posun rozsahu opakování', () => {
  assert.equal(e1rm(0, 5), 0);
  assert.equal(Math.round(e1rm(100, 10)), 133);
  assert.deepEqual(shiftRange({ reps: 8 }), { reps: 12, repsMin: 8 });
  assert.deepEqual(shiftRange({ reps: 15 }), { reps: 10, repsMin: 6 });
});
