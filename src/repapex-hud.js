// RepApex Non-Invasive Coach HUD, Rest Timer, Unified "Moje treninky" & Smart Split Builder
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
        el.closest('.repapex-programs-root') ||
        el.closest('.repapex-split-modal')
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

/* ==========================================================================
   Smart Split Quiz & Exercise Pattern Builder (inspirovano TitanGoat Lift)
   ========================================================================== */
const QUIZ_QUESTIONS = [
  {
    key: 'freq',
    title: 'Kolikrát týdně zvládneš reálně trénovat?',
    sub: 'Buď realista – stabilní frekvence porazí přepálený start.',
    options: [
      { val: 2, label: '2× týdně' },
      { val: 3, label: '3× týdně' },
      { val: 4, label: '4× týdně' },
      { val: 5, label: '5× týdně' }
    ]
  },
  {
    key: 'upperPrio',
    title: 'Co je tvoje hlavní priorita na horní části těla?',
    sub: 'Partie, které dáme nejvyšší stimul a prioritní pořadí v tréninku.',
    options: [
      { val: 'chest', label: 'Hrudník' },
      { val: 'backWidth', label: 'Záda – šířka' },
      { val: 'backThick', label: 'Záda – tloušťka' },
      { val: 'shoulders', label: 'Ramena' },
      { val: 'arms', label: 'Ruce (biceps + triceps)' },
      { val: 'balancedUpper', label: 'Vyvážená horní část těla' }
    ]
  },
  {
    key: 'lowerPrio',
    title: 'Kterou partii chceš na spodku zlepšit nejvíc?',
    sub: 'Vyber hlavní důraz pro dolní polovinu těla.',
    options: [
      { val: 'quads', label: 'Přední stehna' },
      { val: 'hams', label: 'Zadní stehna' },
      { val: 'glutes', label: 'Zadek' },
      { val: 'calves', label: 'Lýtka' },
      { val: 'balancedLegs', label: 'Vyvážené celé nohy' }
    ]
  },
  {
    key: 'legFocus',
    title: 'Jak moc chceš zlepšit nohy?',
    sub: 'Podle toho nastavíme rozložení dnů a objem.',
    options: [
      { val: 'maintain', label: 'Nohy nejsou moje priorita – stačí mi je udržet' },
      { val: 'moderate', label: 'Chci je zlepšit, ale nechci samostatný leg day' },
      { val: 'high', label: 'Chci je výrazně zlepšit – klidně i samostatný leg day' }
    ]
  },
  {
    key: 'level',
    title: 'Jak bys popsal svou pokročilost?',
    sub: 'Podle toho nastavíme objem a intenzifikační techniky (Rest-Pause).',
    options: [
      { val: 'beginner', label: 'Začínám / učím se techniku cviků' },
      { val: 'intermediate', label: 'Techniku zvládám, buduji sílu a objem' },
      { val: 'advanced', label: 'Pokročilý (umím 0–2 RIR, Top Set + Back-off)' }
    ]
  },
  {
    key: 'style',
    title: 'Co ti víc vyhovuje?',
    sub: 'Tréninkový styl ovlivní frekvenci procvičení každé partie.',
    options: [
      { val: '2x', label: 'Větší objem sérií na sval za trénink, sval cvičíš 2× týdně' },
      { val: '3x', label: 'Menší objem sérií na sval za trénink, ale sval cvičíš častěji (3× týdně)' }
    ]
  }
];

const PATTERN_SLOTS = {
  inclinePress: {
    pattern: 'Horní hrudník · Tlakový vzorec (30°)',
    muscle: 'Prsa',
    sets: 2,
    reps: '6–8 + 10–12 BO',
    exercises: ['Tlaky na šikmé lavici (Prime)', 'Hammer Strength Incline Press', 'Tlaky na multipressu (30°)', 'Tlaky s jednoručkami (30°)']
  },
  flatPress: {
    pattern: 'Střední hrudník · Horizontální tlak',
    muscle: 'Prsa',
    sets: 2,
    reps: '6–8 + 10–12 BO',
    exercises: ['Tlaky na hrudník (Prime)', 'Hammer Strength Chest Press', 'Bench press na multipressu', 'Tlaky s JČ na rovné lavici']
  },
  chestFly: {
    pattern: 'Hrudník · Izolovaná addukce (streč)',
    muscle: 'Prsa',
    sets: 2,
    reps: '10–14 + Rest-Pause',
    exercises: ['Pec-Deck (stroj)', 'Protisměrné kladky vsedě', 'Rozpažování s JČ na šikmé lavici']
  },
  latPulldown: {
    pattern: 'Šířka zad · Vertikální tah',
    muscle: 'Záda',
    sets: 2,
    reps: '7–9 + 10–13 BO',
    exercises: ['Stahování horní kladky (Prime)', 'Hammer ISO-Lateral Pulldown', 'Stahování kladky neutrální úchop', 'Jednoruční kladka vkleče']
  },
  supportedRow: {
    pattern: 'Hloubka zad · Horizontální tah s oporou',
    muscle: 'Záda',
    sets: 2,
    reps: '7–9 + 10–12 BO',
    exercises: ['Přítahy s oporou hrudníku (Prime)', 'Hammer ISO-Lateral Row', 'Střední kladka vsedě s oporou', 'Přítahy JČ s oporou o lavici']
  },
  shoulderPress: {
    pattern: 'Přední & střední delty · Vertikální tlak',
    muscle: 'Ramena',
    sets: 2,
    reps: '6–9 + 10–12 BO',
    exercises: ['Tlaky na ramena (Prime)', 'Hammer Strength Shoulder Press', 'Tlaky na multipressu vsedě', 'Tlaky na ramena s JČ']
  },
  lateralRaise: {
    pattern: 'Střední delty · Abdukce ramene',
    muscle: 'Ramena',
    sets: 3,
    reps: '12–15 + Rest-Pause',
    exercises: ['Upažování na stroji vsedě', 'Upažování spodní kladkou 1 rukou', 'Upažování s jednoručkami vsedě']
  },
  rearDelt: {
    pattern: 'Zadní delty · Horizontální abdukce',
    muscle: 'Ramena',
    sets: 2,
    reps: '12–15',
    exercises: ['Reverse Pec-Deck', 'Protisměrné horní kladky', 'Upažování v předklonu s oporou čela']
  },
  bicepsCurl: {
    pattern: 'Biceps & brachialis · Flexe lokte',
    muscle: 'Biceps',
    sets: 2,
    reps: '8–12 + Rest-Pause',
    exercises: ['Biceps na Scottově lavici (stroj)', 'Bicepsový zdvih spodní kladka (EZ)', 'Zdvihy s jednoručkami na šikmé lavici', 'Kladivové zdvihy s JČ']
  },
  tricepsExt: {
    pattern: 'Triceps · Extenze lokte',
    muscle: 'Triceps',
    sets: 2,
    reps: '8–12 + Rest-Pause',
    exercises: ['Tricepsový stroj / Dip Machine', 'Stahování horní kladky (lano / V)', 'Extenze nad hlavou na kladce', 'Francouzský tlak s JČ']
  },
  quadsPress: {
    pattern: 'Přední stehna · Tlakový vzorec (šetrný ke kolenům)',
    muscle: 'Nohy',
    sets: 2,
    reps: '8–10 + 12–15 BO',
    exercises: ['Šikmý Legpress (45°)', 'Pendulum Squat / Hacken dřep', 'Bulharské dřepy s JČ (s oporou)', 'Předkopávání na stroji']
  },
  hamsCurl: {
    pattern: 'Zadní stehna · Flexe kolene / Kyčelní ohyb',
    muscle: 'Nohy',
    sets: 2,
    reps: '8–12',
    exercises: ['Zakopávání vsedě na stroji', 'Zakopávání vleže na stroji', 'Rumunský mrtvý tah s jednoručkami']
  }
};

function generateSmartSplitPlan(ans) {
  const freq = Number(ans.freq) || 4;
  const legFocus = ans.legFocus || 'maintain';
  const style = ans.style || '2x';
  const upperPrio = ans.upperPrio || 'balancedUpper';
  const isAdv = ans.level === 'advanced';

  let splitName = 'Upper / Lower + 2× Fullbody';
  let schedule = 'Po: Upper A · Út: Lower A · Čt: Fullbody A · So: Fullbody B';
  let frequencyLabel = style === '3x' ? '3× frekvence vršku' : '2× frekvence partií';
  let days = [];

  if (freq === 2) {
    splitName = '2× Fullbody LVHI (Top Set + Back-off)';
    schedule = 'Po: Fullbody A · Čt: Fullbody B';
    days = [
      { name: 'Fullbody A (Důraz tlaky)', slots: ['inclinePress', 'latPulldown', 'lateralRaise', 'quadsPress', 'bicepsCurl', 'tricepsExt'] },
      { name: 'Fullbody B (Důraz záda & ramena)', slots: ['supportedRow', 'flatPress', 'shoulderPress', 'hamsCurl', 'rearDelt', 'bicepsCurl'] }
    ];
  } else if (freq === 3) {
    splitName = legFocus === 'maintain' ? 'Push / Pull / Upper-Mix (3× týdně)' : '3-denní Heavy Duty / Doggcrapp A-B-C';
    schedule = 'Po: Trénink A · St: Trénink B · Pá: Trénink C';
    days = [
      { name: 'Trénink A (Prsa · Ramena · Triceps)', slots: ['inclinePress', 'chestFly', 'shoulderPress', 'lateralRaise', 'tricepsExt'] },
      { name: 'Trénink B (Záda · Zadní delty · Biceps)', slots: ['latPulldown', 'supportedRow', 'rearDelt', 'bicepsCurl'] },
      { name: 'Trénink C (Nohy + Doplněk vršku)', slots: ['quadsPress', 'hamsCurl', 'flatPress', 'lateralRaise'] }
    ];
  } else if (freq === 4 && legFocus === 'maintain') {
    splitName = '4× Upper Push / Pull LVHI (Priorita vršek těla)';
    schedule = 'Po: Push A · Út: Pull A · Čt: Push B · So: Pull B';
    days = [
      { name: 'Push A (Hrudník & Střední delty)', slots: ['inclinePress', 'flatPress', 'lateralRaise', 'tricepsExt', 'quadsPress'] },
      { name: 'Pull A (Šířka & Hloubka zad)', slots: ['latPulldown', 'supportedRow', 'rearDelt', 'bicepsCurl'] },
      { name: 'Push B (Ramena & Horní hrudník)', slots: ['shoulderPress', 'inclinePress', 'chestFly', 'lateralRaise', 'tricepsExt'] },
      { name: 'Pull B (Záda & Zadní řetězec)', slots: ['supportedRow', 'latPulldown', 'hamsCurl', 'rearDelt', 'bicepsCurl'] }
    ];
  } else if (freq === 4) {
    splitName = 'Upper / Lower + 2× Fullbody';
    schedule = 'Po: Upper A · Út: Lower A · Čt: Fullbody A · So: Fullbody B';
    days = [
      { name: 'Upper A (Vrch těla)', slots: ['inclinePress', 'latPulldown', 'supportedRow', 'lateralRaise', 'bicepsCurl', 'tricepsExt'] },
      { name: 'Lower A (Nohy)', slots: ['quadsPress', 'hamsCurl', 'lateralRaise', 'rearDelt'] },
      { name: 'Fullbody A (Víc vrchu)', slots: ['flatPress', 'latPulldown', 'shoulderPress', 'hamsCurl', 'bicepsCurl'] },
      { name: 'Fullbody B (Víc spodku & paží)', slots: ['quadsPress', 'supportedRow', 'chestFly', 'tricepsExt', 'rearDelt'] }
    ];
  } else {
    splitName = '5× Push / Pull / Legs / Upper / Lower';
    schedule = 'Po: Push · Út: Pull · St: Legs · Pá: Upper · So: Lower';
    days = [
      { name: 'Push (Prsa · Ramena · Triceps)', slots: ['inclinePress', 'flatPress', 'lateralRaise', 'tricepsExt'] },
      { name: 'Pull (Záda · Zadní delty · Biceps)', slots: ['latPulldown', 'supportedRow', 'rearDelt', 'bicepsCurl'] },
      { name: 'Legs (Nohy)', slots: ['quadsPress', 'hamsCurl'] },
      { name: 'Upper (Komplexní vršek)', slots: ['shoulderPress', 'supportedRow', 'chestFly', 'lateralRaise', 'bicepsCurl', 'tricepsExt'] },
      { name: 'Lower & Doplněk', slots: ['quadsPress', 'hamsCurl', 'rearDelt'] }
    ];
  }

  // Prioritizace podle odpovedi na horni cast tela
  const prioSlotMap = {
    chest: 'chestFly',
    backWidth: 'latPulldown',
    backThick: 'supportedRow',
    shoulders: 'lateralRaise',
    arms: 'bicepsCurl'
  };
  const extraSlot = prioSlotMap[upperPrio];
  if (extraSlot && days[0] && !days[0].slots.includes(extraSlot)) {
    days[0].slots.unshift(extraSlot);
  }

  // Vypocet tydenniho objemu efektivnich serii na partie (vc. 2x stimulu pro pokrocile)
  const volumeMap = { Prsa: 0, Záda: 0, Ramena: 0, Biceps: 0, Triceps: 0, Nohy: 0 };
  const intensityBonus = isAdv ? 1 : 0;
  for (const d of days) {
    for (const sk of d.slots) {
      const def = PATTERN_SLOTS[sk];
      if (def && Object.prototype.hasOwnProperty.call(volumeMap, def.muscle)) {
        volumeMap[def.muscle] += def.sets + intensityBonus;
      }
    }
  }

  return {
    splitName,
    schedule,
    frequencyLabel,
    freq,
    days,
    volumeMap
  };
}

function saveGeneratedPlanToRepApex(plan, chosenExercises) {
  const routinesToCreate = plan.days.map((day, dIdx) => ({
    id: `smart-routine-${Date.now()}-${dIdx}`,
    name: day.name,
    entries: day.slots.map((slotKey, sIdx) => {
      const def = PATTERN_SLOTS[slotKey];
      const exName = chosenExercises[`${dIdx}-${sIdx}`] || def.exercises[0];
      return {
        id: `smart-ex-${dIdx}-${sIdx}-${Math.random().toString(36).slice(2, 6)}`,
        name: exName,
        note: `${def.pattern} · ${def.reps}`,
        sets: Array.from({ length: def.sets }, () => ({ w: '', r: '', done: false }))
      };
    })
  }));

  // 1. Pokus o zapis primo do Zustand storu (S.routines)
  let savedToStore = false;
  try {
    const mod = window.__repapexStoreRef;
    if (mod && typeof mod.getState === 'function') {
      mod.getState().update((draft) => {
        if (!Array.isArray(draft.routines)) draft.routines = [];
        draft.routines.push(...routinesToCreate);
      });
      savedToStore = true;
    }
  } catch {}

  // 2. Zalozni / primy zapis do localStorage (gym_state_v1)
  if (!savedToStore) {
    try {
      const raw = localStorage.getItem('gym_state_v1');
      if (raw) {
        const st = JSON.parse(raw);
        if (!Array.isArray(st.routines)) st.routines = [];
        st.routines.push(...routinesToCreate);
        st._ts = Date.now();
        localStorage.setItem('gym_state_v1', JSON.stringify(st));
      }
    } catch {}
  }

  localStorage.setItem('repapex_last_smart_split', JSON.stringify({ plan, chosenExercises, at: Date.now() }));
}

function openSmartSplitBuilder() {
  if (document.getElementById('repapex-split-modal')) return;

  let step = 0; // 0..5 otazky, 6 = vysledny split a vyber cviku
  const answers = {
    freq: 4,
    upperPrio: 'chest',
    lowerPrio: 'quads',
    legFocus: 'maintain',
    level: 'advanced',
    style: '2x'
  };
  const chosenExercises = {};

  const modal = document.createElement('div');
  modal.id = 'repapex-split-modal';
  modal.className = 'repapex-split-modal';
  document.body.appendChild(modal);

  function renderModal() {
    const isResult = step >= QUIZ_QUESTIONS.length;
    const progressPct = isResult ? 100 : Math.round(((step + 1) / QUIZ_QUESTIONS.length) * 100);

    if (!isResult) {
      const q = QUIZ_QUESTIONS[step];
      const currentVal = answers[q.key];

      modal.innerHTML = `
        <div class="repapex-split-top">
          <button type="button" class="repapex-split-iconbtn" id="repapex-sq-back" aria-label="Zpět">‹</button>
          <div class="repapex-split-progtrack"><div class="repapex-split-progfill" style="width:${progressPct}%"></div></div>
          <button type="button" class="repapex-split-iconbtn" id="repapex-sq-close" aria-label="Zavřít">✕</button>
        </div>
        <div class="repapex-split-body">
          <div class="repapex-split-qtitle">${q.title}</div>
          <div class="repapex-split-qsub">${q.sub}</div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
            ${q.options
              .map(
                (opt) => `
                <button type="button" class="repapex-split-opt${currentVal === opt.val ? ' is-picked' : ''}" data-val="${String(opt.val)}">
                  <span class="repapex-split-radio"></span>
                  <span>${opt.label}</span>
                </button>`
              )
              .join('')}
          </div>
        </div>
        <div class="repapex-split-footer">
          <button type="button" class="repapex-split-cta" id="repapex-sq-next">Pokračovat</button>
        </div>
      `;

      modal.querySelector('#repapex-sq-close')?.addEventListener('click', () => modal.remove());
      modal.querySelector('#repapex-sq-back')?.addEventListener('click', () => {
        if (step > 0) {
          step--;
          renderModal();
        } else {
          modal.remove();
        }
      });

      modal.querySelectorAll('.repapex-split-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          try {
            navigator.vibrate?.(12);
          } catch {}
          const rawVal = btn.getAttribute('data-val');
          answers[q.key] = q.key === 'freq' ? Number(rawVal) : rawVal;
          renderModal();
        });
      });

      modal.querySelector('#repapex-sq-next')?.addEventListener('click', () => {
        try {
          navigator.vibrate?.(15);
        } catch {}
        step++;
        renderModal();
      });
      return;
    }

    // Vysledny split + interaktivni vyber cviku podle pohybovych vzorcu a frekvence
    const plan = generateSmartSplitPlan(answers);

    modal.innerHTML = `
      <div class="repapex-split-top">
        <button type="button" class="repapex-split-iconbtn" id="repapex-sq-back" aria-label="Zpět na kvíz">‹</button>
        <div style="font-size:13px;font-weight:700;color:#ffffff;">Tvůj doporučený split</div>
        <button type="button" class="repapex-split-iconbtn" id="repapex-sq-close" aria-label="Zavřít">✕</button>
      </div>
      <div class="repapex-split-body">
        <div class="repapex-split-card">
          <div style="font-size:19px;font-weight:800;color:#ffffff;">${plan.splitName}</div>
          <div class="repapex-split-badges">
            <span class="repapex-split-tag">${plan.frequencyLabel}</span>
            <span class="repapex-split-tag is-neutral">${plan.freq} tréninky / týden</span>
            <span class="repapex-split-tag is-neutral">Top Set + Back-off 87%</span>
          </div>
          <div style="font-size:12.5px;color:#d4d4d8;line-height:1.4;">${plan.schedule}</div>
        </div>

        <div class="repapex-split-card">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#a1a1aa;">Týdenní stimul podle svalů (efektivní série)</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            ${Object.entries(plan.volumeMap)
              .map(
                ([m, s]) => `
                <div style="padding:8px;border-radius:10px;background:#111113;border:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;font-size:12px;">
                  <span style="color:#a1a1aa;">${m}</span>
                  <strong style="color:#ffffff;">${s}</strong>
                </div>`
              )
              .join('')}
          </div>
        </div>

        ${plan.days
          .map(
            (day, dIdx) => `
            <div class="repapex-split-card">
              <div style="font-size:15px;font-weight:700;color:#ffffff;">${dIdx + 1}. ${day.name}</div>
              ${day.slots
                .map((slotKey, sIdx) => {
                  const def = PATTERN_SLOTS[slotKey];
                  const selKey = `${dIdx}-${sIdx}`;
                  const activeEx = chosenExercises[selKey] || def.exercises[0];
                  return `
                    <div class="repapex-split-slot">
                      <div class="repapex-split-slot-hdr">
                        <span>${def.pattern}</span>
                        <span style="color:#fca5a5;">${def.sets} série · ${def.reps}</span>
                      </div>
                      <div class="repapex-split-exchips">
                        ${def.exercises
                          .map(
                            (exLabel) => `
                            <button type="button" class="repapex-split-exchip${activeEx === exLabel ? ' is-active' : ''}" data-sel="${selKey}" data-ex="${exLabel.replace(/"/g, '&quot;')}">${exLabel}</button>`
                          )
                          .join('')}
                      </div>
                    </div>`;
                })
                .join('')}
            </div>`
          )
          .join('')}
      </div>
      <div class="repapex-split-footer">
        <button type="button" class="repapex-split-cta" id="repapex-sq-save">Uložit plán do RepApexu (${plan.days.length} dny)</button>
      </div>
    `;

    modal.querySelector('#repapex-sq-close')?.addEventListener('click', () => modal.remove());
    modal.querySelector('#repapex-sq-back')?.addEventListener('click', () => {
      step = QUIZ_QUESTIONS.length - 1;
      renderModal();
    });

    modal.querySelectorAll('.repapex-split-exchip').forEach((chip) => {
      chip.addEventListener('click', () => {
        try {
          navigator.vibrate?.(10);
        } catch {}
        const selKey = chip.getAttribute('data-sel');
        const exLabel = chip.getAttribute('data-ex');
        if (selKey && exLabel) {
          chosenExercises[selKey] = exLabel;
          renderModal();
        }
      });
    });

    modal.querySelector('#repapex-sq-save')?.addEventListener('click', (ev) => {
      const btn = ev.currentTarget;
      saveGeneratedPlanToRepApex(plan, chosenExercises);
      try {
        navigator.vibrate?.([40, 40, 80]);
      } catch {}
      btn.textContent = 'Plán uložen do Sestav ✓';
      btn.style.background = '#10b981';
      setTimeout(() => {
        modal.remove();
        location.reload();
      }, 950);
    });
  }

  renderModal();
}

function ensureSmartSplitTriggers() {
  // 1. Plovouci tlacitko vlevo dole (symetricky vuci "Moje treninky" vpravo dole)
  if (!document.getElementById('repapex-quiz-fab')) {
    const fab = document.createElement('button');
    fab.id = 'repapex-quiz-fab';
    fab.type = 'button';
    fab.className = 'repapex-quiz-fab';
    fab.textContent = '✨ Najdi split';
    fab.addEventListener('click', openSmartSplitBuilder);
    document.body.appendChild(fab);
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
  ensureSmartSplitTriggers();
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

async function initRepApexHud() {
  try {
    const storeMod = await import('../assets/useStore-DndfNqgN.js');
    if (storeMod?.r) window.__repapexStoreRef = storeMod.r;
  } catch {}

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
// ============================================================================
// 1-Click spusteni tréninku z "Tréninkové plány z PDF" bez chyby "Nejprve načtěte plán"
// ============================================================================
function parsePdfWorkoutFromScreen(container) {
  const titleCandidates = Array.from(container.querySelectorAll('h1, h2, h3, div, span')).filter((el) => {
    const t = (el.textContent || '').trim();
    return t.length >= 4 && t.length <= 90 && /Týden|Upper|Lower|Push|Pull|Fullbody|Trénink/i.test(t) && el.children.length === 0;
  });
  const workoutTitle = titleCandidates[0] ? titleCandidates[0].textContent.trim() : 'PDF Trénink';

  // Najdeme karty cviku (obsahuji nadpis s poradovym cislem napr. "1. Incline dumbbell press")
  const exHeaders = Array.from(container.querySelectorAll('h1, h2, h3, h4, div, span, strong')).filter((el) => {
    const t = (el.textContent || '').trim();
    return /^\d+\.\s+[A-Za-zÁ-Žá-ž]/.test(t) && !/Zahřívací|Pracovní|SÉRIE/i.test(t) && el.children.length === 0;
  });

  const entries = [];
  for (const h of exHeaders) {
    const rawName = h.textContent.trim().replace(/^\d+\.\s*/, '').trim();
    const card = h.closest('div, section, article') || h.parentElement;
    const cardText = card ? card.innerText || card.textContent || '' : '';
    const lines = cardText.split('\n').map((l) => l.trim()).filter(Boolean);

    const sets = [];
    for (const line of lines) {
      const m = line.match(/^\d+\.\s*(Zahřívací|Pracovní)\s+(\d+)(?:\s*[-–]\s*(\d+))?/i);
      if (m) {
        const isWarmup = /zahřívací/i.test(m[1]);
        const targetReps = Number(m[3] || m[2]) || 8;
        sets.push({
          w: '',
          r: targetReps,
          done: false,
          ...(isWarmup ? { warmup: true, phase: 'warmup' } : {})
        });
      }
    }

    if (!sets.length) {
      sets.push({ w: '', r: 8, done: false }, { w: '', r: 10, done: false });
    }

    const noteLines = lines.filter((l) => /SÉRIE|RPE|Sklon|kontrolovan|pauza/i.test(l));
    entries.push({
      id: `pdf-ex-${Date.now()}-${entries.length}-${Math.random().toString(36).slice(2, 6)}`,
      name: rawName,
      note: noteLines.join(' · '),
      sets
    });
  }

  return { workoutTitle, entries };
}

function launchParsedPdfWorkout(workoutTitle, entries, saveAsRoutineOnly = false) {
  if (!entries.length) return false;
  const now = Date.now();
  const todayStr = new Date().toISOString().slice(0, 10);

  const newRoutine = {
    id: `pdf-routine-${now}`,
    name: workoutTitle,
    entries: JSON.parse(JSON.stringify(entries))
  };

  const activeSession = {
    id: `pdf-active-${now}`,
    d: todayStr,
    start: now,
    cur: 0,
    routineId: newRoutine.id,
    routineIds: [newRoutine.id],
    name: workoutTitle,
    entries: JSON.parse(JSON.stringify(entries))
  };

  let applied = false;
  try {
    const store = window.__repapexStoreRef;
    if (store && typeof store.getState === 'function') {
      store.getState().update((draft) => {
        if (!Array.isArray(draft.routines)) draft.routines = [];
        if (!draft.routines.some((r) => r && r.name === workoutTitle)) {
          draft.routines.push(newRoutine);
        }
        if (!saveAsRoutineOnly) {
          draft.active = activeSession;
        }
      });
      applied = true;
    }
  } catch {}

  if (!applied) {
    try {
      const raw = localStorage.getItem('gym_state_v1');
      if (raw) {
        const st = JSON.parse(raw);
        if (!Array.isArray(st.routines)) st.routines = [];
        if (!st.routines.some((r) => r && r.name === workoutTitle)) {
          st.routines.push(newRoutine);
        }
        if (!saveAsRoutineOnly) {
          st.active = activeSession;
        }
        st._ts = now;
        localStorage.setItem('gym_state_v1', JSON.stringify(st));
        applied = true;
      }
    } catch {}
  }

  if (applied && !saveAsRoutineOnly) {
    location.hash = '#/workout';
    setTimeout(() => {
      if (!/workout/i.test(location.hash || '')) location.reload();
    }, 150);
  }
  return applied;
}

// Zachyceni tlacitek "Zahajit trenink" / "Ulozit do sestav" v PDF okne a safe-area oprava
document.addEventListener(
  'click',
  (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    const label = (btn.textContent || '').trim();
    if (!/^(Zahájit trénink|Uložit do sestav)$/i.test(label)) return;

    const overlay = btn.closest('div[style*="position: fixed"], div[style*="inset: 0"]') || document.body;
    const isPdfView = /Back-off váha|Pokyny pro tento týden|Nejprve načtěte plán/i.test(overlay.innerText || '');
    if (!isPdfView) return;

    ev.preventDefault();
    ev.stopImmediatePropagation();

    const { workoutTitle, entries } = parsePdfWorkoutFromScreen(overlay);
    const onlySave = /^Uložit do sestav$/i.test(label);
    const ok = launchParsedPdfWorkout(workoutTitle, entries, onlySave);
    if (ok) {
      try {
        navigator.vibrate?.([30, 40, 60]);
      } catch {}
      if (onlySave) {
        btn.textContent = 'Uloženo v Sestavách ✓';
        btn.style.background = '#10b981';
        btn.style.borderColor = '#10b981';
        btn.style.color = '#ffffff';
      } else {
        // Zavreme prekryvne okno, pokud zustalo otevrene
        const closeBtn = Array.from(overlay.querySelectorAll('button')).find((b) => /^Zavřít$/i.test((b.textContent || '').trim()));
        closeBtn?.click();
      }
    }
  },
  true
);

setInterval(() => {
  const pdfEl = Array.from(document.querySelectorAll('div, section')).find(
    (el) =>
      el.offsetParent !== null &&
      getComputedStyle(el).position === 'fixed' &&
      /Back-off váha|Pokyny pro tento týden/i.test(el.innerText || '')
  );
  if (pdfEl) pdfEl.classList.add('repapex-pdf-overlay');
}, 400);
// ============================================================================
// Seznam vsech PDF programu na obrazovce "Spustit trenink" + aktivni rotace
// ============================================================================
const STORAGE_ACTIVE_PDF_PROG = 'repapex_active_pdf_program_id';
const STORAGE_LAST_PDF_DAY_IDX = 'repapex_last_pdf_day_idx';
const STORAGE_CUSTOM_PDF_PROGS = 'repapex_saved_pdf_programs_v1';

const BUILTIN_PDF_PROGRAMS = [
  {
    id: 'blood-and-guts',
    title: 'Blood & Guts (Dorian Yates HIT)',
    subtitle: '4 dny (A · B · C · D) · 1× Top Set do selhání + Back-off',
    days: [
      {
        code: 'A',
        name: 'Trénink A · Prsa & Biceps',
        focus: 'Šikmé tlaky · Rovné tlaky · Rozpažování · Biceps',
        entries: [
          { name: 'Tlaky na šikmé lavici (Smith / Prime)', note: '1× Top Set (6–8) + 1× Back-off 87%', sets: [{ w: '', r: 8, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Tlaky na hrudník (Hammer / Prime)', note: '1× Top Set (6–8) + 1× Back-off', sets: [{ w: '', r: 8, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Pec-Deck / Rozpažování na šikmé lavici', note: '1× Top Set (8–10) + Rest-Pause', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Bicepsový zdvih s jednoručkami na šikmé', note: '1× Top Set (6–8) + 1× Back-off', sets: [{ w: '', r: 8, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Biceps na Scottově lavici (stroj)', note: '1× Top Set do selhání (8–10)', sets: [{ w: '', r: 9, done: false }] }
        ]
      },
      {
        code: 'B',
        name: 'Trénink B · Záda & Zadní delty',
        focus: 'Pullover · Stahování kladky · Přítahy s oporou · Zadní ramena',
        entries: [
          { name: 'Nautilus / Kladkový Pullover', note: '1× Top Set (8–10) + 1× Back-off', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Stahování horní kladky podhmatem / úzko', note: '1× Top Set (6–8) + 1× Back-off 87%', sets: [{ w: '', r: 8, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Přítahy s oporou hrudníku (Prime / Hammer)', note: '1× Top Set (6–8) + 1× Back-off 87%', sets: [{ w: '', r: 8, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Reverse Pec-Deck (zadní delty)', note: '1× Top Set (8–10) + Rest-Pause', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Hyperextenze / Zakopávání vleže', note: '1× Top Set (8–10)', sets: [{ w: '', r: 10, done: false }] }
        ]
      },
      {
        code: 'C',
        name: 'Trénink C · Ramena & Triceps',
        focus: 'Tlaky na ramena · Upažování · Stahování kladky · Francouzský tlak',
        entries: [
          { name: 'Tlaky na ramena (Prime / Smith)', note: '1× Top Set (6–8) + 1× Back-off 87%', sets: [{ w: '', r: 8, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Upažování na stroji / s jednoručkami', note: '1× Top Set (8–10) + Rest-Pause', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Upažování spodní kladkou 1 rukou', note: '1× Top Set (8–10)', sets: [{ w: '', r: 10, done: false }] },
          { name: 'Stahování horní kladky (triceps)', note: '1× Top Set (8–10) + 1× Back-off', sets: [{ w: '', r: 9, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Francouzský tlak / Dip Machine', note: '1× Top Set (8–10)', sets: [{ w: '', r: 9, done: false }] }
        ]
      },
      {
        code: 'D',
        name: 'Trénink D · Nohy (šetrné ke kolenům a bedrům)',
        focus: 'Předkopávání · Legpress 45° · Zakopávání · Lýtka',
        entries: [
          { name: 'Předkopávání na stroji (předvyčerpání)', note: '1× Top Set (10–12) + 1× Back-off', sets: [{ w: '', r: 11, done: false }, { w: '', r: 14, done: false }] },
          { name: 'Šikmý Legpress (45°) / Pendulum', note: '1× Top Set (8–10) + 1× Back-off 85%', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Zakopávání vsedě na stroji', note: '1× Top Set (8–10) + 1× Back-off', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Výpony na lýtka v legpressu / vestoje', note: '1× Top Set (10–12) + Rest-Pause', sets: [{ w: '', r: 12, done: false }, { w: '', r: 15, done: false }] }
        ]
      }
    ]
  },
  {
    id: 'upper-lower-power',
    title: 'Upper / Lower · Síla & Hypertrofie',
    subtitle: '4 dny (Upper A · Lower A · Upper B · Lower B) · Top Set + Back-off',
    days: [
      {
        code: 'A',
        name: 'Upper A · Síla, Prsa, Záda & Boční delty',
        focus: 'Incline tlak · Wide Pulldown · Row · Lateral Raise',
        entries: [
          { name: 'Incline dumbbell press', note: 'TOP SET 5–7 opak. · BACK-OFF 8–10 opak.', sets: [{ w: '', r: 6, done: false }, { w: '', r: 9, done: false }] },
          { name: 'ISO-Lateral wide pulldown', note: 'TOP SET 6–8 opak. · BACK-OFF 8–10 opak.', sets: [{ w: '', r: 7, done: false }, { w: '', r: 9, done: false }] },
          { name: 'Přítahy s oporou hrudníku (Prime)', note: 'TOP SET 6–8 opak. · BACK-OFF 10–12 opak.', sets: [{ w: '', r: 7, done: false }, { w: '', r: 11, done: false }] },
          { name: 'Upažování na stroji vsedě', note: '2× pracovní série (10–14 opak.)', sets: [{ w: '', r: 12, done: false }, { w: '', r: 14, done: false }] }
        ]
      },
      {
        code: 'B',
        name: 'Lower A · Kvadricepsy & Hamstringy',
        focus: 'Legpress · Zakopávání · Předkopávání · Lýtka',
        entries: [
          { name: 'Šikmý Legpress (45°)', note: 'TOP SET 6–8 opak. · BACK-OFF 10–12 opak.', sets: [{ w: '', r: 8, done: false }, { w: '', r: 11, done: false }] },
          { name: 'Zakopávání vsedě na stroji', note: 'TOP SET 8–10 opak. · BACK-OFF 10–12 opak.', sets: [{ w: '', r: 9, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Předkopávání na stroji', note: '2× pracovní série + Rest-Pause', sets: [{ w: '', r: 12, done: false }, { w: '', r: 14, done: false }] }
        ]
      },
      {
        code: 'C',
        name: 'Upper B · Ramena, Horní záda & Paže',
        focus: 'Shoulder Press · High Row · Pec-Deck · Biceps + Triceps',
        entries: [
          { name: 'Tlaky na ramena (Prime / Hammer)', note: 'TOP SET 6–8 opak. · BACK-OFF 9–11 opak.', sets: [{ w: '', r: 7, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Hammer ISO-Lateral High Row', note: 'TOP SET 7–9 opak. · BACK-OFF 10–12 opak.', sets: [{ w: '', r: 8, done: false }, { w: '', r: 11, done: false }] },
          { name: 'Pec-Deck (stroj)', note: '2× pracovní série (10–12 opak.)', sets: [{ w: '', r: 11, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Biceps na Scottově lavici + Triceps kladka', note: 'Supersérie · 2× 8–12 opak.', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] }
        ]
      },
      {
        code: 'D',
        name: 'Lower B · Zadní řetězec & Doplněk',
        focus: 'Rumunský tah JČ · Pendulum Squat · Lýtka',
        entries: [
          { name: 'Rumunský mrtvý tah s jednoručkami', note: 'TOP SET 8–10 opak. · BACK-OFF 10–12 opak.', sets: [{ w: '', r: 9, done: false }, { w: '', r: 11, done: false }] },
          { name: 'Pendulum Squat / Hacken dřep', note: 'TOP SET 8–10 opak. · BACK-OFF 10–12 opak.', sets: [{ w: '', r: 9, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Výpony na lýtka vsedě / vestoje', note: '2× 12–15 opak.', sets: [{ w: '', r: 14, done: false }, { w: '', r: 15, done: false }] }
        ]
      }
    ]
  },
  {
    id: 'push-pull-lvhi',
    title: '4× Push / Pull LVHI (Priorita vršek)',
    subtitle: '4 dny (Push A · Pull A · Push B · Pull B) · 0–1 RIR',
    days: [
      {
        code: 'A',
        name: 'Push A · Hrudník & Střední delty',
        focus: 'Incline Press · Flat Press · Lateral Raise · Triceps',
        entries: [
          { name: 'Tlaky na šikmé lavici (Prime)', note: 'TOP SET 6–8 · BACK-OFF 87%', sets: [{ w: '', r: 7, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Hammer Strength Chest Press', note: 'TOP SET 7–9 · BACK-OFF 87%', sets: [{ w: '', r: 8, done: false }, { w: '', r: 11, done: false }] },
          { name: 'Upažování na stroji vsedě', note: '2× 12–15 + Rest-Pause', sets: [{ w: '', r: 13, done: false }, { w: '', r: 15, done: false }] },
          { name: 'Stahování horní kladky (triceps)', note: '2× 8–12', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] }
        ]
      },
      {
        code: 'B',
        name: 'Pull A · Šířka & Hloubka zad',
        focus: 'Pulldown · Chest-Supported Row · Rear Delt · Biceps',
        entries: [
          { name: 'Stahování horní kladky (Prime)', note: 'TOP SET 6–8 · BACK-OFF 87%', sets: [{ w: '', r: 7, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Přítahy s oporou hrudníku (Prime)', note: 'TOP SET 7–9 · BACK-OFF 87%', sets: [{ w: '', r: 8, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Reverse Pec-Deck', note: '2× 12–15', sets: [{ w: '', r: 13, done: false }, { w: '', r: 15, done: false }] },
          { name: 'Bicepsový zdvih spodní kladka (EZ)', note: '2× 8–12 + Rest-Pause', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] }
        ]
      },
      {
        code: 'C',
        name: 'Push B · Ramena & Horní hrudník',
        focus: 'Shoulder Press · Incline Press · Pec-Deck · Triceps',
        entries: [
          { name: 'Tlaky na ramena (Prime)', note: 'TOP SET 6–8 · BACK-OFF 87%', sets: [{ w: '', r: 7, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Hammer Strength Incline Press', note: 'TOP SET 8–10 · BACK-OFF 87%', sets: [{ w: '', r: 9, done: false }, { w: '', r: 11, done: false }] },
          { name: 'Pec-Deck (stroj)', note: '2× 10–14', sets: [{ w: '', r: 12, done: false }, { w: '', r: 14, done: false }] },
          { name: 'Extenze nad hlavou na kladce', note: '2× 10–12', sets: [{ w: '', r: 11, done: false }, { w: '', r: 12, done: false }] }
        ]
      },
      {
        code: 'D',
        name: 'Pull B · Záda & Zadní řetězec',
        focus: 'Hammer Row · Jednoruční kladka · Zakopávání · Biceps',
        entries: [
          { name: 'Hammer ISO-Lateral Row', note: 'TOP SET 6–8 · BACK-OFF 87%', sets: [{ w: '', r: 7, done: false }, { w: '', r: 10, done: false }] },
          { name: 'Stahování horní kladky 1 rukou', note: '2× 8–11', sets: [{ w: '', r: 9, done: false }, { w: '', r: 11, done: false }] },
          { name: 'Zakopávání vsedě na stroji', note: '2× 8–12', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] },
          { name: 'Kladivové zdvihy s jednoručkami', note: '2× 8–12', sets: [{ w: '', r: 10, done: false }, { w: '', r: 12, done: false }] }
        ]
      }
    ]
  }
];

function getAllAvailablePdfPrograms() {
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_CUSTOM_PDF_PROGS) || '[]');
    if (!Array.isArray(saved)) saved = [];
  } catch {
    saved = [];
  }
  const map = new Map();
  for (const p of [...saved, ...BUILTIN_PDF_PROGRAMS]) {
    if (p && p.id && !map.has(p.id)) map.set(p.id, p);
  }
  return Array.from(map.values());
}

function startPdfProgramDay(program, dayIdx) {
  const day = program.days[dayIdx] || program.days[0];
  if (!day) return;

  // Ulozime tento program jako aktivni, aby zustal otevreny i pri pristim spusteni aplikace
  localStorage.setItem(STORAGE_ACTIVE_PDF_PROG, program.id);
  localStorage.setItem(STORAGE_LAST_PDF_DAY_IDX, String(dayIdx));

  const fullTitle = `${program.title.split('(')[0].trim()} · ${day.name}`;
  const formattedEntries = day.entries.map((e, idx) => ({
    id: `pdf-ex-${program.id}-${day.code}-${idx}-${Date.now()}`,
    name: e.name,
    note: e.note || '',
    sets: (e.sets || [{ w: '', r: 8, done: false }]).map((s) => ({
      w: s.w ?? '',
      r: s.r ?? 8,
      done: false
    }))
  }));

  launchParsedPdfWorkout(fullTitle, formattedEntries, false);
}

let openPdfProgId = localStorage.getItem(STORAGE_ACTIVE_PDF_PROG) || '';

function renderPdfProgramsOnStartScreen() { document.getElementById('repapex-pdf-launcher')?.remove(); return;
  // Detekce obrazovky "Spustit trenink" (obsahuje nadpis "Spustit trenink" a tlacitko "Treninkove plany z PDF")
  const pdfBtn = Array.from(document.querySelectorAll('button')).find(
    (b) => b.offsetParent !== null && /^Tréninkové plány z PDF$/i.test((b.textContent || '').trim())
  );
  const startHeading = Array.from(document.querySelectorAll('h1, h2, h3, div')).find(
    (el) => el.offsetParent !== null && el.children.length === 0 && /^Spustit trénink$/i.test((el.textContent || '').trim())
  );

  if (!pdfBtn || !startHeading) {
    document.getElementById('repapex-pdf-launcher')?.remove();
    return;
  }

  const anchorBlock = pdfBtn.closest('button')?.parentElement || pdfBtn.parentElement;
  if (!anchorBlock || !anchorBlock.parentElement) return;

  let box = document.getElementById('repapex-pdf-launcher');
  if (!box) {
    box = document.createElement('div');
    box.id = 'repapex-pdf-launcher';
    box.className = 'repapex-pdf-launcher';
  }
  if (box.previousElementSibling !== anchorBlock) {
    anchorBlock.insertAdjacentElement('afterend', box);
  }

  const programs = getAllAvailablePdfPrograms();
  const activeProgId = localStorage.getItem(STORAGE_ACTIVE_PDF_PROG) || '';
  const lastDayIdx = Number(localStorage.getItem(STORAGE_LAST_PDF_DAY_IDX));
  const nextDayIdx = Number.isFinite(lastDayIdx) ? lastDayIdx + 1 : 0;

  // Pokud uzivatel ma rozjety program, nechame ho pri otevreni aplikace rovnou rozbaleny
  if (!openPdfProgId && activeProgId) {
    openPdfProgId = activeProgId;
  }

  const sig = `${openPdfProgId}|${activeProgId}|${nextDayIdx}|${programs.length}`;
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;

  // Aktivni program posuneme na prvni misto seznamu
  const sortedProgs = programs.slice().sort((a, b) => (a.id === activeProgId ? -1 : b.id === activeProgId ? 1 : 0));

  box.innerHTML = `
    <div class="repapex-pdf-sec-hdr">
      <span>Tréninkové plány z PDF (výběr A / B / C / D)</span>
      <span>${sortedProgs.length} programy</span>
    </div>
    ${sortedProgs
      .map((prog) => {
        const isActive = prog.id === activeProgId;
        const isOpen = prog.id === openPdfProgId;
        const targetNext = isActive ? nextDayIdx % prog.days.length : 0;

        return `
          <div class="repapex-pdf-prog-card${isActive ? ' is-active-prog' : ''}">
            <div class="repapex-pdf-prog-head" data-toggle-prog="${prog.id}">
              <div>
                <div class="repapex-pdf-prog-title">
                  <span>${prog.title}</span>
                  ${isActive ? '<span class="repapex-pdf-active-pill">Aktivní</span>' : ''}
                </div>
                <div class="repapex-pdf-prog-sub">${prog.subtitle}</div>
              </div>
              <span style="color:#a1a1aa;font-size:12px;">${isOpen ? '▲' : '▼'}</span>
            </div>
            <div class="repapex-pdf-days-list"${isOpen ? '' : ' hidden'}>
              ${prog.days
                .map((d, dIdx) => {
                  const isRecommendedNext = isActive && dIdx === targetNext;
                  return `
                    <div class="repapex-pdf-day-row${isRecommendedNext ? ' is-next-day' : ''}">
                      <div>
                        <div class="repapex-pdf-day-name">
                          ${d.name} ${isRecommendedNext ? '<span style="color:#fca5a5;font-size:11px;">· Další na řadě</span>' : ''}
                        </div>
                        <div class="repapex-pdf-day-meta">${d.focus} · ${d.entries.length} cviků</div>
                      </div>
                      <button type="button" class="repapex-pdf-start-btn" data-run-prog="${prog.id}" data-day-idx="${dIdx}">
                        Spustit ${d.code}
                      </button>
                    </div>`;
                })
                .join('')}
            </div>
          </div>`;
      })
      .join('')}
  `;

  box.querySelectorAll('[data-toggle-prog]').forEach((head) => {
    head.addEventListener('click', () => {
      const id = head.getAttribute('data-toggle-prog') || '';
      openPdfProgId = openPdfProgId === id ? '' : id;
      box.dataset.sig = '';
      renderPdfProgramsOnStartScreen();
    });
  });

  box.querySelectorAll('[data-run-prog]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const progId = btn.getAttribute('data-run-prog');
      const dIdx = Number(btn.getAttribute('data-day-idx')) || 0;
      const prog = programs.find((p) => p.id === progId);
      if (prog) {
        try {
          navigator.vibrate?.([25, 40, 60]);
        } catch {}
        startPdfProgramDay(prog, dIdx);
      }
    });
  });
}

setInterval(renderPdfProgramsOnStartScreen, 350);
// ============================================================================
// Opravena detekce PDF okna (bez ohledu na position: fixed) + safe-area topbar
// ============================================================================
function fixPdfTopBarAndOverlay() {
  const backBtn = Array.from(document.querySelectorAll('button')).find(
    (b) => b.offsetParent !== null && /^Zpět$/i.test((b.textContent || '').trim()) && b.getBoundingClientRect().top < 90
  );
  const closeBtn = Array.from(document.querySelectorAll('button')).find(
    (b) => b.offsetParent !== null && /^Zavřít$/i.test((b.textContent || '').trim()) && b.getBoundingClientRect().top < 90
  );

  if (backBtn && closeBtn) {
    let headerRow = backBtn.parentElement;
    while (headerRow && headerRow !== document.body && !headerRow.contains(closeBtn)) {
      headerRow = headerRow.parentElement;
    }
    if (headerRow && headerRow !== document.body) {
      headerRow.classList.add('repapex-pdf-topbar-fix');
    }
  }
}

setInterval(fixPdfTopBarAndOverlay, 300);

document.addEventListener(
  'click',
  (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    const label = (btn.textContent || '').trim();
    if (!/^(Zahájit trénink|Uložit do sestav)$/i.test(label)) return;

    // Kontrolujeme celou obrazovku na pritomnost PDF rozhrani
    const pageText = document.body.innerText || '';
    if (!/Back-off váha|Pokyny pro tento týden|Pokyny k tréninku|Nejprve načtěte plán/i.test(pageText)) return;

    ev.preventDefault();
    ev.stopImmediatePropagation();

    const { workoutTitle, entries } = parsePdfWorkoutFromScreen(document.body);
    if (!entries.length) {
      alert('Na obrazovce nebyly nalezeny žádné cviky k načtení.');
      return;
    }

    const onlySave = /^Uložit do sestav$/i.test(label);
    const ok = launchParsedPdfWorkout(workoutTitle, entries, onlySave);
    if (ok) {
      try {
        navigator.vibrate?.([30, 40, 70]);
      } catch {}
      if (onlySave) {
        btn.textContent = 'Uloženo v Sestavách ✓';
        btn.style.background = '#10b981';
        btn.style.borderColor = '#10b981';
        btn.style.color = '#ffffff';
      } else {
        const closeBtn = Array.from(document.querySelectorAll('button')).find(
          (b) => b.offsetParent !== null && /^Zavřít$/i.test((b.textContent || '').trim())
        );
        closeBtn?.click();
      }
    }
  },
  true
);
