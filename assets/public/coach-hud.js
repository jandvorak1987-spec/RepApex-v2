// Izolovany modul Coach HUD pro RepApex (bez zasahu do opengym-programs.js)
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

function readHistoryMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_HIST) || '{}') || {};
  } catch {
    return {};
  }
}

function writeHistoryEntry(exName, w, r, e1rm) {
  if (!exName || e1rm <= 0) return;
  const map = readHistoryMap();
  const today = new Date().toISOString().slice(0, 10);
  const list = Array.isArray(map[exName]) ? map[exName] : [];
  const last = list[0];
  if (last && last.d === today) {
    last.w = w;
    last.r = r;
    last.e1rm = e1rm;
  } else {
    list.unshift({ d: today, w, r, e1rm });
  }
  map[exName] = list.slice(0, 6);
  try {
    localStorage.setItem(STORAGE_HIST, JSON.stringify(map));
  } catch {}
}

function getExerciseStats(exName, curW, curR, curE1) {
  const map = readHistoryMap();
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
  ).filter((el) => el.offsetParent !== null && !el.closest('#ogp-coach-hud'));
}

let lastAppliedKey = '';
function syncBackoffDomInputs(force = false) {
  const inputs = getVisibleNumberInputs();
  // Ocekavame poradi: [0]=TopW, [1]=TopR, [2]=BackoffW, [3]=BackoffR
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
    .ogp-coach-hud{margin:8px 0;border-radius:12px;background:rgba(24,26,31,0.96);border:1px solid rgba(255,255,255,0.14);overflow:hidden;font-size:12.5px;position:relative;z-index:20;color:#f3f4f6;}
    .ogp-coach-hud.has-warn{border-color:rgba(255,152,0,0.55);background:rgba(42,30,14,0.96);}
    .ogp-hud-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;min-height:38px;cursor:pointer;user-select:none;}
    .ogp-hud-summary{display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;}
    .ogp-hud-pill{padding:2px 7px;border-radius:6px;background:rgba(255,255,255,0.10);font-size:11.5px;font-weight:600;}
    .ogp-hud-chevron{font-size:11px;opacity:0.75;flex-shrink:0;}
    .ogp-hud-drawer{padding:10px 12px 12px;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:10px;}
    .ogp-hud-drawer[hidden]{display:none !important;}
    .ogp-hud-box{padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.05);line-height:1.4;font-size:12px;}
    .ogp-hud-label{font-size:11px;text-transform:uppercase;letter-spacing:0.04em;opacity:0.65;margin-bottom:4px;font-weight:600;}
    .ogp-hud-grid5{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:100%;}
    .ogp-hud-grid5 button,.ogp-hud-grid2 button{min-height:32px;padding:4px 4px;border-radius:8px;font-size:12px;font-weight:600;text-align:center;cursor:pointer;width:100%;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.07);color:inherit;}
    .ogp-hud-grid5 button.is-active,.ogp-hud-grid2 button.is-active{background:#e53935;border-color:#e53935;color:#fff;}
    .ogp-hud-grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;}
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
    if (!el.offsetParent || el.closest('#ogp-coach-hud')) return false;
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

function renderCoachHud() {
  try {
    const allEls = Array.from(document.querySelectorAll('span, div, p, button'));
    const hasFinish = allEls.some(
      (el) => el.offsetParent !== null && /^\s*(Dokončit|Finish)\s*$/i.test(el.textContent || '')
    );
    const bestEl = allEls.find(
      (el) =>
        el.offsetParent !== null &&
        !el.closest('#ogp-coach-hud') &&
        /^\s*(Nejlepší|Best)\s*:/i.test(el.textContent || '') &&
        el.getBoundingClientRect().height >= 14 &&
        el.getBoundingClientRect().height <= 48
    );
    const targetRow = bestEl ? bestEl.parentElement : null;

    if (!hasFinish || !targetRow) {
      document.getElementById('ogp-coach-hud')?.remove();
      return;
    }

    injectHudStyles();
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

    if (exName && curE1 > 0) {
      writeHistoryEntry(exName, curW, curR, curE1);
    }

    const { prev, deloadNeeded } = getExerciseStats(exName, curW, curR, curE1);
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
    sum.innerHTML = `<span>${e1Text}${deltaText}</span><span class="ogp-hud-pill">BO ${curPct}%</span><span class="ogp-hud-pill">🏋️ ${gymLabel}</span>${warnBadge ? `<span>${warnBadge}</span>` : ''}`;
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

    // 1. Statistiky e1RM + Deload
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

    // 2. Back-off mrizka (5 tlacitek v 1 rade)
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

    // 3. Náhrady pro jiné fitko (podle aktualniho cviku)
    const subs = resolveSubstitutes(exName);
    const gymModes = ['Prime', 'Hammer/Stroj', 'Kladky/Multipress', 'Jednoručky'];
    const curGymIdx = Math.max(0, gymModes.indexOf(gymLabel));
    const subBox = document.createElement('div');
    subBox.className = 'ogp-hud-box';
    if (curGymIdx === 0) {
      subBox.innerHTML = `🏋️ <strong>Režim Prime (hlavní fitko)</strong> · Alternativy připraveny (${subs.length})`;
    } else {
      subBox.innerHTML = `🔄 <strong>Náhrada (${gymLabel}):</strong> ${subs[curGymIdx - 1]}`;
    }

    // 4. Akcni tlacitka (2 v 1 rade)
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
