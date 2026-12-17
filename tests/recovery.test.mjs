// Regenerace a zařazení cviků do svalů: jeden výpočet pro kouče i statistiky (3.12.0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const P = req('../assets/public/opengym-programs-core.js');
const C = req('../assets/public/repapex-coach-core.js');

const tg = (name) => P.classifyExercise(name).tg;

test('extenze tricepsu nad hlavou jsou triceps, ne ramena', () => {
  for (const n of ['Seated overhead rope extensions', 'Overhead rope extensions', 'Dumbell overhead extensions',
    'Extenze na kladce nad hlavou', 'Lying extensions', 'Bent over tricep extension', 'Stlačování kladky s lanem',
    'Stahování kladky přes tělo', 'SS1-B: Tricepsový stroj / extenze na kladce nad hlavou']) assert.equal(tg(n), 'triceps', n);
});

test('zadní a přední delty, abdukce, Scottova lavice a stahování mají sval', () => {
  assert.equal(tg('Bent over rear dumbell raises'), 'delts');
  assert.equal(tg('Bent over dumbell flyes'), 'delts');
  assert.equal(tg('Zadní delty na kladce'), 'delts');
  assert.equal(tg('Front barbell raises'), 'delts');
  assert.equal(tg('Tlaky s jednoručkami vsedě'), 'delts');
  assert.equal(tg('Medium/close grip pulldowns'), 'lats');
  assert.equal(tg('Stahování horní kladky širokým úchopem'), 'lats');
  assert.equal(tg('Abdukce kyčlí na stroji'), 'hamstrings');
  assert.equal(tg('SS2-A: Scottova lavice na stroji'), 'biceps');
});

test('jiné extenze zůstávají mimo triceps', () => {
  assert.equal(tg('Leg extension'), 'quads');
  assert.notEqual(tg('Dumbbell seated wrist extension'), 'triceps');
  assert.equal(tg('Back extension'), 'hamstrings');
  assert.equal(tg('Shoulder press'), 'delts');
});

test('chybný štítek plánu nepřebije jednoznačný název (statistiky plánu)', () => {
  assert.equal(P.muscleKeyOf({ name: 'Lying extensions', muscleLabel: 'Biceps' }), 'triceps');
  assert.equal(P.muscleKeyOf({ name: 'Seated overhead rope extensions', muscleLabel: 'Biceps' }), 'triceps');
  assert.equal(P.muscleKeyOf({ name: 'Incline dumbbell press', muscleLabel: 'Hrudník' }), 'pectorals');
});

test('kouč: včerejší triceps z plánu snižuje regeneraci tricepsu, ne ramen', () => {
  const now = Date.parse('2026-12-17T18:00:00Z');
  const S = {
    unit: 'kg',
    customEx: [{ id: 'c-ext', n: 'Seated overhead rope extensions', ...P.classifyExercise('Seated overhead rope extensions') }],
    workouts: [{ id: 'w1', d: '2026-12-16', start: now - 24 * 3600e3, end: now - 23 * 3600e3,
      entries: [{ id: 'c-ext', sets: [1, 2, 3, 4].map(() => ({ w: 20, r: 12, done: true })) }] }],
  };
  const r = C.recoveryByMuscle(S, { now, library: S.customEx });
  const tri = r.byGroup.triceps, sh = r.byGroup.shoulders;
  assert.ok(tri.lastLoadTs, 'triceps má zátěž');
  assert.ok(tri.pct < 60, 'triceps 24 h po 4 sériích ještě regeneruje: ' + tri.pct);
  assert.equal(sh.pct, 100);
  assert.equal(sh.lastLoadTs, null);
});

test('kouč: trapézy (krčení) se počítají do zad', () => {
  assert.equal(C.recoveryMuscleKey('trapezius'), 'back');
  assert.equal(C.recoveryMuscleKey('traps'), 'back');
});

test('každý cvik ve všech vestavěných plánech se propíše do svalové skupiny kouče', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const pub = new URL('../assets/public/', import.meta.url);
  const exFile = fs.readdirSync(new URL('assets/', pub)).find((f) => /^exercises-[\w-]+\.js$/.test(f));
  const src = fs.readFileSync(new URL('assets/' + exFile, pub), 'utf8');
  const catalog = [...src.matchAll(/\{"id":"\w+"[^{}]*\}/g)].map((m) => JSON.parse(m[0]));
  assert.ok(catalog.length > 5000);
  const byId = new Map(catalog.map((e) => [String(e.id), e]));
  const dir = new URL('program-data/', pub);
  const missing = [];
  let count = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /^[\w-]+\.json$/.test(x) && !/short|catalog|guide/.test(x))) {
    const plan = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
    P.stampNameMatches(plan, catalog);
    const walk = (o) => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      if (o.name && Array.isArray(o.sets)) {
        count++;
        const ex = o.libraryId ? byId.get(String(o.libraryId)) : { ...P.classifyExercise(o.originalName || o.name), n: o.name };
        const w = C.recoveryGroupWeights(C.recoveryResolveMuscles(ex, { id: o.libraryId || 'x' }));
        if (!Object.values(w).some((v) => v >= 1)) missing.push(path.basename(f) + ': ' + (o.originalName || o.name));
      }
      Object.values(o).forEach(walk);
    };
    walk(plan);
  }
  assert.ok(count > 1000, 'načteno cviků: ' + count);
  assert.deepEqual([...new Set(missing)], []);
});

test('cviky ověřené online a v plánech mají správný sval (3.12.1)', () => {
  const cases = {
    'Glute kickback': 'hamstrings', 'Leg Extension (Unilateral)': 'quads', 'SS2-B: Tricepsový stroj nad hlavou': 'triceps',
    'Reverse pec deck': 'delts', 'Straight arm pushdowns': 'lats', 'Dumbell stiff legged deads': 'hamstrings',
    'Chest pull': 'lats', 'Kliky na bradlech na stroji / tlak úzkým úchopem': 'triceps', '6 ways': 'delts',
    'Dumbbell hang and swing': 'delts', 'Wide grip dips': 'pectorals', 'High incline Smith press': 'delts',
    'Pec-dec flyes': 'pectorals', 'Rope pushdowns': 'triceps', 'Hurdle hops': undefined,
  };
  for (const [n, want] of Object.entries(cases)) {
    if (want) assert.equal(tg(n), want, n); else assert.notEqual(tg(n), 'hamstrings', n);
  }
});
