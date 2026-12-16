import { r as store } from '../assets/useStore-DndfNqgN.js';
import { r as library, G as displayName } from '../assets/exercises-CVUJgN8u.js';

/* RepApex 3.5.3 – „Původně: …“ po výměně cviku.
 *
 * Výměna cviku v aplikaci si původní cvik nepamatuje. Tady ho zaznamenáme a na kartě
 * náhrady ukážeme „Původně: X“ s tlačítkem zpět.
 *
 * Jak aplikace mění cvik (ověřeno):
 *  - nic zapsáno  → položka se nahradí na místě (stejný počet cviků, jiné id),
 *  - série zapsané → původní cvik zůstane i se sériemi a náhrada se vloží ZA něj.
 *
 * Záznam je jen pro rozdělaný trénink (localStorage, klíč podle active.id), do uložené
 * historie se nic nepřidává. Opakovaná výměna (A → B → C) si drží původní A.
 */

const LS = 'repapex_swap_origins';
let mem = null;
let suppress = false;

function load(activeId) {
  if (mem && mem.activeId === activeId) return mem;
  try {
    const raw = JSON.parse(localStorage.getItem(LS) || 'null');
    mem = raw && raw.activeId === activeId && raw.map ? raw : { activeId, map: {} };
  } catch { mem = { activeId, map: {} }; }
  return mem;
}
function save() { try { localStorage.setItem(LS, JSON.stringify(mem)); } catch {} }
const copy = (x) => JSON.parse(JSON.stringify(x));
const doneCount = (e) => (e?.sets || []).filter((s) => s && (s.done || s.sides?.L?.done || s.sides?.R?.done)).length;

let libCache = null;
function nameOf(S, id) {
  if (S?.exAliases?.[id]) return S.exAliases[id];
  try {
    if (!libCache) libCache = new Map(library(S).map((x) => [x.id, x]));
    const ex = libCache.get(id);
    return ex ? displayName(ex) : id;
  } catch { return id; }
}

/* ---------- detekce výměny ---------- */
function detect(next, prev) {
  if (suppress) return;
  const A = next?.active, B = prev?.active;
  if (!A || !B || A.id !== B.id) {
    if (!A) { mem = null; try { localStorage.removeItem(LS); } catch {} }
    return;
  }
  const a = A.entries || [], b = B.entries || [];
  if (a === b) return;
  const aIds = a.map((e) => e?.id), bIds = b.map((e) => e?.id);
  if (aIds.join('|') === bIds.join('|')) return;
  const m = load(A.id);
  const record = (newId, fromId, rec) => {
    const chained = m.map[fromId];
    if (chained) { delete m.map[fromId]; rec = { ...chained }; }
    if (rec.fromId === newId) { delete m.map[newId]; return; } // vrácení ručně přes výběr
    m.map[newId] = { ...rec, at: Date.now() };
  };
  let changed = false;
  if (a.length === b.length) {
    const diff = aIds.map((id, i) => (id !== bIds[i] ? i : -1)).filter((i) => i >= 0);
    if (diff.length === 1) {
      const i = diff[0], newId = aIds[i], fromId = bIds[i];
      if (newId && fromId && !bIds.includes(newId)) {
        record(newId, fromId, { fromId, mode: 'replace', entry: copy(b[i]) });
        changed = true;
      }
    }
  } else if (a.length === b.length + 1) {
    // náhrada vložená za původní cvik se zapsanými sériemi
    const i = aIds.findIndex((id, k) => id !== bIds[k]);
    const ins = a[i];
    if (i > 0 && ins && !ins.addedInSession && !bIds.includes(ins.id)
        && aIds.slice(i + 1).join('|') === bIds.slice(i).join('|')) {
      record(ins.id, aIds[i - 1], { fromId: aIds[i - 1], mode: 'inserted', entry: null });
      changed = true;
    }
  }
  // záznamy cviků, které z tréninku zmizely, uklidit
  for (const id of Object.keys(m.map)) if (!aIds.includes(id)) { delete m.map[id]; changed = true; }
  if (changed) save();
}

/* ---------- návrat ---------- */
function restore(newId) {
  const S = store.getState().S;
  const A = S?.active;
  if (!A) return;
  const m = load(A.id);
  const rec = m.map[newId];
  if (!rec) return;
  const idx = (A.entries || []).findIndex((e) => e?.id === newId);
  if (idx < 0) return;
  const sub = A.entries[idx];
  const subDone = doneCount(sub);
  const origIdx = (A.entries || []).findIndex((e) => e?.id === rec.fromId);
  suppress = true;
  try { store.getState().update((T) => {
    const E = T.active?.entries;
    if (!E || E[idx]?.id !== newId) return;
    if (origIdx >= 0) {
      // původní cvik je v tréninku (se zapsanými sériemi) — náhradu bez sérií odebrat a přejít na něj
      if (!subDone) { E.splice(idx, 1); T.active.cur = origIdx > idx ? origIdx - 1 : origIdx; }
      else T.active.cur = origIdx;
      return;
    }
    if (rec.entry) {
      if (!subDone) { E[idx] = copy(rec.entry); T.active.cur = idx; }
      else { E.splice(idx + 1, 0, copy(rec.entry)); T.active.cur = idx + 1; }
    }
  }); } finally { suppress = false; }
  store.getState().saveNow?.();
  if (!subDone || origIdx < 0) { delete m.map[newId]; save(); }
  try { window.OpenGymPrograms?.applyRuntime?.(); } catch {}
  try { navigator.vibrate?.(10); } catch {}
}

/* ---------- karta ---------- */
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
function render() {
  const S = store.getState().S;
  const A = S?.active;
  const card = document.querySelector('.workout-swipe-card');
  const old = card?.querySelector(':scope > .rx-swap-origin');
  if (!A || !card || !String(location.hash).includes('workout')) { old?.remove(); return; }
  const entry = A.entries?.[Number(A.cur) || 0];
  const m = load(A.id);
  const rec = entry && m.map[entry.id];
  if (!rec) { old?.remove(); return; }
  const origIn = (A.entries || []).some((e) => e?.id === rec.fromId);
  const subDone = doneCount(entry);
  const label = origIn && subDone ? 'Přejít na původní' : 'Vrátit zpět';
  const fromName = nameOf(S, rec.fromId);
  const sig = [entry.id, rec.fromId, label].join('|');
  if (old && old.dataset.sig === sig) return;
  old?.remove();
  const box = el('div', undefined, 'rx-swap-origin');
  box.dataset.sig = sig;
  const txt = el('span', undefined, 'rx-swap-origin-text');
  txt.append(el('span', 'Původně: ', 'rx-swap-origin-k'), el('strong', fromName));
  const btn = el('button', label, 'rx-swap-origin-btn');
  btn.type = 'button';
  btn.setAttribute('aria-label', label + ': ' + fromName);
  btn.dataset.rxSwapBack = entry.id;
  box.append(txt, btn);
  const hd = card.querySelector(':scope > .exhd');
  if (hd) hd.after(box); else card.prepend(box);
}

// Karta cviku je „swipe“ (posun mezi cviky) a klepnutí si může přivlastnit — tlačítko
// proto obsluhujeme v capture fázi a pamatujeme si ho už při pointerdown.
let downBtn = null, downX = 0, downY = 0;
document.addEventListener('pointerdown', (ev) => {
  downBtn = ev.target.closest?.('[data-rx-swap-back]') || null; downX = ev.clientX; downY = ev.clientY;
}, true);
document.addEventListener('click', (ev) => {
  let b = ev.target.closest?.('[data-rx-swap-back]') || null;
  if (!b && downBtn && downBtn.isConnected && Math.hypot(ev.clientX - downX, ev.clientY - downY) < 14) b = downBtn;
  downBtn = null;
  if (!b) return;
  ev.preventDefault(); ev.stopPropagation();
  restore(b.dataset.rxSwapBack);
}, true);

let frame = 0;
const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; try { render(); } catch {} }); };
store.subscribe((next, prev) => { try { detect(next.S, prev.S); } catch {} schedule(); });
new MutationObserver(schedule).observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
window.addEventListener('hashchange', schedule);
window.RepApexSwapOrigin = { restore, list: () => (store.getState().S?.active ? load(store.getState().S.active.id).map : {}) };
schedule();
