import { store, onDomChange } from './repapex-bridge.js';
import { _ as scheduledRoutineIds } from '../assets/history-DWeH8PVt.js';
import { daysFromTitles } from './repapex-plan-days-core.js';

/* RepApex 3.5 – tréninkové dny plánu (inspirace Iron Doctrine: „rozlož si tréninky do týdne").
 *
 * Plán z katalogu nemá pevné dny: „Co dnes?" dřív nabízel další trénink každý den.
 * Tady si u plánu zvolíš dny v týdnu (Po–Ne). Uloženo aditivně v S.repapexPlanDays:
 *   { [planId]: { days: [1..7] (1 = pondělí), title } }
 * Pořadí tréninků dál určuje plán (další den plánu podle historie), dny jen říkají KDY.
 *
 * Používají to:
 *  - opengym-addons.js: „Co dnes?" ve dnech mimo plán ukáže den odpočinku, týdenní pás tečky,
 *  - opengym-finish-extra.js: rekapitulace „Příště",
 *  - tady: záložka Plán ukáže tréninkové dny plánu místo „Den odpočinku“,
 *  - tady: připomínka tréninkového dne (jen v nativní aplikaci, jen když je zapnutá
 *    Nastavení → Připomenutí → Připomínka tréninkového dne a oznámení jsou povolená).
 */

const DAY_LABELS = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
const DAY_NAMES = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
const DEFAULT_DAYS = { 1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [1, 2, 3, 4, 5, 6, 7] };
const REMINDER_BASE_ID = 7100;
const REMINDER_DAYS = 14;

const state = () => store.getState().S;
const isoWd = (d) => ((d.getDay() + 6) % 7) + 1;
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return x; };

function entryOf(S, planId) {
  const e = S && S.repapexPlanDays && S.repapexPlanDays[planId];
  return e && Array.isArray(e.days) && e.days.length ? e : null;
}
function daysOf(S, planId) { return entryOf(S, planId)?.days || null; }
function currentPlanId(S) {
  try { return window.RepApexPlanPickerCore?.currentPlan(S)?.planId || null; } catch { return null; }
}
function currentPlanDays(S) {
  const id = currentPlanId(S);
  const e = id && entryOf(S, id);
  return e ? { planId: id, days: e.days, title: e.title || '' } : null;
}
function nextTrainingDate(S, from = new Date(), includeToday = false) {
  const c = currentPlanDays(S);
  if (!c) return null;
  for (let i = includeToday ? 0 : 1; i <= 7; i++) {
    const d = addDays(from, i);
    if (c.days.includes(isoWd(d))) return d;
  }
  return null;
}
function dayLabel(date, today = new Date()) {
  if (!date) return '';
  const diff = Math.round((addDays(date, 0) - addDays(today, 0)) / 86400000);
  if (diff === 0) return 'dnes';
  if (diff === 1) return 'zítra';
  return DAY_NAMES[isoWd(date) - 1] + ' ' + date.getDate() + '. ' + (date.getMonth() + 1) + '.';
}
function setDays(planId, days, title) {
  store.getState().update((d) => {
    const all = { ...(d.repapexPlanDays || {}) };
    if (days.length) all[planId] = { days: [...new Set(days)].sort((a, b) => a - b), title: title || all[planId]?.title || '' };
    else delete all[planId];
    d.repapexPlanDays = all;
  });
  store.getState().saveNow?.();
}

window.RepApexPlanDays = { daysOf, currentPlanDays, nextTrainingDate, dayLabel, isoWd, DAY_LABELS };

/* ---------- Volba dnů v detailu plánu ---------- */

const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
const perWeekCache = new Map();
const titleDaysCache = new Map(); // dny, které plán uvádí přímo v názvech tréninků

function detailPlanId(card) {
  const src = card.querySelector('.ogp-cover-frame--detail img')?.getAttribute('src') || '';
  const m = src.match(/program-covers\/([^./?]+)\./);
  if (m) return m[1];
  const title = document.querySelector('.ogp-overlay .ogp-panel > header h1')?.textContent.trim();
  const custom = Object.values(state()?.pdfPrograms?.customPlans || {});
  return custom.find((p) => p && p.title === title)?.id || null;
}
function sessionsPerWeek(planId) {
  if (perWeekCache.has(planId)) return perWeekCache.get(planId);
  perWeekCache.set(planId, null);
  Promise.resolve(window.OpenGymPrograms?.load?.(planId)).then((plan) => {
    const sessions = plan?.weeks?.[0]?.sessions || [];
    const n = sessions.length || null;
    titleDaysCache.set(planId, daysFromTitles(sessions.map((x) => x?.title)));
    perWeekCache.set(planId, n && n <= 7 ? n : null);
    syncDetail();
  }).catch(() => {});
  return null;
}
function pluralTrainings(n) { return n === 1 ? 'trénink' : n >= 2 && n <= 4 ? 'tréninky' : 'tréninků'; }

function renderDays(box, planId, title) {
  const S = state();
  const saved = daysOf(S, planId) || [];
  const perWeek = sessionsPerWeek(planId);
  const sig = planId + '|' + saved.join(',') + '|' + perWeek;
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.replaceChildren();
  const head = el('div', undefined, 'rx-pd-head');
  head.append(el('strong', 'Tréninkové dny'));
  if (perWeek) head.append(el('span', perWeek + ' ' + pluralTrainings(perWeek) + ' týdně', 'rx-pd-count'));
  const row = el('div', undefined, 'rx-pd-days');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Tréninkové dny v týdnu');
  DAY_LABELS.forEach((label, i) => {
    const wd = i + 1;
    const on = saved.includes(wd);
    const b = el('button', label, 'rx-pd-day' + (on ? ' is-on' : ''));
    b.type = 'button';
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', DAY_NAMES[i] + (on ? ', tréninkový den' : ''));
    b.onclick = () => {
      const next = on ? saved.filter((d) => d !== wd) : [...saved, wd];
      setDays(planId, next, title);
      syncDetail();
    };
    row.append(b);
  });
  box.append(head, row);
  if (!saved.length) {
    const sugg = titleDaysCache.get(planId) || (perWeek && DEFAULT_DAYS[perWeek]);
    const note = el('p', 'Vyber dny, kdy budeš trénovat. V ostatní dny ti „Co dnes?" ukáže odpočinek a připomínka nepřijde.', 'rx-pd-note');
    box.append(note);
    if (sugg) {
      const use = el('button', 'Použít ' + sugg.map((d) => DAY_LABELS[d - 1]).join(', '), 'rx-pd-suggest');
      use.type = 'button';
      use.onclick = () => { setDays(planId, sugg, title); syncDetail(); };
      box.append(use);
    }
    return;
  }
  let text = 'Trénuješ ' + saved.map((d) => DAY_LABELS[d - 1]).join(', ') + '. Tréninky jdou dál v pořadí plánu, ostatní dny jsou odpočinek.';
  if (perWeek && saved.length < perWeek) text += ' Plán má ' + perWeek + ' ' + pluralTrainings(perWeek) + ' týdně, takže se protáhne.';
  box.append(el('p', text, 'rx-pd-note'));
}

function syncDetail() {
  const pin = document.querySelector('.ogp-overlay .ogp-pin-plan');
  if (!pin) return;
  const card = pin.closest('section.ogp-card');
  const planId = card && detailPlanId(card);
  if (!planId) return;
  let box = card.querySelector(':scope > .rx-plan-days');
  if (!box) {
    box = el('div', undefined, 'rx-plan-days');
    pin.after(box);
  }
  const title = document.querySelector('.ogp-overlay .ogp-panel > header h1')?.textContent.trim() || '';
  renderDays(box, planId, title);
}

/* ---------- Záložka Plán: tréninkové dny plánu z katalogu ----------
 * Rozvrh základní aplikace o dnech plánu neví a psal „Den odpočinku“ i tam, kde Domov ukazoval trénink.
 * Texty vykreslené Reactem jen schováme (CSS třídou řádku) a vedle přidáme vlastní; den s ručně
 * naplánovanou sestavou necháváme beze změny. */
function syncPlanTab() {
  const rows = document.querySelectorAll('#root .plan-week .plan-day[data-day]');
  if (!rows.length) return;
  const S = state();
  const c = currentPlanDays(S);
  const now = new Date();
  const doneToday = (S?.workouts || []).some((w) => w && w.d === isoDay(now));
  const next = c && nextTrainingDate(S, now, !doneToday);
  let session = null;
  try { session = next ? window.RepApexToday?.nextPlanSession?.() : null; } catch {}
  const planName = String(c?.title || '').split('·')[0].trim();
  for (const row of rows) {
    const wd = Number(row.dataset.day) || 7; // neděle může být 0 i 7
    const on = !!c && c.days.includes(wd) && !!row.querySelector('.lrow-i.rest');
    let box = row.querySelector('.rx-plan-day-text');
    if (row.classList.contains('rx-plan-on') !== on) row.classList.toggle('rx-plan-on', on);
    const name = DAY_NAMES[wd - 1].charAt(0).toUpperCase() + DAY_NAMES[wd - 1].slice(1);
    if (!on) {
      if (box) { box.remove(); row.setAttribute('aria-label', name); }
      continue;
    }
    const isNext = !!next && !!session && session.planId === c.planId && isoWd(next) === wd;
    const short = isNext ? (window.RepApexShortName?.((session.planTitle || '') + ' · ' + session.title)?.title || session.title) : '';
    const title = isNext ? short : 'Trénink podle plánu';
    const sub = [planName, isNext ? dayLabel(next, now) : ''].filter(Boolean).join(' · ');
    if (!box) {
      box = el('div', undefined, 'rx-plan-day-text');
      box.append(el('div', '', 'rx-plan-day-t'), el('div', '', 'rx-plan-day-s'));
      row.querySelector('.grow')?.append(box);
    }
    if (box.firstChild.textContent !== title) box.firstChild.textContent = title;
    if (box.lastChild.textContent !== sub) box.lastChild.textContent = sub;
    const label = name + ', ' + title + (sub ? ', ' + sub : '');
    if (row.getAttribute('aria-label') !== label) row.setAttribute('aria-label', label);
  }
}

/* ---------- Připomínka tréninkového dne pro plán z katalogu ---------- */

let reminderSig = '';
let reminderBusy = false;
let reminderPending = false;
async function syncReminders() {
  if (reminderBusy) { reminderPending = true; return; }
  const cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return;
  const S = state();
  const rem = S?.reminder || {};
  const c = rem.on ? currentPlanDays(S) : null;
  const [hh, mm] = String(rem.time || '08:00').split(':').map(Number);
  const now = new Date();
  const items = [];
  if (c && Number.isFinite(hh)) {
    for (let i = 0; i < REMINDER_DAYS; i++) {
      const d = addDays(now, i);
      if (!c.days.includes(isoWd(d))) continue;
      const iso = isoDay(d);
      if ((S.workouts || []).some((w) => w && w.d === iso)) continue;
      // Den s naplánovanou sestavou už připomíná základní aplikace — bez zdvojení.
      let base = 0;
      try { base = scheduledRoutineIds(S, iso).length; } catch {}
      if (base) continue;
      const at = new Date(d); at.setHours(hh, mm || 0, 0, 0);
      if (at <= now) continue;
      items.push({ id: REMINDER_BASE_ID + i, at: at.getTime() });
    }
  }
  const title = c?.title || 'tvého plánu';
  const sig = JSON.stringify([title, items]);
  if (sig === reminderSig) return;
  reminderBusy = true;
  try {
    const { LocalNotifications } = await import('../assets/esm-DNqKIwsu.js');
    const perm = await LocalNotifications.checkPermissions();
    const ours = Array.from({ length: REMINDER_DAYS }, (_, i) => ({ id: REMINDER_BASE_ID + i }));
    await LocalNotifications.cancel({ notifications: ours }).catch(() => {});
    if (items.length && perm?.display === 'granted') {
      await LocalNotifications.schedule({
        notifications: items.map((x) => ({
          id: x.id,
          title: 'Tréninkový den',
          body: 'Dnes máš v plánu trénink: ' + title + '. Jdeme na to!',
          schedule: { at: new Date(x.at), allowWhileIdle: true },
          extra: { repapexPlanDay: true },
        })),
      });
    }
    reminderSig = sig;
  } catch {
    /* Bez pluginu (web) nebo bez oprávnění se nic neděje. */
  } finally {
    reminderBusy = false;
    if (reminderPending) { reminderPending = false; setTimeout(syncReminders, 0); }
  }
}

/* ---------- Nastavení: stav upozornění při zamčeném telefonu a připomínky ---------- */

function findText(root, text) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim() === text) return n.parentElement;
  return null;
}
const isNative = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
let permState = null; // 'granted' | 'denied' | 'prompt' | 'web'
let permAsked = false;
async function readPerm(force) {
  if (permState && !force) return permState;
  if (!isNative()) return (permState = 'web');
  try {
    const { LocalNotifications } = await import('../assets/esm-DNqKIwsu.js');
    permState = (await LocalNotifications.checkPermissions()).display || 'prompt';
  } catch { permState = 'prompt'; }
  return permState;
}
async function askPerm() {
  try {
    const { LocalNotifications } = await import('../assets/esm-DNqKIwsu.js');
    const r = await LocalNotifications.requestPermissions();
    permState = r.display || 'prompt';
    if (permState === 'granted') { try { localStorage.setItem('gym_rest_notif_asked', 'granted'); } catch {} }
  } catch {}
  permAsked = true;
  syncSettings(true);
}
function lockCard(host) {
  let box = document.getElementById('rx-lock-alert');
  if (!box) { box = el('div', undefined, 'rx-lock-alert'); box.id = 'rx-lock-alert'; host.append(box); }
  const st = permState || 'prompt';
  const sig = st + '|' + permAsked;
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.replaceChildren();
  const head = el('div', undefined, 'rx-lock-head');
  head.append(el('strong', 'Konec pauzy při zhasnutém displeji'));
  const badge = el('span', st === 'granted' ? 'Zapnuto' : st === 'web' ? 'V aplikaci' : 'Vypnuto', 'rx-lock-badge' + (st === 'granted' ? ' is-on' : ''));
  head.append(badge);
  box.append(head);
  let text;
  if (st === 'granted') text = 'Po každé sérii běží odpočet i na zamčené obrazovce. Na konci pauzy telefon zazvoní a zavibruje, i když je v kapse.';
  else if (st === 'web') text = 'V telefonu (aplikace RepAPEX) běží odpočet i na zamčené obrazovce a na konci pauzy telefon zazvoní a zavibruje. V prohlížeči upozorní jen otevřená stránka.';
  else if (st === 'denied') text = 'Oznámení jsou pro RepAPEX zakázaná, takže se zhasnutým displejem konec pauzy neuslyšíš. Povol je v Nastavení telefonu → Aplikace → RepAPEX → Oznámení.';
  else text = 'Aby tě telefon upozornil na konec pauzy i se zhasnutým displejem, potřebuje RepAPEX povolená oznámení.';
  box.append(el('p', text, 'rx-lock-note'));
  if (st === 'prompt' || (st === 'denied' && !permAsked)) {
    const b = el('button', 'Povolit upozornění', 'rx-lock-btn');
    b.type = 'button';
    b.onclick = askPerm;
    box.append(b);
  }
}
function reminderNote(row) {
  let note = document.getElementById('rx-rem-note');
  const S = state();
  const c = currentPlanDays(S);
  const on = !!S?.reminder?.on;
  let text;
  if (c) text = (on ? 'Připomenu ti trénink jen v tréninkové dny plánu: ' : 'Po zapnutí připomenu trénink jen v tréninkové dny plánu: ')
    + c.days.map((d) => DAY_LABELS[d - 1]).join(', ') + (on ? ' v ' + (S.reminder.time || '08:00') : '') + '. Dny změníš v detailu plánu.';
  else text = 'Připomínka přijde jen ve dny, kdy máš trénink v plánu. U plánu z katalogu si dny nastavíš v detailu plánu → Tréninkové dny.';
  if (!note) { note = el('p', undefined, 'rx-rem-note'); note.id = 'rx-rem-note'; row.after(note); }
  if (note.textContent !== text) note.textContent = text;
}
function syncSettings(force) {
  const root = document.querySelector('#root');
  if (!root || !String(location.hash).includes('settings')) return;
  const restHead = findText(root, 'Při skončení pauzy');
  if (restHead) {
    const group = restHead.closest('section, .group, .card, ul, div');
    const host = group?.parentElement;
    if (host) {
      if (!permState || force) readPerm(force).then(() => { const h = findText(document.querySelector('#root'), 'Při skončení pauzy'); const g = h?.closest('section, .group, .card, ul, div'); if (g?.parentElement) lockCard(g.parentElement); });
      else lockCard(host);
    }
  }
  const remTitle = findText(root, 'Připomínka tréninkového dne');
  if (remTitle) {
    const row = remTitle.closest('button, a, li, [role=button], .row') || remTitle.parentElement;
    if (row) reminderNote(row);
  }
}

let frame = 0;
function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame = 0; syncDetail(); try { syncPlanTab(); } catch (e) { console.error('[RepApex] záložka Plán', e); } try { syncSettings(false); } catch {} });
}
onDomChange(schedule);
let remTimer = 0;
store.subscribe(() => { schedule(); clearTimeout(remTimer); remTimer = setTimeout(syncReminders, 1500); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { reminderSig = ''; syncReminders(); permState = null; document.getElementById('rx-lock-alert')?.removeAttribute('data-sig'); schedule(); } });
setTimeout(syncReminders, 3000);
schedule();
