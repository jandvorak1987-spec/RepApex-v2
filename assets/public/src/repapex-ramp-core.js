/* RepApex 3.9.0 – čisté výpočty rozcvičky, drop setů a kalibrace (bez DOM a store).
 * Používá src/repapex-ramp.js a hud; testy v tests/ramp-core.test.mjs. */

export const num = (v) => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
export const isWarm = (s) => !!(s && (s.warmup || s.phase === 'warmup' || s.kind === 'warmup'));
export const isWork = (s) => !!s && !isWarm(s) && !s.rpMini;

export const isBarbell = (eq) => !!eq && /barbell|smith|ez|trap bar|olympic/.test(eq);
export function stepOf(eq) {
  if (isBarbell(eq)) return { step: 2.5, min: 20 };
  if (eq && /dumbbell|kettlebell/.test(eq)) return { step: 2, min: 2 };
  return { step: 2.5, min: 5 };
}
export const roundTo = (kg, step, min = 0) => Math.max(min, Math.round(kg / step) * step);

/* Rozcvička: procenta z pracovní váhy podle počtu rozcvičkových sérií. */
export const RAMPS = { 1: [60], 2: [50, 75], 3: [40, 60, 80], 4: [40, 55, 70, 85] };
export function rampPcts(n) {
  if (!(n > 0)) return [];
  return RAMPS[n] || Array.from({ length: n }, (_, k) => Math.round(35 + (50 * k) / (n - 1)));
}
/** Váhy rozcvičky; vynechá ty, které by nebyly lehčí než pracovní. */
export function rampWeights(workKg, n, eq) {
  if (!(workKg > 0)) return [];
  const { step, min } = stepOf(eq);
  return rampPcts(n).map((pct) => {
    const kg = roundTo((workKg * pct) / 100, step, min);
    return kg < workKg ? { kg, pct } : null;
  });
}

/* Drop set: váha předchozího řádku × (1 − %). */
export function dropKg(prevKg, pct = 20, unit = 'kg') {
  const step = unit === 'lb' ? 5 : 2.5;
  if (!(prevKg > 0)) return 0;
  return roundTo(prevKg * (1 - (num(pct) || 20) / 100), step, step);
}

/* Kalibrace: odhad 1RM (Epley, opakování omezená na 15) → váha na cílová opakování + RIR. */
export const epley = (w, r) => (w > 0 && r > 0 ? w * (1 + Math.min(r, 15) / 30) : 0);
export const firstInt = (v) => { const m = String(v ?? '').match(/\d+/); return m ? Number(m[0]) : null; };
export function calibKgFrom(src, reps, rir, eq) {
  const e1 = epley(num(src?.w), num(src?.r));
  if (!(e1 > 0) || !(reps > 0)) return null;
  const { step, min } = stepOf(eq);
  return { kg: roundTo(e1 / (1 + (reps + (rir ?? 1)) / 30), step, min), e1 };
}
