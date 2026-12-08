// RepApex Non-Invasive Coach HUD, Series Role Badges, Cue Drawer, Rest Timer & Unified "Moje treninky"
const BACKOFF_RATIO = 0.87;
const WEIGHT_STEP = 2.5;
const activeTimers = new WeakMap();
const expandedCards = new WeakSet();
const selectedSwapMap = new Map();
let rafScheduled = false;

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
  ).filter((el) => !el.closest('.repapex-hud-wrap') && !el.closest('.repapex-rest-footer'));
}

function getCardSetCheckboxes(card) {
  return Array.from(card.querySelectorAll('input[type="checkbox"], button[role="checkbox"], [aria-checked]')).filter(
    (el) => !el.closest('.repapex-hud-wrap') && !el.closest('.repapex-rest-footer')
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

function resolveExerciseCoaching(exName) {
  const n = String(exName || '').toLowerCase();
  if (/incline.*(press|bench)|šikm.*(tlak|lavic)/.test(n)) {
    return {
      pattern: 'Horní hrudník · Tlakový vzorec (30°)',
      cue: 'Lopatky stažené do opěrky, lokty pod úhlem 45° a plná kontrola ve spodní pozici.',
      swaps: ['Prime (výchozí)', 'Hammer Incline', 'Multipress 30°', 'Jednoručky 30°']
    };
  }
  if (/(chest|bench|hrudník).*press|tlaky.*hrudník/.test(n)) {
    return {
      pattern: 'Střední hrudník · Horizontální tlak',
      cue: 'Drž předloktí kolmo k dráze pohybu, bez odrazu ve spodní fázi (0–1 RIR).',
      swaps: ['Prime (výchozí)', 'Hammer Chest', 'Multipress rovný', 'Jednoručky']
    };
  }
  if (/fly|pec.?deck|cross.?over|střih|rozpaž/.test(n)) {
    return {
      pattern: 'Hrudník · Horizontální addukce (streč)',
      cue: 'Mírně pokrčené lokty uzamkni, ve streči 1s pauza a silná kontrakce uprostřed.',
      swaps: ['Prime / Pec-Deck', 'Protisměrné kladky', 'Rozpažování JČ']
    };
  }
  if (/pulldown|stahování.*kladk|shyb/.test(n)) {
    return {
      pattern: 'Šířka zad · Vertikální tah',
      cue: 'Táhni lokty dolů k bokům, hrudník proti kladce a nekrč ramena k uším.',
      swaps: ['Prime / Kladka', 'Hammer Pulldown', 'Jednoruční kladka', 'Neutrální úchop']
    };
  }
  if (/row|přítahy|t-bar/.test(n)) {
    return {
      pattern: 'Hloubka zad · Horizontální tah',
      cue: 'Zpevni střed těla, táhni lokty podél trupu a na vrcholu přitáhni lopatky k sobě.',
      swaps: ['Prime Row', 'Hammer ISO Row', 'Spodní kladka', 'Přítahy JČ s oporou']
    };
  }
  if (/(shoulder|overhead|viking).*press|tlaky.*ramen/.test(n)) {
    return {
      pattern: 'Přední & střední delty · Vertikální tlak',
      cue: 'Zpevni břicho bez prohýbání v bedrech, lokty mírně před osou těla.',
      swaps: ['Prime Shoulder', 'Hammer Press', 'Multipress vsedě', 'Tlaky JČ vsedě']
    };
  }
  if (/lateral.*raise|upažování/.test(n)) {
    return {
      pattern: 'Střední delty · Abdukce ramene',
      cue: 'Veď pohyb lokty do stran do výšky ramen, bez švihu trupem a s pomalým spouštěním.',
      swaps: ['Stroj upažování', 'Spodní kladka', 'Jednoručky vsedě']
    };
  }
  if (/rear.*delt|reverse.*pec|face.?pull|zadní.*ramen/.test(n)) {
    return {
      pattern: 'Zadní delty & horní záda · Horizontální abdukce',
      cue: 'Táhni dlaně od sebe širokým obloukem, lokty drž vysoko bez zapojení trapézů.',
      swaps: ['Reverse Pec-Deck', 'Horní kladky', 'Předklon s JČ']
    };
  }
  if (/hack|pendulum|leg.?press|squat|dřep/.test(n)) {
    return {
      pattern: 'Kvadricepsy & hýždě · Tlakový vzorec nohou',
      cue: 'Kolenům dovol přirozený pohyb vpřed přes špičky, paty pevně opřené o desku.',
      swaps: ['Hlavní stroj', 'Pendulum / Hacken', 'Legpress 45°', 'Bulharské dřepy']
    };
  }
  if (/leg.*ext|předkop/.test(n)) {
    return {
      pattern: 'Kvadricepsy · Izolovaná extenze kolene',
      cue: 'Zatni kvadriceps na 1 sekundu v horní propnuté pozici a kontroluj návrat.',
      swaps: ['Stroj předkopávání', 'Jednou nohou', 'Spodní kladka']
    };
  }
  if (/leg.*curl|zakopávání|rdl|romanian|rumunsk/.test(n)) {
    return {
      pattern: 'Hamstringy · Flexe kolene / Kyčelní ohyb',
      cue: 'Pánev přitiskni k podložce, neprohýbej bedra a brzdi negativní fázi 2–3 s.',
      swaps: ['Zakopávání stroj', 'Jednou nohou', 'RDL s jednoručkami']
    };
  }
  if (/tricep|pushdown|dip|kliky|triceps|overhead.*ext/.test(n)) {
    return {
      pattern: 'Triceps · Extenze lokte',
      cue: 'Lokty drž ukotvené na jednom místě vedle těla, v dolní pozici plně propni.',
      swaps: ['Kladka / Stroj', 'Dip Machine', 'Lano nad hlavou', 'Francouzský tlak']
    };
  }
  if (/curl|biceps|preacher|scott|hammer/.test(n)) {
    return {
      pattern: 'Biceps & brachialis · Flexe lokte',
      cue: 'Bez zaklánění v zádech, plné protažení dole a pevná kontrakce nahoře.',
      swaps: ['Scottova lavice', 'Spodní kladka', 'Jednoručky na šikmé']
    };
  }
  return {
    pattern: 'Silový & hypertrofický stimul · Kontrolované tempo',
    cue: 'Plný rozsah pohybu bez švihu, 2–3 s kontrolovaná excentrická fáze (0–2 RIR).',
    swaps: ['Prime (výchozí)', 'Hammer / Pákový stroj', 'Kladka / Multipress', 'Jednoručky']
  };
}

function computeCardRecommendation(card) {
  const inputs = getCardNumberInputs(card);
  const checks = getCardSetCheckboxes(card);
  const rowsCount = Math.max(1, Math.floor(inputs.length / 2));
  const cardTxt = (card.textContent || '').toLowerCase();
  const hasIntensifier = /rest.?pause|minisérie|cluster|shazov|drop/i.test(cardTxt);

  let activeRowIdx = 0;
  if (checks.length > 0) {
    const firstUnchecked = checks.findIndex((c) => !isControlChecked(c));
    activeRowIdx = firstUnchecked >= 0 ? Math.min(firstUnchecked, rowsCount - 1) : rowsCount - 1;
  }

  const topW = parseFloat(String(inputs[0]?.value || '').replace(',', '.')) || 0;
  const topR = parseFloat(String(inputs[1]?.value || '').replace(',', '.')) || 0;

  if (activeRowIdx === 0) {
    const targetW = topW > 0 ? topW : 0;
    const targetR = topR > 0 ? topR : 8;
    const e1rm = calcE1RM(targetW, targetR);
    return {
      role: 'top',
      badgeText: 'TOP SET',
      hintText: 'PR check',
      rowIdx: 0,
      weight: targetW,
      reps: targetR,
      e1rm
    };
  }

  const isLastIntensifier = hasIntensifier && activeRowIdx === rowsCount - 1;
  const boInputW = parseFloat(String(inputs[activeRowIdx * 2]?.value || '').replace(',', '.')) || 0;
  const boInputR = parseFloat(String(inputs[activeRowIdx * 2 + 1]?.value || '').replace(',', '.')) || 0;
  const targetW = topW > 0 ? roundToStep(topW * BACKOFF_RATIO, WEIGHT_STEP) : boInputW;
  const targetR = boInputR > 0 ? boInputR : topR > 0 ? topR + 3 : 12;
  const e1rm = calcE1RM(topW > 0 ? topW : targetW, topR > 0 ? topR : targetR);

  return {
    role: isLastIntensifier ? 'intensifier' : 'backoff',
    badgeText: isLastIntensifier ? 'REST-PAUSE / DROP' : 'BACK-OFF 87%',
    hintText: isLastIntensifier ? '2× stimul' : 'tempo & pumpa',
    rowIdx: activeRowIdx,
    weight: targetW,
    reps: targetR,
    e1rm
  };
}

function findExerciseCards() {
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, [class*="title"], [class*="name"]')).filter(
    (el) => {
      if (
        el.closest('.repapex-hud-wrap') ||
        el.closest('.repapex-rest-footer') ||
        el.closest('.repapex-programs-root')
      ) {
        return false;
      }
      const txt = (el.textContent || '').trim();
      if (txt.length < 3 || txt.length > 80) return false;
      if (/^(Trénink|Dokončit|Spojit|Nejlepší|Best|Plán|Statistiky|Cviky|Domů|Moje tréninky)/i.test(txt)) return false;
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

function syncSessionSummaryBar(pairs) {
  const existing = document.getElementById('repapex-session-summary-bar');
  if (!pairs.length) {
    existing?.remove();
    return;
  }

  let totalSets = 0;
  for (const { card } of pairs) {
    totalSets += Math.max(1, Math.floor(getCardNumberInputs(card).length / 2));
  }
  const estMin = Math.max(20, Math.round(pairs.length * 4 + totalSets * 2.5));
  const sig = `${pairs.length}|${totalSets}|${estMin}`;

  const firstCard = pairs[0].card;
  const container = firstCard.parentElement;
  if (!container) return;

  let bar = existing;
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'repapex-session-summary-bar';
    bar.className = 'repapex-session-summary';
  }
  if (bar.nextElementSibling !== firstCard) {
    container.insertBefore(bar, firstCard);
  }
  if (bar.dataset.sig === sig) return;
  bar.dataset.sig = sig;

  bar.innerHTML = `
    <div class="repapex-session-pills">
      <span class="repapex-session-pill">~<strong>${estMin}</strong> min</span>
      <span class="repapex-session-pill"><strong>${pairs.length}</strong> cviků</span>
      <span class="repapex-session-pill"><strong>${totalSets}</strong> sérií</span>
    </div>
    <span>0–2 RIR</span>
  `;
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
      <div class="repapex-rest-label">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/></svg>
        <span class="repapex-rest-time">0:00</span>
      </div>
      <div class="repapex-rest-controls">
        <button type="button" class="repapex-rest-btn" data-delta="-15">−15s</button>
        <button type="button" class="repapex-rest-btn" data-delta="30">+30s</button>
        <button type="button" class="repapex-rest-btn" data-cancel="1" aria-label="Zrušit pauzu">✕</button>
      </div>
    `;
    footer.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button');
      if (!btn) return;
      try {
        navigator.vibrate?.(15);
      } catch {}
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
  let wrap = card.querySelector(':scope .repapex-hud-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'repapex-hud-wrap';
    inheritCardTypographyAndRadius(card, wrap);
    heading.insertAdjacentElement('afterend', wrap);
  }

  ensureRestFooter(card);

  const exName = (heading.textContent || '').trim();
  const rec = computeCardRecommendation(card);
  const isOpen = expandedCards.has(card);
  const activeSwap = selectedSwapMap.get(exName) || 0;
  const sig = `${exName}|${rec.role}|${rec.rowIdx}|${rec.weight}|${rec.reps}|${rec.e1rm}|${isOpen}|${activeSwap}`;

  if (wrap.dataset.sig === sig || wrap.dataset.locked === '1') return;
  wrap.dataset.sig = sig;

  const badgeClass =
    rec.role === 'top' ? 'is-top' : rec.role === 'intensifier' ? 'is-intensifier' : 'is-backoff';
  const targetText = rec.weight > 0 ? `${rec.weight} kg × ${rec.reps}` : `— × ${rec.reps}`;
  const e1Text = rec.e1rm > 0 ? `e1RM ${rec.e1rm} kg` : rec.hintText;
  const coach = resolveExerciseCoaching(exName);

  wrap.innerHTML = `
    <div class="repapex-hud-strip">
      <div class="repapex-hud-info">
        <span class="repapex-hud-badge ${badgeClass}">${rec.badgeText}</span>
        <span class="repapex-hud-target">${targetText}</span>
        <span class="repapex-hud-e1rm">· ${e1Text}</span>
      </div>
      <div class="repapex-hud-actions">
        <span class="repapex-hud-chevron">${isOpen ? '▲' : '▼'}</span>
        <button type="button" class="repapex-hud-apply">Použít</button>
      </div>
    </div>
    <div class="repapex-hud-drawer"${isOpen ? '' : ' hidden'}>
      <div class="repapex-hud-pattern">${coach.pattern}</div>
      <div class="repapex-hud-cue">${coach.cue}</div>
      <div class="repapex-hud-swap-row">
        ${coach.swaps
          .map(
            (label, idx) =>
              `<button type="button" class="repapex-hud-swap-chip${idx === activeSwap ? ' is-selected' : ''}" data-swap-idx="${idx}">${label}</button>`
          )
          .join('')}
      </div>
    </div>
  `;

  const strip = wrap.querySelector('.repapex-hud-strip');
  if (strip) {
    strip.addEventListener('click', (ev) => {
      if (ev.target.closest('.repapex-hud-apply')) return;
      if (expandedCards.has(card)) {
        expandedCards.delete(card);
      } else {
        expandedCards.add(card);
      }
      wrap.dataset.sig = '';
      syncCardHud(card, heading);
    });
  }

  wrap.querySelectorAll('.repapex-hud-swap-chip').forEach((chip) => {
    chip.addEventListener('click', (ev) => {
      ev.stopPropagation();
      try {
        navigator.vibrate?.(12);
      } catch {}
      const idx = Number(chip.getAttribute('data-swap-idx')) || 0;
      selectedSwapMap.set(exName, idx);
      wrap.dataset.sig = '';
      syncCardHud(card, heading);
    });
  });

  const applyBtn = wrap.querySelector('.repapex-hud-apply');
  if (applyBtn) {
    applyBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      try {
        navigator.vibrate?.(15);
      } catch {}
      const inputs = getCardNumberInputs(card);
      const wInput = inputs[rec.rowIdx * 2];
      const rInput = inputs[rec.rowIdx * 2 + 1];
      if (wInput && rec.weight > 0) setNativeInputValue(wInput, rec.weight);
      if (rInput && rec.reps > 0) setNativeInputValue(rInput, rec.reps);

      wrap.dataset.locked = '1';
      applyBtn.textContent = 'Hotovo ✓';
      applyBtn.classList.add('is-done');
      setTimeout(() => {
        wrap.dataset.locked = '';
        wrap.dataset.sig = '';
        applyBtn.textContent = 'Použít';
        applyBtn.classList.remove('is-done');
        syncAllCards();
      }, 1100);
    });
  }
}

function unifyProgramsUi() {
  for (const btn of document.querySelectorAll('button')) {
    if (/^Moje tréninky$/i.test((btn.textContent || '').trim())) {
      btn.classList.add('repapex-programs-fab');
    }
  }

  const titleEl = Array.from(document.querySelectorAll('h1, h2, h3, div, span')).find(
    (el) =>
      el.offsetParent !== null &&
      el.tagName !== 'BUTTON' &&
      el.children.length === 0 &&
      /^Moje tréninky$/i.test((el.textContent || '').trim())
  );
  if (!titleEl) return;

  let overlay = titleEl;
  while (overlay.parentElement && overlay.parentElement !== document.body && overlay.parentElement.id !== 'root') {
    overlay = overlay.parentElement;
  }
  if (!overlay || overlay === document.body) return;

  overlay.classList.add('repapex-programs-root');

  const tabBtns = Array.from(overlay.querySelectorAll('button')).filter((b) =>
    /^(Kalendář|Historie|Sestavy|Progrese)$/i.test((b.textContent || '').trim())
  );
  if (tabBtns.length >= 2 && tabBtns[0].parentElement) {
    tabBtns[0].parentElement.classList.add('repapex-prog-tabs');
  }

  const dayBtns = Array.from(overlay.querySelectorAll('button')).filter((b) =>
    /^(?:[1-9]|[12][0-9]|3[01])$/.test((b.textContent || '').trim())
  );
  if (dayBtns.length >= 28 && dayBtns[0].parentElement) {
    dayBtns[0].parentElement.classList.add('repapex-prog-calgrid');
  }

  overlay.querySelectorAll('button').forEach((b) => {
    const t = (b.textContent || '').trim();
    if (/^[x×✕]$/i.test(t)) {
      b.classList.add('repapex-btn-close');
    } else if (/^(Spustit|Aktivovat|Uložit|Vytvořit|Plánování tohoto dne)$/i.test(t)) {
      b.classList.add('repapex-btn-primary');
    }
  });
}

function syncAllCards() {
  const pairs = findExerciseCards();
  syncSessionSummaryBar(pairs);
  for (const { card, heading } of pairs) {
    syncCardHud(card, heading);
  }
  unifyProgramsUi();
}

function scheduleSync() {
  if (rafScheduled) return;
  rafScheduled = true;
  requestAnimationFrame(() => {
    rafScheduled = false;
    syncAllCards();
  });
}

document.addEventListener(
  'click',
  (ev) => {
    const checkEl = ev.target.closest('input[type="checkbox"], button[role="checkbox"], [aria-checked]');
    if (!checkEl || checkEl.closest('.repapex-hud-wrap') || checkEl.closest('.repapex-rest-footer')) return;
    const card = checkEl.closest('article, section, [class*="card"], div');
    if (!card || !card.querySelector('.repapex-hud-wrap')) return;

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
  scheduleSync();
});

function initRepApexHud() {
  syncAllCards();
  observer.observe(document.body, { childList: true, subtree: true });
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
