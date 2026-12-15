/*
 * RepApex v2 · Nabídka „Plány“
 * Dřív vedly k plánům čtyři různé vstupy (karta „Tréninkové plány z PDF“, plovoucí „Najdi split“,
 * „Moje tréninky“, „Programy A/B/C/D“) – působilo to jako několik aplikací v jedné.
 * Teď je jeden vstup: bublina „Plány“ nad spodní lištou → spodní panel:
 *   1. Pokračuj v plánu – další trénink aktivního plánu, „Začít trénink“ (náhled s volbou back-off → Zahájit).
 *   2. Moje plány – další naimportované/zahájené plány s postupem.
 *   3. Najít nový plán – katalog a import PDF/JSON, programy, Najdi split.
 *   4. Přehled – kalendář a historie, kontrola týdenního plánu.
 * Staré vstupy zůstávají v DOM (jiné doplňky na ně spoléhají), jen jsou skryté (CSS).
 */
import { r as store } from '../assets/useStore-DndfNqgN.js';

const ROUTES = new Set(['', '/', '/home', '/plan', '/workout', '/routines', '/stats', '/library', '/muscles']);
let fab = null;
let sheet = null;
let lastFocus = null;

const route = () => (location.hash.replace(/^#!?/, '') || '/').split('?')[0];
const core = () => globalThis.OpenGymProgramsCore;
const programs = () => window.OpenGymPrograms;
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

function overlayOpen() {
  return !!document.querySelector('.ogp-overlay, .th-overlay, .rx-unified-overlay, #repapex-split-modal, .sheet, .oga-overlay');
}

function syncFab() {
  // RepApex 3.1: Plány jsou tlačítko v hlavičce (src/repapex-nav.js), ne plovoucí bublina.
  if (window.RepApexNav) { fab?.remove(); fab = null; return; }
  const S = store.getState().S;
  const st = store.getState();
  // Jen v hotové aplikaci: ne na úvodní obrazovce, onboardingu ani v prohlídce.
  const ready = !!(st.ready && (st.user || st.isGuest?.()) && !st.needsMobileOnboarding && !st.permSteps && !st.tourSandbox);
  const show = ready && !!S && !S.active && ROUTES.has(route()) && !sheet && !overlayOpen();
  if (!fab) {
    fab = el('button', 'repapex-plans-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Plány: pokračovat v plánu, vybrat nebo importovat plán');
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h10M4 17.5h7" /><circle cx="18" cy="16.5" r="3.2" /></svg><span>Plány</span>';
    fab.addEventListener('click', openSheet);
    document.body.appendChild(fab);
  }
  fab.hidden = !show;
}

function weekOf(plan, sid) {
  for (const w of plan.weeks || []) if ((w.sessions || []).some((s) => s.id === sid)) return w;
  return null;
}

async function planSummaries() {
  const S = store.getState().S;
  const meta = core()?.metadata?.(S);
  const ids = Object.keys(meta?.installed || {});
  const out = [];
  for (const id of ids) {
    try {
      const plan = await programs().load(id);
      const pr = programs().progress(plan);
      const w = pr.next ? weekOf(plan, pr.next.id) : null;
      const touched = meta.installed[id]?.installedAt || meta.installed[id]?.updatedAt || 0;
      out.push({ id, plan, title: plan.title || id, completed: pr.completed || 0, total: pr.total || 0, next: pr.next || null, week: w, touched, selected: meta.selectedId === id });
    } catch (err) {
      console.warn('RepApex Plány', id, err);
    }
  }
  // Aktivní = zvolený v okně plánů, jinak rozcvičený a nedokončený, jinak naposledy přidaný.
  out.sort((a, b) => (b.selected - a.selected) || ((b.completed > 0 && b.next ? 1 : 0) - (a.completed > 0 && a.next ? 1 : 0)) || (b.touched - a.touched));
  return out;
}

function closeSheet() {
  if (!sheet) return;
  const s = sheet;
  sheet = null;
  s.classList.remove('is-open');
  setTimeout(() => s.remove(), 220);
  document.body.style.overflow = '';
  lastFocus?.focus?.();
  syncFab();
}

function go(fn) {
  closeSheet();
  setTimeout(() => {
    try { fn(); } catch (err) { console.error(err); }
  }, 60);
}

function row(icon, title, sub, onClick) {
  const b = el('button', 'repapex-ph-row');
  b.type = 'button';
  b.innerHTML = `<span class="repapex-ph-ic" aria-hidden="true">${icon}</span><span class="repapex-ph-rt"><b></b><small></small></span><span class="repapex-ph-chev" aria-hidden="true">›</span>`;
  b.querySelector('b').textContent = title;
  b.querySelector('small').textContent = sub;
  b.addEventListener('click', onClick);
  return b;
}

const ICON = {
  catalog: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13.5v6M13.5 16.5h6"/></svg>',
  prog: '<svg viewBox="0 0 24 24"><path d="M3 12h2.5M18.5 12H21M6.5 8v8M9.5 9.5v5M17.5 8v8M14.5 9.5v5M9.5 12h5"/></svg>',
  food: '<svg viewBox="0 0 24 24"><path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v6M9 3v6M17 3c-2 2-2.5 5-2.5 8h2.5v10"/></svg>',
  split: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.8"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 15h4"/></svg>',
};

function progressBar(done, total) {
  const wrap = el('div', 'repapex-ph-bar');
  wrap.setAttribute('role', 'progressbar');
  wrap.setAttribute('aria-valuemin', '0');
  wrap.setAttribute('aria-valuemax', String(total));
  wrap.setAttribute('aria-valuenow', String(done));
  const fill = el('i');
  fill.style.width = total ? `${Math.round((done / total) * 100)}%` : '0%';
  wrap.appendChild(fill);
  return wrap;
}

function shortTitle(t) {
  return String(t || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

async function openSheet() {
  if (sheet) return;
  lastFocus = document.activeElement;
  sheet = el('div', 'repapex-ph');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'Plány');
  const panel = el('section', 'repapex-ph-panel');
  const grab = el('div', 'repapex-ph-grab');
  const head = el('header', 'repapex-ph-head');
  head.append(el('h2', null, 'Plány'));
  const x = el('button', 'repapex-ph-x');
  x.type = 'button';
  x.setAttribute('aria-label', 'Zavřít');
  x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  x.addEventListener('click', closeSheet);
  head.append(x);
  const body = el('div', 'repapex-ph-body');
  body.append(el('p', 'repapex-ph-loading', 'Načítám plány…'));
  panel.append(grab, head, body);
  sheet.append(panel);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  document.body.appendChild(sheet);
  document.body.style.overflow = 'hidden';
  syncFab();
  requestAnimationFrame(() => sheet?.classList.add('is-open'));
  x.focus();

  let plans = [];
  try { plans = programs() ? await planSummaries() : []; } catch (err) { console.warn(err); }
  if (!sheet) return;
  body.textContent = '';

  const active = plans.find((p) => p.next);
  if (active) {
    const card = el('article', 'repapex-ph-hero');
    const top = el('div', 'repapex-ph-hero-top');
    top.append(el('span', 'repapex-ph-kicker', 'Pokračuj v plánu'), el('span', 'repapex-ph-count', `${active.completed} z ${active.total}`));
    const title = el('h3', null, shortTitle(active.title));
    const nextLine = el('p', 'repapex-ph-next');
    const wk = active.week ? (active.week.label || active.week.title || `Týden ${active.week.number}`) : '';
    nextLine.innerHTML = '<small></small><b></b>';
    nextLine.querySelector('small').textContent = wk ? `Další trénink · ${wk}` : 'Další trénink';
    nextLine.querySelector('b').textContent = active.next.title || active.next.name || '';
    const actions = el('div', 'repapex-ph-actions');
    const start = el('button', 'repapex-ph-primary', 'Začít trénink');
    start.type = 'button';
    start.addEventListener('click', () => go(() => programs().startSession(active.id, active.next.id)));
    const all = el('button', 'repapex-ph-secondary', 'Celý plán');
    all.type = 'button';
    all.addEventListener('click', () => go(() => programs().showPlan(active.id)));
    actions.append(all, start);
    card.append(top, title, progressBar(active.completed, active.total), nextLine, actions);
    body.append(card);
  }

  const others = plans.filter((p) => p !== active);
  if (others.length) {
    body.append(el('h4', 'repapex-ph-sec', active ? 'Další plány' : 'Moje plány'));
    const list = el('div', 'repapex-ph-group');
    for (const p of others) {
      const sub = p.next ? `${p.completed} z ${p.total} tréninků` : `Dokončeno · ${p.total} tréninků`;
      list.append(row(ICON.plan, shortTitle(p.title), sub, () => go(() => programs().showPlan(p.id))));
    }
    body.append(list);
  }

  body.append(el('h4', 'repapex-ph-sec', active ? 'Najít nový plán' : 'Začni s plánem'));
  const find = el('div', 'repapex-ph-group');
  find.append(
    row(ICON.catalog, 'Katalog a import', 'Hotové plány nebo vlastní soubor PDF / JSON', () => go(() => programs().open())),
    row(ICON.prog, 'Programy A/B/C/D', 'Ověřené rozpisy na 3–4 dny v týdnu', () => go(() => window.RepApex?.openProgramLauncher?.())),
    row(ICON.split, 'Najdi split', 'Pár otázek a sestavím rozpis na míru', () => go(() => window.RepApex?.openSplitBuilder?.())),
  );
  body.append(find);

  body.append(el('h4', 'repapex-ph-sec', 'Přehled'));
  const misc = el('div', 'repapex-ph-group');
  // Moje tréninky mají vlastní záložku ve spodní liště (repapex-nav.js); řádek jen tam, kde lišta chybí.
  if (!window.RepApexNav) misc.append(row(ICON.cal, 'Moje tréninky', 'Dnešek, kalendář, historie, sestavy, kouč, cíle a záloha', () => go(() => (window.RepApexNav?.openTrainings ? window.RepApexNav.openTrainings() : window.OpenGymTrainingHub?.open?.()))));
  if (window.RepApexNutrition?.open) misc.append(row(ICON.food, 'Výživa', 'Kalorie, makra, trend váhy a doplňky', () => go(() => window.RepApexNutrition.open('overview'))));
  if (window.OpenGymPlanCheck?.open) misc.append(row(ICON.check, 'Kontrola týdne', 'Objem na partie a vyváženost rozpisu', () => go(() => window.OpenGymPlanCheck.open())));
  body.append(misc);
}

let queued = false;
const schedule = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; syncFab(); });
};
new MutationObserver(schedule).observe(document.body, { childList: true });
window.addEventListener('hashchange', schedule);
store.subscribe(schedule);
schedule();
window.RepApexPlans = { open: openSheet, close: closeSheet };
