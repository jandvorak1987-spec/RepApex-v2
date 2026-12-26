// RepApex Core Unified Layer (v1.4.49, opraveno)
// - Zruseny duplicitni stopky (pouzivaji se jen nativni stopky RepAPEXu)
// - Detekce Back-off vs. rovnych serii je datova (role serii / konfigurace
//   cviku / hybrid meta), ne z textu obrazovky (F2). Zadny fallback rows===2.
// - Back-off faktor: predpis planu (pdfFactor) -> globalni nastaveni
//   repapex_backoff_pct (stejne jako opengym-programs) -> 87 %. Krok a jednotka
//   ze store (S.unit / S.wdec), zaokrouhleni na 0,5 kg / 1 lb (F5).
// - Tlacitko "Pouzít" prepocita stav v okamziku kliknuti, plni jen prazdna
//   pole a prepis uzivatelovy hodnoty vyzaduje potvrzeni (F4).
// - Zadne 300ms pollovani ani presouvani CSS: store subscribe +
//   MutationObserver + requestAnimationFrame (F9).
'use strict';

// ---------- pure helpers (testable in Node) ----------
function parseNum(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  const n = Number(String(value).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function weightStepFor(unit) {
  return unit === 'lb' ? 1 : 0.5;
}

function roundToStep(value, unit, topW) {
  const v = parseNum(value);
  if (v === null || v <= 0) return 0;
  const step = weightStepFor(unit);
  let r = Math.round((Math.round(v / step) * step) * 100) / 100;
  const top = parseNum(topW);
  if (top !== null && top > 0 && r >= top) r = Math.max(step, Math.round((top - step) * 100) / 100);
  return r;
}

// Canonical top-set e1RM (repapex-coach-core.js topSetOfEntry):
// Epley with reps capped at 20; bodyweight sets score by reps.
function calcE1RM(w, r) {
  if (!Number.isFinite(r) || r <= 0) return 0;
  if (!Number.isFinite(w) || w <= 0) return 0; // bez váhy žádný e1RM (ne opakování)
  return Math.round(w * (1 + Math.min(r, 20) / 30) * 10) / 10;
}

const isWarmupSet = (s) => !!s && (s.warmup === true || s.phase === 'warmup');

// Data-driven back-off detection (F2): roles come from set data
// (pdfRole from the PDF prescription, native config.backoff, LVHI hybrid
// meta). Returns {useBackoff, topIndex, roles} over working sets only.
function backoffFromData(workSets, config, hybridMeta) {
  const roles = workSets.map((s, i) => {
    if (s.pdfRole === 'backoff' || s.pdfRole === 'top') return s.pdfRole;
    if (s.role === 'backoff' || s.role === 'top') return s.role;
    return null;
  });
  const lvhi = String(hybridMeta?.mode || '').toUpperCase() === 'LVHI';
  if (!roles.includes('backoff') && (config?.backoff === true || lvhi)) {
    workSets.forEach((_, i) => { roles[i] = i === 0 ? 'top' : 'backoff'; });
  }
  const useBackoff = roles.includes('backoff');
  let topIndex = roles.indexOf('top');
  if (topIndex < 0) topIndex = 0;
  return { useBackoff, topIndex, roles };
}

function backoffFactorFromData(set, prescription, globalRatio) {
  const candidates = [
    set?.pdfFactor,
    set?.weightFromTopSetFactor,
    prescription?.backoffFactor,
    ...(prescription?.rows || []).map((r) => r.weightFromTopSetFactor),
    globalRatio,
  ];
  for (const c of candidates) {
    const n = parseNum(c);
    if (n !== null && n > 0.3 && n < 1) return n;
  }
  return 0.87;
}

function targetRepsOf(set, entry) {
  const t = parseNum(set?.targetReps ?? set?.pdfRepsMax ?? set?.pdfRepsMin);
  if (t !== null && t > 0) return t;
  const et = parseNum(entry?.target?.reps);
  return et !== null && et > 0 ? et : null;
}

// Balíček C: připravenost patří jen na začátek tréninku. Jakmile je
// hotová první pracovní série (kdekoliv v tréninku), čip z panelu zmizí
// a panel zůstane jeden přehledný řádek + pauza.
function workoutAtStart(active) {
  const entries = Array.isArray(active?.entries) ? active.entries : [];
  return !entries.some((entry) => (entry?.sets || []).some((set) => !isWarmupSet(set) && isSetDone(set)));
}

function isSetDone(set) {
  // Balíček A: unilateral set is done only after BOTH sides.
  if (!set) return false;
  if (set.sides) return set.sides.L?.done === true && set.sides.R?.done === true;
  return set.done === true;
}

// Identity keys: state (baseline/autoreg/pause/PR) follows the exercise
// occurrence, never its list index, so a swap or reorder cannot attach
// state to a different exercise.
function entryKeyOf(active, entry) {
  if (!active || !entry) return 'none';
  const same = (active.entries || []).filter((e) => e && e.id === entry.id && e.rid === entry.rid && (e.pdfOriginId || null) === (entry.pdfOriginId || null));
  const occ = Math.max(0, same.indexOf(entry));
  return `${active.id}:${entry.rid || ''}:${entry.pdfOriginId || entry.id}:${occ}`;
}
function setKeyOf(active, entry, set, setIdx) {
  const row = set && set.pdfRow != null ? 'r' + set.pdfRow : 'i' + setIdx;
  const mini = set && set.rpMini ? ':rp' + (set.rpIndex || 1) : '';
  return entryKeyOf(active, entry) + ':' + row + mini;
}
// Which rendered exercise card belongs to the current entry? Partitions are
// per-card row-group counts in DOM order. Never fall back to pairing rows
// across the whole screen: an ambiguous screen yields -1 (no writes).
function selectCardPartition(counts, opts) {
  const { entryIdx, entriesCount, setCount, occurrenceRank } = opts || {};
  if (!counts || !counts.length) return -1;
  if (counts.length === 1) return 0;
  if (entriesCount && counts.length === entriesCount && Number.isInteger(entryIdx) && entryIdx >= 0 && entryIdx < counts.length) return entryIdx;
  const candidates = counts.map((c, i) => (c === setCount ? i : -1)).filter((i) => i >= 0);
  if (candidates.length === 1) return candidates[0];
  if (candidates.length > 1 && Number.isInteger(occurrenceRank) && occurrenceRank >= 0 && occurrenceRank < candidates.length) return candidates[occurrenceRank];
  return -1;
}
// Přiřazení viditelných karet cvikům (v1.4.84): HUD obsluhuje
// všechny karty na obrazovce, ne jen aktivní cvik — druhá karta
// supersérie dřív zůstávala nativní (RIR stepper, bez proužku).
// Karty s data-exidx mají identitu jistou. Bez popisku se přiřadí
// jen jednoznačná shoda počtu řádků (nebo aktivní cvik, když je
// nepopiskovaná karta jediná); nejednoznačná karta zůstane bez
// proužku, aby se RIR nikdy nezapsalo cizímu cviku.
// cards: [{label, rowCount}], entries: [{setCount, workCount}]
// -> pole entryIdx|null ve stejném pořadí jako cards.
function assignCardEntries(cards, entries, activeIdx) {
  const out = (cards || []).map(() => null);
  const used = new Set();
  (cards || []).forEach((card, i) => {
    const label = card && Number.isInteger(card.label) ? card.label : null;
    if (label !== null && entries && entries[label] && !used.has(label)) {
      out[i] = label;
      used.add(label);
    }
  });
  const matches = (card, entry) => !!entry && card
    && (card.rowCount === entry.setCount || card.rowCount === entry.workCount);
  const unlabelled = (cards || []).map((card, i) => i).filter((i) => out[i] === null);
  if (unlabelled.length === 1 && Number.isInteger(activeIdx)
    && !used.has(activeIdx) && matches(cards[unlabelled[0]], entries?.[activeIdx])) {
    out[unlabelled[0]] = activeIdx;
    used.add(activeIdx);
    return out;
  }
  for (const i of unlabelled) {
    const candidates = (entries || []).map((entry, ei) => ei)
      .filter((ei) => !used.has(ei) && matches(cards[i], entries[ei]));
    if (candidates.length === 1) {
      out[i] = candidates[0];
      used.add(candidates[0]);
    }
  }
  return out;
}

// Nativní burst řádek bundlu („Blok 1 … 15 s“ / „Burst 1“): po
// převodu na RP mini-řádek nemá na obrazovce co dělat. Shazování
// („Shazování 1“ / „Drop 1“) je jiný subrow a zůstává.
function isBurstSubrowLabel(text) {
  return /^\s*(Blok|Burst)\s+\d+\s*$/i.test(String(text || ''));
}

function shouldHideFab(info, hubLaunchExists) {
  // The hub FAB "Moje tréninky" (#training-hub-launch) is the one FAB that
  // must stay; only true duplicates of it are hidden.
  if (!info || !hubLaunchExists) return false;
  if (info.id === 'training-hub-launch') return false;
  if (String(info.className || '').split(/\s+/).includes('th-launch')) return false;
  return /^Moje tréninky$/i.test(String(info.text || '').trim());
}

// Which pause follows a just-finished set? RP main set and non-final
// mini-sets -> micro-pause; the last mini-set -> full rest; warm-ups and
// normal sets -> full rest. The length comes from set.restSec (written by
// the plan core); the native timer reads the same field, so the HUD chip
// and the native countdown always agree.
function restKindForSet(set, sets) {
  if (!set) return null;
  const sec = parseNum(set.restSec);
  if (set.rpMini) {
    const siblings = (sets || []).filter((s) => s && s.rpMini && s.rpOf === set.rpOf);
    const maxIdx = siblings.length ? Math.max(...siblings.map((s) => s.rpIndex || 0)) : (set.rpIndex || 1);
    const isLast = (set.rpIndex || 1) >= maxIdx;
    if (set.dropMini) {
      return isLast
        ? { kind: 'full', afterRp: true, sec, label: 'Pauza po drop setu' }
        : { kind: 'micro', afterRp: true, sec, label: `Uber váhu · drop ${(set.dropIndex || set.rpIndex || 1) + 1}` };
    }
    return isLast
      ? { kind: 'full', afterRp: true, sec, label: 'Pauza po rest-pause' }
      : { kind: 'micro', afterRp: true, sec, label: `Mikro-pauza RP${set.rpIndex || 1}` };
  }
  const hasRp = set.intensifier?.type === 'restpause' || Number(set.restPauseCount) > 0
    || (Array.isArray(set.bursts) && set.bursts.length > 0);
  // 3.8.0: hlavní série drop setu – hned uber váhu.
  if (set.dropSetMain && !isWarmupSet(set) && (sets || []).some((s) => s && s.dropMini)) {
    return { kind: 'micro', afterRp: true, sec: sec ?? 5, label: 'Uber váhu · drop 1' };
  }
  if (hasRp && !isWarmupSet(set)) {
    return { kind: 'micro', afterRp: true, sec: sec ?? parseNum(set.intensifier?.restSec) ?? 15, label: 'Mikro-pauza RP1' };
  }
  if (isWarmupSet(set)) return { kind: 'warmup', afterRp: false, sec, label: 'Pauza po zahřátí' };
  return { kind: 'full', afterRp: false, sec, label: 'Pauza' };
}

// ---------- animace (Balíček 1, v1.4.64): čisté pomocné funkce ----------
// PR = skupina série (hlavní série + její RP mini-série) s e1RM vyšším než
// dosavadní maximum cviku (historie + dřívější skupiny tohoto tréninku).
// Stejná agregace RP a Epleyho vzorec jako repapex-coach-core.js.
function epleyE1rm(w, r) {
  const ww = parseNum(w);
  const rr = parseNum(r);
  if (rr === null || rr <= 0) return 0;
  if (ww === null || ww <= 0) return rr;
  return ww * (1 + Math.min(rr, 20) / 30);
}

// Slabší strana limituje výkon (stejně jako koučův setPerformance):
// váha i opakování pro e1RM pocházejí z téže, slabší strany.
function limitingSide(set, unit) {
  const kg = (v) => {
    const n = parseNum(v);
    if (n === null || n <= 0) return 0;
    return unit === 'lb' ? n * 0.45359237 : n;
  };
  const side = (s) => {
    if (!s || s.done !== true) return null;
    const r = parseNum(s.r);
    if (r === null || r <= 0) return null;
    const w = kg(s.w);
    return { w, r, score: epleyE1rm(w, r) };
  };
  const l = side(set?.sides?.L);
  const r = side(set?.sides?.R);
  if (l && r) return l.score <= r.score ? l : r;
  return null; // both sides required
}

function doneRepsOf(set) {
  if (!set) return null;
  if (set.sides) return limitingSide(set, 'kg')?.r ?? null;
  if (set.done !== true) return null;
  const r = parseNum(set.r);
  return r !== null && r > 0 ? r : null;
}

function doneWeightKgOf(set, unit) {
  if (!set) return 0;
  if (set.sides) return limitingSide(set, unit)?.w || 0;
  if (set.done !== true) return 0;
  const n = parseNum(set.w);
  if (n === null || n <= 0) return 0;
  return unit === 'lb' ? n * 0.45359237 : n;
}

function rpParentIndex(sets, idx) {
  const s = (sets || [])[idx];
  if (!s) return -1;
  if (!s.rpMini) return idx;
  if (Number.isInteger(s.rpOf) && sets[s.rpOf] && !sets[s.rpOf].rpMini) return s.rpOf;
  for (let j = idx - 1; j >= 0; j--) {
    if (sets[j] && !sets[j].rpMini && !isWarmupSet(sets[j])) return j;
  }
  return -1;
}

// Skupina je hotová, až je odškrtnutá poslední RP mini-série (u sérií bez
// RP hned hlavní sérií) — PR se tak neoslavuje uprostřed rest-pause.
function groupComplete(sets, idx) {
  const parent = rpParentIndex(sets, idx);
  if (parent < 0) return false;
  const minis = (sets || []).map((s, i) => i).filter((i) => sets[i]?.rpMini && rpParentIndex(sets, i) === parent);
  if (!minis.length) return idx === parent;
  return idx === Math.max(...minis);
}

function groupE1rmKg(sets, parentIdx, unit) {
  const parent = (sets || [])[parentIdx];
  if (!parent || isWarmupSet(parent)) return 0;
  let reps = doneRepsOf(parent);
  if (reps === null) return 0;
  (sets || []).forEach((m, mi) => {
    if (m?.rpMini && rpParentIndex(sets, mi) === parentIdx) {
      const mr = doneRepsOf(m);
      if (mr) reps += mr;
    }
  });
  return epleyE1rm(doneWeightKgOf(parent, unit), reps);
}

function bestGroupE1rmInEntry(entry, unit, beforeParent = Infinity) {
  let best = 0;
  (entry?.sets || []).forEach((s, i) => {
    if (!s || s.rpMini || isWarmupSet(s) || i >= beforeParent) return;
    const e = groupE1rmKg(entry.sets, i, unit);
    if (e > best) best = e;
  });
  return best;
}

function bestHistoricalE1rm(S, exerciseId) {
  const core = typeof getCoachCore === 'function' ? getCoachCore() : null;
  let best = 0;
  for (const w of (S && S.workouts) || []) {
    if (!w || !Array.isArray(w.entries)) continue;
    if (S.active && w.id === S.active.id) continue;
    for (const e of w.entries) {
      if (!e || e.id !== exerciseId) continue;
      const b = core?.topSetOfEntry ? (core.topSetOfEntry(e, S.unit)?.e1rm || 0)
        : bestGroupE1rmInEntry(e, S.unit);
      if (b > best) best = b;
    }
  }
  return best;
}

// PR jen s existující historií (první trénink cviku není rekord) a jen při
// dokončení skupiny; hranice +0,01 kg jako u koučova „zlepšení“.
function isPrForSet(S, entry, setIdx) {
  const sets = entry?.sets || [];
  const s = sets[setIdx];
  if (!s || isWarmupSet(s) || !groupComplete(sets, setIdx)) return false;
  const parent = rpParentIndex(sets, setIdx);
  const cur = groupE1rmKg(sets, parent, S?.unit);
  if (!(cur > 0)) return false;
  /* Balíček E: PR podle typu série. Základ je nejlepší historická
   * skupina téhož typu (top = kanonická top série); typ bez historie
   * se měří proti kanonickému maximu cviku, takže první back-off se
   * neoslavuje. Dřívější skupiny téhož typu v tomto tréninku jsou
   * součástí základu. Bez jádra kouče zůstává původní celkové PR. */
  const core = typeof getCoachCore === 'function' ? getCoachCore() : null;
  if (core?.entrySetTypes && core?.bestHistoricalByType && core?.typedGroups) {
    try {
      const ctx = core.routineContextOf ? core.routineContextOf(S, entry) : {};
      const type = core.entrySetTypes(entry, ctx)[parent]?.type || 'working';
      let baseline = core.bestHistoricalByType(S, entry.id, type).baseline;
      for (const g of core.typedGroups(entry, S?.unit, ctx)) {
        if (g.setIndex < parent && g.type === type && g.e1rm > baseline) baseline = g.e1rm;
      }
      return baseline > 0 && cur > baseline + 0.01;
    } catch { /* spadni na celkové PR níže */ }
  }
  const baseline = Math.max(bestHistoricalE1rm(S, entry.id), bestGroupE1rmInEntry(entry, S?.unit, parent));
  return baseline > 0 && cur > baseline + 0.01;
}

function prTypeLabelFor(S, entry, setIdx) {
  const core = typeof getCoachCore === 'function' ? getCoachCore() : null;
  if (!core?.entrySetTypes) return null;
  try {
    const parent = rpParentIndex(entry?.sets || [], setIdx);
    const ctx = core.routineContextOf ? core.routineContextOf(S, entry) : {};
    const type = core.entrySetTypes(entry, ctx)[parent]?.type;
    return (core.SET_TYPE_LABELS && core.SET_TYPE_LABELS[type]) || null;
  } catch {
    return null;
  }
}

// Prstenec časovače: podíl zbývajícího času, dashoffset pro obvod 100
// (r=15.9155) a barevná fáze. Mikro-pauzy RP drží barvu RP; posledních
// 3 s je final (pulz). Vstup left/total pochází z microLeft()/microTotal(),
// které čtou nativní timer.endsAt.
function ringFraction(left, total) {
  const l = parseNum(left);
  const t = parseNum(total);
  if (l === null || t === null || t <= 0) return 0;
  return Math.min(1, Math.max(0, l / t));
}

function ringDashoffset(left, total) {
  return Math.round((1 - ringFraction(left, total)) * 1000) / 10;
}

function ringPhase(left, total, kind) {
  const l = Math.max(0, parseNum(left) ?? 0);
  const frac = ringFraction(l, total);
  const final = l > 0 && l <= 3;
  if (kind === 'micro') return { phase: 'rp', final };
  if (l <= 5 || frac <= 0.15) return { phase: 'danger', final };
  if (l <= 10 || frac <= 0.5) return { phase: 'warn', final };
  return { phase: 'accent', final };
}


// ---------- Balíčky F+G (v1.4.68): čisté funkce ----------
// Techniky barva + tvar: stejný glyf v čipu, proužku série i obálce.
function techniqueGlyph(type) {
  return {
    top: '▲', backoff: '−20 %', 'rest-pause': '●‖●‖●', rp: '●‖●‖●',
    pr: '★', warmup: '○', working: '●', straight: '●',
  }[type] || '●';
}

// Další nedokončená série (palcová lišta i zvýraznění po sérii).
function nextUndoneSetIndex(sets) {
  const i = (sets || []).findIndex((s) => s && !isSetDone(s));
  return i;
}

// Model palcové lišty: během pauzy Přeskočit/+15 s, jinak steppery +
// Hotovo. Čistá funkce — DOM část jen vykreslí a napojí akce.
function thumbBarModel(input) {
  const { sets, resting, leftHand, unit } = input || {};
  const idx = nextUndoneSetIndex(sets);
  if (idx < 0 && !resting) return null;
  return {
    mode: resting ? 'rest' : 'set',
    setIndex: idx,
    leftHand: leftHand === true,
    weightStep: unit === 'lb' ? 5 : 2.5,
    repsStep: 1,
    doneMinHeight: 64,
    stepWidth: 48,
    stepHeight: 56,
  };
}

// Displej vzhůru jen při aktivním tréninku, viditelné stránce a zapnutém
// nastavení (výchozí zapnuto).
function shouldWakeLock(input) {
  const { active, visible, settingOn } = input || {};
  return active === true && visible !== false && settingOn !== false;
}

// Choreografie „další akce“: fajfka → čip pauzy → další série, do 600 ms.
const NEXT_ACTION_STEPS = [
  { at: 0, step: 'check' },
  { at: 160, step: 'pause-chip' },
  { at: 340, step: 'next-set' },
];
function nextActionTotalMs() {
  return NEXT_ACTION_STEPS[NEXT_ACTION_STEPS.length - 1].at + 220;
}

// Rest-pause sekvence ●‖●‖●: stav teček podle hotových mini-sérií.
function rpSequenceModel(sets, parentIdx) {
  const parent = (sets || [])[parentIdx];
  if (!parent) return null;
  const minis = (sets || []).filter((s) => s && s.rpMini && rpParentIndex(sets, sets.indexOf(s)) === parentIdx);
  if (!minis.length && !(parent.intensifier?.type === 'restpause' || Number(parent.restPauseCount) > 0)) return null;
  const dots = [{ state: isSetDone(parent) ? 'done' : 'active' }];
  minis.forEach((m) => {
    const prevDone = dots[dots.length - 1].state === 'done';
    dots.push({ state: isSetDone(m) ? 'done' : prevDone ? 'active' : 'pending' });
  });
  return { dots, glyph: dots.map((d) => '●').join('‖') };
}

// Krátká instrukce podle typu série (fallback, když datová vrstva
// repapex-styles.js není k dispozici). Jeden řádek: co dělat, pauza,
// kdy skončit.
function setTypeGuide(type, opts) {
  const micro = (opts && opts.microSec) || 15;
  const rest = opts && opts.restSec ? ` Pauza ${opts.restSec} s.` : '';
  return {
    warmup: 'Zahřívací série: lehce, plynule, daleko od selhání — jen připrav sval a klouby.',
    top: `Top set ▲: nejtěžší série, kontrolovaná technika, skonči na RIR 0–1.${rest}`,
    backoff: `Back-off −20 %: lehčí váha, víc opakování, skonči 1–2 opakování před selháním.${rest}`,
    'rest-pause': `Rest-pause ●‖●‖●: do selhání, ${micro} s mikro-pauza, pak další mini-série stejnou vahou.`,
    rp: `Rest-pause mini-série: hned po mikro-pauze (${micro} s) pokračuj stejnou vahou do selhání.`,
    fst: 'FST: protahování mezi sériemi, krátké pauzy, pumpa bez ztráty techniky.',
    drop: 'Drop set: po selhání hned uber váhu a pokračuj bez pauzy.',
    cluster: 'Cluster: krátké pauzy uvnitř série, každé opakování jako první.',
    pct: 'Podle % 1RM: drž předepsanou váhu a opakování, technika před egem.',
    working: `Pracovní série: kontrolovaná technika, skonči podle předpisu (RIR).${rest}`,
  }[type] || `Pracovní série: kontrolovaná technika, skonči podle předpisu (RIR).${rest}`;
}

// Defenzivní napojení na datovou vrstvu druhého agenta
// (window.RepApexStyles.executionGuide apod.). Když API chybí nebo
// selže, vrátí null a UI ukáže shortNote + typ série.
function executionGuideFrom(api, args) {
  if (!api) return null;
  // Přesné API druhého agenta (repapex-styles.js):
  // executionGuide(exercise, prescription) -> {setup, execution,
  // finish, commonMistake, tempo, cue, sourceNote, short}
  if (typeof api.executionGuide === 'function' && args && args.exercise) {
    try {
      const out = api.executionGuide(args.exercise, args.prescription || args.exercise);
      if (out) return out;
    } catch { /* fallback níže */ }
  }
  const fns = ['executionGuide', 'guideFor', 'executionGuideFor', 'exerciseGuide', 'guide'];
  for (const name of fns) {
    if (typeof api[name] !== 'function') continue;
    try {
      const out = api[name](args);
      if (out) return out;
    } catch { /* zkus další tvar */ }
    try {
      const out = api[name](args && args.exerciseId, args);
      if (out) return out;
    } catch { /* fallback níže */ }
  }
  return null;
}

// Krátká poznámka konkrétního cviku pro Provedení. Složený popis
// plánu/session/týdne (legacyNote z uložených sestav: název plánu +
// týden + session + poznámky týdne a tréninku, oddělené prázdným
// řádkem) do karty cviku nepatří (Honza 19. a 24. 12. 2026) —
// zahodí se celý, i když už je uložený v telefonu. Krátká poznámka
// cviku zůstává, jen se ořízne na pár vět a zahodí se první řádek
// s předpisem sérií (ten je nahoře v kartě).
function cleanGuideNote(text) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  const blocks = raw.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  if ((blocks.length >= 3 && raw.length > 300) || (blocks.length >= 4 && raw.length > 120)) return '';
  let lines = raw.split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length > 1 && /(RIR|RPE|pauza|×)/.test(lines[0])) lines = lines.slice(1);
  let t = lines.join(' ').replace(/\s+/g, ' ').trim();
  if (t.length <= 320) return t;
  const cut = t.slice(0, 320);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return end > 120 ? cut.slice(0, end + 1) : cut.trimEnd() + '…';
}

// Normalizace průvodce na řádky {label, text} pro rozbalitelné Provedení.
function guideRows(guide, fallbackNote) {
  const rows = [];
  const push = (label, text) => {
    const t = String(text || '').trim();
    if (t) rows.push({ label, text: t });
  };
  if (guide && typeof guide === 'object') {
    push('Postoj / úchop', guide.stance || guide.setup || guide.postoj || guide.uchop);
    push('Dráha', guide.path || guide.trajectory || guide.draha || guide.execution);
    push('Ukončení', guide.finish);
    push('Tempo', guide.tempo);
    push('Kam cílit', guide.target || guide.focus || guide.cil || guide.cue);
    push('Častá chyba', guide.mistake || guide.commonMistake || guide.chyba);
    push('Poznámka ze zdroje', cleanGuideNote(guide.sourceNote || guide.note || guide.poznamka));
    if (!rows.length && guide.text) push('Provedení', guide.text);
    if (!rows.length && Array.isArray(guide.steps)) guide.steps.forEach((s) => push('Krok', s));
  } else if (typeof guide === 'string') {
    push('Provedení', guide);
  }
  if (!rows.length) push('Poznámka ze zdroje', cleanGuideNote(fallbackNote));
  return rows;
}


// ---------- Balíček K „Iron“: tabulka sérií, dock pauzy, klávesnice ----------
// Čisté funkce (testovatelné v Node). DOM část níže je jen vykreslí;
// data se nemění jinak než přes nativní vstupy / existující akce pauzy.
function fmtCsNum(value) {
  const n = parseNum(value);
  if (n === null) return '—';
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

// Stav řádku tabulky sérií: aktivní = první nedokončená série (včetně
// zahřívací), hotová = odškrtnutá, ostatní čekající. Zahřívací a RP
// mini-řádky nesou vlastní příznaky, ať je CSS odliší přes celou plochu.
function setRowState(sets, idx) {
  const set = (sets || [])[idx] || null;
  const done = isSetDone(set);
  const activeIdx = nextUndoneSetIndex(sets || []);
  const warmup = isWarmupSet(set);
  const rp = !!(set && set.rpMini);
  // workStart = první pracovní řádek po zahřívacích (tlustší oddělovač)
  const firstWorkAfterWarm = (sets || []).findIndex((s, i) =>
    !isWarmupSet(s) && (sets || []).slice(0, i).some((x) => isWarmupSet(x)));
  return {
    state: done ? 'done' : idx === activeIdx ? 'active' : 'pending',
    done, active: !done && idx === activeIdx, warmup, rp,
    rpIndex: rp ? (set.rpIndex || 1) : null,
    workStart: idx === firstWorkAfterWarm,
  };
}
function setRowClasses(sets, idx) {
  const st = setRowState(sets, idx);
  const cls = ['rx-set-table-row'];
  if (st.active) cls.push('rx-row-active');
  if (st.done) cls.push('rx-row-done');
  if (st.warmup) cls.push('rx-row-warmup');
  if (st.rp) cls.push('rx-rp-row', 'rx-row-rp');
  if (st.workStart) cls.push('rx-work-start');
  return cls;
}

// Řádky tabulky minule/cíl pro všechny série: pracovní berou kontext
// kouče (setContextRows: typ, cíl, minule, RIR), zahřívací a RP
// mini-řádky se doplní z předpisu série, ať má tabulka všechny řádky.
function setTableRows(sets, ctxRows, opts) {
  const unit = (opts && opts.unit) || 'kg';
  const microSec = (opts && opts.microSec) || 15;
  const byIndex = new Map((ctxRows || []).map((r) => [r.setIndex, r]));
  const lastTxtOf = (idx) => {
    const v = opts && opts.lastByIndex && opts.lastByIndex[idx];
    return v ? `Minule ${v.w ? fmtCsNum(v.w) + '×' : ''}${fmtCsNum(v.r)}` : 'Minule —';
  };
  let workOrdinal = 0;
  return (sets || []).map((set, idx) => {
    const st = setRowState(sets, idx);
    const ctx = byIndex.get(idx) || null;
    const range = (() => {
      const min = parseNum(set.pdfRepsMin), max = parseNum(set.pdfRepsMax);
      const t = parseNum(set.targetReps);
      if (min !== null || max !== null) return rangeTxt(min, max);
      return t !== null ? String(t) : '—';
    })();
    if (st.warmup) {
      const w = parseNum(set.w);
      return {
        setIndex: idx, type: 'warmup', glyph: '○', label: 'Zahřátí',
        targetText: `Cíl ${w !== null && w > 0 ? fmtCsNum(w) + '×' : ''}${range}`,
        lastText: lastTxtOf(idx), rir: null, targetRir: null, hasRir: false,
        // Stejný sloupec RIR jako pracovní řádky (jen statická pilulka:
        // u zahřátí se RIR nevolí), ať se sloupce neposouvají.
        rirSlot: 'RIR –', ...st,
      };
    }
    if (st.rp && set.dropMini) {
      // 3.8.0: drop set – podřádek poslední série, do selhání se sníženou vahou.
      const rest = parseNum(set.restSec) ?? 5;
      const pct = parseNum(set.dropPct);
      return {
        setIndex: idx, type: 'rest-pause', glyph: '▼', label: `DROP ${set.dropIndex || st.rpIndex}`,
        targetText: `Do selhání${pct ? ' · −' + pct + ' %' : ''} · ${rest <= 10 ? 'hned bez pauzy' : 'pak pauza ' + rest + ' s'}`,
        lastText: lastTxtOf(idx), rir: null, targetRir: null, hasRir: false,
        rirSlot: 'RIR 0', microSec, restSec: rest, ...st,
      };
    }
    if (st.rp) {
      // restSec mini-řádku je pauza PO něm: u neposlední mikro-pauza,
      // u poslední plná pauza (v1.4.82: „mikro-pauza 150 s“ z videa
      // byla plná pauza po RP2, ne mikro-pauza — popisek to musí říct).
      const rest = parseNum(set.restSec) ?? microSec;
      const isMicro = rest <= microSec;
      return {
        setIndex: idx, type: 'rest-pause', glyph: '●‖●‖●', label: `RP${st.rpIndex}`,
        targetText: isMicro
          ? `Cíl ${range} · mikro-pauza ${rest} s`
          : `Cíl ${range} · pauza po sérii ${rest} s`,
        lastText: lastTxtOf(idx), rir: null, targetRir: null, hasRir: false,
        // RP mini-série jede do selhání: statická pilulka RIR 0 ve
        // stejném sloupci jako volba RIR pracovních sérií.
        rirSlot: 'RIR 0',
        microSec, restSec: rest, ...st,
      };
    }
    workOrdinal += 1;
    if (ctx) {
      return {
        setIndex: idx, type: ctx.type, glyph: techniqueGlyph(ctx.type),
        label: ctx.type === 'working' ? `SÉRIE ${ctx.ordinal + 1}` : (RX_TYPE_SHORT_K[ctx.type] || ctx.typeLabel || ctx.type),
        targetText: ctx.targetText, lastText: ctx.lastText,
        rir: ctx.rir, targetRir: ctx.targetRir ?? rirTargetOf(set.pdfRir),
        hasRir: true, ...st,
      };
    }
    const w = parseNum(set.w);
    return {
      setIndex: idx, type: 'working', glyph: '●', label: `SÉRIE ${workOrdinal}`,
      targetText: `Cíl ${w !== null && w > 0 ? fmtCsNum(w) + '×' : ''}${range}`,
      lastText: 'Minule —', rir: chosenRirOf(set),
      targetRir: rirTargetOf(set.pdfRir ?? (Array.isArray(set.rir) ? set.rir : null)),
      hasRir: true, ...st,
    };
  });
}
const RX_TYPE_SHORT_K = { top: 'TOP', backoff: 'BACK-OFF', 'rest-pause': 'RP', working: 'SÉRIE' };


// Minule pro zahřívací a RP mini-řádky (kontext kouče pokrývá jen
// pracovní rodiče): poslední trénink téhož cviku, párování podle
// pořadí zahřívací série / RP indexu u stejného pořadí rodiče.
const normHistName = (v) => String(v ?? '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function histNameKeys(S, id, extra) {
  const keys = new Set();
  const add = (v) => { const n = normHistName(v); if (n) keys.add(n); };
  (extra || []).forEach(add);
  add(S?.exAliases?.[id]);
  for (const c of S?.customEx || []) {
    if (c && c.id === id) { add(c.n); add(c.name); add(c.originalName); (c.aliases || []).forEach(add); }
  }
  for (const r of S?.routines || []) {
    const p = r?.pdf?.prescriptions?.[id];
    if (p) add(p.name);
  }
  for (const [name, aid] of Object.entries(S?.pdfPrograms?.exerciseAliases || {})) {
    if (aid === id) add(name);
  }
  const cat = globalThis.OpenGymCatalog;
  const ce = cat && (cat[id] || Object.values(cat).find((x) => x && x.id === id));
  if (ce) { add(ce.n); add(ce.name); (ce.aliases || []).forEach(add); }
  return keys;
}
function lastWarmupRpValues(workouts, entryId, sets, activeId, opts) {
  const out = {};
  const sorted = (workouts || [])
    .filter((w) => w && Array.isArray(w.entries) && w.id !== activeId)
    .map((w) => ({ w, ts: Date.parse(w.d || w.date || '') || 0 }))
    .sort((a, b) => b.ts - a.ts);
  const keys = histNameKeys(opts?.S, entryId, opts?.names);
  let lastEntry = null;
  for (const { w } of sorted) {
    const e = w.entries.find((x) => x && x.id === entryId && Array.isArray(x.sets))
      || w.entries.find((x) => {
        if (!x || !Array.isArray(x.sets) || !keys.size) return false;
        for (const k of histNameKeys(opts?.S, x.id, [x.name, x.originalName, x.n])) {
          if (keys.has(k)) return true;
        }
        return false;
      });
    if (e) { lastEntry = e; break; }
  }
  if (!lastEntry) return out;
  const val = (set) => {
    if (!set || !isSetDone(set)) return null;
    const w = set.sides
      ? Math.max(parseNum(set.sides.L?.w) ?? 0, parseNum(set.sides.R?.w) ?? 0)
      : parseNum(set.w);
    const r = doneRepsOf(set);
    return r !== null ? { w: w > 0 ? w : null, r } : null;
  };
  const lastWarm = lastEntry.sets.filter((x) => isWarmupSet(x));
  let warmIdx = 0;
  (sets || []).forEach((set, idx) => {
    if (isWarmupSet(set)) {
      const v = val(lastWarm[warmIdx++]);
      if (v) out[idx] = v;
    } else if (set && set.rpMini) {
      const parentOrd = (sets || []).slice(0, rpParentIndex(sets, idx))
        .filter((x) => x && !isWarmupSet(x) && !x.rpMini).length;
      const candidates = lastEntry.sets.filter((x) => x && x.rpMini
        && (x.rpIndex || 1) === (set.rpIndex || 1));
      const match = candidates.find((x) => {
        const po = lastEntry.sets.slice(0, rpParentIndex(lastEntry.sets, lastEntry.sets.indexOf(x)))
          .filter((y) => y && !isWarmupSet(y) && !y.rpMini).length;
        return po === parentOrd;
      }) || candidates[0];
      const v = val(match);
      if (v) out[idx] = v;
    }
  });
  return out;
}

// Model docku pauzy: jeden panel pro plnou i mikro-pauzu. Fáze podle
// ringPhase (RP fialová, konec červená/jantar), akce Přeskočit/+15 s
// (u mikro-pauzy kratší než 15 s +15 s nedává smysl, ale prodloužení
// je neškodné a konzistentní; Přeskočit je primární).
function timerDockModel(input) {
  const { left, total, kind, label, finished } = input || {};
  const l = Math.max(0, parseNum(left) ?? 0);
  const t = Math.max(0, parseNum(total) ?? 0);
  if (!kind || (t <= 0 && !finished)) return null;
  const phase = ringPhase(l, t || 1, kind);
  return {
    kind, micro: kind === 'micro',
    label: label || (kind === 'micro' ? 'Mikro-pauza RP1' : 'Pauza'),
    timeText: finished || l <= 0 ? 'Hotovo – další série' : fmtClock(l),
    left: l, total: t, finished: !!finished || l <= 0,
    phase: phase.phase, final: phase.final,
    ringDashoffset: finished || l <= 0 ? 0 : ringDashoffset(l, t || 1),
    barPct: finished || l <= 0 ? 100 : Math.min(100, Math.max(0, (1 - l / (t || 1)) * 100)),
    actions: finished || l <= 0 ? [] : ['skip', 'plus15'],
    skipLabel: 'Přeskočit', plusLabel: '+15 s',
  };
}

// Vlastní klávesnice: čistý stavový automat. field 'w' (váha, desetinná
// čárka, kroky ±2,5/±0,5/±1) nebo 'r' (opakování, celá čísla, krok ±1).
// Hodnota se drží jako text s čárkou; potvrzení vrací číslo a další pole.
// v1.4.82 (video: OPAKOVÁNÍ 585): po otevření klávesnice i po přepnutí
// pole (váha → opakování) je hodnota „čerstvá“ (fresh) jako označený
// text v nativním poli — první číslice ji NAHRADÍ, nepřilepí se za ni
// (5 + stisk 8 = 8, ne 58; další stisk 5 už dá 85 jen vědomým psaním).
// Kroky ± a desetinná čárka naopak pracují s původní hodnotou.
// Stropy číslic: opakování max 2 (99), váha max 3 celá + 2 desetinná,
// takže ani vědomé psaní nevyrobí 585 opakování.
function keypadModel(input) {
  const { field, unit } = input || {};
  const isWeight = field !== 'r';
  return {
    field: isWeight ? 'w' : 'r',
    title: isWeight ? `Váha (${unit || 'kg'})` : 'Opakování',
    decimal: isWeight,
    steps: isWeight
      ? (unit === 'lb' ? [-5, -1, 1, 5] : [-2.5, -0.5, 0.5, 2.5])
      : [-1, 1],
    mainStep: isWeight ? (unit === 'lb' ? 5 : 2.5) : 1,
    keyMinHeight: 56,
    confirmLabel: isWeight ? 'Další: opakování' : 'Hotovo',
    nextField: isWeight ? 'r' : null,
  };
}
function keypadApply(state, action) {
  const model = keypadModel(state || {});
  let text = String((state && state.text) || '').replace('.', ',');
  let fresh = !!(state && state.fresh);
  const value = () => parseNum(text.replace(',', '.'));
  const out = (done) => ({
    text, value: value(), done: !!done,
    nextField: done ? model.nextField : null, fresh,
  });
  if (!action || !action.type) return out(false);
  if (action.type === 'digit') {
    const d = String(action.digit);
    if (!/^[0-9]$/.test(d)) return out(false);
    if (fresh) { text = d; fresh = false; return out(false); }
    if (text === '0') text = d;
    else if (model.decimal) {
      const [intPart, decPart] = text.split(',');
      if (decPart !== undefined) { if (decPart.length < 2) text += d; }
      else if (intPart.replace(/[^0-9]/g, '').length < 3) text += d;
    } else if (text.replace(/[^0-9]/g, '').length < 2) text += d;
  } else if (action.type === 'decimal') {
    fresh = false;
    if (model.decimal && !text.includes(',')) text = (text === '' ? '0' : text) + ',';
  } else if (action.type === 'backspace') {
    fresh = false;
    text = text.slice(0, -1);
  } else if (action.type === 'clear') {
    fresh = false;
    text = '';
  } else if (action.type === 'step') {
    fresh = false;
    const delta = parseNum(action.delta);
    if (delta !== null) {
      const cur = value() ?? 0;
      const cap = model.decimal ? 999.99 : 99;
      const next = Math.min(cap, Math.max(0, Math.round((cur + delta) * 100) / 100));
      text = fmtCsNum(next);
    }
  } else if (action.type === 'confirm') {
    return out(true);
  }
  return out(false);
}

// Panel kouče s „proč“: doporučení + důvod jednou větou. Vychází z
// kontextu aktivní série (minule/cíl) a režimu; připravenost se sem
// nepřidává (patří jen na začátek, řeší workoutAtStart výše).
function coachWhyLine(input) {
  const { mode, last, target, unit, rpMicro, factor } = input || {};
  const u = unit || 'kg';
  const fmt = (x) => (x && parseNum(x.w) !== null
    ? `${fmtCsNum(x.w)}×${parseNum(x.r) !== null ? fmtCsNum(x.r) : '—'}` : null);
  const lastTxt = fmt(last);
  const targetTxt = fmt(target);
  if (mode === 'rp') {
    return {
      headline: `Pokračuj stejnou vahou${targetTxt ? ' ' + targetTxt : ''}`,
      why: `Rest-pause: po mikro-pauze ${rpMicro || 15} s další mini-série do selhání, váha se nemění.`,
    };
  }
  if (mode === 'bo') {
    const pct = factor ? Math.round((1 - factor) * 100) : 20;
    return {
      headline: targetTxt ? `Back-off ${targetTxt} ${u}` : 'Back-off série',
      why: `Lehčí o ${pct} % než top set, víc opakování a konec 1–2 opakování před selháním.`,
    };
  }
  if (lastTxt && targetTxt) {
    const beat = parseNum(last.w) === parseNum(target.w)
      && parseNum(target.r) !== null && parseNum(last.r) !== null
      && parseNum(target.r) > parseNum(last.r);
    return {
      headline: beat ? `Překonej ${lastTxt} → ${targetTxt}` : `Cíl ${targetTxt} ${u}`,
      why: beat
        ? `Minule ${lastTxt}; jedno opakování navíc při stejné váze je progres.`
        : `Minule ${lastTxt}; drž techniku a skonči na RIR 0–1.`,
    };
  }
  if (targetTxt) {
    return {
      headline: `Cíl ${targetTxt} ${u}`,
      why: mode === 'top'
        ? 'Top set: nejtěžší série, kontrolovaná technika, konec na RIR 0–1.'
        : 'Rovné série: stejná váha, přidej opakování proti minule.',
    };
  }
  return { headline: 'Další série', why: 'Drž techniku a skonči podle předpisu (RIR).' };
}

// ---------- Balíček A: připravenost / autoregulace / chytrá pauza ----------
// Čisté funkce žijí v repapex-coach-core.js (RepApexCoach / OpenGymCoachCore);
// HUD je jen volá a zobrazuje. Core se načítá předem, aby byl k dispozici
// hned při prvním zaškrtnutí série; bez něj se funkce tiše přeskočí.
let coachCore = null;
let coachCorePromise = null;

function getCoachCore() {
  if (coachCore) return coachCore;
  const g = (typeof window !== 'undefined' && (window.OpenGymCoachCore || window.RepApexCoach)) || null;
  if (g) coachCore = g;
  return coachCore;
}

// Coach settings live in S.repapexCoach.settings (additive; missing
// = on, so old saved state keeps today's behaviour).
function coachSettingOn(S, key) {
  const core = getCoachCore();
  if (core?.coachSettings) return core.coachSettings(S)[key] !== false;
  return S?.repapexCoach?.settings?.[key] !== false;
}

// ---------- v1.4.81: sbalitelné informační bloky obrazovky cviku ----------
// Stav žije aditivně v S.repapexCoach.collapsed (součást datového
// blobu, takže přežije zálohu/obnovu i snapshoty) a platí stejně pro
// všechny cviky. Chybějící/neplatná hodnota = sbaleno (podrobné texty
// nesmí zakrývat série); rozbaleno je jen výslovné false.
const RX_COLLAPSE_KEYS = ['coach', 'readiness', 'setup', 'photo', 'guide'];
// 3.5.8: Provedení, nastavení stroje a foto se otevírají jen pro aktuální cvik.
// Po přechodu na jiný cvik (nebo nový trénink) jsou zase zavřené, aby nezakrývaly série.
const RX_PER_ENTRY_KEYS = ['guide', 'setup', 'photo'];
const rxOpenForEntry = {};
function rxEntryKey(S) {
  const A = S?.active;
  if (!A) return '';
  const cur = Number(A.cur) || 0;
  return (A.id || '') + ':' + cur + ':' + (A.entries?.[cur]?.id || '');
}
function isBlockCollapsed(S, key) {
  if (!RX_COLLAPSE_KEYS.includes(key)) return false;
  if (RX_PER_ENTRY_KEYS.includes(key)) return rxOpenForEntry[key] !== rxEntryKey(S);
  return S?.repapexCoach?.collapsed?.[key] !== false;
}
function collapsedStateOf(S) {
  const out = {};
  for (const key of RX_COLLAPSE_KEYS) out[key] = isBlockCollapsed(S, key);
  return out;
}
// Přepne blok v předaném (draft) stavu; vrací nový stav sbalení,
// nebo null, když zápis není bezpečný (poškozený repapexCoach se
// nepřepisuje, aby se neztratila ostatní data kouče).
function toggleCollapsedBlock(S, key) {
  if (!S || typeof S !== 'object' || !RX_COLLAPSE_KEYS.includes(key)) return null;
  if (RX_PER_ENTRY_KEYS.includes(key)) {
    const k = rxEntryKey(S);
    rxOpenForEntry[key] = rxOpenForEntry[key] === k ? null : k;
    return rxOpenForEntry[key] !== k;
  }
  if (S.repapexCoach !== undefined
    && (typeof S.repapexCoach !== 'object' || S.repapexCoach === null
      || Array.isArray(S.repapexCoach))) return null;
  S.repapexCoach = S.repapexCoach || {};
  const raw = S.repapexCoach.collapsed;
  const prev = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const next = !isBlockCollapsed(S, key);
  S.repapexCoach.collapsed = { ...prev, [key]: next };
  return next;
}
function collapseArrow(collapsed) { return collapsed ? '▸' : '▾'; }
// Hlavička bloku: celé tlačítko min. 44 px, šipka ▸/▾, aria-expanded.
// labelHtml skládá volající (texty escapuje escHtml).
function collapseHeaderHtml(key, labelHtml, collapsed, extraCls) {
  return `<button type="button" class="rx-collapse-head${extraCls ? ' ' + extraCls : ''}"`
    + ` data-rx-collapse="${key}" aria-expanded="${!collapsed}"`
    + ` aria-controls="rx-collapse-${key}">`
    + `<span class="rx-collapse-label">${labelHtml}</span>`
    + `<span class="rx-collapse-arrow" aria-hidden="true">${collapseArrow(collapsed)}</span></button>`;
}
// Tělo zůstává v DOM i sbalené (hidden), takže přepnutí je jen změna
// atributů na místě — žádné innerHTML překreslení panelu během pauzy
// a žádná akce se neztratí, po rozbalení je hned dostupná.
function collapsibleBlockHtml(key, labelHtml, bodyHtml, collapsed, extraCls) {
  return `<section class="rx-collapse${extraCls ? ' ' + extraCls : ''} ${collapsed ? 'is-collapsed' : 'is-expanded'}" data-rx-block="${key}">`
    + collapseHeaderHtml(key, labelHtml, collapsed)
    + `<div class="rx-collapse-body" id="rx-collapse-${key}"${collapsed ? ' hidden' : ''}>${bodyHtml}</div></section>`;
}
// Koučův panel: hlavičkou je řádek badge + hodnota (klepnutí sbalí/
// rozbalí podrobnosti), tlačítko Použít je sourozenec hlavičky a
// zůstává viditelné i po sbalení.
function coachPanelHtml(opts) {
  const { badgeCls, badgeTxt, valTxt, detailTxt, bodyHtml, collapsed } = opts;
  return `<section class="rx-collapse rx-coach-block ${collapsed ? 'is-collapsed' : 'is-expanded'}" data-rx-block="coach">`
    + '<div class="rx-inline-coach-row">'
    + `<button type="button" class="rx-collapse-head rx-coach-head" data-rx-collapse="coach"`
    + ` aria-expanded="${!collapsed}" aria-controls="rx-collapse-coach">`
    + `<span class="rx-badge ${badgeCls}">${escHtml(badgeTxt)}</span>`
    + `<span class="rx-val" title="${escHtml(detailTxt)}" aria-label="${escHtml(valTxt)}, ${escHtml(detailTxt)}">${escHtml(valTxt)}</span>`
    + `<span class="rx-collapse-arrow" aria-hidden="true">${collapseArrow(collapsed)}</span></button>`
    + '<button type="button" class="rx-btn" data-hud-apply="1">Použít</button></div>'
    + `<div class="rx-collapse-body" id="rx-collapse-coach"${collapsed ? ' hidden' : ''}>${bodyHtml}</div></section>`;
}
// Podpis panelu pro sig guard: stav sbalení se z podpisu vynechává,
// takže samotné sbalení/rozbalení nikdy nevyvolá innerHTML rebuild
// (důležité během pauzy); DOM přepne obsluha klepnutí na místě a
// syncCollapsedDom níže srovná případný vnější rozdíl (obnova zálohy).
function panelStaticSig(html, micro) {
  return String(html || '')
    .replace(micro || '\u0000', '')
    .replace(/aria-expanded="(?:true|false)"/g, 'aria-expanded="*"')
    .replace(/\bis-(?:collapsed|expanded)\b/g, 'is-*')
    .replace(/(<span class="rx-collapse-arrow" aria-hidden="true">)[▸▾](<\/span>)/g, '$1*$2')
    .replace(/(<div class="rx-collapse-body" id="rx-collapse-[^"]+") hidden>/g, '$1>')
    .replace(/<details class="rx-guide[^"]*"[^>]*>/g, '<details class="rx-guide">');
}

function ensureCoachCore() {
  const existing = getCoachCore();
  if (existing) return Promise.resolve(existing);
  if (!coachCorePromise) {
    coachCorePromise = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = new URL('./repapex-coach-core.js', document.baseURI).href;
      s.onload = () => resolve(getCoachCore());
      s.onerror = () => { coachCorePromise = null; resolve(null); };
      document.head.append(s);
    });
  }
  return coachCorePromise;
}

function setRepsOf(set) {
  if (!set) return null;
  if (set.sides) {
    if (!isSetDone(set)) return null;
    const reps = ['L', 'R'].map((side) => parseNum(set.sides[side]?.r)).filter((r) => r !== null && r > 0);
    return reps.length === 2 ? Math.min(...reps) : null;
  }
  const r = parseNum(set.r);
  return r !== null && r > 0 ? r : null;
}

function repsRangeOf(set, entry, ctx) {
  let min = parseNum(set?.pdfRepsMin);
  let max = parseNum(set?.pdfRepsMax);
  if (min === null && max === null) {
    const t = parseNum(set?.targetReps);
    if (t !== null) { min = t; max = t; }
  }
  if (min === null && max === null && ctx && ctx.entry === entry) {
    const row = ctx.prescription?.rows?.[set?.pdfRow];
    min = parseNum(row?.repsMin); max = parseNum(row?.repsMax);
  }
  if (min === null && max === null && ctx && ctx.entry === entry && Array.isArray(ctx.hybridMeta?.sets)) {
    const workIdx = (entry.sets || []).filter((s) => !isWarmupSet(s) && !s.rpMini).indexOf(set);
    const ms = ctx.hybridMeta.sets[workIdx];
    min = parseNum(ms?.min); max = parseNum(ms?.max);
  }
  if (min === null && max === null) {
    min = parseNum(entry?.target?.repsMin); max = parseNum(entry?.target?.reps);
  }
  if (min !== null && max === null) max = min;
  if (max !== null && min === null) min = max;
  return { min, max };
}

function updateActiveEntry(entryIdx, mutator) {
  try {
    const store = window.OpenGymHybridRuntime?.store;
    store?.getState?.().update((S) => {
      const e = S.active?.entries?.[entryIdx];
      if (e) mutator(e, S);
    });
    store?.getState?.().saveNow?.();
  } catch {}
}

function updateActiveSet(entryIdx, setIdx, mutator) {
  updateActiveEntry(entryIdx, (e) => {
    const s = e.sets?.[setIdx];
    if (s) mutator(s);
  });
}

// Základní (před editací) váhy zahřívacích sérií a top váha v okamžiku
// dokončení zahřátí — pro detekci ručně snížené váhy a proti opakovanému
// návrhu po ruční úpravě top váhy. Klíč: activeId:entryIdx:setIdx.
const warmupBaseline = new Map();
const autoregBaseTop = new Map();
let trackedActiveId = null;

function captureWarmupBaselines(active) {
  if (!active || !Array.isArray(active.entries)) return;
  if (trackedActiveId !== active.id) {
    trackedActiveId = active.id;
    warmupBaseline.clear();
    autoregBaseTop.clear();
  }
  active.entries.forEach((entry, ei) => {
    (entry.sets || []).forEach((set, si) => {
      if (!isWarmupSet(set) || isSetDone(set)) return;
      const key = setKeyOf(active, entry, set, si);
      if (warmupBaseline.has(key)) return;
      const w = setWeightOf(set, null);
      if (w > 0) warmupBaseline.set(key, w);
    });
  });
}

let readinessCache = { sig: null, value: null };
function readinessNow(S) {
  const core = getCoachCore();
  if (!core?.readiness || !S) return null;
  const workouts = S.workouts || [];
  const sig = [workouts.length, workouts[workouts.length - 1]?.id || '', new Date().toDateString()].join('|');
  if (readinessCache.sig === sig) return readinessCache.value;
  const value = core.readiness(S, { now: Date.now() });
  readinessCache = { sig, value };
  return value;
}

// Návrh autoregulace pro aktuální cvik: až po dokončení všech
// předepsaných zahřívacích sérií a před první pracovní sérií.
// Nikdy se neaplikuje sám — vrací data pro tlačítko Použít.
function autoregProposal(ctx, topModel, topW, workModels) {
  const core = getCoachCore();
  if (!core?.warmupAutoregulation || !ctx || !(topW > 0)) return null;
  if (!coachSettingOn(ctx.S, 'autoregulation')) return null;
  const { entry, entryIdx } = ctx;
  const sets = entry.sets || [];
  const warmIdx = sets.map((s, i) => (isWarmupSet(s) ? i : -1)).filter((i) => i >= 0);
  if (!warmIdx.length) return null;
  if (!warmIdx.every((i) => isSetDone(sets[i]))) return null;
  if (workModels.some((m) => isSetDone(m.set))) return null;
  if (entry.rxAutoreg?.applied || entry.rxAutoreg?.dismissed) return null;
  const key = entryKeyOf(ctx.S.active, entry);
  if (!autoregBaseTop.has(key)) autoregBaseTop.set(key, topW);
  const baseTop = autoregBaseTop.get(key);
  if (Math.abs(topW - baseTop) > 1e-9) return null; // top váha už ručně upravena
  const warmups = warmIdx.map((i) => {
    const s = sets[i];
    const row = ctx.prescription?.rows?.[s.pdfRow];
    const range = repsRangeOf(s, entry, ctx);
    const w = setWeightOf(s, null);
    return {
      done: true,
      reps: setRepsOf(s),
      targetReps: range.max ?? range.min,
      weight: w > 0 ? w : null,
      prescribedWeight: parseNum(row?.weight) ?? warmupBaseline.get(setKeyOf(ctx.S.active, entry, s, i)) ?? null,
    };
  });
  // Thresholds scale with the load inside the core (balíček B).
  return core.warmupAutoregulation({
    topWeight: baseTop, warmups,
    step: weightStepFor(ctx.unit),
    unit: ctx.unit,
  });
}

function applyAutoreg() {
  const ctx = getActiveContext();
  if (!ctx) return false;
  const rec = computeActiveHudState();
  const prop = rec?.autoreg;
  if (!prop) return false;
  const models = getRowModels(ctx.entry, ctx.entryIdx, ctx.S.active.entries);
  const model = models.find((m) => m.setIndex === rec.autoregTopSetIndex);
  if (!model || !model.wInputs.length) return false;
  for (const input of model.wInputs) setNativeInputValue(input, prop.toWeight);
  updateActiveEntry(ctx.entryIdx, (e) => {
    e.rxAutoreg = { applied: true, fromWeight: prop.fromWeight, toWeight: prop.toWeight, direction: prop.direction, at: Date.now() };
  });
  return true;
}

function dismissAutoreg() {
  const ctx = getActiveContext();
  if (!ctx) return;
  updateActiveEntry(ctx.entryIdx, (e) => { e.rxAutoreg = { dismissed: true, at: Date.now() }; });
  scheduleRender();
}

// Chytrá pauza: upravenou pauzu zapíše do set.restSec (čte ji nativní
// časovač), předepsanou si drží v set.rxRestBase pro přepočet po
// odškrtnutí. RP mikro-pauzy a pauzy po zahřátí nechává být.
function applySmartRest(doneInfo) {
  const core = getCoachCore();
  if (!core?.smartRest || !doneInfo) return null;
  if (!coachSettingOn(getStoreState(), 'smartRest')) return null;
  const { entry, entryIdx, set, setIdx } = doneInfo;
  if (!set || isWarmupSet(set)) return null;
  const sets = entry.sets || [];
  const rest = restKindForSet(set, sets);
  if (!rest || rest.kind === 'micro') return null;
  const ctx = getActiveContext();
  let reps = null;
  let rangeSet = set;
  if (set.rpMini) {
    // Po poslední minisérii následuje plná pauza; obtížnost určuje
    // součet celého rest-pause bloku proti cíli hlavní série.
    const parent = sets[set.rpOf];
    if (!parent) return null;
    rangeSet = parent;
    const parentReps = setRepsOf(parent);
    if (parentReps === null) return null;
    reps = parentReps + sets
      .filter((s) => s && s.rpMini && s.rpOf === set.rpOf)
      .reduce((sum, s) => sum + (setRepsOf(s) || 0), 0);
  } else {
    reps = setRepsOf(set);
    if (reps === null) return null;
  }
  const range = repsRangeOf(rangeSet, entry, ctx && ctx.entry === entry ? ctx : null);
  const base = parseNum(set.pdfRestSec) ?? parseNum(set.rxRestBase) ?? parseNum(set.restSec)
    ?? parseNum(entry.target?.restSec) ?? parseNum(ctx?.config?.restSec);
  if (base === null || base <= 0) return null;
  // A set taken to failure never earns a shorter rest: rest-pause
  // block, RIR 0 or RPE 10 on the set / prescription row.
  const row = ctx && ctx.entry === entry ? ctx.prescription?.rows?.[rangeSet.pdfRow] : null;
  const rirRaw = rangeSet.rir ?? rangeSet.pdfRir ?? row?.rir;
  const rir = Array.isArray(rirRaw) ? parseNum(rirRaw[0]) : parseNum(rirRaw);
  const rpe = parseNum(rangeSet.rpe ?? rangeSet.pdfRpe ?? row?.rpe);
  const hasRpMinis = sets.some((x) => x && x.rpMini && rpParentIndex(sets, sets.indexOf(x)) === sets.indexOf(rangeSet));
  const smart = core.smartRest({
    restSec: base, reps, repsMin: range.min, repsMax: range.max,
    toFailure: !!set.rpMini || hasRpMinis || rangeSet.failure === true,
    rir, rpe,
  });
  if (!smart) return null;
  updateActiveSet(entryIdx, setIdx, (s) => {
    s.rxRestBase = base;
    s.restSec = smart.restSec;
    s.rxRestNote = smart.changed ? smart.reason : null;
    s.rxRestReps = reps;
  });
  if (smart.changed) setTimeout(() => syncNativeTimer(entryIdx, base, smart.restSec), 420);
  return { ...smart, reps };
}

function restoreSmartRest(entryIdx, setIdx) {
  const cur = getStoreState()?.active?.entries?.[entryIdx]?.sets?.[setIdx];
  if (!cur || (parseNum(cur.rxRestBase) === null && !cur.rxRestNote)) return;
  updateActiveSet(entryIdx, setIdx, (s) => {
    if (parseNum(s.rxRestBase) !== null) s.restSec = s.rxRestBase;
    s.rxRestNote = null;
    s.rxRestReps = null;
  });
}

// Když nativní časovač stihl nastartovat s předepsanou pauzou, srovná
// ho na upravenou délku (stejný začátek, nový konec). Pauzu po kole
// supersérie (jiná celková délka) nechává být.
async function syncNativeTimer(entryIdx, baseSec, newSec) {
  const ui = await getUiStore();
  if (ui) window.__rxUiStore = ui;
  const t = nativeTimer();
  if (!t || t.ready || t.forIdx !== entryIdx) return;
  if (Math.abs((t.total || 0) - newSec) <= 2) return;
  if (Math.abs((t.total || 0) - baseSec) > 2) return;
  const next = { ...t, total: newSec };
  if (t.paused) next.left = Math.max(0, (t.left || 0) + (newSec - t.total));
  else next.endsAt = ((t.endsAt || Date.now()) - (t.total || 0) * 1000) + newSec * 1000;
  try { ui?.setState?.({ timer: next }); } catch {}
  if (microState && microState.entryIdx === entryIdx && !microState.finished) {
    microState.native = true;
    microState.total = newSec;
    if (next.endsAt) microState.endsAt = next.endsAt;
    updateMicroChip();
  }
}

// ---------- store access ----------
function getStoreState() {
  try {
    return window.OpenGymHybridRuntime?.store?.getState?.()?.S || null;
  } catch {
    return null;
  }
}

function getGlobalBackoffRatio() {
  try {
    const v = parseFloat(localStorage.getItem('repapex_backoff_pct'));
    return Number.isFinite(v) && v >= 0.5 && v <= 0.99 ? v : 0.87;
  } catch {
    return 0.87;
  }
}

function contextForEntry(S, entry, entryIdx) {
  if (!S?.active || !entry) return null;
  const routine = (S.routines || []).find((r) => r.id === entry.rid) || null;
  const config = (routine?.ex || []).find((e) => e.id === entry.id) || (entry.pdfOriginId ? (routine?.ex || []).find((e) => e.id === entry.pdfOriginId) : null) || null;
  const hybridMeta = routine?.hybrid?.version === 1 ? routine.hybridExercise?.[entry.id] || entry.pdfSwapMeta || null : null;
  const prescription = routine?.pdf?.prescriptions?.[entry.id] || (entry.pdfOriginId ? routine?.pdf?.prescriptions?.[entry.pdfOriginId] : null) || null;
  return { S, entry, entryIdx: Number.isInteger(entryIdx) ? entryIdx : S.active.entries.indexOf(entry), routine, config, hybridMeta, prescription, unit: S.unit || 'kg' };
}

function getActiveContext() {
  const S = getStoreState();
  if (!S?.active || !Array.isArray(S.active.entries)) return null;
  const cur = Number.isInteger(S.active.cur) ? S.active.cur : 0;
  const entry = S.active.entries[cur] || S.active.entries[0];
  return contextForEntry(S, entry, S.active.entries.indexOf(entry));
}

// ---------- DOM row mapping (F2) ----------
// Inputs are grouped by their row container (nearest ancestor holding a
// checkbox), in document order, and paired with entry.sets by index. Warmup
// sets keep their slots, so work-set indexes never shift. Sides sets expose
// [Lw, Lr, Rw, Rr]; plain sets [w, r].
function isVisible(el) {
  return !!el && el.getClientRects().length > 0;
}

function cardKeyOf(container) {
  if (!container) return null;
  const card = container.closest('.card, .workout-swipe-card');
  if (card) return card;
  const ss = container.closest('.ss-card');
  if (ss) {
    // Superset: each exercise is a branch inside the shared ss-card.
    let node = container;
    while (node && node.parentElement && node.parentElement !== ss) node = node.parentElement;
    return node || ss;
  }
  return container.parentElement || container;
}

function getRowModels(entry, entryIdx, entries) {
  const inputs = Array.from(
    document.querySelectorAll('#root input[type="number"], #root input[inputmode="decimal"], #root input[inputmode="numeric"]')
  ).filter((el) => isVisible(el) && !el.closest('#repapex-core-layer, #repapex-inline-coach')
    // Vstupy shazování/bloků (.subrow) nejsou řádky sérií: jejich
    // skupina navíc dřív rozbila párování celé karty (počet skupin
    // neseděl na počet sérií a proužky z karty zmizely). Swipe
    // náhled sousedního cviku je inertní kopie, ne obsluhovaná karta.
    && !el.closest('.subrow, .workout-swipe-preview'));

  const groups = [];
  const byContainer = new Map();
  for (const input of inputs) {
    let node = input.parentElement;
    let container = null;
    for (let depth = 0; node && depth < 6; depth++, node = node.parentElement) {
      if (node.querySelector(':scope input[type="checkbox"], :scope button[role="checkbox"], :scope [aria-checked]')) {
        container = node;
        break;
      }
    }
    const key = container || input;
    if (!byContainer.has(key)) {
      const g = { container, inputs: [] };
      byContainer.set(key, g);
      groups.push(g);
    }
    byContainer.get(key).inputs.push(input);
  }

  const sets = entry?.sets || [];
  // Balíček A: anchor rows to the current exercise's card. Pairing by order
  // across the whole #root could write into a foreign exercise (superset).
  const partitions = [];
  const byCard = new Map();
  for (const g of groups) {
    const card = cardKeyOf(g.container || g.inputs[0]);
    if (!byCard.has(card)) { const part = []; byCard.set(card, part); partitions.push(part); }
    byCard.get(card).push(g);
  }
  const occurrenceRank = Array.isArray(entries)
    ? entries.filter((e) => e && (e.sets || []).length === sets.length).indexOf(entry)
    : 0;
  // Superset i seznam cviků nesou data-exidx přímo na větvi cviku
  // (.ss-ex / .wl-unit): to je přesná identita karty a má přednost
  // před odhadem podle počtu řádků, který u dvou stejně dlouhých
  // karet supersérie uměl vybrat tu druhou.
  const labelledIdx = partitions.findIndex((part) => {
    const el = part[0]?.container || part[0]?.inputs[0];
    const host = el?.closest?.('[data-exidx]');
    return host && Number(host.dataset.exidx) === entryIdx;
  });
  const partIdx = labelledIdx >= 0 ? labelledIdx : selectCardPartition(partitions.map((part) => part.length), {
    entryIdx, entriesCount: Array.isArray(entries) ? entries.length : null,
    setCount: sets.length, occurrenceRank,
  });
  const cardGroups = partIdx >= 0 ? partitions[partIdx] : [];
  const models = [];
  if (cardGroups.length === sets.length) {
    sets.forEach((set, i) => {
      const g = cardGroups[i];
      const sides = !!set.sides;
      models.push({
        set,
        setIndex: i,
        container: g.container || g.inputs[0]?.closest('.setrow') || null,
        wInputs: sides ? [g.inputs[0], g.inputs[2]].filter(Boolean) : [g.inputs[0]].filter(Boolean),
        rInputs: sides ? [g.inputs[1], g.inputs[3]].filter(Boolean) : [g.inputs[1]].filter(Boolean),
      });
    });
    return models;
  }
  // Warm-up rows may be collapsed (inputs not visible): if the card shows
  // exactly the working rows, pair those and leave warm-ups input-less.
  const workIdx = sets.map((set, i) => (isWarmupSet(set) ? -1 : i)).filter((i) => i >= 0);
  if (cardGroups.length && cardGroups.length === workIdx.length) {
    const byIndex = new Map(workIdx.map((setIdx, k) => [setIdx, cardGroups[k]]));
    return sets.map((set, i) => {
      const g = byIndex.get(i);
      if (!g) return { set, setIndex: i, container: null, wInputs: [], rInputs: [] };
      const sides = !!set.sides;
      return {
        set, setIndex: i,
        container: g.container || g.inputs[0]?.closest('.setrow') || null,
        wInputs: sides ? [g.inputs[0], g.inputs[2]].filter(Boolean) : [g.inputs[0]].filter(Boolean),
        rInputs: sides ? [g.inputs[1], g.inputs[3]].filter(Boolean) : [g.inputs[1]].filter(Boolean),
      };
    });
  }
  // Ambiguous or mismatched card: expose no inputs, so nothing can be
  // written into a foreign exercise. The panel still shows data values.
  return sets.map((set, i) => ({ set, setIndex: i, container: null, wInputs: [], rInputs: [] }));
}

function setWeightOf(set, model) {
  const fromData = set?.sides
    ? Math.max(parseNum(set.sides.L?.w) ?? 0, parseNum(set.sides.R?.w) ?? 0)
    : parseNum(set?.w);
  if (fromData !== null && fromData > 0) return fromData;
  const fromInput = parseNum(model?.wInputs?.[0]?.value);
  return fromInput !== null && fromInput > 0 ? fromInput : 0;
}

function rangeTxt(min, max) {
  if (min == null && max == null) return '';
  if (min != null && max != null) return min === max ? String(min) : `${min}–${max}`;
  return String(max ?? min);
}

function schemeChips(ctx, models) {
  const chips = [];
  const rows = ctx.prescription?.rows || null;
  const warmCount = rows
    ? rows.filter((r) => r.kind === 'warmup').length
    : (ctx.entry.sets || []).filter((s) => isWarmupSet(s)).length;
  if (warmCount > 0) chips.push({ cls: 'is-warm', txt: `Zahřátí ×${warmCount}` });
  if (rows) {
    const work = rows.filter((r) => r.kind === 'working');
    const top = work.find((r) => r.role === 'top');
    const backs = work.filter((r) => r.role === 'backoff');
    if (top) chips.push({ cls: 'is-top', txt: `▲ TOP ${rangeTxt(top.repsMin, top.repsMax)}`.trim() });
    if (backs.length) {
      const f = backs[0].weightFromTopSetFactor ?? ctx.prescription.backoffFactor;
      chips.push({ cls: 'is-bo', txt: f ? `BACK-OFF −${Math.round((1 - f) * 100)} %` : `BACK-OFF ${rangeTxt(backs[0].repsMin, backs[0].repsMax)}`.trim() });
    }
    if (!top && !backs.length && work.length) {
      const ranges = [...new Set(work.map((r) => rangeTxt(r.repsMin, r.repsMax)))];
      chips.push({ cls: 'is-straight', txt: `${work.length}× ${ranges.join(' / ')}`.trim() });
    }
    const rp = ctx.prescription.restPause;
    if (rp?.blocks?.length) rp.blocks.forEach((b, k) => chips.push({ cls: 'is-rp', txt: `RP${k + 1} ${b.r} · ${rp.microRestSec} s` }));
  } else {
    const parents = (models || []).filter((m) => !isWarmupSet(m.set) && !m.set.rpMini);
    if (parents.length) chips.push({ cls: 'is-straight', txt: `${parents.length}× pracovní` });
    const minis = (models || []).filter((m) => m.set.rpMini);
    minis.forEach((m, k) => chips.push({ cls: 'is-rp', txt: m.set.dropMini ? `Drop ${m.set.dropIndex || k + 1} −${m.set.dropPct || 20} %` : `RP${k + 1} ${m.set.targetReps ?? ''} · ${m.set.restSec ?? 15} s`.trim() }));
  }
  return chips;
}

function computeActiveHudState() {
  const ctx = getActiveContext();
  if (!ctx) return null;
  const { entry, entryIdx, config, hybridMeta, prescription, unit } = ctx;
  const models = getRowModels(entry, entryIdx, ctx.S.active.entries);
  const allWork = models.filter((m) => !isWarmupSet(m.set));
  const workModels = allWork.filter((m) => !m.set.rpMini);
  if (!workModels.length) return null;

  const { useBackoff, topIndex, roles } = backoffFromData(workModels.map((m) => m.set), config, hybridMeta);
  const topModel = workModels[topIndex];
  const topW = setWeightOf(topModel.set, topModel);
  const topR = targetRepsOf(topModel.set, entry) ?? parseNum(topModel.rInputs?.[0]?.value);
  const chips = schemeChips(ctx, models);
  const rpMicro = prescription?.restPause?.microRestSec ?? allWork.find((m) => m.set.rpMini)?.set.restSec ?? null;
  const readiness = workoutAtStart(ctx.S.active) ? readinessNow(ctx.S) : null;
  const autoreg = autoregProposal(ctx, topModel, topW, workModels);

  const isDone = (m) => isSetDone(m.set);
  const activeAny = allWork.find((m) => !isDone(m)) || allWork[allWork.length - 1];
  if (activeAny?.set.rpMini) {
    const parent = workModels.find((m) => m.setIndex === activeAny.set.rpOf) || workModels[workModels.length - 1];
    const pw = setWeightOf(parent.set, parent);
    const miniW = setWeightOf(activeAny.set, activeAny);
    return {
      mode: 'rp',
      badgeTxt: `●‖●‖● RP${activeAny.set.rpIndex || 1}`,
      setIndex: activeAny.setIndex,
      entryIdx,
      w: miniW > 0 ? miniW : pw,
      r: parseNum(activeAny.set.targetReps) ?? targetRepsOf(activeAny.set, entry),
      unit,
      e1rm: calcE1RM(pw > 0 ? pw : miniW, topR),
      chips,
      rpMicro,
      models,
      readiness,
      autoreg: null,
      autoregTopSetIndex: topModel.setIndex,
    };
  }

  let activeIdx = workModels.findIndex((m) => !isDone(m));
  if (activeIdx < 0) activeIdx = workModels.length - 1;
  const active = workModels[activeIdx];
  const curW = setWeightOf(active.set, active);
  const curTargetR = targetRepsOf(active.set, entry);

  if (!useBackoff || activeIdx === topIndex) {
    const w = useBackoff ? topW : (topW > 0 ? topW : curW);
    const r = activeIdx === topIndex ? topR : curTargetR;
    return {
      mode: useBackoff ? 'top' : 'straight',
      badgeTxt: useBackoff ? '▲ TOP SET' : `SÉRIE ${activeIdx + 1}/${workModels.length}`,
      setIndex: active.setIndex,
      entryIdx,
      w,
      r,
      unit,
      e1rm: calcE1RM(w, r),
      chips,
      rpMicro,
      models,
      readiness,
      autoreg,
      autoregTopSetIndex: topModel.setIndex,
    };
  }

  const factor = backoffFactorFromData(active.set, prescription, getGlobalBackoffRatio());
  const w = topW > 0 ? roundToStep(topW * factor, unit, topW) : curW;
  return {
    mode: 'bo',
    badgeTxt: `BACK-OFF −${Math.round((1 - factor) * 100)} %`,
    setIndex: active.setIndex,
    entryIdx,
    w,
    r: curTargetR,
    unit,
    factor,
    e1rm: calcE1RM(topW > 0 ? topW : w, topR),
    chips,
    rpMicro,
    models,
    readiness,
    autoreg: null,
    autoregTopSetIndex: topModel.setIndex,
  };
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

// F4: fill only empty fields; overwriting a user value needs confirmation.
function applyRecommendation() {
  const ctx = getActiveContext();
  if (!ctx) return false;
  const rec = computeActiveHudState(); // recomputed at click time, never stale
  if (!rec) return false;
  const models = getRowModels(ctx.entry, ctx.entryIdx, ctx.S.active.entries);
  const model = models.find((m) => m.setIndex === rec.setIndex);
  if (!model) return false;

  const writes = [];
  if (rec.w > 0) {
    for (const input of model.wInputs) {
      const cur = parseNum(input.value);
      if (cur === null) writes.push([input, rec.w]);
      else if (cur !== rec.w) writes.push([input, rec.w, `váhu ${cur} → ${rec.w} ${rec.unit}`]);
    }
  }
  if (rec.r !== null && rec.r > 0) {
    for (const input of model.rInputs) {
      const cur = parseNum(input.value);
      if (cur === null) writes.push([input, rec.r]);
      else if (cur !== rec.r) writes.push([input, rec.r, `opakování ${cur} → ${rec.r}`]);
    }
  }
  const overwrites = writes.filter((w) => w[2]);
  if (overwrites.length) {
    const what = overwrites.map((w) => w[2]).join(', ');
    // 3.5.8: vlastní dialog místo window.confirm (asynchronní, zápis až po potvrzení).
    if (window.RepApexDialog) {
      window.RepApexDialog.confirm('Přepsat zapsané hodnoty?', `Doporučení z panelu změní ${what}.`, { ok: 'Přepsat', cancel: 'Nechat' })
        .then((ok) => { if (!ok) return; for (const [input, value] of writes) setNativeInputValue(input, value); scheduleRender(); });
      return false;
    }
    if (!window.confirm(`Přepsat vyplněné hodnoty (${what}) doporučením z panelu?`)) return false;
  }
  for (const [input, value] of writes) setNativeInputValue(input, value);
  return writes.length > 0;
}

// ---------- micro-pause countdown ----------
// The native rest timer starts by itself after a set is checked and reads
// set.restSec, so for RP sets it already counts the micro-pause. The HUD
// only makes that visible inside the exercise card: a labelled chip synced
// to the native timer (useUI store). If the native timer did not start
// (e.g. superset round not finished yet), the chip counts on its own and
// beeps/vibrates at the end. Un-checking the set or checking the next one
// cancels/replaces the countdown.
let microState = null; // {key, entryIdx, setIdx, kind, label, total, endsAt, native, finished}
let microInterval = null;
let prevDoneMap = new Map();
let uiStorePromise = null;

function getUiStore() {
  if (!uiStorePromise) {
    uiStorePromise = import(new URL('./assets/useUI-DzNhKiG-.js', document.baseURI).href)
      .then((m) => m.t || m.default || null)
      .catch(() => null);
  }
  return uiStorePromise;
}

function nativeTimer() {
  try {
    return window.__rxUiStore?.getState?.()?.timer || null;
  } catch {
    return null;
  }
}

function fmtClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function microLeft() {
  if (!microState) return 0;
  if (microState.native) {
    const t = nativeTimer();
    if (t && !t.ready) return t.paused ? Math.max(0, t.left || 0) : Math.max(0, (t.endsAt - Date.now()) / 1000);
    if (t?.ready) return 0;
  }
  return Math.max(0, (microState.endsAt - Date.now()) / 1000);
}

function microTotal() {
  if (!microState) return 0;
  if (microState.native) {
    const t = nativeTimer();
    if (t && t.total > 0) return t.total;
  }
  return microState.total;
}

function speakCs(text) {
  // Balíček F: nativní RestAlert.speak bundle neexportuje (ut v useUI
  // chunku není v exportech), takže TTS hlášení jede přes Web Speech
  // jako záloha; nativní časovač mezitím zvoní/vibruje sám.
  try {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') return false;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'cs-CZ';
    window.speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}

function beepMicro(kind) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      const ctx = beepMicro.ctx || (beepMicro.ctx = new Ctx());
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      [0, 0.22].forEach((off) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + off);
        gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + off + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + off + 0.16);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + off); osc.stop(ctx.currentTime + off + 0.2);
      });
    }
  } catch {}
  try { navigator.vibrate?.(kind === 'micro' ? [80, 40, 80, 40, 180] : [140, 60, 140]); } catch {}
}

function stopMicroInterval() {
  if (microInterval) { clearInterval(microInterval); microInterval = null; }
}

function clearMicro() {
  microState = null;
  stopMicroInterval();
}

function updateMicroChip() {
  const chip = document.getElementById('rx-micro');
  if (!chip || !microState) return;
  const left = microLeft();
  const total = microTotal() || microState.total || 1;
  const timeEl = chip.querySelector('.rx-micro-time');
  const barEl = chip.querySelector('.rx-micro-bar-fill');
  // Prstenec se váže na endsAt: microLeft() čte nativní timer.endsAt
  // (po adopci), jinak microState.endsAt — viz data-rxa-ends-at na čipu.
  const ringEl = chip.querySelector('.rxa-ring-fg');
  const endsAt = microState.native ? (nativeTimer()?.endsAt ?? microState.endsAt) : microState.endsAt;
  chip.dataset.rxaEndsAt = String(endsAt);
  chip.dataset.rxaKind = microState.kind;
  if (microState.finished || left <= 0) {
    chip.classList.add('is-done');
    chip.classList.remove('is-warn', 'is-danger', 'is-final');
    if (timeEl) timeEl.textContent = 'Hotovo – další série';
    if (barEl) barEl.style.transform = 'scaleX(1)';
    if (ringEl) ringEl.style.strokeDashoffset = '0';
    return;
  }
  const phase = ringPhase(left, total, microState.kind);
  chip.classList.toggle('is-rp', phase.phase === 'rp');
  chip.classList.toggle('is-warn', phase.phase === 'warn');
  chip.classList.toggle('is-danger', phase.phase === 'danger');
  chip.classList.toggle('is-final', phase.final);
  if (ringEl) ringEl.style.strokeDashoffset = String(ringDashoffset(left, total));
  if (timeEl) timeEl.textContent = fmtClock(left);
  if (barEl) barEl.style.transform = `scaleX(${Math.min(1, Math.max(0, 1 - left / total))})`;
}

function tickMicro() {
  if (!microState) { stopMicroInterval(); return; }
  if (!microState.native && !microState.finished) microState.adoptNative?.();
  if (!microState.finished && microLeft() <= 0) {
    microState.finished = true;
    if (!microState.native) beepMicro(microState.kind); // native timer beeps on its own
    else if (microState.kind === 'micro') { try { navigator.vibrate?.([80, 40, 80, 40, 180]); } catch {} }
    if (microState.kind === 'micro') speakCs('Mikro-pauza hotová, další série.');
    setTimeout(() => { if (microState?.finished) { clearMicro(); scheduleRender(); } }, 12000);
  }
  updateMicroChip();
  // Odpočet v palcové liště a ztlumené pauze aktualizuj přímo, bez
  // celého překreslení HUD 4x za sekundu.
  if (microState && !microState.finished) {
    const txt = fmtClock(microLeft());
    const dimTime = document.querySelector('#rx-rest-dim .rx-rest-dim-time');
    if (dimTime && dimTime.textContent !== txt) dimTime.textContent = txt;
    updateTimerDock();
    const barLabel = document.querySelector('#rx-thumbbar .rx-thumb-label');
    if (barLabel && microState) { const bt = `${microState.label} · ${txt}`; if (barLabel.textContent !== bt) barLabel.textContent = bt; }
  } else if (microState?.finished) scheduleRender();
}

function startMicro(entryIdx, setIdx, rest, identity) {
  // No prescribed pause -> no chip and no invented 90 s. (RP micro-pause
  // always carries its prescribed seconds via restKindForSet.)
  if (!rest || !(rest.sec > 0)) { clearMicro(); scheduleRender(); return; }
  const total = rest.sec;
  microState = {
    key: `${identity?.setKey || entryIdx + ':' + setIdx}:${Date.now()}`,
    entryKey: identity?.entryKey || null,
    setKey: identity?.setKey || null,
    startedAt: Date.now(),
    entryIdx, setIdx,
    kind: rest.kind,
    label: rest.label,
    total,
    endsAt: Date.now() + total * 1000,
    native: false,
    finished: false,
    smartReason: rest.smartReason || null,
    baseSec: rest.baseSec || null,
    reps: rest.reps ?? null,
  };
  stopMicroInterval();
  microInterval = setInterval(tickMicro, 250);
  // Adopt the native timer whenever it starts for this entry (it may start
  // later than 350 ms): retry on a short ladder and on every tick, adopt
  // once, so chip and native countdown share endsAt and only the native
  // timer beeps. A different native total on a micro-pause means the full
  // superset-round rest.
  const adopt = async () => {
    if (!microState || microState.native || microState.finished) return;
    if (microState.setIdx !== setIdx || microState.entryIdx !== entryIdx) return;
    const ui = await getUiStore();
    if (ui) window.__rxUiStore = ui;
    const t = nativeTimer();
    if (t && !t.ready && t.forIdx === entryIdx && t.endsAt > Date.now()) {
      microState.native = true;
      microState.endsAt = t.endsAt;
      if (t.total > 0) microState.total = t.total;
      if (microState.smartReason) microState.label = microState.smartReason;
      else if (microState.kind === 'micro' && Math.abs((t.total || 0) - total) > 2) microState.label = 'Pauza po kole (plná)';
      else if (microState.kind === 'micro') microState.label = rest.label;
      updateMicroChip();
    }
  };
  microState.adoptNative = adopt;
  [0, 150, 350, 700, 1200, 2000, 3500].forEach((ms) => setTimeout(adopt, ms));
  // Balíček F: mikro-pauza přes nativní RestAlert stejnou cestou jako
  // bundle pro běžnou pauzu — ui.startRest(sec, entryIdx) v useUI chunku
  // volá RestAlert.schedule({id:42,…}), takže notifikace s akcemi zazní
  // i na zamčené obrazovce. Když bundle časovač sám nenastartoval
  // (např. RP řádky), nastartujeme ho po 700 ms my; čip pak adoptuje
  // nativní endsAt a WebView odpočet zůstává jen záloha.
  if (rest.kind === 'micro') {
    setTimeout(async () => {
      if (!microState || microState.native || microState.finished) return;
      if (microState.setIdx !== setIdx || microState.entryIdx !== entryIdx) return;
      const left = Math.ceil(microLeft());
      if (left < 3) return;
      const ui = await getUiStore();
      if (!ui || typeof ui.getState !== 'function') return;
      window.__rxUiStore = ui;
      const existing = nativeTimer();
      if (existing && !existing.ready && existing.endsAt > Date.now()) { adopt(); return; }
      try {
        ui.getState().startRest(left, entryIdx);
        microState.nativeRequested = true;
        setTimeout(adopt, 120);
      } catch { /* zůstává WebView čip + beep/TTS záloha */ }
    }, 700);
  }
  scheduleRender();
}

// ---------- animace řádků sérií (Balíček 1) ----------
// Odznaky se přidávají jako potomci řádku (.setrow) mimo Reactem řízené
// děti; renderCoreDock je při každém překreslení znovu potvrzuje, takže
// přežijí i remount řádku. Kreslení fajfky a zvýraznění běží jen při
// skutečném přechodu na „hotovo“ (trackDoneTransitions).
const celebratedPr = new Set();
const prCache = new Map(); // klíč entryKey:sig, víc karet najednou (v1.4.84)
// Když řádek v okamžiku odškrtnutí ještě není v DOM (React ho teprve
// překreslí), kreslení fajfky se odloží do nejbližšího renderCoreDock.
let pendingDraw = null; // {key: 'entryIdx:setIdx', at}

function ensureCheckBadge(container, animate) {
  if (!container) return false;
  let badge = container.querySelector(':scope > .rxa-check');
  const created = !badge;
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'rxa-check';
    badge.setAttribute('aria-hidden', 'true');
    badge.innerHTML = '<svg viewBox="0 0 24 24" focusable="false"><path pathLength="100" d="M4.5 12.5 L9.5 17.5 L19.5 6.5"/></svg>';
    container.appendChild(badge);
  }
  if (animate) {
    badge.classList.remove('rxa-draw');
    void badge.offsetWidth;
    badge.classList.add('rxa-draw');
  }
  return created;
}

function flashRow(container) {
  if (!container) return;
  container.classList.remove('rxa-just-done');
  void container.offsetWidth;
  container.classList.add('rxa-just-done');
  setTimeout(() => container.classList.remove('rxa-just-done'), 1000);
}

function ensurePrBadge(container, typeLabel) {
  let badge = container && container.querySelector(':scope > .rxa-pr-badge');
  if (!container) return;
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'rxa-pr-badge';
    badge.textContent = '★ PR';
    container.appendChild(badge);
  }
  badge.title = typeLabel
    ? `Nový osobní rekord (${typeLabel.toLowerCase()})`
    : 'Nový osobní rekord';
}

// PR rodiče (indexy hlavních sérií) pro aktuální stav odškrtnutí; cache
// podle podpisu hotových sérií, ať se historie nepočítá při každém renderu.
function prParentsFor(entry, entryIdx) {
  const S = getStoreState();
  if (!S || !entry) return new Set();
  const sig = (entry.sets || []).map((s) => (isSetDone(s) ? '1' : '0')).join('');
  const key = `${entryKeyOf(S.active, entry)}:${sig}:${(S.workouts || []).length}`;
  if (prCache.has(key)) return prCache.get(key);
  const parents = new Set();
  (entry.sets || []).forEach((s, i) => {
    if (groupComplete(entry.sets, i) && isPrForSet(S, entry, i)) parents.add(rpParentIndex(entry.sets, i));
  });
  if (prCache.size > 40) prCache.clear();
  prCache.set(key, parents);
  return parents;
}

function rowContainerFor(entry, setIdx) {
  const ctx = getActiveContext();
  if (!ctx || ctx.entry !== entry) return null; // řádky na obrazovce patří jinému cviku
  return getRowModels(entry, ctx.entryIdx, ctx.S.active?.entries).find((m) => m.setIndex === setIdx)?.container || null;
}

function markRowDone(entry, entryIdx, setIdx) {
  const c = rowContainerFor(entry, setIdx);
  if (!c) {
    const S = getStoreState();
    pendingDraw = { key: setKeyOf(S?.active, entry, entry.sets?.[setIdx], setIdx), at: Date.now() };
    return;
  }
  pendingDraw = null;
  ensureCheckBadge(c, true);
  flashRow(c);
}

function celebratePr(entry, entryIdx, setIdx) {
  const S = getStoreState();
  const parent = rpParentIndex(entry.sets, setIdx);
  const key = `${entryKeyOf(S?.active, entry)}:parent:${parent}`;
  if (celebratedPr.has(key)) return;
  celebratedPr.add(key);
  const ctx = getActiveContext();
  if (ctx && ctx.entry === entry) {
    for (const m of getRowModels(entry, ctx.entryIdx, ctx.S.active?.entries)) {
      if (rpParentIndex(entry.sets, m.setIndex) !== parent || !m.container) continue;
      m.container.classList.add('is-pr', 'rxa-pr-celebrate');
      ensurePrBadge(m.container, prTypeLabelFor(S, entry, setIdx));
      const c = m.container;
      setTimeout(() => c.classList.remove('rxa-pr-celebrate'), 1200);
    }
  }
  // Vibrace jen u PR, jednou na skupinu a jen když je dostupná.
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate([50, 30, 90]);
  } catch {}
}

function trackDoneTransitions() {
  const S = getStoreState();
  const active = S?.active;
  if (!active || !Array.isArray(active.entries) || active.editingWorkoutId) {
    if (microState) { clearMicro(); }
    prevDoneMap = new Map();
    return;
  }
  captureWarmupBaselines(active); // Balíček A: základny vah zahřívacích sérií
  const next = new Map();
  let newlyDone = null;
  let newlyUndoneTracked = false;
  const newlyUndone = [];
  active.entries.forEach((entry, ei) => {
    (entry.sets || []).forEach((set, si) => {
      const key = setKeyOf(active, entry, set, si);
      const done = isSetDone(set);
      next.set(key, done);
      const prev = prevDoneMap.get(key);
      if (prev === false && done) newlyDone = { entry, entryIdx: ei, set, setIdx: si };
      if (prev === true && !done) {
        newlyUndone.push({ entryIdx: ei, setIdx: si });
        if (microState && microState.setKey === key) newlyUndoneTracked = true;
      }
    });
  });
  prevDoneMap = next;
  // Balíček A: odškrtnutí série vrátí předepsanou pauzu (rxRestBase).
  for (const u of newlyUndone) restoreSmartRest(u.entryIdx, u.setIdx);
  if (newlyUndoneTracked) { clearMicro(); scheduleRender(); return; }
  if (!newlyDone) {
    // Balíček A: úprava opakování už hotové série během její pauzy
    // přepočítá chytrou pauzu a srovná běžící odpočet.
    if (microState && microState.baseSec && !microState.finished) {
      const entry = active.entries[microState.entryIdx];
      const set = entry?.sets?.[microState.setIdx];
      if (entry && set && microState.setKey && setKeyOf(active, entry, set, microState.setIdx) !== microState.setKey) {
        clearMicro(); scheduleRender(); return;
      }
      if (entry && set && isSetDone(set)) {
        const repsNow = set.rpMini
          ? (setRepsOf(entry.sets[set.rpOf]) ?? 0) + (entry.sets || []).filter((s) => s?.rpMini && s.rpOf === set.rpOf).reduce((sum, s) => sum + (setRepsOf(s) || 0), 0)
          : setRepsOf(set);
        if (repsNow !== null && repsNow !== microState.reps) {
          const smart = applySmartRest({ entry, entryIdx: microState.entryIdx, set, setIdx: microState.setIdx });
          if (smart) {
            const startedAt = microState.endsAt - microState.total * 1000;
            microState.total = smart.restSec;
            microState.endsAt = startedAt + smart.restSec * 1000;
            microState.reps = repsNow;
            microState.smartReason = smart.changed ? smart.reason : null;
            microState.label = smart.changed ? smart.reason : restKindForSet(set, entry.sets)?.label || microState.label;
            microState.kind = smart.changed ? 'smart' : microState.kind;
            scheduleRender();
          }
        }
      }
    }
    return;
  }
  // Balíček A: chytrá pauza zapíše upravenou délku do set.restSec ještě
  // před startem čipu, aby čip i nativní časovač počítaly totéž.
  /* Balíček E: snapshot nastavení stroje do záznamu cviku, ať
   * historie/CSV vědí, na jakém nastavení výkon vznikl. */
  const setupNote = machineSetupNoteOf(S, newlyDone.entry.id);
  if (setupNote && newlyDone.entry.machineSetup === undefined) {
    updateActiveEntry(newlyDone.entryIdx, (e) => {
      if (e.machineSetup === undefined) e.machineSetup = setupNote;
    });
  }
  const smart = applySmartRest(newlyDone);
  let rest = restKindForSet(newlyDone.set, newlyDone.entry.sets);
  if (smart && rest) {
    rest = {
      ...rest, sec: smart.restSec, baseSec: smart.baseRestSec, reps: smart.reps,
      ...(smart.changed ? { kind: 'smart', label: smart.reason, smartReason: smart.reason } : {}),
    };
  }
  // Čip s prstencem ukazuje každou pauzu (mikro RP i plnou); délku i endsAt
  // přebírá z nativního časovače, takže se s ním nikdy nerozejde.
  if (rest) startMicro(newlyDone.entryIdx, newlyDone.setIdx, rest, { entryKey: entryKeyOf(active, newlyDone.entry), setKey: setKeyOf(active, newlyDone.entry, newlyDone.set, newlyDone.setIdx) });
  markRowDone(newlyDone.entry, newlyDone.entryIdx, newlyDone.setIdx);
  runNextActionChoreo(newlyDone.entry, newlyDone.entryIdx, newlyDone.setIdx);
  const S2 = getStoreState();
  if (S2 && isPrForSet(S2, newlyDone.entry, newlyDone.setIdx)) {
    celebratePr(newlyDone.entry, newlyDone.entryIdx, newlyDone.setIdx);
  }
}

function microHtml(entryIdx) {
  if (!microState || microState.entryIdx !== entryIdx) return '';
  const left = microLeft();
  const total = microTotal() || microState.total || 1;
  const pct = Math.min(100, Math.max(0, (1 - left / total) * 100));
  const done = microState.finished || left <= 0;
  const src = microState.native ? ' · nativní časovač' : '';
  const phase = ringPhase(left, total, microState.kind);
  const phaseCls = done ? '' : ` is-${phase.phase === 'accent' ? 'accent' : phase.phase}${phase.final ? ' is-final' : ''}`;
  const endsAt = microState.native ? (nativeTimer()?.endsAt ?? microState.endsAt) : microState.endsAt;
  const ring = `<svg class="rxa-ring" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><circle class="rxa-ring-bg" cx="18" cy="18" r="15.9155"/><circle class="rxa-ring-fg" cx="18" cy="18" r="15.9155" stroke-dasharray="100" stroke-dashoffset="${done ? 0 : ringDashoffset(left, total)}"/></svg>`;
  const rpSeq = microState.kind === 'micro'
    ? `<span class="rx-rp-seq" aria-hidden="true"><span class="is-done">●</span>‖<span class="${done ? 'is-done' : 'is-active'}">●</span>‖<span class="is-pending">●</span></span>`
    : '';
  return `<div class="rx-micro${done ? ' is-done' : ''}${microState.smartReason ? ' is-smart' : ''}${phaseCls}" id="rx-micro" role="timer" aria-live="polite" aria-label="${microState.label}" data-rxa-ends-at="${endsAt}" data-rxa-kind="${microState.kind}">
    ${ring}${rpSeq}
    <span class="rx-micro-label">${microState.label}${src}</span>
    <span class="rx-micro-time">${done ? 'Hotovo – další série' : fmtClock(left)}</span>
    <span class="rx-micro-bar"><span class="rx-micro-bar-fill" style="transform:scaleX(${(done ? 100 : pct) / 100})"></span></span>
  </div>`;
}

// ---------- Balíček E: kontext série + nastavení stroje ----------
// U každé pracovní série proužek pod řádkem: typ, cíl z předpisu,
// minulý výkon stejného typu a volba RIR (0/1/2/3+). Popisek RIR je
// tlačítko: bez volby ukazuje cíl z předpisu („RIR cíl 0–1“), po
// volbě zvolenou hodnotu („RIR 1“); klepnutí na něj rozbalí hodnoty,
// klepnutí na hodnotu ji uloží do set.rir a opětovné klepnutí na
// zvolenou hodnotu volbu zruší. Proužek je sourozenec nativního
// řádku (ne uvnitř jeho flex rozložení), při každém renderu se znovu
// potvrzuje jako odznaky PR/fajfky a obsah se přepisuje jen při
// změně podpisu, aby tlačítka neztrácela fokus; stav RIR i rozbalení
// se synchronizují na místě.
const RX_RIR_VALUES = [0, 1, 2, 3];
const rirOpenKeys = new Set();
const RX_TYPE_SHORT = { top: 'TOP', backoff: 'BACK-OFF', 'rest-pause': 'RP', working: 'SÉRIE' };

function escHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Tlačítko 3+ je vybrané i pro importované RIR 4 a víc.
function rirButtonOn(rir, value) {
  const r = Array.isArray(rir) ? null : parseNum(rir);
  if (r === null) return false;
  return value >= 3 ? r >= 3 : r === value;
}

// Zvolené RIR série je skalár v set.rir. Pole v set.rir je starý
// zápis cíle z předpisu, ne volba uživatele (parseNum by z [1,2]
// udělal 1,2), proto se jako volba nikdy nečte.
function chosenRirOf(set) {
  if (!set || Array.isArray(set.rir)) return null;
  const r = parseNum(set.rir);
  return r !== null && r >= 0 ? r : null;
}

// Cílové RIR z předpisu (set.pdfRir / řádek předpisu): číslo nebo
// rozsah [min,max] -> normalizované [min,max], jinak null.
function rirTargetOf(raw) {
  const vals = (Array.isArray(raw) ? raw : [raw])
    .map((v) => (Array.isArray(v) ? null : parseNum(v)))
    .filter((v) => v !== null && v >= 0 && v <= 10);
  if (!vals.length) return null;
  return [Math.min(...vals), Math.max(...vals)];
}

function rirTargetText(target) {
  const t = rirTargetOf(target);
  if (!t) return null;
  return t[0] === t[1] ? fmtCsNum(t[0]) : fmtCsNum(t[0]) + '–' + fmtCsNum(t[1]);
}

// Text zvolené hodnoty: tlačítko 3 ukládá kýbl „3 a víc“, importované
// 4 a víc se ukazuje přesně.
function rirValueText(rir) {
  const r = Array.isArray(rir) ? null : parseNum(rir);
  if (r === null || r < 0) return null;
  return r === 3 ? '3+' : fmtCsNum(r);
}

// Popisek v řádku série: zvolená hodnota, jinak cílová nápověda,
// jinak výzva k volbě. Nikdy jen holé „RIR“.
function rirLabelText(rir, target) {
  const v = rirValueText(rir);
  if (v !== null) return 'RIR ' + v;
  const t = rirTargetText(target);
  return t ? 'RIR cíl ' + t : 'RIR zvol';
}

function rirHintText(rir, target) {
  if (rirValueText(rir) !== null) {
    return 'Opětovné klepnutí na zvolenou hodnotu volbu zruší.';
  }
  const t = rirTargetText(target);
  return t
    ? 'Cíl z předpisu ' + t + '. Klepni na hodnotu, kterou jsi měl v rezervě.'
    : 'Klepni na hodnotu, kterou jsi měl v rezervě.';
}

// Klepnutí na hodnotu: nová volba, nebo null = zrušení opětovným
// klepnutím na zvolenou. Neplatná hodnota vrací undefined (nezapisuj).
function nextRirValue(current, value) {
  if (!RX_RIR_VALUES.includes(value)) return undefined;
  return rirButtonOn(current, value) ? null : value;
}

// HTML volby RIR: popisek-tlačítko (hodnota / cíl / zvol) + po
// rozbalení hodnoty 0/1/2/3+ a nápověda. Stav se pak synchronizuje
// na místě (syncRirPicker), ať tlačítka neztrácejí fokus.
function rirPickerHtml(row, open) {
  const chosen = rirValueText(row && row.rir);
  const target = rirTargetText(row && row.targetRir);
  const labelCls = 'rx-ctx-rir-label'
    + (chosen !== null ? ' is-on' : target ? ' is-target' : '');
  const labelAria = chosen !== null
    ? 'RIR ' + chosen + ', klepnutím změnit'
    : target
      ? 'Zvol RIR, cíl z předpisu ' + target
      : 'Zvol RIR';
  return `<span class="rx-ctx-rir${open ? ' is-open' : ''}" role="group" aria-label="RIR dnešní série">`
    + `<button type="button" class="${labelCls}" data-rx-rir-toggle="1"`
    + ` aria-expanded="${open ? 'true' : 'false'}" aria-haspopup="true"`
    + ` aria-label="${escHtml(labelAria)}">${escHtml(rirLabelText(row && row.rir, row && row.targetRir))}</button>`
    + `<span class="rx-ctx-rir-options"${open ? '' : ' hidden'}>`
    + RX_RIR_VALUES.map((v) => {
      const on = rirButtonOn(row && row.rir, v);
      return `<button type="button" class="rx-rir-btn${on ? ' is-on' : ''}" data-rx-rir="${v}"`
        + ` aria-pressed="${on}" aria-label="RIR ${v >= 3 ? '3 a víc' : v}${on ? ', zvoleno, klepnutím zrušit' : ''}">${v >= 3 ? '3+' : v}</button>`;
    }).join('')
    + `</span>`
    + `<span class="rx-ctx-rir-hint" aria-hidden="true">${escHtml(rirHintText(row && row.rir, row && row.targetRir))}</span>`
    + `</span>`;
}

// Proužek pod řádkem série: vždy stejné čtyři sloupce
// (typ | minule | cíl | RIR) pro zahřívací, pracovní, top, back-off
// i RP řádky. Pracovní řádky mají v RIR sloupci tlačítko-pilulku
// volby, zahřívací a RP statickou pilulku stejné geometrie — dřív
// jim sloupec chyběl, sloupce se posouvaly a vedle proužku svítilo
// holé RIR tlačítko bundlu v nativním řádku.
function setStripHtml(row, open) {
  const short = row.glyph + ' ' + row.label;
  const rirCell = row.hasRir
    ? rirPickerHtml(row, open)
    : `<span class="rx-ctx-rir-static${row.rp ? ' is-rp' : ''}" role="img"`
      + ` aria-label="${row.rp ? 'RIR 0, do selhání' : 'RIR se u zahřívací série nevolí'}">`
      + `${escHtml(row.rirSlot || 'RIR –')}</span>`;
  // Hlavička sloupce pojmenovává (Minule/Cíl), v buňkách prefix
  // jen zabíral šířku a lámal hodnoty; aria-label nese plný text.
  const last = String(row.lastText || '').replace(/^Minule\s+/, '');
  const target = String(row.targetText || '').replace(/^Cíl\s+/, '');
  return `<span class="rx-ctx-type">${escHtml(short)}</span>`
    + `<span class="rx-ctx-last">${escHtml(last)}</span>`
    + `<span class="rx-ctx-target">${escHtml(target)}</span>`
    + rirCell;
}

// Texty nativních popisů cviku/sérií (exnote, poznámka série,
// fáze typu Max) pro sbalený blok Provedení: oříznout, zahodit
// prázdné a duplicitní štítek zahřátí (ten nese proužek série),
// deduplikovat při zachování pořadí.
function nativeDescTexts(items) {
  const out = [];
  for (const item of items || []) {
    const raw = String(item?.text || '');
    // Složený popis plánu/session (legacyNote) ani jiný dlouhý text
    // se do Provedení nikdy nedostane, ani z uložených dat.
    const nb = raw.split(/\n\s*\n/).filter((s) => s.trim()).length;
    if ((nb >= 3 && raw.length > 300) || (nb >= 4 && raw.length > 120)) continue;
    const text = raw.replace(/\s+/g, ' ').trim();
    if (!text || text.length > 400) continue;
    if (/^(Warm-up|Zahřátí|Zahřívací série)$/i.test(text)) continue;
    if (!out.includes(text)) out.push(text);
  }
  return out;
}

// Synchronizace volby RIR na místě: popisek (hodnota/cíl), rozbalení,
// zvýraznění zvolené hodnoty a nápověda, bez přestavby proužku.
// Zapisuje se jen při skutečné změně, jinak by mutace DOM přes
// sdílený observer spouštěla další render (smyčka z v1.4.68).
function syncRirPicker(strip, row, open) {
  const group = strip.querySelector('.rx-ctx-rir');
  if (!group) return;
  const setText = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
  const setAttr = (el, name, value) => {
    if (el && el.getAttribute(name) !== value) el.setAttribute(name, value);
  };
  const toggleCls = (el, cls, on) => {
    if (el && el.classList.contains(cls) !== !!on) el.classList.toggle(cls, !!on);
  };
  toggleCls(group, 'is-open', open);
  const chosen = rirValueText(row.rir);
  const target = rirTargetText(row.targetRir);
  const label = group.querySelector('button[data-rx-rir-toggle]');
  if (label) {
    setText(label, rirLabelText(row.rir, row.targetRir));
    toggleCls(label, 'is-on', chosen !== null);
    toggleCls(label, 'is-target', chosen === null && !!target);
    setAttr(label, 'aria-expanded', open ? 'true' : 'false');
    setAttr(label, 'aria-label', chosen !== null
      ? 'RIR ' + chosen + ', klepnutím změnit'
      : target ? 'Zvol RIR, cíl z předpisu ' + target : 'Zvol RIR');
  }
  const options = group.querySelector('.rx-ctx-rir-options');
  if (options && options.hidden !== !open) options.hidden = !open;
  setText(group.querySelector('.rx-ctx-rir-hint'), rirHintText(row.rir, row.targetRir));
  group.querySelectorAll('button[data-rx-rir]').forEach((b) => {
    const v = Number(b.dataset.rxRir);
    const on = rirButtonOn(row.rir, v);
    toggleCls(b, 'is-on', on);
    setAttr(b, 'aria-pressed', String(on));
    setAttr(b, 'aria-label',
      'RIR ' + (v >= 3 ? '3 a víc' : v) + (on ? ', zvoleno, klepnutím zrušit' : ''));
  });
}

function machineSetupNoteOf(S, exerciseId) {
  const core = getCoachCore();
  if (core?.machineSetupOf) return core.machineSetupOf(S, exerciseId).note;
  const raw = S?.repapexCoach?.machineSetup?.[exerciseId];
  return typeof raw?.note === 'string' ? raw.note : '';
}

let setupEditState = { editing: false, draft: '', entryKey: null };

function setupRowHtml(ctx) {
  const note = machineSetupNoteOf(ctx.S, ctx.entry.id);
  const key = entryKeyOf(ctx.S.active, ctx.entry);
  const collapsed = isBlockCollapsed(ctx.S, 'setup');
  // 3.6.0: sbalené je to malé tlačítko v řadě nástrojů cviku.
  const labelHtml = note
    ? `Stroj: <strong>${escHtml(note)}</strong>`
    : 'Stroj';
  let body;
  if (setupEditState.editing && setupEditState.entryKey === key) {
    body = `<div class="rx-setup is-editing">
      <label class="rx-setup-label" for="rx-setup-input">Nastavení stroje</label>
      <input id="rx-setup-input" class="rx-setup-input" type="text" maxlength="120"
        placeholder="např. sedlo 4, opěrka 2" autocomplete="off">
      <button type="button" class="rx-btn rx-btn--primary rx-btn--sm" data-hud-setup-save="1">Uložit</button>
      <button type="button" class="rx-btn rx-btn--ghost rx-btn--sm" data-hud-setup-cancel="1">Zrušit</button>
    </div>`;
  } else {
    body = `<div class="rx-setup">
    <span class="rx-setup-txt">${note
      ? 'Uložené nastavení platí pro tento cvik.'
      : 'Sedlo, opěrka, zarážky — uloží se k cviku.'}</span>
    <button type="button" class="rx-btn rx-btn--ghost rx-btn--sm" data-hud-setup-edit="1">${note ? 'Upravit nastavení' : 'Přidat nastavení'}</button>
  </div>`;
  }
  return collapsibleBlockHtml('setup', labelHtml, body, collapsed, 'rx-setup-block');
}

function commitStore(mutator) {
  try {
    const store = window.OpenGymHybridRuntime?.store;
    store?.getState?.().update((S) => mutator(S));
    store?.getState?.().saveNow?.();
    return true;
  } catch {
    return false;
  }
}

function saveMachineSetup() {
  const ctx = getActiveContext();
  if (!ctx) return false;
  const input = document.getElementById('rx-setup-input');
  const value = input ? input.value : setupEditState.draft;
  const core = getCoachCore();
  const entryIdx = ctx.entryIdx;
  const exerciseId = ctx.entry.id;
  const ok = commitStore((S) => {
    let note = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (core?.applyMachineSetup) {
      note = core.applyMachineSetup(S, exerciseId, value, Date.now()).current;
    } else {
      S.repapexCoach = S.repapexCoach || {};
      S.repapexCoach.machineSetup = S.repapexCoach.machineSetup || {};
      S.repapexCoach.machineSetup[exerciseId] = { note, updatedAt: Date.now(), history: [] };
    }
    // Snapshot do aktivního záznamu: historie i CSV pak vědí, na jakém
    // nastavení se výkon odehrál.
    const entry = S.active?.entries?.[entryIdx];
    if (entry && entry.id === exerciseId) entry.machineSetup = note;
  });
  setupEditState = { editing: false, draft: '', entryKey: null };
  scheduleRender();
  return ok;
}

// Všechny karty cviků na obrazovce (v1.4.84): supersérie má dvě
// karty (.ss-ex[data-exidx] každá s vlastní .card), seznam cviků
// všechny jednotky (.wl-unit[data-exidx]). Swipe náhled je inertní
// kopie souseda a neobsluhuje se. Řádky se berou přímo z karty
// (.setrow/.setrow-side mimo vnitřní .side řádky), takže proužek,
// hlavička, skrytí nativního RIR i kompaktní výška platí pro každý
// cvik stejně, ne jen pro aktivní.
function cardRowElements(card) {
  return Array.from(card.querySelectorAll('.setrow, .setrow-side'))
    .filter((el) => !el.classList.contains('side') && el.closest('.card') === card);
}

function modelsForCard(entry, card) {
  const sets = entry?.sets || [];
  const rows = card ? cardRowElements(card) : [];
  const inputsOf = (row) => Array.from(row.querySelectorAll(
    'input[type="number"], input[inputmode="decimal"], input[inputmode="numeric"]'))
    .filter((el) => !el.closest('.subrow, .effcell, .effcell-stp'));
  const modelOf = (set, setIndex, row) => {
    const inputs = row ? inputsOf(row) : [];
    const sides = !!set.sides;
    return {
      set, setIndex, container: row || null,
      wInputs: sides ? [inputs[0], inputs[2]].filter(Boolean) : [inputs[0]].filter(Boolean),
      rInputs: sides ? [inputs[1], inputs[3]].filter(Boolean) : [inputs[1]].filter(Boolean),
    };
  };
  if (rows.length === sets.length) return sets.map((set, i) => modelOf(set, i, rows[i]));
  const workIdx = sets.map((set, i) => (isWarmupSet(set) ? -1 : i)).filter((i) => i >= 0);
  if (rows.length && rows.length === workIdx.length) {
    const byIndex = new Map(workIdx.map((setIdx, k) => [setIdx, rows[k]]));
    return sets.map((set, i) => modelOf(set, i, byIndex.get(i) || null));
  }
  return sets.map((set, i) => modelOf(set, i, null));
}

function discoverServicedCards(ctx) {
  if (!ctx || typeof document === 'undefined') return [];
  const entries = ctx.S.active.entries || [];
  const cards = Array.from(document.querySelectorAll('#root .card'))
    .filter((card) => isVisible(card) && !card.closest('.workout-swipe-preview')
      && card.querySelector('.setrow, .setrow-side'));
  const infos = cards.map((card) => {
    const host = card.closest('[data-exidx]');
    let label = host ? Number(host.dataset.exidx) : null;
    if (!Number.isInteger(label)) label = null;
    // Kdyby větev supersetu popisek neměla, pořadí karet uvnitř
    // .ss-card + popisek jednotky identitu určí stejně přesně.
    if (label !== null && card.closest('.ss-card') && !card.closest('.ss-ex')) {
      const ssCards = Array.from(card.closest('.ss-card').querySelectorAll('.card'))
        .filter((c) => c.querySelector('.setrow, .setrow-side'));
      label += Math.max(0, ssCards.indexOf(card));
    }
    return { card, label, rowCount: cardRowElements(card).length };
  });
  const entryInfos = entries.map((entry) => ({
    setCount: (entry.sets || []).length,
    workCount: (entry.sets || []).filter((set) => !isWarmupSet(set)).length,
  }));
  const assigned = assignCardEntries(infos, entryInfos, ctx.entryIdx);
  const serviced = [];
  infos.forEach((info, i) => {
    const entryIdx = assigned[i];
    if (entryIdx === null || entryIdx === undefined) return;
    const entry = entries[entryIdx];
    const entryCtx = entryIdx === ctx.entryIdx ? ctx : contextForEntry(ctx.S, entry, entryIdx);
    if (!entryCtx) return;
    serviced.push({
      ctx: entryCtx, entry, entryIdx, card: info.card,
      models: modelsForCard(entry, info.card),
      isActive: entryIdx === ctx.entryIdx,
    });
  });
  // Aktivní cvik musí být obsloužený i tehdy, když jeho kartu
  // objevování nenašlo (jiný layout): modely z párování vstupů.
  if (!serviced.some((x) => x.isActive)) {
    serviced.push({
      ctx, entry: ctx.entry, entryIdx: ctx.entryIdx, card: null,
      models: getRowModels(ctx.entry, ctx.entryIdx, entries), isActive: true,
    });
  }
  return serviced;
}

// Kontextové řádky kouče pro neaktivní karty se cachují podle
// podpisu sérií: seznam cviků by jinak při každém renderu znovu
// hledal historii pro každý cvik na obrazovce.
const ctxRowsCache = new Map();
function ctxRowsFor(entryCtx) {
  const core = getCoachCore();
  if (!core?.setContextRows) return [];
  const entry = entryCtx.entry;
  const sig = entryKeyOf(entryCtx.S.active, entry) + '|'
    + (entry.sets || []).map((set) => [set.w, set.r, set.done ? 1 : 0,
      Array.isArray(set.rir) ? '' : set.rir, set.targetReps].join(':')).join(';')
    + '|' + (entryCtx.S.workouts || []).length;
  const hit = ctxRowsCache.get(sig);
  if (hit) return hit;
  let rows = [];
  try {
    rows = core.setContextRows(entryCtx.S, entry, {
      config: entryCtx.config, hybridMeta: entryCtx.hybridMeta,
      prescription: entryCtx.prescription,
    });
  } catch { rows = []; }
  if (ctxRowsCache.size > 40) ctxRowsCache.clear();
  ctxRowsCache.set(sig, rows);
  return rows;
}

const lastWarmupCache = new Map();
function lastWarmupRpCached(entryCtx) {
  const entry = entryCtx.entry;
  const sig = entryKeyOf(entryCtx.S.active, entry) + '|'
    + (entry.sets || []).map((set) => (set.rpMini ? 'rp' + (set.rpIndex || 1)
      : isWarmupSet(set) ? 'w' : 'x')).join(',')
    + '|' + (entryCtx.S.workouts || []).length;
  if (lastWarmupCache.has(sig)) return lastWarmupCache.get(sig);
  const values = lastWarmupRpValues(entryCtx.S.workouts, entry.id,
    entry.sets || [], entryCtx.S.active?.id,
    { S: entryCtx.S, names: [entry.name, entry.originalName, entryCtx.prescription?.name] });
  if (lastWarmupCache.size > 40) lastWarmupCache.clear();
  lastWarmupCache.set(sig, values);
  return values;
}


// Změněný cvik: pod názvem v závorce původní cvik z plánu.
function renderOriginNote(card, entryCtx) {
  const host = card?.card;
  if (!host) return;
  const entry = entryCtx?.entry;
  const originName = entry?.pdfOriginId && entry.pdfOriginId !== entry.id
    ? entryCtx.prescription?.name : null;
  let note = host.querySelector(':scope .rx-origin-note');
  if (!originName) { if (note) note.remove(); return; }
  if (!note) {
    note = document.createElement('div');
    note.className = 'rx-origin-note';
    const title = host.querySelector('h1, h2, h3');
    if (title && title.parentElement) title.after(note);
    else {
      const firstRow = host.querySelector('.setrow, .setrow-side');
      if (firstRow && firstRow.parentElement) firstRow.before(note);
      else host.prepend(note);
    }
  }
  const txt = '(původně: ' + originName + ')';
  if (note.textContent !== txt) note.textContent = txt;
}
function renderSetContext(rec, ctx, ctxRows, serviced) {
  const existing = Array.from(document.querySelectorAll('.rx-set-ctx[data-rx-ctx-for]'));
  if (!ctx) {
    existing.forEach((n) => { rirOpenKeys.delete(n.dataset.rxCtxFor); n.remove(); });
    document.querySelectorAll('.rx-set-table-head').forEach((n) => n.remove());
    return;
  }
  const cards = serviced && serviced.length ? serviced : discoverServicedCards(ctx);
  const keep = new Set();
  for (const card of cards) {
    const entryCtx = card.ctx;
    renderOriginNote(card, entryCtx);
    const rows = card.isActive && ctxRows ? ctxRows : ctxRowsFor(entryCtx);
    // Balíček K: tabulka pro všechny řádky — pracovní z kontextu kouče,
    // zahřívací a RP mini-řádky doplní setTableRows z předpisu.
    // Stejná cesta pro aktivní cvik, druhou kartu supersérie i
    // všechny karty v seznamu cviků (v1.4.84).
    const tableRows = setTableRows(entryCtx.entry.sets || [], rows, {
      unit: entryCtx.unit, microSec: rec?.rpMicro || 15,
      lastByIndex: lastWarmupRpCached(entryCtx),
    });
    const byIndex = new Map(tableRows.map((r) => [r.setIndex, r]));
    const entryKey = entryKeyOf(entryCtx.S.active, entryCtx.entry);
    for (const m of card.models || []) {
      const row = byIndex.get(m.setIndex);
      if (!row || !m.container || !m.container.parentElement) continue;
      const key = entryKey + ':' + m.setIndex;
      keep.add(key);
      let strip = existing.find((n) => n.dataset.rxCtxFor === key);
      if (!strip) {
        strip = document.createElement('div');
        strip.dataset.rxCtxFor = key;
      }
      const stripCls = 'rx-set-ctx is-' + row.type
        + (row.active ? ' rx-ctx-active' : '') + (row.done ? ' rx-ctx-done' : '')
        + (row.rp ? ' rx-ctx-rp' : '') + (row.warmup ? ' rx-ctx-warmup' : '');
      if (strip.className !== stripCls) strip.className = stripCls;
      strip.dataset.entryKey = entryKey;
      strip.dataset.entryIdx = String(card.entryIdx);
      strip.dataset.setIndex = String(m.setIndex);
      if (strip.previousElementSibling !== m.container) m.container.after(strip);
      const short = row.glyph + ' ' + row.label;
      const sig = [row.type, short, row.lastText, row.targetText, row.hasRir,
        row.rirSlot || '', rirTargetText(row.targetRir) || ''].join('|');
      if (strip.dataset.sig !== sig) {
        strip.dataset.sig = sig;
        strip.innerHTML = setStripHtml(row, rirOpenKeys.has(key));
      }
      const chosen = row.hasRir ? rirValueText(row.rir) : null;
      const target = row.hasRir ? rirTargetText(row.targetRir) : null;
      const stripAria = `${row.label}: ${row.lastText}, ${row.targetText}.`
        + (row.hasRir
          ? ' ' + (chosen !== null ? `RIR ${chosen}.`
            : target ? `Cíl RIR ${target}, zatím nezvoleno.` : 'RIR zatím nezvoleno.')
          : row.rp ? ' RIR 0, do selhání.' : '');
      if (strip.getAttribute('aria-label') !== stripAria) {
        strip.setAttribute('aria-label', stripAria);
      }
      // Stav RIR (popisek, rozbalení, zvýraznění) na místě, bez přestavby.
      if (row.hasRir) syncRirPicker(strip, row, rirOpenKeys.has(key));
    }
  }
  existing.forEach((n) => {
    if (!keep.has(n.dataset.rxCtxFor)) { rirOpenKeys.delete(n.dataset.rxCtxFor); n.remove(); }
  });
  renderSetTableHead(rec, ctx, cards);
}

// Hlavička tabulky sérií nad prvním řádkem každé obsloužené karty:
// sloupce proužku (typ | minule | cíl | RIR); váha/opakování jsou
// v nativním řádku. Jedna hlavička na kartu (v1.4.84) — dřív byla
// jen u aktivního cviku a druhá karta supersérie si nechala
// nativní hlavičku Zátěž/Opakování/RIR.
function renderSetTableHead(rec, ctx, serviced) {
  const cards = serviced && serviced.length ? serviced
    : (ctx ? discoverServicedCards(ctx) : []);
  const existing = Array.from(document.querySelectorAll('.rx-set-table-head'));
  const keep = new Set();
  for (const card of cards) {
    const first = (card.models || []).find((m) => m.container && m.container.parentElement);
    if (!first) continue;
    const entryKey = entryKeyOf(card.ctx.S.active, card.entry);
    keep.add(entryKey);
    let head = existing.find((n) => n.dataset.rxHeadFor === entryKey);
    if (!head) {
      head = document.createElement('div');
      head.className = 'rx-set-table-head';
      head.dataset.rxHeadFor = entryKey;
      head.setAttribute('aria-hidden', 'true');
      head.innerHTML = '<span>Série</span><span>Minule</span><span>Cíl</span>'
        + '<span class="rx-set-table-head-rir">RIR</span>';
    }
    if (card.isActive) head.id = 'rx-set-table-head';
    else if (head.id === 'rx-set-table-head') head.removeAttribute('id');
    if (head.nextElementSibling !== first.container) first.container.before(head);
  }
  existing.forEach((n) => { if (!keep.has(n.dataset.rxHeadFor)) n.remove(); });
}

// Proužek patří cviku podle entryKey z datasetu; zápis RIR jde
// tomu cviku (i druhé kartě supersérie), ale jen když klíč pořád
// sedí na cvik v aktivním tréninku — jinak se nezapisuje nic.
function stripEntryContext(strip) {
  const S = getStoreState();
  if (!strip || !S?.active || !Array.isArray(S.active.entries)) return null;
  const entryIdx = S.active.entries.findIndex(
    (entry) => entryKeyOf(S.active, entry) === strip.dataset.entryKey);
  if (entryIdx < 0) return null;
  return contextForEntry(S, S.active.entries[entryIdx], entryIdx);
}

// Klepnutí na popisek RIR rozbalí/sbalí hodnoty 0/1/2/3+ u série.
// Jen zobrazení, nic se neukládá; stav drží rirOpenKeys přes rendery.
function handleRirToggle(btn) {
  const strip = btn.closest('.rx-set-ctx');
  const ctx = stripEntryContext(strip);
  if (!strip || !ctx) return false;
  const key = strip.dataset.rxCtxFor;
  const open = !rirOpenKeys.has(key);
  if (open) rirOpenKeys.add(key);
  else rirOpenKeys.delete(key);
  const group = strip.querySelector('.rx-ctx-rir');
  if (group) {
    group.classList.toggle('is-open', open);
    const options = group.querySelector('.rx-ctx-rir-options');
    if (options) options.hidden = !open;
  }
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  scheduleRender();
  return true;
}

function handleRirClick(btn) {
  const strip = btn.closest('.rx-set-ctx');
  const ctx = stripEntryContext(strip);
  if (!strip || !ctx) return false;
  const setIndex = Number(strip.dataset.setIndex);
  const value = Number(btn.dataset.rxRir);
  if (!Number.isInteger(setIndex)) return false;
  const next = nextRirValue(chosenRirOf(ctx.entry.sets?.[setIndex]), value);
  if (next === undefined) return false;
  updateActiveSet(ctx.entryIdx, setIndex, (s) => {
    if (next === null) delete s.rir;
    else s.rir = next;
  });
  // Hodnoty nech rozbalené, ať je vidět limetkově zvolená hodnota
  // i to, že opětovné klepnutí volbu zruší.
  rirOpenKeys.add(strip.dataset.rxCtxFor);
  try { navigator.vibrate?.(10); } catch {}
  scheduleRender();
  return true;
}

// ---------- rendering ----------
let hudLockedUntil = 0;
let renderQueued = false;

function ensureCoreLayer() {
  let layer = document.getElementById('repapex-core-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'repapex-core-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

function isActiveWorkoutScreen() {
  // F11: recognize the workout screen from the store (an active workout with
  // entries) plus a visible set row with an input; visibility is checked via
  // getClientRects (isVisible). The localized Finish-button text is only a
  // fallback for when the store does not report an active workout.
  const S = getStoreState();
  if (S?.active && Array.isArray(S.active.entries) && S.active.entries.length) {
    return Array.from(document.querySelectorAll('#root .setrow')).some(
      (el) => isVisible(el) && el.querySelector('input')
    );
  }
  return Array.from(document.querySelectorAll('#root button, #root span')).some(
    (el) => isVisible(el) && /^\s*(Dokončit|Finish)\s*$/i.test(el.textContent || '')
  );
}

function findPlanLine() {
  const candidates = Array.from(document.querySelectorAll('#root div, #root p, #root span, #root section'));
  return candidates.find((el) => {
    if (el.closest('#repapex-inline-coach')) return false;
    const txt = (el.textContent || '').trim();
    if (!/^Plán:/.test(txt) || txt.length >= 80 || el.children.length > 2) return false;
    return isVisible(el);
  }) || null;
}

function findExerciseAnchor() {
  const setrow = Array.from(document.querySelectorAll('#root .setrow')).find((el) => isVisible(el));
  if (setrow) return setrow;
  const input = Array.from(
    document.querySelectorAll('#root input[type="number"], #root input[inputmode="decimal"], #root input[inputmode="numeric"]')
  ).find((el) => isVisible(el) && !el.closest('#repapex-inline-coach'));
  if (!input) return null;
  let node = input.parentElement;
  for (let depth = 0; node && depth < 6; depth++, node = node.parentElement) {
    if (node.querySelector(':scope input[type="checkbox"], :scope button[role="checkbox"], :scope [aria-checked]')) return node;
  }
  return input;
}

function updatePauseSlot(panel, entryIdx) {
  const slot = panel.querySelector('[data-pause-slot]');
  if (!slot) return;
  if (!microState || microState.entryIdx !== entryIdx) {
    if (slot.innerHTML !== '') slot.innerHTML = '';
    return;
  }
  const existing = slot.querySelector('#rx-micro');
  const endsAt = microState.native ? (nativeTimer()?.endsAt ?? microState.endsAt) : microState.endsAt;
  if (!existing || existing.dataset.rxaEndsAt !== String(endsAt) || existing.dataset.rxaKind !== microState.kind) {
    slot.innerHTML = microHtml(entryIdx);
    return;
  }
  const left = microLeft();
  const total = microTotal() || microState.total || 1;
  const done = microState.finished || left <= 0;
  const time = existing.querySelector('.rx-micro-time');
  const timeTxt = done ? 'Hotovo – další série' : fmtClock(left);
  if (time && time.textContent !== timeTxt) time.textContent = timeTxt;
  const fill = existing.querySelector('.rx-micro-bar-fill');
  if (fill) fill.style.transform = 'scaleX(' + (done ? 1 : Math.min(1, Math.max(0, 1 - left / total))) + ')';
  const ringFg = existing.querySelector('.rxa-ring-fg');
  if (ringFg) ringFg.setAttribute('stroke-dashoffset', String(done ? 0 : ringDashoffset(left, total)));
  existing.classList.toggle('is-done', done);
}


// ---------- Balíček F: palcová lišta, wakeLock, ztlumená pauza ----------
// Nastavení v localStorage (aditivní, mimo datový blob): levá ruka,
// displej vzhůru, ztlumená pauza. Přepínače jsou v nastavení (addons).
const gymSettingCache = {};
function gymSetting(key, dflt) {
  const now = Date.now();
  const hit = gymSettingCache[key];
  if (hit && now - hit.at < 5000) return hit.value;
  let value = dflt;
  try {
    const v = localStorage.getItem(key);
    value = v === null ? dflt : v === '1';
  } catch {}
  gymSettingCache[key] = { value, at: now };
  return value;
}
let wakeLockSentinel = null;
let wakeLockPending = false;
let wakeLockWanted = null;
async function syncWakeLock(active) {
  const want = shouldWakeLock({
    active, visible: typeof document === 'undefined' || !document.hidden,
    settingOn: gymSetting('repapex_wakelock', true),
  });
  if (want === wakeLockWanted && (wakeLockPending || !!wakeLockSentinel === want)) return;
  wakeLockWanted = want;
  try {
    if (want && !wakeLockSentinel && !wakeLockPending && navigator.wakeLock?.request) {
      wakeLockPending = true;
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockPending = false;
      wakeLockSentinel.addEventListener?.('release', () => { wakeLockSentinel = null; wakeLockWanted = null; });
    } else if (!want && wakeLockSentinel) {
      const s = wakeLockSentinel; wakeLockSentinel = null;
      await s.release?.();
    }
  } catch { wakeLockSentinel = null; wakeLockPending = false; }
}
let choreoTimers = [];
function cancelChoreo() {
  choreoTimers.forEach(clearTimeout); choreoTimers = [];
  document.querySelectorAll('.rxa-next').forEach((n) => n.classList.remove('rxa-next'));
}
// Fajfka už kreslí markRowDone; tady čip (rezervovaný slot) a zvýraznění
// další série + dorolování do spodní třetiny. Přerušitelné klepnutím.
function runNextActionChoreo(entry, entryIdx, doneSetIdx) {
  cancelChoreo();
  const nextIdx = nextUndoneSetIndex(entry.sets || []);
  if (nextIdx < 0 || nextIdx === doneSetIdx) return;
  choreoTimers.push(setTimeout(() => {
    const row = rowContainerFor(entry, nextIdx);
    if (!row) return;
    row.classList.add('rxa-next');
    const rect = row.getBoundingClientRect();
    const vh = window.innerHeight || 0;
    if (vh && (rect.bottom < vh * 0.45 || rect.top > vh * 0.85)) {
      window.scrollBy({ top: rect.top - vh * 0.62, behavior: 'smooth' });
    }
    choreoTimers.push(setTimeout(() => row.classList.remove('rxa-next'), 900));
  }, NEXT_ACTION_STEPS[2].at));
}
let restDimDismissedKey = null;
function renderRestDim(rec, ctx) {
  let dim = document.getElementById('rx-rest-dim');
  const resting = microState && !microState.finished && microLeft() > 0;
  if (!resting || !gymSetting('repapex_rest_dim', true) || restDimDismissedKey === microState.key) {
    dim?.remove(); return;
  }
  if (!dim) {
    dim = document.createElement('button');
    dim.id = 'rx-rest-dim'; dim.className = 'rx-rest-dim'; dim.type = 'button';
    dim.setAttribute('aria-label', 'Ztlumená pauza, klepnutím zavřít');
    dim.onclick = () => { restDimDismissedKey = microState?.key || null; dim.remove(); };
    document.body.appendChild(dim);
  }
  const nextSet = ctx?.entry?.sets?.[nextUndoneSetIndex(ctx.entry.sets || [])];
  const nextTxt = nextSet
    ? `Další: ${parseNum(nextSet.w) ? `${nextSet.w} ${ctx.unit} × ` : ''}${parseNum(nextSet.targetReps) || parseNum(nextSet.r) || '—'} opakování`
    : 'Další série';
  const dimSig = microState.label + '|' + nextTxt;
  if (dim.dataset.sig !== dimSig) {
    dim.dataset.sig = dimSig;
    dim.innerHTML = `<span class="rx-rest-dim-next">${escHtml(microState.label)}</span>`
      + `<span class="rx-rest-dim-time">${fmtClock(microLeft())}</span>`
      + `<span class="rx-rest-dim-next">${escHtml(nextTxt)}</span>`
      + '<span class="rx-rest-dim-hint">Klepnutím zavřít</span>';
  }
}
// 3.5.8: výchozí hodnoty pro palcovou lištu — cílová opakování z plánu a poslední známá
// váha (stejný typ série v tomto cviku, doporučení, nebo minulý trénink).
function thumbPrefill(ctx, idx, rec) {
  const entry = ctx?.entry;
  const set = entry?.sets?.[idx];
  if (!set) return { w: null, r: null };
  const warm = isWarmupSet(set);
  const r = parseNum(set.r) || targetRepsOf(set, entry);
  let w = parseNum(set.w) > 0 ? parseNum(set.w) : null;
  if (!w && !warm && rec && rec.setIndex === idx && Number(rec.w) > 0) w = Number(rec.w);
  // 3.8.0: drop set = váha předchozí série × (1 − %), zaokrouhleno po 2,5.
  if (!w && set.dropMini) {
    const prev = parseNum(entry.sets[idx - 1]?.w) > 0 ? parseNum(entry.sets[idx - 1].w) : (idx > 0 ? thumbPrefill(ctx, idx - 1, rec).w : null);
    const f = 1 - (parseNum(set.dropPct) || 20) / 100;
    if (prev > 0) w = Math.max(2.5, Math.round(prev * f / 2.5) * 2.5);
  }
  // 3.7.0: rozcvička z pracovní váhy (rampa), před kopírováním z minula.
  if (!w && warm) { try { w = window.RepApexRamp?.warmupKg?.(ctx.S || getStoreState(), entry, idx) || null; } catch {} }
  // 3.8.0: kalibrace nového cviku z odhadu 1RM předchozí hotové série.
  if (!w && !warm && !set.rpMini) { try { w = window.RepApexRamp?.calibKg?.(ctx.S || getStoreState(), entry, idx) || null; } catch {} }
  if (!w) {
    for (let i = idx - 1; i >= 0; i--) {
      const s = entry.sets[i];
      if (s && isWarmupSet(s) === warm && !s.rpMini && parseNum(s.w) > 0) { w = parseNum(s.w); break; }
    }
  }
  if (!w) {
    try {
      const S = getStoreState();
      const same = entry.sets.filter((s) => s && isWarmupSet(s) === warm && !s.rpMini);
      const ord = Math.max(0, same.indexOf(set));
      const hist = (S?.workouts || []).slice().reverse();
      for (const wk of hist) {
        const e = (wk.entries || []).find((x) => x && x.id === entry.id);
        if (!e) continue;
        const hs = (e.sets || []).filter((s) => s && isWarmupSet(s) === warm && !s.rpMini && parseNum(s.w) > 0);
        const pick = hs[Math.min(ord, hs.length - 1)];
        if (pick) { w = parseNum(pick.w); break; }
      }
    } catch {}
  }
  return { w, r };
}
function thumbSetLabel(entry, idx) {
  const sets = entry?.sets || [];
  const set = sets[idx];
  if (!set) return 'Série';
  if (set.dropMini) return 'Drop set ' + (set.dropIndex || set.rpIndex || 1);
  if (set.rpMini) return 'Rest-pause ' + (set.rpIndex || 1);
  const warm = isWarmupSet(set);
  const group = sets.filter((s) => s && !s.rpMini && isWarmupSet(s) === warm);
  const n = group.indexOf(set) + 1;
  return (warm ? 'Rozcvička ' : 'Pracovní ') + n + '/' + group.length;
}
let rxThumbRec = null;
function thumbStep(entryIdx, setIdx, field, delta) {
  const ctx = getActiveContext();
  const pre = ctx && ctx.entryIdx === entryIdx ? thumbPrefill(ctx, setIdx, rxThumbRec) : { w: null, r: null };
  updateActiveSet(entryIdx, setIdx, (s) => {
    const cur = (parseNum(s[field]) || null) ?? (field === 'r' ? (parseNum(s.targetReps) ?? pre.r) : pre.w) ?? 0;
    const next = Math.max(0, Math.round((cur + delta) * 100) / 100);
    s[field] = next;
    if (s.sides) { s.sides.L[field] = next; s.sides.R[field] = next; }
  });
  try { navigator.vibrate?.(10); } catch {}
  scheduleRender();
}
async function thumbRestAction(action) {
  const ui = await getUiStore();
  if (ui) window.__rxUiStore = ui;
  const st = ui?.getState?.();
  try {
    if (action === 'skip') {
      if (st?.skipRest && nativeTimer()) st.skipRest();
      else if (microState) { microState.endsAt = Date.now(); microState.finished = true; }
    } else if (action === 'plus15') {
      if (st?.addRest && nativeTimer()) st.addRest(15);
      else if (microState && !microState.finished) {
        microState.endsAt += 15000; microState.total += 15;
      }
    }
  } catch {}
  scheduleRender();
}
function renderThumbBar(rec, ctx) {
  let bar = document.getElementById('rx-thumbbar');
  const resting = !!(microState && !microState.finished && microLeft() > 0);
  const model = ctx ? thumbBarModel({
    sets: ctx.entry.sets, resting,
    leftHand: gymSetting('repapex_thumb_left', false), unit: ctx.unit,
  }) : null;
  if (!model || !rec || model.mode === 'rest') {
    // Balíček K: během pauzy je v palcové zóně dock časovače
    // (Přeskočit/+15 s), palcová lišta se s ním nepřekrývá.
    bar?.remove(); document.body.classList.remove('rx-thumbbar-on'); return;
  }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'rx-thumbbar'; bar.className = 'rx-thumbbar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Ovládání aktivní série');
    document.body.appendChild(bar);
  }
  bar.classList.toggle('is-left', model.leftHand);
  document.body.classList.add('rx-thumbbar-on');
  rxThumbRec = rec || null;
  const pre = thumbPrefill(ctx, model.setIndex, rec);
  const label = resting
    ? `${microState.label} · ${fmtClock(microLeft())}`
    : `${thumbSetLabel(ctx.entry, model.setIndex)}: ${pre.w ? `${String(pre.w).replace('.', ',')} ${ctx.unit}` : '— ' + ctx.unit} × ${pre.r ?? '—'}`;
  bar.classList.toggle('is-warmup', isWarmupSet(ctx.entry.sets[model.setIndex]));
  const sig = [model.mode, model.setIndex, model.leftHand, label].join('|');
  if (bar.dataset.sig === sig) return;
  bar.dataset.sig = sig;
  if (model.mode === 'rest') {
    bar.innerHTML = `<span class="rx-thumb-label">${escHtml(label)}</span>`
      + '<button type="button" class="rx-thumb-rest" data-rx-thumb="skip">Přeskočit<small>pauzu</small></button>'
      + '<button type="button" class="rx-thumb-rest" data-rx-thumb="plus15">+15 s<small>prodloužit</small></button>';
  } else {
    bar.innerHTML = `<span class="rx-thumb-label">${escHtml(label)}</span>`
      + `<button type="button" class="rx-thumb-step" data-rx-thumb="w-" aria-label="Váha minus ${model.weightStep} ${ctx.unit}">−</button>`
      + `<button type="button" class="rx-thumb-step" data-rx-thumb="w+" aria-label="Váha plus ${model.weightStep} ${ctx.unit}">+</button>`
      + '<button type="button" class="rx-thumb-done" data-rx-thumb="done">Hotovo</button>'
      + '<button type="button" class="rx-thumb-step" data-rx-thumb="r-" aria-label="Opakování minus 1">−</button>'
      + '<button type="button" class="rx-thumb-step" data-rx-thumb="r+" aria-label="Opakování plus 1">+</button>';
  }
  bar.querySelectorAll('button[data-rx-thumb]').forEach((b) => {
    b.onclick = () => {
      const a = b.dataset.rxThumb;
      const c = getActiveContext();
      if (!c) return;
      const idx = nextUndoneSetIndex(c.entry.sets || []);
      if (a === 'skip' || a === 'plus15') { thumbRestAction(a); return; }
      if (idx < 0) return;
      if (a === 'w-') thumbStep(c.entryIdx, idx, 'w', -model.weightStep);
      else if (a === 'w+') thumbStep(c.entryIdx, idx, 'w', model.weightStep);
      else if (a === 'r-') thumbStep(c.entryIdx, idx, 'r', -1);
      else if (a === 'r+') thumbStep(c.entryIdx, idx, 'r', 1);
      else if (a === 'done') {
        // Přednost má nativní zaškrtávátko řádku (bundle řeší strany,
        // časovač i historii); zápis do store je jen záloha.
        // 3.5.8: prázdná váha/opakování se před potvrzením doplní výchozími hodnotami.
        const pre = thumbPrefill(c, idx, rxThumbRec);
        const cs = c.entry.sets[idx];
        if ((!(parseNum(cs?.w) > 0) && pre.w) || (!(parseNum(cs?.r) > 0) && pre.r)) {
          updateActiveSet(c.entryIdx, idx, (s) => {
            if (!(parseNum(s.w) > 0) && pre.w) { s.w = pre.w; if (s.sides) { s.sides.L.w = pre.w; s.sides.R.w = pre.w; } }
            if (!(parseNum(s.r) > 0) && pre.r) { s.r = pre.r; if (s.sides) { s.sides.L.r = pre.r; s.sides.R.r = pre.r; } }
          });
        }
        const row = rowContainerFor(c.entry, idx);
        const box = row?.querySelector('input[type="checkbox"], button[role="checkbox"], [aria-checked]');
        if (box) box.click();
        else updateActiveSet(c.entryIdx, idx, (s) => { s.done = true; });
        try { navigator.vibrate?.(15); } catch {}
        scheduleRender();
      }
    };
  });
}

// ---------- Balíček K: dock pauzy ----------
// Jeden spodní dock pro plnou i mikro-pauzu RP (velký čas, prstenec,
// Přeskočit/+15 s). Během pauzy nahrazuje palcovou lištu, takže se
// nikdy nepřekrývají a nejsou dva časovače/akce najednou. Čip v kartě
// cviku (rezervovaný slot) zůstává jako kontext u série.
function timerDockHtml(model) {
  const ring = `<svg class="rxa-ring rx-dock-ring" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><circle class="rxa-ring-bg" cx="18" cy="18" r="15.9155"/><circle class="rxa-ring-fg" cx="18" cy="18" r="15.9155" stroke-dasharray="100" stroke-dashoffset="${model.ringDashoffset}"/></svg>`;
  const actions = model.finished
    ? '<button type="button" class="rx-dock-btn rx-dock-btn--primary" data-rx-dock="close">Zavřít</button>'
    : '<button type="button" class="rx-dock-btn" data-rx-dock="plus15">+15 s<small>prodloužit</small></button>'
      + '<button type="button" class="rx-dock-btn rx-dock-btn--primary" data-rx-dock="skip">Přeskočit<small>pauzu</small></button>';
  return `<div class="rx-dock-main">${ring}<div class="rx-dock-text">`
    + `<span class="rx-dock-label">${escHtml(model.label)}</span>`
    + `<span class="rx-dock-time" role="timer" aria-live="off">${escHtml(model.timeText)}</span></div></div>`
    + `<div class="rx-dock-actions">${actions}</div>`
    + `<span class="rx-dock-bar"><span class="rx-dock-bar-fill" style="transform:scaleX(${model.barPct / 100})"></span></span>`;
}
function currentDockModel() {
  if (!microState) return null;
  return timerDockModel({
    left: microLeft(), total: microTotal() || microState.total,
    kind: microState.kind, label: microState.label, finished: microState.finished,
  });
}
function renderTimerDock() {
  let dock = document.getElementById('rx-timer-dock');
  const model = currentDockModel();
  if (!model) {
    dock?.remove();
    document.body.classList.remove('rx-timer-dock-on');
    return null;
  }
  if (!dock) {
    dock = document.createElement('div');
    dock.id = 'rx-timer-dock';
    dock.setAttribute('role', 'toolbar');
    dock.setAttribute('aria-label', 'Časovač pauzy');
    document.body.appendChild(dock);
    dock.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-rx-dock]');
      if (!btn) return;
      const a = btn.dataset.rxDock;
      if (a === 'close') { clearMicro(); scheduleRender(); return; }
      // 3.5.8: Přeskočit pauzu rovnou zavře dock — bez dalšího „Zavřít“.
      if (a === 'skip') { Promise.resolve(thumbRestAction(a)).finally(() => { clearMicro(); scheduleRender(); }); return; }
      thumbRestAction(a);
    });
  }
  document.body.classList.add('rx-timer-dock-on');
  const cls = 'rx-timer-dock is-' + model.phase + (model.micro ? ' is-micro' : '')
    + (model.final ? ' is-final' : '') + (model.finished ? ' is-done' : '');
  if (dock.className !== cls) dock.className = cls;
  const sig = [model.kind, model.label, model.finished].join('|');
  if (dock.dataset.sig !== sig) {
    dock.dataset.sig = sig;
    dock.innerHTML = timerDockHtml(model);
  } else {
    updateTimerDock();
  }
  return dock;
}
// Odpočet docku se aktualizuje na místě (tickMicro 4×/s), bez přestavby
// tlačítek — prst nemusí hledat posunutý cíl.
function updateTimerDock() {
  const dock = document.getElementById('rx-timer-dock');
  if (!dock || !microState) return;
  const model = currentDockModel();
  if (!model) return;
  const cls = 'rx-timer-dock is-' + model.phase + (model.micro ? ' is-micro' : '')
    + (model.final ? ' is-final' : '') + (model.finished ? ' is-done' : '');
  if (dock.className !== cls) dock.className = cls;
  if (dock.dataset.sig !== [model.kind, model.label, model.finished].join('|')) {
    renderTimerDock();
    return;
  }
  const time = dock.querySelector('.rx-dock-time');
  if (time && time.textContent !== model.timeText) time.textContent = model.timeText;
  const fill = dock.querySelector('.rx-dock-bar-fill');
  if (fill) fill.style.transform = 'scaleX(' + (model.barPct / 100) + ')';
  const ringFg = dock.querySelector('.rxa-ring-fg');
  if (ringFg) ringFg.setAttribute('stroke-dashoffset', String(model.ringDashoffset));
}

// ---------- Balíček K: vlastní klávesnice váha/opakování ----------
// Defenzivně: otevírá se jen u číselných polí v řádku série, hodnotu
// zapisuje přes nativní vstup (setNativeInputValue, stejná cesta jako
// Použít), takže bundle vidí každou změnu. Když selže nebo ji uživatel
// vypne (repapex_keypad=0 / tlačítko Systémová klávesnice), zůstává
// systémová klávesnice. Aktivní řádek se posune nad klávesnici.
let keypadState = null; // {input, field, text, fresh, wasReadOnly}
let keypadSystemFor = null;
function keypadEnabled() {
  try { return localStorage.getItem('repapex_keypad') !== '0'; } catch { return true; }
}
function keypadFieldOf(input) {
  if (!input || input.disabled) return null;
  if (!input.closest('#root .setrow, #root .subrow')) return null;
  if (input.closest('.effcell, .effcell-stp')) return null; // RIR/úsilí: systémová
  if (input.closest('.stp.r')) return 'r';
  if (input.closest('.stp.w')) return 'w';
  const row = input.closest('.setrow, .subrow');
  const inputs = Array.from(row.querySelectorAll('input')).filter((i) => !i.closest('.effcell, .effcell-stp'));
  const idx = inputs.indexOf(input);
  return idx === 1 ? 'r' : idx === 0 ? 'w' : null;
}
function keypadWrite() {
  if (!keypadState) return;
  const { input, text } = keypadState;
  const v = parseNum(text.replace(',', '.'));
  setNativeInputValue(input, text === '' || v === null ? '' : v);
}
function closeKeypad(restoreFocus) {
  const pad = document.getElementById('rx-keypad');
  pad?.remove();
  document.body.classList.remove('rx-keypad-on');
  if (keypadState) {
    const { input, wasReadOnly } = keypadState;
    keypadState = null;
    try {
      input.readOnly = wasReadOnly;
      if (restoreFocus) input.blur();
    } catch {}
    // Během psaní se těžký HUD render odkládá (scheduleRender);
    // po zavření se panel kouče srovná s novými hodnotami.
    scheduleRender();
  }
}
function keypadNextInput(input) {
  const row = input.closest('.setrow-side, .setrow, .subrow');
  if (!row) return null;
  const inputs = Array.from(row.querySelectorAll('input'))
    .filter((i) => !i.disabled && keypadFieldOf(i));
  const idx = inputs.indexOf(input);
  return idx >= 0 && idx + 1 < inputs.length ? inputs[idx + 1] : null;
}
function openKeypad(input) {
  const field = keypadFieldOf(input);
  if (!field || !keypadEnabled()) return false;
  try {
    if (keypadState && keypadState.input !== input) {
      keypadState.input.readOnly = keypadState.wasReadOnly;
    }
    const unit = getActiveContext()?.unit || 'kg';
    const raw = parseNum(input.value);
    keypadState = {
      input, field, unit,
      text: raw === null ? '' : fmtCsNum(raw),
      // Čerstvá hodnota: první číslice nahradí (viz keypadApply),
      // ať se číslice neřetězí za předvyplněnou hodnotu (585).
      fresh: raw !== null,
      wasReadOnly: input.readOnly === true,
    };
    input.readOnly = true; // systémová klávesnice se neotevře
    let pad = document.getElementById('rx-keypad');
    if (!pad) {
      pad = document.createElement('div');
      pad.id = 'rx-keypad';
      pad.setAttribute('role', 'dialog');
      document.body.appendChild(pad);
      pad.addEventListener('pointerdown', (ev) => {
        if (ev.target.closest('button')) ev.preventDefault(); // drž fokus v poli
      });
      pad.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-rx-key]');
        if (btn) keypadPress(btn.dataset.rxKey);
      });
      let touchY = null;
      pad.addEventListener('touchstart', (ev) => { touchY = ev.touches[0]?.clientY ?? null; }, { passive: true });
      pad.addEventListener('touchend', (ev) => {
        const y = ev.changedTouches[0]?.clientY;
        if (touchY !== null && y !== undefined && y - touchY > 56
          && ev.target.closest('.rx-keypad-head')) closeKeypad(true);
        touchY = null;
      }, { passive: true });
    }
    document.body.classList.add('rx-keypad-on');
    renderKeypad();
    // Aktivní řádek nesmí zůstat pod klávesnicí.
    setTimeout(() => {
      const row = input.closest('.setrow, .subrow');
      if (!row) return;
      const padH = pad.getBoundingClientRect().height || 340;
      const rect = row.getBoundingClientRect();
      const vh = window.innerHeight || 0;
      if (vh && rect.bottom > vh - padH - 12) {
        window.scrollBy({ top: rect.bottom - (vh - padH - 24), behavior: 'smooth' });
      }
    }, 60);
    return true;
  } catch {
    // Fallback: cokoli selže, vrať pole systémové klávesnici.
    try { input.readOnly = false; } catch {}
    keypadState = null;
    document.getElementById('rx-keypad')?.remove();
    document.body.classList.remove('rx-keypad-on');
    return false;
  }
}
function renderKeypad() {
  const pad = document.getElementById('rx-keypad');
  if (!pad || !keypadState) return;
  const model = keypadModel(keypadState);
  pad.setAttribute('aria-label', `Klávesnice: ${model.title}`);
  // v1.4.82: při psaní se klávesnice nepřestavuje přes innerHTML
  // (nová tlačítka pod prstem + layout při každém stisku = sekání);
  // struktura se staví jen při změně pole/jednotky, hodnota na místě.
  const sig = [model.field, keypadState.unit || '', model.confirmLabel].join('|');
  if (pad.dataset.sig === sig) {
    const val = pad.querySelector('.rx-keypad-value');
    if (val) {
      const txt = keypadState.text || '—';
      if (val.textContent !== txt) val.textContent = txt;
      val.classList.toggle('is-fresh', !!keypadState.fresh);
    }
    return;
  }
  pad.dataset.sig = sig;
  const stepBtn = (d) => `<button type="button" class="rx-key rx-key--step" data-rx-key="step:${d}"`
    + ` aria-label="${model.title} ${d > 0 ? 'plus' : 'minus'} ${fmtCsNum(Math.abs(d))}">${d > 0 ? '+' : '−'}${fmtCsNum(Math.abs(d))}</button>`;
  const digit = (d) => `<button type="button" class="rx-key" data-rx-key="digit:${d}" aria-label="${d}">${d}</button>`;
  pad.innerHTML = `<div class="rx-keypad-head"><span class="rx-keypad-grip" aria-hidden="true"></span>`
    + `<span class="rx-keypad-title">${escHtml(model.title)}</span>`
    + `<span class="rx-keypad-value${keypadState.fresh ? ' is-fresh' : ''}" aria-live="polite">${escHtml(keypadState.text || '—')}</span>`
    + `<button type="button" class="rx-keypad-close" data-rx-key="close" aria-label="Zavřít klávesnici">Zavřít</button></div>`
    + `<div class="rx-keypad-steps">${model.steps.map(stepBtn).join('')}</div>`
    + `<div class="rx-keypad-grid">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit).join('')}`
    + (model.decimal
      ? '<button type="button" class="rx-key" data-rx-key="decimal" aria-label="Desetinná čárka">,</button>'
      : '<button type="button" class="rx-key" data-rx-key="clear" aria-label="Vymazat hodnotu">C</button>')
    + digit(0)
    + '<button type="button" class="rx-key" data-rx-key="backspace" aria-label="Smazat poslední číslici">⌫</button></div>'
    + `<div class="rx-keypad-foot"><button type="button" class="rx-keypad-system" data-rx-key="system">Systémová klávesnice</button>`
    + `<button type="button" class="rx-keypad-confirm" data-rx-key="confirm">${escHtml(model.confirmLabel)}</button></div>`;
}
function keypadPress(key) {
  if (!keypadState) return;
  // React mohl pole při zápisu remountovat: adoptuj nové pole se
  // stejným významem, ať klávesnice nepíše do odpojeného uzlu.
  if (!keypadState.input.isConnected) {
    const ae = document.activeElement;
    if (ae && ae.tagName === 'INPUT' && keypadFieldOf(ae) === keypadState.field) {
      keypadState.input = ae;
      keypadState.wasReadOnly = ae.readOnly === true;
      ae.readOnly = true;
    }
  }
  if (key === 'close') { closeKeypad(true); return; }
  if (key === 'system') {
    const input = keypadState.input;
    keypadSystemFor = input;
    closeKeypad(false);
    try { input.focus(); input.click(); } catch {}
    return;
  }
  let action = null;
  if (key.startsWith('digit:')) action = { type: 'digit', digit: key.slice(6) };
  else if (key.startsWith('step:')) action = { type: 'step', delta: Number(key.slice(5)) };
  else if (key === 'decimal' || key === 'backspace' || key === 'clear') action = { type: key };
  else if (key === 'confirm') action = { type: 'confirm' };
  if (!action) return;
  const out = keypadApply(keypadState, action);
  keypadState.text = out.text;
  keypadState.fresh = !!out.fresh;
  keypadWrite();
  try { navigator.vibrate?.(8); } catch {}
  if (out.done) {
    const next = keypadNextInput(keypadState.input);
    if (next && out.nextField) {
      openKeypad(next);
      try { next.focus({ preventScroll: true }); } catch {}
    } else if (next && keypadState.field === 'r') {
      // Jednostranná série: po levém opakování pokračuj pravou stranou.
      openKeypad(next);
      try { next.focus({ preventScroll: true }); } catch {}
    } else {
      closeKeypad(true);
    }
    scheduleRender();
    return;
  }
  renderKeypad();
}

function removeGymChrome() {
  document.getElementById('rx-thumbbar')?.remove();
  document.getElementById('rx-rest-dim')?.remove();
  document.getElementById('rx-timer-dock')?.remove();
  document.querySelectorAll('.rx-set-table-head').forEach((n) => n.remove());
  document.body.classList.remove('rx-thumbbar-on', 'rx-timer-dock-on');
  closeKeypad(false);
  syncWakeLock(false);
}

// Nativní popisy cviku a sérií (velké .exnote karty, poznámky
// sérií, fáze .setph) zabíraly nad sériemi většinu obrazovky.
// Texty se zkopírují do sbaleného bloku Provedení a originály se
// skryjí třídou (žádné přesouvání React uzlů). .progline zůstává
// viditelná (je to akce nastavení progrese), jen kompaktnější.
// Když HUD zmizí, removePanel třídu sundá a popisy se vrátí.
let nativeDescList = [];
let lastServicedCards = [];
function collectNativeDesc(rec) {
  nativeDescList = [];
  try {
    // Všechny obsloužené karty (v1.4.84): popisy se skrývají všude
    // stejně, do sbaleného Provedení jdou texty aktivního cviku.
    // Když objevování kartu nenašlo, záloha je karta aktivních modelů.
    let cards = lastServicedCards.filter((x) => x.card);
    if (!cards.length) {
      const first = (rec?.models || []).find((m) => m.container);
      const card = first?.container?.closest('.card, .ss-card');
      if (!card) return;
      cards = [{ card, isActive: true }];
    }
    const take = (bucket) => (el) => {
      bucket.push({ text: el.textContent || '' });
      if (!el.classList.contains('rx-native-desc')) el.classList.add('rx-native-desc');
    };
    for (const serviced of cards) {
      const card = serviced.card;
      const bucket = serviced.isActive ? [] : null;
      // .exnote je před kartou sérií téhož cviku: ber jen předchozí
      // sourozence karty (a jejích předků), nikdy popis jiného cviku
      // ze supersetu/swipe; sourozenec s vlastní hlavičkou sérií
      // znamená jiný cvik a dál se nehledá.
      const exGroups = [];
      let node = card;
      for (let depth = 0; node && node.parentElement && depth < 4; depth++, node = node.parentElement) {
        let sib = node.previousElementSibling;
        let stop = false;
        while (sib) {
          if (sib.querySelector?.('.sethead')) { stop = true; break; }
          const notes = sib.classList?.contains('exnote')
            ? [sib]
            : Array.from(sib.querySelectorAll?.('.exnote') || [])
              .filter((el) => !el.closest('#repapex-inline-coach'));
          if (notes.length) {
            const group = [];
            notes.forEach(take(group));
            exGroups.unshift(group);
          }
          sib = sib.previousElementSibling;
        }
        if (exGroups.length || stop) break;
      }
      const setItems = [];
      card.querySelectorAll('.setph, .setnote-line').forEach(take(setItems));
      if (bucket) {
        nativeDescList = nativeDescTexts([...exGroups.flat(), ...setItems]);
      }
    }
  } catch { nativeDescList = []; }
}

// Instrukce provedení + typu série pro inline panel (defenzivně).
function guideHtml(rec, ctx, collapsed) {
  if (!ctx) return '';
  const set = ctx.entry.sets?.[rec.setIndex];
  let type = rec.mode === 'bo' ? 'backoff' : rec.mode === 'rp' ? 'rp' : rec.mode;
  if (set && isWarmupSet(set)) type = 'warmup';
  else if (set?.dropSet || set?.intensifier?.type === 'dropset') type = 'drop';
  else if (set?.cluster || set?.intensifier?.type === 'cluster') type = 'cluster';
  else if (set?.fst || set?.intensifier?.type === 'fst') type = 'fst';
  else if (parseNum(set?.pct1rm) || parseNum(set?.percent1rm)) type = 'pct';
  const fallbackNote = cleanGuideNote(ctx.prescription?.shortNote || ctx.entry.note || ctx.config?.note || '');
  const exercise = {
    name: ctx.entry.target?.name || ctx.hybridMeta?.name || ctx.config?.name || ctx.prescription?.name || '',
    shortNote: fallbackNote,
    muscleLabel: ctx.prescription?.muscleLabel || ctx.config?.muscleLabel || null,
    restPause: rec.rpMicro ? { microRestSec: rec.rpMicro } : null,
  };
  const stylesApi = typeof window !== 'undefined' ? (window.RepApexStyles || window.OpenGymStyles) : null;
  const guide = executionGuideFrom(stylesApi, {
    exerciseId: ctx.entry.id, entry: ctx.entry, exercise,
    prescription: ctx.prescription || exercise,
    config: ctx.config, S: ctx.S, setType: type, set,
    name: exercise.name,
  });
  // Instrukce aktivní série: setInstruction(set, exercise, style)
  // -> {title, instruction, restSec, stopWhen}; bez API fallback výše.
  let guideLine = null;
  if (stylesApi && typeof stylesApi.setInstruction === 'function' && set) {
    try {
      const si = stylesApi.setInstruction({
        kind: isWarmupSet(set) ? 'warmup' : 'working',
        role: type === 'backoff' ? 'backoff' : type === 'top' ? 'top' : set.rpMini ? 'rp-mini' : null,
        rpMini: !!set.rpMini,
        repsMin: parseNum(set.pdfRepsMin) ?? parseNum(set.targetReps),
        repsMax: parseNum(set.pdfRepsMax) ?? parseNum(set.targetReps),
        restSeconds: parseNum(set.restSec),
        microRestSec: rec.rpMicro || 15,
        percent1RM: parseNum(set.percent1RM) ?? parseNum(set.pct1rm),
        rir: set.rir != null ? [set.rir, set.rir] : null,
        dropSet: type === 'drop' ? true : undefined,
        cluster: type === 'cluster' ? true : undefined,
      }, exercise, type === 'fst' ? 'fst7' : undefined);
      if (si && si.instruction) {
        guideLine = `${si.title}: ${si.instruction} ${si.stopWhen || ''}`.trim();
      }
    } catch { guideLine = null; }
  }
  if (!guideLine) {
    guideLine = (guide && typeof guide === 'object' && (guide.setLine || guide.line || guide.setGuide))
      || setTypeGuide(type, { microSec: rec.rpMicro || 15, restSec: parseNum(set?.restSec) });
  }
  const rows = guideRows(guide, fallbackNote);
  /* Postava svalů v kartě cviku (v1.4.79): hlavní sval červeně na
   * stejné komponentě jako kouč/statistiky, kompaktní varianta. */
  let figure = '';
  try {
    const silApi = typeof window !== 'undefined' ? window.RepApexBodySilhouette : null;
    const label = String(exercise.muscleLabel || '').toLowerCase();
    const keyMap = [
      [/hrud|prsa|chest|pect/, 'chest'], [/ramen|delt|shoulder/, 'shoulders'],
      [/biceps/, 'biceps'], [/triceps/, 'triceps'], [/předlok|forearm/, 'forearms'],
      [/břich|abs|core|střed/, 'abs'], [/trap/, 'traps'],
      [/zád|lat|back/, 'back'], [/zadní|hamstring|hýžd|glute/, 'posterior'],
      [/steh|quad|kvadr/, 'thighs'], [/lýtk|calv/, 'calves'],
    ];
    const hit = keyMap.find(([re]) => re.test(label));
    if (silApi?.html && hit) {
      figure = silApi.html({ mode: 'load', compact: true, legend: false,
        entries: [{ key: hit[1], value: 1, detail: 'hlavní sval: ' + exercise.muscleLabel }] });
    }
  } catch { figure = ''; }
  // Popis cviku a sérií z nativních karet: až tady, po rozkliknutí.
  const descHtml = nativeDescList.length
    ? '<div class="rx-guide-body rx-native-desc-list">'
      + '<p class="rx-guide-note"><b>Popis cviku a sérií</b></p>'
      + nativeDescList.map((t) => `<p class="rx-guide-note">${escHtml(t)}</p>`).join('')
      + '</div>'
    : '';
  // Dlouhý popis plánu se v kartě cviku nezobrazuje (Honza 19. 12. 2026):
  // zůstává jen řádek série a řádky provedení (postoj, dráha, tempo…).
  const body = (figure || '') + (rows.length
    ? `<dl class="rx-guide-body">${rows.map((r) => `<div><dt>${escHtml(r.label)}</dt><dd>${escHtml(r.text)}</dd></div>`).join('')}</dl>`
    : '<div class="rx-guide-body"><p class="rx-guide-note">Pro tento cvik zatím není uložená instrukce.</p></div>');
  // Provedení: stejné chování i šipka jako ostatní bloky (details +
  // summary, stav z S.repapexCoach.collapsed.guide, výchozí sbaleno).
  const isCollapsed = collapsed !== false;
  return `<details class="rx-guide rx-collapse ${isCollapsed ? 'is-collapsed' : 'is-expanded'}" data-rx-block="guide"${isCollapsed ? '' : ' open'}>`
    + `<summary data-rx-collapse="guide" aria-expanded="${!isCollapsed}" aria-controls="rx-collapse-guide">Provedení</summary>`
    + `<div class="rx-collapse-body" id="rx-collapse-guide">`
    + `<p class="rx-set-guide"><b>${escHtml(techniqueGlyph(type === 'rp' ? 'rest-pause' : type))}</b> ${escHtml(guideLine)}</p>`
    + `${body}</div></details>`;
}

// Srovná DOM bloků s uloženým stavem jen změnou atributů (žádné
// innerHTML, žádná mutace, když už stav sedí — observer se nezacyklí).
function syncCollapsedDom(panel, S) {
  if (!panel || !S) return;
  const state = collapsedStateOf(S);
  panel.querySelectorAll('[data-rx-block]').forEach((block) => {
    const key = block.dataset.rxBlock;
    if (!RX_COLLAPSE_KEYS.includes(key)) return;
    const collapsed = state[key];
    block.classList.toggle('is-collapsed', collapsed);
    block.classList.toggle('is-expanded', !collapsed);
    const head = block.querySelector(':scope > [data-rx-collapse], :scope > .rx-inline-coach-row > [data-rx-collapse]');
    if (head && head.getAttribute('aria-expanded') !== String(!collapsed)) {
      head.setAttribute('aria-expanded', String(!collapsed));
    }
    const arrow = head?.querySelector('.rx-collapse-arrow');
    if (arrow && arrow.textContent !== collapseArrow(collapsed)) {
      arrow.textContent = collapseArrow(collapsed);
    }
    if (block.tagName === 'DETAILS') {
      if (block.open === collapsed) block.open = !collapsed;
    } else {
      const bodyEl = block.querySelector(':scope > .rx-collapse-body');
      if (bodyEl && bodyEl.hidden !== collapsed) bodyEl.hidden = collapsed;
    }
  });
}

// Klepnutí na hlavičku bloku: uloží nový stav do dat aplikace a DOM
// přepne na místě. Řádky sérií, časovač pauzy i palcová lišta se
// vůbec nedotýkají; render po zápisu do store má stejný sig (viz
// panelStaticSig), takže panel se nepřekreslí přes innerHTML.
function handleCollapseToggle(key) {
  if (!RX_COLLAPSE_KEYS.includes(key)) return false;
  let next = null;
  const ok = commitStore((S) => { next = toggleCollapsedBlock(S, key); });
  if (!ok || next === null) return false;
  const panel = document.getElementById('repapex-inline-coach');
  const S = getStoreState();
  if (panel && S) syncCollapsedDom(panel, S);
  try { navigator.vibrate?.(8); } catch {}
  scheduleRender();
  return true;
}

function renderCoreDock() {
  renderQueued = false;
  const removePanel = () => {
    document.querySelectorAll('.rx-set-ctx[data-rx-ctx-for]').forEach((n) => n.remove());
    document.querySelectorAll('.rx-set-table-head').forEach((n) => n.remove());
    document.querySelectorAll('.rx-card-rir').forEach((n) => n.classList.remove('rx-card-rir'));
    document.querySelectorAll('.rx-burst-subrow').forEach((n) => n.classList.remove('rx-burst-subrow'));
    lastServicedCards = [];
    // Bez HUD se nativní popisy vrací na své místo.
    document.querySelectorAll('.rx-native-desc').forEach((n) => n.classList.remove('rx-native-desc'));
    nativeDescList = [];
    const panel = document.getElementById('repapex-inline-coach');
    if (panel) panel.remove();
    const layer = document.getElementById('repapex-core-layer');
    if (layer && layer.innerHTML !== '') { layer.innerHTML = ''; layer.dataset.sig = ''; }
    removeGymChrome();
  };
  if (!isActiveWorkoutScreen()) { removePanel(); return; }
  if (Date.now() < hudLockedUntil) return;

  const rec = computeActiveHudState();
  if (!rec) { removePanel(); return; }

  const anchor = findExerciseAnchor();
  if (!anchor || !anchor.parentElement) { removePanel(); return; }

  // Tag visible RP mini-rows so CSS can mark them (purple rail + RP label).
  // Balíček 1: nově označený RP řádek navíc postupně najede (slide-in),
  // hotové řádky dostanou statickou fajfku a PR skupiny zlatý odznak.
  const animCtx = getActiveContext();
  const servicedCards = animCtx ? discoverServicedCards(animCtx) : [];
  lastServicedCards = servicedCards;
  // Nativní burst řádky („Blok 1 … 15 s“) označit na všech kartách:
  // CSS je skryje, protože přidaná minisérie se převádí na RP
  // mini-řádek (opengym-programs) a Blok by byl duplicitní zobrazení
  // téže minisérie. Shazování (.subrow Drop) zůstává viditelné.
  document.querySelectorAll('#root .subrow').forEach((row) => {
    const label = row.querySelector('.subn')?.textContent || '';
    const removeBtn = row.querySelector('button[aria-label]');
    const isBurst = isBurstSubrowLabel(label)
      || /^(Odstranit blok|Remove burst)$/i.test(removeBtn?.getAttribute('aria-label') || '');
    row.classList.toggle('rx-burst-subrow', isBurst);
  });
  // Balíček K + v1.4.84: stav řádku, skrytí nativního RIR, RP
  // štítky, fajfky a PR odznaky pro všechny karty na obrazovce,
  // ne jen aktivní cvik. Druhá karta supersérie tak vypadá stejně
  // jako první (proužek s RIR pilulkou místo nativního stepperu).
  for (const serviced of servicedCards) {
    const entryCtx = serviced.ctx;
    const sets = serviced.entry.sets || [];
    const prParents = prParentsFor(serviced.entry, serviced.entryIdx);
    // Karta v režimu RIR: nativní buňky RIR se skrývají i na
    // řádcích, které se nepodařilo spárovat se sérií (CSS třída
    // na kartě). Režim RPE třídu nedostane a buňky zůstávají.
    if (serviced.card) {
      const cardRir = Array.from(serviced.card.querySelectorAll('.effcell, .effcell-stp'))
        .some((el) => /RIR/i.test(el.getAttribute('aria-label') || '')
          || /RIR/i.test(el.querySelector('.val')?.getAttribute('aria-label') || '')
          || /^\s*RIR\s*$/.test(el.textContent || ''));
      serviced.card.classList.toggle('rx-card-rir', cardRir);
    }
    for (const m of serviced.models || []) {
      const c = m.container;
      if (!c) continue;
      const wasRp = c.classList.contains('rx-rp-row');
      // Holé RIR bundlu v nativním řádku pryč: RIR nese pilulka
      // v proužku pod řádkem. Jen když je nativní buňka opravdu RIR
      // (režim RPE se neskrývá, ten proužek nenahrazuje).
      const nativeRir = Array.from(c.querySelectorAll('.effcell, .effcell-stp'))
        .some((el) => /RIR/i.test(el.getAttribute('aria-label') || '')
          || /RIR/i.test(el.querySelector('.val')?.getAttribute('aria-label') || '')
          || /^\s*RIR\s*$/.test(el.textContent || ''));
      c.classList.toggle('rx-hide-native-rir', nativeRir);
      const rowCls = setRowClasses(sets, m.setIndex);
      for (const cls of ['rx-set-table-row', 'rx-row-active', 'rx-row-done', 'rx-row-warmup', 'rx-row-rp', 'rx-rp-row', 'rx-work-start']) {
        c.classList.toggle(cls, rowCls.includes(cls));
      }
      // Rodič RP skupiny nese spojnicu k mini-řádkům.
      const hasRpMinis = sets.some((x) => x && x.rpMini && rpParentIndex(sets, sets.indexOf(x)) === m.setIndex);
      c.classList.toggle('rx-rp-parent', hasRpMinis);
      if (m.set.rpMini) {
        c.dataset.rpLabel = m.set.dropMini ? 'D' + (m.set.dropIndex || m.set.rpIndex || 1) : 'RP' + (m.set.rpIndex || 1);
        if (!wasRp) {
          c.style.setProperty('--rxa-i', String((m.set.rpIndex || 1) - 1));
          c.classList.add('rxa-rp-in');
        }
      } else {
        delete c.dataset.rpLabel;
      }
      if (isSetDone(m.set)) {
        const created = ensureCheckBadge(c, false);
        if (created && pendingDraw && serviced.isActive
          && pendingDraw.key === setKeyOf(entryCtx.S.active, serviced.entry, m.set, m.setIndex)
          && Date.now() - pendingDraw.at < 2000) {
          pendingDraw = null;
          ensureCheckBadge(c, true);
          flashRow(c);
        }
      } else c.querySelector(':scope > .rxa-check')?.remove();
      if (prParents.has(rpParentIndex(sets, m.setIndex))) {
        c.classList.add('is-pr');
        ensurePrBadge(c, prTypeLabelFor(entryCtx.S, serviced.entry, m.setIndex));
      } else {
        c.classList.remove('is-pr');
        c.querySelector(':scope > .rxa-pr-badge')?.remove();
      }
    }
  }

  const ctxRows = animCtx ? ctxRowsFor(animCtx) : [];
  renderSetContext(rec, animCtx, ctxRows, servicedCards);
  const badgeCls = rec.mode === 'top' ? 'is-top' : rec.mode === 'bo' ? 'is-bo' : rec.mode === 'rp' ? 'is-rp' : 'is-straight';
  const valTxt = rec.w > 0 ? `${rec.w} ${rec.unit} × ${rec.r ?? '—'}` : `— × ${rec.r ?? '—'}`;
  // F12: in back-off mode the e1RM comes from the top set, so label its source.
  const e1Txt = rec.e1rm > 0 ? (rec.mode === 'bo' ? `e1RM top setu ${rec.e1rm} ${rec.unit}` : `e1RM ${rec.e1rm} ${rec.unit}`) : '0–1 RIR';
  const hintTxt = rec.mode === 'rp'
    ? `Rest-pause minisérie — po hlavní sérii ${rec.rpMicro ?? 15} s pauza, pak pokračuj stejnou vahou`
    : rec.mode === 'bo'
      ? 'Back-off dopočítaný z top setu'
      : rec.mode === 'top'
        ? (rec.rpMicro ? `Top set do selhání, pak rest-pause (mikro-pauza ${rec.rpMicro} s)` : 'Top set — drž techniku, konči na RIR 0–1')
        : 'Rovné série — stejná váha, přidej opakování';
  // Balíček A: čip připravenosti (skóre jen z tréninkových dat) a návrh
  // autoregulace podle zahřívacích sérií — návrh se aplikuje jen tlačítkem.
  const collapsed = collapsedStateOf(animCtx?.S);
  const readyHtml = rec.readiness
    ? collapsibleBlockHtml('readiness',
      `<span class="rx-chip is-ready-${rec.readiness.band}">${rec.readiness.score === null ? 'Připravenost: málo dat' : rec.readiness.confidence === 'low' ? `Připravenost cca ${rec.readiness.scoreDisplay ?? rec.readiness.score} % (nízká jistota)` : `Připravenost ${rec.readiness.score} %`}</span>`,
      `<p class="rx-ready-reason">${escHtml(rec.readiness.reason)}</p>`,
      collapsed.readiness, 'rx-ready-block')
    : '';
  const autoregHtml = rec.autoreg
    ? `<div class="rx-autoreg"><span class="rx-autoreg-txt">Autoregulace: ${rec.autoreg.reason}</span><button type="button" class="rx-btn rx-btn--primary rx-btn--sm" data-hud-autoreg="1">Použít</button><button type="button" class="rx-btn rx-btn--ghost rx-btn--sm" data-hud-autoreg-dismiss="1">Skrýt</button></div>`
    : '';

  // Balíček C: jeden přehledný řádek (badge, hodnota, Použít). e1RM,
  // schéma a hint nejsou další řádky — jsou v title/aria-label hodnoty.
  // Slot pauzy má rezervovanou výšku (CSS), takže série neposkakují.
  // Balíček K: panel kouče s „proč“ — doporučení + důvod jednou větou
  // (min. 15 px v CSS), připravenost jen na začátku (readyHtml výše).
  const activeCtxRow = ctxRows.find((r) => r.setIndex === rec.setIndex) || null;
  const lastForWhy = activeCtxRow?.last
    ? { w: Math.round((animCtx?.unit === 'lb' ? activeCtxRow.last.weightKg / 0.45359237 : activeCtxRow.last.weightKg) * 10) / 10, r: activeCtxRow.last.reps }
    : null;
  const why = coachWhyLine({
    mode: rec.mode, last: lastForWhy,
    target: { w: rec.w > 0 ? rec.w : null, r: rec.r },
    unit: rec.unit, rpMicro: rec.rpMicro, factor: rec.factor,
  });
  const whyHtml = `<p class="rx-coach-why"><strong>${escHtml(why.headline)}</strong>`
    + `<span>Proč: ${escHtml(why.why)}</span></p>`;
  const schemeTxt = (rec.chips || []).map((c) => c.txt).join(' · ');
  const detailTxt = [e1Txt, schemeTxt, hintTxt].filter(Boolean).join(' · ');
  const micro = microHtml(rec.entryIdx);
  // Sbalitelné bloky (v1.4.81): kouč (řádek TOP SET + Použít vždy
  // viditelné), připravenost, nastavení stroje, provedení. Slot pauzy
  // je mimo bloky a vždy viditelný, takže časovač sbalení neovlivní.
  const coachHtml = coachPanelHtml({
    badgeCls, badgeTxt: rec.badgeTxt, valTxt, detailTxt,
    bodyHtml: whyHtml
      + `<p class="rx-coach-detail">${escHtml(detailTxt)}</p>`
      + autoregHtml,
    collapsed: collapsed.coach,
  });
  collectNativeDesc(rec);
  const html = `
    ${coachHtml}
    ${readyHtml}
    ${animCtx ? setupRowHtml(animCtx) : ''}
    ${guideHtml(rec, animCtx, collapsed.guide)}
    <div class="rx-pause-slot" data-pause-slot>${micro}</div>
  `;
  const staticSig = panelStaticSig(html, micro);

  let panel = document.getElementById('repapex-inline-coach');
  if (!panel) {
    panel = document.createElement('section');
    panel.id = 'repapex-inline-coach';
    panel.setAttribute('aria-label', 'Doporučení pro aktuální sérii');
  }
  const panelCls = 'rx-inline-coach is-' + rec.mode;
  if (panel.className !== panelCls) panel.className = panelCls;
  // Preferred spot: right after the "Plán: …" line, above the sets card.
  const planLine = findPlanLine();
  if (planLine && planLine.parentElement) {
    if (panel.previousElementSibling !== planLine) planLine.after(panel);
  } else if (panel.parentElement !== anchor.parentElement || panel.nextElementSibling !== anchor) {
    anchor.parentElement.insertBefore(panel, anchor);
  }
  // Balíček C: během pauzy se panel nepřekresluje přes innerHTML — čas,
  // proužek a prstenec se aktualizují na místě, takže tlačítko Použít
  // neztratí fokus a prst nemusí hledat posunutý cíl.
  if (panel.dataset.sig !== staticSig) {
    panel.dataset.sig = staticSig;
    panel.innerHTML = html;
    const setupInput = panel.querySelector('#rx-setup-input');
    if (setupInput && setupEditState.editing) setupInput.value = setupEditState.draft;
  } else {
    updatePauseSlot(panel, rec.entryIdx);
  }
  // Stav sbalení se srovná na místě (i po obnově zálohy), bez rebuildů.
  syncCollapsedDom(panel, animCtx?.S);
  renderThumbBar(rec, animCtx);
  renderTimerDock();
  renderRestDim(rec, animCtx);
  syncWakeLock(true);
}

let renderTimes = [];
function scheduleRender() {
  // v1.4.82: během psaní na vlastní klávesnici se těžký HUD render
  // (kouč, postava svalů, historie, setContextRows) odkládá až na
  // zavření/potvrzení. Každý stisk číslice dřív přes input event +
  // store + observer spustil celý renderCoreDock a psaní se sekalo.
  // Hodnota v řádku se mění okamžitě přes React, časovač pauzy běží
  // dál vlastní cestou (updateTimerDock); panel se srovná po zavření
  // (closeKeypad volá scheduleRender).
  if (keypadState) return;
  if (renderQueued) return;
  // Circuit breaker (v1.4.69): kdyby budoucí vrstva znovu vytvořila
  // smyčku observer→render→mutace, render se zpomalí na max ~4/s
  // místo saturace hlavního vlákna 60–120×/s.
  const now = Date.now();
  renderTimes = renderTimes.filter((t) => now - t < 2000);
  renderQueued = true;
  // Výjimka v renderu nesmí shodit stránku ani zaseknout frontu:
  // panel zůstane v předchozím stavu a další změna to zkusí znovu.
  const runRender = () => { try { renderCoreDock(); } catch { renderQueued = false; } };
  if (renderTimes.length > 60) {
    setTimeout(() => { renderTimes.push(Date.now()); requestAnimationFrame(runRender); }, 250);
    return;
  }
  renderTimes.push(now);
  requestAnimationFrame(runRender);
}

function unifyExternalModules() {
  const hubLaunchExists = !!document.getElementById('training-hub-launch');
  for (const btn of document.querySelectorAll('button')) {
    if (btn.closest('#repapex-core-layer')) continue;
    if (shouldHideFab({ id: btn.id, className: btn.className, text: btn.textContent }, hubLaunchExists)) {
      btn.classList.add('rx-unified-fab');
    } else {
      btn.classList.remove('rx-unified-fab');
    }
  }

  const mtTitle = Array.from(document.querySelectorAll('h1, h2, h3, div, span')).find(
    (el) => isVisible(el) && el.tagName !== 'BUTTON' && el.children.length === 0 && /^Moje tréninky$/i.test((el.textContent || '').trim())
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
    (b) => isVisible(b) && /^Zpět$/i.test((b.textContent || '').trim()) && b.getBoundingClientRect().top < 95
  );
  const closeBtn = Array.from(document.querySelectorAll('button')).find(
    (b) => isVisible(b) && /^Zavřít$/i.test((b.textContent || '').trim()) && b.getBoundingClientRect().top < 95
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

let unifyQueued = false;
let unifyLastAt = 0;
function onDomChange() {
  // Během psaní na klávesnici ani unify sken celého DOM (v1.4.82);
  // po zavření klávesnice scheduleRender panel srovná.
  if (keypadState) return;
  // Unify skenuje celý DOM; běží max ~4×/s a slučuje se do snímku,
  // ne synchronně na každou dávku mutací observeru.
  const now = Date.now();
  if (!unifyQueued && now - unifyLastAt >= 250) {
    unifyQueued = true;
    requestAnimationFrame(() => {
      unifyQueued = false;
      unifyLastAt = Date.now();
      try { unifyExternalModules(); } catch {}
    });
  }
  scheduleRender();
}

if (typeof document !== 'undefined') {
  // Balíček K: vlastní klávesnice u polí váha/opakování. Capture fáze,
  // ať se systémová klávesnice nestihne otevřít; při selhání/vypnutí
  // se nic neblokuje a běží systémová.
  document.addEventListener('focusin', (ev) => {
    const input = ev.target;
    if (!input || input.tagName !== 'INPUT') return;
    if (keypadSystemFor === input) return;
    if (keypadState && keypadState.input === input) return;
    if (keypadFieldOf(input)) openKeypad(input);
  }, true);
  document.addEventListener('pointerdown', (ev) => {
    const input = ev.target.closest?.('#root .setrow input, #root .subrow input');
    if (input && keypadSystemFor !== input && keypadFieldOf(input)) {
      if (!keypadState || keypadState.input !== input) openKeypad(input);
      return;
    }
    if (keypadState && !ev.target.closest('#rx-keypad')
      && ev.target !== keypadState.input) closeKeypad(false);
  }, true);
  document.addEventListener('focusout', (ev) => {
    if (keypadSystemFor === ev.target) keypadSystemFor = null;
  }, true);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && keypadState) closeKeypad(true);
  });
  // RepApex 3.5.2: rozbalení bloků (Provedení, Foto, Nastavení stroje…) spolehlivě i na
  // dotykovém telefonu. Blok leží ve „swipe“ kartě sady, která si při klepnutí může
  // přivlastnit ukazatel — click pak nemíří na hlavičku a nic se nestalo. Hlavičku si
  // proto pamatujeme už při pointerdown a klik zpracujeme v capture fázi, dřív než
  // swipe karta nebo React. Po rozbalení blok posuneme nad spodní lištu „Hotovo“.
  let rxDownHead = null, rxDownX = 0, rxDownY = 0;
  document.addEventListener('pointerdown', (ev) => {
    rxDownHead = ev.target.closest?.('[data-rx-collapse]') || null;
    rxDownX = ev.clientX; rxDownY = ev.clientY;
  }, true);
  document.addEventListener('click', (ev) => {
    let head = ev.target.closest?.('[data-rx-collapse]') || null;
    if (!head && rxDownHead && rxDownHead.isConnected
      && Math.hypot(ev.clientX - rxDownX, ev.clientY - rxDownY) < 14) head = rxDownHead;
    rxDownHead = null;
    if (!head || !head.closest('#repapex-inline-coach, #repapex-core-layer')) return;
    ev.preventDefault();
    ev.stopPropagation();
    const key = head.dataset.rxCollapse;
    if (!handleCollapseToggle(key)) return;
    setTimeout(() => {
      const block = document.querySelector('#repapex-inline-coach [data-rx-block="' + key + '"], #repapex-core-layer [data-rx-block="' + key + '"]');
      if (!block || block.classList.contains('is-collapsed')) return;
      const bar = document.getElementById('rx-thumbbar');
      const barTop = bar && bar.getClientRects().length ? bar.getBoundingClientRect().top : window.innerHeight;
      const r = block.getBoundingClientRect();
      const overflow = r.bottom - (barTop - 12);
      if (overflow > 0) {
        const by = Math.min(overflow, Math.max(0, r.top - 72));
        if (by > 0) window.scrollBy({ top: by, behavior: 'smooth' });
      }
    }, 60);
  }, true);
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('#rx-thumbbar')) cancelChoreo();
    const rirToggle = ev.target.closest('.rx-set-ctx button[data-rx-rir-toggle]');
    if (rirToggle) { handleRirToggle(rirToggle); return; }
    const rirBtn = ev.target.closest('.rx-set-ctx button[data-rx-rir]');
    if (rirBtn) { handleRirClick(rirBtn); return; }
    const layer = ev.target.closest('#repapex-inline-coach, #repapex-core-layer');
    if (!layer) return;
    const collapseHead = ev.target.closest('[data-rx-collapse]');
    if (collapseHead) {
      // Summary Provedení by details přepnulo samo; stav řídíme my,
      // aby se uložil a šipka/aria seděly s ostatními bloky.
      ev.preventDefault();
      handleCollapseToggle(collapseHead.dataset.rxCollapse);
      return;
    }
    if (ev.target.closest('button[data-hud-setup-edit]')) {
      const ctx = getActiveContext();
      if (ctx) {
        setupEditState = {
          editing: true,
          draft: machineSetupNoteOf(ctx.S, ctx.entry.id),
          entryKey: entryKeyOf(ctx.S.active, ctx.entry),
        };
        scheduleRender();
        setTimeout(() => {
          const input = document.getElementById('rx-setup-input');
          if (input) { input.focus(); input.select(); }
        }, 60);
      }
      return;
    }
    if (ev.target.closest('button[data-hud-setup-save]')) { saveMachineSetup(); return; }
    if (ev.target.closest('button[data-hud-setup-cancel]')) {
      setupEditState = { editing: false, draft: '', entryKey: null };
      scheduleRender();
      return;
    }
    // Balíček A: autoregulace — Použít zapíše navrženou top váhu,
    // Skrýt návrh pro tento trénink odmítne. Nic se nemění samo.
    const autoregBtn = ev.target.closest('button[data-hud-autoreg]');
    if (autoregBtn) {
      try { navigator.vibrate?.(15); } catch {}
      if (applyAutoreg()) {
        autoregBtn.textContent = 'Hotovo ✓';
        autoregBtn.classList.add('is-done');
        hudLockedUntil = Date.now() + 1100;
        setTimeout(scheduleRender, 1150);
      }
      return;
    }
    if (ev.target.closest('button[data-hud-autoreg-dismiss]')) { dismissAutoreg(); return; }
    const btn = ev.target.closest('button[data-hud-apply]');
    if (!btn) return;

    try {
      navigator.vibrate?.(15);
    } catch {}

    if (applyRecommendation()) {
      btn.textContent = 'Hotovo ✓';
      btn.classList.add('is-done');
      hudLockedUntil = Date.now() + 1100;
      setTimeout(scheduleRender, 1150);
    }
  });

  document.addEventListener('input', (ev) => {
    if (ev.target && ev.target.id === 'rx-setup-input') {
      setupEditState.draft = ev.target.value;
      return;
    }
    scheduleRender();
  }, true);

  // Balíček D: sdílený observer (repapex-dom-observer.js); HUD jako
  // jediný potřebuje i atributy class/aria-checked.
  const startObserving = () => {
    window.RepApexDomObserver?.subscribe(onDomChange, { attributes: true });
    onDomChange();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObserving);
  else startObserving();

  try {
    window.OpenGymHybridRuntime?.store?.subscribe?.((now, old) => {
      if (now?.S?.active !== old?.S?.active) trackDoneTransitions();
      scheduleRender();
    });
  } catch {}
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isActiveWorkoutScreen()) syncWakeLock(true);
  });
  trackDoneTransitions();
  // Balíček A: core kouče přednačíst, ať je připravenost/autoregulace/
  // chytrá pauza k dispozici hned při prvním zaškrtnutí série.
  // Revize výkonu: až ve volném čase po startu — 142 kB jádra nemá
  // blokovat první vykreslení domova; v tréninku ho render vyžádá
  // i bez přednačtení (ensureCoachCore je idempotentní).
  const preloadCore = () => { ensureCoachCore().then(() => scheduleRender()); };
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(preloadCore, { timeout: 3000 });
  } else {
    setTimeout(preloadCore, 1500);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { entryKeyOf, setKeyOf, selectCardPartition, shouldHideFab, parseNum, weightStepFor, roundToStep, calcE1RM, backoffFromData, backoffFactorFromData, targetRepsOf, isSetDone, restKindForSet, fmtClock, epleyE1rm, rpParentIndex, groupComplete, groupE1rmKg, bestHistoricalE1rm, isPrForSet, ringFraction, ringDashoffset, ringPhase, setRepsOf, repsRangeOf, workoutAtStart, escHtml, rirButtonOn, RX_RIR_VALUES, chosenRirOf, rirTargetOf, rirTargetText, rirValueText, rirLabelText, rirHintText, nextRirValue, rirPickerHtml, techniqueGlyph, nextUndoneSetIndex, thumbBarModel, shouldWakeLock, NEXT_ACTION_STEPS, nextActionTotalMs, rpSequenceModel, setTypeGuide, executionGuideFrom, guideRows, cleanGuideNote, fmtCsNum, setRowState, setRowClasses, setTableRows, timerDockModel, keypadModel, keypadApply, coachWhyLine, lastWarmupRpValues, RX_COLLAPSE_KEYS, isBlockCollapsed, collapsedStateOf, toggleCollapsedBlock, collapseArrow, collapseHeaderHtml, collapsibleBlockHtml, coachPanelHtml, panelStaticSig, setStripHtml, nativeDescTexts, assignCardEntries, isBurstSubrowLabel };
}
