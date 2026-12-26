import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../assets/public/opengym-programs-core.js');
const C = require('../assets/public/repapex-coach-core.js');
const H = require('../assets/public/src/repapex-hud.js');

const NAME = 'Konvergentní tlak na hrudník na stroji';
const TITLE = 'Přední B · den 5 cyklu (hrudník, ramena a biceps)';
const plan = {
  id: 'protitah-test', title: 'PROTITAH 40+', style: 'heavy-duty', dataVersion: 1,
  weeks: [1, 2].map((n) => ({
    number: n, label: 'Týden ' + n, sessions: [{
      id: 'pt-w' + n + '-d3', title: TITLE,
      exercises: [{ name: NAME, muscleLabel: 'Hrudník', restSeconds: 180, sets: [
        { kind: 'warmup', repsMin: 12, repsMax: 12 },
        { kind: 'working', role: 'top', repsMin: 7, repsMax: 10, restSeconds: 180, rir: [1, 2] },
        { kind: 'working', role: 'backoff', repsMin: 11, repsMax: 14, restSeconds: 120, rir: [1, 1], weightFromTopSetFactor: 50 / 60 },
      ] }],
    }],
  })),
};
const doneSets = (warm, top, back) => [
  { w: warm[0], r: warm[1], done: true, warmup: true, phase: 'warmup' },
  { w: top[0], r: top[1], done: true, pdfRole: 'top' },
  { w: back[0], r: back[1], done: true, pdfRole: 'backoff' },
];

test('historie z minulého týdne se najde přes jiný běh, routine i id cviku (stejný název)', () => {
  const S = {
    unit: 'kg', routines: [], customEx: [{ id: 'stare-id', n: NAME }],
    pdfPrograms: { installed: { 'protitah-test': {
      id: 'protitah-test', activeRunId: 'run-2',
      runs: [{ id: 'run-2', sessionRoutineIds: { 'pt-w2-d3': 'routine-w2' } }],
      sessionRoutineIds: { 'pt-w2-d3': 'routine-w2' },
    } } },
    workouts: [{ id: 'w-minuly-tyden', d: '2026-12-19', routineId: 'routine-w1-run1',
      entries: [{ id: 'stare-id', rid: 'routine-w1-run1', name: NAME, sets: doneSets([30, 12], [60, 9], [50, 12]) }] }],
    active: { id: 'dnes', entries: [] },
  };
  const prep = P.prepare(S, plan, 'pt-w2-d3', {}, []);
  const routine = prep.routine;
  const entryId = routine.ex[0].id;
  assert.notEqual(entryId, 'stare-id');
  const rows = P.activeRows(S, { id: entryId, sets: [] }, routine, {});
  assert.deepEqual(rows.map((s) => s.w), [30, 60, 50], 'TOP SET i back-off z minula');
  const S2 = { ...S, routines: [routine] };
  const entry = { id: entryId, rid: routine.id, sets: rows };
  const ctx = C.setContextRows(S2, entry, { prescription: routine.pdf.prescriptions[entryId] });
  assert.equal(ctx[0].lastText, 'Minule 60×9');
  assert.equal(ctx[0].targetText, 'Cíl 60×7–10');
  assert.equal(ctx[1].lastText, 'Minule 50×12');
  assert.equal(ctx[1].targetText, 'Cíl 50×11–14');
  const warm = H.lastWarmupRpValues(S.workouts, entryId, rows, 'dnes',
    { S, names: [NAME] });
  assert.deepEqual(warm[0], { w: 30, r: 12 });
});

test('bez váhy se e1RM nevymýšlí z opakování', () => {
  assert.equal(H.calcE1RM(0, 10), 0);
  assert.equal(H.calcE1RM('', 10), 0);
  assert.equal(H.calcE1RM(60, 9), 78);
});

test('výměna cviku v týdnu 1 platí i v týdnu 2, původní v závorce, Minule podle náhrady', () => {
  const pdfPrograms = {};
  const originId = P.prepare({ unit: 'kg', workouts: [], routines: [] }, plan, 'pt-w1-d3', {}, [])
    .routine.ex[0].id;
  assert.equal(P.applyExerciseSwap(pdfPrograms, {
    planId: 'protitah-test', sessionTitle: TITLE, index: 0,
    originId, originName: NAME, newId: 'tlak-jiny-stroj', newName: 'Tlak na hrudník na stroji',
  }), true);
  const S = {
    unit: 'kg', routines: [], customEx: [{ id: 'tlak-jiny-stroj', n: 'Tlak na hrudník na stroji' }],
    pdfPrograms,
    workouts: [
      { id: 'w-nahrada', d: '2026-12-19', entries: [{ id: 'tlak-jiny-stroj', sets: doneSets([35, 12], [70, 8], [55, 12]) }] },
      { id: 'w-puvodni-novejsi', d: '2026-12-20', entries: [{ id: originId, name: NAME, sets: doneSets([30, 12], [60, 9], [50, 12]) }] },
    ],
    active: { id: 'dnes', entries: [] },
  };
  const prep2 = P.prepare(S, plan, 'pt-w2-d3', {}, []);
  assert.equal(prep2.routine.ex[0].id, 'tlak-jiny-stroj', 'týden 2 ukazuje změněný cvik');
  assert.equal(prep2.routine.pdf.swaps['tlak-jiny-stroj'].originName, NAME);
  assert.equal(prep2.routine.pdf.swaps['tlak-jiny-stroj'].originId, originId);
  // detekce v aktivním tréninku: náhrada + původní předpis
  const det = P.detectSwaps({ routines: [prep2.routine],
    active: { entries: [{ id: 'tlak-jiny-stroj', rid: prep2.routine.id, sets: [] }] } });
  assert.deepEqual(det.origins, [originId]);
  const rows = P.activeRows(S, { id: 'tlak-jiny-stroj', sets: [] }, prep2.routine,
    { prescriptionId: originId });
  assert.equal(rows[1].w, 70, 'top set z historie náhrady, ne původního cviku');
  const S2 = { ...S, routines: [prep2.routine] };
  const entry = { id: 'tlak-jiny-stroj', rid: prep2.routine.id, pdfOriginId: originId, sets: rows };
  const ctx = C.setContextRows(S2, entry, { prescription: prep2.routine.pdf.prescriptions[originId] });
  assert.equal(ctx[0].lastText, 'Minule 70×8');
  // závorka s původním cvikem v kartě
  const hud = fs.readFileSync(new URL('../assets/public/src/repapex-hud.js', import.meta.url), 'utf8');
  assert.match(hud, /\(původně: ' \+ originName \+ '\)/);
  // vrácení na původní cvik výměnu zruší pro všechny týdny
  assert.equal(P.applyExerciseSwap(pdfPrograms, {
    planId: 'protitah-test', sessionTitle: TITLE, index: 0,
    originId, originName: NAME, newId: originId, newName: NAME,
  }), true);
  assert.equal(P.exerciseSwapFor(S, 'protitah-test', TITLE, 0, NAME), null);
  const prepBack = P.prepare(S, plan, 'pt-w2-d3', {}, []);
  assert.equal(prepBack.routine.ex[0].id, originId);
  assert.deepEqual(prepBack.routine.pdf.swaps, {});
});
