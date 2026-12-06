// RepApex Non-Invasive One-Line Coach HUD & Card Rest Timer
const BACKOFF_RATIO = 0.87;
const WEIGHT_STEP = 2.5;
const activeTimers = new WeakMap();

function calcE1RM(weight, reps) {
  if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(reps) || reps <= 0) return 0;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

function roundToStep(val, step = WEIGHT_STEP) {
  return Math.round(val / step) * step;
}

function setNativeInputValue(input, value) {
  if (!input) return;
  const proto = Object.getPrototypeOf(input);
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  if (desc && desc.set) {
    desc.set.call(input, String(value));
  } else {
    input.value = String(value);
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function getCardNumberInputs(card) {
  return Array.from(
    card.querySelectorAll('input[type="number"], input[inputmode="decimal"], input[inputmode="numeric"]')
  ).filter((el) => !el.closest('.repapex-hud-strip') && !el.closest('.repapex-rest-footer'));
}

function getCardSetCheckboxes(card) {
  return Array.from(card.querySelectorAll('input[type="checkbox"], button[role="checkbox"], [aria-checked]')).filter(
    (el) => !el.closest('.repapex-hud-strip') && !el.closest('.repapex-rest-footer')
  );
}

function isControlChecked(el) {
  if (!el) return false;
  if (el.tagName === 'INPUT') return Boolean(el.checked);
  return el.getAttribute('aria-checked') === 'true' || el.classList.contains('checked') || el.classList.contains('done');
}

function inheritCardTypographyAndRadius(card, targetEl) {
  try {
    const cs = getComputedStyle(card);
    const outerRadius = parseFloat(cs.borderTopLeftRadius) || 14;
    const innerRadius = Math.max(4, Math.round(outerRadius - 4));
    targetEl.style.setProperty('--repapex-hud-radius', `${innerRadius}px`);
    if (cs.fontFamily) targetEl.style.fontFamily = cs.fontFamily;
    if (cs.color) targetEl.style.color = cs.color;
  } catch {}
}

function computeCardRecommendation(card) {
  const inputs = getCardNumberInputs(card);
  const checks = getCardSetCheckboxes(card);
  const rowsCount = Math.max(1, Math.floor(inputs.length / 2));

  // Zjisteni prvni neodsouhlasene serie (0 = Top Set, >= 1 = Back-off)
  let activeRowIdx = 0;
  if (checks.length > 0) {
    const firstUnchecked = checks.findIndex((c) => !isControlChecked(c));
    activeRowIdx = firstUnchecked >= 0 ? Math.min(firstUnchecked, rowsCount - 1) : rowsCount - 1;
  }

  const topW = parseFloat(String(inputs[0]?.value || '').replace(',', '.')) || 0;
  const topR = parseFloat(String(inputs[1]?.value || '').replace(',', '.')) || 0;

  if (activeRowIdx === 0) {
    // Top Set doporuceni (vychazi z aktualne predvyplnene hodnoty nebo posledniho vykonu)
    const targetW = topW > 0 ? topW : 0;
    const targetR = topR > 0 ? topR : 8;
    const e1rm = calcE1RM(targetW, targetR);
    return {
      isTopSet: true,
      rowIdx: 0,
      weight: targetW,
      reps: targetR,
      e1rm
    };
  }

  // Back-off serie (87 % z Top Setu zaokrouhleno na 2,5 kg)
  const boInputW = parseFloat(String(inputs[activeRowIdx * 2]?.value || '').replace(',', '.')) || 0;
  const boInputR = parseFloat(String(inputs[activeRowIdx * 2 + 1]?.value || '').replace(',', '.')) || 0;
  const targetW = topW > 0 ? roundToStep(topW * BACKOFF_RATIO, WEIGHT_STEP) : boInputW;
  const targetR = boInputR > 0 ? boInputR : topR > 0 ? topR + 3 : 12;
  const e1rm = calcE1RM(topW > 0 ? topW : targetW, topR > 0 ? topR : targetR);

  return {
    isTopSet: false,
    rowIdx: activeRowIdx,
    weight: targetW,
    reps: targetR,
    e1rm
  };
}

function findExerciseCards() {
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, [class*="title"], [class*="name"]')).filter(
    (el) => {
      if (el.closest('.repapex-hud-strip') || el.closest('.repapex-rest-footer')) return false;
      const txt = (el.textContent || '').trim();
      if (txt.length < 3 || txt.length > 80) return false;
      if (/^(Trénink|Dokončit|Spojit|Nejlepší|Best|Plán|Statistiky|Cviky|Domů)/i.test(txt)) return false;
      const card = el.closest('article, section, [class*="card"], div');
      if (!card) return false;
      const inputs = getCardNumberInputs(card);
      return inputs.length >= 2 && inputs.length <= 24;
    }
  );

  const seenCards = new Set();
  const pairs = [];
  for (const heading of headings) {
    let card = heading.parentElement;
    while (card && card !== document.body) {
      const inputs = getCardNumberInputs(card);
      if (inputs.length >= 2 && card.querySelectorAll('h1, h2, h3').length <= 2) {
        break;
      }
      card = card.parentElement;
    }
    if (card && card !== document.body && !seenCards.has(card)) {
      seenCards.add(card);
      pairs.push({ card, heading });
    }
  }
  return pairs;
}

function ensureRestFooter(card) {
  let footer = card.querySelector(':scope > .repapex-rest-footer');
  if (!footer) {
    footer = document.createElement('div');
    footer.className = 'repapex-rest-footer';
    footer.hidden = true;
    inheritCardTypographyAndRadius(card, footer);
    footer.innerHTML = `
      <div class="repapex-rest-progress"></div>
      <div class="repapex-rest-label">⏱️ <span class="repapex-rest-time">0:00</span></div>
      <div class="repapex-rest-controls">
        <button type="button" class="repapex-rest-btn" data-delta="-15">−15s</button>
        <button type="button" class="repapex-rest-btn" data-delta="30">+30s</button>
        <button type="button" class="repapex-rest-btn" data-cancel="1" aria-label="Zrušit pauzu">✕</button>
      </div>
    `;
    footer.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button');
      if (!btn) return;
      const state = activeTimers.get(card);
      if (btn.dataset.cancel) {
        activeTimers.delete(card);
        footer.hidden = true;
        footer.classList.remove('is-finished');
        return;
      }
      const delta = Number(btn.dataset.delta);
      if (state && Number.isFinite(delta)) {
        state.endTs = Math.max(Date.now() + 1000, state.endTs + delta * 1000);
        state.totalSec = Math.max(15, state.totalSec + delta);
        state.vibrated = false;
        footer.classList.remove('is-finished');
        updateRestFooterVisual(card, footer);
      }
    });
    card.appendChild(footer);
  }
  return footer;
}

function startCardRestTimer(card, seconds) {
  const footer = ensureRestFooter(card);
  activeTimers.set(card, {
    endTs: Date.now() + seconds * 1000,
    totalSec: seconds,
    vibrated: false
  });
  footer.hidden = false;
  footer.classList.remove('is-finished');
  updateRestFooterVisual(card, footer);
}

function updateRestFooterVisual(card, footer) {
  const state = activeTimers.get(card);
  if (!state) {
    footer.hidden = true;
    return;
  }
  const remMs = state.endTs - Date.now();
  const bar = footer.querySelector('.repapex-rest-progress');
  const timeEl = footer.querySelector('.repapex-rest-time');

  if (remMs > 0) {
    const remSec = Math.ceil(remMs / 1000);
    const min = Math.floor(remSec / 60);
    const sec = String(remSec % 60).padStart(2, '0');
    const pct = Math.max(0, Math.min(100, (remMs / (state.totalSec * 1000)) * 100));
    if (bar) bar.style.setProperty('--rest-progress', `${pct.toFixed(1)}%`);
    if (timeEl) timeEl.textContent = `${min}:${sec}`;
  } else {
    if (bar) bar.style.setProperty('--rest-progress', '100%');
    if (timeEl) timeEl.textContent = 'Pauza u konce';
    footer.classList.add('is-finished');
    if (!state.vibrated) {
      state.vibrated = true;
      try {
        navigator.vibrate?.([180, 90, 180]);
      } catch {}
    }
  }
}

function syncCardHud(card, heading) {
  let strip = card.querySelector(':scope .repapex-hud-strip');
  if (!strip) {
    strip = document.createElement('div');
    strip.className = 'repapex-hud-strip';
    inheritCardTypographyAndRadius(card, strip);
    heading.insertAdjacentElement('afterend', strip);
  }

  ensureRestFooter(card);

  const rec = computeCardRecommendation(card);
  const sig = `${rec.isTopSet}|${rec.rowIdx}|${rec.weight}|${rec.reps}|${rec.e1rm}`;
  if (strip.dataset.sig === sig || strip.dataset.locked === '1') return;
  strip.dataset.sig = sig;

  const badgeClass = rec.isTopSet ? 'is-top' : 'is-backoff';
  const badgeText = rec.isTopSet ? 'TOP SET' : 'BACK-OFF';
  const targetText = rec.weight > 0 ? `${rec.weight} kg × ${rec.reps}` : `— × ${rec.reps}`;
  const e1Text = rec.e1rm > 0 ? `e1RM ${rec.e1rm} kg` : '';

  strip.innerHTML = `
    <div class="repapex-hud-info">
      <span class="repapex-hud-badge ${badgeClass}">${badgeText}</span>
      <span class="repapex-hud-target">${targetText}</span>
      ${e1Text ? `<span class="repapex-hud-e1rm">· ${e1Text}</span>` : ''}
    </div>
    <button type="button" class="repapex-hud-apply">Použít</button>
  `;

  const applyBtn = strip.querySelector('.repapex-hud-apply');
  if (applyBtn) {
    applyBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const inputs = getCardNumberInputs(card);
      const wInput = inputs[rec.rowIdx * 2];
      const rInput = inputs[rec.rowIdx * 2 + 1];
      if (wInput && rec.weight > 0) setNativeInputValue(wInput, rec.weight);
      if (rInput && rec.reps > 0) setNativeInputValue(rInput, rec.reps);

      strip.dataset.locked = '1';
      applyBtn.textContent = 'Hotovo ✓';
      applyBtn.classList.add('is-done');
      setTimeout(() => {
        strip.dataset.locked = '';
        strip.dataset.sig = '';
        applyBtn.textContent = 'Použít';
        applyBtn.classList.remove('is-done');
        syncAllCards();
      }, 1100);
    });
  }
}

function syncAllCards() {
  const pairs = findExerciseCards();
  for (const { card, heading } of pairs) {
    syncCardHud(card, heading);
  }
}

// Automaticke spusteni casovace po odskrtnuti serie (180 s Top Set, 120 s Back-off)
document.addEventListener(
  'click',
  (ev) => {
    const checkEl = ev.target.closest('input[type="checkbox"], button[role="checkbox"], [aria-checked]');
    if (!checkEl || checkEl.closest('.repapex-hud-strip') || checkEl.closest('.repapex-rest-footer')) return;
    const card = checkEl.closest('article, section, [class*="card"], div');
    if (!card || !card.querySelector('.repapex-hud-strip')) return;

    setTimeout(() => {
      if (!isControlChecked(checkEl)) return;
      const checks = getCardSetCheckboxes(card);
      const idx = checks.indexOf(checkEl);
      const restSec = idx <= 0 ? 180 : 120;
      startCardRestTimer(card, restSec);
    }, 40);
  },
  true
);

const observer = new MutationObserver(() => {
  syncAllCards();
});

function initRepApexHud() {
  syncAllCards();
  const root = document.getElementById('root') || document.body;
  if (root) {
    observer.observe(root, { childList: true, subtree: true });
  }
  setInterval(() => {
    document.querySelectorAll('.repapex-rest-footer').forEach((footer) => {
      if (!footer.hidden && footer.parentElement) {
        updateRestFooterVisual(footer.parentElement, footer);
      }
    });
  }, 250);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initRepApexHud);
} else {
  initRepApexHud();
}
