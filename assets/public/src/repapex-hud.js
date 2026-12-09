// RepApex Core Unified Layer (v1.4.48) - ZERO DOM mutations inside #root
const BACKOFF_RATIO = 0.87;
const WEIGHT_STEP = 2.5;
const STORAGE_PDF_GUIDE = 'repapex_active_pdf_guide_v2';

let restState = null;
let hudLockedUntil = 0;

function sanitizeLegacyState() {
  try {
    const raw = localStorage.getItem('gym_state_v1');
    if (!raw) return;
    const st = JSON.parse(raw);
    if (!st || typeof st !== 'object') return;
    let changed = false;

    if (st.active && String(st.active.id || '').startsWith('pdf-active-')) {
      delete st.active;
      changed = true;
    }
    if (Array.isArray(st.routines)) {
      const before = st.routines.length;
      st.routines = st.routines.filter(
        (r) =>
          r &&
          !String(r.id || '').startsWith('pdf-sync-') &&
          !String(r.id || '').startsWith('pdf-routine-') &&
          !String(r.id || '').startsWith('smart-routine-')
      );
      if (st.routines.length !== before) changed = true;
    }
    if (st.customEx && typeof st.customEx === 'object' && !Array.isArray(st.customEx)) {
      for (const [k, v] of Object.entries(st.customEx)) {
        if (v && v.equip === 'machine' && v.muscle === 'chest' && !v.muscles && !v.cat) {
          delete st.customEx[k];
          changed = true;
        }
      }
    }
    if (changed) {
      st._ts = Date.now();
      localStorage.setItem('gym_state_v1', JSON.stringify(st));
    }
  } catch {}
}
sanitizeLegacyState();

function keepThemeCssLastInHead() {
  const link = document.querySelector('link[href*="repapex-hud.css"]');
  if (link && link.parentElement === document.head && document.head.lastElementChild !== link) {
    document.head.appendChild(link);
  }
}

function calcE1RM(w, r) {
  return Number.isFinite(w) && w > 0 && Number.isFinite(r) && r > 0
    ? Math.round(w * (1 + r / 30) * 10) / 10
    : 0;
}

function roundToStep(val, step = WEIGHT_STEP) {
  return Math.round(val / step) * step;
}

function setNativeInputValue(input, value) {
  if (!input) return;
  const proto = Object.getPrototypeOf(input);
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  if (desc && desc.set) desc.set.call(input, String(value));
  else input.value = String(value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function getVisibleWorkoutInputs() {
  return Array.from(
    document.querySelectorAll('#root input[type="number"], #root input[inputmode="decimal"], #root input[inputmode="numeric"]')
  ).filter((el) => el.offsetParent !== null);
}

function getVisibleWorkoutCheckboxes() {
  return Array.from(
    document.querySelectorAll('#root input[type="checkbox"], #root button[role="checkbox"], #root [aria-checked]')
  ).filter((el) => el.offsetParent !== null);
}

function isChecked(el) {
  if (!el) return false;
  if (el.tagName === 'INPUT') return Boolean(el.checked);
  return el.getAttribute('aria-checked') === 'true' || el.classList.contains('checked') || el.classList.contains('done');
}

function isActiveWorkoutScreen() {
  const finishBtn = Array.from(document.querySelectorAll('#root button, #root span')).some(
    (el) => el.offsetParent !== null && /^\s*(Dokončit|Finish)\s*$/i.test(el.textContent || '')
  );
  return finishBtn && getVisibleWorkoutInputs().length >= 2;
}

function computeActiveHudState() {
  const inputs = getVisibleWorkoutInputs();
  const checks = getVisibleWorkoutCheckboxes();
  const rows = Math.max(1, Math.floor(inputs.length / 2));

  let activeRow = 0;
  if (checks.length > 0) {
    const idx = checks.findIndex((c) => !isChecked(c));
    activeRow = idx >= 0 ? Math.min(idx, rows - 1) : rows - 1;
  }

  const topW = parseFloat(String(inputs[0]?.value || '').replace(',', '.')) || 0;
  const topR = parseFloat(String(inputs[1]?.value || '').replace(',', '.')) || 0;

  if (activeRow === 0) {
    const targetR = topR > 0 ? topR : 8;
    return { isTop: true, rowIdx: 0, w: topW, r: targetR, e1rm: calcE1RM(topW, targetR) };
  }

  const boW = parseFloat(String(inputs[activeRow * 2]?.value || '').replace(',', '.')) || 0;
  const boR = parseFloat(String(inputs[activeRow * 2 + 1]?.value || '').replace(',', '.')) || 0;
  const targetW = topW > 0 ? roundToStep(topW * BACKOFF_RATIO, WEIGHT_STEP) : boW;
  const targetR = boR > 0 ? boR : topR > 0 ? topR + 3 : 12;

  return {
    isTop: false,
    rowIdx: activeRow,
    w: targetW,
    r: targetR,
    e1rm: calcE1RM(topW > 0 ? topW : targetW, topR > 0 ? topR : targetR)
  };
}

function getPdfGuide() {
  try {
    const raw = sessionStorage.getItem(STORAGE_PDF_GUIDE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setPdfGuide(guide) {
  try {
    if (!guide) sessionStorage.removeItem(STORAGE_PDF_GUIDE);
    else sessionStorage.setItem(STORAGE_PDF_GUIDE, JSON.stringify(guide));
  } catch {}
}

function ensureCoreLayer() {
  let layer = document.getElementById('repapex-core-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'repapex-core-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

function renderCoreDock() {
  const layer = ensureCoreLayer();
  const inWorkout = isActiveWorkoutScreen();
  const pdfGuide = getPdfGuide();

  if (!inWorkout && !restState && !pdfGuide) {
    if (layer.innerHTML !== '') layer.innerHTML = '';
    return;
  }

  if (Date.now() < hudLockedUntil && !restState) return;

  const chunks = [];

  if (pdfGuide && Array.isArray(pdfGuide.entries) && pdfGuide.entries.length > 0) {
    const idx = Math.max(0, Math.min(pdfGuide.idx || 0, pdfGuide.entries.length - 1));
    const cur = pdfGuide.entries[idx];
    chunks.push(`
      <div class="rx-dock-bar rx-pdf-guide">
        <div class="rx-pdf-guide-top">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            <span class="rx-badge is-pdf">PDF ${idx + 1}/${pdfGuide.entries.length}</span>
            <span class="rx-pdf-guide-title">${cur.name}</span>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <button type="button" class="rx-btn" data-pdf-nav="-1">‹</button>
            <button type="button" class="rx-btn is-primary" data-pdf-nav="1">Další ›</button>
            <button type="button" class="rx-btn" data-pdf-close="1" aria-label="Zavřít">✕</button>
          </div>
        </div>
        ${cur.summary ? `<div class="rx-pdf-guide-meta">${cur.summary}</div>` : ''}
      </div>
    `);
  }

  if (restState) {
    const remMs = restState.endTs - Date.now();
    const isDone = remMs <= 0;
    let timeText = 'Pauza u konce';
    let pct = 100;
    if (!isDone) {
      const remSec = Math.ceil(remMs / 1000);
      timeText = `${Math.floor(remSec / 60)}:${String(remSec % 60).padStart(2, '0')}`;
      pct = Math.max(0, Math.min(100, (remMs / (restState.totalSec * 1000)) * 100));
    } else if (!restState.vibrated) {
      restState.vibrated = true;
      try {
        navigator.vibrate?.([180, 90, 180]);
      } catch {}
    }

    chunks.push(`
      <div class="rx-dock-bar rx-rest-bar${isDone ? ' is-done' : ''}">
        <div class="rx-rest-fill" style="--rx-rest-pct:${pct.toFixed(1)}%"></div>
        <span>⏱ ${timeText}</span>
        <div class="rx-rest-ctrls">
          <button type="button" class="rx-btn" data-rest-delta="-15">−15s</button>
          <button type="button" class="rx-btn" data-rest-delta="30">+30s</button>
          <button type="button" class="rx-btn" data-rest-cancel="1">✕</button>
        </div>
      </div>
    `);
  }

  if (inWorkout) {
    const rec = computeActiveHudState();
    const badgeCls = rec.isTop ? 'is-top' : 'is-bo';
    const badgeTxt = rec.isTop ? 'TOP SET' : 'BACK-OFF 87%';
    const valTxt = rec.w > 0 ? `${rec.w} kg × ${rec.r}` : `— × ${rec.r}`;
    const e1Txt = rec.e1rm > 0 ? `e1RM ${rec.e1rm} kg` : '0–1 RIR';

    chunks.push(`
      <div class="rx-dock-bar rx-hud-row">
        <div class="rx-hud-left">
          <span class="rx-badge ${badgeCls}">${badgeTxt}</span>
          <span class="rx-val">${valTxt}</span>
          <span class="rx-muted">· ${e1Txt}</span>
        </div>
        <button type="button" class="rx-btn" data-hud-apply="1" data-row="${rec.rowIdx}" data-w="${rec.w}" data-r="${rec.r}">Použít</button>
      </div>
    `);
  }

  const html = chunks.join('');
  if (layer.dataset.sig !== html) {
    layer.dataset.sig = html;
    layer.innerHTML = html;
  }
}

document.addEventListener('click', (ev) => {
  const layer = ev.target.closest('#repapex-core-layer');
  if (!layer) return;
  const btn = ev.target.closest('button');
  if (!btn) return;

  try {
    navigator.vibrate?.(15);
  } catch {}

  if (btn.dataset.hudApply) {
    const rowIdx = Number(btn.dataset.row) || 0;
    const w = Number(btn.dataset.w) || 0;
    const r = Number(btn.dataset.r) || 0;
    const inputs = getVisibleWorkoutInputs();
    if (inputs[rowIdx * 2] && w > 0) setNativeInputValue(inputs[rowIdx * 2], w);
    if (inputs[rowIdx * 2 + 1] && r > 0) setNativeInputValue(inputs[rowIdx * 2 + 1], r);
    btn.textContent = 'Hotovo ✓';
    btn.classList.add('is-done');
    hudLockedUntil = Date.now() + 1100;
    return;
  }

  if (btn.dataset.restCancel) {
    restState = null;
    layer.dataset.sig = '';
    renderCoreDock();
    return;
  }

  if (btn.dataset.restDelta && restState) {
    const d = Number(btn.dataset.restDelta) || 0;
    restState.endTs = Math.max(Date.now() + 1000, restState.endTs + d * 1000);
    restState.totalSec = Math.max(15, restState.totalSec + d);
    restState.vibrated = false;
    layer.dataset.sig = '';
    renderCoreDock();
    return;
  }

  if (btn.dataset.pdfClose) {
    setPdfGuide(null);
    layer.dataset.sig = '';
    renderCoreDock();
    return;
  }

  if (btn.dataset.pdfNav) {
    const g = getPdfGuide();
    if (g && Array.isArray(g.entries) && g.entries.length) {
      const step = Number(btn.dataset.pdfNav) || 0;
      g.idx = (g.idx + step + g.entries.length) % g.entries.length;
      setPdfGuide(g);
      layer.dataset.sig = '';
      renderCoreDock();
    }
  }
});

document.addEventListener(
  'click',
  (ev) => {
    const checkEl = ev.target.closest('#root input[type="checkbox"], #root button[role="checkbox"], #root [aria-checked]');
    if (!checkEl) return;
    setTimeout(() => {
      if (!isChecked(checkEl)) return;
      const checks = getVisibleWorkoutCheckboxes();
      const idx = checks.indexOf(checkEl);
      const sec = idx <= 0 ? 180 : 120;
      restState = { endTs: Date.now() + sec * 1000, totalSec: sec, vibrated: false };
      renderCoreDock();
    }, 50);
  },
  true
);

function unifyExternalModules() {
  keepThemeCssLastInHead();

  for (const btn of document.querySelectorAll('button')) {
    if (btn.closest('#repapex-core-layer')) continue;
    const txt = (btn.textContent || '').trim();
    if (/^Moje tréninky$/i.test(txt)) {
      btn.classList.add('rx-unified-fab');
    }
  }

  const mtTitle = Array.from(document.querySelectorAll('h1, h2, h3, div, span')).find(
    (el) => el.offsetParent !== null && el.tagName !== 'BUTTON' && el.children.length === 0 && /^Moje tréninky$/i.test((el.textContent || '').trim())
  );
  if (mtTitle) {
    let overlay = mtTitle;
    while (overlay.parentElement && overlay.parentElement !== document.body && overlay.parentElement.id !== 'root') {
      overlay = overlay.parentElement;
    }
    if (overlay && overlay !== document.body) {
      overlay.classList.add('rx-unified-overlay');
      const tabs = Array.from(overlay.querySelectorAll('button')).filter((b) =>
        /^(Kalendář|Historie|Sestavy|Progrese)$/i.test((b.textContent || '').trim())
      );
      if (tabs.length >= 2 && tabs[0].parentElement) tabs[0].parentElement.classList.add('rx-unified-tabs');

      const days = Array.from(overlay.querySelectorAll('button')).filter((b) =>
        /^(?:[1-9]|[12][0-9]|3[01])$/.test((b.textContent || '').trim())
      );
      if (days.length >= 28 && days[0].parentElement) days[0].parentElement.classList.add('rx-unified-cal');

      overlay.querySelectorAll('button').forEach((b) => {
        if (/^(Spustit|Aktivovat|Uložit|Vytvořit|Plánování tohoto dne)$/i.test((b.textContent || '').trim())) {
          b.classList.add('rx-primary-btn');
        }
      });
    }
  }

  const backBtn = Array.from(document.querySelectorAll('button')).find(
    (b) => b.offsetParent !== null && /^Zpět$/i.test((b.textContent || '').trim()) && b.getBoundingClientRect().top < 95
  );
  const closeBtn = Array.from(document.querySelectorAll('button')).find(
    (b) => b.offsetParent !== null && /^Zavřít$/i.test((b.textContent || '').trim()) && b.getBoundingClientRect().top < 95
  );
  if (backBtn && closeBtn) {
    let row = backBtn.parentElement;
    while (row && row !== document.body && !row.contains(closeBtn)) row = row.parentElement;
    if (row && row !== document.body) {
      row.classList.add('rx-pdf-topbar');
      let pdfRoot = row;
      while (pdfRoot.parentElement && pdfRoot.parentElement !== document.body && pdfRoot.parentElement.id !== 'root') {
        pdfRoot = pdfRoot.parentElement;
      }
      if (pdfRoot && pdfRoot !== document.body) pdfRoot.classList.add('rx-unified-overlay');
    }
  }
}

function parsePdfExercises() {
  const headers = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, span, strong')).filter((el) => {
    const t = (el.textContent || '').trim();
    return /^\d+\.\s+[A-Za-zÁ-Žá-ž]/.test(t) && !/Zahřívací|Pracovní|SÉRIE/i.test(t) && el.children.length === 0;
  });

  const entries = [];
  for (const h of headers) {
    const name = h.textContent.trim().replace(/^\d+\.\s*/, '').trim();
    const card = h.closest('div, section, article') || h.parentElement;
    const lines = (card?.innerText || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => /^\d+\.\s*(Zahřívací|Pracovní)|SÉRIE|RPE|Sklon/i.test(l));
    entries.push({ name, summary: lines.slice(0, 3).join(' · ') });
  }
  return entries;
}

window.addEventListener(
  'click',
  (ev) => {
    const btn = ev.target.closest('button');
    if (!btn || btn.closest('#repapex-core-layer')) return;
    if (!/^Zahájit trénink$/i.test((btn.textContent || '').trim())) return;

    const txt = document.body.innerText || '';
    if (!/Back-off váha|Pokyny pro tento týden|Pokyny k tréninku|Nejprve načtěte plán/i.test(txt)) return;

    ev.preventDefault();
    ev.stopImmediatePropagation();

    const entries = parsePdfExercises();
    if (entries.length > 0) {
      setPdfGuide({ entries, idx: 0 });
    }

    const closeBtn = Array.from(document.querySelectorAll('button')).find(
      (b) => b.offsetParent !== null && /^Zavřít$/i.test((b.textContent || '').trim())
    );
    closeBtn?.click();

    setTimeout(() => {
      const startTab = Array.from(document.querySelectorAll('#root button, #root a')).find(
        (b) => b.offsetParent !== null && /^Spustit$/i.test((b.textContent || '').trim())
      );
      startTab?.click();

      setTimeout(() => {
        const emptyBtn = Array.from(document.querySelectorAll('#root button')).find(
          (b) => b.offsetParent !== null && /Prázdný trénink/i.test((b.textContent || '').trim())
        );
        emptyBtn?.click();
        renderCoreDock();
      }, 220);
    }, 180);
  },
  true
);

setInterval(() => {
  unifyExternalModules();
  renderCoreDock();
}, 300);
