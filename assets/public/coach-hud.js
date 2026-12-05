// RepApex Coach HUD & Pro Analytics (UI/UX Pro Max izolovany modul)
const STORAGE_PCT = 'repapex_backoff_pct';
const STORAGE_OPEN = 'repapex_hud_open';
const STORAGE_GYM = 'repapex_gym_mode_label';
const STORAGE_HIST = 'repapex_hud_history_v1';
const STORAGE_BK = 'repapex_last_backup_ts';

function getBackoffRatio() {
  const v = parseFloat(localStorage.getItem(STORAGE_PCT));
  return Number.isFinite(v) && v >= 0.5 && v <= 0.99 ? v : 0.87;
}

function calcE1RM(w, r) {
  return Number.isFinite(w) && w > 0 && Number.isFinite(r) && r > 0
    ? Math.round(w * (1 + r / 30) * 10) / 10
    : 0;
}

function readJsonMap(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {
    return {};
  }
}

function writeJsonMap(key, obj) {
  try {
    localStorage.setItem(key, JSON.stringify(obj));
  } catch {}
}

function detectMuscleGroup(exName) {
  const n = String(exName || '').toLowerCase();
  if (/prsn|chest|bench|tlaky na.*lavic|fly|pec|střih|rozpaž/.test(n)) return 'Prsa';
  if (/zád|lat|row|přítahy|pulldown|stahování|shyb|t-bar/.test(n)) return 'Záda';
  if (/ramen|delt|shoulder|upažování|lateral|rear|reverse|face.?pull/.test(n)) return 'Ramena';
  if (/biceps|curl|zdvih|scott|preacher|hammer/.test(n)) return 'Biceps';
  if (/triceps|tricep|pushdown|dip|kliky|francouz/.test(n)) return 'Triceps';
  if (/nohy|steh|kvadr|hamstr|dřep|squat|leg.?press|předkop|zakop|rumunsk|rdl|lýt/.test(n)) return 'Nohy';
  return 'Ostatní';
}

function writeHistoryEntry(exName, w, r, e1rm, effSets) {
  if (!exName || e1rm <= 0) return;
  const map = readJsonMap(STORAGE_HIST);
  const today = new Date().toISOString().slice(0, 10);
  const list = Array.isArray(map[exName]) ? map[exName] : [];
  const last = list[0];
  const muscle = detectMuscleGroup(exName);
  const setsCount = Math.max(1, effSets || 1);
  if (last && last.d === today) {
    last.w = w;
    last.r = r;
    last.e1rm = e1rm;
    last.muscle = muscle;
    last.effSets = setsCount;
  } else {
    list.unshift({ d: today, w, r, e1rm, muscle, effSets: setsCount });
  }
  map[exName] = list.slice(0, 12);
  writeJsonMap(STORAGE_HIST, map);
}

function getExerciseStats(exName, curE1) {
  const map = readJsonMap(STORAGE_HIST);
  const today = new Date().toISOString().slice(0, 10);
  const past = (Array.isArray(map[exName]) ? map[exName] : []).filter((x) => x && x.d !== today);
  const prev = past[0] || null;
  const prev2 = past[1] || null;
  const deloadNeeded = Boolean(
    prev &&
      prev2 &&
      prev.e1rm > 0 &&
      prev2.e1rm > 0 &&
      prev.e1rm < prev2.e1rm &&
      (curE1 === 0 || curE1 <= prev.e1rm)
  );
  return { prev, deloadNeeded };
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

function setNativeInputValue(input, val) {
  const proto = Object.getPrototypeOf(input);
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  if (desc && desc.set) {
    desc.set.call(input, String(val));
  } else {
    input.value = String(val);
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function getVisibleNumberInputs() {
  return Array.from(
    document.querySelectorAll('input[type="number"], input[inputmode="decimal"], input[inputmode="numeric"]')
  ).filter((el) => el.offsetParent !== null && !el.closest('#ogp-coach-hud') && !el.closest('#ogp-pro-dashboard'));
}

let lastAppliedKey = '';
function syncBackoffDomInputs(force = false) {
  const inputs = getVisibleNumberInputs();
  if (inputs.length < 3) return;
  const topW = parseFloat(String(inputs[0].value || '').replace(',', '.'));
  if (!Number.isFinite(topW) || topW <= 0) return;
  const ratio = getBackoffRatio();
  const calcW = Math.round((topW * ratio) / 2.5) * 2.5;
  if (calcW <= 0) return;
  const key = `${topW}|${ratio}`;
  if (!force && lastAppliedKey === key) return;
  const currentBoW = parseFloat(String(inputs[2].value || '').replace(',', '.'));
  if (force || Math.abs((currentBoW || 0) - calcW) >= 0.1) {
    setNativeInputValue(inputs[2], calcW);
  }
  lastAppliedKey = key;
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
      transition: background 150ms ease;
    }
    .ogp-hud-bar:active {
      background: rgba(255, 255, 255, 0.05);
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
      letter-spacing: -0.01em;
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
      transition: transform 120ms ease, background 150ms ease;
    }
    .ogp-hud-grid5 button:active, .ogp-hud-grid2 button:active {
      transform: scale(0.97);
    }
    .ogp-hud-grid5 button.is-active, .ogp-hud-grid2 button.is-active {
      background: #ef4444;
      border-color: #ef4444;
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(239, 68, 68, 0.35);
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
      letter-spacing: -0.01em;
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
      letter-spacing: 0.03em;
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

function exportLocalStorageBackup() {
  try {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) dump[k] = localStorage.getItem(k);
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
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

function findExerciseTitle() {
  const candidates = Array.from(document.querySelectorAll('h1, h2, h3, div, span')).filter((el) => {
    if (!el.offsetParent || el.closest('#ogp-coach-hud') || el.closest('#ogp-pro-dashboard')) return false;
    const rect = el.getBoundingClientRect();
    const txt = (el.textContent || '').trim();
    return (
      rect.top > 95 &&
      rect.top < 250 &&
      rect.height >= 20 &&
      rect.height <= 64 &&
      txt.length >= 4 &&
      txt.length <= 70 &&
      !/^(Trénink|Dokončit|Spojit|Nejlepší|Best)/i.test(txt) &&
      el.children.length <= 2
    );
  });
  candidates.sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize));
  return candidates[0] ? candidates[0].textContent.trim() : '';
}

function estimateEffectiveSetsOnScreen(inputsCount) {
  const baseSets = Math.max(1, Math.floor(inputsCount / 2));
  const bodyTxt = document.body.innerText || '';
  const hasIntensifier = /Minisérie|Rest-Pause|Cluster|Shazování|Drop/i.test(bodyTxt);
  return hasIntensifier ? baseSets + 1 : baseSets;
}

function renderProDashboard() {
  const map = readJsonMap(STORAGE_HIST);
  const entries = Object.entries(map).filter(([, list]) => Array.isArray(list) && list.length > 0);
  const host = document.querySelector('#root main, #root > div') || document.body;
  if (!host) return;

  let dash = document.getElementById('ogp-pro-dashboard');
  if (!dash) {
    dash = document.createElement('section');
    dash.id = 'ogp-pro-dashboard';
    dash.className = 'ogp-pro-dash';
    host.appendChild(dash);
  }

  let totalSets = 0;
  let totalTonnage = 0;
  let topRecord = { name: '–', e1rm: 0 };
  let totalDelta = 0;
  const muscleMap = { Prsa: 0, Záda: 0, Ramena: 0, Biceps: 0, Triceps: 0, Nohy: 0 };
  const topLifts = [];

  for (const [name, list] of entries) {
    const latest = list[0];
    const oldest = list[list.length - 1];
    if (latest.e1rm > topRecord.e1rm) {
      topRecord = { name, e1rm: latest.e1rm };
    }
    if (list.length >= 2 && oldest.e1rm > 0) {
      totalDelta += latest.e1rm - oldest.e1rm;
    }
    topLifts.push({
      name,
      e1rm: latest.e1rm,
      lastStr: `${latest.w}×${latest.r}`,
      diff: list.length >= 2 ? Math.round((latest.e1rm - oldest.e1rm) * 10) / 10 : 0
    });
    for (const item of list) {
      const s = item.effSets || 2;
      totalSets += s;
      totalTonnage += (item.w || 0) * (item.r || 0) * s;
      const m = item.muscle || detectMuscleGroup(name);
      if (Object.prototype.hasOwnProperty.call(muscleMap, m)) {
        muscleMap[m] += s;
      }
    }
  }

  topLifts.sort((a, b) => b.e1rm - a.e1rm);
  const top5 = topLifts.slice(0, 5);
  const maxLiftE1 = top5[0]?.e1rm || 1;
  const maxMuscleSets = Math.max(1, ...Object.values(muscleMap));
  const deltaRounded = Math.round(totalDelta * 10) / 10;

  const sig = JSON.stringify({ entriesLen: entries.length, totalSets, topRecord, deltaRounded });
  if (dash.dataset.sig === sig) return;
  dash.dataset.sig = sig;

  dash.innerHTML = `
    <div class="ogp-dash-hdr">
      <div>
        <div class="ogp-dash-title">📊 RepApex Pro Analytika & Pokrok</div>
        <div class="ogp-dash-sub">Efektivní stimul (vč. 2× Rest-Pause) a silový vývoj e1RM</div>
      </div>
      <button type="button" id="ogp-dash-bk-btn" style="min-height:34px;padding:5px 10px;border-radius:9px;background:#222632;border:1px solid rgba(255,255,255,0.14);color:#f3f4f6;font-size:12px;font-weight:600;cursor:pointer;">🛡️ Záloha</button>
    </div>

    <div class="ogp-kpi-grid">
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Nejsilnější e1RM</span>
        <span class="ogp-kpi-val">${topRecord.e1rm > 0 ? topRecord.e1rm + ' kg' : '–'}</span>
        <span class="ogp-kpi-meta">${topRecord.name.slice(0, 22)}</span>
      </div>
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Silový posun</span>
        <span class="ogp-kpi-val">${deltaRounded > 0 ? '+' + deltaRounded : deltaRounded} kg</span>
        <span class="ogp-kpi-meta">Součet změn e1RM</span>
      </div>
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Efektivní série</span>
        <span class="ogp-kpi-val">${totalSets}</span>
        <span class="ogp-kpi-meta">${entries.length} sledovaných cviků</span>
      </div>
      <div class="ogp-kpi-card">
        <span class="ogp-kpi-lbl">Odhad objemu</span>
        <span class="ogp-kpi-val">${Math.round(totalTonnage / 1000 * 10) / 10} t</span>
        <span class="ogp-kpi-meta">Pracovní tonáž</span>
      </div>
    </div>

    <div class="ogp-hud-box">
      <div class="ogp-hud-label">Pokrytí svalových partií (efektivní série)</div>
      ${Object.entries(muscleMap)
        .map(([m, val]) => {
          const pct = Math.min(100, Math.round((val / maxMuscleSets) * 100));
          return `
            <div class="ogp-bar-row">
              <div class="ogp-bar-top"><span>${m}</span><span>${val} sérií</span></div>
              <div class="ogp-bar-track"><div class="ogp-bar-fill is-muscle" style="width:${pct}%"></div></div>
            </div>`;
        })
        .join('')}
    </div>

    <div class="ogp-hud-box">
      <div class="ogp-hud-label">Top výkony (Odhad 1RM)</div>
      ${
        top5.length
          ? top5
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
          : '<div style="color:#9ca3af;font-size:12px;">Zatím nejsou zaznamenané žádné série. Jakmile zadáš váhu v tréninku, grafy se automaticky naplní.</div>'
      }
    </div>
  `;

  document.getElementById('ogp-dash-bk-btn')?.addEventListener('click', exportLocalStorageBackup);
}

function renderCoachHud() {
  try {
    injectHudStyles();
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

    const inputs = getVisibleNumberInputs();
    const curW = inputs.length >= 1 ? parseFloat(String(inputs[0].value || '').replace(',', '.')) : 0;
    const curR = inputs.length >= 2 ? parseFloat(String(inputs[1].value || '').replace(',', '.')) : 0;
    const curE1 = calcE1RM(curW, curR);
    const exName = findExerciseTitle();
    const effSets = estimateEffectiveSetsOnScreen(inputs.length);

    if (exName && curE1 > 0) {
      writeHistoryEntry(exName, curW, curR, curE1, effSets);
    }

    const { prev, deloadNeeded } = getExerciseStats(exName, curE1);
    const curPct = Math.round(getBackoffRatio() * 100);
    const lastBk = Number(localStorage.getItem(STORAGE_BK) || 0);
    const backupOld = (Date.now() - lastBk) / (1000 * 60 * 60 * 24) >= 7;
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
        syncBackoffDomInputs(true);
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
        syncBackoffDomInputs(true);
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
      exportLocalStorageBackup();
      hud.dataset.sig = '';
      renderCoachHud();
    };
    grid2.append(gymBtn, bkBtn);

    drawer.append(statsBox, boWrap, subBox, grid2);
    hud.append(bar, drawer);
  } catch {}
}

document.addEventListener('input', (e) => {
  if (e.target && e.target.matches('input')) {
    syncBackoffDomInputs(false);
    setTimeout(renderCoachHud, 60);
  }
}, true);

setInterval(() => {
  syncBackoffDomInputs(false);
  renderCoachHud();
}, 600);
