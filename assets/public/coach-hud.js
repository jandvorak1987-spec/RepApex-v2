// RepApex Coach HUD & Pro Analytics (UI/UX Pro Max + primy napojeni na useStore)
import { r as useStore } from './assets/useStore-DndfNqgN.js';

const STORAGE_PCT = 'repapex_backoff_pct';
const STORAGE_OPEN = 'repapex_hud_open';
const STORAGE_GYM = 'repapex_gym_mode_label';
const STORAGE_BK = 'repapex_last_backup_ts';

function getState() {
  try {
    return useStore.getState()?.S || {};
  } catch {
    return {};
  }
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
  if (/rest.?pause|rp\b|cluster|minisé|myo/.test(tag) || Array.isArray(s?.miniSets) && s.miniSets.length > 0) {
    return 2.0;
  }
  if (/drop|shazov/.test(tag) || Array.isArray(s?.drops) && s.drops.length > 0) {
    return 1.5;
  }
  return 1.0;
}

function detectMuscleGroup(exName, entry = null) {
  const snapKeys = entry?.muscleSnapshot ? Object.keys(entry.muscleSnapshot).join(' ') : '';
  const n = `${exName || ''} ${snapKeys}`.toLowerCase();
  if (/chest|pectoral|prsn|bench|tlaky na.*lavic|fly|pec|střih|rozpaž/.test(n)) return 'Prsa';
  if (/back|lat|trap|rhomboid|zád|row|přítahy|pulldown|stahování|shyb|t-bar/.test(n)) return 'Záda';
  if (/delt|shoulder|ramen|upažování|lateral|rear|reverse|face.?pull/.test(n)) return 'Ramena';
  if (/bicep|brachialis|curl|zdvih|scott|preacher|hammer/.test(n)) return 'Biceps';
  if (/tricep|pushdown|dip|kliky|francouz/.test(n)) return 'Triceps';
  if (/quad|hamstring|glute|calf|nohy|steh|kvadr|dřep|squat|leg.?press|předkop|zakop|rumunsk|rdl|lýt/.test(n)) return 'Nohy';
  return 'Ostatní';
}

function findActiveEntryAndTitle(S) {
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

  // 1. Podle focusIdx / cur ve storu
  const storeIdx = Number.isInteger(S.active.focusIdx)
    ? S.active.focusIdx
    : Number.isInteger(S.active.cur)
      ? S.active.cur
      : -1;

  // 2. Kontrola shody s viditelnym nadpisem cviku
  if (title) {
    const cleanTitle = title.replace(/^SS\d+-[A-Z]:\s*/i, '').trim().toLowerCase();
    const byNameIdx = entries.findIndex((e) => {
      const n = String(e?.name || e?.title || '').toLowerCase();
      return n && (n.includes(cleanTitle) || cleanTitle.includes(n));
    });
    if (byNameIdx >= 0) return { entry: entries[byNameIdx], entryIdx: byNameIdx, title };
  }

  const fallbackIdx = storeIdx >= 0 && storeIdx < entries.length ? storeIdx : 0;
  return { entry: entries[fallbackIdx], entryIdx: fallbackIdx, title: title || entries[fallbackIdx]?.name || '' };
}

function analyzeStoreExercise(S, entry, exTitle) {
  const workouts = Array.isArray(S?.workouts) ? S.workouts : [];
  const activeId = S?.active?.id;
  const exId = entry?.id;
  const cleanTitle = String(exTitle || entry?.name || '').replace(/^SS\d+-[A-Z]:\s*/i, '').trim().toLowerCase();

  const sorted = workouts
    .filter((w) => w && w.id !== activeId && Array.isArray(w.entries))
    .slice()
    .sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')) || (b.start || 0) - (a.start || 0));

  const hist = [];
  for (const w of sorted) {
    const matched = w.entries.filter((e) => {
      if (!e) return false;
      if (exId != null && e.id === exId) return true;
      const n = String(e.name || '').toLowerCase();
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
    if (bestSession.e1rm > 0) {
      hist.push({ d: w.d, ...bestSession });
    }
    if (hist.length >= 2) break;
  }

  // Aktualni Top Set z aktivniho treninku (nebo viditelnych inputu)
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
  const ratio = getBackoffRatio();
  const step = Number(S?.wdec) > 0 && Number(S?.wdec) <= 5 ? Number(S.wdec) : 2.5;

  // 1. Nativni aktualizace primo pres Zustand store (S.active)
  if (S?.active && Array.isArray(S.active.entries) && typeof useStore.getState().update === 'function') {
    const { entryIdx } = findActiveEntryAndTitle(S);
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

  // 2. Zalozni DOM synchronizace pro formulare mimo S.active
  const inputs = getVisibleNumberInputs();
  if (inputs.length >= 3) {
    const topW = parseFloat(String(inputs[0].value || '').replace(',', '.'));
    if (Number.isFinite(topW) && topW > 0) {
      const calcW = roundToStep(topW * ratio, step);
      const currentBoW = parseFloat(String(inputs[2].value || '').replace(',', '.'));
      if (force && calcW > 0 && Math.abs((currentBoW || 0) - calcW) >= 0.1) {
        const proto = Object.getPrototypeOf(inputs[2]);
        const desc = Object.getOwnPropertyDescriptor(proto, 'value');
        if (desc && desc.set) desc.set.call(inputs[2], String(calcW));
        else inputs[2].value = String(calcW);
        inputs[2].dispatchEvent(new Event('input', { bubbles: true }));
        inputs[2].dispatchEvent(new Event('change', { bubbles: true }));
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

function getVisibleNumberInputs() {
  return Array.from(
    document.querySelectorAll('input[type="number"], input[inputmode="decimal"], input[inputmode="numeric"]')
  ).filter((el) => el.offsetParent !== null && !el.closest('#ogp-coach-hud') && !el.closest('#ogp-pro-dashboard'));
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
      gap: 8px;
      padding: 9px 12px;
      min-height: 42px;
      cursor: pointer;
      user-select: none;
    }
    .ogp-hud-summary {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-weight: 600;
    }
    .ogp-hud-pill {
      padding: 3px 8px;
      border-radius: 7px;
      background: #242936;
      border: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 11.5px;
      font-weight: 600;
      color: #e5e7eb;
    }
    .ogp-hud-pill.is-accent {
      background: rgba(239, 68, 68, 0.16);
      border-color: rgba(239, 68, 68, 0.35);
      color: #fca5a5;
    }
    .ogp-hud-chevron {
      font-size: 11px;
      color: #9ca3af;
      flex-shrink: 0;
      padding-left: 4px;
    }
    .ogp-hud-drawer {
      padding: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #13161d;
    }
    .ogp-hud-drawer[hidden] {
      display: none !important;
    }
    .ogp-hud-box {
      padding: 9px 11px;
      border-radius: 10px;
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
    .ogp-hud-grid5 button, .ogp-hud-grid2 button {
      min-height: 38px;
      padding: 6px 4px;
      border-radius: 9px;
      font-size: 12.5px;
      font-weight: 600;
      text-align: center;
      cursor: pointer;
      width: 100%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: #222632;
      color: #f3f4f6;
    }
    .ogp-hud-grid5 button.is-active, .ogp-hud-grid2 button.is-active {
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
      margin: 14px 12px 96px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 14px;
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
      font-size: 11px;
      color: #9ca3af;
      font-weight: 600;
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
    }
    .ogp-bar-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 8px;
    }
    .ogp-bar-top {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 600;
      color: #e5e7eb;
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
    .ogp-bar-fill.is-muscle {
      background: linear-gradient(90deg, #10b981 0%, #34d399 100%);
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

function buildStoreAnalytics(S) {
  const workouts = (Array.isArray(S?.workouts) ? S.workouts : [])
    .filter((w) => w && Array.isArray(w.entries))
    .slice()
    .sort((a, b) => String(a.d || '').localeCompare(String(b.d || '')) || (a.start || 0) - (b.start || 0));

  const muscleMap = { Prsa: 0, Záda: 0, Ramena: 0, Biceps: 0, Triceps: 0, Nohy: 0 };
  const exTimeline = new Map();
  let totalEffSets = 0;
  let totalTonnage = 0;

  // Poslednich 30 dni pro pokryti svalu (nebo vsechny treninky, pokud je jich mene)
  const cutoffMs = Date.now() - 30 * 24 * 60 * 60 * 1000;

  for (const w of workouts) {
    const wTs = w.start || (w.d ? Date.parse(w.d) : 0) || 0;
    const isRecent = workouts.length <= 12 || wTs >= cutoffMs;

    for (const e of w.entries) {
      if (!e || !Array.isArray(e.sets)) continue;
      const exName = String(e.name || e.id || 'Cvik').trim();
      const muscle = detectMuscleGroup(exName, e);
      let sessionBestE1 = 0;
      let sessionBestStr = '';

      for (const s of e.sets) {
        if (isWarmupSet(s) || !isSetDone(s)) continue;
        const { w: sw, r: sr } = readSetWR(s);
        const factor = getEffectiveSetFactor(s, e.note || '');
        totalEffSets += factor;
        if (isRecent && Object.prototype.hasOwnProperty.call(muscleMap, muscle)) {
          muscleMap[muscle] += factor;
        }
        if (sw > 0 && sr > 0) {
          const sidesMul = s.sides ? 2 : 1;
          totalTonnage += sw * sr * sidesMul;
          const e1 = calcE1RM(sw, sr);
          if (e1 > sessionBestE1) {
            sessionBestE1 = e1;
            sessionBestStr = `${sw}×${sr}`;
          }
        }
      }

      if (sessionBestE1 > 0) {
        const key = exName;
        if (!exTimeline.has(key)) exTimeline.set(key, []);
        exTimeline.get(key).push({ d: w.d, e1rm: sessionBestE1, str: sessionBestStr });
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
      diff
    });
  }

  topLifts.sort((a, b) => b.e1rm - a.e1rm);

  return {
    workoutsCount: workouts.length,
    totalEffSets: Math.round(totalEffSets * 10) / 10,
    totalTonnage,
    topRecord,
    totalDelta: Math.round(totalDelta * 10) / 10,
    muscleMap,
    top5: topLifts.slice(0, 6)
  };
}

function renderProDashboard() {
  const S = getState();
  const host = document.querySelector('#root main, #root > div') || document.body;
  if (!host) return;

  let dash = document.getElementById('ogp-pro-dashboard');
  if (!dash) {
    dash = document.createElement('section');
    dash.id = 'ogp-pro-dashboard';
    dash.className = 'ogp-pro-dash';
    host.appendChild(dash);
  }

  const stats = buildStoreAnalytics(S);
  const sig = JSON.stringify(stats);
  if (dash.dataset.sig === sig) return;
  dash.dataset.sig = sig;

  const maxLiftE1 = stats.top5[0]?.e1rm || 1;
  const maxMuscleSets = Math.max(1, ...Object.values(stats.muscleMap));

  dash.innerHTML = `
    <div class="ogp-dash-hdr">
      <div>
        <div class="ogp-dash-title">📊 RepApex Pro Analytika (${stats.workoutsCount} tréninků)</div>
        <div class="ogp-dash-sub">Kompletní databáze · 2× stimul pro Rest-Pause / Minisérie</div>
      </div>
      <button type="button" id="ogp-dash-bk-btn" style="min-height:36px;padding:6px 11px;border-radius:9px;background:#222632;border:1px solid rgba(255,255,255,0.14);color:#f3f4f6;font-size:12px;font-weight:600;cursor:pointer;">🛡️ Záloha</button>
    </div>

    <div class="ogp-kpi-grid">
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Nejsilnější e1RM</span>
        <span class="ogp-kpi-val">${stats.topRecord.e1rm > 0 ? stats.topRecord.e1rm + ' kg' : '–'}</span>
        <span class="ogp-kpi-meta">${stats.topRecord.name.slice(0, 24)}</span>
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

    <div class="ogp-hud-box">
      <div class="ogp-hud-label">Pokrytí svalových partií (posledních 30 dní · efektivní série)</div>
      ${Object.entries(stats.muscleMap)
        .map(([m, val]) => {
          const rounded = Math.round(val * 10) / 10;
          const pct = Math.min(100, Math.round((rounded / maxMuscleSets) * 100));
          return `
            <div class="ogp-bar-row">
              <div class="ogp-bar-top"><span>${m}</span><span>${rounded} sérií</span></div>
              <div class="ogp-bar-track"><div class="ogp-bar-fill is-muscle" style="width:${pct}%"></div></div>
            </div>`;
        })
        .join('')}
    </div>

    <div class="ogp-hud-box">
      <div class="ogp-hud-label">Top silové výkony z celé historie (e1RM)</div>
      ${
        stats.top5.length
          ? stats.top5
              .map((item) => {
                const pct = Math.min(100, Math.round((item.e1rm / maxLiftE1) * 100));
                const dBadge = item.diff !== 0 ? ` (${item.diff > 0 ? '+' + item.diff : item.diff} kg)` : '';
                return `
                  <div class="ogp-bar-row">
                    <div class="ogp-bar-top"><span>${item.name}</span><span>${item.e1rm} kg · ${item.lastStr}${dBadge}</span></div>
                    <div class="ogp-bar-track"><div class="ogp-bar-fill" style="width:${pct}%"></div></div>
                  </div>`;
              })
              .join('')
          : '<div style="color:#9ca3af;font-size:12px;">Zatím žádné dokončené série v databázi.</div>'
      }
    </div>
  `;

  document.getElementById('ogp-dash-bk-btn')?.addEventListener('click', exportFullStateBackup);
}

function renderCoachHud() {
  try {
    injectHudStyles();
    const S = getState();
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

    const { entry, title: exName } = findActiveEntryAndTitle(S);
    const { curE1, prev, deloadNeeded } = analyzeStoreExercise(S, entry, exName);
    const curPct = Math.round(getBackoffRatio() * 100);
    const lastBk = Number(localStorage.getItem(STORAGE_BK) || 0);
    const backupOld = (Date.now() - lastBk) / (1000 * 60 * 60 * 24) >= 7 && (S?.workouts?.length || 0) > 0;
    const gymLabel = localStorage.getItem(STORAGE_GYM) || 'Prime';
    const isOpen = localStorage.getItem(STORAGE_OPEN) === '1';

    hud.className = 'ogp-coach-hud' + (deloadNeeded || backupOld ? ' has-warn' : '');
    const e1Text = curE1 > 0 ? `⚡ ${curE1} kg` : '⚡ e1RM –';
    let deltaText = '';
    if (curE1 > 0 && prev && prev.e1rm > 0) {
      const diff = Math.round((curE1 - prev.e1rm) * 10) / 10;
      deltaText = ` (${diff > 0 ? '+' + diff : diff})`;
    }
    const warnBadge = deloadNeeded ? ' ⚠️ Deload' : backupOld ? ' 🛡️ Záloha' : '';
    const sig = [exName, e1Text, deltaText, curPct, gymLabel, warnBadge, isOpen, prev?.w, prev?.r].join('|');
    if (hud.dataset.sig === sig) return;
    hud.dataset.sig = sig;
    hud.innerHTML = '';

    const bar = document.createElement('div');
    bar.className = 'ogp-hud-bar';
    const sum = document.createElement('div');
    sum.className = 'ogp-hud-summary';
    sum.innerHTML = `<span class="ogp-hud-pill is-accent">${e1Text}${deltaText}</span><span class="ogp-hud-pill">BO ${curPct}%</span><span class="ogp-hud-pill">🏋️ ${gymLabel}</span>${warnBadge ? `<span>${warnBadge}</span>` : ''}`;
    const chev = document.createElement('span');
    chev.className = 'ogp-hud-chevron';
    chev.textContent = isOpen ? '▲' : '▼';
    bar.append(sum, chev);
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
}, 600);
