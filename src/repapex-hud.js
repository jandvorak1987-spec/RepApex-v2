// RepApex v2 – Coach HUD, Najdi split, rychlý start programů a oprava poškozených dat.
//
// Proč přepis (v1.4.x -> v2.0):
//  * Starý skript ukládal sestavy ve formátu { entries: [{ name, sets: [...] }] }, ale RepAPEX
//    očekává { ex: [{ id, sets, reps, weight }] }. Záložka Sestavy pak spadla na
//    „Něco se nepovedlo“. Tady se sestavy tvoří v nativním formátu a staré poškozené
//    záznamy se při startu automaticky opraví.
//  * HUD hledal nadpisy h1–h4 v kartě cviku, které nativní obrazovka nemá, takže se
//    nikdy nezobrazil. Teď čte data přímo ze store (S.active, S.workouts) a zapisuje
//    váhy přes store.update místo simulace psaní do inputů.
//  * Žádné setInterval smyčky přes celé DOM – jen store.subscribe a jeden MutationObserver
//    throttlovaný přes requestAnimationFrame, který pracuje jen na obrazovce tréninku.
import { r as store } from '../assets/useStore-DndfNqgN.js';
import { r as exerciseLibrary, G as displayName } from '../assets/exercises-CVUJgN8u.js';
import { c as startRoutine } from '../assets/sheets-DObTDx8L.js';
import { generateSplit, SLOTS, MUSCLES } from './repapex-split-engine.js';

const BACKOFF_DEFAULT = 0.87;
// Sdílené nastavení „Back-off váha“ z okna PDF plánů (80/85/87/90 % nebo vlastní).
function backoffRatio() {
  const v = parseFloat(localStorage.getItem('repapex_backoff_pct'));
  return Number.isFinite(v) && v >= 0.5 && v <= 0.98 ? v : BACKOFF_DEFAULT;
}
const LS_PROG_LAST = 'repapex_v2_program_last_day';
const LS_PROG_OPEN = 'repapex_v2_program_open';

// ---------------------------------------------------------------------------
// Pomocné funkce
// ---------------------------------------------------------------------------
const S = () => store.getState().S || {};
const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const vibrate = (p) => {
  try {
    navigator.vibrate?.(p);
  } catch {}
};
const route = () => (location.hash.replace(/^#!?/, '') || '/').split('?')[0];
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const unit = () => (S().unit === 'lb' ? 'lb' : 'kg');
// Krok progrese (přidání váhy na top setu).
const weightStep = () => (unit() === 'lb' ? 5 : 2.5);
// Zaokrouhlení back-off váhy stejně jako opengym-programs.js (syncBackoffWeights), aby se hodnoty nepřebíjely.
const backoffStep = () => (unit() === 'lb' ? 5 : 2.5);
const roundToStep = (v, step = weightStep()) => Math.round(v / step) * step;
const fmt = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100).replace('.', ','));
const calcE1RM = (w, r) => (w > 0 && r > 0 ? Math.round(w * (1 + r / 30) * 10) / 10 : 0);

function toast(msg, ok = true) {
  let el = document.getElementById('repapex-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'repapex-toast';
    el.className = 'repapex-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.toggle('is-error', !ok);
  el.classList.add('is-visible');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('is-visible'), 2600);
}

function appReady() {
  const s = store.getState();
  return !!(s.ready && (s.user || s.isGuest?.()) && !s.needsMobileOnboarding && !s.permSteps && !s.tourSandbox);
}

// ---------------------------------------------------------------------------
// Knihovna cviků: hledání podle názvu, vytvoření vlastního cviku, česká aliasy
// ---------------------------------------------------------------------------
function libraryList(state) {
  try {
    const lib = exerciseLibrary(state);
    return Array.isArray(lib) ? lib : Object.values(lib || {});
  } catch {
    return [];
  }
}

function knownExerciseIds(state) {
  const ids = new Set(libraryList(state).map((e) => e.id));
  for (const e of state.customEx || []) ids.add(e.id);
  return ids;
}

// Najde id cviku podle anglického názvu z katalogu, českého zobrazovaného názvu nebo
// vlastního cviku. Když nic nesedí, vytvoří vlastní cvik (stejně jako hybrid-custom.js).
function ensureExercise(draft, { name, en }) {
  const all = libraryList(draft);
  if (en) {
    const hit = all.find((e) => e.n === en);
    if (hit) return hit.id;
  }
  const key = norm(name);
  if (key) {
    const own = (draft.customEx || []).find((e) => norm(e.n) === key);
    if (own) return own.id;
    const hit = all.find((e) => norm(e.n) === key || norm(displayName(e)) === key);
    if (hit) return hit.id;
  }
  draft.customEx ??= [];
  const id = 'rx-' + uid();
  draft.customEx.push({ id, n: String(name || 'Cvik').trim(), bp: '', eq: '', tg: '', custom: true });
  return id;
}

// Český název uložíme jako další jméno cviku (vyhledávání v knihovně pak najde i češtinu).
function addCzechAlias(draft, id, czName) {
  if (!czName || String(id).startsWith('rx-')) return;
  draft.exAliases ??= {};
  const list = Array.isArray(draft.exAliases[id]) ? draft.exAliases[id] : [];
  if (!list.some((n) => norm(n) === norm(czName))) draft.exAliases[id] = [...list, czName];
}

// Vytvoří sestavu v nativním formátu RepAPEX a vrátí její id.
function createNativeRoutine(draft, { name, emoji = 'barbell', entries, tag }) {
  draft.routines ??= [];
  const routine = {
    id: uid(),
    name: String(name).trim(),
    emoji,
    ex: entries.map((e) => {
      const id = ensureExercise(draft, e);
      addCzechAlias(draft, id, e.name);
      return { id, sets: Math.max(1, Number(e.sets) || 2), reps: Math.max(1, Number(e.reps) || 8), weight: 0, ...(e.native || {}) };
    }),
    _ts: Date.now()
  };
  if (tag) routine.repapex = tag;
  if (tag?.split) routine.prog = 'double';
  draft.routines.push(routine);
  return routine.id;
}

// ---------------------------------------------------------------------------
// Oprava dat poškozených verzemi 1.4.38–1.4.43
// ---------------------------------------------------------------------------
function legacyEntryToEx(draft, entry) {
  const sets = Array.isArray(entry?.sets) ? entry.sets : [];
  const reps = Number(sets.find((s) => Number(s?.r) > 0)?.r) || 8;
  return { id: ensureExercise(draft, { name: entry?.name || 'Cvik' }), sets: Math.max(1, sets.length || 2), reps, weight: 0 };
}

const LEGACY_ID = /^(pdf|smart)-ex-/;
// Staré záznamy mají vždy textový název a žádný nativní cíl. Samotné id „pdf-ex-…“ nestačí –
// takové id legitimně vytváří i nativní import PDF/JSON plánů (opengym-programs-core.js).
const isLegacyEntry = (e) => !!e && typeof e === 'object' && typeof e.name === 'string' && !e.target;

// v2.5: sestavy z plánů dřív měly u všech týdnů příznak „deload“ (excludeFromProgression), takže se
// výkon z plánu nepočítal do progrese. Ponecháme ho jen deload/regeneračním týdnům; u ostatních
// ho smažeme i z odcvičených tréninků, aby navazovaly vlastní sestavy se stejnými cviky.
function migratePlanProgression() {
  const core = globalThis.OpenGymProgramsCore;
  const state = S();
  if (!core?.isDeloadWeek || !Array.isArray(state.routines)) return 0;
  const label = (r) => String(r.name || '').split(' · ').find((x) => /^Týden/i.test(x)) || '';
  const ids = new Set(state.routines
    .filter((r) => r?.pdf?.planId && r.excludeFromProgression === true && r.pdf.nativeRoutineSignature === 'off|true' && !core.isDeloadWeek(label(r), r.pdf.weekNotes))
    .map((r) => r.id));
  if (!ids.size) return 0;
  store.getState().update((draft) => {
    for (const r of draft.routines || []) {
      if (!ids.has(r.id)) continue;
      delete r.excludeFromProgression;
      r.pdf.nativeRoutineSignature = 'off|undefined';
    }
    for (const w of draft.workouts || []) {
      const rids = [...(w.routineIds || []), w.routineId, ...(w.entries || []).map((e) => e?.rid)].filter(Boolean);
      if (!rids.some((x) => ids.has(x))) continue;
      delete w.excludeFromProgression;
      for (const e of w.entries || []) if (e && (!e.rid || ids.has(e.rid))) delete e.noProg;
    }
    if (draft.active) {
      for (const e of draft.active.entries || []) if (e?.rid && ids.has(e.rid)) delete e.noProg;
    }
  });
  store.getState().saveNow?.();
  return ids.size;
}

function repairLegacyData() {
  const state = S();
  // Bez načtené knihovny cviků nic neopravujeme – jinak bychom mohli přemapovat platná id.
  if (libraryList(state).length < 100) return -1;
  const badRoutines = (state.routines || []).filter((r) => r && !Array.isArray(r.ex));
  const badActive = !!state.active && Array.isArray(state.active.entries) && state.active.entries.some(isLegacyEntry);
  const badWorkouts = (state.workouts || []).some((w) => (w?.entries || []).some((e) => e && LEGACY_ID.test(String(e.id || '')) && e.name));
  if (!badRoutines.length && !badActive && !badWorkouts) return 0;

  let fixed = 0;
  store.getState().update((draft) => {
    draft.routines = (draft.routines || []).filter(Boolean).map((r) => {
      if (Array.isArray(r.ex)) return r;
      fixed++;
      const { entries, ...rest } = r;
      return { ...rest, emoji: rest.emoji || 'barbell', ex: (entries || []).map((e) => legacyEntryToEx(draft, e)) };
    });
    if (draft.active && Array.isArray(draft.active.entries)) {
      draft.active.entries = draft.active.entries.filter(Boolean).map((e) => {
        if (!isLegacyEntry(e)) return e;
        fixed++;
        const ex = legacyEntryToEx(draft, e);
        const sets = (Array.isArray(e.sets) && e.sets.length ? e.sets : [{ w: 0, r: ex.reps, done: false }]).map((s) => ({
          w: Number(s?.w) || 0,
          r: Number(s?.r) || ex.reps,
          done: !!s?.done
        }));
        return { id: ex.id, target: ex, sets, planned: { sets: ex.sets, reps: ex.reps, weight: 0 }, rid: e.rid || draft.active.routineIds?.[0] || null };
      });
      if (!draft.active.d || !/^\d{4}-\d{2}-\d{2}$/.test(draft.active.d)) draft.active.d = localIsoDate();
      draft.active.cur = Math.min(Number(draft.active.cur) || 0, Math.max(0, draft.active.entries.length - 1));
    }
    for (const w of draft.workouts || []) {
      for (const e of w?.entries || []) {
        if (e && e.name && LEGACY_ID.test(String(e.id || ''))) {
          e.id = ensureExercise(draft, { name: e.name });
          fixed++;
        }
      }
    }
  });
  store.getState().saveNow?.();
  return fixed;
}

function localIsoDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Technika a pohybové vzorce (pro HUD)
// ---------------------------------------------------------------------------
const COACHING = [
  [/incline.*(press|bench)|šikm.*(tlak|lavic)/, 'Horní hrudník · tlak 30°', 'Lopatky stažené do opěrky, lokty asi 45° od těla, plná kontrola dole.'],
  [/(chest|bench).*press|tlak.*hrud|bench/, 'Střední hrudník · horizontální tlak', 'Předloktí kolmo k dráze, bez odrazu dole, 0–1 RIR.'],
  [/fly|pec.?deck|cross.?over|rozpaž/, 'Hrudník · addukce ve streči', 'Lokty lehce pokrčené a zamčené, 1 s pauza ve streči.'],
  [/pulldown|stahov|chin|pull.?up|shyb/, 'Šířka zad · vertikální tah', 'Táhni lokty k bokům, hrudník ke kladce, ramena dolů od uší.'],
  [/row|přítah|t.?bar/, 'Hloubka zad · horizontální tah', 'Zpevněný trup, lokty podél těla, nahoře stáhni lopatky.'],
  [/(shoulder|overhead|military).*press|tlak.*ramen/, 'Přední a střední delty · vertikální tlak', 'Zpevni břicho, neprohýbej bedra, lokty mírně před tělem.'],
  [/lateral.*raise|upažov/, 'Střední delty · abdukce', 'Veď pohyb lokty do výšky ramen, bez švihu, pomalý návrat.'],
  [/rear.*delt|reverse.*fly|face.?pull|zadní.*ram/, 'Zadní delty · horizontální abdukce', 'Široký oblouk, lokty vysoko, nezapojuj trapézy.'],
  [/calf|lýtk|výpon/, 'Lýtka · plantární flexe', 'Plný rozsah: 1 s streč dole, silná kontrakce nahoře.'],
  [/hip.?thrust|glute|hýžď|zadek/, 'Hýždě · extenze kyčle', 'Brada k hrudi, pánev podsazená, nahoře 1 s výdrž.'],
  [/hack|pendulum|leg.?press|squat|dřep|legpress/, 'Kvadricepsy a hýždě · tlak nohama', 'Kolena smí jít přes špičky, paty pevně na desce.'],
  [/leg.*ext|předkop/, 'Kvadricepsy · extenze kolene', 'Nahoře 1 s výdrž, kontrolovaný návrat.'],
  [/leg.*curl|zakop|rdl|romanian|rumun|stiff/, 'Hamstringy · flexe kolene / kyčelní ohyb', 'Neprohýbej bedra, negativní fáze 2–3 s.'],
  [/tricep|pushdown|dip|kliky|extension/, 'Triceps · extenze lokte', 'Lokty ukotvené u těla, dole plně propni.'],
  [/curl|biceps|preacher|scott|hammer|kladiv/, 'Biceps · flexe lokte', 'Bez zaklánění, plné protažení dole, stisk nahoře.']
];

function coachingFor(name) {
  const n = String(name || '').toLowerCase();
  for (const [re, pattern, cue] of COACHING) if (re.test(n)) return { pattern, cue };
  return { pattern: 'Kontrolované tempo', cue: 'Plný rozsah bez švihu, 2–3 s excentrická fáze, 0–2 RIR.' };
}

// ---------------------------------------------------------------------------
// Coach HUD v tréninku – čte S.active a historii S.workouts
// ---------------------------------------------------------------------------
function historyFor(state, exId) {
  const sessions = [];
  for (const w of state.workouts || []) {
    const sets = [];
    for (const e of w?.entries || []) {
      if (e?.id !== exId) continue;
      for (const s of e.sets || []) {
        const wgt = Number(s?.w) || 0;
        // Rest-pause: r = hlavní část + bursty; pro progresi se počítá jen hlavní část.
        const bursts = s?.type === 'restpause' && Array.isArray(s.clusters) ? s.clusters.reduce((t, c) => t + (Number(c?.r) || 0), 0) : 0;
        const reps = Math.max(0, (Number(s?.r) || 0) - bursts);
        if (s?.done !== false && s?.phase !== 'warmup' && wgt > 0 && reps > 0 && !s?.warmup) sets.push({ w: wgt, r: reps });
      }
    }
    if (sets.length) sessions.push({ d: w.d || '', start: w.start || 0, sets });
  }
  sessions.sort((a, b) => (b.start || 0) - (a.start || 0) || String(b.d).localeCompare(String(a.d)));
  return sessions;
}

// Rozsah opakování: z plánu (PDF/JSON řádky nesou pdfRepsMin/Max), jinak cíl ±2.
function repRange(entry) {
  const work = (entry.sets || []).filter((s) => !s.warmup && s.phase !== 'warmup');
  const top = work.find((s) => s.type !== 'restpause') || work[0] || {};
  const target = Number(entry.target?.reps || entry.planned?.reps) || Number(top.r) || 8;
  const min = Number(top.pdfRepsMin) || Number(entry.target?.repsMin) || Math.max(1, target - 2);
  const max = Number(top.pdfRepsMax) || target;
  const bo = work[1] ? Number(work[1].pdfRepsMax) || Number(work[1].r) || max + 2 : 0;
  return { min: Math.min(min, max), max, workSets: work.length, boReps: bo };
}

function recommendation(state, entry) {
  const hist = historyFor(state, entry.id);
  const range = repRange(entry);
  const label = range.min < range.max ? `${range.min}–${range.max}` : String(range.max);
  const step = weightStep();
  let best = 0;
  for (const s of hist) for (const x of s.sets) best = Math.max(best, calcE1RM(x.w, x.r));
  const last = hist[0];
  const base = { best, topReps: label, boReps: range.boReps, hasBackoff: range.workSets > 1, range };
  if (!last) {
    // Bez historie nic nenavrhujeme (první série může být zahřívací – nebyl by to návrh, jen opis).
    return { ...base, hasHistory: false, top: 0, backoff: 0, reason: 'Bez historie – první trénink nastaví výchozí váhu.' };
  }
  const lastTop = last.sets.reduce((a, b) => (calcE1RM(b.w, b.r) > calcE1RM(a.w, a.r) ? b : a), last.sets[0]);
  let top = lastTop.w;
  let reason = `Minule ${fmt(lastTop.w)} ${unit()} × ${lastTop.r}, rozsah ${label}.`;
  if (lastTop.r >= range.max) {
    top = lastTop.w + step;
    reason += ' Horní hranice splněna → přidej váhu a začni u spodní hranice.';
  } else if (lastTop.r < range.min) {
    top = Math.max(step, roundToStep(lastTop.w * 0.95));
    reason += ' Pod spodní hranicí → uber 5 % a vrať se do rozsahu.';
  } else {
    reason += ' Stejná váha, zkus o 1–2 opakování víc.';
  }
  return { ...base, hasHistory: true, top, backoff: base.hasBackoff ? roundToStep(top * backoffRatio(), backoffStep()) : 0, reason, lastDate: last.d };
}

function applyRecommendation(entryIdx, rec) {
  store.getState().update((draft) => {
    const e = draft.active?.entries?.[entryIdx];
    if (!e || !Array.isArray(e.sets)) return;
    const work = e.sets.map((s, i) => ({ s, i })).filter(({ s }) => !s.warmup && !s.done);
    work.forEach(({ s }, k) => {
      if (k === 0) {
        if (rec.top > 0) s.w = rec.top;
      } else if (rec.backoff > 0) {
        s.w = rec.backoff;
        if (rec.boReps > 0) s.r = rec.boReps;
      }
    });
  });
}

const hudOpen = new Set();

// Coach HUD sedí v kartě cviku mezi „Plán: …“ a řádkem s žárovkou (.progline).
// Vkládáme jediný vlastní uzel vedle nativních; React ho nespravuje a při překreslení karty
// ho znovu doplníme. Data bereme ze store, z DOM jen místo ukotvení a název cviku na kartě.
function exerciseOf(state, id) {
  return libraryList(state).find((e) => e.id === id) || (state.customEx || []).find((e) => e.id === id) || null;
}
function exerciseLabel(exObj) {
  if (!exObj) return '';
  const dn = displayName(exObj) || '';
  return dn && dn !== dn.toLowerCase() ? dn : exObj.n || dn;
}

function entryForCard(state, card, active) {
  const title = norm(card.querySelector('.exhd')?.textContent || '');
  if (title) {
    const idx = active.entries.findIndex((e) => {
      const ex = exerciseOf(state, e.id);
      return ex && [ex.n, displayName(ex)].some((n) => n && norm(n) === title);
    });
    if (idx >= 0) return idx;
  }
  return Math.min(Number(active.cur) || 0, active.entries.length - 1);
}

function renderHud() {
  const state = S();
  const active = state.active;
  const show = route() === '/workout' && active && !active.editingWorkoutId && Array.isArray(active.entries) && active.entries.length;
  const card = show ? document.querySelector('#root .workout-swipe-card') : null;
  const anchor = card && (card.querySelector(':scope > .progline') || card.querySelector(':scope > .planline')?.nextElementSibling);
  document.querySelectorAll('.repapex-hud').forEach((n) => {
    if (!anchor || n.parentElement !== card) n.remove();
  });
  if (!anchor) return;

  const idx = entryForCard(state, card, active);
  const entry = active.entries[idx];
  const exObj = exerciseOf(state, entry.id);
  const rec = recommendation(state, entry);
  const open = hudOpen.has(entry.id);
  const u = unit();
  const sig = [entry.id, idx, rec.top, rec.backoff, rec.best, open, u].join('|');

  let hud = card.querySelector(':scope > .repapex-hud');
  if (hud && hud.nextElementSibling !== anchor) anchor.insertAdjacentElement('beforebegin', hud);
  if (hud && hud.dataset.sig === sig) return;
  if (!hud) {
    hud = document.createElement('div');
    hud.className = 'repapex-hud';
    anchor.insertAdjacentElement('beforebegin', hud);
  }
  hud.dataset.sig = sig;
  const coach = coachingFor(`${exObj?.n || ''} ${exerciseLabel(exObj)}`);
  if (!(rec.top > 0)) {
    hud.innerHTML = `<div class="repapex-hud-row"><span class="repapex-hud-empty">Zatím bez historie. Zapiš dnešní top set – příště tu uvidíš návrh váhy i back-off.</span></div>`;
    return;
  }
  const kg = (v) => (v > 0 ? `${esc(fmt(v))} <small>${u}</small>` : '—');
  hud.innerHTML = `
    <div class="repapex-hud-row">
      <button type="button" class="repapex-hud-toggle" aria-expanded="${open}">
        <span class="repapex-hud-label">${rec.hasBackoff ? 'Dnes top set' : 'Dnes pracovní série'}</span>
        ${rec.hasBackoff ? `<span class="repapex-hud-label">Back-off ${Math.round(backoffRatio() * 100)} %</span>` : '<span></span>'}
        <span class="repapex-hud-val">${kg(rec.top)} × ${esc(rec.topReps)}</span>
        ${rec.hasBackoff ? `<span class="repapex-hud-val">${kg(rec.backoff)} × ${esc(rec.boReps)}</span>` : '<span></span>'}
        <span class="repapex-hud-more">${open ? 'Skrýt zdůvodnění' : 'Proč tahle váha?'}</span>
      </button>
      ${rec.top > 0 ? '<button type="button" class="repapex-hud-apply">Použít</button>' : ''}
    </div>
    <div class="repapex-hud-drawer"${open ? '' : ' hidden'}>
      <div>${esc(rec.reason)}${rec.best > 0 ? ` Nejlepší odhad 1RM: <b>${esc(fmt(rec.best))} ${u}</b>.` : ''}</div>
      <div><b>${esc(coach.pattern)}</b> – <span class="repapex-hud-cue">${esc(coach.cue)}</span></div>
    </div>`;
  hud.querySelector('.repapex-hud-toggle').addEventListener('click', () => {
    vibrate(10);
    if (hudOpen.has(entry.id)) hudOpen.delete(entry.id);
    else hudOpen.add(entry.id);
    hud.dataset.sig = '';
    renderHud();
  });
  hud.querySelector('.repapex-hud-apply')?.addEventListener('click', (ev) => {
    vibrate(15);
    applyRecommendation(idx, rec);
    const b = ev.currentTarget;
    b.textContent = 'Zapsáno';
    b.classList.add('is-done');
  });
}

// ---------------------------------------------------------------------------
// Najdi split – kvíz, výběr cviků, uložení v nativním formátu + týdenní rozvrh
// ---------------------------------------------------------------------------
const QUIZ = [
  { key: 'freq', title: 'Kolikrát týdně zvládneš reálně trénovat?', sub: 'Podle toho zvolíme rozdělení tak, aby každá partie dostala aspoň 2 tréninky týdně.', options: [[2, '2× týdně'], [3, '3× týdně'], [4, '4× týdně'], [5, '5× týdně']] },
  { key: 'time', title: 'Kolik času máš na jeden trénink?', sub: 'Počet sérií v tréninku přizpůsobíme času včetně pauz.', options: [[45, 'Zhruba 45 minut'], [60, 'Zhruba hodinu'], [75, 'Hodinu a čtvrt a víc']] },
  { key: 'upperPrio', title: 'Hlavní priorita na horní části těla?', sub: 'Prioritní partie dostane víc týdenních sérií a její cvik půjde na začátek tréninku.', options: [['chest', 'Hrudník'], ['backWidth', 'Záda – šířka'], ['backThick', 'Záda – tloušťka'], ['shoulders', 'Ramena (boční a zadní delty)'], ['arms', 'Ruce (biceps + triceps)'], ['balancedUpper', 'Vyvážená horní část']] },
  { key: 'legFocus', title: 'Jak moc chceš zlepšit nohy?', sub: 'Určuje objem na nohy i rozdělení dnů.', options: [['maintain', 'Stačí je udržet (méně objemu, víc času na vršek)'], ['moderate', 'Zlepšit vyváženě'], ['high', 'Výrazně – nohy jsou priorita']] },
  { key: 'lowerPrio', title: 'Kterou partii nohou chceš zlepšit nejvíc?', sub: 'Dostane víc sérií. Když nohy jen udržuješ, tahle volba se nepoužije.', options: [['quads', 'Přední stehna'], ['hams', 'Zadní stehna'], ['glutes', 'Hýždě'], ['calves', 'Lýtka'], ['balancedLegs', 'Vyvážené nohy']] },
  { key: 'level', title: 'Jak jsi pokročilý?', sub: 'Mění objem, rozsah opakování, blízkost k selhání i techniky.', options: [['beginner', 'Začínám – učím se techniku (do 1 roku)'], ['intermediate', 'Techniku zvládám, buduji sílu (1–3 roky)'], ['advanced', 'Pokročilý – top set + back-off, rest-pause (3+ roky)']] }
];

const MODE_LABEL = { straight: '', backoff: ' · top set + back-off', restpause: ' · rest-pause' };
const itemLabel = (it) =>
  it.mode === 'restpause'
    ? `1× ${it.repsMin}–${it.reps} + rest-pause (+${it.rpTotal} opak. po 15 s)`
    : `${it.sets}× ${it.repsMin}–${it.reps}${MODE_LABEL[it.mode] || ''} · RIR ${it.rir}`;

const WEEKDAY = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];

function saveSplit(plan, chosen, schedule) {
  const ids = [];
  store.getState().update((draft) => {
    for (const [di, day] of plan.days.entries()) {
      const entries = day.items.map((it, si) => {
        const def = SLOTS[it.slot];
        const [name, en] = def.options[chosen[`${di}-${si}`] || 0];
        const native = { prog: 'double', repsMin: it.repsMin };
        if (it.mode === 'backoff') native.backoff = true;
        if (it.mode === 'restpause') native.intensifier = { type: 'restpause', totalReps: it.rpTotal, restSec: 15 };
        return { name, en, sets: it.mode === 'restpause' ? 1 : it.sets, reps: it.reps, native };
      });
      ids.push(createNativeRoutine(draft, { name: day.name, entries, tag: { split: plan.name, level: plan.level } }));
    }
    if (schedule) {
      draft.scheduleMode = null; // pevný týden
      draft.week = {};
      plan.days.forEach((d, i) => (draft.week[d.weekday] = [ids[i]]));
    }
  });
  store.getState().saveNow?.();
  localStorage.setItem('repapex_last_smart_split', JSON.stringify({ name: plan.name, ids, at: Date.now() }));
  return ids;
}

function openSplitBuilder() {
  if (document.getElementById('repapex-split-modal')) return;
  let step = 0;
  const ans = { freq: 4, time: 60, upperPrio: 'balancedUpper', lowerPrio: 'balancedLegs', legFocus: 'moderate', level: 'intermediate' };
  const chosen = {};
  let schedule = true;
  const prevFocus = document.activeElement;

  const modal = document.createElement('div');
  modal.id = 'repapex-split-modal';
  modal.className = 'repapex-split-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Najdi split');
  document.body.appendChild(modal);
  document.body.classList.add('repapex-modal-open');

  const close = () => {
    modal.remove();
    document.body.classList.remove('repapex-modal-open');
    document.removeEventListener('keydown', onKey);
    prevFocus?.focus?.();
  };
  const onKey = (e) => e.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);

  const topBar = (title) => `
    <div class="repapex-split-top">
      <button type="button" class="repapex-split-iconbtn" data-act="back" aria-label="Zpět">‹</button>
      ${title}
      <button type="button" class="repapex-split-iconbtn" data-act="close" aria-label="Zavřít">✕</button>
    </div>`;

  function render() {
    if (step < QUIZ.length) {
      const q = QUIZ[step];
      const pct = Math.round(((step + 1) / QUIZ.length) * 100);
      modal.innerHTML = `
        ${topBar(`<div class="repapex-split-progtrack" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="repapex-split-progfill" style="width:${pct}%"></div></div>`)}
        <div class="repapex-split-body">
          <div class="repapex-split-step">Krok ${step + 1} z ${QUIZ.length}</div>
          <div class="repapex-split-qtitle">${esc(q.title)}</div>
          <div class="repapex-split-qsub">${esc(q.sub)}</div>
          <div class="repapex-split-opts" role="radiogroup">
            ${q.options
              .map(
                ([val, label]) => `
              <button type="button" role="radio" aria-checked="${ans[q.key] === val}" class="repapex-split-opt${ans[q.key] === val ? ' is-picked' : ''}" data-val="${esc(val)}">
                <span class="repapex-split-radio"></span><span>${esc(label)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>
        <div class="repapex-split-footer"><button type="button" class="repapex-split-cta" data-act="next">${step === QUIZ.length - 1 ? 'Zobrazit split' : 'Pokračovat'}</button></div>`;
      modal.querySelectorAll('.repapex-split-opt').forEach((b) =>
        b.addEventListener('click', () => {
          vibrate(10);
          const raw = b.getAttribute('data-val');
          ans[q.key] = q.key === 'freq' || q.key === 'time' ? Number(raw) : raw;
          render();
        })
      );
    } else {
      const plan = generateSplit(ans);
      modal.innerHTML = `
        ${topBar('<div class="repapex-split-title">Tvůj doporučený split</div>')}
        <div class="repapex-split-body">
          <div class="repapex-split-card">
            <div class="repapex-split-name">${esc(plan.name)}</div>
            <div class="repapex-split-badges">
              <span class="repapex-split-tag">${plan.freq} tréninky týdně</span>
              <span class="repapex-split-tag is-neutral">${esc({ beginner: 'Začátečník', intermediate: 'Mírně pokročilý', advanced: 'Pokročilý' }[plan.level])}</span>
            </div>
            <div class="repapex-split-sched">${plan.days.map((d) => `${WEEKDAY[d.weekday]}: ${esc(d.name)}`).join(' · ')}</div>
          </div>
          <div class="repapex-split-card">
            <div class="repapex-split-label">Týdenní objem · série na partii (cíl)</div>
            <div class="repapex-split-volume">
              ${Object.keys(MUSCLES)
                .filter((m) => plan.targets[m] > 0 || plan.volume[m] > 0)
                .map((m) => {
                  const v = plan.volume[m], t = plan.targets[m];
                  const cls = t > 0 && v < t - 1.5 ? 'is-low' : '';
                  return `<div class="${cls}"><span>${esc(MUSCLES[m])}</span><strong>${v}${t > 0 ? `<small> / ${t}</small>` : ''}</strong></div>`;
                })
                .join('')}
            </div>
            <div class="repapex-split-hint">Série se počítají frakčně: hlavní sval celá série, pomocný půl (tlak na hrudník = 1 hrudník + ½ triceps + ½ přední delty). Přední delty nemají vlastní cíl, stačí jim tlaky.</div>
          </div>
          <div class="repapex-split-card">
            <div class="repapex-split-label">Proč takhle</div>
            <ul class="repapex-split-notes">${plan.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
          </div>
          ${plan.days
            .map(
              (day, di) => `
            <div class="repapex-split-card">
              <div class="repapex-split-dayname">${di + 1}. ${esc(day.name)} <span>${WEEKDAY[day.weekday]} · ~${day.minutes} min</span></div>
              ${day.items
                .map((it, si) => {
                  const def = SLOTS[it.slot];
                  const sel = chosen[`${di}-${si}`] || 0;
                  return `
                  <div class="repapex-split-slot">
                    <div class="repapex-split-slot-hdr"><span>${esc(def.pattern)}</span><span class="repapex-split-sets">${esc(itemLabel(it))}</span></div>
                    <div class="repapex-split-exchips">
                      ${def.options
                        .map(([label], oi) => `<button type="button" class="repapex-split-exchip${oi === sel ? ' is-active' : ''}" aria-pressed="${oi === sel}" data-sel="${di}-${si}" data-opt="${oi}">${esc(label)}</button>`)
                        .join('')}
                    </div>
                  </div>`;
                })
                .join('')}
            </div>`
            )
            .join('')}
          <label class="repapex-split-check"><input type="checkbox" data-act="schedule"${schedule ? ' checked' : ''}> Nastavit jako týdenní rozvrh (stávající sestavy zůstanou zachované)</label>
        </div>
        <div class="repapex-split-footer"><button type="button" class="repapex-split-cta" data-act="save">Uložit ${plan.days.length} tréninky do Sestav</button></div>`;
      modal.querySelectorAll('.repapex-split-exchip').forEach((chip) =>
        chip.addEventListener('click', () => {
          vibrate(8);
          chosen[chip.dataset.sel] = Number(chip.dataset.opt) || 0;
          const y = modal.querySelector('.repapex-split-body')?.scrollTop || 0;
          render();
          const body = modal.querySelector('.repapex-split-body');
          if (body) body.scrollTop = y;
        })
      );
      modal.querySelector('[data-act="schedule"]')?.addEventListener('change', (e) => (schedule = e.target.checked));
      modal.querySelector('[data-act="save"]')?.addEventListener('click', () => {
        try {
          saveSplit(plan, chosen, schedule);
          vibrate([40, 40, 80]);
          close();
          toast(`Uloženo: ${plan.days.length} tréninky v Sestavách${schedule ? ' a v týdenním rozvrhu' : ''}`);
          location.hash = '#/plan';
        } catch (e) {
          console.error('RepApex split save', e);
          toast('Plán se nepodařilo uložit: ' + (e?.message || e), false);
        }
      });
    }
    modal.querySelector('[data-act="close"]')?.addEventListener('click', close);
    modal.querySelector('[data-act="back"]')?.addEventListener('click', () => {
      if (step === 0) return close();
      step = Math.min(step, QUIZ.length) - 1;
      render();
    });
    modal.querySelector('[data-act="next"]')?.addEventListener('click', () => {
      vibrate(12);
      step++;
      render();
      modal.querySelector('.repapex-split-body')?.scrollTo?.(0, 0);
    });
    (modal.querySelector('.is-picked') || modal.querySelector('.repapex-split-cta'))?.focus?.({ preventScroll: true });
  }
  render();
}

// ---------------------------------------------------------------------------
// Rychlý start programů A/B/C/D na obrazovce „Spustit trénink“
// ---------------------------------------------------------------------------
const e = (name, en, sets, reps) => ({ name, en, sets, reps });
const PROGRAMS = [
  {
    id: 'blood-and-guts',
    title: 'Blood & Guts (Dorian Yates HIT)',
    subtitle: '4 dny · 1× top set do selhání + back-off',
    days: [
      { code: 'A', name: 'Prsa & biceps', entries: [e('Šikmé tlaky na multipressu', 'smith incline bench press', 2, 8), e('Tlaky na hrudník na stroji', 'lever chest press', 2, 8), e('Pec-deck', 'lever seated fly', 2, 10), e('Zdvihy JČ na šikmé lavici', 'dumbbell incline biceps curl', 2, 8), e('Scottova lavice na stroji', 'lever preacher curl', 1, 9)] },
      { code: 'B', name: 'Záda & zadní delty', entries: [e('Pullover na stroji', 'lever pullover', 2, 10), e('Stahování horní kladky', 'cable bar lateral pulldown', 2, 8), e('T-bar s oporou hrudníku', 'lever lying t bar row', 2, 8), e('Reverse pec-deck', 'lever seated reverse fly', 2, 10), e('Hyperextenze', '45 degree hyperextension (arms in front of chest)', 1, 10)] },
      { code: 'C', name: 'Ramena & triceps', entries: [e('Tlaky na ramena na stroji', 'lever shoulder press', 2, 8), e('Upažování na stroji', 'lever lateral raise', 2, 10), e('Upažování kladkou jednoruč', 'cable one arm lateral raise', 1, 10), e('Stahování kladky s lanem', 'cable pushdown (with rope attachment)', 2, 9), e('Dip na stroji', 'lever overhand triceps dip', 1, 9)] },
      { code: 'D', name: 'Nohy', entries: [e('Předkopávání na stroji', 'lever leg extension', 2, 11), e('Legpress 45°', 'sled 45 degrees leg press', 2, 10), e('Zakopávání vsedě', 'lever seated leg curl', 2, 10), e('Výpony v legpressu', 'sled 45° calf press', 2, 12)] }
    ]
  },
  {
    id: 'upper-lower-power',
    title: 'Upper / Lower · síla & hypertrofie',
    subtitle: '4 dny · top set + back-off',
    days: [
      { code: 'A', name: 'Upper A', entries: [e('Šikmé tlaky s jednoručkami', 'dumbbell incline bench press', 2, 6), e('Stahování na stroji', 'lever front pulldown', 2, 7), e('Přítahy vsedě na stroji', 'lever narrow grip seated row', 2, 7), e('Upažování na stroji', 'lever lateral raise', 2, 12)] },
      { code: 'B', name: 'Lower A', entries: [e('Legpress 45°', 'sled 45 degrees leg press', 2, 8), e('Zakopávání vsedě', 'lever seated leg curl', 2, 9), e('Předkopávání na stroji', 'lever leg extension', 2, 12)] },
      { code: 'C', name: 'Upper B', entries: [e('Tlaky na ramena na stroji', 'lever shoulder press', 2, 7), e('Přítahy vsedě na stroji', 'lever narrow grip seated row', 2, 8), e('Pec-deck', 'lever seated fly', 2, 11), e('Scottova lavice na stroji', 'lever preacher curl', 2, 10), e('Stahování kladky s lanem', 'cable pushdown (with rope attachment)', 2, 10)] },
      { code: 'D', name: 'Lower B', entries: [e('Rumunský mrtvý tah s JČ', 'dumbbell romanian deadlift', 2, 9), e('Pendulum dřep', 'lever pendulum squat (plate loaded)', 2, 9), e('Výpony vsedě', 'lever seated calf raise', 2, 14)] }
    ]
  },
  {
    id: 'push-pull-lvhi',
    title: '4× Push / Pull LVHI',
    subtitle: '4 dny · priorita vršek · 0–1 RIR',
    days: [
      { code: 'A', name: 'Push A', entries: [e('Šikmé tlaky na stroji', 'lever incline chest press', 2, 7), e('Tlaky na hrudník na stroji', 'lever chest press', 2, 8), e('Upažování na stroji', 'lever lateral raise', 2, 13), e('Stahování kladky s lanem', 'cable pushdown (with rope attachment)', 2, 10)] },
      { code: 'B', name: 'Pull A', entries: [e('Stahování horní kladky', 'cable bar lateral pulldown', 2, 7), e('Přítahy vsedě na stroji', 'lever narrow grip seated row', 2, 8), e('Reverse pec-deck', 'lever seated reverse fly', 2, 13), e('Bicepsový zdvih na kladce', 'cable biceps curl (sz bar)', 2, 10)] },
      { code: 'C', name: 'Push B', entries: [e('Tlaky na ramena na stroji', 'lever shoulder press', 2, 7), e('Šikmé tlaky na multipressu', 'smith incline bench press', 2, 9), e('Pec-deck', 'lever seated fly', 2, 12), e('Extenze nad hlavou na kladce', 'cable overhead triceps extension (rope attachment)', 2, 11)] },
      { code: 'D', name: 'Pull B', entries: [e('T-bar s oporou hrudníku', 'lever lying t bar row', 2, 7), e('Jednoruční kladka', 'cable one arm lat pulldown', 2, 9), e('Zakopávání vsedě', 'lever seated leg curl', 2, 10), e('Kladivové zdvihy', 'dumbbell hammer curl', 2, 10)] }
    ]
  }
];

function programLastDays() {
  try {
    return JSON.parse(localStorage.getItem(LS_PROG_LAST) || '{}') || {};
  } catch {
    return {};
  }
}

function startProgramDay(prog, dayIdx) {
  if (S().active) {
    toast('Nejdřív dokonči nebo zavři rozpracovaný trénink.', false);
    return;
  }
  const day = prog.days[dayIdx];
  let rid = (S().routines || []).find((r) => r?.repapex?.program === prog.id && r.repapex.day === day.code)?.id;
  if (!rid) {
    store.getState().update((draft) => {
      rid = createNativeRoutine(draft, { name: `${prog.title.split('(')[0].trim()} · ${day.code} ${day.name}`, entries: day.entries, tag: { program: prog.id, day: day.code } });
    });
    store.getState().saveNow?.();
  }
  const last = programLastDays();
  last[prog.id] = dayIdx;
  localStorage.setItem(LS_PROG_LAST, JSON.stringify(last));
  localStorage.setItem(LS_PROG_OPEN, prog.id);
  vibrate([25, 40, 60]);
  startRoutine([rid], null);
  location.hash = '#/workout';
}

function openProgramLauncher() {
  if (document.getElementById('repapex-split-modal')) return;
  const prevFocus = document.activeElement;
  const modal = document.createElement('div');
  modal.id = 'repapex-split-modal';
  modal.className = 'repapex-split-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Rychlý start programu');
  document.body.appendChild(modal);
  document.body.classList.add('repapex-modal-open');
  const close = () => {
    modal.remove();
    document.body.classList.remove('repapex-modal-open');
    document.removeEventListener('keydown', onKey);
    prevFocus?.focus?.();
  };
  const onKey = (ev) => ev.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);

  function render() {
    const last = programLastDays();
    const openId = localStorage.getItem(LS_PROG_OPEN) || PROGRAMS[0].id;
    modal.innerHTML = `
      <div class="repapex-split-top">
        <span></span>
        <div class="repapex-split-title">Rychlý start programu</div>
        <button type="button" class="repapex-split-iconbtn" data-act="close" aria-label="Zavřít">✕</button>
      </div>
      <div class="repapex-split-body">
        <div class="repapex-split-qsub">Vyber program a den. Trénink se spustí jako běžný trénink RepApexu, sestava se uloží do Sestav.</div>
        ${PROGRAMS.map((p) => {
          const open = p.id === openId;
          const next = Number.isFinite(last[p.id]) ? (last[p.id] + 1) % p.days.length : 0;
          return `
          <div class="repapex-pl-card${p.id in last ? ' is-active' : ''}">
            <button type="button" class="repapex-pl-head" data-toggle="${esc(p.id)}" aria-expanded="${open}">
              <span><strong>${esc(p.title)}</strong><small>${esc(p.subtitle)}</small></span><span aria-hidden="true">${open ? '▲' : '▼'}</span>
            </button>
            <div class="repapex-pl-days"${open ? '' : ' hidden'}>
              ${p.days
                .map(
                  (d, i) => `
                <div class="repapex-pl-day${i === next ? ' is-next' : ''}">
                  <span><strong>${esc(d.code)} · ${esc(d.name)}</strong><small>${d.entries.length} cviků${i === next ? ' · další na řadě' : ''}</small></span>
                  <button type="button" class="repapex-pl-start" data-prog="${esc(p.id)}" data-day="${i}">Spustit ${esc(d.code)}</button>
                </div>`
                )
                .join('')}
            </div>
          </div>`;
        }).join('')}
      </div>`;
    modal.querySelector('[data-act="close"]').addEventListener('click', close);
    modal.querySelectorAll('[data-toggle]').forEach((b) =>
      b.addEventListener('click', () => {
        localStorage.setItem(LS_PROG_OPEN, openId === b.dataset.toggle ? '' : b.dataset.toggle);
        render();
      })
    );
    modal.querySelectorAll('[data-prog]').forEach((b) =>
      b.addEventListener('click', () => {
        const prog = PROGRAMS.find((p) => p.id === b.dataset.prog);
        if (!prog) return;
        close();
        startProgramDay(prog, Number(b.dataset.day) || 0);
      })
    );
  }
  render();
}

// ---------------------------------------------------------------------------
// Plovoucí tlačítka – jen tam, kde nepřekáží
// ---------------------------------------------------------------------------
function ensureFab(id, label, cls, onClick, show) {
  let fab = document.getElementById(id);
  if (show && !fab) {
    fab = document.createElement('button');
    fab.id = id;
    fab.type = 'button';
    fab.className = cls;
    fab.textContent = label;
    fab.addEventListener('click', onClick);
    document.body.appendChild(fab);
  }
  if (fab) fab.hidden = !show;
  return !!show;
}

function syncChrome() {
  const r = route();
  const ready = appReady();
  const active = !!S().active;
  document.body.classList.toggle('repapex-not-ready', !ready);
  document.body.classList.toggle('repapex-route-workout', r === '/workout' && active);
  const split = ensureFab('repapex-quiz-fab', '✨ Najdi split', 'repapex-quiz-fab', openSplitBuilder, ready && (r === '/home' || r === '/plan' || r === '/'));
  const progs = ensureFab('repapex-prog-fab', '⚡ Programy A/B/C/D', 'repapex-quiz-fab', openProgramLauncher, ready && r === '/workout' && !active);
  document.body.classList.toggle('repapex-fab-visible', split || progs);
}

// Vzhled okna „Moje tréninky“ (hybrid-hub) a okna PDF plánů – jednotný design z 1.4.48 (třídy rx-unified-*).
// Okna doplňků leží mimo #root; hledají se přímo podle tříd modulů, ne textem přes celé DOM.
function keepThemeCssLastInHead() {
  const link = document.querySelector('link[href*="repapex-hud.css"]');
  if (link && link.parentElement === document.head && document.head.lastElementChild !== link) document.head.appendChild(link);
}

function decorateOverlays() {
  keepThemeCssLastInHead();
  document.querySelector('.th-launch:not(.rx-unified-fab)')?.classList.add('rx-unified-fab');
  const hub = document.querySelector('.th-overlay');
  if (hub) {
    hub.classList.add('rx-unified-overlay');
    hub.querySelector('.th-tabs')?.classList.add('rx-unified-tabs');
    const dayBtns = Array.from(hub.querySelectorAll('button')).filter((b) => /^(?:[1-9]|[12]\d|3[01])$/.test((b.textContent || '').trim()));
    if (dayBtns.length >= 28) dayBtns[0].parentElement?.classList.add('rx-unified-cal');
    hub.querySelectorAll('button:not(.rx-primary-btn)').forEach((b) => {
      if (/^(Spustit|Aktivovat|Uložit|Vytvořit|Plánování tohoto dne)$/i.test((b.textContent || '').trim())) b.classList.add('rx-primary-btn');
    });
  }
  const pdf = document.querySelector('.ogp-overlay');
  if (pdf) {
    pdf.classList.add('rx-unified-overlay');
    pdf.querySelector('.ogp-panel header')?.classList.add('rx-pdf-topbar');
  }
}

// ---------------------------------------------------------------------------
// Smyčka překreslení: store + jeden throttlovaný MutationObserver
// ---------------------------------------------------------------------------
let frame = 0;
function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    try {
      syncChrome();
      decorateOverlays();
      if (!appReady()) return;
      renderHud();
    } catch (err) {
      console.error('RepApex HUD', err);
    }
  });
}

let repaired = false;
function tryRepair() {
  if (repaired || !store.getState().ready) return;
  repaired = true;
  try {
    try { migratePlanProgression(); } catch (err) { console.warn('RepApex: převod progrese plánů', err); }
    const own = repairLegacyData();
    if (own < 0) {
      repaired = false; // knihovna ještě není načtená, zkusíme při další změně store
      return;
    }
    const n = own + (Number(localStorage.getItem('repapex_preboot_fixed')) || 0);
    localStorage.removeItem('repapex_preboot_fixed');
    if (n) {
      console.info(`RepApex: opraveno ${n} poškozených záznamů z verze 1.4.x`);
      setTimeout(() => toast(`Opraveno ${n} poškozených záznamů ze starší verze`), 800);
    }
  } catch (err) {
    console.error('RepApex repair', err);
  }
}

function init() {
  tryRepair();
  store.subscribe((a, b) => {
    if (!repaired && a.ready) tryRepair();
    if (a.S !== b.S || a.ready !== b.ready || a.needsMobileOnboarding !== b.needsMobileOnboarding) schedule();
  });
  window.addEventListener('hashchange', schedule);
  // Observer jen přeplánuje překreslení; samotná práce běží max. 1× za snímek.
  new MutationObserver((records) => {
    if (records.every((r) => r.target.closest?.('.repapex-hud, #repapex-split-modal, #repapex-toast'))) return;
    schedule();
  }).observe(document.body, { childList: true, subtree: true });
  schedule();
}

// Ladicí rozhraní pro konzoli (např. RepApex.repair()).
window.RepApex = { version: '2.5.0', repair: repairLegacyData, openSplitBuilder, openProgramLauncher, generateSplit, PROGRAMS };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
