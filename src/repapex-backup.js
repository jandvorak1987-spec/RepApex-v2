import { store, onDomChange } from './repapex-bridge.js';

/* RepApex 3.6.0 – úplná záloha.
 *
 * Záloha aplikace (ruční „Exportovat zálohu“ i automatická po tréninku do
 * Documents/openGym) ukládá hlavní stav S. Nastavení RepApexu v localStorage
 * (profil výživy, paměť bolesti kloubů, původní cviky před výměnou, režimy…)
 * v ní dřív nebylo. Teď se zrcadlí do S.repapexLocal:
 *  - změna v localStorage → zápis do S (jednou za chvíli, jen když se liší),
 *  - po obnově zálohy / přeinstalaci → hodnoty z S se vrátí do localStorage.
 * Fotky nastavení strojů jsou v IndexedDB (repapex-photo-store.js); do souboru zálohy je přidá
 * withPhotos(). Volají ho tři místa základu: export JSON a ZIP (assets/Settings-*.js) a automatická
 * záloha (assets/useStore-*.js). Po obnově je src/repapex-v2.js přesune zpátky do IndexedDB.
 * Velké a technické klíče (záloha preboot, stav aplikace) se nezrcadlí.
 */

const OWN = /^(repapex_|rx_|og_)/;
const STAMP = 'repapex_backup_at'; // kdy jsme naposledy zapsali repapexLocal (jen v tomto zařízení)
const SKIP = new Set(['repapex_preboot_backup_v1', 'repapex_preboot_fixed', STAMP]);
/* Dočasné záznamy o právě rozdělaném tréninku patří jen do tohoto zařízení. */
const LOCAL_ONLY = /^rx_stale_/;
const MAX_LEN = 200000;

const S = () => store.getState().S;

function snapshot() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !OWN.test(k) || SKIP.has(k) || LOCAL_ONLY.test(k)) continue;
    const v = localStorage.getItem(k);
    if (v != null && v.length <= MAX_LEN) out[k] = v;
  }
  return out;
}

const sameMap = (a, b) => {
  const ka = Object.keys(a || {}).filter((k) => k !== '__at'), kb = Object.keys(b || {}).filter((k) => k !== '__at');
  return ka.length === kb.length && ka.every((k) => a[k] === b[k]);
};

let lastWritten = null; // JSON naposledy zapsané mapy (náš vlastní zápis)

/* S → localStorage: po obnově zálohy nebo na novém zařízení. */
function restoreFromState(map, { overwrite }) {
  let n = 0;
  for (const [k, v] of Object.entries(map || {})) {
    if (k === '__at' || !OWN.test(k) || SKIP.has(k) || LOCAL_ONLY.test(k) || typeof v !== 'string') continue;
    const cur = localStorage.getItem(k);
    if (cur === v || (cur != null && !overwrite)) continue;
    try { localStorage.setItem(k, v); n++; } catch {}
  }
  return n;
}

/* localStorage → S */
function pushToState() {
  const snap = snapshot();
  const cur = S()?.repapexLocal;
  if (cur && sameMap(cur, snap)) { lastWritten = JSON.stringify(cur); return; }
  snap.__at = Date.now();
  try { localStorage.setItem(STAMP, String(snap.__at)); } catch {}
  lastWritten = JSON.stringify(snap);
  try { store.getState().update((d) => { d.repapexLocal = snap; }); } catch {}
}

/* Kopie stavu pro soubor zálohy i s fotkami strojů. Živý stav se nemění. */
function withPhotos(state) {
  try {
    const list = globalThis.RepApexPhotoStore?.entries?.() || [];
    if (!state || !list.length) return state;
    const coach = state.repapexCoach || {};
    const machinePhoto = { ...(coach.machinePhoto || {}) };
    for (const { id, photo, at } of list) machinePhoto[id] = { photo, photoUpdatedAt: at };
    return { ...state, repapexCoach: { ...coach, machinePhoto } };
  } catch (e) { console.warn('[RepApex] fotky strojů v záloze', e); return state; }
}

function boot() {
  const st = S();
  if (!st) { setTimeout(boot, 300); return; }
  // Start: stav s jinou značkou času, než jakou jsme zapsali tady, přišel z obnovy zálohy
  // (nebo z jiného zařízení) → jeho nastavení má přednost. Jinak jen doplň chybějící klíče.
  const m = st.repapexLocal;
  if (m) {
    const fromBackup = m.__at && String(m.__at) !== localStorage.getItem(STAMP);
    const n = restoreFromState(m, { overwrite: !!fromBackup });
    if (fromBackup) {
      try { localStorage.setItem(STAMP, String(m.__at)); } catch {}
      lastWritten = JSON.stringify(m);
      if (n && !sessionStorage.getItem('rx_backup_reloaded')) { sessionStorage.setItem('rx_backup_reloaded', '1'); location.reload(); return; }
    }
  }
  sessionStorage.removeItem('rx_backup_reloaded');
  pushToState();

  // Obnova zálohy za běhu: repapexLocal se změní, aniž bychom ho psali my.
  let prevRef = S()?.repapexLocal;
  store.subscribe(() => {
    const m = S()?.repapexLocal;
    if (m === prevRef) return;
    prevRef = m;
    if (!m || JSON.stringify(m) === lastWritten) return;
    const n = restoreFromState(m, { overwrite: true });
    lastWritten = JSON.stringify(m);
    if (m.__at) try { localStorage.setItem(STAMP, String(m.__at)); } catch {}
    if (n) setTimeout(() => location.reload(), 600); // moduly si nastavení načtou znovu
  });

  // Nastavení v localStorage se mění bez události ve stejném okně → kontrola jednou za 5 s.
  setInterval(pushToState, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pushToState(); });
}

/* Obrazovka Data a zálohy: řádek, co záloha obsahuje. */
const LABELS = {
  repapex_nutrition_v1: 'výživa',
  repapex_review_v1: 'bolest kloubů a únava',
  repapex_swap_origins: 'původní cviky',
  repapex_gym_mode: 'režim posilovny',
  repapex_keypad: 'klávesnice',
  repapex_backoff_pct: 'back-off',
  repapex_last_smart_split: 'poslední split',
};
function syncDataScreen() {
  const old = document.querySelector('.rx-backup-note');
  if (!/^#\/settings\/data/.test(location.hash)) { old?.remove(); return; }
  const h = [...document.querySelectorAll('#root .page .sect-t, #root .page h4, #root .page .sec')].find((e) => e.textContent.trim() === 'Zálohovat');
  if (!h) return;
  const st = S() || {};
  const keys = Object.keys(st.repapexLocal || {});
  const parts = ['tréninky', 'sestavy', 'plány'];
  if (st.repapexPlanDays) parts.push('dny plánu');
  if (st.repapexCoach) parts.push('kouč');
  if (globalThis.RepApexPhotoStore?.totals?.().count) parts.push('fotky strojů');
  for (const k of keys) if (LABELS[k] && !parts.includes(LABELS[k])) parts.push(LABELS[k]);
  const txt = 'Záloha obsahuje: ' + parts.join(', ') + ' a nastavení RepApexu.';
  if (old && old.textContent === txt && old.previousElementSibling === h) return;
  const n = old || document.createElement('p');
  n.className = 'rx-backup-note';
  n.textContent = txt;
  if (n.previousElementSibling !== h) h.after(n);
}
onDomChange(syncDataScreen);
window.addEventListener('hashchange', syncDataScreen);

window.RepApexBackup = { snapshot, pushToState, withPhotos };
boot();
