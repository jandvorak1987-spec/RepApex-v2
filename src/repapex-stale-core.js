/* RepApex 3.13.0 – zapomenutý trénink (čisté výpočty bez DOM a store).
 * Základ ukládá délku tréninku jako konec − začátek. Když se rozdělaný trénink dokončí až další den,
 * uloží se desítky hodin a zkreslí graf Čas i kalorie. Série nemají vlastní čas, proto si RepApex
 * pamatuje okamžik poslední změny zapsaných sérií a při dlouhé nečinnosti nabídne konec v tom čase.
 * Používá src/repapex-stale-workout.js; testy v tests/stale-core.test.mjs. */

export const STALE_MS = 3 * 3600e3;   /* po 3 h bez zapsané série se zeptat */
export const EST_SET_MS = 3 * 60e3;   /* odhad na sérii, když chybí záznam o poslední změně */
export const TAIL_MS = 2 * 60e3;      /* konec = poslední série + 2 min (dokončení, úklid) */

const isDone = (s) => !!s && (s.done === true || s.sides?.L?.done === true || s.sides?.R?.done === true);

export function doneSets(active) {
  return (active?.entries || []).flatMap((e) => e?.sets || []).filter(isDone);
}

/* Otisk zapsaných sérií: mění se jen tehdy, když uživatel sérii odškrtne nebo změní její hodnoty. */
export function signature(active) {
  return doneSets(active).map((s) => `${s.w ?? ''}x${s.r ?? ''}`).join('|');
}

/* Nový záznam poslední aktivity, nebo ten starý, když se nic nezměnilo. */
export function nextLog(prev, active, now) {
  if (!active?.id) return null;
  const sig = signature(active);
  if (prev && prev.id === active.id && prev.sig === sig) return prev;
  if (!prev || prev.id !== active.id) {
    /* první pohled na tenhle trénink: když už má hotové série, jejich čas neznáme → odhad */
    return { id: active.id, sig, at: sig ? estimate(active, now) : Math.min(now, active.start || now) };
  }
  return { id: active.id, sig, at: now };
}

export function estimate(active, now) {
  const start = Number(active?.start) || now;
  return Math.min(now, start + Math.max(1, doneSets(active).length) * EST_SET_MS);
}

export function lastActivity(active, log, now) {
  if (log && log.id === active?.id && Number.isFinite(log.at)) return log.at;
  return estimate(active, now);
}

export function isStale(active, lastAt, now) {
  return !!active?.id && Number.isFinite(lastAt) && now - lastAt > STALE_MS;
}

export function fixedEnd(active, lastAt) {
  const start = Number(active?.start) || lastAt;
  return Math.max(start + 60e3, lastAt + TAIL_MS);
}

/* Uživatel zvolil „Uložit s koncem…“, ale dokončení zrušil a zapsal další sérii → starý konec už neplatí. */
export function pendingObsolete(pending, active, log) {
  return !!pending && !!active?.id && active.start === pending.start
    && !!log && log.id === active.id && log.at > pending.created;
}

/* „3 h 20 min“, „45 min“, „2 dny“ */
export function span(ms) {
  const min = Math.max(0, Math.round(ms / 60e3));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h >= 48) { const d = Math.floor(h / 24); return `${d} ${d < 5 ? 'dny' : 'dní'}`; }
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
