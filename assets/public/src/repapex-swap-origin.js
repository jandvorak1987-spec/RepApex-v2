import { store } from './repapex-bridge.js';
import { r as library, G as displayName } from '../assets/exercises-CVUJgN8u.js';
import { t as ui } from '../assets/useUI-DzNhKiG-.js';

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
// 3.5.8: vložení cviku se bere jako výměna jen krátce po otevřeném výběru „Vyměnit cvik“
// (jinak by se jako výměna tvářil i „Přidat cvik“ ve volném tréninku).
let pickerSeenAt = 0;
const PICKER_WINDOW_MS = 90000;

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
    if (!libCache || !libCache.has(id)) libCache = new Map(library(S).map((x) => [x.id, x]));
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
        && Date.now() - pickerSeenAt < PICKER_WINDOW_MS
        && aIds.slice(i + 1).join('|') === bIds.slice(i).join('|')) {
      // snímek originálu, aby šel vrátit i poté, co ho uživatel z tréninku odebere
      record(ins.id, aIds[i - 1], { fromId: aIds[i - 1], mode: 'inserted', entry: copy(a[i - 1]) });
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

/* ---------- karta a výběr náhrady ---------- */
// 1) Pod názvem cviku malým písmem „(původně: X · vrátit)“.
// 2) Ve „Vyměnit cvik“ nahoře blok „Původní cvik: X“ s tlačítkem zpět.
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
function current() {
  const S = store.getState().S;
  const A = S?.active;
  if (!A) return null;
  const m = load(A.id);
  const entry = A.entries?.[Number(A.cur) || 0];
  return { S, A, m, entry, rec: entry ? m.map[entry.id] : null };
}
function labelFor(A, entry, rec) {
  const origIn = (A.entries || []).some((e) => e?.id === rec.fromId);
  return origIn && doneCount(entry) ? 'přejít na původní' : 'vrátit';
}
function renderCard() {
  const card = document.querySelector('.workout-swipe-card');
  const nameEl = card?.querySelector(':scope > .exhd > .capitalize, :scope > .exhd > div:not(.row)'); // název (bez .capitalize, když je čeština v seznamu de)
  const old = document.querySelector('.rx-swap-origin-sub');
  const c = current();
  if (!c || !nameEl || !c.rec || !String(location.hash).includes('workout')) { old?.remove(); return; }
  const { S, A, entry, rec } = c;
  const fromName = nameOf(S, rec.fromId);
  const label = labelFor(A, entry, rec);
  const sig = [entry.id, rec.fromId, label].join('|');
  if (old && old.dataset.sig === sig && old.parentElement === nameEl) return;
  old?.remove();
  const sub = el('span', undefined, 'rx-swap-origin-sub');
  sub.dataset.sig = sig;
  sub.append(el('span', '(původně: '), el('span', fromName, 'rx-swap-origin-name'), el('span', ' · '));
  const btn = el('button', label, 'rx-swap-origin-link');
  btn.type = 'button';
  btn.setAttribute('aria-label', (label === 'vrátit' ? 'Vrátit původní cvik: ' : 'Přejít na původní cvik: ') + fromName);
  btn.dataset.rxSwapBack = entry.id;
  sub.append(btn, el('span', ')'));
  nameEl.append(sub);
}
function renderPicker() {
  const c = current();
  const sheet = [...document.querySelectorAll('.sheet')].find((sh) => /Nahrazuje se/.test(sh.querySelector('.small.dim')?.textContent || ''));
  if (sheet) pickerSeenAt = Date.now();
  const old = document.querySelector('.rx-swap-origin-pick');
  if (!sheet || !c) { old?.remove(); return; }
  const line = sheet.querySelector('.small.dim');
  const replacing = (line.textContent.replace(/^.*Nahrazuje se\s*/i, '') || '').trim().toLowerCase();
  const { S, A, m } = c;
  // položka, kterou výběr nahrazuje: podle názvu, jinak aktuální karta
  let newId = Object.keys(m.map).find((id) => nameOf(S, id).toLowerCase() === replacing);
  if (!newId && c.rec) newId = c.entry.id;
  const rec = newId && m.map[newId];
  if (!rec) { old?.remove(); return; }
  const entry = (A.entries || []).find((e) => e?.id === newId);
  if (!entry) { old?.remove(); return; }
  const fromName = nameOf(S, rec.fromId);
  const label = labelFor(A, entry, rec) === 'vrátit' ? 'Vrátit původní' : 'Přejít na původní';
  const sig = [newId, rec.fromId, label].join('|');
  if (old && old.dataset.sig === sig && old.isConnected && sheet.contains(old)) return;
  old?.remove();
  const box = el('div', undefined, 'rx-swap-origin-pick');
  box.dataset.sig = sig;
  const txt = el('div', undefined, 'rx-swap-origin-pick-text');
  txt.append(el('span', 'Původní cvik', 'rx-swap-origin-pick-k'), el('strong', fromName));
  const btn = el('button', label, 'rx-swap-origin-pick-btn');
  btn.type = 'button';
  btn.dataset.rxSwapBack = newId;
  btn.dataset.rxSwapClose = '1';
  box.append(txt, btn);
  line.after(box);
}
function render() { renderCard(); renderPicker(); }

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
  if (b.dataset.rxSwapClose) { try { const st = ui.getState(); for (const sh of [...(st.sheets || [])].reverse()) st.closeSheet(sh.id); } catch {} }
  restore(b.dataset.rxSwapBack);
}, true);

let frame = 0;
const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; try { render(); } catch {} }); };
store.subscribe((next, prev) => { try { detect(next.S, prev.S); } catch {} schedule(); });
new MutationObserver(() => {
  if (!pickerSeenAt || Date.now() - pickerSeenAt > 1000) {
    for (const d of document.querySelectorAll('.sheet .small.dim')) if (/Nahrazuje se/.test(d.textContent || '')) { pickerSeenAt = Date.now(); break; }
  }
  schedule();
}).observe(document.body, { childList: true, subtree: true });
window.addEventListener('hashchange', schedule);
window.RepApexSwapOrigin = { restore, list: () => (store.getState().S?.active ? load(store.getState().S.active.id).map : {}) };
schedule();
