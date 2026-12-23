import { store } from './repapex-bridge.js';
import { nextLog, lastActivity, isStale, fixedEnd, pendingObsolete, span } from './repapex-stale-core.js';

/* RepApex 3.13.0 – zapomenutý trénink.
 * Hlídá čas poslední zapsané série. Když je rozdělaný trénink déle než 3 h bez nové série,
 * nabídne ho uložit s koncem v čase poslední série (+2 min) místo „teď“, aby se do statistik
 * nezapsaly desítky hodin. Volba „Pokračovat“ dotaz odloží do další 3h nečinnosti. */

const LOG_KEY = 'rx_stale_log_v1';
const PENDING_KEY = 'rx_stale_pending_v1';
const SNOOZE_KEY = 'rx_stale_snooze_v1';

const readJson = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const writeJson = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const S = () => store.getState().S || {};

/* ---------- záznam poslední aktivity ---------- */
function track() {
  const A = S().active;
  if (!A?.id) return;
  const prev = readJson(LOG_KEY);
  const next = nextLog(prev, A, Date.now());
  if (next !== prev) writeJson(LOG_KEY, next);
}

/* ---------- oprava konce po dokončení ---------- */
function applyPending() {
  const p = readJson(PENDING_KEY);
  if (!p) return;
  const st = S();
  if (st.active?.start === p.start) { /* ještě nedokončeno */
    if (pendingObsolete(p, st.active, readJson(LOG_KEY))) writeJson(PENDING_KEY, null);
    return;
  }
  const w = (st.workouts || []).find((x) => x && x.start === p.start);
  if (!w) { if (Date.now() - p.created > 10 * 60e3) writeJson(PENDING_KEY, null); return; }
  writeJson(PENDING_KEY, null);
  if (!(w.end > p.end)) return;
  try {
    store.getState().update((T) => {
      const x = (T.workouts || []).find((y) => y && y.start === p.start);
      if (x && x.end > p.end) x.end = p.end;
    });
  } catch (e) { console.error('[RepApex] oprava konce tréninku', e); }
  fixSummary(p.end - p.start);
}

/* Souhrn „Trénink dokončen!“ se vykreslí ještě s délkou do teď – přepsat dlaždici Délka. */
function fixSummary(ms) {
  const min = Math.max(1, Math.round(ms / 60e3));
  const txt = min >= 60 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${min}m`;
  let n = 0;
  const run = () => {
    const tile = [...document.querySelectorAll('.tile')].find((t) => t.querySelector('.l')?.textContent.trim() === 'Délka');
    const v = tile?.querySelector('.v');
    if (v) { if (v.textContent !== txt) v.textContent = txt; }
    if (++n < 20) setTimeout(run, 150); /* souhrn se může ještě překreslit */
  };
  run();
}

/* ---------- dotaz ---------- */
const fmt = (t) => {
  const d = new Date(t);
  const time = d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'dnes v ' + time;
  const y = new Date(today); y.setDate(today.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'včera v ' + time;
  return d.toLocaleDateString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric' }) + ' v ' + time;
};

let asking = false;
async function check() {
  if (asking || document.visibilityState === 'hidden' || !window.RepApexDialog) return;
  const A = S().active;
  if (!A?.id) return;
  const now = Date.now();
  const lastAt = lastActivity(A, readJson(LOG_KEY), now);
  if (!isStale(A, lastAt, now)) return;
  const snooze = readJson(SNOOZE_KEY);
  if (snooze && snooze.id === A.id && now - snooze.at < 3 * 3600e3) return;
  const end = fixedEnd(A, lastAt);
  asking = true;
  try {
    const v = await window.RepApexDialog.open({
      title: 'Zapomenutý trénink?',
      text: `Trénink běží ${span(now - A.start)}, poslední série byla ${fmt(lastAt)}. `
        + `Dokončení teď by do statistik času a kalorií zapsalo celých ${span(now - A.start)}.`,
      actions: [
        { label: 'Pokračovat v tréninku', value: 'continue', tone: 'plain' },
        { label: `Uložit s koncem ${fmt(end)}`, value: 'finish', tone: 'primary' },
      ],
    });
    if (v === 'finish') {
      writeJson(PENDING_KEY, { start: A.start, end, created: now });
      await openFinish();
    } else {
      writeJson(SNOOZE_KEY, { id: A.id, at: now });
    }
  } finally { asking = false; }
}

/* Otevře obrazovku tréninku a stiskne „Dokončit“ – dál běží běžné dokončení aplikace. */
async function openFinish() {
  if (!String(location.hash).includes('workout')) location.hash = '#/workout';
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 100));
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Dokončit' && x.getClientRects().length && !x.closest('.sheet, .rx-dlg'));
    if (b) { b.click(); return; }
  }
}

store.subscribe(() => { track(); applyPending(); });
track();
applyPending();
setTimeout(check, 1500);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(check, 800); });

window.RepApexStaleWorkout = { check, applyPending };
