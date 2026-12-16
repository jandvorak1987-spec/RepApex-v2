/*
 * RepApex v2.7 · Výživa – výpočetní jádro (čisté funkce).
 *
 *  - BMR: Mifflin-St Jeor; když je známé % tuku, Katch-McArdle (370 + 21,6 × beztuková hmota).
 *  - TDEE = BMR × koeficient aktivity (konzervativní hodnoty, lidé aktivitu obvykle přeceňují)
 *    + adaptivní korekce z týdenních kontrol.
 *  - Cíl: hubnutí 0,25–1 % váhy týdně, nabírání 0,1–0,5 %, udržení. 1 kg ≈ 7 700 kcal.
 *  - Bílkoviny 1,8 g/kg (při hubnutí 2,2), u BMI > 30 z váhy odpovídající BMI 27.
 *    Tuky aspoň 0,8 g/kg a aspoň 20 % energie. Sacharidy zbytek (zaokrouhleno na 5 g).
 *  - Pojistky: cíl nikdy pod BMR; pod 1 500 kcal (muži) / 1 200 kcal (ženy) varování.
 *  - Trend váhy: exponenciální průměr (α = 0,1) přes denní vážení; tempo = sklon za 14 dní.
 *  - Týdenní kontrola: když tempo 2 týdny po sobě neodpovídá cíli (a cíl jsi podle sebe držel),
 *    upraví kalorie o 150 kcal (udržení 100). Prvních 14 dní hubnutí se neupravuje (voda, glykogen).
 *    Korekce celkem nanejvýš ±600 kcal.
 */

export const ACTIVITY = [
  { key: 'sedentary', pal: 1.2, label: 'Sedavé zaměstnání, mimo trénink málo pohybu' },
  { key: 'light', pal: 1.35, label: 'Sedavá práce, ale chodím (6–8 tis. kroků)' },
  { key: 'moderate', pal: 1.5, label: 'Hodně chůze nebo práce na nohou (8–12 tis. kroků)' },
  { key: 'active', pal: 1.65, label: 'Fyzická práce nebo 12+ tis. kroků denně' },
  { key: 'very', pal: 1.8, label: 'Těžká fyzická práce a k tomu trénink' }
];
export const GOALS = {
  lose: { label: 'Hubnutí', rates: [0.25, 0.5, 0.75, 1], def: 0.5 },
  hold: { label: 'Udržení', rates: [0], def: 0 },
  gain: { label: 'Nabírání', rates: [0.1, 0.25, 0.5], def: 0.25 }
};
const KCAL_PER_KG = 7700;
const DAY = 86400000;
const r5 = (v) => Math.max(0, Math.round(v / 5) * 5);

export function bmr({ weight, height, age, sex, bodyFat }) {
  if (bodyFat > 3 && bodyFat < 60) return 370 + 21.6 * weight * (1 - bodyFat / 100);
  return 10 * weight + 6.25 * height - 5 * age + (sex === 'female' ? -161 : 5);
}

/** profile: {weight, height, age, sex, bodyFat?, activity, goal, rate (% váhy týdně), adjust (kcal)} */
export function targets(p) {
  const pal = (ACTIVITY.find((a) => a.key === p.activity) || ACTIVITY[1]).pal;
  const b = bmr(p);
  const tdee = b * pal + (Number(p.adjust) || 0);
  const ratePct = p.goal === 'hold' ? 0 : Number(p.rate) || GOALS[p.goal]?.def || 0;
  const perDay = ((ratePct / 100) * p.weight * KCAL_PER_KG) / 7;
  let kcal = p.goal === 'lose' ? tdee - perDay : p.goal === 'gain' ? tdee + perDay : tdee;
  const warnings = [];
  if (kcal < b) { kcal = b; warnings.push('Cíl by byl pod bazálním metabolismem, takže ho držím na BMR. Pomalejší tempo je udržitelnější.'); }
  const floor = p.sex === 'female' ? 1200 : 1500;
  if (kcal < floor) warnings.push(`Pod ${floor} kcal denně je těžké pokrýt živiny. Zvaž pomalejší tempo nebo konzultaci s odborníkem.`);
  if (p.goal === 'lose' && ratePct > 0.75) warnings.push('Tempo nad 0,75 % týdně zvyšuje riziko ztráty svalů. Pro silový trénink je lepší 0,5 %.');

  const h = p.height / 100;
  const bmi = h > 0 ? p.weight / (h * h) : 0;
  const refW = bmi > 30 ? 27 * h * h : p.weight;
  const proteinPerKg = p.goal === 'lose' ? 2.2 : 1.8;
  const protein = r5(refW * proteinPerKg);
  const fat = r5(Math.max(0.8 * p.weight, (0.2 * kcal) / 9));
  const carbs = r5((kcal - protein * 4 - fat * 9) / 4);
  return {
    bmr: Math.round(b), tdee: Math.round(tdee), kcal: Math.round(kcal / 10) * 10, protein, fat, carbs,
    proteinPerKg, bmi: Math.round(bmi * 10) / 10, perWeekKg: Math.round(((ratePct / 100) * p.weight) * 100) / 100 * (p.goal === 'lose' ? -1 : p.goal === 'gain' ? 1 : 0),
    warnings
  };
}

/** bodyweight: nativní [{d:'YYYY-MM-DD', w}] → denní trend (EMA) a tempo za 14 dní. */
export function weightTrend(bodyweight, now = Date.now()) {
  const pts = (bodyweight || [])
    .map((x) => ({ t: Date.parse(`${x.d}T12:00:00`), w: Number(x.w) }))
    .filter((x) => x.t > 0 && x.w > 0)
    .sort((a, b) => a.t - b.t);
  if (!pts.length) return { enough: false, count14: 0, points: [] };
  const byDay = new Map(pts.map((p) => [Math.floor(p.t / DAY), p.w]));
  const first = Math.floor(pts[0].t / DAY), last = Math.floor(now / DAY);
  const series = [];
  let ema = pts[0].w;
  for (let d = first; d <= last; d++) {
    if (byDay.has(d)) ema = ema + 0.1 * (byDay.get(d) - ema);
    series.push({ day: d, trend: ema, raw: byDay.get(d) });
  }
  const count14 = pts.filter((p) => p.t >= now - 14 * DAY).length;
  const at = (daysAgo) => series[Math.max(0, series.length - 1 - daysAgo)]?.trend;
  const span = series.length - 1;
  const ratePerWeek = span >= 7 ? ((at(0) - at(Math.min(14, span))) / Math.min(14, span)) * 7 : null;
  return {
    enough: count14 >= 5 && span >= 10,
    count14,
    trend: Math.round(at(0) * 10) / 10,
    ratePerWeek: ratePerWeek == null ? null : Math.round(ratePerWeek * 100) / 100,
    last: pts[pts.length - 1],
    points: series.slice(-42).map((s) => Math.round(s.trend * 10) / 10)
  };
}

/**
 * Týdenní kontrola. history: dřívější kontroly [{at, off:'slow'|'fast'|null}], adherence: 'yes'|'roughly'|'no'.
 * Vrací {adjust (změna kcal), off, message}.
 */
export function weeklyCheck({ profile, trend, history = [], adherence, startAt, now = Date.now() }) {
  const goalRate = profile.goal === 'hold' ? 0 : (profile.goal === 'lose' ? -1 : 1) * ((Number(profile.rate) || 0) / 100) * profile.weight;
  if (!trend?.enough || trend.ratePerWeek == null)
    return { adjust: 0, off: null, message: 'Na úpravu ještě nemám dost vážení. Potřebuju aspoň 5 vážení za poslední 2 týdny.' };
  if (adherence === 'no')
    return { adjust: 0, off: null, message: 'Když cíl nesedí s tím, co jíš, nebudu ho zatím upravovat. Zkus další týden držet čísla.' };
  if (profile.goal === 'lose' && now - (startAt || now) < 14 * DAY)
    return { adjust: 0, off: null, message: 'První 2 týdny hubnutí ovlivňuje voda a glykogen. Kalorie zatím nechávám.' };
  const actual = trend.ratePerWeek;
  const tol = Math.max(0.1, Math.abs(goalRate) * 0.5);
  let off = null;
  if (profile.goal === 'hold') off = actual > 0.25 / 100 * profile.weight ? 'fast' : actual < -0.25 / 100 * profile.weight ? 'slow' : null;
  else if (profile.goal === 'lose') off = actual > goalRate + tol ? 'slow' : actual < goalRate - tol ? 'fast' : null;
  else off = actual < goalRate - tol ? 'slow' : actual > goalRate + tol ? 'fast' : null;
  const fmt = (v) => `${v > 0 ? '+' : ''}${String(Math.round(v * 100) / 100).replace('.', ',')} kg`;
  const base = `Trend váhy ${fmt(actual)} týdně, cíl ${fmt(goalRate)}.`;
  if (!off) return { adjust: 0, off: null, message: `${base} Sedí to, kalorie nechávám.` };
  const prev = history[history.length - 1];
  // Po každé úpravě znovu čekáme 2 týdny – tělo potřebuje čas, než se změna projeví na trendu.
  if (!prev || prev.off !== off || prev.adjusted) return { adjust: 0, off, message: `${base} ${off === 'slow' ? 'Pomaleji' : 'Rychleji'} než cíl. Počkám ještě týden, jestli to není výkyv.` };
  const step = profile.goal === 'hold' ? 100 : 150;
  const current = Number(profile.adjust) || 0;
  // „slow“ při hubnutí = ubrat, při nabírání = přidat; „fast“ obráceně. Při udržení: fast = váha roste → ubrat.
  let dir;
  if (profile.goal === 'lose') dir = off === 'slow' ? -1 : 1;
  else if (profile.goal === 'gain') dir = off === 'slow' ? 1 : -1;
  else dir = off === 'fast' ? -1 : 1;
  const next = Math.max(-600, Math.min(600, current + dir * step));
  const adjust = next - current;
  if (!adjust) return { adjust: 0, off, message: `${base} Korekce už je na maximu ±600 kcal. Zkontroluj přesnost porcí nebo aktivitu.` };
  return { adjust, off, message: `${base} Dva týdny po sobě ${off === 'slow' ? 'pomaleji' : 'rychleji'}, takže ${adjust > 0 ? 'přidávám' : 'ubírám'} ${Math.abs(adjust)} kcal denně.` };
}

/** Převod na nativní cíl aplikace (rateGoal), aby graf váhy i hodnocení plánu znaly stejný cíl. */
export function nativeRateGoal(goal, rate) {
  if (goal === 'hold') return { dir: 'hold', by: '%', lo: 0, hi: 0.25 };
  const r = Number(rate) || 0.5;
  return goal === 'lose' ? { dir: 'lose', by: '%', lo: Math.max(0.1, r - 0.25), hi: r + 0.25 } : { dir: 'gain', by: '%', lo: Math.max(0.05, r - 0.1), hi: r + 0.1 };
}

/**
 * RepApex 3.5.9: tréninkový den vs. volno.
 * Týdenní součet zůstává stejný jako u rovného cíle (rozhoduje týdenní bilance), jen se přesune:
 * tréninkový den má o ~15 % víc než volný a rozdíl nesou sacharidy (palivo na trénink).
 * Bílkoviny a tuky jsou oba dny stejné. trainingDays = počet tréninků týdně (1–6).
 */
export function splitByDay(t, trainingDays) {
  const n = Math.min(6, Math.max(1, Math.round(Number(trainingDays) || 3)));
  const avg = t.kcal;
  // rozdíl trénink − volno; volný den si nechá aspoň 60 g sacharidů
  let diff = Math.round((avg * 0.15) / 10) * 10;
  const restCarbsAt = (d) => t.carbs - (d * n) / 7 / 4;
  while (diff > 0 && restCarbsAt(diff) < 60) diff -= 10;
  const up = Math.round((diff * (7 - n)) / 7 / 10) * 10;
  const down = diff - up;
  const day = (kcal, delta) => ({ kcal, protein: t.protein, fat: t.fat, carbs: r5(t.carbs + delta / 4) });
  return {
    trainingDays: n,
    diff,
    training: day(avg + up, up),
    rest: day(avg - down, -down),
    weekly: (avg + up) * n + (avg - down) * (7 - n),
  };
}
