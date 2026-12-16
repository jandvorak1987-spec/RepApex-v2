// RepApex 3 – nástroje z RepApex v2 nad základem Coach 1.4.89:
//  * Najdi split (generátor rozpisu podle objemu, frekvence, času a priorit – repapex-split-engine.js),
//  * rychlý start Programů A/B/C/D,
//  * převod progrese plánových sestav (z progrese se vyřazují jen odlehčovací týdny) a oprava
//    poškozených záznamů ze starších verzí (spolu s repapex-preboot.js).
// Coach HUD (src/repapex-hud.js) zůstává beze změny; tento modul nemá vlastní HUD ani plovoucí tlačítka –
// vstupy jsou v listu Plány (repapex-plans-hub.js).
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
      r.excludeFromProgression = false;
      r.pdf.nativeRoutineSignature = 'off|false';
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

let repaired = false;
function tryRepair() {
  if (repaired || !store.getState().ready) return;
  repaired = true;
  try {
    try { migratePlanProgression(); } catch (err) { console.warn('RepApex: převod progrese plánů', err); }
    const own = repairLegacyData();
    if (own < 0) { repaired = false; return; }
    const n = own + (Number(localStorage.getItem('repapex_preboot_fixed')) || 0);
    localStorage.removeItem('repapex_preboot_fixed');
    if (n) setTimeout(() => toast(`Opraveno ${n} poškozených záznamů ze starší verze`), 800);
  } catch (err) {
    console.error('RepApex repair', err);
  }
}

// Kouč (repapex-coach-core.js) hledá cviky v globalThis.OpenGymCatalog, který bundle nevytváří – bez něj
// ukazoval u katalogových cviků ID místo názvu a objem na svaly počítal jako 0. Doplníme ho z knihovny.
try { if (!globalThis.OpenGymCatalog) globalThis.OpenGymCatalog = exerciseLibrary(); } catch {}

// Fotky nastavení stroje ze stavu (Coach 1.4.89, obnovená záloha) přesuneme do IndexedDB
// (repapex-photo-store.js). Ze stavu je mažeme až po potvrzeném zápisu na disk.
let photosMoving = false;
async function migrateMachinePhotos() {
  const ps = globalThis.RepApexPhotoStore;
  if (photosMoving || !ps || !(await ps.ready) || !ps.available) return;
  const coach = store.getState().S?.repapexCoach;
  if (!coach) return;
  const found = new Map();
  for (const [id, v] of Object.entries(coach.machinePhoto || {})) {
    const url = typeof v === 'string' ? v : v?.photo;
    if (typeof url === 'string' && url.startsWith('data:image/')) found.set(id, { url, at: v?.photoUpdatedAt });
  }
  for (const [id, v] of Object.entries(coach.machineSetup || {})) {
    if (v && typeof v.photo === 'string' && v.photo.startsWith('data:image/')) found.set(id, { url: v.photo, at: v.photoUpdatedAt });
  }
  if (!found.size) return;
  photosMoving = true;
  try {
    for (const [id, f] of found) if (!ps.has(id)) await ps.put(id, f.url, Number(f.at) || Date.now());
    store.getState().update((d) => {
      const c = d.repapexCoach;
      if (!c) return;
      for (const id of found.keys()) {
        if (c.machinePhoto) delete c.machinePhoto[id];
        const v = c.machineSetup?.[id];
        if (v && typeof v === 'object' && 'photo' in v) {
          const { photo, ...rest } = v;
          c.machineSetup[id] = { ...rest, photoUpdatedAt: Number(v.photoUpdatedAt) || Date.now() };
        }
      }
      if (c.machinePhoto && !Object.keys(c.machinePhoto).length) delete c.machinePhoto;
    });
    store.getState().saveNow?.();
  } catch (e) {
    console.warn('RepApex: přesun fotek strojů', e);
  } finally {
    photosMoving = false;
  }
}

window.RepApex = { version: '3.3.0', repair: repairLegacyData, openSplitBuilder, openProgramLauncher, generateSplit, PROGRAMS };
tryRepair();
const unsub = store.subscribe((a) => { if (a.ready) { tryRepair(); if (repaired) unsub(); } });
// Kontrola i po každé změně stavu: obnova zálohy může fotky do stavu vrátit.
let photoCheckAt = 0;
store.subscribe((a) => {
  if (!a.ready || photosMoving || Date.now() - photoCheckAt < 2000) return;
  photoCheckAt = Date.now();
  const c = a.S?.repapexCoach;
  if (c && (Object.keys(c.machinePhoto || {}).length || Object.values(c.machineSetup || {}).some((v) => v && v.photo))) migrateMachinePhotos();
});
if (store.getState().ready) migrateMachinePhotos();
