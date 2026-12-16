import { r as store } from '../assets/useStore-DndfNqgN.js';

/* RepApex 3.7.0 – rozcvička z pracovní váhy, kotouče u série, rekord hned u série.
 *
 *  - Rozcvičkové série bez váhy dostanou návrh z pracovní váhy cviku (rampa po
 *    procentech). Lišta palce (Hotovo) ho použije přes RepApexRamp.warmupKg.
 *  - Pod rozcvičkou je návrh váhy, procento z pracovní a u velké činky kotouče na
 *    stranu (pracovní série mají kotouče od aplikace v řádku .plateline).
 *  - Hotová pracovní série, která překoná historii cviku (váha, jinak odhad 1RM –
 *    stejné pravidlo jako souhrn po tréninku), vyvolá jednou oznámení s vibrací
 *    (štítek „★ PR“ v řádku kreslí aplikace).
 * Data se tu nemění; jen se počítá a doplňuje do řádků série od HUD.
 */

const S = () => store.getState().S;
const num = (v) => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const fmt = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
const isWarm = (s) => !!(s && (s.warmup || s.phase === 'warmup' || s.kind === 'warmup'));
const isWork = (s) => s && !isWarm(s) && !s.rpMini;

/* ---------- vybavení ---------- */
const eqCache = new Map();
function equipmentOf(st, id) {
  if (eqCache.has(id)) return eqCache.get(id);
  let eq = null;
  const c = (st?.customEx || []).find((x) => x && x.id === id);
  if (c) eq = c.eq || null;
  else {
    const cat = globalThis.OpenGymCatalog;
    const ex = cat && (cat[id] || Object.values(cat).find((x) => x && x.id === id));
    eq = ex?.eq || null;
  }
  eq = eq ? String(eq).toLowerCase() : null;
  eqCache.set(id, eq);
  return eq;
}
const isBarbell = (eq) => !!eq && /barbell|smith|ez|trap bar|olympic/.test(eq);
function stepOf(eq) {
  if (isBarbell(eq)) return { step: 2.5, min: 20 };
  if (eq && /dumbbell|kettlebell/.test(eq)) return { step: 2, min: 2 };
  return { step: 2.5, min: 5 };
}

/* ---------- pracovní váha ---------- */
function historyOf(st, id, activeId) {
  return (st?.workouts || []).filter((w) => w && w.id !== activeId)
    .slice().sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')) || (b.start || 0) - (a.start || 0))
    .map((w) => (w.entries || []).find((e) => e && e.id === id)).filter(Boolean);
}
function workingKg(st, entry) {
  const cur = Math.max(0, ...(entry.sets || []).filter(isWork).map((s) => num(s.w)));
  if (cur > 0) return cur;
  for (const e of historyOf(st, entry.id, st?.active?.id)) {
    const top = Math.max(0, ...(e.sets || []).filter((s) => isWork(s) && s.done !== false).map((s) => num(s.w)));
    if (top > 0) return top;
  }
  return 0;
}

const RAMPS = { 1: [60], 2: [50, 75], 3: [40, 60, 80], 4: [40, 55, 70, 85] };
function warmupPlan(st, entry) {
  const sets = entry?.sets || [];
  const warmIdx = sets.map((s, i) => (isWarm(s) && !s.rpMini ? i : -1)).filter((i) => i >= 0);
  if (!warmIdx.length) return new Map();
  const work = workingKg(st, entry);
  if (!(work > 0)) return new Map();
  const eq = equipmentOf(st, entry.id);
  const { step, min } = stepOf(eq);
  const n = warmIdx.length;
  const pcts = RAMPS[n] || warmIdx.map((_, k) => Math.round(35 + (50 * k) / (n - 1)));
  const out = new Map();
  warmIdx.forEach((i, k) => {
    const kg = Math.max(min, Math.round((work * pcts[k] / 100) / step) * step);
    if (kg < work) out.set(i, { kg, pct: pcts[k], work });
  });
  return out;
}
function warmupKg(st, entry, idx) {
  try { return warmupPlan(st, entry).get(idx)?.kg || null; } catch { return null; }
}

/* ---------- kalibrace (3.8.0): nový cvik bez historie ----------
 * Po první hotové pracovní sérii se z ní spočítá odhad 1RM (Epley) a pro další
 * prázdnou sérii váha na cílová opakování s rezervou RIR (výchozí 1). */
function hasHistory(st, entry) {
  return historyOf(st, entry.id, st?.active?.id).some((e) => (e.sets || []).some((s) => isWork(s) && s.done !== false && num(s.w) > 0 && num(s.r) > 0));
}
// „0,1“ / „1–2“ jsou rozsahy RIR → první celé číslo
const firstNum = (v) => { const m = String(v ?? '').match(/\d+/); return m ? Number(m[0]) : null; };
function calibPlan(st, entry, idx) {
  const sets = entry?.sets || [];
  const set = sets[idx];
  if (!set || !isWork(set) || set.done) return null;
  if (hasHistory(st, entry)) return null;
  const lo = num(set.pdfRepsMin) || num(set.targetReps) || 0;
  const hi = num(set.pdfRepsMax) || lo;
  const range = lo && hi && lo !== hi ? lo + '–' + hi : String(hi || lo || '');
  let src = null;
  for (let i = idx - 1; i >= 0; i--) {
    const s = sets[i];
    if (isWork(s) && s.done && num(s.w) > 0 && num(s.r) > 0) { src = s; break; }
  }
  if (!src) {
    const before = sets.slice(0, idx).some((s) => isWork(s));
    return before || num(set.w) > 0 ? null : { first: true, range };
  }
  // jen nejbližší nehotová pracovní série za zdrojem
  const srcIdx = sets.indexOf(src);
  for (let i = srcIdx + 1; i < idx; i++) if (isWork(sets[i]) && !sets[i].done) return null;
  const reps = hi || lo || num(src.r);
  const rir = firstNum(set.pdfRir) ?? (set.pdfRpe != null ? Math.max(0, 10 - (firstNum(set.pdfRpe) ?? 9)) : 1);
  const W = num(src.w), R = Math.min(num(src.r), 15);
  const e1 = W * (1 + R / 30);
  const { step, min } = stepOf(equipmentOf(st, entry.id));
  const kg = Math.max(min, Math.round((e1 / (1 + (reps + rir) / 30)) / step) * step);
  const have = num(set.w);
  // předvyplněná váha (back-off z plánu, kopie) blízko návrhu → není co radit
  if (have > 0 && Math.abs(have - kg) < Math.max(step, kg * 0.1)) return null;
  return { kg, e1, src: { w: W, r: num(src.r) }, range, rir, have };
}
function calibKg(st, entry, idx) {
  try { const p = calibPlan(st, entry, idx); return p && !p.have ? p.kg || null : null; } catch { return null; }
}
function applyCalib(ei, si, kg) {
  store.getState().update((d) => {
    const s = d.active?.entries?.[ei]?.sets?.[si];
    if (!s || s.done) return;
    s.w = kg;
    if (s.sides) for (const k of ['L', 'R']) if (s.sides[k] && !s.sides[k].done) s.sides[k].w = kg;
  });
}

/* ---------- kotouče ---------- */
function platesText(kg) {
  const calc = window.RepApexStyles?.plateCalculator;
  if (!calc || !(kg > 0)) return '';
  if (kg <= 20) return kg === 20 ? 'prázdná osa' : '';
  const r = calc(kg, { barKg: 20 });
  if (!r?.perSide?.length) return '';
  const side = r.perSide.map(fmt).join(' + ');
  return side + ' na stranu' + (Math.abs(r.remainderKg || 0) > 0.01 ? ' (≈ ' + fmt(r.achievableKg) + ' kg)' : '');
}

/* ---------- rekordy ---------- */
function historyBest(st, entry) {
  let top = 0, e1 = 0, seen = false;
  for (const e of historyOf(st, entry.id, st?.active?.id)) {
    for (const s of e.sets || []) {
      if (!isWork(s) || s.done === false) continue;
      const W = num(s.w), R = num(s.r);
      if (!(W > 0) || !(R > 0)) continue;
      seen = true;
      top = Math.max(top, W);
      e1 = Math.max(e1, W * (1 + R / 30));
    }
  }
  return { top, e1, seen };
}
function prKind(st, entry, idx, hb) {
  const set = entry.sets?.[idx];
  if (!isWork(set) || !set.done) return '';
  const W = num(set.w), R = num(set.r);
  if (!(W > 0) || !(R > 0) || !hb.seen) return '';
  // Proti historii a proti dřívějším sériím tohoto tréninku.
  let top = hb.top, e1 = hb.e1;
  for (let i = 0; i < idx; i++) {
    const s = entry.sets[i];
    if (!isWork(s) || !s.done) continue;
    top = Math.max(top, num(s.w));
    if (num(s.r) > 0) e1 = Math.max(e1, num(s.w) * (1 + num(s.r) / 30));
  }
  if (W > top) return 'váha';
  if (W * (1 + R / 30) > e1 + 0.01) return 'odhad 1RM';
  return '';
}

/* ---------- oznámení ---------- */
let toastEl = null, toastTimer = 0;
function toast(txt) {
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'rx-pr-toast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); }
  toastEl.textContent = txt;
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl?.classList.remove('is-on'), 3200);
  try { navigator.vibrate?.([30, 60, 30]); } catch {}
}
const SEEN_KEY = 'rx_pr_seen'; // sessionStorage: už oznámené rekordy (bez oznámení po reloadu)
let seen = null, firstScan = true;
function seenSet(activeId) {
  if (!seen || seen.id !== activeId) {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(SEEN_KEY) || 'null'); } catch {}
    seen = saved && saved.id === activeId ? { id: activeId, keys: new Set(saved.keys) } : { id: activeId, keys: new Set() };
  }
  return seen;
}
function remember(sn) { try { sessionStorage.setItem(SEEN_KEY, JSON.stringify({ id: sn.id, keys: [...sn.keys] })); } catch {} }

/* ---------- vykreslení do řádků HUD ---------- */
function exName(st, id) {
  const c = (st?.customEx || []).find((x) => x && x.id === id);
  const cat = globalThis.OpenGymCatalog;
  const ex = c || (cat && (cat[id] || Object.values(cat).find((x) => x && x.id === id)));
  return String(st?.exAliases?.[id] || ex?.n || ex?.name || '').replace(/^SS\d+-[A-Z]:\s*/, '');
}

function sync() {
  const st = S();
  const A = st?.active;
  const strips = document.querySelectorAll('.rx-set-ctx[data-entry-idx][data-set-index]');
  if (!A || !strips.length) { document.querySelectorAll('.rx-warm-hint').forEach((h) => h.remove()); return; }
  const sn = seenSet(A.id);
  const per = new Map();
  const keepHints = new Set();
  for (const strip of strips) {
    const ei = Number(strip.dataset.entryIdx), si = Number(strip.dataset.setIndex);
    const entry = A.entries?.[ei];
    const set = entry?.sets?.[si];
    if (!set) continue;
    if (!per.has(ei)) per.set(ei, { plan: warmupPlan(st, entry), hb: historyBest(st, entry), eq: equipmentOf(st, entry.id) });
    const { plan, hb, eq } = per.get(ei);
    // Rozcvička: vlastní řádek za (skrytým) proužkem kouče.
    let hint = strip.nextElementSibling?.classList.contains('rx-warm-hint') ? strip.nextElementSibling : null;
    const wp = plan.get(si);
    if (isWarm(set) && wp) {
      const own = num(set.w) > 0;
      const kg = own ? num(set.w) : wp.kg;
      const bits = [(own ? '' : 'Návrh ' + fmt(wp.kg) + ' kg · ') + wp.pct + ' % z pracovních ' + fmt(wp.work) + ' kg'];
      if (isBarbell(eq)) { const p = platesText(kg); if (p) bits.push(p); }
      const txt = bits.join(' · ');
      if (!hint) { hint = document.createElement('div'); hint.className = 'rx-warm-hint'; strip.after(hint); }
      if (hint.textContent !== txt) hint.textContent = txt;
      keepHints.add(hint);
    }
    // Kalibrace nového cviku.
    const cp = !isWarm(set) && !set.rpMini ? calibPlan(st, entry, si) : null;
    if (cp) {
      let ch = strip.nextElementSibling?.classList.contains('rx-calib-hint') ? strip.nextElementSibling : null;
      const txt = cp.first
        ? 'Nový cvik · začni s jistotou lehčí váhou' + (cp.range ? ' na ' + cp.range : '') + ', podle 1. série navrhnu další'
        : 'Kalibrace · z ' + fmt(cp.src.w) + ' kg × ' + cp.src.r + ' (1RM ≈ ' + fmt(Math.round(cp.e1)) + ' kg) → ' + fmt(cp.kg) + ' kg' + (cp.range ? ' na ' + cp.range : '') + (cp.rir ? ' s rezervou ' + cp.rir : '') + (cp.have ? ' (máš ' + fmt(cp.have) + ' kg)' : '');
      if (!ch) { ch = document.createElement('div'); ch.className = 'rx-warm-hint rx-calib-hint'; strip.after(ch); }
      if (ch.dataset.txt !== txt + '|' + ei + ':' + si) {
        ch.dataset.txt = txt + '|' + ei + ':' + si;
        ch.textContent = txt;
        if (cp.have) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'rx-calib-use'; b.textContent = 'Použít ' + fmt(cp.kg) + ' kg';
          b.addEventListener('click', (ev) => { ev.stopPropagation(); applyCalib(ei, si, cp.kg); });
          ch.append(' ', b);
        }
      }
      keepHints.add(ch);
    }
    // Pracovní série: rekord.
    const pr = prKind(st, entry, si, hb);
    // Štítek „★ PR“ u řádku kreslí aplikace sama; tady jen oznámení ve chvíli rekordu.
    if (!pr) continue;
    const key = ei + ':' + si + ':' + num(set.w) + 'x' + num(set.r);
    if (!sn.keys.has(key)) {
      sn.keys.add(key); remember(sn);
      const nm = exName(st, entry.id);
      if (!firstScan) toast('🏆 Nový rekord' + (pr === 'odhad 1RM' ? ' (odhad 1RM)' : '') + ' · ' + (nm ? nm + ' ' : '') + fmt(num(set.w)) + ' kg × ' + num(set.r));
    }
  }
  for (const h of document.querySelectorAll('.rx-warm-hint')) if (!keepHints.has(h)) h.remove();
  firstScan = false;
}

/* ---------- drop sety (3.8.0): váha = předchozí řádek × (1 − %) ---------- */
let dropBusy = false;
function syncDropWeights() {
  const st = S(), A = st?.active;
  if (!A || dropBusy || !Array.isArray(A.entries)) return;
  const step = st.unit === 'lb' ? 5 : 2.5;
  const writes = [];
  A.entries.forEach((e, ei) => {
    const sets = e?.sets || [];
    const calc = new Map();
    sets.forEach((s, si) => {
      if (!s?.dropMini) return;
      const prev = sets[si - 1];
      const prevW = calc.has(si - 1) ? calc.get(si - 1) : num(prev?.w);
      const want = prevW > 0 ? Math.max(step, Math.round(prevW * (1 - (num(s.dropPct) || 20) / 100) / step) * step) : 0;
      // ručně přepsaná nebo hotová série zůstává
      const manual = s._dropSyncedW != null && num(s.w) > 0 && num(s.w) !== s._dropSyncedW;
      calc.set(si, manual || s.done ? num(s.w) : want);
      if (!manual && !s.done && want > 0 && num(s.w) !== want) writes.push({ ei, si, w: want });
    });
  });
  if (!writes.length) return;
  dropBusy = true;
  try {
    store.getState().update((d) => {
      for (const wr of writes) {
        const s = d.active?.entries?.[wr.ei]?.sets?.[wr.si];
        if (!s || s.done) continue;
        s.w = wr.w; s._dropSyncedW = wr.w;
        if (s.sides) for (const k of ['L', 'R']) if (s.sides[k] && !s.sides[k].done) s.sides[k].w = wr.w;
      }
    });
  } finally { dropBusy = false; }
}

let fr = 0;
const schedule = () => { if (!fr) fr = requestAnimationFrame(() => { fr = 0; try { syncDropWeights(); } catch {} try { sync(); } catch {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
store.subscribe(schedule);
schedule();

window.RepApexRamp = { warmupKg, warmupPlan, platesText, equipmentOf, workingKg, calibKg, calibPlan };
