import { store } from './repapex-bridge.js';

/* RepApex 3.5.8 – drobné úpravy obrazovek z revize (domov, trénink, statistiky, kalendář).
 *
 * Obrazovky vykresluje základní aplikace (React), tady jen doplňujeme texty, popisky
 * a atributy, které React nespravuje. Žádná data se tu nemění.
 *  - Domov: pod „Co dnes?“ a Koučem jen tlačítko „Další přehledy“ (ostatní karty sbalené).
 *  - Trénink: v hlavičce název dne místo dlouhého názvu plánu; „0 kg“ → „Objem 0 kg“.
 *  - Statistiky: srozumitelné popisky dlaždic, prázdný graf hmotnosti s cestou dál,
 *    přístupné názvy buněk aktivity a grafů, „✓ 4 / 3“ → „✓ splněno“.
 *  - Změna data tréninku: tečky u dnů s tréninkem a možnost datum napsat.
 */

const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
const hash = () => String(location.hash || '');
const S = () => store.getState().S;
const LS_MORE = 'rx_home_more';

/* ---------- Domov ---------- */
function syncHome() {
  const host = document.querySelector('#root [data-path="/home"] .narrow') || (hash().includes('home') || hash() === '' || hash() === '#/' ? document.querySelector('#root .narrow') : null);
  if (!host || !document.getElementById('oga-today-card')) return;
  const open = localStorage.getItem(LS_MORE) === '1';
  document.body.classList.toggle('rx-home-more', open);
  const cards = document.getElementById('oga-home-cards');
  const more = [];
  if (cards) [...cards.children].slice(1).forEach((c) => more.push(c));
  let after = cards || document.getElementById('oga-today-card');
  for (const c of host.children) {
    if (c === after || c.id === 'rx-home-more-btn') continue;
    if (c.querySelector('.oga-week-day')) continue; // týdenní pás zůstává vždy vidět
    if (after && (after.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING)) more.push(c);
  }
  const visible = more.filter((c) => getComputedStyle(c).display !== 'none' || c.hasAttribute('data-rx-more'));
  for (const c of more) if (!c.hasAttribute('data-rx-more')) c.setAttribute('data-rx-more', '');
  let btn = document.getElementById('rx-home-more-btn');
  if (!btn) {
    btn = el('button', '', 'rx-home-more-btn');
    btn.id = 'rx-home-more-btn'; btn.type = 'button';
    btn.onclick = () => {
      const now = localStorage.getItem(LS_MORE) === '1';
      try { localStorage.setItem(LS_MORE, now ? '0' : '1'); } catch {}
      syncHome();
    };
  }
  const week = [...host.children].find((c) => c.querySelector && c.querySelector('.oga-week-day'));
  if (week) { week.removeAttribute('data-rx-more'); if (after.compareDocumentPosition(week) & Node.DOCUMENT_POSITION_FOLLOWING) after = week; }
  if (btn.previousElementSibling !== after) after.after(btn);
  const n = visible.length;
  const txt = open ? 'Skrýt další přehledy' : `Další přehledy (${n})`;
  if (btn.textContent !== txt) btn.textContent = txt;
  btn.setAttribute('aria-expanded', String(open));
  btn.hidden = n === 0;
}

/* ---------- Krátké názvy tréninků (3.6.0) ----------
 * „Blood and Guts · 4týdenní blok (Natural 40+) · Týden 1 · Kalibrace vah · Den 2 · Záda…“
 *   → název „Den 2 · Záda…“, podtitul „Blood and Guts · T1“. Uložený název se nemění. */
function shortName(full) {
  const parts = String(full || '').split('·').map((x) => x.trim()).filter(Boolean);
  const di = parts.findIndex((p) => /^Den\s+\d/i.test(p));
  if (di <= 0) return null;
  const wk = parts.slice(0, di).map((p) => p.match(/^Týden\s+(\d+)/i)).find(Boolean);
  return { title: parts.slice(di).join(' · '), sub: parts[0] + (wk ? ' · T' + wk[1] : ''), full: String(full) };
}
window.RepApexShortName = shortName;

function syncNames() {
  for (const tt of document.querySelectorAll('#root .item .tt, #root .rx-short-name, .oga-today-title, .sheet > h3')) {
    const cur = tt.textContent.trim();
    if (tt.dataset.rxShort === cur) continue;
    const sn = shortName(cur);
    if (!sn) continue;
    tt.textContent = sn.title;
    tt.dataset.rxShort = sn.title;
    tt.title = sn.full;
    let sub = tt.previousElementSibling?.classList.contains('rx-tt-prog') ? tt.previousElementSibling : null;
    if (!sub) { sub = el(tt.tagName === 'STRONG' ? 'span' : 'div', '', 'rx-tt-prog'); tt.before(sub); }
    if (sub.textContent !== sn.sub) sub.textContent = sn.sub;
  }
}

/* ---------- Trénink ---------- */
function syncWorkout() {
  if (!hash().includes('workout')) return;
  const name = document.querySelector('.whdr-mid .whdr-name');
  const A = S()?.active;
  if (name && A?.name) {
    const parts = String(A.name).split('·').map((x) => x.trim()).filter(Boolean);
    const di = parts.findIndex((p) => /^Den\s+\d/i.test(p));
    const short = di >= 0 ? parts.slice(di).join(' · ') : null;
    if (short && name.textContent !== short) {
      name.textContent = short;
      name.title = A.name;
      name.setAttribute('aria-label', A.name);
    }
  }
  const vol = document.querySelector('.wprog-row .wvol');
  if (vol && /^\d[\d\s,.]* kg$/.test(vol.textContent.trim())) vol.textContent = 'Objem ' + vol.textContent.trim();
  labelSetRows();
}

/* 3.13.0 – pole série nemají popisek: čtečka slyšela jen „upravit text“ a 2× „Snížit / Zvýšit“.
 * Doplníme „Váha v kg, série 2“, „Zvýšit opakování, rozcvička 1“ apod. */
function labelSetRows() {
  const unit = S()?.unit === 'lb' ? 'lb' : 'kg';
  let warm = 0;
  for (const row of document.querySelectorAll('.setrow')) {
    const isWarm = row.classList.contains('rx-row-warmup');
    const n = String(row.querySelector('.n')?.getAttribute('aria-label') || '').match(/\d+/)?.[0];
    const who = isWarm ? 'rozcvička ' + (++warm) : n ? 'série ' + n : 'série';
    for (const [cls, what, inc, dec] of [['w', 'Váha v ' + unit, 'Zvýšit váhu', 'Snížit váhu'], ['r', 'Opakování', 'Zvýšit opakování', 'Snížit opakování']]) {
      const box = row.querySelector(':scope > .stp.' + cls);
      if (!box) continue;
      const set = (node, label) => { if (node && node.getAttribute('aria-label') !== label) node.setAttribute('aria-label', label); };
      set(box.querySelector('input'), what + ', ' + who);
      const btns = box.querySelectorAll(':scope > button');
      set(btns[0], dec + ', ' + who);
      set(btns[btns.length - 1], inc + ', ' + who);
    }
  }
}

/* ---------- Spustit: karta „Další v plánu“ (3.6.0) ---------- */
const DAYS_FULL = ['Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota', 'Neděle'];
function syncStart() {
  const old = document.querySelector('.rx-next-plan');
  const hdr = document.querySelector('#root .page .hdr');
  const onStart = hash().includes('workout') && !S()?.active && hdr && hdr.querySelector('h1')?.textContent.trim() === 'Spustit trénink';
  if (!onStart) { old?.remove(); return; }
  let n = null;
  try { n = window.RepApexToday?.nextPlanSession?.(); } catch {}
  if (!n) { old?.remove(); return; }
  const PD = window.RepApexPlanDays;
  let when = '', trainToday = null, doneToday = false;
  try {
    const days = PD?.daysOf?.(S(), n.planId);
    if (Array.isArray(days) && days.length) {
      trainToday = days.includes(PD.isoWd(new Date()));
      const t = new Date(); const iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
      doneToday = (S()?.workouts || []).some((w) => w && w.d === iso);
      const nx = trainToday && !doneToday ? t : PD.nextTrainingDate(S(), t, false);
      if (nx) when = 'naplánováno na ' + PD.dayLabel(nx);
    }
  } catch {}
  const sub = hdr.querySelector('.sub');
  if (sub && trainToday !== null) {
    const t = DAYS_FULL[(new Date().getDay() + 6) % 7] + (doneToday ? ' · dnes máš odcvičeno' : trainToday ? ' · podle plánu dnes trénuješ' : ' · podle plánu volno, ale můžeš');
    if (sub.textContent !== t) sub.textContent = t;
  }
  const sn = shortName((n.planTitle || '') + ' · ' + n.title) || { title: n.title };
  const prog = String(n.planTitle || '').split('·')[0].trim();
  const eyebrow = 'Další v plánu · ' + prog + (n.week ? ' · ' + String(n.week).split('·')[0].trim() : '');
  const cnt = Number(n.exerciseCount) || 0;
  const meta = [cnt ? cnt + ' ' + (cnt === 1 ? 'cvik' : cnt < 5 ? 'cviky' : 'cviků') : '', when].filter(Boolean).join(' · ');
  const sig = [eyebrow, sn.title, meta].join('|');
  if (old && old.dataset.sig === sig && old.previousElementSibling === hdr) return;
  const card = old || el('section', undefined, 'rx-next-plan');
  card.dataset.sig = sig;
  card.setAttribute('aria-label', 'Další trénink v plánu');
  card.replaceChildren(
    el('div', eyebrow, 'rx-next-eyebrow'),
    el('div', sn.title, 'rx-next-title'),
    meta ? el('div', meta, 'rx-next-meta') : '',
  );
  const go = el('button', '▶ Začít trénink', 'btn rx-next-go');
  go.type = 'button';
  go.addEventListener('click', () => { try { window.RepApexToday.startNext(); } catch {} });
  card.append(go);
  if (card.previousElementSibling !== hdr) hdr.after(card);
}

/* ---------- Statistiky ---------- */
const MONTHS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
function syncStats() {
  if (!hash().includes('stats')) return;
  for (const l of document.querySelectorAll('.kpis .tile > .l')) {
    const t = l.textContent.trim();
    if (t === 'Tréninky') l.textContent = 'Celkem tréninků';
    else if (t === 'Tento měsíc') { const m = MONTHS[new Date().getMonth()]; l.textContent = m.charAt(0).toUpperCase() + m.slice(1); }
    else if (t === 'Hmotnost za 30 dní') {
      const v = l.parentElement?.querySelector('.v');
      if (v && /^[–-]$/.test(v.textContent.trim())) { v.textContent = 'neváženo'; v.classList.add('rx-kpi-empty'); }
    }
  }
  for (const e of document.querySelectorAll('.chart .empty')) {
    if (e.dataset.rxEmpty || e.textContent.trim() !== 'Zatím žádná data') continue;
    e.dataset.rxEmpty = '1';
    e.textContent = 'Zapiš první vážení a uvidíš tu křivku hmotnosti.';
    const b = el('button', 'Zapsat hmotnost', 'rx-empty-cta');
    b.type = 'button';
    b.onclick = async () => {
      // Zápis hmotnosti je na Domově v kartě „Tělesná hmotnost“ — otevřeme ji rovnou.
      try { localStorage.setItem(LS_MORE, '1'); } catch {}
      location.hash = '/home';
      for (let i = 0; i < 30; i++) {
        await new Promise((r) => setTimeout(r, 100));
        const card = [...document.querySelectorAll('.card')].find((c) => /^Tělesná hmotnost/.test(c.textContent.trim()));
        const z = card && [...card.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Zapsat');
        if (z) { card.scrollIntoView({ block: 'center' }); z.click(); return; }
      }
    };
    e.append(b);
  }
  const cells = document.querySelectorAll('.hm-c[role="button"]:not([aria-label])');
  for (const c of cells) if (c.title) c.setAttribute('aria-label', c.title.replace(/^(\d{4})-(\d{2})-(\d{2})/, (_, y, m, d) => `${Number(d)}. ${Number(m)}. ${y}`));
  for (const svg of document.querySelectorAll('.chart-i svg:not([aria-label])')) {
    const h = svg.closest('.card')?.querySelector('h2')?.textContent.trim() || 'Graf';
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Graf: ' + h);
  }
}
function syncChallenges() {
  for (const e of document.querySelectorAll('.card.challenges *')) {
    if (e.children.length) continue;
    const m = e.textContent.trim().match(/^✓\s*(\d+)\s*\/\s*(\d+)$/);
    if (m && Number(m[1]) >= Number(m[2])) e.textContent = '✓ splněno';
  }
}

/* ---------- Kalendář (Změnit datum a čas) ---------- */
const CS_MONTHS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
function parseLabelDate(label) {
  const m = String(label || '').match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
  return m ? `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}` : null;
}
function calendarSheet() {
  return [...document.querySelectorAll('.sheet')].find((sh) => sh.querySelector('button[aria-label="Předchozí měsíc"]') && sh.querySelector('button[aria-label="Příští měsíc"]'));
}
function syncCalendar() {
  const sh = calendarSheet();
  if (!sh) return;
  const days = new Set((S()?.workouts || []).map((w) => w?.d).filter(Boolean));
  for (const b of sh.querySelectorAll('button[aria-label]')) {
    const iso = parseLabelDate(b.getAttribute('aria-label'));
    if (!iso) continue;
    const has = days.has(iso);
    if (b.classList.contains('rx-has-workout') !== has) b.classList.toggle('rx-has-workout', has);
    if (has && !/trénink/.test(b.getAttribute('aria-label'))) b.setAttribute('aria-label', b.getAttribute('aria-label') + ', uložený trénink');
  }
  if (sh.querySelector('.rx-date-type')) return;
  const wrap = el('form', undefined, 'rx-date-type');
  const lab = el('label', 'Napsat datum');
  const input = el('input');
  input.type = 'text'; input.inputMode = 'numeric'; input.placeholder = 'např. 2. 12.';
  input.id = 'rx-date-type-input'; lab.htmlFor = input.id;
  const help = el('p', 'Formát D. M. nebo D. M. RRRR', 'rx-date-type-help');
  const err = el('p', '', 'rx-date-type-error'); err.hidden = true;
  const go = el('button', 'Vybrat', 'rx-date-type-btn'); go.type = 'submit';
  const row = el('div', undefined, 'rx-date-type-row');
  row.append(input, go);
  wrap.append(lab, row, help, err);
  input.addEventListener('input', () => { err.hidden = true; });
  wrap.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const m = input.value.trim().match(/^(\d{1,2})\s*[.\/-]\s*(\d{1,2})\s*[.\/-]?\s*(\d{2,4})?\.?$/);
    const now = new Date();
    if (!m) { err.textContent = 'Datum nerozumím. Napiš ho třeba jako 2. 12.'; err.hidden = false; return; }
    let y = m[3] ? Number(m[3]) : now.getFullYear();
    if (y < 100) y += 2000;
    const d = new Date(y, Number(m[2]) - 1, Number(m[1]), 12);
    if (d.getDate() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1) { err.textContent = 'Takové datum neexistuje.'; err.hidden = false; return; }
    if (!m[3] && d > now) d.setFullYear(y - 1);
    if (d > now) { err.textContent = 'Trénink nemůže být v budoucnu.'; err.hidden = false; return; }
    const target = d.getFullYear() * 12 + d.getMonth();
    for (let i = 0; i < 36; i++) {
      const head = sh.querySelector('button[aria-label$="Vybrat měsíc"]')?.getAttribute('aria-label') || '';
      const hm = head.toLowerCase().match(/([a-zěščřžýáíéůú]+)\s+(\d{4})/);
      if (!hm) break;
      const cur = Number(hm[2]) * 12 + CS_MONTHS.indexOf(hm[1]);
      if (cur === target) break;
      sh.querySelector(`button[aria-label="${cur > target ? 'Předchozí' : 'Příští'} měsíc"]`)?.click();
      await new Promise((r) => setTimeout(r, 60));
    }
    const want = `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`;
    const day = [...sh.querySelectorAll('button[aria-label]')].find((b) => (b.getAttribute('aria-label') || '').includes(want));
    if (!day || day.disabled) { err.textContent = 'Tenhle den nejde vybrat.'; err.hidden = false; return; }
    day.click();
  });
  const grid = sh.querySelector('button[aria-label="Předchozí měsíc"]')?.parentElement;
  (grid || sh.firstElementChild)?.before(wrap);
}

/* ---------- Katalog plánů: aktuální plán označený a nahoře (3.5.10) ---------- */
function syncPlanList() {
  const lists = document.querySelectorAll('.ogp-plan-list');
  if (!lists.length) return;
  let curId = null;
  try { curId = window.RepApexPlanPickerCore?.currentPlan(S())?.planId || null; } catch {}
  for (const list of lists) {
    for (const c of list.querySelectorAll(':scope > .ogp-plan-card.is-current')) {
      if (c.dataset.planId !== curId) { c.classList.remove('is-current'); c.querySelector('.rx-plan-current')?.remove(); c.removeAttribute('aria-current'); }
    }
    if (!curId) continue;
    const card = [...list.querySelectorAll(':scope > .ogp-plan-card')].find((c) => c.dataset.planId === curId);
    if (!card) continue;
    if (!card.classList.contains('is-current')) { card.classList.add('is-current'); card.setAttribute('aria-current', 'true'); }
    let badge = card.querySelector('.rx-plan-current');
    let week = '';
    try { const n = window.RepApexToday?.nextPlanSession?.(); if (n?.planId === curId && n.week) week = String(n.week); } catch {}
    const txt = 'Právě jedeš' + (week ? ' · ' + (/^\d+$/.test(week) ? 'týden ' + week : week) : '');
    if (!badge) {
      badge = el('span', txt, 'rx-plan-current');
      const h = card.querySelector('h2, h3');
      (h || card.firstElementChild)?.before(badge);
    } else if (badge.textContent !== txt) badge.textContent = txt;
    if (list.firstElementChild !== card) list.prepend(card);
  }
}

/* ---------- smyčka ---------- */
let frame = 0;
function run() {
  frame = 0;
  for (const f of [syncNames, syncStart, syncHome, syncWorkout, syncStats, syncChallenges, syncCalendar, syncPlanList]) { try { f(); } catch {} }
}
const schedule = () => { if (!frame) frame = requestAnimationFrame(run); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
window.addEventListener('hashchange', schedule);
schedule();
