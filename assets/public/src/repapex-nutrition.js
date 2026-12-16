/*
 * RepApex v2.7 · Výživa – karta na Domů a list „Výživa“ (Přehled · Nastavení · Doplňky).
 *
 * Váha se bere z nativního vážení aplikace (S.bodyweight), cíl se ukládá i do nativního S.rateGoal,
 * takže graf váhy, hodnocení plánu i výživa znají stejný cíl. Profil výživy a týdenní kontroly jsou
 * v malém samostatném klíči localStorage (repapex_nutrition_v1), ne v hlavním stavu aplikace.
 * Bez deníku jídla, bez databáze potravin a bez síťových volání – vše offline.
 */
import { r as store } from '../assets/useStore-DndfNqgN.js';
import { ACTIVITY, GOALS, targets, weightTrend, weeklyCheck, nativeRateGoal, splitByDay } from './repapex-nutrition-core.js';

const LS = 'repapex_nutrition_v1';
const DAY = 86400000;
const S = () => store.getState().S || {};
const route = () => (location.hash.replace(/^#!?/, '') || '/').split('?')[0];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (v) => String(Math.round(Number(v) * 10) / 10).replace('.', ',');
const rate2 = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${String(Math.abs(Math.round(Number(v) * 100) / 100)).replace('.', ',')}`;
const vibrate = (p) => { try { navigator.vibrate?.(p); } catch {} };

function appReady() {
  const s = store.getState();
  return !!(s.ready && (s.user || s.isGuest?.()) && !s.needsMobileOnboarding && !s.permSteps && !s.tourSandbox);
}
function load() {
  try { return { checks: [], ...JSON.parse(localStorage.getItem(LS) || '{}') }; } catch { return { checks: [] }; }
}
function save(p) {
  p.checks = (p.checks || []).slice(-30);
  localStorage.setItem(LS, JSON.stringify(p));
  rev++;
}
let rev = 0;

// RepApex 3: obrazovka Výživa z Coach (RepApexIron) má vlastní cíle pro tréninkový a volný den
// v S.repapexCoach.nutrition.targets. Spočítaný cíl do ní propíšeme, aby obě místa ukazovala totéž.
// Ručně zadané cíle v Iron nepřepisujeme: měníme je jen když jsou prázdné nebo je tam náš poslední zápis.
// 3.5.9: tréninkový a volný den mají vlastní cíl (stejný týdenní součet, rozdíl v sacharidech).
const pick = (x) => ({ kcal: x.kcal, protein: x.protein, carbs: x.carbs, fat: x.fat });
function syncIron(t, split) {
  if (!t || !split) return;
  const want = { training: pick(split.training), rest: pick(split.rest) };
  const p = load();
  const prev = p.ironSync || null;
  // starší verze ukládala jeden společný cíl {kcal,…}; novější {training, rest}
  const lastFor = (kind) => JSON.stringify(prev ? (prev.training ? prev[kind] : prev) : null);
  const same = (x, kind) => !x || ['kcal', 'protein', 'carbs', 'fat'].every((k) => x[k] == null)
    || JSON.stringify(pick(x)) === lastFor(kind);
  const cur = store.getState().S?.repapexCoach?.nutrition?.targets || {};
  if (!same(cur.training, 'training') || !same(cur.rest, 'rest')) return;
  if (JSON.stringify(want) === JSON.stringify(prev)) return;
  store.getState().update((d) => {
    d.repapexCoach = d.repapexCoach || {};
    d.repapexCoach.nutrition = d.repapexCoach.nutrition || {};
    d.repapexCoach.nutrition.targets = { training: { ...want.training }, rest: { ...want.rest } };
  });
  store.getState().saveNow?.();
  p.ironSync = want;
  localStorage.setItem(LS, JSON.stringify(p));
}
const todayIso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// Počet tréninků týdně: dny zvolené u plánu, jinak průměr za poslední 4 týdny, jinak 3.
function trainingDaysPerWeek(st) {
  try {
    const c = window.RepApexPlanDays?.currentPlanDays?.(st);
    if (c?.days?.length) return { n: c.days.length, src: 'plan' };
  } catch {}
  const from = new Date(Date.now() - 28 * DAY);
  const iso = from.getFullYear() + '-' + String(from.getMonth() + 1).padStart(2, '0') + '-' + String(from.getDate()).padStart(2, '0');
  const days = new Set((st.workouts || []).filter((w) => w?.d >= iso).map((w) => w.d));
  if (days.size >= 4) return { n: Math.round(days.size / 4), src: 'history' };
  return { n: 3, src: 'default' };
}
function todayIsTraining(st) {
  const iso = todayIso();
  if (st.active) return true;
  if ((st.workouts || []).some((w) => w?.d === iso)) return true;
  try {
    const c = window.RepApexPlanDays?.currentPlanDays?.(st);
    if (c?.days?.includes(window.RepApexPlanDays.isoWd(new Date()))) return true;
  } catch {}
  return false;
}
function openIron() {
  closeSheet();
  setTimeout(() => window.RepApexIron?.openNutrition?.(), 260);
}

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
  el.classList.add('is-visible');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('is-visible'), 2800);
}

// Váha v kg: nativní vážení (trend), jinak váha zadaná při nastavení.
function kgOf(v) { return S().unit === 'lb' ? v / 2.2046226218 : v; }
function state() {
  const p = load();
  const st = S();
  const bw = (st.bodyweight || []).map((x) => ({ d: x.d, w: kgOf(Number(x.w)) }));
  const tr = weightTrend(bw);
  const weight = tr.trend || Number(p.weight) || 0;
  const sex = p.sex || (st.body === 'female' ? 'female' : 'male');
  const ready = !!(p.setup && weight > 0 && p.height > 0 && p.age > 0);
  const t = ready ? targets({ ...p, sex, weight }) : null;
  const tdw = trainingDaysPerWeek(st);
  const split = t ? splitByDay(t, tdw.n) : null;
  const isTraining = todayIsTraining(st);
  const lastCheck = (p.checks || []).slice(-1)[0];
  const due = ready && Date.now() - (lastCheck?.at || p.startAt || Date.now()) >= 7 * DAY;
  return { p, tr, weight, sex, ready, t, due, split, tdw, isTraining };
}

// ---- Karta na Domů ------------------------------------------------------------------------------
function anchor() {
  const narrow = document.querySelector('#root .narrow');
  if (!narrow) return null;
  const review = narrow.querySelector(':scope > #repapex-review-card');
  if (review) return review;
  const first = [...narrow.querySelectorAll(':scope > .card')].find((c) => !c.id?.startsWith('repapex-'));
  return first || narrow.querySelector(':scope > .hdr');
}

function ensureCard() {
  const onHome = appReady() && ['', '/', '/home'].includes(route()) && !S().active;
  let card = document.getElementById('repapex-nutri-card');
  const s = state();
  if (!onHome || s.p.hidden) { card?.remove(); return; }
  const a = anchor();
  if (!a) return;
  const st = S();
  const sig = [rev, s.ready, s.t?.kcal, s.tr.trend, s.tr.ratePerWeek, s.due, (st.bodyweight || []).length, s.split?.trainingDays, s.isTraining].join('|');
  if (card && card.previousElementSibling === a && card.dataset.sig === sig) return;
  if (s.ready) syncIron(s.t, s.split); // i pro starší uložený rovný cíl
  if (!card) {
    card = document.createElement('section');
    card.id = 'repapex-nutri-card';
    card.className = 'card repapex-nutri';
    card.setAttribute('aria-label', 'Výživa');
  }
  if (card.previousElementSibling !== a) a.insertAdjacentElement('afterend', card);
  card.dataset.sig = sig;
  if (!s.ready) {
    card.innerHTML = `<div class="nu-head"><span class="nu-title">Výživa</span></div>
      <p class="nu-text">Spočítám ti kalorie a makra podle cíle a podle trendu váhy je každý týden doladím. Bez počítání každého jídla.</p>
      <div class="nu-actions"><button type="button" class="rv-btn" data-act="hide">Nezajímá mě</button><button type="button" class="rv-btn is-primary" data-act="setup">Nastavit</button></div>`;
  } else {
    const t = s.t;
    const goal = GOALS[s.p.goal]?.label || '';
    const rate = s.tr.ratePerWeek != null && s.tr.enough ? `${rate2(s.tr.ratePerWeek)} kg/týden` : 'trend zatím nemám';
    card.innerHTML = `<button type="button" class="nu-open" data-act="open" aria-label="Otevřít výživu">
        <div class="nu-head"><span class="nu-title">Výživa</span><span class="nu-sub">${esc(goal)}${t.perWeekKg ? ` · cíl ${rate2(t.perWeekKg)} kg/týden` : ''}</span></div>
        ${(() => { const d = s.isTraining ? s.split.training : s.split.rest; const o = s.isTraining ? s.split.rest : s.split.training; return `
        <div class="nu-kcal"><b>${d.kcal}</b> kcal dnes · ${s.isTraining ? 'tréninkový den' : 'volný den'}</div>
        <div class="nu-macros"><span><b>${d.protein} g</b> bílkoviny</span><span><b>${d.fat} g</b> tuky</span><span><b>${d.carbs} g</b> sacharidy</span></div>
        <div class="nu-trend">${s.isTraining ? 'Volný den' : 'Tréninkový den'}: ${o.kcal} kcal · ${o.carbs} g sacharidů</div>`; })()}
        <div class="nu-trend">Váha ${s.tr.trend ? `${num(s.tr.trend)} kg (trend)` : `${num(s.weight)} kg`} · ${esc(rate)}</div>
      </button>
      ${s.due ? '<div class="nu-due"><span>Je čas na týdenní kontrolu.</span><button type="button" class="rv-btn is-primary" data-act="check">Zkontrolovat</button></div>' : ''}`;
  }
  card.querySelector('[data-act="setup"]')?.addEventListener('click', () => openSheet('settings'));
  card.querySelector('[data-act="open"]')?.addEventListener('click', () => openSheet('overview'));
  card.querySelector('[data-act="check"]')?.addEventListener('click', () => openSheet('overview'));
  card.querySelector('[data-act="hide"]')?.addEventListener('click', () => {
    const p = load();
    p.hidden = true;
    save(p);
    toast('Karta výživy skrytá. Najdeš ji v listu Plány → Výživa.');
    ensureCard();
  });
}

// ---- List Výživa --------------------------------------------------------------------------------
let sheet = null;
let tab = 'overview';
let prevFocus = null;

function closeSheet() {
  if (!sheet) return;
  const s = sheet;
  sheet = null;
  s.classList.remove('is-open');
  document.removeEventListener('keydown', onKey);
  setTimeout(() => s.remove(), 240);
  prevFocus?.focus?.();
  ensureCard();
}
const onKey = (e) => e.key === 'Escape' && closeSheet();

function openSheet(which = 'overview') {
  tab = which;
  if (!sheet) {
    prevFocus = document.activeElement;
    sheet = document.createElement('div');
    sheet.className = 'repapex-ph repapex-nu-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', 'Výživa');
    sheet.innerHTML = `<section class="repapex-ph-panel"><div class="repapex-ph-grab"></div>
      <header class="repapex-ph-head"><h2>Výživa</h2><button type="button" class="repapex-ph-x" aria-label="Zavřít">✕</button></header>
      <div class="nu-tabs" role="tablist"></div><div class="repapex-ph-body nu-body"></div></section>`;
    sheet.addEventListener('click', (e) => e.target === sheet && closeSheet());
    sheet.querySelector('.repapex-ph-x').addEventListener('click', closeSheet);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(sheet);
    requestAnimationFrame(() => sheet?.classList.add('is-open'));
  }
  renderSheet();
}

function renderSheet() {
  if (!sheet) return;
  const s = state();
  if (!s.ready && tab === 'overview') tab = 'settings';
  const tabs = [['overview', 'Přehled'], ['settings', 'Nastavení'], ['supps', 'Doplňky']];
  const tl = sheet.querySelector('.nu-tabs');
  tl.innerHTML = tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? 'is-on' : ''}" data-tab="${k}"${k === 'overview' && !s.ready ? ' disabled' : ''}>${l}</button>`).join('');
  tl.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; renderSheet(); }));
  const body = sheet.querySelector('.nu-body');
  if (tab === 'overview') renderOverview(body, s);
  else if (tab === 'settings') renderSettings(body, s);
  else renderSupps(body, s);
  body.scrollTop = 0;
}

function daysLeft(from) {
  const d = Math.max(1, Math.ceil((7 * DAY - (Date.now() - (from || Date.now()))) / DAY));
  return d === 1 ? '1 den' : d < 5 ? `${d} dny` : `${d} dní`;
}

function spark(points) {
  if (!points || points.length < 3) return '';
  const min = Math.min(...points), max = Math.max(...points), span = Math.max(0.5, max - min);
  const W = 300, H = 56;
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${((i / (points.length - 1)) * W).toFixed(1)},${(H - 4 - ((v - min) / span) * (H - 8)).toFixed(1)}`).join(' ');
  return `<svg class="nu-spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trend váhy za posledních ${points.length} dní, od ${num(points[0])} do ${num(points[points.length - 1])} kg"><path d="${d}" /></svg>`;
}

function renderOverview(body, s) {
  const t = s.t;
  const adj = Number(s.p.adjust) || 0;
  const checks = (s.p.checks || []).slice(-4).reverse();
  body.innerHTML = `
    <div class="nu-block nu-hero">
      <div class="nu-day-split">
        <div class="nu-day${s.isTraining ? ' is-today' : ''}"><span>Tréninkový den${s.isTraining ? ' · dnes' : ''}</span><b>${s.split.training.kcal} kcal</b><small>${s.split.training.carbs} g sacharidů</small></div>
        <div class="nu-day${s.isTraining ? '' : ' is-today'}"><span>Volný den${s.isTraining ? '' : ' · dnes'}</span><b>${s.split.rest.kcal} kcal</b><small>${s.split.rest.carbs} g sacharidů</small></div>
      </div>
      <div class="nu-macro-grid">
        <div><b>${t.protein} g</b><span>bílkoviny · ${num(t.proteinPerKg)} g/kg</span></div>
        <div><b>${t.fat} g</b><span>tuky</span></div>
        <div><b>${t.kcal} kcal</b><span>průměr na den</span></div>
      </div>
      <p class="nu-small">Týdně ${s.split.trainingDays} ${s.split.trainingDays < 5 ? 'tréninky' : 'tréninků'} (${s.tdw.src === 'plan' ? 'podle dnů plánu' : s.tdw.src === 'history' ? 'podle posledních 4 týdnů' : 'odhad, nastav dny u plánu'}). Týdenní součet je stejný jako při rovném cíli — v tréninkový den je víc sacharidů na výkon, ve volný méně.</p>
      <p class="nu-small">Bazální metabolismus ${t.bmr} kcal · výdej s aktivitou ${t.tdee - adj} kcal${adj ? ` · korekce z kontrol ${adj > 0 ? '+' : ''}${adj} kcal` : ''}.</p>
      ${t.warnings.map((w) => `<p class="nu-warn">${esc(w)}</p>`).join('')}
    </div>
    <div class="nu-block">
      <div class="nu-label">Trend váhy</div>
      ${s.tr.points?.length >= 3 ? spark(s.tr.points) : ''}
      <p class="nu-small">${s.tr.enough ? `Teď ${num(s.tr.trend)} kg, tempo ${rate2(s.tr.ratePerWeek)} kg týdně.` : `Za poslední 2 týdny ${s.tr.count14 || 0} vážení. Pro spolehlivý trend potřebuju aspoň 5 – važ se ráno po probuzení, na kartě Tělesná hmotnost.`}</p>
    </div>
    <div class="nu-block">
      <div class="nu-label">Týdenní kontrola</div>
      ${s.due ? `<p class="nu-text">Držel(a) jsi poslední týden kalorie zhruba podle cíle?</p>
        <div class="nu-seg" role="group" aria-label="Dodržení cíle">
          <button type="button" data-adh="yes">Ano</button><button type="button" data-adh="roughly">Zhruba</button><button type="button" data-adh="no">Ne</button>
        </div>` : `<p class="nu-small">${checks.length ? 'Další' : 'První'} kontrola za ${daysLeft(checks[0]?.at || s.p.startAt)}. Do té doby se važ, ideálně ráno, a jez zhruba podle cíle.</p>`}
      ${checks.map((c) => `<div class="nu-check"><span>${esc(new Date(c.at).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' }))}</span><span>${esc(c.message)}</span></div>`).join('')}
    </div>
    ${window.RepApexIron?.openNutrition ? '<button type="button" class="nu-link" data-iron>Denní záznam jídla a doplňků</button>' : ''}
    <p class="nu-foot">Výpočty jsou odhad (Mifflin-St Jeor nebo Katch-McArdle) a týdenní kontroly je zpřesňují podle skutečného trendu váhy. Nejde o lékařské doporučení.</p>`;
  body.querySelector('[data-iron]')?.addEventListener('click', openIron);
  body.querySelectorAll('[data-adh]').forEach((b) => b.addEventListener('click', () => {
    vibrate(12);
    const p = load();
    const r = weeklyCheck({ profile: { ...p, sex: s.sex, weight: s.weight }, trend: s.tr, history: p.checks, adherence: b.dataset.adh, startAt: p.startAt });
    p.adjust = (Number(p.adjust) || 0) + r.adjust;
    p.checks = [...(p.checks || []), { at: Date.now(), adherence: b.dataset.adh, off: r.off, adjusted: !!r.adjust, adjust: r.adjust, message: r.message }];
    save(p);
    { const s2 = state(); syncIron(s2.t, s2.split); }
    toast(r.adjust ? `Nový cíl: ${state().t.kcal} kcal denně.` : 'Kontrola zapsána.');
    renderSheet();
  }));
}

function renderSettings(body, s) {
  const p = s.p;
  const st = S();
  const hasWeighIns = !!s.tr.trend;
  const goal = p.goal || 'lose';
  const rates = GOALS[goal].rates;
  const rate = rates.includes(Number(p.rate)) ? Number(p.rate) : GOALS[goal].def;
  body.innerHTML = `
    <form class="nu-form" novalidate>
      <fieldset class="nu-block"><legend class="nu-label">Cíl</legend>
        <div class="nu-seg" role="radiogroup">${Object.entries(GOALS).map(([k, g]) => `<button type="button" role="radio" aria-checked="${goal === k}" class="${goal === k ? 'is-on' : ''}" data-goal="${k}">${g.label}</button>`).join('')}</div>
        ${goal === 'hold' ? '' : `<div class="nu-label nu-mt">Tempo (% váhy týdně)</div><div class="nu-seg" role="radiogroup">${rates.map((r) => `<button type="button" role="radio" aria-checked="${rate === r}" class="${rate === r ? 'is-on' : ''}" data-rate="${r}">${num(r)} %</button>`).join('')}</div>
        <p class="nu-small">${goal === 'lose' ? 'Pro udržení svalů doporučuju 0,5 %, začátečníci se zásobou tuku klidně 0,75 %.' : 'Pokročilí 0,1–0,25 %, začátečníci až 0,5 %. Rychlejší nabírání přidá hlavně tuk.'}</p>`}
      </fieldset>
      <fieldset class="nu-block nu-grid"><legend class="nu-label">O tobě</legend>
        <label>Pohlaví<select name="sex"><option value="male"${s.sex === 'male' ? ' selected' : ''}>Muž</option><option value="female"${s.sex === 'female' ? ' selected' : ''}>Žena</option></select></label>
        <label>Věk<input name="age" type="number" inputmode="numeric" min="14" max="90" value="${esc(p.age || '')}" required></label>
        <label>Výška (cm)<input name="height" type="number" inputmode="numeric" min="130" max="230" value="${esc(p.height || '')}" required></label>
        <label>Váha (kg)<input name="weight" type="number" inputmode="decimal" step="0.1" min="35" max="250" value="${esc(hasWeighIns ? num(s.tr.trend).replace(',', '.') : p.weight || '')}"${hasWeighIns ? ' disabled' : ' required'}></label>
        <label>Tělesný tuk (%) <small>volitelné</small><input name="bodyFat" type="number" inputmode="decimal" step="0.5" min="4" max="55" value="${esc(p.bodyFat || '')}"></label>
        <p class="nu-small nu-span">${hasWeighIns ? 'Váhu beru z tvého vážení v aplikaci (vyhlazený trend).' : 'Až se začneš vážit na kartě Tělesná hmotnost, budu brát váhu odtud.'}</p>
      </fieldset>
      <fieldset class="nu-block"><legend class="nu-label">Pohyb mimo trénink</legend>
        <div class="nu-radios">${ACTIVITY.map((a) => `<label class="nu-radio"><input type="radio" name="activity" value="${a.key}"${(p.activity || 'light') === a.key ? ' checked' : ''}><span>${esc(a.label)}</span></label>`).join('')}</div>
        <p class="nu-small">Když váháš mezi dvěma, vyber nižší – lidé pohyb obvykle přeceňují. Týdenní kontroly to doladí.</p>
      </fieldset>
      <p class="nu-error" role="alert" hidden></p>
      <div class="nu-actions"><button type="submit" class="rv-btn is-primary">${p.setup ? 'Uložit změny' : 'Spočítat cíl'}</button></div>
      ${p.setup ? `<div class="nu-actions nu-left"><button type="button" class="rv-link" data-act="toggle-card">${p.hidden ? 'Zobrazit kartu na Domů' : 'Skrýt kartu na Domů'}</button></div>` : ''}
    </form>`;
  const form = body.querySelector('form');
  let pick = { goal, rate };
  body.querySelectorAll('[data-goal]').forEach((b) => b.addEventListener('click', () => {
    const p2 = load();
    Object.assign(p2, collect(form, s), { goal: b.dataset.goal, rate: GOALS[b.dataset.goal].def });
    localStorage.setItem(LS, JSON.stringify(p2));
    renderSheet();
  }));
  body.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', () => {
    pick.rate = Number(b.dataset.rate);
    body.querySelectorAll('[data-rate]').forEach((x) => { const on = Number(x.dataset.rate) === pick.rate; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
  }));
  body.querySelector('[data-act="toggle-card"]')?.addEventListener('click', () => {
    const p2 = load();
    p2.hidden = !p2.hidden;
    save(p2);
    renderSheet();
    ensureCard();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = collect(form, s);
    const err = form.querySelector('.nu-error');
    const bad = [];
    if (!(v.age >= 14 && v.age <= 90)) bad.push('věk (14–90)');
    if (!(v.height >= 130 && v.height <= 230)) bad.push('výšku v cm');
    if (!hasWeighIns && !(v.weight >= 35 && v.weight <= 250)) bad.push('váhu v kg');
    if (bad.length) { err.textContent = `Doplň prosím ${bad.join(', ')}.`; err.hidden = false; return; }
    const p2 = load();
    const goalChanged = p2.goal !== pick.goal || Number(p2.rate) !== pick.rate;
    Object.assign(p2, v, { goal: pick.goal, rate: pick.goal === 'hold' ? 0 : pick.rate, setup: true });
    if (!p2.startAt || goalChanged) { p2.startAt = Date.now(); p2.adjust = 0; p2.checks = []; }
    save(p2);
    // Stejný cíl i pro graf váhy a hodnocení plánu (nativní nastavení aplikace).
    store.getState().update((d) => { d.rateGoal = nativeRateGoal(p2.goal, p2.rate); });
    store.getState().saveNow?.();
    vibrate([20, 30, 20]);
    { const s2 = state(); syncIron(s2.t, s2.split); }
    toast(`Cíl: ${state().t.kcal} kcal denně.`);
    tab = 'overview';
    renderSheet();
    ensureCard();
  });
}

function collect(form, s) {
  const f = new FormData(form);
  const n = (k) => { const v = parseFloat(String(f.get(k) ?? '').replace(',', '.')); return Number.isFinite(v) ? v : undefined; };
  return { sex: f.get('sex') || s.sex, age: n('age'), height: n('height'), weight: n('weight') ?? s.p.weight, bodyFat: n('bodyFat'), activity: f.get('activity') || 'light' };
}

async function renderSupps(body, s) {
  body.innerHTML = '<p class="nu-small">Načítám…</p>';
  const { TIERS, DISCLAIMER } = await import('./repapex-supplements.js');
  const minor = Number(s.p.age) > 0 && Number(s.p.age) < 18;
  if (!sheet || tab !== 'supps') return;
  body.innerHTML = `<p class="nu-warn">${esc(DISCLAIMER)}</p>
    ${minor ? '<p class="nu-warn">Je ti méně než 18 let: dávky kofeinu a kreatinu neuvádím. Zaměř se na jídlo, spánek a trénink.</p>' : ''}
    ${TIERS.map((tier) => `<div class="nu-block"><div class="nu-label">${esc(tier.label)}</div>
      ${tier.items.map((it) => `<div class="nu-supp">
        <div class="nu-supp-name">${esc(it.name)}</div>
        ${it.dose && !(minor && it.minor) ? `<div class="nu-supp-dose">${esc(it.dose)}</div>` : ''}
        <p class="nu-small">${esc(it.what)}</p>
        ${it.note ? `<p class="nu-small nu-note">${esc(it.note)}</p>` : ''}
      </div>`).join('')}</div>`).join('')}`;
}

// ---- Plánování ---------------------------------------------------------------------------------
let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    try { ensureCard(); } catch (e) { console.warn('RepApex výživa', e); }
  });
}
store.subscribe(schedule);
window.addEventListener('hashchange', () => setTimeout(schedule, 60));
setTimeout(schedule, 450);
setTimeout(schedule, 1200); // po kartě Hodnocení plánu (ta se počítá asynchronně)

window.RepApexNutrition = { open: openSheet, close: closeSheet, state };
