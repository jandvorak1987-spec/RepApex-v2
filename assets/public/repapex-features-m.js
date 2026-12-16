import { r as store } from './assets/useStore-DndfNqgN.js';
import { r as exerciseLibrary, G as displayName } from './assets/exercises-CVUJgN8u.js';

/* RepApex Coach — balíček M (v1.4.72): funkce z konkurence, UI vrstva.
 *
 * Vlastní modul s injekcí, nesahá do souborů balíčků K (HUD/runtime)
 * ani L (hub/katalog/kouč):
 *  - měsíční report + radar svalů jako karta v „Moje tréninky“
 *    (.th-content, záložky Dnes/Progrese) a sekce v kouči (.rc-body),
 *  - foto nastavení stroje jako proužek pod inline panelem kouče
 *    v tréninku (#repapex-inline-coach) + miniatura v trendech kouče,
 *  - automatický přechod na další cvik přes S.active.cur (stejný
 *    mechanismus jako nativní „jump“ v bundlu), s tlačítkem Zpět,
 *  - sekundární časovač jako dock pilulka v tréninku + sheet
 *    (ovládání i z karty v Moje tréninky/kouči).
 * Čisté výpočty žijí v repapex-features-m-core.js (RepApexFeaturesM)
 * a v jádru kouče (OpenGymCoachCore, načítá se líně stejně jako
 * v repapex-coach.js). Vlastní kořeny mají id rx-m-*, takže je
 * sdílený MutationObserver (balíček D) nedoručuje zpět — žádná
 * zpětnovazební smyčka; render navíc hlídá podpis obsahu a pojistka
 * proti příliš častému překreslování. Nic se nemění bez kliknutí,
 * kromě auto-přechodu (přepínač v kartě) a vrácení fotky ze zrcadla
 * po přepisu poznámky nastavení jinou vrstvou. */

const M = () => globalThis.RepApexFeaturesM || null;
const state = () => store.getState().S;
const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const btn = (text, fn, cls) => {
  const n = el('button', text, cls || 'rx-m-btn');
  n.type = 'button';
  n.onclick = fn;
  return n;
};
const fmt = (n) => Number.isFinite(n)
  ? n.toLocaleString('cs-CZ', { maximumFractionDigits: 1 }) : '—';
const pad2 = (n) => String(n).padStart(2, '0');
const monthKeyOf = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1);

function commit(mutator) {
  store.getState().update((S) => { S.repapexCoach = S.repapexCoach || {}; mutator(S); });
  store.getState().saveNow?.();
}

let corePromise = null;
function ensureCoachCore() {
  if (globalThis.OpenGymCoachCore) return Promise.resolve(globalThis.OpenGymCoachCore);
  if (!corePromise) {
    corePromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './repapex-coach-core.js';
      s.onload = () => {
        if (!globalThis.OpenGymCoachCore) { corePromise = null; reject(new Error('core')); return; }
        resolve(globalThis.OpenGymCoachCore);
      };
      s.onerror = () => { corePromise = null; reject(new Error('core')); };
      document.head.append(s);
    });
  }
  return corePromise;
}

function nameMap() {
  const map = new Map();
  try {
    for (const ex of exerciseLibrary(state()) || []) {
      if (ex && ex.id) map.set(ex.id, displayName(ex) || ex.n || ex.id);
    }
  } catch { /* knihovna není kritická, jména spadnou na id */ }
  return map;
}

let planCache = { id: null, plan: null };
async function activePlan() {
  const S = state();
  const id = S.pdfPrograms?.selectedId;
  if (!id) return null;
  const custom = S.pdfPrograms?.customPlans?.[id];
  if (custom) return custom;
  if (planCache.id === id) return planCache.plan;
  try {
    const r = await fetch('./program-data/' + id + '.json');
    if (!r.ok) throw new Error('plan fetch');
    const plan = await r.json();
    planCache = { id, plan: plan && plan.id === id ? plan : null };
  } catch { planCache = { id, plan: null }; }
  return planCache.plan;
}

/* ---------- měsíční report + radar ---------- */

let selectedMonth = monthKeyOf(new Date());
let reportCache = { sig: null, report: null, radar: null };

async function computeReportRadar() {
  const m = M();
  if (!m) return null;
  const core = await ensureCoachCore();
  const S = state();
  const sig = [selectedMonth, S.workouts, S.routines, S.unit || 'kg',
    S.pdfPrograms?.selectedId || '', monthKeyOf(new Date())];
  if (reportCache.sig && sig.every((v, i) => v === reportCache.sig[i])) {
    return reportCache;
  }
  // Mapa jmen celé knihovny až po cache-miss (dřív při každém volání,
  // tedy i při každém stisku klávesnice přes store subscribe).
  const names = nameMap();
  const plan = await activePlan();
  const report = m.monthlyReport(S, {
    core, month: selectedMonth, now: Date.now(),
    nameOf: (id) => names.get(id) || id,
  });
  let radar = null;
  try {
    radar = m.radarData(S, {
      core, now: Date.now(), plan,
      library: (() => { try { return exerciseLibrary(S); } catch { return undefined; } })(),
    });
  } catch { radar = null; }
  reportCache = { sig, report, radar };
  return reportCache;
}

function shiftMonth(delta) {
  const [y, mo] = selectedMonth.split('-').map(Number);
  const d = new Date(y, mo - 1 + delta, 1);
  const key = monthKeyOf(d);
  if (key > monthKeyOf(new Date())) return;
  selectedMonth = key;
  schedule();
}

function statBox(value, label, cls) {
  const box = el('div', undefined, 'rx-m-stat' + (cls ? ' ' + cls : ''));
  box.append(el('strong', value), el('span', label));
  return box;
}

function radarSvg(radar) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', 'rx-m-radar');
  svg.setAttribute('role', 'img');
  const label = 'Radar svalů za posledních 7 dní: ' + radar.axes
    .map((a) => a.name + ' ' + fmt(a.sets) + ' sérií, optimum ' + fmt(a.opt)).join('; ');
  svg.setAttribute('aria-label', label);
  const mk = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    svg.append(n);
    return n;
  };
  // Mřížka na 25/50/75/100 % škály + osy.
  for (const frac of [0.25, 0.5, 0.75, 1]) {
    const pts = radar.axes.map((a) => {
      const angle = a.angleDeg * Math.PI / 180;
      const r = 38 * frac;
      return (50 + r * Math.cos(angle)).toFixed(1) + ',' + (50 + r * Math.sin(angle)).toFixed(1);
    }).join(' ');
    mk('polygon', { points: pts, class: 'rx-m-grid' });
  }
  for (const a of radar.axes) {
    const angle = a.angleDeg * Math.PI / 180;
    mk('line', {
      x1: 50, y1: 50,
      x2: (50 + 38 * Math.cos(angle)).toFixed(1),
      y2: (50 + 38 * Math.sin(angle)).toFixed(1),
      class: 'rx-m-axis',
    });
  }
  mk('polygon', { points: radar.targetPolygon, class: 'rx-m-target' });
  mk('polygon', { points: radar.polygon, class: 'rx-m-value' });
  for (const a of radar.axes) {
    const t = mk('text', { x: a.labelPoint.x, y: a.labelPoint.y });
    t.textContent = a.name;
  }
  return svg;
}

async function shareReport(report, notice) {
  const text = M().shareText(report);
  const title = 'RepApex Coach — ' + report.monthLabel;
  try {
    if (navigator.share) { await navigator.share({ title, text }); return; }
    throw new Error('no-share');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    try {
      await navigator.clipboard.writeText(text);
      notice('Report je ve schránce — vlož ho, kam potřebuješ.');
    } catch {
      notice('Sdílení ani schránka nejsou dostupné.', true);
    }
  }
}

/* Sdílitelný obrázek reportu: jednoduchá karta na canvasu v barvách
 * Iron (tokeny z CSS), PNG přes navigator.share, jinak stažení. */
async function shareReportImage(report, notice) {
  try {
    const cs = getComputedStyle(document.documentElement);
    const tok = (name, fallback) => (cs.getPropertyValue(name) || '').trim() || fallback;
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = tok('--rx-bg', '#101318');
    ctx.fillRect(0, 0, 1080, 1080);
    ctx.fillStyle = tok('--rx-brand', '#C6F135');
    ctx.fillRect(0, 0, 1080, 18);
    ctx.fillStyle = tok('--rx-muted', '#A9B4C0');
    ctx.font = '700 40px Roboto, sans-serif';
    ctx.fillText('REPAPEX COACH', 72, 130);
    ctx.fillStyle = tok('--rx-text', '#F2F5F8');
    ctx.font = '700 92px "Roboto Condensed", Roboto, sans-serif';
    ctx.fillText(report.monthLabel.toUpperCase(), 72, 240);
    const rows = [
      [String(report.trainings), 'tréninků'],
      [String(report.workingSets), 'pracovních sérií'],
      [String(report.hardSets), 'tvrdých sérií'],
      [fmt(report.volumeKg) + ' kg', 'celkový objem'],
      [String(report.prCount), 'osobních rekordů'],
      [fmt(report.regularity.perWeek), 'tréninku týdně'],
    ];
    rows.forEach(([value, label], i) => {
      const x = 72 + (i % 2) * 480, y = 380 + Math.floor(i / 2) * 200;
      ctx.fillStyle = tok('--rx-surface', '#1A1F27');
      ctx.beginPath(); ctx.roundRect(x, y - 84, 440, 160, 24); ctx.fill();
      ctx.fillStyle = tok('--rx-text', '#F2F5F8');
      ctx.font = '700 72px Roboto, sans-serif';
      ctx.fillText(value, x + 32, y);
      ctx.fillStyle = tok('--rx-muted', '#A9B4C0');
      ctx.font = '400 36px Roboto, sans-serif';
      ctx.fillText(label, x + 32, y + 52);
    });
    if (report.bestProgress) {
      ctx.fillStyle = tok('--rx-text', '#F2F5F8');
      ctx.font = '600 42px Roboto, sans-serif';
      ctx.fillText('Největší pokrok: ' + report.bestProgress.name
        + ' +' + fmt(report.bestProgress.deltaKg) + ' kg e1RM', 72, 1010);
    }
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('canvas');
    const file = new File([blob], 'repapex-report-' + report.month + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'RepApex Coach — ' + report.monthLabel });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    notice('Obrázek reportu je stažený.');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    notice('Obrázek se nepodařilo vytvořit — zkus sdílení textu.', true);
  }
}

function reportCard(report, radar, opts) {
  const card = el('section', undefined, 'rx-m-card');
  const head = el('div', undefined, 'rx-m-head');
  const titles = el('div');
  titles.append(el('p', 'Měsíční report', 'rx-m-eyebrow'),
    el('h3', report.monthLabel, 'rx-m-title'));
  const nav = el('div', undefined, 'rx-m-monthnav');
  const prev = btn('‹', () => shiftMonth(-1));
  prev.setAttribute('aria-label', 'Předchozí měsíc');
  const next = btn('›', () => shiftMonth(1));
  next.setAttribute('aria-label', 'Další měsíc');
  next.disabled = selectedMonth >= monthKeyOf(new Date());
  nav.append(prev, next);
  head.append(titles, nav);
  card.append(head);

  const noticeEl = el('p', '', 'rx-m-notice');
  noticeEl.setAttribute('aria-live', 'polite');
  const notice = (text, isError) => {
    noticeEl.textContent = text;
    if (isError) noticeEl.setAttribute('role', 'alert');
    else noticeEl.removeAttribute('role');
  };

  if (!report.trainings) {
    card.append(el('p',
      'V tomhle měsíci zatím není uložený trénink. Report se naplní sám po prvním dokončeném tréninku.',
      'rx-m-sub'));
  } else {
    const stats = el('div', undefined, 'rx-m-stats');
    stats.append(
      statBox(String(report.trainings), 'tréninků'),
      statBox(String(report.workingSets), 'pracovních sérií'),
      statBox(String(report.hardSets), 'tvrdých sérií'),
      statBox(fmt(report.volumeKg) + ' kg', 'objem'),
      statBox(String(report.prCount), 'osobních rekordů', report.prCount ? 'is-pr' : ''),
      statBox(fmt(report.regularity.perWeek), 'tréninku týdně'),
      statBox(String(report.trainingDays), 'tréninkových dnů'),
      statBox(report.regularity.longestGapDays === null
        ? '—' : String(report.regularity.longestGapDays), 'nejdelší pauza (dny)'),
    );
    card.append(stats);
    if (report.prs.length) {
      const line = el('p', undefined, 'rx-m-line');
      line.append(el('span', '★ PR: ', 'rx-m-pr'),
        document.createTextNode(report.prs.slice(0, 6).map((p) =>
          p.name + ' ' + fmt(p.weightKg) + ' kg × ' + p.reps).join(' · ')
          + (report.prs.length > 6 ? ' · a ' + (report.prs.length - 6) + ' další' : '')));
      card.append(line);
    }
    if (report.bestProgress) {
      const b = report.bestProgress;
      card.append(el('p',
        'Největší pokrok: ' + b.name + ' — e1RM ' + fmt(b.fromE1rm)
        + ' → ' + fmt(b.toE1rm) + ' kg (+' + fmt(b.deltaKg) + ' kg, +'
        + fmt(b.deltaPct) + ' %).', 'rx-m-line'));
    }
    if (report.topExercise) {
      card.append(el('p',
        'Nejvíc sérií: ' + report.topExercise.name + ' (' + report.topExercise.sets + ').',
        'rx-m-muted'));
    }
  }

  if (opts.withRadar && radar && radar.axes.length) {
    const wrap = el('div', undefined, 'rx-m-radar-wrap');
    wrap.append(el('h3', 'Radar svalů — posledních 7 dní', 'rx-m-title'));
    wrap.append(el('p',
      radar.basis === 'plan'
        ? 'Plná čára = tvoje série, čárkovaná = optimum podle aktivního plánu'
          + (radar.plan?.title ? ' (' + radar.plan.title + ')' : '') + '.'
        : 'Plná čára = tvoje série, čárkovaná = obecné optimum. Aktivní plán radar zpřesní.',
      'rx-m-sub'));
    if (radar.hasData) {
      wrap.append(radarSvg(radar));
      const legend = el('div', undefined, 'rx-m-legend');
      for (const a of radar.axes) {
        const item = el('span');
        item.append(el('b', a.name + ' ' + fmt(a.sets)),
          document.createTextNode(' / ' + fmt(a.opt) + ' · ' + a.statusLabel.toLowerCase()));
        legend.append(item);
      }
      wrap.append(legend);
    } else {
      wrap.append(el('p', 'Za posledních 7 dní zatím žádné série — radar se nakreslí po prvním tréninku.', 'rx-m-sub'));
    }
    card.append(wrap);
  }

  const actions = el('div', undefined, 'rx-m-actions');
  actions.append(
    btn('Sdílet report', () => shareReport(report, notice), 'rx-m-btn is-primary'),
    btn('Sdílet jako obrázek', () => shareReportImage(report, notice)),
    btn('Sekundární časovač', () => openTimerSheet()),
  );
  card.append(actions);

  const setting = el('label', undefined, 'rx-m-setting');
  const checkbox = el('input');
  checkbox.type = 'checkbox';
  checkbox.checked = M().autoAdvanceOn(state());
  checkbox.setAttribute('aria-label', 'Automatický přechod na další cvik');
  checkbox.onchange = () => {
    commit((S) => {
      S.repapexCoach.settings = {
        ...(S.repapexCoach.settings || {}),
        autoAdvanceNext: checkbox.checked,
      };
    });
    notice('Automatický přechod na další cvik: ' + (checkbox.checked ? 'zapnuto' : 'vypnuto') + '.');
  };
  const settingText = el('span');
  settingText.append(document.createTextNode('Automatický přechod na další cvik'),
    el('small', 'Po dokončení všech sérií cviku přeskočí na další. Uprostřed supersérie nepřechází.'));
  setting.append(checkbox, settingText);
  card.append(setting, noticeEl);
  return card;
}

/* ---------- injekce karty: Moje tréninky + kouč ---------- */

let hubSig = null, coachSig = null;
let renderSeq = 0;

async function renderCards() {
  // Karta žije jen v hubu a v kouči. Bez nich se report/radar vůbec
  // nepočítá a jádro kouče (142 kB) se při startu nenačítá — dřív
  // schedule() při každé změně store (psaní váhy!) volal
  // computeReportRadar i na domově a v tréninku.
  if (!document.querySelector('.th-overlay .th-content, .rc-overlay .rc-body')) {
    hubSig = null;
    coachSig = null;
    return;
  }
  const seq = ++renderSeq;
  const data = await computeReportRadar().catch(() => null);
  if (!data || seq !== renderSeq) return;
  const { report, radar } = data;
  const sig = JSON.stringify([report, radar && radar.axes.map((a) => [a.sets, a.opt, a.status]),
    M().autoAdvanceOn(state())]);

  const hubContent = document.querySelector('.th-overlay .th-content');
  const hubTab = document.querySelector('.th-overlay .th-tab[aria-selected="true"]')?.dataset.tab;
  if (hubContent && ['today', 'progress'].includes(hubTab)) {
    let node = hubContent.querySelector('#rx-m-hub');
    if (!node || hubSig !== sig) {
      const fresh = reportCard(report, radar, { withRadar: hubTab === 'progress' });
      fresh.id = 'rx-m-hub';
      if (node) node.replaceWith(fresh);
      else hubContent.prepend(fresh);
      hubSig = sig;
    }
  } else {
    hubSig = null;
  }

  const coachBody = document.querySelector('.rc-overlay .rc-body');
  if (coachBody && coachBody.children.length > 1) {
    let node = coachBody.querySelector('#rx-m-coach');
    if (!node || coachSig !== sig) {
      const fresh = reportCard(report, radar, { withRadar: true });
      fresh.id = 'rx-m-coach';
      if (node) node.replaceWith(fresh);
      else coachBody.append(fresh);
      coachSig = sig;
    }
    renderTrendPhotos(coachBody);
  } else {
    coachSig = null;
  }
}

/* Miniatura fotky nastavení v trendech kouče (řádky .rc-trend-row
 * se párují podle názvu cviku; nejednoznačné jméno se přeskočí). */
function renderTrendPhotos(coachBody) {
  const m = M();
  const names = nameMap();
  const byName = new Map();
  for (const [id, name] of names) {
    if (byName.has(name)) byName.set(name, null);
    else byName.set(name, id);
  }
  for (const row of coachBody.querySelectorAll('.rc-trend-row')) {
    if (row.querySelector('.rx-m-trend-thumb')) continue;
    const name = row.querySelector('.rc-trend-head strong')?.textContent;
    const id = name ? byName.get(name) : null;
    if (!id) continue;
    const photo = m.photoOf(state(), id);
    if (!photo) continue;
    const img = el('img', undefined, 'rx-m-trend-thumb');
    img.src = photo;
    img.alt = 'Foto nastavení stroje — ' + name;
    img.loading = 'lazy';
    row.append(img);
  }
}

/* ---------- foto nastavení stroje v tréninku ---------- */

let photoSig = null;

/* Sbalení foto bloku (v1.4.81): stejný klíč a výchozí stav jako
 * ostatní bloky v HUD — S.repapexCoach.collapsed.photo, chybí =
 * sbaleno, rozbaleno jen výslovné false. Platí pro všechny cviky. */
function photoCollapsed(S) {
  return S?.repapexCoach?.collapsed?.photo !== false;
}
function syncPhotoCollapsed(strip, S) {
  if (!strip) return;
  const collapsed = photoCollapsed(S);
  strip.classList.toggle('is-collapsed', collapsed);
  strip.classList.toggle('is-expanded', !collapsed);
  const head = strip.querySelector('[data-rx-collapse="photo"]');
  if (head && head.getAttribute('aria-expanded') !== String(!collapsed)) {
    head.setAttribute('aria-expanded', String(!collapsed));
  }
  const arrow = head?.querySelector('.rx-m-collapse-arrow');
  const arrowTxt = collapsed ? '▸' : '▾';
  if (arrow && arrow.textContent !== arrowTxt) arrow.textContent = arrowTxt;
  const bodyEl = strip.querySelector('.rx-m-photo-collapse-body');
  if (bodyEl && bodyEl.hidden !== collapsed) bodyEl.hidden = collapsed;
}

async function fileToPhotoDataUrl(file) {
  const m = M();
  let bitmap = null;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    bitmap = await new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img')); };
      img.src = url;
    });
  }
  const srcW = bitmap.width || bitmap.naturalWidth;
  const srcH = bitmap.height || bitmap.naturalHeight;
  let dim = m.PHOTO_MAX_DIM;
  for (let attempt = 0; attempt < 6; attempt++) {
    const size = m.scaledSize(srcW, srcH, dim);
    const canvas = document.createElement('canvas');
    canvas.width = size.width; canvas.height = size.height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, size.width, size.height);
    for (const quality of [0.82, 0.7, 0.58, 0.46]) {
      const url = canvas.toDataURL('image/jpeg', quality);
      if (m.validatePhotoDataUrl(url).ok) return url;
    }
    dim = Math.round(dim * 0.75);
  }
  throw new Error('too-big');
}

function openPhotoSheet(exerciseId, name, photo) {
  closeSheet();
  const backdrop = el('div', undefined, 'rx-m-sheet-backdrop');
  backdrop.id = 'rx-m-sheet';
  const sheet = el('section', undefined, 'rx-m-sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'Foto nastavení stroje — ' + name);
  const head = el('div', undefined, 'rx-m-head');
  head.append(el('h3', name, 'rx-m-title'), btn('Zavřít', closeSheet));
  const img = el('img', undefined, 'rx-m-photo-big');
  img.src = photo;
  img.alt = 'Foto nastavení stroje — ' + name;
  sheet.append(head, img);
  backdrop.append(sheet);
  backdrop.onclick = (e) => { if (e.target === backdrop) closeSheet(); };
  document.body.append(backdrop);
}

function renderPhotoStrip() {
  const m = M();
  const panel = document.getElementById('repapex-inline-coach');
  const S = state();
  const active = S.active;
  let strip = document.getElementById('rx-m-photo');
  if (!m || !panel || !active || !Array.isArray(active.entries) || active.editingWorkoutId) {
    if (strip) strip.remove();
    photoSig = null;
    return;
  }
  const cur = Number.isInteger(active.cur) ? active.cur : 0;
  const entry = active.entries[cur] || active.entries[0];
  if (!entry) { if (strip) strip.remove(); photoSig = null; return; }
  // 3.6.0: panel kouče se může přesunout (nejdřív u sérií, pak pod plán) —
  // foto drž vždy hned za ním, ať nezůstane uvnitř řádku série.
  if (strip && strip.previousElementSibling !== panel) panel.after(strip);

  /* Fotka se mohla ztratit přepisem poznámky jinou vrstvou —
   * vrátit ze zrcadla (jednorázový commit, pak už nic nemění). */
  if (m.rehydrateMachinePhoto(JSON.parse(JSON.stringify(S)), entry.id)) {
    commit((draft) => { m.rehydrateMachinePhoto(draft, entry.id); });
    return; // store subscribe vyvolá další render s fotkou
  }

  const photo = m.photoOf(S, entry.id);
  const name = nameMap().get(entry.id) || entry.id;
  /* Podpis záměrně neobsahuje stav sbalení: přepnutí hlavičky mění
   * jen atributy na místě, karta se nepřestavuje (miniatura ani
   * časovač pauzy vedle ní se nedotknou). */
  const sig = [active.id, entry.id, photo ? photo.length : 0].join(':');
  if (strip && photoSig === sig && strip.previousElementSibling === panel) {
    syncPhotoCollapsed(strip, S);
    return;
  }
  photoSig = sig;
  const collapsed = photoCollapsed(S);

  const fresh = el('section', undefined,
    'rx-m-photo ' + (collapsed ? 'is-collapsed' : 'is-expanded'));
  fresh.id = 'rx-m-photo';
  fresh.dataset.rxBlock = 'photo';
  fresh.setAttribute('aria-label', 'Foto nastavení stroje');
  const head = el('button', undefined, 'rx-m-photo-head');
  head.type = 'button';
  head.dataset.rxCollapse = 'photo';
  head.setAttribute('aria-expanded', String(!collapsed));
  head.setAttribute('aria-controls', 'rx-collapse-photo');
  const headLabel = el('span', undefined, 'rx-m-photo-head-label');
  headLabel.append(el('strong', 'Foto nastavení stroje'),
    el('span', photo ? 'Uložená fotka' : 'Bez fotky', 'rx-m-photo-status'));
  head.append(headLabel,
    el('span', collapsed ? '▸' : '▾', 'rx-m-collapse-arrow'));
  head.querySelector('.rx-m-collapse-arrow').setAttribute('aria-hidden', 'true');
  head.onclick = () => {
    commit((draft) => {
      const raw = draft.repapexCoach.collapsed;
      const prev = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
      draft.repapexCoach.collapsed = { ...prev, photo: !photoCollapsed(draft) };
    });
    syncPhotoCollapsed(fresh, state());
    schedule();
  };
  const collapseBody = el('div', undefined, 'rx-m-photo-collapse-body');
  collapseBody.id = 'rx-collapse-photo';
  collapseBody.hidden = collapsed;
  const row = el('div', undefined, 'rx-m-photo-row');
  const thumb = btn('', () => { if (photo) openPhotoSheet(entry.id, name, photo); }, 'rx-m-thumb');
  if (photo) {
    const img = el('img');
    img.src = photo;
    img.alt = 'Foto nastavení stroje — ' + name + ' (klepnutím zvětšit)';
    thumb.append(img);
    thumb.setAttribute('aria-label', 'Zvětšit foto nastavení stroje');
  } else {
    thumb.textContent = 'Bez fotky';
    thumb.disabled = true;
  }
  const body = el('div', undefined, 'rx-m-photo-body');
  body.append(el('strong', 'Foto nastavení stroje'),
    el('span', photo
      ? 'Uložená u cviku ' + name + '. Klepnutím na miniaturu ji zvětšíš.'
      : 'Vyfoť sedlo, zarážky a kolíky u cviku ' + name + ' — příště nastavíš stroj podle fotky.'));
  const noticeEl = el('p', '', 'rx-m-notice');
  noticeEl.setAttribute('aria-live', 'polite');
  const notice = (text, isError) => {
    noticeEl.textContent = text;
    if (isError) noticeEl.setAttribute('role', 'alert');
    else noticeEl.removeAttribute('role');
  };

  const makeInput = (capture) => {
    const input = el('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (capture) input.setAttribute('capture', 'environment');
    input.hidden = true;
    input.onchange = async () => {
      const file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      notice('Zmenšuji fotku…');
      try {
        const url = await fileToPhotoDataUrl(file);
        let result = null;
        commit((draft) => { result = m.applyMachinePhoto(draft, entry.id, url); });
        if (result && result.applied) {
          notice('Fotka uložená (' + Math.round(result.chars * 3 / 4 / 1024) + ' kB).');
          photoSig = null;
          schedule();
        } else {
          notice('Fotku se nepodařilo uložit: ' + ((result && result.error) || 'neznámá chyba'), true);
        }
      } catch {
        notice('Fotku se nepodařilo zpracovat. Zkus jiný snímek.', true);
      }
    };
    return input;
  };
  const cameraInput = makeInput(true);
  const galleryInput = makeInput(false);
  const actions = el('div', undefined, 'rx-m-photo-actions');
  actions.append(
    btn(photo ? 'Přefotit' : 'Vyfotit', () => cameraInput.click(), 'rx-m-btn is-primary'),
    btn('Vybrat z galerie', () => galleryInput.click()),
  );
  if (photo) {
    actions.append(btn('Smazat fotku', () => {
      if (!confirm('Smazat foto nastavení stroje u cviku ' + name + '? Textová poznámka zůstane.')) return;
      commit((draft) => { m.removeMachinePhoto(draft, entry.id); });
      photoSig = null;
      schedule();
    }, 'rx-m-btn is-danger'));
  }
  body.append(actions, noticeEl, cameraInput, galleryInput);
  row.append(thumb, body);
  collapseBody.append(row);
  fresh.append(head, collapseBody);
  if (strip) strip.replaceWith(fresh);
  else panel.after(fresh);
}

/* ---------- sekundární časovač ---------- */

let timer = null;
let timerInterval = null;
let timerFinishedAnnounced = false;

function ensureTimer() {
  if (!timer) {
    const preset = state().repapexCoach?.featuresM?.timerPresetSec;
    timer = M().createTimer({
      mode: 'countdown',
      durationSec: Number.isFinite(preset) && preset > 0 ? preset : 60,
    });
  }
  return timer;
}
function timerTick() {
  const view = M().timerView(ensureTimer(), Date.now());
  renderDock();
  const clock = document.getElementById('rx-m-clock');
  if (clock) {
    clock.textContent = M().fmtClock(view.displaySec);
    clock.classList.toggle('is-done', view.finished);
  }
  if (view.finished && !timerFinishedAnnounced) {
    timerFinishedAnnounced = true;
    stopTimerInterval();
    try { navigator.vibrate?.([200, 100, 200]); } catch { /* bez vibrací */ }
    renderDock();
  }
  if (!view.running && !view.finished) stopTimerInterval();
}
function startTimerInterval() {
  if (timerInterval) return;
  timerInterval = setInterval(timerTick, 250);
}
function stopTimerInterval() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
}

function renderDock() {
  const m = M();
  if (!m) return;
  let dock = document.getElementById('rx-m-dock');
  const view = m.timerView(ensureTimer(), Date.now());
  const inWorkout = !!document.getElementById('repapex-inline-coach');
  const show = inWorkout || view.running || view.finished
    || (timer && timer.accumulatedMs > 0);
  if (!show) { if (dock) dock.remove(); return; }
  if (!dock) {
    dock = el('div', undefined, 'rx-m-dock');
    dock.id = 'rx-m-dock';
    document.body.append(dock);
  }
  const label = view.finished
    ? 'Časovač: hotovo'
    : 'Časovač ' + m.fmtClock(view.displaySec) + (view.running ? '' : ' (pozastaveno)');
  let button = dock.querySelector('.rx-m-dock-btn');
  if (!button) {
    button = btn('', () => openTimerSheet(), 'rx-m-dock-btn');
    dock.append(button);
  }
  if (button.textContent !== label) button.textContent = label;
  button.setAttribute('aria-label', 'Sekundární časovač — ' + label + '. Klepnutím otevřít ovládání.');
  button.classList.toggle('is-running', view.running);
  button.classList.toggle('is-done', view.finished);
}

function closeSheet() {
  document.getElementById('rx-m-sheet')?.remove();
}

function openTimerSheet() {
  const m = M();
  closeSheet();
  const backdrop = el('div', undefined, 'rx-m-sheet-backdrop');
  backdrop.id = 'rx-m-sheet';
  const sheet = el('section', undefined, 'rx-m-sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'Sekundární časovač');
  const head = el('div', undefined, 'rx-m-head');
  const titles = el('div');
  titles.append(el('p', 'Vedle pauzy mezi sériemi', 'rx-m-eyebrow'),
    el('h3', 'Sekundární časovač', 'rx-m-title'));
  head.append(titles, btn('Zavřít', closeSheet));
  sheet.append(head);
  sheet.append(el('p',
    'Nezávislý na pauze mezi sériemi — na protažení, kardio nebo supersety. Na konci zavibruje.',
    'rx-m-sub'));

  const clock = el('p', m.fmtClock(m.timerView(ensureTimer(), Date.now()).displaySec), 'rx-m-clock');
  clock.id = 'rx-m-clock';
  clock.setAttribute('role', 'timer');
  clock.setAttribute('aria-live', 'off');
  sheet.append(clock);

  const modeChips = el('div', undefined, 'rx-m-chips');
  modeChips.setAttribute('role', 'group');
  modeChips.setAttribute('aria-label', 'Režim časovače');
  const renderModes = () => {
    modeChips.replaceChildren();
    for (const [mode, label] of [['countdown', 'Odpočet'], ['stopwatch', 'Stopky']]) {
      const chip = btn(label, () => {
        const preset = state().repapexCoach?.featuresM?.timerPresetSec;
        timer = m.createTimer({ mode, durationSec: preset || 60 });
        timerFinishedAnnounced = false;
        stopTimerInterval();
        renderModes(); renderPresets(); timerTick();
      }, 'rx-m-chip');
      chip.setAttribute('aria-pressed', String(ensureTimer().mode === mode));
      modeChips.append(chip);
    }
  };

  const presets = el('div', undefined, 'rx-m-chips');
  presets.setAttribute('role', 'group');
  presets.setAttribute('aria-label', 'Předvolby odpočtu');
  const renderPresets = () => {
    presets.replaceChildren();
    if (ensureTimer().mode !== 'countdown') return;
    for (const sec of [30, 60, 120, 180, 300]) {
      const chip = btn(m.fmtClock(sec), () => {
        timer = m.createTimer({ mode: 'countdown', durationSec: sec });
        timerFinishedAnnounced = false;
        stopTimerInterval();
        commit((S) => {
          S.repapexCoach.featuresM = {
            ...(S.repapexCoach.featuresM || {}), timerPresetSec: sec,
          };
        });
        renderPresets(); timerTick();
      }, 'rx-m-chip');
      chip.setAttribute('aria-pressed',
        String(ensureTimer().durationSec === sec && !ensureTimer().running
          && ensureTimer().accumulatedMs === 0));
      presets.append(chip);
    }
  };
  sheet.append(modeChips, presets);

  const customRow = el('div', undefined, 'rx-m-row');
  const custom = el('input', undefined, 'rx-m-input');
  custom.type = 'number';
  custom.min = '5'; custom.max = '7200'; custom.step = '5';
  custom.placeholder = 'sekund';
  custom.setAttribute('aria-label', 'Vlastní délka odpočtu v sekundách');
  customRow.append(custom, btn('Nastavit vlastní', () => {
    const sec = Math.round(Number(custom.value));
    if (!Number.isFinite(sec) || sec < 5 || sec > 7200) return;
    timer = m.createTimer({ mode: 'countdown', durationSec: sec });
    timerFinishedAnnounced = false;
    stopTimerInterval();
    commit((S) => {
      S.repapexCoach.featuresM = {
        ...(S.repapexCoach.featuresM || {}), timerPresetSec: sec,
      };
    });
    renderModes(); renderPresets(); timerTick();
  }));
  sheet.append(customRow);

  const controls = el('div', undefined, 'rx-m-row');
  const startPause = btn('Start', () => {
    const view = m.timerView(ensureTimer(), Date.now());
    if (view.running) {
      timer = m.timerPause(timer, Date.now());
      stopTimerInterval();
    } else {
      if (view.finished) timerFinishedAnnounced = false;
      timer = m.timerStart(timer, Date.now());
      startTimerInterval();
    }
    syncControls(); timerTick();
  }, 'rx-m-btn is-primary');
  const reset = btn('Reset', () => {
    timer = m.timerReset(timer);
    timerFinishedAnnounced = false;
    stopTimerInterval();
    syncControls(); renderPresets(); timerTick();
  });
  const minus = btn('−15 s', () => {
    timer = m.timerAdjust(timer, -15, Date.now());
    timerTick();
  });
  const plus = btn('+15 s', () => {
    timer = m.timerAdjust(timer, 15, Date.now());
    if (m.timerView(timer, Date.now()).running) startTimerInterval();
    timerTick();
  });
  const syncControls = () => {
    const view = m.timerView(ensureTimer(), Date.now());
    startPause.textContent = view.running ? 'Pauza' : (view.finished ? 'Znovu' : 'Start');
    const isCountdown = ensureTimer().mode === 'countdown';
    minus.disabled = !isCountdown;
    plus.disabled = !isCountdown;
  };
  controls.append(minus, startPause, plus, reset);
  sheet.append(controls);

  backdrop.append(sheet);
  backdrop.onclick = (e) => { if (e.target === backdrop) closeSheet(); };
  backdrop.onkeydown = (e) => { if (e.key === 'Escape') closeSheet(); };
  document.body.append(backdrop);
  renderModes(); renderPresets(); syncControls(); timerTick();
  startPause.focus();
}

/* ---------- automatický přechod na další cvik ---------- */

let prevComplete = null; // {activeId, flags:[bool]}
let advanceTimer = null;
let toastTimer = null;

function supersetKeysFor(S, entries) {
  const m = M();
  return entries.map((entry) => {
    const routine = (S.routines || []).find((r) => r && r.id === entry.rid);
    const config = routine && (routine.ex || []).find((e) => e && e.id === entry.id);
    const prescription = routine?.pdf?.prescriptions?.[entry.id]
      || (entry.pdfOriginId ? routine?.pdf?.prescriptions?.[entry.pdfOriginId] : null);
    return m.supersetKeyOf(entry, config || prescription);
  });
}

function showAdvanceToast(fromIndex, toIndex) {
  document.getElementById('rx-m-toast')?.remove();
  if (toastTimer) clearTimeout(toastTimer);
  const toast = el('div', undefined, 'rx-m-toast');
  toast.id = 'rx-m-toast';
  toast.setAttribute('role', 'status');
  const name = nameMap().get(state().active?.entries?.[toIndex]?.id) || 'další cvik';
  toast.append(el('span', 'Cvik hotový — přecházím na: ' + name));
  toast.append(btn('Zpět', () => {
    commit((S) => { if (S.active) S.active.cur = fromIndex; });
    toast.remove();
  }));
  document.body.append(toast);
  toastTimer = setTimeout(() => toast.remove(), 6000);
}

function checkAutoAdvance() {
  const m = M();
  const S = state();
  const active = S.active;
  if (!m || !active || !Array.isArray(active.entries) || active.editingWorkoutId) {
    prevComplete = null;
    return;
  }
  const flags = active.entries.map((e) => m.isEntryComplete(e));
  const prev = prevComplete;
  prevComplete = { activeId: active.id, flags };
  if (!prev || prev.activeId !== active.id) return; // otevření tréninku nepřechází
  const transitions = flags
    .map((done, i) => (done && !prev.flags[i] ? i : -1))
    .filter((i) => i >= 0);
  if (!transitions.length || !m.autoAdvanceOn(S)) return;
  const cur = Number.isInteger(active.cur) ? active.cur : 0;
  /* Přechází se jen z právě zobrazeného cviku — dokončení jiného
   * cviku v seznamu/supersetu uživatele nikam netahá. */
  if (!transitions.includes(cur)) return;
  const decision = m.nextExerciseDecision({
    entries: active.entries, completedIndex: cur, enabled: true,
    supersetKeys: supersetKeysFor(S, active.entries),
  });
  if (!decision.advance) return;
  if (advanceTimer) clearTimeout(advanceTimer);
  const fromIndex = cur, toIndex = decision.toIndex, activeId = active.id;
  /* Krátká prodleva na dopsání RIR / odškrtnutí omylem; když mezitím
   * uživatel sám přepne cvik nebo sérii odškrtne, přechod se zruší. */
  advanceTimer = setTimeout(() => {
    advanceTimer = null;
    const now = state();
    if (!now.active || now.active.id !== activeId) return;
    if ((Number.isInteger(now.active.cur) ? now.active.cur : 0) !== fromIndex) return;
    const recheck = m.nextExerciseDecision({
      entries: now.active.entries, completedIndex: fromIndex,
      enabled: m.autoAdvanceOn(now),
      supersetKeys: supersetKeysFor(now, now.active.entries),
    });
    if (!recheck.advance || recheck.toIndex !== toIndex) return;
    commit((draft) => { if (draft.active) draft.active.cur = toIndex; });
    showAdvanceToast(fromIndex, toIndex);
    schedule();
  }, 900);
}

/* ---------- render smyčka s pojistkami ---------- */

let renderQueued = false;
let renderTimes = [];
function schedule() {
  if (renderQueued) return;
  const now = Date.now();
  renderTimes = renderTimes.filter((t) => now - t < 2000);
  renderQueued = true;
  const run = () => {
    renderQueued = false;
    renderTimes.push(Date.now());
    try { renderPhotoStrip(); } catch { /* vrstva nesmí shodit aplikaci */ }
    try { renderDock(); } catch { /* ditto */ }
    renderCards().catch(() => {});
  };
  if (renderTimes.length > 40) setTimeout(() => requestAnimationFrame(run), 250);
  else requestAnimationFrame(run);
}

function mount() {
  if (!M()) return; // čisté jádro se nenačetlo — aplikace běží dál bez M
  store.subscribe(() => { checkAutoAdvance(); schedule(); });
  window.RepApexDomObserver?.subscribe(schedule, {
    when: () => !!document.querySelector(
      '.th-overlay, .rc-overlay, #repapex-inline-coach'),
  });
  /* Obsah overlayů (záložky hubu, async kreslení kouče) sdílený
   * observer záměrně nedoručuje, proto po kliknutí pár opakování. */
  document.addEventListener('click', (ev) => {
    // Opakování mají smysl jen kolem hubu/kouče/panelu v tréninku;
    // klik kdekoli jinde (každé tlačítko série) nemá budit rendery.
    const relevant = document.querySelector('.th-overlay, .rc-overlay, #repapex-inline-coach')
      || ev.target.closest?.('#training-hub-launch, .oga-home-cards, #rx-m-dock');
    if (!relevant) return;
    schedule();
    setTimeout(schedule, 350);
    setTimeout(schedule, 1000);
    setTimeout(schedule, 2200);
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { timerTick(); schedule(); }
  });
  checkAutoAdvance();
  schedule();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}

window.RepApexFeaturesMUI = {
  openTimerSheet, schedule,
  _internals: { renderCards, renderPhotoStrip, checkAutoAdvance, photoCollapsed, syncPhotoCollapsed },
};
