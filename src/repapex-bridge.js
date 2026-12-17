// RepApex 3.10 · Propojovací modul se základní aplikací (OpenGym)
//
// Jediné místo, kde RepApex sahá na vnitřnosti zkompilovaného základu. Když se základ aktualizuje
// a soubor úložiště dostane nový hash, mění se jen řádek níže – ne 21 souborů.
//
// Obsah:
//  - store:        úložiště základu (Zustand: getState / setState / subscribe)
//  - onDomChange:  jeden sdílený sledovač změn stránky místo vlastního v každém modulu;
//                  volání se slučují do jednoho snímku (requestAnimationFrame)
//  - bridgeOk:     rychlá kontrola, že úložiště má očekávaný tvar (jinak varování v konzoli)
import { r as store } from '../assets/useStore-DndfNqgN.js';

export { store };

export function bridgeOk() {
  return !!store && typeof store.getState === 'function' && typeof store.subscribe === 'function'
    && typeof store.setState === 'function' && !!store.getState()?.S;
}
if (!bridgeOk()) console.warn('[RepApex] Úložiště základní aplikace nemá očekávaný tvar – doplňky nemusí fungovat.');

const listeners = new Set();
let frame = 0;
let observer = null;
const flush = () => {
  frame = 0;
  for (const fn of listeners) { try { fn(); } catch (e) { console.error('[RepApex]', e); } }
};

// Zavolá fn po každé změně stránky (nejvýš jednou za snímek). Vrací funkci pro odhlášení.
export function onDomChange(fn) {
  listeners.add(fn);
  if (!observer) {
    observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(flush); });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  return () => listeners.delete(fn);
}
