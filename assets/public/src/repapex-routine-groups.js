/*
 * RepApex v2 · Oddělovače skupin v seznamu sestav
 * Sestavy z různých zdrojů (plán z PDF/JSON, program z „Programy A/B/C/D“, „Najdi split“,
 * chytrý split, vlastní) byly v jednom dlouhém seznamu. Před první sestavu každé skupiny
 * vložíme nadpis s názvem skupiny a počtem sestav. Pořadí sestav se nemění.
 * Řádky seznamu patří Reactu – vkládáme jen vlastní nadpisy (.repapex-group-h) a při každé
 * změně je přepočítáme.
 */
import { r as store } from '../assets/useStore-DndfNqgN.js';

const LETTER = /^(.+?)\s+([A-Z])(?:\b|$)/;
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function family(name) {
  const n = norm(name);
  if (/^(upper|lower|horni|dolni)\b/.test(n)) return 'Upper / Lower';
  if (/^(push|pull|legs|tlak|tah|nohy)\b/.test(n)) return 'Push / Pull / Legs';
  if (/^full ?body\b/.test(n)) return 'Full body';
  return '';
}

function lettersLabel(names) {
  const parts = names.map((n) => LETTER.exec(String(n).replace(/\s*\(.*$/, '').trim()));
  if (!parts.length || parts.some((m) => !m)) return '';
  const prefix = parts[0][1];
  if (parts.some((m) => m[1] !== prefix)) return '';
  const letters = [...new Set(parts.map((m) => m[2]))].sort();
  return `${prefix} ${letters.length > 2 ? letters[0] + '–' + letters.at(-1) : letters.join(' · ')}`;
}

function planTitle(S, r) {
  const id = r.pdf.planId;
  const p = S.pdfPrograms?.customPlans?.[id];
  return p?.title || String(r.name || '').split(' · Týden')[0] || id;
}

function groupOf(S, r) {
  if (r?.pdf?.planId) return { key: 'pdf:' + r.pdf.planId, label: planTitle(S, r), kind: 'Plán' };
  if (r?.repapex?.program) return { key: 'prog:' + r.repapex.program, label: String(r.name || '').split(' · ')[0], kind: 'Program' };
  if (r?.repapex?.split) return { key: 'split:' + r.repapex.split, label: r.repapex.split, kind: 'Najdi split' };
  const smart = /^smart-routine-(\d+)-\d+$/.exec(r?.id || '');
  if (smart) return { key: 'smart:' + smart[1], label: '', kind: 'Split' };
  if (/^pdf-routine-/.test(r?.id || '')) return { key: 'pdfimp', label: 'Import z PDF', kind: '' };
  const fam = family(r?.name);
  if (fam) return { key: 'fam:' + fam, label: fam, kind: '' };
  return { key: 'own', label: 'Vlastní sestavy', kind: '' };
}

function groupsFor(S) {
  const routines = S?.routines || [];
  const byId = new Map();
  const groups = new Map();
  for (const r of routines) {
    const g = groupOf(S, r);
    if (!groups.has(g.key)) groups.set(g.key, { ...g, names: [], count: 0 });
    const G = groups.get(g.key);
    G.names.push(r.name);
    G.count += 1;
    byId.set(r.id, G);
  }
  for (const G of groups.values()) if (!G.label) G.label = lettersLabel(G.names) || 'Split';
  return { byId, groups };
}

const czCount = (n) => `${n} ${n === 1 ? 'sestava' : n < 5 ? 'sestavy' : 'sestav'}`;

function decorate() {
  const S = store.getState().S;
  const { byId, groups } = groupsFor(S);
  const routines = S?.routines || [];
  const lists = [...document.querySelectorAll('.routine-list'), ...document.querySelectorAll('#root .narrow > .list')];
  for (const list of new Set(lists)) {
    const kids = [...list.children].filter((c) => !c.classList.contains('repapex-group-h'));
    let rows = kids.filter((c) => c.querySelector('[data-routine-id]'));
    let idOf = (row) => row.querySelector('[data-routine-id]').dataset.routineId;
    if (!rows.length) {
      // Seznam bez id (stránka Spustit): řádky jdou ve stejném pořadí jako sestavy → párujeme podle pořadí a názvu.
      const title = (c) => (c.querySelector('.tt')?.dataset.ogpOriginal || c.querySelector('.tt')?.textContent || '').trim();
      if (kids.length !== routines.length || kids.some((c, i) => title(c) !== String(routines[i].name).trim())) continue;
      rows = kids;
      idOf = (row) => routines[kids.indexOf(row)].id;
    }
    const plan = [];
    let last = null;
    for (const row of rows) {
      const G = byId.get(idOf(row));
      if (G && G !== last) plan.push({ row, G });
      last = G || last;
    }
    const show = groups.size > 1 && plan.length > 1;
    const sig = show ? plan.map((p) => p.G.key + ':' + p.G.count).join('|') : '';
    const existing = [...list.querySelectorAll(':scope > .repapex-group-h')];
    const okOrder = show && existing.length === plan.length && existing.every((h, i) => h.nextElementSibling === plan[i].row);
    if (list.dataset.rxGroups === sig && (okOrder || !show)) continue;
    existing.forEach((h) => h.remove());
    list.dataset.rxGroups = sig;
    if (!show) continue;
    for (const { row, G } of plan) {
      const h = document.createElement('div');
      h.className = 'repapex-group-h';
      h.setAttribute('role', 'heading');
      h.setAttribute('aria-level', '3');
      const meta = [G.kind, czCount(G.count)].filter(Boolean).join(' · ');
      h.innerHTML = '<span class="repapex-group-t"></span><span class="repapex-group-m"></span>';
      h.firstChild.textContent = G.label;
      h.lastChild.textContent = meta;
      list.insertBefore(h, row);
    }
  }
}

let queued = false;
const schedule = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    try { decorate(); } catch (err) { console.warn('RepApex groups', err); }
  });
};

new MutationObserver((muts) => {
  if (muts.every((m) => [...m.addedNodes, ...m.removedNodes].every((n) => n.nodeType === 1 && n.classList?.contains('repapex-group-h')))) return;
  schedule();
}).observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
store.subscribe(schedule);
schedule();
