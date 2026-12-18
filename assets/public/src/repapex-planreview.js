/*
 * RepApex v2.6 · Hodnocení plánu – karta na Domů, potvrzení a vrácení změn, odlehčovací týden,
 * check-in bolesti svalů před tréninkem a tlačítko „Bolí kloub“ u cviku.
 *
 * Výkon: žádný MutationObserver. Výpočet (repapex-planreview-core.js) se načte až na Domů a přepočítá
 * se jen tehdy, když přibude/změní se trénink nebo se změní paměť hodnocení. Data hodnocení (check-iny,
 * historie změn) jsou v samostatném malém klíči localStorage, ne v hlavním stavu aplikace.
 */
import { store } from './repapex-bridge.js';
import { r as exerciseLibrary, G as displayName } from '../assets/exercises-CVUJgN8u.js';

const LS = 'repapex_review_v1';
const DAY = 86400000;
const S = () => store.getState().S || {};
const route = () => (location.hash.replace(/^#!?/, '') || '/').split('?')[0];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const vibrate = (p) => { try { navigator.vibrate?.(p); } catch {} };
const fmtDate = (t) => new Date(t).toLocaleDateString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric' });

function appReady() {
  const s = store.getState();
  return !!(s.ready && (s.user || s.isGuest?.()) && !s.needsMobileOnboarding && !s.permSteps && !s.tourSandbox);
}

// ---- Paměť hodnocení ----------------------------------------------------------------------
function loadMem() {
  try {
    const m = JSON.parse(localStorage.getItem(LS) || '{}');
    return { changed: {}, changedType: {}, dismissed: {}, history: [], checkins: [], pain: {}, prompted: {}, ...m };
  } catch {
    return { changed: {}, changedType: {}, dismissed: {}, history: [], checkins: [], pain: {}, prompted: {} };
  }
}
function saveMem(m) {
  const cut = Date.now() - 90 * DAY;
  m.checkins = (m.checkins || []).filter((c) => c.at > cut).slice(-120);
  for (const k of Object.keys(m.pain || {})) {
    m.pain[k] = m.pain[k].filter((p) => p.at > cut);
    if (!m.pain[k].length) delete m.pain[k];
  }
  m.history = (m.history || []).filter((h) => h.at > cut).slice(-20);
  m.prompted = Object.fromEntries(Object.entries(m.prompted || {}).filter(([, t]) => t > cut));
  localStorage.setItem(LS, JSON.stringify(m));
  memRev++;
}
let memRev = 0;

function toast(msg) {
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
  el.classList.remove('is-error');
  el.classList.add('is-visible');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('is-visible'), 2800);
}

// ---- Cviky a svaly -------------------------------------------------------------------------
let libCache = null;
function library() {
  const st = S();
  if (libCache?.state === st.customEx && libCache.list.length) return libCache;
  let list = [];
  try {
    const l = exerciseLibrary(st);
    list = Array.isArray(l) ? l : Object.values(l || {});
  } catch {}
  const map = new Map(list.map((e) => [e.id, e]));
  for (const e of st.customEx || []) map.set(e.id, e);
  libCache = { state: st.customEx, list, map };
  return libCache;
}
const exObj = (id) => library().map.get(id) || { id };
function musclesOf(id, entry) {
  const core = globalThis.OpenGymStatsCore;
  if (!core?.resolveMuscles) return { primary: [], secondary: [] };
  const r = core.resolveMuscles(exObj(id), entry || { id });
  return { primary: r.primary || [], secondary: r.secondary || [] };
}
function exName(id) {
  const e = exObj(id);
  let dn = '';
  try { dn = displayName(e) || ''; } catch {}
  const n = String(dn || e.n || e.name || id);
  // Katalogové názvy jsou malými písmeny; aplikace je ukazuje s velkými počátečními písmeny.
  return n === n.toLowerCase() ? n.replace(/(^|[\s(-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : n;
}

// ---- Výpočet -------------------------------------------------------------------------------
let corePromise = null;
const loadCore = () => (corePromise ||= import('./repapex-planreview-core.js'));
let result = null;
let resultKey = '';

function plannedLevel(st) {
  const lv = (st.routines || []).map((r) => r?.repapex?.level).find(Boolean);
  return lv || 'intermediate';
}

async function compute(force = false) {
  const st = S();
  const ws = st.workouts || [];
  const last = ws[ws.length - 1];
  const key = [ws.length, last?.id, last?.end, memRev, (st.routines || []).length, JSON.stringify(st.repapexCoach?.deload || null), new Date().toDateString()].join('|');
  if (!force && key === resultKey && result) return result;
  const core = await loadCore();
  const mem = loadMem();
  endDeloadIfDue(mem);
  result = core.evaluate({
    workouts: ws,
    routines: st.routines || [],
    week: st.scheduleMode === 'rotation' ? null : st.week,
    rotation: st.scheduleMode === 'rotation' ? st.rotation : null,
    now: Date.now(),
    level: plannedLevel(st),
    rateGoal: st.rateGoal,
    musclesOf,
    checkins: mem.checkins,
    pain: mem.pain,
    deloadWindows: [...(mem.deloads || []), ...(mem.deload ? [{ from: mem.deload.from, until: mem.deload.until }] : []), ...coachDeloadWindows(st)],
    memory: { changed: mem.changed, changedType: mem.changedType, dismissed: mem.dismissed, lastDeloadAt: mem.lastDeloadAt }
  });
  result.core = core;
  // RepApex 3: odlehčení řídí Kouč (Coach). Hodnocení plánu vlastní deload nenavrhuje a dokud Kouč
  // doporučuje nebo vede odlehčovací týden, nepřidává objem – aby si rady nikdy neodporovaly.
  const coach = coachState(st);
  result.coach = coach;
  result.proposals = result.proposals.filter((p) => p.type !== 'deload'
    && !((coach.recommends || coach.active) && p.apply?.kind === 'sets' && p.apply.delta > 0));
  if (coach.active) result.proposals = result.proposals.filter((p) => p.type === 'safety');
  resultKey = key;
  return result;
}

const isoDay = (iso) => { const t = Date.parse(`${iso}T00:00:00`); return Number.isFinite(t) ? t : null; };
function coachDeloadWindows(st) {
  const d = st.repapexCoach?.deload;
  const from = d && isoDay(d.from);
  return from ? [{ from, until: from + (Number(d.weeks) || 1) * 7 * DAY }] : [];
}
function coachState(st) {
  const win = coachDeloadWindows(st)[0];
  const active = !!(win && Date.now() <= win.until);
  let recommends = false;
  try {
    const core = globalThis.OpenGymCoachCore;
    if (core?.analyzeCoach && !active) {
      const a = core.analyzeCoach(st, { library: exerciseLibrary(st) });
      recommends = (a?.alerts || []).some((x) => x.action?.kind === 'deload' && x.action.params?.scope === 'global');
    }
  } catch (e) { console.warn('RepApex: Kouč pro hodnocení plánu', e); }
  return { active, recommends, until: win?.until };
}

// ---- Úpravy sestav s možností vrácení ---------------------------------------------------------
function snapshotOf(ids) {
  const st = S();
  const snap = {};
  for (const id of ids) {
    const r = (st.routines || []).find((x) => x.id === id);
    if (r) snap[id] = { ex: JSON.parse(JSON.stringify(r.ex || [])), excludeFromProgression: r.excludeFromProgression };
  }
  return snap;
}
function restoreSnapshot(snap) {
  store.getState().update((d) => {
    for (const r of d.routines || []) {
      const s = snap[r.id];
      if (!s) continue;
      r.ex = s.ex;
      if (s.excludeFromProgression) r.excludeFromProgression = true;
      else delete r.excludeFromProgression;
    }
  });
  store.getState().saveNow?.();
}
function editableRoutineIds() {
  const st = S();
  const ids = new Set();
  if (st.scheduleMode === 'rotation') for (const x of st.rotation?.sequence || []) ids.add(typeof x === 'string' ? x : x?.id);
  else for (const v of Object.values(st.week || {})) for (const id of v || []) ids.add(id);
  return [...ids].filter((id) => {
    const r = (st.routines || []).find((x) => x.id === id);
    return r && !r.pdf?.planId;
  });
}
function record(mem, p, snap, label, extra = {}) {
  // I výměna cviku (bezpečnostní návrh nemá svaly) zamkne partii na 4 týdny – nikdy víc změn naráz.
  const muscles = (p.muscles || []).length ? p.muscles : [p.apply?.muscle].filter(Boolean);
  mem.history.push({ id: `${Date.now()}`, at: Date.now(), key: p.key, label, muscles, snap, ...extra });
  for (const m of muscles) {
    mem.changed[m] = Date.now();
    mem.changedType[m] = p.apply?.kind === 'sets' ? (p.apply.delta > 0 ? 'volume+' : 'volume-') : p.type;
  }
}

function applySets(p, core) {
  const ids = editableRoutineIds();
  const st = S();
  const routines = ids.map((id) => st.routines.find((r) => r.id === id)).filter(Boolean);
  // Série rozložíme do různých dnů (addSets bere sestavy postupně), cvik nanejvýš 5 sérií.
  const weights = {};
  const st2 = S();
  if (st2.scheduleMode === 'rotation') for (const x of st2.rotation?.sequence || []) { const id = typeof x === 'string' ? x : x?.id; weights[id] = (weights[id] || 0) + 1; }
  else for (const v of Object.values(st2.week || {})) for (const id of v || []) weights[id] = (weights[id] || 0) + 1;
  // Nejdřív sestavy, které se opakují méně – jemnější krok.
  routines.sort((a, b) => (weights[a.id] || 1) - (weights[b.id] || 1));
  const changes = core.addSets(routines, p.apply.muscle, p.apply.delta, (id) => musclesOf(id), 5, weights);
  if (!changes.size) return false;
  const snap = snapshotOf([...changes.keys()]);
  store.getState().update((d) => {
    for (const r of d.routines || []) if (changes.has(r.id)) r.ex = changes.get(r.id);
  });
  store.getState().saveNow?.();
  const mem = loadMem();
  record(mem, p, snap, p.title);
  saveMem(mem);
  return true;
}

function applyDeload(p) {
  const ids = (p.apply.routineIds || []).length ? p.apply.routineIds : editableRoutineIds();
  const snap = snapshotOf(ids);
  store.getState().update((d) => {
    for (const r of d.routines || []) {
      if (!ids.includes(r.id)) continue;
      r.ex = (r.ex || []).map((e) => ({ ...e, sets: Math.max(1, Math.round((Number(e.sets) || 1) * 0.5)) }));
      r.excludeFromProgression = true; // odlehčené tréninky nesmí stáhnout progresi dolů
    }
  });
  store.getState().saveNow?.();
  const mem = loadMem();
  mem.deload = { from: Date.now(), until: Date.now() + 7 * DAY, snap };
  mem.lastDeloadAt = Date.now();
  record(mem, p, snap, 'Odlehčovací týden', { deload: true });
  saveMem(mem);
  return true;
}

function endDeloadIfDue(mem, force = false) {
  if (!mem.deload || (!force && Date.now() < mem.deload.until)) return false;
  restoreSnapshot(mem.deload.snap);
  // Odlehčené tréninky si pamatujeme, aby později nevypadaly jako pokles síly.
  mem.deloads = [...(mem.deloads || []), { from: mem.deload.from, until: Math.min(Date.now(), mem.deload.until) }].slice(-6);
  delete mem.deload;
  mem.history = mem.history.filter((h) => !h.deload);
  saveMem(mem);
  toast('Odlehčovací týden skončil – sestavy jsou zpátky v plné verzi.');
  return true;
}

function applySwap(p, newId, range) {
  const ids = editableRoutineIds().filter((id) => (S().routines.find((r) => r.id === id)?.ex || []).some((e) => e.id === p.apply.exId));
  if (!ids.length) return false;
  const snap = snapshotOf(ids);
  store.getState().update((d) => {
    for (const r of d.routines || []) {
      if (!ids.includes(r.id)) continue;
      r.ex = (r.ex || []).map((e) => {
        if (e.id !== p.apply.exId) return e;
        if (range) return result.core.shiftRange(e);
        const { weight, ...rest } = e; // jiný stroj = jiná váha; začne se od nuly
        return { ...rest, id: newId, weight: 0 };
      });
    }
  });
  store.getState().saveNow?.();
  const mem = loadMem();
  record(mem, p, snap, range ? `${exName(p.apply.exId)}: jiný rozsah opakování` : `${exName(p.apply.exId)} → ${exName(newId)}`);
  if (p.type === 'safety') delete mem.pain[p.apply.exId];
  saveMem(mem);
  return true;
}

function alternativesFor(exId, preferOther = false) {
  const core = globalThis.OpenGymAlternativesCore;
  const src = exObj(exId);
  if (!core?.rank || !src) return [];
  const { list } = library();
  const ranked = core.rank(src, list, { limit: 40 }).filter((x) => x.recommended);
  // Přednost: stejné vybavení, pak cokoli; bez exotických variant („behind head“ apod.).
  const bad = /behind|bradford|rocky|kneeling|one leg|single leg|band|suspension|suspender|stability ball|bosu|v\.\s*\d/i;
  const base = (n) => String(n || '').toLowerCase().replace(/\s*v\.\s*\d+/g, '').replace(/\(.*?\)/g, '').trim();
  const ok = ranked.filter((x) => !bad.test(x.ex.n || '') && base(x.ex.n) !== base(src.n));
  // Při bolesti kloubu jiný nástroj (jiná dráha pohybu), při stagnaci klidně stejný.
  const diff = ok.filter((x) => x.ex.eq && x.ex.eq !== src.eq);
  const same = ok.filter((x) => !diff.includes(x));
  const pick = preferOther ? [...diff, ...same] : [...same, ...diff];
  const seen = new Set();
  return pick.filter((x) => (seen.has(x.ex.id) ? false : seen.add(x.ex.id))).slice(0, 3).map((x) => x.ex);
}

function undo(id) {
  const mem = loadMem();
  const h = mem.history.find((x) => x.id === id);
  if (!h) return;
  restoreSnapshot(h.snap);
  if (h.deload && mem.deload) {
    mem.deloads = [...(mem.deloads || []), { from: mem.deload.from, until: Date.now() }].slice(-6);
    delete mem.deload;
  }
  mem.history = mem.history.filter((x) => x.id !== id);
  for (const m of h.muscles || []) { delete mem.changed[m]; delete mem.changedType[m]; }
  saveMem(mem);
  toast('Změna vrácena.');
}

// ---- Karta na Domů -------------------------------------------------------------------------
const STATUS_TXT = { progress: 'roste', stall: 'stojí', mixed: 'smíšeně', data: '' };
let expanded = new Set();
let swapOpen = null;
let cardBusy = false;

function homeAnchor() {
  const narrow = document.querySelector('#root .narrow');
  if (!narrow) return null;
  // Karta „Tento týden“ je první karta Domů (nezávisle na jazyce); jinak hned pod hlavičku.
  const first = [...narrow.querySelectorAll(':scope > .card')].find((c) => c.id !== 'repapex-review-card');
  return first || narrow.querySelector(':scope > .hdr');
}

async function ensureCard() {
  const onHome = appReady() && ['', '/', '/home'].includes(route()) && !S().active;
  let card = document.getElementById('repapex-review-card');
  if (!onHome) { card?.remove(); return; }
  if (!(S().workouts || []).length) { card?.remove(); return; }
  const anchor = homeAnchor();
  if (!anchor) return;
  if (cardBusy) return;
  cardBusy = true;
  try {
    const r = await compute();
    card = document.getElementById('repapex-review-card');
    const sig = [resultKey, [...expanded].join(','), swapOpen].join('#');
    if (card && card.previousElementSibling === anchor && card.dataset.sig === sig) return;
    if (!card) {
      card = document.createElement('section');
      card.id = 'repapex-review-card';
      card.className = 'card repapex-review';
      card.setAttribute('aria-label', 'Hodnocení plánu');
    }
    if (card.previousElementSibling !== anchor) anchor.insertAdjacentElement('afterend', card);
    card.dataset.sig = sig;
    card.innerHTML = renderCard(r);
    bindCard(card, r);
  } finally {
    cardBusy = false;
  }
}

function renderCard(r) {
  const mem = loadMem();
  const head = `<div class="rv-head"><span class="rv-title">Hodnocení plánu</span>${r.ready ? `<span class="rv-sub">posledních ${Math.min(6, Math.max(1, Math.round(r.spanDays / 7)))} týdnů</span>` : ''}</div>`;
  const deload = mem.deload
    ? `<div class="rv-deload"><div><b>Odlehčovací týden</b> do ${esc(fmtDate(mem.deload.until))} – poloviční série, váhy o ~10 % níž, 3–4 opakování v rezervě.</div><button type="button" class="rv-link" data-act="end-deload">Ukončit dřív</button></div>`
    : '';
  const recent = mem.history.filter((h) => !h.deload && Date.now() - h.at < 28 * DAY).slice(-3).reverse();
  const hist = recent.length
    ? `<div class="rv-hist">${recent.map((h) => `<div><span>${esc(h.label)} · ${esc(fmtDate(h.at))}</span><button type="button" class="rv-link" data-undo="${esc(h.id)}">Vrátit</button></div>`).join('')}</div>`
    : '';

  if (mem.deload) return `${head}${deload}${hist}`; // během odlehčení nic dalšího nenavrhujeme
  if (r.coach?.active) return `${head}<p class="rv-text"><b>Odlehčovací týden podle Kouče</b> do ${esc(fmtDate(r.coach.until))} – plán teď neměním, tréninky z odlehčení se nepočítají do trendu.</p>${hist}`;
  const coachNote = r.coach?.recommends ? '<p class="rv-note">Kouč doporučuje odlehčovací týden – objem teď nepřidávám. Odlehčení naplánuješ v kartě Kouč.</p>' : '';

  if (!r.ready) {
    const need = [];
    if (r.need.days > 0) need.push(`${r.need.days} ${r.need.days === 1 ? 'den' : r.need.days < 5 ? 'dny' : 'dní'}`);
    if (r.need.sessions > 0) need.push(`${r.need.sessions} ${r.need.sessions === 1 ? 'trénink' : r.need.sessions < 5 ? 'tréninky' : 'tréninků'}`);
    const pct = Math.max(6, Math.min(100, Math.round((r.spanDays / 21) * 100)));
    return `${head}${deload}${r.proposals.length ? renderProposals(r) : ''}
      <p class="rv-text">Sbírám data. První hodnocení ${need.length ? `za ${esc(need.join(' a '))}` : 'po dalším tréninku'} – potřebuju aspoň 3 týdny a 2 tréninky týdně, abych nereagoval na jeden špatný den.</p>
      <div class="rv-bar"><i style="width:${pct}%"></i></div>${hist}`;
  }

  const c = r.counts;
  const summary = `<div class="rv-sum"><span><b>${c.progress}</b> ${c.progress === 1 ? 'cvik roste' : c.progress < 5 ? 'cviky rostou' : 'cviků roste'}</span><span><b>${c.stall + c.regress}</b> ${c.stall + c.regress === 1 ? 'stojí' : 'stojí'}</span>${r.adherence != null ? `<span><b>${Math.round(Math.min(1, r.adherence) * 100)} %</b> docházka</span>` : ''}</div>`;
  const muscles = Object.entries(r.muscles)
    .filter(([, m]) => m.status !== 'data')
    .map(([k, m]) => `<span class="rv-chip is-${m.status}">${esc(r.core.MUSCLE_LABEL[k])} ${STATUS_TXT[m.status]}</span>`)
    .join('');
  const body = r.proposals.length ? renderProposals(r)
    : r.coach?.recommends ? '<p class="rv-text">Rozvrh a výběr cviků jinak úpravu nevyžadují.</p>'
    : '<p class="rv-text"><b>Pokračuj beze změn.</b> Plán funguje, data žádnou úpravu nevyžadují.</p>';
  const note = r.importedOnly ? '<p class="rv-note">Plán z importu se během bloku nemění. Návrhy ber jako vodítko pro další běh.</p>' : '';
  return `${head}${deload}${summary}<div class="rv-chips">${muscles}</div>${coachNote}${body}${note}${hist}`;
}

function renderProposals(r) {
  return `<div class="rv-props">${r.proposals
    .map((p, i) => {
      const open = expanded.has(p.key);
      const canApply = !!p.apply && !(r.importedOnly && p.type !== 'frequency');
      let swap = '';
      if (swapOpen === p.key && p.apply?.kind === 'swap') {
        const alts = alternativesFor(p.apply.exId, p.type === 'safety');
        swap = `<div class="rv-swap">${alts.map((a) => `<button type="button" class="rv-alt" data-swap="${esc(a.id)}">${esc(exName(a.id))}</button>`).join('')}${p.apply.allowRange ? '<button type="button" class="rv-alt is-range" data-range="1">Stejný cvik, jiný rozsah opakování</button>' : ''}${!alts.length && !p.apply.allowRange ? '<span class="rv-note">Náhradu jsem v katalogu nenašel – vyměň cvik ručně v sestavě.</span>' : ''}</div>`;
      }
      const tag = { safety: 'Bezpečnost', deload: 'Regenerace', frequency: 'Rozvrh', volume: 'Objem', swap: 'Cvik' }[p.type] || '';
      const exLine = p.exId ? `<div class="rv-ex">${esc(exName(p.exId))}</div>` : '';
      return `<article class="rv-prop is-${p.type}" data-i="${i}">
        <div class="rv-prop-top"><span class="rv-tag">${tag}</span><button type="button" class="rv-link" data-why="${esc(p.key)}" aria-expanded="${open}">${open ? 'Skrýt' : 'Proč?'}</button></div>
        <div class="rv-prop-title">${esc(p.title)}</div>${exLine}
        <p class="rv-prop-text">${esc(p.text)}</p>
        <p class="rv-why"${open ? '' : ' hidden'}>${esc(p.why)}</p>
        ${swap}
        <div class="rv-actions">${canApply ? `<button type="button" class="rv-btn is-primary" data-apply="${i}">${p.apply.kind === 'swap' ? (swapOpen === p.key ? 'Zavřít výběr' : 'Vybrat náhradu') : p.apply.kind === 'resplit' ? 'Upravit rozvrh' : 'Použít'}</button>` : ''}<button type="button" class="rv-btn" data-dismiss="${i}">Teď ne</button></div>
      </article>`;
    })
    .join('')}</div>`;
}

function bindCard(card, r) {
  const rerender = () => { card.dataset.sig = ''; ensureCard(); };
  card.querySelectorAll('[data-why]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.why;
    expanded.has(k) ? expanded.delete(k) : expanded.add(k);
    rerender();
  }));
  card.querySelectorAll('[data-dismiss]').forEach((b) => b.addEventListener('click', () => {
    const p = r.proposals[Number(b.dataset.dismiss)];
    const mem = loadMem();
    mem.dismissed[p.key] = Date.now();
    saveMem(mem);
    vibrate(8);
    toast('Dobře, tenhle návrh se 4 týdny neukáže.');
    rerender();
  }));
  card.querySelectorAll('[data-apply]').forEach((b) => b.addEventListener('click', () => {
    const p = r.proposals[Number(b.dataset.apply)];
    vibrate(15);
    if (p.apply.kind === 'swap') { swapOpen = swapOpen === p.key ? null : p.key; return rerender(); }
    if (p.apply.kind === 'resplit') {
      const mem = loadMem();
      mem.dismissed[p.key] = Date.now();
      saveMem(mem);
      window.RepApex?.openSplitBuilder?.();
      return;
    }
    const ok = p.apply.kind === 'deload' ? applyDeload(p) : applySets(p, r.core);
    toast(ok ? (p.apply.kind === 'deload' ? 'Odlehčovací týden začal. Za 7 dní se sestavy samy vrátí.' : 'Hotovo. Změnu můžeš 4 týdny vrátit.') : 'Tohle v sestavách nejde upravit automaticky.');
    rerender();
  }));
  card.querySelectorAll('[data-swap],[data-range]').forEach((b) => b.addEventListener('click', () => {
    const p = r.proposals.find((x) => x.key === swapOpen);
    if (!p) return;
    const ok = applySwap(p, b.dataset.swap, !!b.dataset.range);
    swapOpen = null;
    toast(ok ? 'Cvik upraven ve všech sestavách rozvrhu. Změnu můžeš vrátit.' : 'Cvik není v žádné upravitelné sestavě.');
    rerender();
  }));
  card.querySelectorAll('[data-undo]').forEach((b) => b.addEventListener('click', () => { undo(b.dataset.undo); rerender(); }));
  card.querySelector('[data-act="end-deload"]')?.addEventListener('click', () => {
    endDeloadIfDue(loadMem(), true);
    rerender();
  });
}

// ---- Check-in před tréninkem a bolest kloubu ---------------------------------------------------
const MUSCLE_LABEL = { chest: 'Hrudník', back: 'Záda', shoulders: 'Ramena', biceps: 'Biceps', triceps: 'Triceps', quads: 'Přední stehna', hamstrings: 'Zadní stehna', glutes: 'Hýždě', calves: 'Lýtka' };
const activeKey = (a) => String(a?.start || a?.id || a?.d || '');

function sorenessCandidates(st) {
  const today = new Set();
  for (const e of st.active?.entries || []) for (const m of musclesOf(e.id, e).primary) if (MUSCLE_LABEL[m]) today.add(m);
  const recent = new Set();
  const cut = Date.now() - 5 * DAY;
  for (const w of st.workouts || []) {
    if ((Number(w.start) || 0) < cut) continue;
    for (const e of w.entries || []) for (const m of musclesOf(e.id, e).primary) recent.add(m);
  }
  return [...today].filter((m) => recent.has(m)).slice(0, 4);
}

// RepApex 3.2: dotaz je karta v kartě cviku (pod řádkem plánu), ne plovoucí panel přes sérii.
let ciPanel = null;
function placeCheckin(panel) {
  const card = document.querySelector('#root .workout-swipe-card');
  const anchor = card && (card.querySelector(':scope > .planline') || card.querySelector(':scope > .row'));
  if (!anchor) return false;
  if (panel.previousElementSibling !== anchor) anchor.insertAdjacentElement('afterend', panel);
  return true;
}
function ensureCheckin() {
  const st = S();
  let panel = ciPanel;
  const a = st.active;
  const key = activeKey(a);
  const mem = loadMem();
  const show = appReady() && route() === '/workout' && a && !a.editingWorkoutId && key && !mem.prompted[key] && !(a.entries || []).some((e) => (e.sets || []).some((s) => s.done));
  if (!show) { panel?.remove(); ciPanel = null; return; }
  if (panel) { placeCheckin(panel); return; }
  const ms = sorenessCandidates(st);
  if (!ms.length) { mem.prompted[key] = Date.now(); saveMem(mem); return; }
  const picked = {};
  panel = document.createElement('div');
  panel.id = 'repapex-checkin';
  panel.className = 'repapex-checkin';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Jak bolí svaly z minula');
  const draw = () => {
    panel.innerHTML = `<div class="ci-title">Bolí ještě svaly z minula?</div>
      <div class="ci-sub">Pomůže mi to poznat únavu. Dva ťuky, pak už jen cvičíš.</div>
      ${ms.map((m) => `<div class="ci-row"><span>${esc(MUSCLE_LABEL[m])}</span><div class="ci-seg" role="radiogroup">${[[1, 'Ne'], [2, 'Trochu'], [3, 'Hodně']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${picked[m] === v}" class="${picked[m] === v ? 'is-on' : ''}" data-m="${m}" data-v="${v}">${l}</button>`).join('')}</div></div>`).join('')}
      <div class="ci-actions"><button type="button" class="rv-btn" data-act="skip">Přeskočit</button><button type="button" class="rv-btn is-primary" data-act="save"${Object.keys(picked).length ? '' : ' disabled aria-describedby="ci-save-hint"'}>Uložit</button></div>
      ${Object.keys(picked).length ? '' : '<div class="ci-sub" id="ci-save-hint">Uložit půjde, až vybereš aspoň jeden sval.</div>'}`;
    panel.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { picked[b.dataset.m] = Number(b.dataset.v); vibrate(8); draw(); }));
    panel.querySelector('[data-act="skip"]').addEventListener('click', () => finish(false));
    panel.querySelector('[data-act="save"]').addEventListener('click', () => finish(true));
  };
  const finish = (save) => {
    const m = loadMem();
    m.prompted[key] = Date.now();
    if (save && Object.keys(picked).length) m.checkins.push({ at: Date.now(), muscles: { ...picked } });
    saveMem(m);
    panel.remove();
    ciPanel = null;
    if (save) toast('Díky, zapsáno.');
  };
  draw();
  ciPanel = panel;
  placeCheckin(panel);
}

function ensurePainButton() {
  const st = S();
  const a = st.active;
  const card = route() === '/workout' && a && !a.editingWorkoutId ? document.querySelector('#root .workout-swipe-card') : null;
  document.querySelectorAll('.repapex-pain').forEach((n) => { if (!card || n.parentElement !== card) n.remove(); });
  if (!card) return;
  // Pod řádek progrese (ten je pod návrhem váhy); bez něj pod návrh váhy, nebo pod řádek plánu.
  // 3.6.0: za panel kouče / foto (planline si bere panel kouče — dřív se o místo přetahovaly
  // a tlačítko se překreslovalo pod prstem). Vizuální pořadí řeší CSS order.
  const anchor = card.querySelector(':scope > #rx-m-photo') || card.querySelector(':scope > #repapex-inline-coach')
    || card.querySelector(':scope > .progline') || card.querySelector(':scope > .repapex-hud') || card.querySelector(':scope > .planline');
  if (!anchor) return;
  const idx = Math.min(Number(a.cur) || 0, (a.entries || []).length - 1);
  const entry = a.entries?.[idx];
  if (!entry) return;
  const mem = loadMem();
  const key = activeKey(a);
  const logged = (mem.pain[entry.id] || []).find((p) => p.w === key);
  let el = card.querySelector(':scope > .repapex-pain');
  // Otevřená nabídka „Jak moc?“ je součástí podpisu, jinak by ji překreslení
  // buď nechalo viset bez cesty zpět, nebo ji při každém schedule() zavřelo.
  const open = !logged && el?.dataset.open === '1' && el?.dataset.for === entry.id;
  const sig = `${entry.id}|${logged?.level || 0}|${open ? 'open' : 'closed'}`;
  if (el && el.dataset.sig === sig && el.previousElementSibling === anchor) return;
  if (!el) { el = document.createElement('div'); el.className = 'repapex-pain'; }
  if (el.previousElementSibling !== anchor) anchor.insertAdjacentElement('afterend', el);
  el.dataset.sig = sig;
  el.dataset.open = open ? '1' : '';
  el.dataset.for = entry.id;
  el.innerHTML = logged
    ? `<span>Bolest kloubu zapsána (${logged.level === 3 ? 'silná' : 'mírná'}).</span><button type="button" class="rv-link" data-pain="0">Zrušit</button>`
    : open
      ? `<button type="button" class="rv-link rx-tool-pill" data-close="1" aria-expanded="true" aria-label="Sbalit nabídku bolesti kloubu">🦴 Kloub ▴</button><span>Jak moc?</span><button type="button" class="rv-btn" data-pain="2">Mírně</button><button type="button" class="rv-btn" data-pain="3">Silně</button>`
      : `<button type="button" class="rv-link rx-tool-pill" data-open="1" aria-expanded="false" aria-label="Bolí kloub u tohohle cviku?">🦴 Kloub</button>`;
  el.querySelector('[data-open]')?.addEventListener('click', () => {
    el.dataset.open = '1';
    el.dataset.sig = '';
    ensurePainButton();
  });
  // Opakované kliknutí nabídku jen sbalí zpátky, nic se nezapisuje.
  el.querySelector('[data-close]')?.addEventListener('click', () => {
    el.dataset.open = '';
    el.dataset.sig = '';
    ensurePainButton();
  });
  const bindPain = () => el.querySelectorAll('[data-pain]').forEach((b) => b.addEventListener('click', () => {
    const lv = Number(b.dataset.pain);
    const m = loadMem();
    m.pain[entry.id] = (m.pain[entry.id] || []).filter((p) => p.w !== key);
    if (lv) m.pain[entry.id].push({ at: Date.now(), level: lv, w: key });
    saveMem(m);
    vibrate(10);
    if (lv) toast(lv === 3 ? 'Zapsáno. Silná bolest = cvik dnes vynech nebo uber váhu.' : 'Zapsáno. Když se to zopakuje, navrhnu náhradu.');
    el.dataset.open = '';
    el.dataset.sig = '';
    ensurePainButton();
  }));
  bindPain();
}

// ---- Plánování bez observeru -------------------------------------------------------------------
let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    try {
      ensureCard();
      ensureCheckin();
      ensurePainButton();
    } catch (e) {
      console.warn('RepApex hodnocení plánu', e);
    }
  });
}
store.subscribe(schedule);
window.addEventListener('hashchange', () => setTimeout(schedule, 60));
// Swipe mezi cviky nemusí měnit store – po dotyku/kliknutí ještě jednou zkontrolujeme kartu cviku.
document.addEventListener('click', () => setTimeout(schedule, 80), true);
document.addEventListener('touchend', () => setTimeout(schedule, 250), { capture: true, passive: true });
setTimeout(schedule, 400);

window.RepApexReview = { compute: () => compute(true), mem: loadMem, refresh: () => { resultKey = ''; schedule(); } };
