// RepApex Coach HUD & Pro Analytics (UI/UX Pro Max + useStore + overeny preklad nazvu cviku)
import { r as useStore } from './assets/useStore-DndfNqgN.js';
import * as ExMod from './assets/exercises-CVUJgN8u.js';

const STORAGE_PCT = 'repapex_backoff_pct';
const STORAGE_OPEN = 'repapex_hud_open';
const STORAGE_GYM = 'repapex_gym_mode_label';
const STORAGE_BK = 'repapex_last_backup_ts';
const STORAGE_SPARK_EX = 'repapex_spark_ex';

let restEndTs = 0;
let restTargetSec = 120;
let restVibrated = false;

function getState() {
  try {
    return useStore.getState()?.S || {};
  } catch {
    return {};
  }
}

function isValidExerciseName(val, rawId = '') {
  if (typeof val !== 'string') return false;
  const s = val.trim();
  if (s.length < 3 || s.length > 80) return false;
  if (s === rawId) return false;
  // Vyradime kody jazyku (cs, en, sk...), ID hybrid-ex-... a technicke identifikatory
  if (/^(cs|en|sk|de|es|fr|it|pt|pl|ru|zh|ja|ko|uk|nl|sv|tr|vi|ar|hi|id|th|zh-TW)$/i.test(s)) return false;
  if (/^hybrid-ex-/i.test(s)) return false;
  if (/^[0-9a-f-]{6,}$/i.test(s)) return false;
  return true;
}

function extractReadableLabel(obj, rawId = '', lang = 'cs') {
  if (!obj) return '';
  if (isValidExerciseName(obj, rawId)) return obj.trim();
  if (typeof obj !== 'object') return '';

  if (obj.i18n && typeof obj.i18n === 'object') {
    for (const code of [lang, 'cs', 'en']) {
      if (isValidExerciseName(obj.i18n[code], rawId)) return obj.i18n[code].trim();
    }
  }

  for (const k of ['name', 'title', 'label', 'cs', 'en', 'text', 'displayName', 'n']) {
    if (isValidExerciseName(obj[k], rawId)) return obj[k].trim();
  }

  // Posledni pojistka: projdeme vsechny textove hodnoty objektu
  for (const [k, v] of Object.entries(obj)) {
    if (/^(id|exId|key|lang|type|category|muscle|group|equip|equipment|unit|note)$/i.test(k)) continue;
    if (isValidExerciseName(v, rawId)) return v.trim();
  }
  return '';
}

function buildExerciseNameMap(S) {
  const map = new Map();
  const lang = S?.lang || 'cs';

  // 1. Vlastni cviky uzivatele (S.customEx)
  const custom = S?.customEx;
  if (Array.isArray(custom)) {
    for (const cx of custom) {
      if (!cx || typeof cx !== 'object') continue;
      const id = cx.id ?? cx.exId ?? cx.key;
      const lbl = extractReadableLabel(cx, String(id || ''), lang);
      if (id != null && lbl) map.set(String(id), lbl);
    }
  } else if (custom && typeof custom === 'object') {
    for (const [id, cx] of Object.entries(custom)) {
      const lbl = extractReadableLabel(cx, String(id), lang);
      if (lbl) map.set(String(id), lbl);
    }
  }

  // 2. Aliasy cviku (S.exAliases)
  if (S?.exAliases && typeof S.exAliases === 'object') {
    for (const [id, val] of Object.entries(S.exAliases)) {
      if (map.has(String(id))) continue;
      if (Array.isArray(val) && isValidExerciseName(val[0], String(id))) {
        map.set(String(id), val[0].trim());
      } else {
        const lbl = extractReadableLabel(val, String(id), lang);
        if (lbl) map.set(String(id), lbl);
      }
    }
  }

  // 3. Plany a sablony (S.routines, S.active, S.workouts)
  const allEntries = [
    ...(Array.isArray(S?.active?.entries) ? S.active.entries : []),
    ...(Array.isArray(S?.routines)
      ? S.routines.flatMap((r) => [
          ...(r?.entries || []),
          ...(r?.exercises || []),
          ...(Array.isArray(r?.days) ? r.days.flatMap((d) => d?.entries || d?.exercises || []) : [])
        ])
      : []),
    ...(Array.isArray(S?.workouts) ? S.workouts.flatMap((w) => w?.entries || []) : [])
  ];
  for (const pe of allEntries) {
    if (!pe || typeof pe !== 'object') continue;
    const id = pe.id ?? pe.exId;
    const lbl = extractReadableLabel(pe, String(id || ''), lang);
    if (id != null && lbl && !map.has(String(id))) {
      map.set(String(id), lbl);
    }
  }

  // 4. Staticka data ze zabudovaneho katalogu (bez volani neznamych funkci)
  try {
    for (const item of Object.values(ExMod || {})) {
      if (Array.isArray(item)) {
        for (const ex of item) {
          if (!ex || typeof ex !== 'object') continue;
          const id = ex.id ?? ex.code;
          const lbl = extractReadableLabel(ex, String(id || ''), lang);
          if (id != null && lbl && !map.has(String(id))) {
            map.set(String(id), lbl);
          }
        }
      } else if (item && typeof item === 'object' && !(item instanceof Set) && !(item instanceof Map)) {
        for (const [id, ex] of Object.entries(item)) {
          const lbl = extractReadableLabel(ex, String(id), lang);
          if (lbl && !map.has(String(id))) {
            map.set(String(id), lbl);
          }
        }
      }
    }
  } catch {}

  return map;
}

function resolveExerciseDisplayName(rawIdOrName, S, nameMap) {
  const key = String(rawIdOrName || '').trim();
  if (!key) return 'Cvik';
  if (nameMap.has(key)) return nameMap.get(key);
  return key;
}

function getBackoffRatio() {
  const v = parseFloat(localStorage.getItem(STORAGE_PCT));
  return Number.isFinite(v) && v >= 0.5 && v <= 0.99 ? v : 0.87;
}

function calcE1RM(w, r) {
  return Number.isFinite(w) && w > 0 && Number.isFinite(r) && r > 0
    ? Math.round(w * (1 + r / 30) * 10) / 10
    : 0;
}

function roundToStep(val, step = 2.5) {
  return Math.round(val / step) * step;
}

function readSetWR(s) {
  if (!s || typeof s !== 'object') return { w: 0, r: 0 };
  if (s.sides && (s.sides.L || s.sides.R)) {
    const lw = Number(s.sides.L?.w) || 0;
    const rw = Number(s.sides.R?.w) || 0;
    const lr = Number(s.sides.L?.r) || 0;
    const rr = Number(s.sides.R?.r) || 0;
    return { w: Math.max(lw, rw), r: Math.max(lr, rr) };
  }
  return { w: Number(s.w) || 0, r: Number(s.r) || 0 };
}

function isSetDone(s) {
  if (!s) return false;
  if (s.sides) return Boolean(s.sides.L?.done || s.sides.R?.done || s.done);
  return Boolean(s.done);
}

function isWarmupSet(s) {
  return Boolean(!s || s.warmup === true || s.phase === 'warmup' || s.type === 'warmup');
}

function getEffectiveSetFactor(s, entryNote = '') {
  const tag = `${s?.type || ''} ${s?.phase || ''} ${s?.tag || ''} ${entryNote}`.toLowerCase();
  if (/rest.?pause|rp\b|cluster|minisé|myo/.test(tag) || (Array.isArray(s?.miniSets) && s.miniSets.length > 0)) {
    return 2.0;
  }
  if (/drop|shazov/.test(tag) || (Array.isArray(s?.drops) && s.drops.length > 0)) {
    return 1.5;
  }
  return 1.0;
}

function getVisibleNumberInputs() {
  return Array.from(
    document.querySelectorAll('input[type="number"], input[inputmode="decimal"], input[inputmode="numeric"]')
  ).filter((el) => el.offsetParent !== null && !el.closest('#ogp-coach-hud') && !el.closest('#ogp-pro-dashboard'));
}

function findActiveEntryAndTitle(S, nameMap) {
  const candidates = Array.from(document.querySelectorAll('h1, h2, h3, div, span')).filter((el) => {
    if (!el.offsetParent || el.closest('#ogp-coach-hud') || el.closest('#ogp-pro-dashboard')) return false;
    const rect = el.getBoundingClientRect();
    const txt = (el.textContent || '').trim();
    return (
      rect.top > 95 &&
      rect.top < 250 &&
      rect.height >= 20 &&
      rect.height <= 64 &&
      txt.length >= 3 &&
      txt.length <= 75 &&
      !/^(Trénink|Dokončit|Spojit|Nejlepší|Best)/i.test(txt) &&
      el.children.length <= 2
    );
  });
  candidates.sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize));
  const title = candidates[0] ? candidates[0].textContent.trim() : '';

  const entries = Array.isArray(S?.active?.entries) ? S.active.entries : [];
  if (!entries.length) return { entry: null, entryIdx: -1, title };

  const storeIdx = Number.isInteger(S.active.focusIdx)
    ? S.active.focusIdx
    : Number.isInteger(S.active.cur)
      ? S.active.cur
      : -1;

  if (title) {
    const cleanTitle = title.replace(/^SS\d+-[A-Z]:\s*/i, '').trim().toLowerCase();
    const byNameIdx = entries.findIndex((e) => {
      const n = resolveExerciseDisplayName(e?.name || e?.id, S, nameMap).toLowerCase();
      return n && (n.includes(cleanTitle) || cleanTitle.includes(n));
    });
    if (byNameIdx >= 0) return { entry: entries[byNameIdx], entryIdx: byNameIdx, title };
  }

  const fallbackIdx = storeIdx >= 0 && storeIdx < entries.length ? storeIdx : 0;
  const fallbackEntry = entries[fallbackIdx];
  return {
    entry: fallbackEntry,
    entryIdx: fallbackIdx,
    title: title || resolveExerciseDisplayName(fallbackEntry?.name || fallbackEntry?.id, S, nameMap)
  };
}

function analyzeStoreExercise(S, entry, exTitle, nameMap) {
  const workouts = Array.isArray(S?.workouts) ? S.workouts : [];
  const activeId = S?.active?.id;
  const exId = entry?.id;
  const cleanTitle = String(exTitle || '').replace(/^SS\d+-[A-Z]:\s*/i, '').trim().toLowerCase();

  const sorted = workouts
    .filter((w) => w && w.id !== activeId && Array.isArray(w.entries))
    .slice()
    .sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')) || (b.start || 0) - (a.start || 0));

  const hist = [];
  for (const w of sorted) {
    const matched = w.entries.filter((e) => {
      if (!e) return false;
      if (exId != null && String(e.id) === String(exId)) return true;
      const n = resolveExerciseDisplayName(e.name || e.id, S, nameMap).toLowerCase();
      return cleanTitle && n && (n.includes(cleanTitle) || cleanTitle.includes(n));
    });
    if (!matched.length) continue;
    const workSets = matched.flatMap((e) => e.sets || []).filter((s) => !isWarmupSet(s) && isSetDone(s));
    if (!workSets.length) continue;
    let bestSession = { w: 0, r: 0, e1rm: 0 };
    for (const s of workSets) {
      const { w: sw, r: sr } = readSetWR(s);
      const e1 = calcE1RM(sw, sr);
      if (e1 > bestSession.e1rm) bestSession = { w: sw, r: sr, e1rm: e1 };
    }
    if (bestSession.e1rm > 0) hist.push({ d: w.d, ...bestSession });
    if (hist.length >= 2) break;
  }

  let curW = 0;
  let curR = 0;
  let curE1 = 0;
  const curWorkSets = (entry?.sets || []).filter((s) => !isWarmupSet(s));
  if (curWorkSets.length) {
    const first = readSetWR(curWorkSets[0]);
    curW = first.w;
    curR = first.r;
    curE1 = calcE1RM(curW, curR);
  }
  if (curE1 === 0) {
    const inputs = getVisibleNumberInputs();
    if (inputs.length >= 2) {
      curW = parseFloat(String(inputs[0].value || '').replace(',', '.')) || 0;
      curR = parseFloat(String(inputs[1].value || '').replace(',', '.')) || 0;
      curE1 = calcE1RM(curW, curR);
    }
  }

  const prev = hist[0] || null;
  const prev2 = hist[1] || null;
  const deloadNeeded = Boolean(
    prev &&
      prev2 &&
      prev.e1rm > 0 &&
      prev2.e1rm > 0 &&
      prev.e1rm < prev2.e1rm &&
      (curE1 === 0 || curE1 <= prev.e1rm)
  );

  return { curW, curR, curE1, prev, deloadNeeded };
}

function syncBackoffInStoreAndDom(force = false) {
  const S = getState();
  const nameMap = buildExerciseNameMap(S);
  const ratio = getBackoffRatio();
  const step = Number(S?.wdec) > 0 && Number(S?.wdec) <= 5 ? Number(S.wdec) : 2.5;

  if (S?.active && Array.isArray(S.active.entries) && typeof useStore.getState().update === 'function') {
    const { entryIdx } = findActiveEntryAndTitle(S, nameMap);
    const targetEntry = S.active.entries[entryIdx];
    if (targetEntry && Array.isArray(targetEntry.sets)) {
      const workIndices = [];
      targetEntry.sets.forEach((s, idx) => {
        if (!isWarmupSet(s)) workIndices.push(idx);
      });
      if (workIndices.length >= 2) {
        const topSet = targetEntry.sets[workIndices[0]];
        const { w: topW } = readSetWR(topSet);
        if (topW > 0) {
          const targetBoW = roundToStep(topW * ratio, step);
          let needsUpdate = false;
          for (let i = 1; i < workIndices.length; i++) {
            const boSet = targetEntry.sets[workIndices[i]];
            if (isSetDone(boSet)) continue;
            const { w: curBoW } = readSetWR(boSet);
            if (force || (curBoW > 0 && Math.abs(curBoW - targetBoW) >= 0.1)) {
              needsUpdate = true;
              break;
            }
          }
          if (needsUpdate && targetBoW > 0) {
            useStore.getState().update((draft) => {
              const e = draft.active?.entries?.[entryIdx];
              if (!e || !Array.isArray(e.sets)) return;
              for (let i = 1; i < workIndices.length; i++) {
                const s = e.sets[workIndices[i]];
                if (!s || isSetDone(s)) continue;
                if (s.sides) {
                  if (s.sides.L && !s.sides.L.done) s.sides.L.w = targetBoW;
                  if (s.sides.R && !s.sides.R.done) s.sides.R.w = targetBoW;
                  s.w = targetBoW;
                } else {
                  s.w = targetBoW;
                }
              }
            });
            return;
          }
        }
      }
    }
  }
}

function resolveSubstitutes(exName) {
  const n = String(exName || '').toLowerCase();
  if (/incline.*(press|bench)|šikm.*(tlak|lavic)/.test(n)) {
    return ['Hammer Strength Incline Press', 'Tlaky na multipressu (30°)', 'Tlaky s jednoručkami (30°)'];
  }
  if (/(chest|bench|hrudník).*press|tlaky.*hrudník/.test(n)) {
    return ['Hammer Strength Chest Press', 'Tlaky na multipressu (rovná)', 'Tlaky s jednoručkami na rovné lavici'];
  }
  if (/fly|pec.?deck|cross.?over|střih|rozpaž/.test(n)) {
    return ['Pec-Deck (stroj)', 'Protisměrné kladky vsedě', 'Rozpažování s JČ na šikmé lavici'];
  }
  if (/pulldown|stahování.*kladk|shyb/.test(n)) {
    return ['Hammer ISO-Lateral Pulldown', 'Horní kladka široký/neutrální úchop', 'Horní kladka 1 rukou vkleče'];
  }
  if (/chest.?supported.*row|oporou.*hrudník|t-bar|high row/.test(n)) {
    return ['Hammer ISO-Lateral Row (s oporou)', 'Střední kladka vsedě s oporou', 'Přítahy JČ s oporou o šikmou lavici'];
  }
  if (/row|přítahy/.test(n)) {
    return ['Matrix / Technogym Seated Row', 'Spodní kladka vsedě (V-adaptér)', 'Přítahy JČ v předklonu s oporou'];
  }
  if (/(shoulder|overhead|viking).*press|tlaky.*ramen/.test(n)) {
    return ['Hammer Strength Shoulder Press', 'Tlaky na multipressu vsedě', 'Tlaky na ramena s JČ vsedě'];
  }
  if (/lateral.*raise|upažování/.test(n)) {
    return ['Stroj na upažování vsedě', 'Upažování spodní kladkou 1 rukou', 'Upažování s jednoručkami vsedě'];
  }
  if (/rear.*delt|reverse.*pec|face.?pull|zadní.*ramen/.test(n)) {
    return ['Reverse Pec-Deck', 'Protisměrné horní kladky', 'Upažování v předklonu s oporou čela (JČ)'];
  }
  if (/hack|pendulum|leg.?press|squat|dřep/.test(n)) {
    return ['Pendulum Squat / Hacken dřep', 'Šikmý Legpress (45°)', 'Bulharské dřepy s JČ (s oporou ruky)'];
  }
  if (/leg.*ext|předkop/.test(n)) {
    return ['Předkopávání jednou nohou', 'Sissy dřepy s oporou', 'Předkopávání na spodní kladce'];
  }
  if (/leg.*curl|zakopávání|rdl|romanian|rumunsk/.test(n)) {
    return ['Zakopávání vsedě / vleže na stroji', 'Zakopávání vestoje (1 nohou)', 'Rumunský mrtvý tah s jednoručkami'];
  }
  if (/tricep|pushdown|dip|kliky|triceps|overhead.*ext/.test(n)) {
    return ['Dip Machine / Stroj nad hlavou', 'Stahování kladky / Lano nad hlavou', 'Úzký bench multipress / Francouzský tlak JČ'];
  }
  if (/curl|biceps|preacher|scott|hammer/.test(n)) {
    return ['Scottova lavice na stroji', 'Spodní kladka (EZ / lano)', 'Zdvihy s JČ na šikmé lavici'];
  }
  return ['Jiný pákový stroj (Hammer / Panatta)', 'Kladka / Multipress ve stejném úhlu', 'Varianta s jednoručkami'];
}

function enhanceNativeMuscleMaps() {
  const svgs = Array.from(document.querySelectorAll('#root svg')).filter(
    (s) => !s.closest('#ogp-coach-hud') && !s.closest('#ogp-pro-dashboard') && s.getBoundingClientRect().height >= 120
  );
  for (const svg of svgs) {
    const shapes = svg.querySelectorAll('path, polygon, ellipse, rect');
    for (const sh of shapes) {
      const fill = (sh.getAttribute('fill') || getComputedStyle(sh).fill || '').toLowerCase();
      if (/239,\s*68,\s*68|220,\s*38,\s*38|248,\s*113,\s*113|#ef4444|#dc2626|#f87171|#e53935/.test(fill)) {
        sh.classList.add('ogp-native-muscle-glow');
      } else {
        sh.classList.remove('ogp-native-muscle-glow');
      }
    }
  }
}

function injectHudStyles() {
  if (document.getElementById('ogp-coach-hud-css')) return;
  const st = document.createElement('style');
  st.id = 'ogp-coach-hud-css';
  st.textContent = `
    button[style*="position: fixed"], .ogp-fab, [class*="fab"] {
      bottom: 86px !important;
      z-index: 30 !important;
    }
    input[type="number"], input[inputmode="decimal"], input[inputmode="numeric"] {
      font-variant-numeric: tabular-nums !important;
    }
    @keyframes ogpNativeMuscleGlow {
      0%, 100% {
        opacity: 0.88;
        filter: drop-shadow(0 0 2px rgba(239, 68, 68, 0.35));
      }
      50% {
        opacity: 1;
        filter: drop-shadow(0 0 7px rgba(239, 68, 68, 0.85));
      }
    }
    .ogp-native-muscle-glow {
      animation: ogpNativeMuscleGlow 2.6s ease-in-out infinite;
      transition: fill 250ms ease, opacity 250ms ease;
    }
    @media (prefers-reduced-motion: reduce) {
      .ogp-native-muscle-glow {
        animation: none;
      }
    }
    .ogp-coach-hud, .ogp-pro-dash {
      font-variant-numeric: tabular-nums;
      color: #f3f4f6;
      background: linear-gradient(180deg, #1a1e27 0%, #14171f 100%);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      overflow: hidden;
      position: relative;
      z-index: 20;
    }
    .ogp-coach-hud {
      margin: 10px 0 12px;
      font-size: 13px;
    }
    .ogp-coach-hud.has-warn {
      border-color: rgba(245, 158, 11, 0.65);
      background: linear-gradient(180deg, #2b2112 0%, #1c160d 100%);
    }
    .ogp-hud-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 8px 11px;
      min-height: 44px;
      cursor: pointer;
      user-select: none;
    }
    .ogp-hud-summary {
      display: flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-weight: 600;
    }
    .ogp-hud-pill {
      padding: 3px 7px;
      border-radius: 7px;
      background: #242936;
      border: 1px solid rgba(255, 255, 255, 0.09);
      font-size: 11.5px;
      font-weight: 600;
      color: #e5e7eb;
    }
    .ogp-hud-pill.is-accent {
      background: rgba(239, 68, 68, 0.18);
      border-color: rgba(239, 68, 68, 0.38);
      color: #fca5a5;
    }
    .ogp-hud-pill.is-timer {
      background: rgba(16, 185, 129, 0.16);
      border-color: rgba(16, 185, 129, 0.35);
      color: #6ee7b7;
    }
    .ogp-hud-pill.is-timer-done {
      background: rgba(245, 158, 11, 0.25);
      border-color: rgba(245, 158, 11, 0.6);
      color: #fde68a;
    }
    .ogp-hud-chevron {
      font-size: 11px;
      color: #9ca3af;
      flex-shrink: 0;
      padding-left: 2px;
    }
    .ogp-hud-drawer {
      padding: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      gap: 11px;
      background: #13161d;
    }
    .ogp-hud-drawer[hidden] {
      display: none !important;
    }
    .ogp-hud-box {
      padding: 10px 11px;
      border-radius: 11px;
      background: #1c202a;
      border: 1px solid rgba(255, 255, 255, 0.07);
      line-height: 1.45;
      font-size: 12.5px;
      color: #e5e7eb;
    }
    .ogp-hud-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #9ca3af;
      margin-bottom: 6px;
      font-weight: 700;
    }
    .ogp-hud-grid5 {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 6px;
      width: 100%;
    }
    .ogp-hud-grid5 button, .ogp-hud-grid2 button, .ogp-chip-btn {
      min-height: 38px;
      padding: 6px 8px;
      border-radius: 9px;
      font-size: 12px;
      font-weight: 600;
      text-align: center;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: #222632;
      color: #f3f4f6;
      transition: transform 120ms ease, background 150ms ease;
    }
    .ogp-hud-grid5 button, .ogp-hud-grid2 button {
      width: 100%;
    }
    .ogp-hud-grid5 button.is-active, .ogp-hud-grid2 button.is-active, .ogp-chip-btn.is-active {
      background: #ef4444;
      border-color: #ef4444;
      color: #ffffff;
    }
    .ogp-hud-grid2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      width: 100%;
    }
    .ogp-pro-dash {
      margin: 14px 12px 98px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 13px;
    }
    .ogp-dash-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ogp-dash-title {
      font-size: 15px;
      font-weight: 700;
      color: #f9fafb;
    }
    .ogp-dash-sub {
      font-size: 11.5px;
      color: #9ca3af;
    }
    .ogp-kpi-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .ogp-kpi-card {
      padding: 10px 12px;
      border-radius: 11px;
      background: #1d222d;
      border: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .ogp-kpi-lbl {
      font-size: 10.5px;
      color: #9ca3af;
      font-weight: 700;
      text-transform: uppercase;
    }
    .ogp-kpi-val {
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
    }
    .ogp-kpi-meta {
      font-size: 11px;
      color: #34d399;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ogp-bar-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 9px;
    }
    .ogp-bar-top {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      font-weight: 600;
      color: #e5e7eb;
    }
    .ogp-bar-name {
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ogp-bar-val {
      flex-shrink: 0;
      color: #d1d5db;
    }
    .ogp-bar-track {
      height: 7px;
      border-radius: 999px;
      background: #252b38;
      overflow: hidden;
    }
    .ogp-bar-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #ef4444 0%, #f97316 100%);
    }
  `;
  document.head.appendChild(st);
}

function exportFullStateBackup() {
  try {
    const S = getState();
    const payload = S && Object.keys(S).length ? S : { localStorage: { ...localStorage } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'repapex-zaloha-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    localStorage.setItem(STORAGE_BK, String(Date.now()));
  } catch {}
}

function buildSparklineSvg(points) {
  if (!Array.isArray(points) || points.length < 2) {
    return '<div style="color:#9ca3af;font-size:12px;padding:6px 0;">Pro zobrazení křivky vývoje jsou potřeba alespoň 2 tréninky tohoto cviku.</div>';
  }
  const slice = points.slice(-8);
  const vals = slice.map((p) => p.e1rm);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(1, maxV - minV);
  const w = 280;
  const h = 68;
  const padX = 12;
  const padY = 12;

  const coords = slice.map((p, idx) => {
    const x = padX + (idx / (slice.length - 1)) * (w - padX * 2);
    const y = h - padY - ((p.e1rm - minV) / span) * (h - padY * 2);
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, val: p.e1rm, d: p.d };
  });

  const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const area = `${coords[0].x},${h - 4} ${poly} ${coords[coords.length - 1].x},${h - 4}`;
  const first = slice[0].e1rm;
  const last = slice[slice.length - 1].e1rm;
  const diff = Math.round((last - first) * 10) / 10;

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-size:12px;">
      <span style="color:#9ca3af;">Posledních ${slice.length} tréninků</span>
      <span style="font-weight:700;color:${diff >= 0 ? '#34d399' : '#f87171'};">${last} kg (${diff >= 0 ? '+' + diff : diff} kg)</span>
    </div>
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:72px;display:block;overflow:visible;">
      <defs>
        <linearGradient id="ogpSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#ef4444" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <polygon points="${area}" fill="url(#ogpSparkFill)"/>
      <polyline points="${poly}" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      ${coords
        .map(
          (c, i) =>
            `<circle cx="${c.x}" cy="${c.y}" r="${i === coords.length - 1 ? 4 : 2.8}" fill="${i === coords.length - 1 ? '#ffffff' : '#ef4444'}" stroke="#ef4444" stroke-width="1.5"/>`
        )
        .join('')}
    </svg>
  `;
}

function buildStoreAnalytics(S, nameMap) {
  const workouts = (Array.isArray(S?.workouts) ? S.workouts : [])
    .filter((w) => w && Array.isArray(w.entries))
    .slice()
    .sort((a, b) => String(a.d || '').localeCompare(String(b.d || '')) || (a.start || 0) - (b.start || 0));

  const exTimeline = new Map();
  let totalEffSets = 0;
  let totalTonnage = 0;

  for (const w of workouts) {
    for (const e of w.entries) {
      if (!e || !Array.isArray(e.sets)) continue;
      const displayName = resolveExerciseDisplayName(e.name || e.id, S, nameMap);
      let sessionBestE1 = 0;
      let sessionBestStr = '';

      for (const s of e.sets) {
        if (isWarmupSet(s) || !isSetDone(s)) continue;
        const { w: sw, r: sr } = readSetWR(s);
        const factor = getEffectiveSetFactor(s, e.note || '');
        const sidesMul = s.sides ? 2 : 1;
        const setTon = sw > 0 && sr > 0 ? sw * sr * sidesMul : 0;

        totalEffSets += factor;
        totalTonnage += setTon;

        if (sw > 0 && sr > 0) {
          const e1 = calcE1RM(sw, sr);
          if (e1 > sessionBestE1) {
            sessionBestE1 = e1;
            sessionBestStr = `${sw}×${sr}`;
          }
        }
      }

      if (sessionBestE1 > 0) {
        if (!exTimeline.has(displayName)) exTimeline.set(displayName, []);
        exTimeline.get(displayName).push({ d: w.d, e1rm: sessionBestE1, str: sessionBestStr });
      }
    }
  }

  let topRecord = { name: '–', e1rm: 0 };
  let totalDelta = 0;
  const topLifts = [];

  for (const [name, list] of exTimeline.entries()) {
    const first = list[0];
    const last = list[list.length - 1];
    const maxItem = list.reduce((acc, cur) => (cur.e1rm > acc.e1rm ? cur : acc), list[0]);
    if (maxItem.e1rm > topRecord.e1rm) {
      topRecord = { name, e1rm: maxItem.e1rm };
    }
    const diff = list.length >= 2 ? Math.round((last.e1rm - first.e1rm) * 10) / 10 : 0;
    totalDelta += diff;
    topLifts.push({
      name,
      e1rm: maxItem.e1rm,
      lastStr: last.str,
      diff,
      points: list
    });
  }

  topLifts.sort((a, b) => b.e1rm - a.e1rm);

  return {
    workoutsCount: workouts.length,
    totalEffSets: Math.round(totalEffSets * 10) / 10,
    totalTonnage,
    topRecord,
    totalDelta: Math.round(totalDelta * 10) / 10,
    topLifts: topLifts.slice(0, 6)
  };
}

function isStatisticsScreenActive() {
  const hash = (location.hash || '').toLowerCase();
  if (/stat|history|progress/.test(hash)) return true;

  const topTabs = Array.from(document.querySelectorAll('button, [role="tab"], a')).filter((el) => {
    if (!el.offsetParent) return false;
    const rect = el.getBoundingClientRect();
    return rect.top < 140 && /^(Přehled|Tělo|Úsilí|Overview|Body|Effort)$/i.test((el.textContent || '').trim());
  });
  return topTabs.length >= 2;
}

function renderProDashboard() {
  if (!isStatisticsScreenActive()) {
    document.getElementById('ogp-pro-dashboard')?.remove();
    return;
  }

  const S = getState();
  const nameMap = buildExerciseNameMap(S);
  const host = document.querySelector('#root main, #root > div') || document.body;
  if (!host) return;

  let dash = document.getElementById('ogp-pro-dashboard');
  if (!dash) {
    dash = document.createElement('section');
    dash.id = 'ogp-pro-dashboard';
    dash.className = 'ogp-pro-dash';
    host.appendChild(dash);
  }

  const stats = buildStoreAnalytics(S, nameMap);

  let selectedSparkEx = localStorage.getItem(STORAGE_SPARK_EX) || '';
  if (!stats.topLifts.some((x) => x.name === selectedSparkEx)) {
    selectedSparkEx = stats.topLifts[0]?.name || '';
  }

  const sig = JSON.stringify({
    workoutsCount: stats.workoutsCount,
    totalEffSets: stats.totalEffSets,
    topRecord: stats.topRecord,
    selectedSparkEx,
    topNames: stats.topLifts.map((x) => x.name)
  });
  if (dash.dataset.sig === sig) return;
  dash.dataset.sig = sig;

  const activeSpark = stats.topLifts.find((x) => x.name === selectedSparkEx) || null;
  const maxLiftE1 = stats.topLifts[0]?.e1rm || 1;

  dash.innerHTML = `
    <div class="ogp-dash-hdr">
      <div>
        <div class="ogp-dash-title">📊 Rozšířená silová analytika (${stats.workoutsCount} tréninků)</div>
        <div class="ogp-dash-sub">Skutečná 1RM maxima · 2× efektivní série pro Rest-Pause / Minisérie</div>
      </div>
      <button type="button" id="ogp-dash-bk-btn" class="ogp-chip-btn">🛡️ Záloha</button>
    </div>

    <div class="ogp-kpi-grid">
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Nejsilnější e1RM</span>
        <span class="ogp-kpi-val">${stats.topRecord.e1rm > 0 ? stats.topRecord.e1rm + ' kg' : '–'}</span>
        <span class="ogp-kpi-meta">${stats.topRecord.name}</span>
      </div>
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Silový posun</span>
        <span class="ogp-kpi-val">${stats.totalDelta > 0 ? '+' + stats.totalDelta : stats.totalDelta} kg</span>
        <span class="ogp-kpi-meta">Součet progresu e1RM</span>
      </div>
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Efektivní série</span>
        <span class="ogp-kpi-val">${stats.totalEffSets}</span>
        <span class="ogp-kpi-meta">Vč. intenzifikačních technik</span>
      </div>
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Celková tonáž</span>
        <span class="ogp-kpi-val">${(Math.round((stats.totalTonnage / 1000) * 10) / 10).toLocaleString('cs-CZ')} t</span>
        <span class="ogp-kpi-meta">Odpracovaná zátěž</span>
      </div>
    </div>

    ${
      stats.topLifts.length
        ? `<div class="ogp-hud-box">
            <div class="ogp-hud-label">Vývoj síly e1RM (vyber cvik)</div>
            <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:6px;margin-bottom:4px;">
              ${stats.topLifts
                .slice(0, 5)
                .map(
                  (item) =>
                    `<button type="button" data-spark="${item.name.replace(/"/g, '&quot;')}" class="ogp-chip-btn${item.name === selectedSparkEx ? ' is-active' : ''}" style="min-height:32px;white-space:nowrap;flex-shrink:0;">${item.name}</button>`
                )
                .join('')}
            </div>
            ${activeSpark ? buildSparklineSvg(activeSpark.points) : ''}
          </div>`
        : ''
    }

    <div class="ogp-hud-box">
      <div class="ogp-hud-label">Top silové výkony z celé historie (e1RM)</div>
      ${
        stats.topLifts.length
          ? stats.topLifts
              .map((item) => {
                const pct = Math.min(100, Math.round((item.e1rm / maxLiftE1) * 100));
                const dBadge = item.diff !== 0 ? ` (${item.diff > 0 ? '+' + item.diff : item.diff} kg)` : '';
                return `
                  <div class="ogp-bar-row">
                    <div class="ogp-bar-top">
                      <span class="ogp-bar-name">${item.name}</span>
                      <span class="ogp-bar-val">${item.e1rm} kg · ${item.lastStr}${dBadge}</span>
                    </div>
                    <div class="ogp-bar-track"><div class="ogp-bar-fill" style="width:${pct}%"></div></div>
                  </div>`;
              })
              .join('')
          : '<div style="color:#9ca3af;font-size:12px;">Zatím žádné dokončené série v databázi.</div>'
      }
    </div>
  `;

  document.getElementById('ogp-dash-bk-btn')?.addEventListener('click', exportFullStateBackup);

  dash.querySelectorAll('[data-spark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ex = btn.getAttribute('data-spark');
      if (ex) {
        localStorage.setItem(STORAGE_SPARK_EX, ex);
        dash.dataset.sig = '';
        renderProDashboard();
      }
    });
  });
}

function getRestTimerBadge() {
  if (!restEndTs) return { text: '⏱️ Pauza', cls: 'ogp-hud-pill' };
  const rem = Math.ceil((restEndTs - Date.now()) / 1000);
  if (rem > 0) {
    const m = Math.floor(rem / 60);
    const s = String(rem % 60).padStart(2, '0');
    return { text: `⏱️ ${m}:${s}`, cls: 'ogp-hud-pill is-timer' };
  }
  if (!restVibrated) {
    restVibrated = true;
    try {
      navigator.vibrate?.([160, 80, 160]);
    } catch {}
  }
  return { text: '✅ Jdi na sérii', cls: 'ogp-hud-pill is-timer-done' };
}

function renderCoachHud() {
  try {
    injectHudStyles();
    enhanceNativeMuscleMaps();

    const S = getState();
    const nameMap = buildExerciseNameMap(S);
    const allEls = Array.from(document.querySelectorAll('span, div, p, button'));
    const hasFinish = allEls.some(
      (el) => el.offsetParent !== null && /^\s*(Dokončit|Finish)\s*$/i.test(el.textContent || '')
    );
    const bestEl = allEls.find(
      (el) =>
        el.offsetParent !== null &&
        !el.closest('#ogp-coach-hud') &&
        !el.closest('#ogp-pro-dashboard') &&
        /^\s*(Nejlepší|Best)\s*:/i.test(el.textContent || '') &&
        el.getBoundingClientRect().height >= 14 &&
        el.getBoundingClientRect().height <= 48
    );
    const targetRow = bestEl ? bestEl.parentElement : null;

    if (!hasFinish || !targetRow) {
      document.getElementById('ogp-coach-hud')?.remove();
      renderProDashboard();
      return;
    }

    document.getElementById('ogp-pro-dashboard')?.remove();

    let hud = document.getElementById('ogp-coach-hud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'ogp-coach-hud';
      hud.className = 'ogp-coach-hud';
    }
    if (hud.previousElementSibling !== targetRow) {
      targetRow.after(hud);
    }

    const { entry, title: exName } = findActiveEntryAndTitle(S, nameMap);
    const { curE1, prev, deloadNeeded } = analyzeStoreExercise(S, entry, exName, nameMap);
    const curPct = Math.round(getBackoffRatio() * 100);
    const lastBk = Number(localStorage.getItem(STORAGE_BK) || 0);
    const backupOld = (Date.now() - lastBk) / (1000 * 60 * 60 * 24) >= 7 && (S?.workouts?.length || 0) > 0;
    const gymLabel = localStorage.getItem(STORAGE_GYM) || 'Prime';
    const isOpen = localStorage.getItem(STORAGE_OPEN) === '1';
    const timerInfo = getRestTimerBadge();

    hud.className = 'ogp-coach-hud' + (deloadNeeded || backupOld ? ' has-warn' : '');
    const e1Text = curE1 > 0 ? `⚡ ${curE1} kg` : '⚡ e1RM –';
    let deltaText = '';
    if (curE1 > 0 && prev && prev.e1rm > 0) {
      const diff = Math.round((curE1 - prev.e1rm) * 10) / 10;
      deltaText = ` (${diff > 0 ? '+' + diff : diff})`;
    }
    const warnBadge = deloadNeeded ? ' ⚠️ Deload' : backupOld ? ' 🛡️ Záloha' : '';
    const sig = [
      exName,
      e1Text,
      deltaText,
      curPct,
      gymLabel,
      warnBadge,
      isOpen,
      timerInfo.text,
      prev?.w,
      prev?.r
    ].join('|');
    if (hud.dataset.sig === sig) return;
    hud.dataset.sig = sig;
    hud.innerHTML = '';

    const bar = document.createElement('div');
    bar.className = 'ogp-hud-bar';
    const sum = document.createElement('div');
    sum.className = 'ogp-hud-summary';
    sum.innerHTML = `<span class="ogp-hud-pill is-accent">${e1Text}${deltaText}</span><span class="ogp-hud-pill">BO ${curPct}%</span><span class="ogp-hud-pill">🏋️ ${gymLabel}</span>`;

    const timerPill = document.createElement('button');
    timerPill.type = 'button';
    timerPill.className = timerInfo.cls;
    timerPill.textContent = timerInfo.text;
    timerPill.style.cursor = 'pointer';
    timerPill.onclick = (ev) => {
      ev.stopPropagation();
      const rem = restEndTs ? Math.ceil((restEndTs - Date.now()) / 1000) : 0;
      if (rem > 0) {
        restEndTs = 0;
      } else {
        restTargetSec = Number(S?.restSec) > 30 ? Number(S.restSec) : 120;
        restEndTs = Date.now() + restTargetSec * 1000;
        restVibrated = false;
      }
      hud.dataset.sig = '';
      renderCoachHud();
    };

    const chev = document.createElement('span');
    chev.className = 'ogp-hud-chevron';
    chev.textContent = isOpen ? '▲' : '▼';
    bar.append(sum, timerPill, chev);
    bar.onclick = () => {
      localStorage.setItem(STORAGE_OPEN, !isOpen ? '1' : '0');
      hud.dataset.sig = '';
      renderCoachHud();
    };

    const drawer = document.createElement('div');
    drawer.className = 'ogp-hud-drawer';
    drawer.hidden = !isOpen;

    const statsBox = document.createElement('div');
    statsBox.className = 'ogp-hud-box';
    const parts = [];
    if (curE1 > 0) parts.push(`⚡ Top e1RM: <strong>${curE1} kg</strong>`);
    if (prev && prev.e1rm > 0) parts.push(`Minule: ${prev.w}×${prev.r} (${prev.e1rm} kg)`);
    if (deloadNeeded) {
      parts.push('<br>⚠️ <strong>Únava CNS/šlach:</strong> 2× pokles e1RM – zvaž deload (-15 %).');
    }
    statsBox.innerHTML = parts.length
      ? parts.join(' · ')
      : 'Zadej váhu a opakování 1. série pro živý výpočet e1RM.';

    const boWrap = document.createElement('div');
    const boLbl = document.createElement('div');
    boLbl.className = 'ogp-hud-label';
    boLbl.textContent = 'Back-off série (% z Top Setu)';
    const grid5 = document.createElement('div');
    grid5.className = 'ogp-hud-grid5';
    [80, 85, 87, 90].forEach((pct) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `${pct}%`;
      if (curPct === pct) btn.classList.add('is-active');
      btn.onclick = () => {
        localStorage.setItem(STORAGE_PCT, String(pct / 100));
        syncBackoffInStoreAndDom(true);
        hud.dataset.sig = '';
        renderCoachHud();
      };
      grid5.appendChild(btn);
    });
    const isCustom = ![80, 85, 87, 90].includes(curPct);
    const customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.textContent = isCustom ? `${curPct}%` : 'Jiná %';
    if (isCustom) customBtn.classList.add('is-active');
    customBtn.onclick = () => {
      const raw = prompt('Zadej procento váhy pro Back-off sérii (např. 84):', String(curPct));
      const num = parseInt(raw, 10);
      if (Number.isFinite(num) && num >= 50 && num <= 99) {
        localStorage.setItem(STORAGE_PCT, String(num / 100));
        syncBackoffInStoreAndDom(true);
        hud.dataset.sig = '';
        renderCoachHud();
      }
    };
    grid5.appendChild(customBtn);
    boWrap.append(boLbl, grid5);

    const subs = resolveSubstitutes(exName);
    const gymModes = ['Prime', 'Hammer/Stroj', 'Kladky/Multipress', 'Jednoručky'];
    const curGymIdx = Math.max(0, gymModes.indexOf(gymLabel));
    const subBox = document.createElement('div');
    subBox.className = 'ogp-hud-box';
    if (curGymIdx === 0) {
      subBox.innerHTML = `🏋️ <strong>Režim Prime (hlavní fitko)</strong> · Připraveny ${subs.length} alternativy`;
    } else {
      subBox.innerHTML = `🔄 <strong>Náhrada (${gymLabel}):</strong> ${subs[curGymIdx - 1]}`;
    }

    const grid2 = document.createElement('div');
    grid2.className = 'ogp-hud-grid2';
    const gymBtn = document.createElement('button');
    gymBtn.type = 'button';
    gymBtn.textContent = `🔄 Fitko: ${gymLabel}`;
    gymBtn.onclick = () => {
      const nextIdx = (curGymIdx + 1) % gymModes.length;
      localStorage.setItem(STORAGE_GYM, gymModes[nextIdx]);
      hud.dataset.sig = '';
      renderCoachHud();
    };
    const bkBtn = document.createElement('button');
    bkBtn.type = 'button';
    bkBtn.textContent = backupOld ? '🛡️ Zálohovat (!)' : '🛡️ Záloha (.json)';
    if (backupOld) bkBtn.classList.add('is-active');
    bkBtn.onclick = () => {
      exportFullStateBackup();
      hud.dataset.sig = '';
      renderCoachHud();
    };
    grid2.append(gymBtn, bkBtn);

    drawer.append(statsBox, boWrap, subBox, grid2);
    hud.append(bar, drawer);
  } catch {}
}

if (typeof useStore?.subscribe === 'function') {
  useStore.subscribe(() => {
    syncBackoffInStoreAndDom(false);
    renderCoachHud();
  });
}

setInterval(() => {
  syncBackoffInStoreAndDom(false);
  renderCoachHud();
}, 500);
