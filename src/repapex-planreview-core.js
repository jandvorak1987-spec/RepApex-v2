/*
 * RepApex v2.6 · Hodnocení plánu – výpočetní jádro (čisté funkce, bez DOM a bez store).
 *
 * Vstup: historie tréninků, sestavy, rozvrh, check-iny (bolest svalů / kloubů) a funkce, která
 * pro cvik vrátí hlavní a pomocné svaly. Výstup: stav (sbírám data / hodnocení), přehled svalů
 * a nanejvýš 3 návrhy změn s vysvětlením „proč“.
 *
 * Zásady (viz README 2.6.0):
 *  - e1RM podle Epleyho jen ze sérií 1–12 opakování, bez rozcvičení, bez deload tréninků;
 *    u rest-pause jen hlavní část. Trend = Theil–Senův sklon přes posledních 4–8 tréninků cviku.
 *  - Hodnotí se až od 21 dnů dat a aspoň 2 tréninků týdně; cvik potřebuje 4 tréninky za 3+ týdny.
 *  - Nanejvýš 3 návrhy, 1 na sval, ±2 série na sval; frekvence se nikdy nekombinuje s objemem.
 *  - Sval změněný v posledních 28 dnech se znovu nemění; odmítnutý návrh se 28 dní neukazuje.
 *  - Bolest kloubu je bezpečnostní pravidlo a může přijít kdykoli.
 *  - Při hubnutí (rateGoal.dir = 'lose') se stejná síla nepočítá jako stagnace, až pokles.
 */

export const CFG = {
  windowDays: 42,
  minDays: 21,
  minSessionsPerWeek: 2,
  minExposures: 4,
  maxExposures: 8,
  progressPct: 0.5, // %/týden; začátečník 1,0
  regressPct: -1,
  cooldownDays: 28,
  maxProposals: 3,
  setFloor: 6,
  setCap: 20,
  setCapAdvanced: 22,
  deloadAfterWeeks: 6
};

export const MUSCLE_LABEL = {
  chest: 'Hrudník', back: 'Záda', shoulders: 'Ramena', biceps: 'Biceps', triceps: 'Triceps',
  quads: 'Přední stehna', hamstrings: 'Zadní stehna', glutes: 'Hýždě', calves: 'Lýtka'
};
const TRACKED = Object.keys(MUSCLE_LABEL);
const DAY = 86400000;

export const e1rm = (w, r) => (w > 0 && r > 0 ? w * (1 + r / 30) : 0);

function median(a) {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Theil–Sen: medián sklonů všech dvojic – odolný vůči jednomu špatnému tréninku.
export function theilSen(points) {
  const slopes = [];
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++) {
      const dx = points[j].x - points[i].x;
      if (dx > 0) slopes.push((points[j].y - points[i].y) / dx);
    }
  return median(slopes);
}

const tsOf = (w) => Number(w?.start) || Date.parse(w?.d || '') || 0;

function workSets(entry) {
  const out = [];
  for (const s of entry?.sets || []) {
    if (!s || s.done === false || s.warmup || s.phase === 'warmup') continue;
    const w = Number(s.w) || 0;
    const bursts = s.type === 'restpause' && Array.isArray(s.clusters) ? s.clusters.reduce((t, c) => t + (Number(c?.r) || 0), 0) : 0;
    const r = Math.max(0, (Number(s.r) || 0) - bursts);
    if (r > 0) out.push({ w, r });
  }
  return out;
}

/**
 * @param {object} input
 *  workouts, routines, week ({weekday:[ids]}), rotation, now, level ('beginner'|'intermediate'|'advanced'),
 *  rateGoal (kg/týden, záporné = hubnutí), musclesOf(exId, entry) → {primary:[], secondary:[]},
 *  checkins: [{at, muscles:{chest:1..3}}], pain: {exId:[{at, level}]}, memory: {changed:{muscle:at}, dismissed:{key:at}, lastDeloadAt}
 */
export function evaluate(input) {
  const now = input.now || Date.now();
  const level = input.level || 'intermediate';
  // rateGoal je nativní cíl aplikace {dir:'lose'|'gain'|'hold', by:'%'|'w', lo, hi}.
  const cutting = input.rateGoal?.dir === 'lose' || Number(input.rateGoal) < 0;
  const memory = input.memory || {};
  const routinesById = new Map((input.routines || []).map((r) => [r.id, r]));
  const windows = input.deloadWindows || [];
  const deloadRoutine = (w) => (w.routineIds || [w.routineId]).some((id) => routinesById.get(id)?.excludeFromProgression) || windows.some((x) => tsOf(w) >= x.from && tsOf(w) <= x.until);

  const all = (input.workouts || []).filter((w) => w && Array.isArray(w.entries) && tsOf(w) > 0).sort((a, b) => tsOf(a) - tsOf(b));
  const recent = all.filter((w) => tsOf(w) >= now - CFG.windowDays * DAY);
  const usable = recent.filter((w) => !deloadRoutine(w));
  const firstTs = recent.length ? tsOf(recent[0]) : now;
  const spanDays = Math.max(0, (now - firstTs) / DAY);
  const perWeek = spanDays > 0 ? (recent.length * 7) / Math.max(7, spanDays) : 0;

  // Plánované sestavy a tréninky týdně.
  // plannedIds nese i opakování: sestava 2× týdně je v seznamu dvakrát (série se pak počítají 2×).
  const plannedIds = [];
  let plannedPerWeek = 0;
  if (input.rotation?.sequence?.length) {
    const seq = input.rotation.sequence.map((x) => (typeof x === 'string' ? x : x?.id)).filter(Boolean);
    plannedPerWeek = Number(input.rotation.perWeek || input.rotation.target) || Math.min(seq.length, 4);
    for (let i = 0; i < plannedPerWeek; i++) plannedIds.push(seq[i % seq.length]);
  } else if (input.week) {
    for (const ids of Object.values(input.week)) if (Array.isArray(ids) && ids.length) { plannedPerWeek++; plannedIds.push(...ids); }
  }
  const plannedSlots = plannedIds.map((id) => routinesById.get(id)).filter(Boolean);
  const planned = [...new Set(plannedSlots)];

  const muscleCache = new Map();
  const musclesOf = (id, entry) => {
    if (!muscleCache.has(id)) {
      let m = { primary: [], secondary: [] };
      try { m = input.musclesOf(id, entry) || m; } catch {}
      muscleCache.set(id, { primary: (m.primary || []).filter((x) => TRACKED.includes(x)), secondary: (m.secondary || []).filter((x) => TRACKED.includes(x)) });
    }
    return muscleCache.get(id);
  };

  // ---- Cviky: trend síly ------------------------------------------------------------------
  const byEx = new Map();
  for (const w of usable) {
    for (const e of w.entries) {
      if (!e?.id) continue;
      const sets = workSets(e).filter((s) => s.w > 0);
      if (!sets.length) continue;
      const best = sets.filter((s) => s.r <= 12).reduce((b, s) => Math.max(b, e1rm(s.w, s.r)), 0);
      const topW = Math.max(...sets.map((s) => s.w));
      const repsAtTop = sets.filter((s) => s.w === topW).reduce((t, s) => t + s.r, 0);
      if (!byEx.has(e.id)) byEx.set(e.id, { id: e.id, entry: e, points: [] });
      byEx.get(e.id).points.push({ at: tsOf(w), e1: best, topW, repsAtTop });
    }
  }
  const progressPct = level === 'beginner' ? 1 : CFG.progressPct;
  const exercises = [];
  for (const x of byEx.values()) {
    const pts = x.points.filter((p) => p.e1 > 0).slice(-CFG.maxExposures);
    const span = pts.length ? (pts[pts.length - 1].at - pts[0].at) / DAY : 0;
    const info = { id: x.id, n: pts.length, spanDays: Math.round(span), muscles: musclesOf(x.id, x.entry) };
    if (pts.length < CFG.minExposures || span < 21) { exercises.push({ ...info, status: 'data' }); continue; }
    const base = median(pts.map((p) => p.e1));
    const slope = theilSen(pts.map((p) => ({ x: (p.at - pts[0].at) / (7 * DAY), y: p.e1 })));
    const pctWeek = base > 0 ? (slope / base) * 100 : 0;
    const last4 = pts.slice(-4);
    const loadUp = last4[last4.length - 1].topW > last4[0].topW;
    const sameLoad = pts.filter((p) => p.topW === pts[pts.length - 1].topW);
    // Opakování při stejné váze: porovnáme průměr prvních a posledních dvou tréninků (jeden výkyv nestačí).
    const avg = (a) => a.reduce((t, p) => t + p.repsAtTop, 0) / a.length;
    const repSlope = theilSen(sameLoad.map((p) => ({ x: (p.at - sameLoad[0].at) / (7 * DAY), y: p.repsAtTop })));
    const repsUp = sameLoad.length >= 3 && repSlope >= 0.3 && avg(sameLoad.slice(-2)) - avg(sameLoad.slice(0, 2)) >= 1.5;
    let status;
    if (pctWeek <= CFG.regressPct) status = 'regress';
    else if (pctWeek >= progressPct || loadUp || repsUp) status = 'progress';
    else status = cutting ? 'hold' : 'stall'; // při hubnutí je držení síly úspěch
    exercises.push({ ...info, status, pctWeek: Math.round(pctWeek * 10) / 10, e1: Math.round(pts[pts.length - 1].e1 * 10) / 10, topW: pts[pts.length - 1].topW, spark: pts.map((p) => Math.round(p.e1 * 10) / 10) });
  }

  // ---- Svaly ------------------------------------------------------------------------------
  const weeksIn = Math.max(1, Math.min(4, spanDays / 7));
  const doneSets = Object.fromEntries(TRACKED.map((m) => [m, 0]));
  for (const w of usable.filter((w) => tsOf(w) >= now - 28 * DAY)) {
    for (const e of w.entries) {
      const n = workSets(e).length;
      if (!n) continue;
      const m = musclesOf(e.id, e);
      for (const p of m.primary) doneSets[p] += n;
      for (const s of m.secondary) doneSets[s] += n * 0.5;
    }
  }
  const plannedSets = Object.fromEntries(TRACKED.map((m) => [m, 0]));
  for (const r of plannedSlots) for (const ex of r.ex || []) {
    const m = musclesOf(ex.id, { id: ex.id });
    const n = Number(ex.sets) || 0;
    for (const p of m.primary) plannedSets[p] += n;
    for (const s of m.secondary) plannedSets[s] += n * 0.5;
  }
  const checkins = (input.checkins || []).filter((c) => c.at >= now - 21 * DAY);
  const soreness = (m) => {
    const v = checkins.map((c) => c.muscles?.[m]).filter((x) => x > 0);
    return v.length >= 2 ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };

  const muscles = {};
  for (const m of TRACKED) {
    let wSum = 0, prog = 0, stall = 0, regress = 0;
    const list = [];
    for (const x of exercises) {
      if (x.status === 'data') continue;
      const wgt = x.muscles.primary.includes(m) ? 1 : x.muscles.secondary.includes(m) ? 0.5 : 0;
      if (!wgt) continue;
      wSum += wgt;
      if (x.status === 'progress' || x.status === 'hold') prog += wgt;
      if (x.status === 'stall') stall += wgt;
      if (x.status === 'regress') { regress += wgt; stall += wgt; }
      if (wgt === 1) list.push(x);
    }
    const weekDone = Math.round((doneSets[m] / weeksIn) * 2) / 2;
    const weekPlan = Math.round(plannedSets[m] * 2) / 2;
    const compliance = weekPlan > 0 ? weekDone / weekPlan : null;
    const sore = soreness(m);
    const regressing = list.filter((x) => x.status === 'regress').length;
    const regressSignal = regressing >= Math.max(1, Math.ceil(list.length / 2));
    const fatigueSignals = [sore != null && sore >= 2.5, regressSignal, compliance != null && compliance < 0.85].filter(Boolean).length;
    const status = !wSum ? 'data' : prog / wSum >= 0.6 ? 'progress' : stall / wSum >= 0.5 ? 'stall' : 'mixed';
    muscles[m] = { status, weekDone, weekPlan, compliance, soreness: sore, regressing, highFatigue: fatigueSignals >= 2 || (sore == null && regressing >= 2), exercises: list };
  }

  // ---- Sbírám data? -------------------------------------------------------------------------
  const counts = {
    progress: exercises.filter((x) => x.status === 'progress' || x.status === 'hold').length,
    stall: exercises.filter((x) => x.status === 'stall').length,
    regress: exercises.filter((x) => x.status === 'regress').length,
    data: exercises.filter((x) => x.status === 'data').length
  };
  const enough = spanDays >= CFG.minDays && perWeek >= CFG.minSessionsPerWeek && counts.progress + counts.stall + counts.regress > 0;
  const safety = painProposals(input, now, exercises, musclesOf);
  if (!enough) {
    return {
      ready: false, now, spanDays: Math.round(spanDays), perWeek: Math.round(perWeek * 10) / 10, counts, muscles, exercises,
      need: { days: Math.max(0, Math.ceil(CFG.minDays - spanDays)), sessions: Math.max(0, Math.ceil(CFG.minSessionsPerWeek * Math.max(3, spanDays / 7) - recent.length)) },
      proposals: filterMemory(safety, memory, now).slice(0, CFG.maxProposals)
    };
  }

  // ---- Pravidla -----------------------------------------------------------------------------
  const cap = level === 'advanced' ? CFG.setCapAdvanced : CFG.setCap;
  const cands = [...safety];
  const editable = planned.filter((r) => !r.pdf?.planId);
  const lastDeloadAt = Math.max(memory.lastDeloadAt || 0, ...recent.filter(deloadRoutine).map(tsOf), 0);
  const weeksSinceDeload = (now - (lastDeloadAt || firstTs)) / (7 * DAY);
  const stalledMuscles = TRACKED.filter((m) => muscles[m].status === 'stall');
  const tiredStalled = stalledMuscles.filter((m) => muscles[m].highFatigue);
  const adherence = plannedPerWeek > 0 ? perWeek / plannedPerWeek : null;

  const recentDeload = memory.lastDeloadAt && now - memory.lastDeloadAt < 21 * DAY; // po odlehčení 3 týdny nový neplánujeme
  if (!recentDeload && (tiredStalled.length || (weeksSinceDeload >= CFG.deloadAfterWeeks && stalledMuscles.length >= 2))) {
    const why = tiredStalled.length
      ? `${tiredStalled.map((m) => MUSCLE_LABEL[m]).join(', ')}: síla stojí ${cutting ? 'nebo klesá ' : ''}3+ týdny a známky únavy (${fatigueText(muscles[tiredStalled[0]])}).`
      : `${weeksText(weeksSinceDeload)} bez odlehčení a stagnuje ${stalledMuscles.length} partií (${stalledMuscles.map((m) => MUSCLE_LABEL[m]).join(', ')}).`;
    cands.push({ key: 'deload', type: 'deload', prio: 1, muscles: tiredStalled, title: 'Odlehčovací týden', text: 'Na 7 dní zhruba poloviční počet sérií, váhy o ~10 % níž a 3–4 opakování v rezervě. Potom se sestavy samy vrátí.', why, apply: editable.length ? { kind: 'deload', routineIds: editable.map((r) => r.id) } : null });
  }

  if (adherence != null && adherence < 0.75 && spanDays >= 21) {
    cands.push({ key: 'frequency', type: 'frequency', prio: 2, title: `Méně dní v týdnu (${plannedPerWeek} → ${Math.max(2, plannedPerWeek - 1)})`, text: 'Plán, který reálně stíháš, přinese víc než plán, který vynecháváš. Objem se přerozdělí, aby každá partie zůstala 2× týdně.', why: `Za posledních ${weeksText(Math.min(spanDays, 42) / 7)} odcvičeno v průměru ${dec(perWeek)} z ${plannedPerWeek} plánovaných tréninků týdně (${Math.round(adherence * 100)} %).`, apply: { kind: 'resplit', freq: Math.max(2, plannedPerWeek - 1) } });
  }

  const lowAdherence = adherence != null && adherence < 0.75;
  for (const m of TRACKED) {
    const mu = muscles[m];
    if (mu.status === 'data' || tiredStalled.includes(m)) continue;
    const targets = editable.filter((r) => (r.ex || []).some((ex) => musclesOf(ex.id, { id: ex.id }).primary.includes(m)));
    const plan = mu.weekPlan || mu.weekDone;
    if (mu.status === 'progress' && !mu.highFatigue && !lowAdherence && plan < Math.min(16, cap) && targets.length) {
      const add = plan < 10 ? 2 : 1;
      cands.push({ key: `vol+:${m}`, type: 'volume', prio: 3.5, muscles: [m], title: `${MUSCLE_LABEL[m]}: +${add} série týdně (${fmtSets(plan)} → ${fmtSets(plan + add)})`, text: 'Partie roste a nejeví známky únavy – malé navýšení objemu je nejbezpečnější cesta k dalšímu růstu.', why: muscleWhy(mu), apply: { kind: 'sets', muscle: m, delta: add } });
    } else if (mu.status === 'stall' && !mu.highFatigue && !lowAdherence) {
      const increasedRecently = memory.changed?.[m] && memory.changedType?.[m] === 'volume+';
      if (plan < cap - 2 && !increasedRecently && targets.length) {
        cands.push({ key: `vol+:${m}`, type: 'volume', prio: 3, muscles: [m], title: `${MUSCLE_LABEL[m]}: +2 série týdně (${fmtSets(plan)} → ${fmtSets(plan + 2)})`, text: 'Síla stojí, ale únava je nízká – nejspíš chybí podnět. Přidej objem, ne intenzitu.', why: muscleWhy(mu), apply: { kind: 'sets', muscle: m, delta: 2 } });
      } else {
        const worst = mu.exercises.filter((x) => x.status === 'stall' || x.status === 'regress').sort((a, b) => a.pctWeek - b.pctWeek)[0];
        if (worst) cands.push(swapOrRange(worst, m, `Objem už je vysoko (${fmtSets(plan)} sérií týdně) nebo byl nedávno navýšen. ${exWhy(worst)}`));
      }
    } else if (mu.highFatigue && mu.status !== 'stall' && plan > CFG.setFloor + 2 && targets.length) {
      const cut = Math.max(2, Math.round(plan * 0.2));
      cands.push({ key: `vol-:${m}`, type: 'volume', prio: 3, muscles: [m], title: `${MUSCLE_LABEL[m]}: −${cut} série týdně (${fmtSets(plan)} → ${fmtSets(plan - cut)})`, text: 'Partie je přetížená. Méně sérií ve stejné kvalitě obvykle přinese víc než další objem.', why: `${fatigueText(mu)}.`, apply: { kind: 'sets', muscle: m, delta: -cut } });
    } else if (mu.status === 'progress' || mu.status === 'mixed') {
      // Jeden stagnující cvik v jinak rostoucí partii → vyměnit jen ten cvik.
      const worst = mu.exercises.filter((x) => x.status === 'stall' || x.status === 'regress').sort((a, b) => a.pctWeek - b.pctWeek)[0];
      if (worst && mu.exercises.length >= 2) cands.push(swapOrRange(worst, m, `Ostatní cviky na ${MUSCLE_LABEL[m].toLowerCase()} rostou. ${exWhy(worst)}`, 4));
    }
  }

  // Výběr: priorita, 1 na sval, frekvence se nekombinuje s objemem, max 3.
  const picked = [];
  const usedMuscles = new Set();
  const order = filterMemory(cands, memory, now).sort((a, b) => a.prio - b.prio);
  const hasDeload = order.some((c) => c.type === 'deload');
  // Celkový týdenní objem se za jedno hodnocení změní nanejvýš o ~15 %.
  const totalPlan = TRACKED.reduce((t, m) => t + (muscles[m].weekPlan || 0), 0);
  let budget = Math.max(2, Math.round(totalPlan * 0.15));
  for (const c of order) {
    if (picked.length >= CFG.maxProposals) break;
    if (hasDeload && c.type === 'volume' && c.apply?.delta > 0) continue; // nepřidávat objem před odlehčením
    if (c.type === 'volume' && picked.some((p) => p.type === 'frequency')) continue;
    if (c.type === 'frequency' && picked.some((p) => p.type === 'volume')) continue;
    if ((c.muscles || []).some((m) => usedMuscles.has(m)) && c.type !== 'safety') continue;
    if ((c.muscles || []).some((m) => memory.changed?.[m] && now - memory.changed[m] < CFG.cooldownDays * DAY) && c.type !== 'safety' && c.type !== 'deload') continue;
    if (c.type === 'volume') {
      if (Math.abs(c.apply.delta) > budget) continue;
      budget -= Math.abs(c.apply.delta);
    }
    picked.push(c);
    (c.muscles || []).forEach((m) => usedMuscles.add(m));
  }
  return { ready: true, now, spanDays: Math.round(spanDays), perWeek: Math.round(perWeek * 10) / 10, plannedPerWeek, adherence, counts, muscles, exercises, cutting, importedOnly: planned.length > 0 && !editable.length, proposals: picked };
}

function painProposals(input, now, exercises, musclesOf) {
  const out = [];
  for (const [exId, list] of Object.entries(input.pain || {})) {
    const recent = (list || []).filter((p) => p.at >= now - 21 * DAY && p.level >= 2);
    if (recent.length < 2) continue;
    const m = musclesOf(exId, { id: exId }).primary[0];
    out.push({ key: `pain:${exId}`, type: 'safety', prio: 0, muscles: [], exId, title: 'Vyměnit cvik, který bolí', text: 'Stejný pohyb a stejné svaly, jiný stroj nebo úchop. Když bolest přetrvává i jinde, nech si to prohlédnout odborníkem.', why: `Bolest kloubu nahlášena ${recent.length}× za poslední 3 týdny.`, apply: { kind: 'swap', exId, muscle: m } });
  }
  return out;
}

function swapOrRange(x, m, why, prio = 4) {
  return { key: `swap:${x.id}`, type: 'swap', prio, muscles: [m], exId: x.id, title: 'Vyměnit stagnující cvik', text: 'Nový podnět se stejným pohybovým vzorem, nebo jiný rozsah opakování u stejného cviku.', why, apply: { kind: 'swap', exId: x.id, muscle: m, allowRange: true } };
}

function filterMemory(list, memory, now) {
  return list.filter((c) => !(memory.dismissed?.[c.key] && now - memory.dismissed[c.key] < CFG.cooldownDays * DAY));
}

const fmtSets = (v) => String(Math.round(v * 2) / 2).replace('.', ',');
const dec = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const weeksText = (w) => { const n = Math.round(w); return `${n} ${n === 1 ? 'týdne' : 'týdnů'}`; };
function fatigueText(mu) {
  const parts = [];
  if (mu.soreness != null) parts.push(`bolest svalů v průměru ${String(Math.round(mu.soreness * 10) / 10).replace('.', ',')} ze 3`);
  if (mu.regressing) parts.push(`${mu.regressing} ${mu.regressing === 1 ? 'cvik klesá' : 'cviky klesají'}`);
  if (mu.compliance != null && mu.compliance < 0.85) parts.push(`odcvičeno ${Math.round(mu.compliance * 100)} % plánovaných sérií`);
  return parts.join(', ') || 'bez známek únavy';
}
function muscleWhy(mu) {
  const ex = mu.exercises.filter((x) => x.pctWeek != null);
  const trend = ex.length ? ex.map((x) => `${x.pctWeek > 0 ? '+' : ''}${String(x.pctWeek).replace('.', ',')} %/týden`).slice(0, 3).join(', ') : '';
  return `${mu.status === 'progress' ? 'Síla roste' : 'Síla stojí'}${trend ? ` (odhad 1RM ${trend})` : ''}; ${fatigueText(mu)}; ${fmtSets(mu.weekDone)} sérií týdně.`;
}
function exWhy(x) {
  return `Odhad 1RM ${x.pctWeek > 0 ? '+' : ''}${dec(x.pctWeek)} %/týden za ${x.n} tréninků (${weeksText(x.spanDays / 7)}).`;
}

// ---- Úpravy sestav (čisté: vrací nové pole ex) ---------------------------------------------
// weights: kolikrát týdně se sestava opakuje – série navíc v sestavě 2× týdně = +2 série týdně.
export function addSets(routines, muscle, delta, musclesOf, cap = 5, weights = {}) {
  const out = new Map();
  const list = routines.map((r) => ({ r, ex: (r.ex || []).map((e) => ({ ...e })) }));
  let left = Math.abs(delta);
  let guard = 0;
  while (left > 0 && guard++ < 50) {
    let changed = false;
    for (const it of list) {
      if (left <= 0) break;
      const wgt = Math.max(1, Number(weights[it.r.id]) || 1);
      if (wgt / 2 > left) continue; // nepřestřelit cíl víc než o polovinu
      const cands = it.ex.filter((e) => musclesOf(e.id).primary.includes(muscle));
      if (!cands.length) continue;
      if (delta > 0) {
        const e = cands.filter((e) => (Number(e.sets) || 0) < cap).sort((a, b) => (a.sets || 0) - (b.sets || 0))[0];
        if (!e) continue;
        e.sets = (Number(e.sets) || 0) + 1;
      } else {
        const e = cands.filter((e) => (Number(e.sets) || 0) > 1).sort((a, b) => (b.sets || 0) - (a.sets || 0))[0];
        if (!e) continue;
        e.sets = (Number(e.sets) || 0) - 1;
      }
      out.set(it.r.id, it.ex);
      left -= wgt;
      changed = true;
    }
    if (!changed) break;
  }
  return out; // Map routineId → nové ex
}

export function shiftRange(ex) {
  const hi = Number(ex.reps) || 8;
  const [lo2, hi2] = hi <= 8 ? [8, 12] : hi <= 12 ? [10, 15] : [6, 10];
  return { ...ex, repsMin: lo2, reps: hi2 };
}
