/* RepApex – tréninkové dny z názvů tréninků (čistý výpočet bez DOM a store).
 * Když plán sám říká, na které dny je rozložený („Pondělí — hrudník…“, „Čt · Upper B“, „FRIDAY – …“),
 * nabídne se tohle rozložení místo obecného. Používá src/repapex-plan-days.js. */

const FULL = [
  ['pondělí', 'monday'], ['úterý', 'tuesday'], ['středa', 'wednesday'], ['čtvrtek', 'thursday'],
  ['pátek', 'friday'], ['sobota', 'saturday'], ['neděle', 'sunday'],
];
const SHORT = ['po', 'út', 'st', 'čt', 'pá', 'so', 'ne'];

export function weekdayOf(title) {
  const text = String(title || '').toLowerCase();
  const words = text.split(/[^\p{L}]+/u).filter(Boolean);
  for (const w of words) {
    const i = FULL.findIndex((names) => names.includes(w));
    if (i >= 0) return i + 1;
  }
  /* Zkratka platí jen na začátku a s oddělovačem: „Po · Upper A“ ano, „Po tréninku“ ne. */
  const m = text.match(/^\s*(\p{L}{2})\s*[·:—–-]/u);
  const s = m ? SHORT.indexOf(m[1]) : -1;
  return s >= 0 ? s + 1 : null;
}

/* Dny jen tehdy, když je má každý trénink a neopakují se; jinak null. */
export function daysFromTitles(titles) {
  const days = (titles || []).map(weekdayOf);
  if (!days.length || days.some((d) => !d) || new Set(days).size !== days.length) return null;
  return days.sort((a, b) => a - b);
}
