/* RepApex Styles — tréninkové styly, rozpoznání stylu podle podpisu
 * předpisu, progrese podle stylu a čisté pomocné funkce balíčku I.
 *
 * Čisté funkce bez DOM a úložiště. V prohlížeči global RepApexStyles,
 * v Node module.exports (UMD), aby šly jednotkově testovat.
 *
 * Hlavní API:
 *  - PROFILES / profileOf(id)
 *  - detectStyle(plan | text | {text, exercises})
 *      -> {style, confidence (0–100), reasons[], scores{}, profile}
 *  - detectTechniques(text) -> ['rest-pause','drop-set',...]
 *  - evaluateStyleProgression(style, {reps, weightKg, ...})
 *  - prescriptionProgression(exercise)  // pravidlo i pro neurčený styl
 *  - executionGuide(exercise, prescription)
 *      -> {setup, execution, finish, commonMistake, tempo, cue, short}
 *  - setInstruction(set, exercise, style)
 *      -> {title, instruction, restSec, stopWhen}
 *  - korteWeight(oneRM, percent), korteSchedule(oneRM)
 *  - plateCalculator(totalKg), warmupRamp(topKg)
 *  - beatTheLogbook(sets), repRangePRs(sets), failureBudget(style, sets)
 *  - widowmakerProgress(done), stretchTimer(), adjustLandmarks(band, prio)
 *  - pushSnapshot(S, label), restoreSnapshot(S, id)
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RepApexStyles = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const clean = (x) => (typeof x === 'string' ? x.trim() : '');
  const norm = (x) => clean(String(x == null ? '' : x)).normalize('NFD')
    .replace(/[̀-ͯ]/g, '').toLowerCase();
  const num = (x) => {
    if (x == null || x === '' || typeof x === 'boolean') return null;
    const n = Number(String(x).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  };
  const roundStep = (kg, step) => Math.round(kg / step) * step;
  const fmtKg = (kg) => String(Math.round(kg * 100) / 100).replace('.', ',');

  /* ---------------- profily stylů ---------------- */

  const PROFILES = {
    'heavy-duty': {
      id: 'heavy-duty', name: 'Heavy Duty / Blood and Guts',
      description: 'Nízký objem, maximální intenzita. 1–2 pracovní série do technického selhání, rest-pause jen na bezpečných strojích a kladkách, bez vynucených opakování s dopomocí.',
      volume: 'low', failureTolerance: 'high',
      defaultRestSec: 150, restRange: [90, 240],
      scheme: '1× top 8–10 (+ back-off −20 %)',
      progression: { mode: 'LVHI', incrementKg: 2.5, rule: 'Dosažení horní hranice rozsahu top série zvyšuje top váhu o 2,5 kg, horní hranice back-offu zvyšuje back-off váhu o 2,5 kg (nikdy nad top váhu; u rest-pause se počítají i minisérie).' },
      instructions: ['Důkladné ramp-up zahřátí před pracovní sérií.', 'Pracovní série do technického selhání (RIR 0–1).', 'Rest-pause jen na stroji/kladce: selhání, 15 s pauza, 2–3 opakování, znovu pauza, 1–2 opakování.'],
      keywords: ['heavy duty', 'blood and guts', 'dorian yates', 'mentzer'],
      landmarks: { min: 4, max: 8 }, failureBudget: 6,
      coach: { deloadOnHighVolume: true, swapCompetitionExercises: true },
    },
    'doggcrapp': {
      id: 'doggcrapp', name: 'Doggcrapp (DC Training)',
      description: 'Rotace A/B, 3 tréninky týdně, rest-pause série, widowmaker na stehna a extrémní protažení. Blast 6 týdnů, cruise 2 týdny bez selhání.',
      volume: 'low', failureTolerance: 'high',
      defaultRestSec: 120, restRange: [60, 240],
      scheme: '1× rest-pause 11–15 celkem (mini-pauzy 30 s)',
      progression: { mode: 'DOGGCRAPP', incrementKg: 2.5, rule: 'Rest-pause součet ≥15 (triceps/biceps/hamstringy ≥20) → příště +2,5 kg; pod dolní hranicí váhu drž nebo sniž.' },
      instructions: ['Rest-pause: do selhání, 30 s mikro-pauza, pokračuj; celkem 11–15 opakování.', 'Stehna: top 4–8 + widowmaker 20 opakování s −30 %.', 'Po partii extrémní protažení 60 s.'],
      keywords: ['doggcrapp', 'dc training', 'widowmaker', 'extreme stretch', 'extremni protazeni'],
      landmarks: { min: 4, max: 8 }, failureBudget: 5,
      coach: { deloadOnHighVolume: true, swapCompetitionExercises: true },
    },
    'double-progression': {
      id: 'double-progression', name: 'Double Progression',
      description: 'Rozsah opakování (např. 8–12): nejdřív přidávej opakování, po dosažení horní hranice přidej váhu a vrať se na dolní hranici.',
      volume: 'medium', failureTolerance: 'medium',
      defaultRestSec: 90, restRange: [60, 150],
      scheme: '3–4× 8–12',
      progression: { mode: 'DOUBLE', incrementKg: 2.5, rule: 'Každá série se hodnotí zvlášť: dosažení horní hranice rozsahu zvyšuje váhu série o 2,5 kg pro příští trénink.' },
      instructions: ['Série nechávej s rezervou RIR 1–3, poslední může být blíž selhání.', 'Váhu zvyšuj až po splnění horní hranice.'],
      keywords: ['double progression', 'dvojita progrese'],
      landmarks: { min: 8, max: 16 }, failureBudget: 4,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: true },
    },
    'top-backoff': {
      id: 'top-backoff', name: 'Top set + back-off',
      description: 'Jedna těžká top série a lehčí back-off série (−15 až −20 %) pro objem bez zbytečné únavy.',
      volume: 'low', failureTolerance: 'high',
      defaultRestSec: 150, restRange: [90, 240],
      scheme: 'top 6–8 + back-off 10–12 (−20 %)',
      progression: { mode: 'LVHI', incrementKg: 2.5, rule: 'Horní hranice rozsahu top série zvyšuje top váhu, horní hranice back-offu zvyšuje back-off váhu; krok 2,5 kg, back-off nikdy nad top.' },
      instructions: ['Top série je hlavní výkon dne — plná pauza před ní.', 'Back-off drž technicky čistý, RIR 0–2.'],
      keywords: ['top set', 'back-off', 'backoff'],
      landmarks: { min: 6, max: 12 }, failureBudget: 5,
      coach: { deloadOnHighVolume: true, swapCompetitionExercises: true },
    },
    'fst7': {
      id: 'fst7', name: 'FST-7',
      description: 'Poslední cvik partie: 7 sérií po 8–12 s pauzou 30–45 s pro maximální napumpování a protažení fascie. Předchozí cviky 3–4×8–12, pauza 60–90 s.',
      volume: 'high', failureTolerance: 'medium',
      defaultRestSec: 35, restRange: [30, 45],
      scheme: '7× 8–12, pauza 30–45 s (poslední cvik partie)',
      progression: { mode: 'FST7', incrementKg: 2.5, rule: 'Všech 7 sérií ≥12 opakování → příště +2,5 kg; jinak váhu drž a přidávej opakování.' },
      instructions: ['Mezi FST sériemi jen 30–45 s: sval protáhni nebo napni (flex), nepij dlouhé pauzy.', 'Váha taková, aby prvních ~5 sérií šlo 12 opakování; poslední série do selhání.', 'FST-7 patří na poslední cvik partie, ideálně stroj/kladka.'],
      keywords: ['fst-7', 'fst7', 'fascia stretch'],
      landmarks: { min: 12, max: 22 }, failureBudget: 3,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: true },
    },
    'nubret': {
      id: 'nubret', name: 'Nubret (vysokoobjemový)',
      description: 'Serge Nubret: 6×12 (až 8×12) s pauzou 30–60 s, váha ~60–70 % maxima, důraz na pumpu, techniku a krátké pauzy místo těžkých vah.',
      volume: 'high', failureTolerance: 'low',
      defaultRestSec: 45, restRange: [30, 60],
      scheme: '6× 12, pauza 45 s',
      progression: { mode: 'NUBRET', incrementKg: 2.5, rule: 'Celkem ≥60 opakování a poslední série ≥10 → příště +2,5 kg; poslední série <10 → váhu sniž; jinak drž a přidávej opakování.' },
      instructions: ['Pauza 30–60 s (výchozí 45 s), váha 60–70 % maxima.', 'Plný rozsah, kontrolované tempo, žádný cheating kvůli váze.', 'Pumpa a technika mají přednost před selháním.'],
      keywords: ['nubret', 'serge nubret'],
      landmarks: { min: 14, max: 24 }, failureBudget: 2,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: true },
    },
    'korte': {
      id: 'korte', name: 'Korte 3×3 (silový, procentuální)',
      description: 'Stephan Korte: dřep, bench a mrtvý tah. Objemová fáze 5×5 na 58–64 % 1RM, soutěžní fáze: každý den jeden cvik těžce 1–2×1 na 80–95 % 1RM a ostatní technicky na 60 %. Váhy se počítají z 1RM a zaokrouhlují na 2,5 kg.',
      volume: 'medium', failureTolerance: 'low',
      defaultRestSec: 180, restRange: [120, 300],
      scheme: 'objem 5×5 @58–64 % 1RM · soutěž 1–2×1 @80–95 % + technika @60 % 1RM',
      progression: { mode: 'KORTE', incrementKg: 2.5, rule: 'Váhy podle procent 1RM a fáze; po splnění všech sérií cyklu zvyš 1RM o 2,5 kg pro další cyklus. Nikdy nad 95 %.' },
      instructions: ['Technika soutěžních cviků má přednost; série nikdy do selhání.', 'Váha = procento z 1RM zaokrouhlené na 2,5 kg (nejbližší krok).', 'Soutěžní fáze: těžce jen jeden cvik denně (1–2×1), ostatní technicky na 60 %; pauzy 3–5 min.'],
      keywords: ['korte', '3x3', '3×3'],
      landmarks: { min: 6, max: 12 }, failureBudget: 0,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: false },
    },
    'gvt': {
      id: 'gvt', name: 'GVT 10×10 (německý objem)',
      description: 'German Volume Training: 10 sérií po 10 opakováních s pauzou ~60 s, váha ~60 % 1RM. Cíl je dokončit všech 100 opakování.',
      volume: 'high', failureTolerance: 'low',
      defaultRestSec: 60, restRange: [45, 90],
      scheme: '10× 10, pauza 60 s',
      progression: { mode: 'GVT', incrementKg: 2.5, rule: 'Všech 10 sérií ×10 opakování → příště +2,5 kg; jinak váhu drž, dokud nedokončíš 100 opakování.' },
      instructions: ['Pauza 60 s, tempo kontrolované (např. 4-0-2).', 'První série musí jít snadno — únava přijde v 6.–10. sérii.'],
      keywords: ['gvt', 'german volume', 'nemecky objem', '10x10', '10×10'],
      landmarks: { min: 12, max: 20 }, failureBudget: 1,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: true },
    },
    'five-by-five': {
      id: 'five-by-five', name: '5×5 silový',
      description: 'Pět sérií po pěti opakováních na základních cvicích, dlouhé pauzy, lineární přidávání váhy.',
      volume: 'medium', failureTolerance: 'low',
      defaultRestSec: 180, restRange: [120, 300],
      scheme: '5× 5',
      progression: { mode: 'FIVEBYFIVE', incrementKg: 2.5, rule: 'Všech 5 sérií ×5 → příště +2,5 kg; při nesplnění váhu opakuj, po dvou selháních sniž o 10 %.' },
      instructions: ['Pauzy 3–5 min, technika před váhou.', 'Série nenechávej do selhání — rezerva aspoň 1 opakování.'],
      keywords: ['5x5', '5×5', 'stronglifts', 'starting strength'],
      landmarks: { min: 6, max: 12 }, failureBudget: 0,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: false },
    },
    'pyramid': {
      id: 'pyramid', name: 'Pyramidový',
      description: 'Opakování klesají a váha roste (např. 12/10/8/6), případně obrácená pyramida. Nejtěžší série rozhoduje o progresi.',
      volume: 'medium', failureTolerance: 'medium',
      defaultRestSec: 90, restRange: [60, 150],
      scheme: '12/10/8/6 s rostoucí váhou',
      progression: { mode: 'PYRAMID', incrementKg: 2.5, rule: 'Nejtěžší (poslední) série dosáhne cílových opakování → příště +2,5 kg na všech stupních; jinak drž.' },
      instructions: ['Každý stupeň přidej váhu a uber opakování podle předpisu.', 'Poslední série RIR 0–2, předchozí s rezervou.'],
      keywords: ['pyramid', 'pyramida'],
      landmarks: { min: 8, max: 16 }, failureBudget: 3,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: true },
    },
    'circuit': {
      id: 'circuit', name: 'Kruhový trénink',
      description: 'Stanoviště za sebou s krátkými pauzami, celé kolo se opakuje. Důraz na hustotu a kondici.',
      volume: 'high', failureTolerance: 'low',
      defaultRestSec: 20, restRange: [0, 45],
      scheme: 'kolo stanovišť, pauza 0–30 s',
      progression: { mode: 'CIRCUIT', incrementKg: 2.5, rule: 'Dokončené všechna kola v cílových opakováních → zkrať pauzu o 5 s nebo přidej 2,5 kg na stanovištích.' },
      instructions: ['Mezi stanovišti jen přesun (0–30 s), delší pauza až mezi koly.', 'Technika i při zadýchání; váhy vol tak, abys kolo dokončil.'],
      keywords: ['circuit', 'kruhovy', 'stanoviste', 'giant set'],
      landmarks: { min: 10, max: 20 }, failureBudget: 2,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: true },
    },
    'generic': {
      id: 'generic', name: 'Vlastní / neurčený styl',
      description: 'Styl se nepodařilo jednoznačně určit. Série, opakování, pauzy i progrese se přebírají přímo z předpisu zdroje — žádné výchozí 3×10.',
      volume: 'medium', failureTolerance: 'medium',
      defaultRestSec: 90, restRange: [45, 180],
      scheme: 'podle předpisu zdroje',
      progression: { mode: 'DOUBLE', incrementKg: 2.5, rule: 'Horní hranice rozsahu ve všech sériích → +2,5 kg; AMRAP → cíl +1 opakování; % 1RM → váha podle procent.' },
      instructions: ['Řiď se předpisem zdroje: série, opakování i pauzy jsou převzaté doslova.'],
      keywords: [],
      landmarks: { min: 8, max: 16 }, failureBudget: 4,
      coach: { deloadOnHighVolume: false, swapCompetitionExercises: true },
    },
  };

  function profileOf(id) {
    return PROFILES[id] || PROFILES.generic;
  }

  /* ---------------- techniky v textu ---------------- */

  const TECHNIQUE_PATTERNS = [
    ['fst7', /fst[\s-]?7/],
    ['rest-pause', /rest[\s-]?pause|\brp\b/],
    ['drop-set', /drop[\s-]?set|shazovan/],
    ['cluster', /cluster/],
    ['superset', /super[\s-]?set|superseri/],
    ['giant-set', /giant[\s-]?set/],
    ['myo-reps', /myo[\s-]?reps?/],
    ['tempo', /tempo\s*\d/],
    ['rir', /\brir\s*\d/],
    ['rpe', /\brpe\s*\d/],
    ['percent-1rm', /\d+(?:[.,]\d+)?\s*%\s*(?:1\s?rm|max)/],
    ['amrap', /amrap|do selhani|to failure/],
    ['widowmaker', /widowmaker/],
    ['top-backoff', /top\s*set|back[\s-]?off/],
    ['partials', /cast[ec]n|partial/],
    ['stretch', /extrem\w* protaz|extreme stretch/],
  ];

  function detectTechniques(text) {
    const t = norm(text);
    const out = [];
    for (const [id, re] of TECHNIQUE_PATTERNS) if (re.test(t)) out.push(id);
    return out;
  }

  /* ---------------- rysy plánu ---------------- */

  function planExercises(plan) {
    const out = [];
    for (const w of (plan && plan.weeks) || []) {
      for (const s of w.sessions || []) {
        (s.exercises || []).forEach((ex, i) => out.push({
          ex, session: s, week: w, indexInSession: i,
          lastInSession: i === (s.exercises || []).length - 1,
        }));
      }
    }
    return out;
  }

  function workSets(ex) {
    return (ex && ex.sets || []).filter((s) => s && s.kind !== 'warmup');
  }

  function exerciseText(ex) {
    return [ex && ex.name, ex && ex.originalName, ex && ex.notes, ex && ex.shortNote,
      ex && ex.sourceText, ...((ex && ex.techniques) || [])].filter(Boolean).join('\n');
  }

  function featuresOf(input) {
    let plan = null; let text = '';
    if (typeof input === 'string') text = input;
    else if (input && Array.isArray(input.weeks)) plan = input;
    else if (input && typeof input === 'object') {
      text = clean(input.text);
      if (Array.isArray(input.exercises)) {
        plan = { weeks: [{ number: 1, sessions: [{ id: 's1', title: '', exercises: input.exercises }] }] };
      }
    }
    const items = plan ? planExercises(plan) : [];
    const sessions = [];
    for (const w of (plan && plan.weeks) || []) for (const s of w.sessions || []) sessions.push(s);
    const allText = [plan && plan.title, plan && plan.introduction, text,
      ...items.map((i) => exerciseText(i.ex)),
      ...sessions.map((s) => s.title + ' ' + (s.notes || ''))].filter(Boolean).join('\n');
    const exStats = items.map(({ ex, lastInSession }) => {
      const ws = workSets(ex);
      const reps = ws.map((s) => (s.repsMax != null ? s.repsMax : s.repsMin)).filter((r) => r != null);
      const rests = ws.map((s) => num(s.restSeconds)).filter((r) => r != null);
      if (num(ex.restSeconds) != null) rests.push(num(ex.restSeconds));
      return {
        ex, lastInSession, sets: ws.length, reps,
        repMin: reps.length ? Math.min(...reps) : null,
        repMax: reps.length ? Math.max(...reps) : null,
        rest: rests.length ? Math.min(...rests) : null,
        percent: ws.map((s) => num(s.percent1RM)).filter((p) => p != null),
        roles: ws.map((s) => s.role).filter(Boolean),
        descending: reps.length >= 3 && reps.every((r, i) => i === 0 || r < reps[i - 1]),
        techniques: detectTechniques(exerciseText(ex)),
        superset: !!ex.supersetGroup,
      };
    });
    return { plan, text: allText, items, sessions, exStats };
  }

  /* ---------------- rozpoznání stylu ----------------
   * Skóre z klíčových slov (silný signál) i z podpisu předpisu:
   * počty sérií, rozsahy opakování, pauzy, techniky, struktura týdne.
   * Jistota: 45 + skóre (strop 97); pod prahem = generic. */

  function detectStyle(input) {
    const f = featuresOf(input);
    const t = norm(f.text);
    const scores = {}; const reasons = {};
    const add = (style, pts, reason) => {
      scores[style] = (scores[style] || 0) + pts;
      if (reason) (reasons[style] = reasons[style] || []).push(reason);
    };
    const has = (re) => re.test(t);
    const ex = f.exStats;
    const n = ex.length || 1;
    const frac = (pred) => ex.filter(pred).length / n;

    // Klíčová slova názvů stylů.
    if (has(/fst[\s-]?7|fascia stretch/)) add('fst7', 55, 'v textu je FST-7');
    if (has(/nubret/)) add('nubret', 55, 'v textu je Nubret');
    if (has(/\bkorte\b/)) add('korte', 55, 'v textu je Korte');
    if (has(/doggcrapp|dc training/)) add('doggcrapp', 55, 'v textu je Doggcrapp');
    if (has(/blood and guts|heavy duty|dorian yates|mentzer/)) add('heavy-duty', 50, 'v textu je Heavy Duty / Blood and Guts');
    if (has(/\bgvt\b|german volume|nemecky objem/)) add('gvt', 55, 'v textu je GVT');
    if (has(/stronglifts|starting strength/)) add('five-by-five', 50, 'v textu je 5×5 program');
    if (has(/pyramid/)) add('pyramid', 40, 'v textu je pyramida');
    if (has(/kruhovy trenink|circuit training|stanoviste/)) add('circuit', 45, 'v textu je kruhový trénink / stanoviště');
    if (has(/double progression|dvojita progrese/)) add('double-progression', 45, 'v textu je Double Progression');

    // Podpis předpisu.
    const fstEx = ex.filter((e) => e.sets === 7 && e.repMax != null && e.repMax >= 8 && e.repMax <= 12);
    if (fstEx.length) {
      add('fst7', 40, fstEx.length + '× cvik 7 sérií × 8–12');
      if (fstEx.some((e) => e.rest != null && e.rest <= 45)) add('fst7', 15, 'pauza u 7 sérií je 30–45 s');
      if (fstEx.some((e) => e.lastInSession)) add('fst7', 8, '7sériový cvik je poslední v tréninku');
    }
    const nubEx = ex.filter((e) => (e.sets === 6 || e.sets === 8) && e.repMax != null && e.repMax >= 10 && e.repMax <= 15);
    if (nubEx.length && frac((e) => e.sets === 6 || e.sets === 8) >= 0.4) {
      add('nubret', 38, 'většina cviků má 6–8 sérií po ~12 opakováních');
      if (nubEx.some((e) => e.rest != null && e.rest <= 60)) add('nubret', 12, 'krátké pauzy 30–60 s');
    }
    const gvtEx = ex.filter((e) => e.sets === 10 && e.repMax === 10);
    if (gvtEx.length) {
      add('gvt', 55, gvtEx.length + '× cvik 10×10');
      if (gvtEx.some((e) => e.rest != null && e.rest >= 45 && e.rest <= 90)) add('gvt', 10, 'pauza ~60 s');
    }
    const fiveEx = ex.filter((e) => e.sets === 5 && e.repMax === 5);
    const percents = ex.flatMap((e) => e.percent);
    const hasPercent = percents.length > 0 || has(/\d+\s*%\s*(1\s?rm|max)/);
    if (fiveEx.length && frac((e) => e.sets === 5 && e.repMax === 5) >= 0.4) {
      add('five-by-five', 42, 'většina cviků 5×5');
      if (hasPercent) add('five-by-five', 8, 'váhy podle % 1RM');
    }
    const threeEx = ex.filter((e) => e.sets === 3 && e.repMax === 3);
    const bigThree = ex.filter((e) => /drep|squat|bench|mrtvy tah|deadlift/.test(norm(e.ex.name))).length;
    if (hasPercent && (threeEx.length || (fiveEx.length && bigThree >= 2))) {
      add('korte', 30, 'procenta 1RM u základních cviků');
      if (percents.some((p) => p >= 55 && p <= 66) && percents.some((p) => p >= 78)) {
        add('korte', 28, 'objemová % (58–64) i soutěžní % (80–95) v jednom plánu');
      }
      if (threeEx.length && hasPercent) add('korte', 18, '3×3 na procenta 1RM');
      if (bigThree >= 2 && ex.length && bigThree / n >= 0.5) add('korte', 12, 'plán stojí na dřepu/benchi/mrtvém tahu');
    }
    const pyrEx = ex.filter((e) => e.descending && e.sets >= 3);
    if (pyrEx.length && frac((e) => e.descending) >= 0.35) {
      add('pyramid', 45, 'opakování klesají série od série (např. 12/10/8/6)');
    }
    const manyPerSession = f.sessions.some((s) => (s.exercises || []).length >= 6);
    const shortRests = frac((e) => e.rest != null && e.rest <= 30);
    if (manyPerSession && shortRests >= 0.4) add('circuit', 32, 'hodně cviků v tréninku a pauzy ≤30 s');
    if (has(/giant[\s-]?set/)) add('circuit', 18, 'giant sety');
    if (frac((e) => e.superset) >= 0.5 && ex.length >= 4) add('circuit', 12, 'většina cviků v supersériích');

    const rpCount = ex.filter((e) => e.techniques.includes('rest-pause') || e.ex.restPause).length;
    const lowSets = frac((e) => e.sets >= 1 && e.sets <= 2);
    const topBackoff = ex.filter((e) => e.roles.includes('top') && e.roles.includes('backoff')).length;
    if (topBackoff >= 2 || (topBackoff >= 1 && frac((e) => e.roles.length) >= 0.4)) {
      add('top-backoff', 38, topBackoff + '× top set + back-off');
      add('heavy-duty', 18, 'top set + back-off struktura');
    }
    if (lowSets >= 0.6 && ex.length >= 3) {
      add('heavy-duty', 22, 'nízký objem: 1–2 pracovní série na cvik');
      if (rpCount) add('heavy-duty', 16, 'rest-pause u vybraných cviků');
      if (has(/rir\s*0|do selhani|to failure/)) add('heavy-duty', 10, 'série do selhání / RIR 0');
    }
    if (has(/widowmaker/) || (rpCount >= 2 && has(/extrem\w* protaz|extreme stretch/))) {
      add('doggcrapp', 42, 'widowmaker / extrémní protažení + rest-pause');
    } else if (rpCount >= 3 && lowSets >= 0.5) {
      add('doggcrapp', 14, 'rest-pause u většiny cviků, nízký objem');
    }
    const rangeEx = ex.filter((e) => e.sets >= 3 && e.sets <= 4 && e.repMin != null
      && e.repMax != null && e.repMax > e.repMin && e.repMax <= 15);
    if (rangeEx.length && frac((e) => e.sets >= 3 && e.sets <= 4) >= 0.5
      && !fstEx.length && !gvtEx.length) {
      add('double-progression', 26, '3–4 série v rozsahu opakování (např. 8–12)');
      if (frac((e) => e.rest != null && e.rest >= 60 && e.rest <= 150) >= 0.4) {
        add('double-progression', 8, 'pauzy 60–150 s');
      }
    }
    // Textové podpisy bez strukturovaných cviků (import z prózy).
    if (!ex.length) {
      if (has(/7\s*[x×]\s*(8|10|12)/)) add('fst7', 35, 'v textu 7×8–12');
      if (has(/10\s*[x×]\s*10/)) add('gvt', 45, 'v textu 10×10');
      if (has(/6\s*[x×]\s*12/) && has(/pauza\s*(30|45|60)/)) add('nubret', 30, 'v textu 6×12 s krátkou pauzou');
      if (has(/5\s*[x×]\s*5/)) add('five-by-five', 32, 'v textu 5×5');
      if (has(/12\s*\/\s*10\s*\/\s*8\s*\/\s*6/)) add('pyramid', 40, 'v textu pyramida 12/10/8/6');
    }

    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const [bestStyle, bestScore] = ranked[0] || ['generic', 0];
    const second = ranked[1] ? ranked[1][1] : 0;
    // Slabý nebo nejednoznačný podpis = vlastní/neurčený styl.
    if (!bestScore || bestScore < 34 || (bestScore - second < 6 && bestScore < 55)) {
      return {
        style: 'generic',
        confidence: Math.min(45, 20 + Math.round(bestScore / 2)),
        reasons: ['podpis předpisu neodpovídá jednoznačně žádnému známému stylu — série, pauzy i progrese se berou přímo z předpisu'],
        scores, profile: PROFILES.generic,
        candidates: ranked.slice(0, 3).map(([style, score]) => ({ style, score })),
      };
    }
    return {
      style: bestStyle,
      confidence: Math.min(97, 45 + Math.round(bestScore * 0.7)),
      reasons: reasons[bestStyle] || [],
      scores, profile: profileOf(bestStyle),
      candidates: ranked.slice(0, 3).map(([style, score]) => ({ style, score })),
    };
  }

  /* ---------------- progrese podle stylu ---------------- */

  function evaluateStyleProgression(style, input) {
    const inp = input || {};
    const reps = (Array.isArray(inp.reps) ? inp.reps : []).map(num);
    const weight = num(inp.weightKg != null ? inp.weightKg : inp.topWeight);
    const step = num(inp.incrementKg) > 0 ? num(inp.incrementKg) : 2.5;
    const done = reps.length && reps.every((r) => r != null);
    const base = {
      style, status: done ? 'completed' : 'in_progress',
      action: 'pending', label: 'Nejprve dokončete série',
      weightKg: weight, nextWeightKg: weight, incrementKg: step, canApply: false,
    };
    if (!done || weight == null) return base;
    const total = reps.reduce((a, b) => a + b, 0);
    const last = reps[reps.length - 1];
    const inc = (label) => ({
      ...base, action: 'increase', label, canApply: true,
      nextWeightKg: Math.round((weight + step) * 1000) / 1000, totalReps: total,
    });
    const hold = (label) => ({ ...base, action: 'hold', label, canApply: true, totalReps: total });
    const dec = (label) => ({
      ...base, action: 'decrease', label, canApply: true,
      nextWeightKg: Math.max(0, Math.round((weight - step) * 1000) / 1000), totalReps: total,
    });

    // Počet sérií a cíl z předpisu mají přednost před pevným schématem
    // stylu: hlavní cvik FST-7 plánu (3×8–12) ani 3×5 nejsou FST-7/5×5
    // finisher, ale horní hranice jejich rozsahu váhu zvýšit má.
    const setCount = num(inp.setCount) > 0 ? Math.round(num(inp.setCount)) : null;
    const repMax = num(inp.repMax);
    switch (style) {
      case 'fst7': {
        const need = setCount || 7;
        const target = repMax || 12;
        if (reps.length < need) return { ...base, label: 'Potřebuje všech ' + need + ' sérií' };
        return reps.slice(0, need).every((r) => r >= target)
          ? inc('Všech ' + need + ' sérií ≥' + target + ' → zvýšit váhu o ' + fmtKg(step) + ' kg')
          : hold('Držet váhu, přidávat opakování do ' + need + '×' + target);
      }
      case 'nubret': {
        const need = setCount || reps.length;
        if ((need === 4 || need === 6) || !repMax) {
          if (total >= 60 && last >= 10) return inc('Nubret: celkem ' + total + ' ≥60 a poslední ' + last + ' ≥10 → zvýšit váhu');
          if (last < 10) return dec('Nubret: poslední série ' + last + ' <10 → snížit váhu');
          return hold('Nubret: držet váhu, celkem ' + total + '/60 opakování');
        }
        return reps.every((r) => r >= repMax)
          ? inc('Horní hranice ' + repMax + ' ve všech sériích → zvýšit váhu o ' + fmtKg(step) + ' kg')
          : hold('Držet váhu, přidávat opakování k horní hranici ' + repMax);
      }
      case 'gvt': {
        const need = setCount || 10;
        const target = repMax || 10;
        return reps.length >= need && reps.slice(0, need).every((r) => r >= target)
          ? inc('Všech ' + need + ' sérií ≥' + target + ' → zvýšit váhu o ' + fmtKg(step) + ' kg')
          : hold('Držet váhu, celkem ' + total + '/' + (need * target) + ' opakování');
      }
      case 'five-by-five': {
        const need = setCount || 5;
        const target = repMax || 5;
        return reps.length >= need && reps.slice(0, need).every((r) => r >= target)
          ? inc(need + '×' + target + ': všechny série splněny → zvýšit váhu o ' + fmtKg(step) + ' kg')
          : hold('Váhu opakovat, dokud nepadne ' + need + '×' + target);
      }
      case 'pyramid': {
        const target = num(inp.targetReps) ?? repMax;
        // Bez cíle z předpisu se nesmí zvyšovat automaticky (dřív
        // target = poslední série, takže i 2 opakování „splnila“).
        if (target == null) return hold('Pyramida: chybí cíl nejtěžší série v předpisu, váhy držet');
        return last >= target
          ? inc('Pyramida: nejtěžší série ' + last + ' ≥' + target + ' → zvýšit váhu o ' + fmtKg(step) + ' kg')
          : hold('Pyramida: držet váhy, přidat opakování v nejtěžší sérii');
      }
      case 'circuit': {
        const target = num(inp.targetReps) ?? repMax;
        const ok = target != null && reps.every((r) => r >= target);
        return ok
          ? { ...base, action: 'increase_density', canApply: true, totalReps: total,
              label: 'Kruh dokončen v cíli → zkrať pauzu o 5 s nebo přidej ' + fmtKg(step) + ' kg',
              nextRestSec: Math.max(0, (num(inp.restSec) != null ? num(inp.restSec) : 20) - 5) }
          : hold('Kruh: držet nastavení, dokončit všechna stanoviště v cíli');
      }
      case 'korte': {
        // Doplňkový cvik v Korte plánu bez % 1RM není soutěžní cvik:
        // řídí se horní hranicí svého rozsahu, ne cílem 5 opakování.
        if (num(inp.percent1RM) == null && num(inp.oneRMKg) == null && repMax != null) {
          return reps.every((r) => r >= repMax)
            ? inc('Horní hranice ' + repMax + ' ve všech sériích → zvýšit váhu o ' + fmtKg(step) + ' kg')
            : hold('Držet váhu, přidávat opakování k horní hranici ' + repMax);
        }
        const phase = inp.phase || 'volume';
        const target = num(inp.targetReps) || (phase === 'competition' ? 3 : 5);
        if (phase === 'deload') return hold('Korte deload: váhy podle procent, bez navyšování');
        const oneRM = num(inp.oneRMKg);
        const percent = num(inp.percent1RM);
        if (reps.every((r) => r >= target)) {
          const nextOneRM = oneRM != null ? oneRM + step : null;
          return {
            ...inc('Korte: všechny série splněny → 1RM pro další cyklus +' + fmtKg(step) + ' kg'),
            nextOneRMKg: nextOneRM,
            nextWeightKg: nextOneRM != null && percent != null
              ? korteWeight(nextOneRM, percent) : weight,
          };
        }
        return hold('Korte: procenta držet, techniku dotáhnout do splnění sérií');
      }
      case 'doggcrapp': {
        const hi = num(inp.targetTotalMax) || 15;
        const lo = num(inp.targetTotalMin) || 11;
        if (total >= hi) return inc('Doggcrapp: rest-pause celkem ' + total + ' ≥' + hi + ' → zvýšit váhu');
        if (total < lo) return dec('Doggcrapp: rest-pause celkem ' + total + ' <' + lo + ' → snížit váhu');
        return hold('Doggcrapp: držet váhu, celkem ' + total + ' (cíl ' + lo + '–' + hi + ')');
      }
      case 'heavy-duty':
      case 'top-backoff': {
        const back = num(inp.backoffWeight);
        // Cíl z předpisu série, ne pevných 8/12 (fallback pro staré vstupy).
        const topTarget = num(inp.topTarget) || 8;
        const backTarget = num(inp.backoffTarget) || 12;
        const topUp = reps[0] >= topTarget;
        const backUp = reps.length > 1 && reps[1] >= backTarget;
        if (topUp && backUp) {
          return { ...inc('Top ≥' + topTarget + ' i back-off ≥' + backTarget + ' → zvýšit obě váhy'),
            nextBackoffWeightKg: back != null ? Math.min(back + step, weight) : null };
        }
        if (topUp) return inc('Top série ≥' + topTarget + ' → zvýšit top váhu');
        if (backUp) {
          const nextBack = back != null ? Math.min(back + step, weight - step) : null;
          return { ...base, action: 'increase_backoff', canApply: true, totalReps: total,
            label: 'Back-off ≥' + backTarget + ' → zvýšit back-off váhu', nextBackoffWeightKg: nextBack };
        }
        return hold('Přidat opakování (top cíl ' + topTarget + ', back-off cíl ' + backTarget + ')');
      }
      case 'double-progression':
      case 'generic':
      default: {
        if (inp.amrap) {
          return { ...base, action: 'increase_reps', canApply: true, totalReps: total,
            label: 'AMRAP: příště cíl +1 opakování (' + (Math.max(...reps) + 1) + ')',
            nextTargetReps: Math.max(...reps) + 1 };
        }
        const max = num(inp.repMax);
        if (max != null && reps.every((r) => r >= max)) {
          return inc('Horní hranice ' + max + ' ve všech sériích → zvýšit váhu o ' + fmtKg(step) + ' kg');
        }
        return hold('Držet váhu, přidávat opakování k horní hranici rozsahu');
      }
    }
  }

  /* Pravidlo progrese odvozené přímo z předpisu cviku — funguje i pro
   * neurčený styl, takže spuštění tréninku nikdy nespadne na 3×10. */
  function prescriptionProgression(exercise, style) {
    const ws = workSets(exercise);
    const rests = ws.map((s) => num(s.restSeconds)).filter((r) => r != null);
    const restSec = num(exercise && exercise.restSeconds)
      ?? (rests.length ? rests[0] : profileOf(style).defaultRestSec);
    const scheme = ws.length
      ? ws.length + '× ' + ws.map((s) => (s.repsMin != null
          ? (s.repsMin === s.repsMax || s.repsMax == null ? s.repsMin : s.repsMin + '–' + s.repsMax)
          : (s.repsText || '?'))).filter((v, i, a) => a.indexOf(v) === i).join('/')
      : 'podle předpisu';
    const percent = ws.map((s) => num(s.percent1RM)).find((p) => p != null);
    const amrap = ws.some((s) => s.openEnded || /amrap/i.test(s.repsText || ''))
      || detectTechniques(exerciseText(exercise)).includes('amrap');
    const reps = ws.map((s) => s.repsMax).filter((r) => r != null);
    const descending = reps.length >= 3 && reps.every((r, i) => i === 0 || r < reps[i - 1]);
    let mode = 'DOUBLE'; let rule;
    if (style && PROFILES[style] && style !== 'generic') {
      mode = PROFILES[style].progression.mode;
      rule = PROFILES[style].progression.rule;
    } else if (percent != null) {
      mode = 'KORTE';
      rule = 'Váha podle ' + percent + ' % 1RM (zaokrouhleno na 2,5 kg); po splnění sérií zvyš 1RM o 2,5 kg.';
    } else if (ws.some((s) => s.role === 'top') && ws.some((s) => s.role === 'backoff')) {
      mode = 'LVHI';
      rule = 'Horní hranice rozsahu top série zvyšuje top váhu, horní hranice back-offu zvyšuje back-off váhu (krok 2,5 kg).';
    } else if (ws.length === 7) {
      mode = 'FST7'; rule = PROFILES.fst7.progression.rule;
    } else if (ws.length === 10 && reps.every((r) => r === 10)) {
      mode = 'GVT'; rule = PROFILES.gvt.progression.rule;
    } else if (ws.length === 5 && reps.every((r) => r === 5)) {
      mode = 'FIVEBYFIVE'; rule = PROFILES['five-by-five'].progression.rule;
    } else if (descending) {
      mode = 'PYRAMID'; rule = PROFILES.pyramid.progression.rule;
    } else if (ws.length >= 6) {
      mode = 'NUBRET'; rule = PROFILES.nubret.progression.rule;
    } else if (amrap) {
      mode = 'AMRAP'; rule = 'AMRAP série: příště cíl +1 opakování při stejné váze.';
    } else {
      const max = reps.length ? Math.max(...reps) : null;
      rule = max != null
        ? 'Horní hranice ' + max + ' opakování ve všech sériích → +2,5 kg; jinak přidávej opakování.'
        : 'Přidávej opakování; po splnění předpisu ve všech sériích +2,5 kg.';
    }
    return {
      mode, rule, incrementKg: 2.5, restSec, scheme,
      sets: ws.length, repMax: reps.length ? Math.max(...reps) : null,
      percent1RM: percent != null ? percent : null, amrap,
    };
  }

  /* Doplní plán o styl, pauzy (jen chybějící), progresi a instrukce.
   * Původní předpis zdroje se nikdy nepřepisuje. Vrací nový objekt. */
  function applyStyleToPlan(plan, styleId) {
    if (!plan || !Array.isArray(plan.weeks)) return plan;
    const out = JSON.parse(JSON.stringify(plan));
    const detected = styleId && PROFILES[styleId]
      ? { style: styleId, confidence: 100, reasons: ['styl zvolen ručně'] }
      : detectStyle(out);
    out.style = detected.style;
    out.styleConfidence = detected.confidence;
    out.styleReasons = detected.reasons;
    const profile = profileOf(detected.style);
    for (const { ex, lastInSession } of planExercises(out)) {
      ex.style = ex.style || detected.style;
      if (num(ex.restSeconds) == null) {
        const fromSets = workSets(ex).map((s) => num(s.restSeconds)).find((r) => r != null);
        // FST-7: 30–45 s patří jen poslednímu cviku partie, předchozí 60–90 s.
        const fallback = detected.style === 'fst7' && workSets(ex).length !== 7
          ? 75 : profile.defaultRestSec;
        ex.restSeconds = fromSets != null ? fromSets : fallback;
      }
      for (const s of ex.sets || []) {
        if (s.kind !== 'warmup' && num(s.restSeconds) == null) s.restSeconds = ex.restSeconds;
      }
      if (!ex.progression || !ex.progression.rule) {
        const p = prescriptionProgression(ex, detected.style);
        ex.progression = { style: detected.style, mode: p.mode, rule: p.rule, incrementKg: p.incrementKg };
      }
      if (!clean(ex.instruction)) ex.instruction = executionGuide(ex).short;
    }
    return out;
  }

  /* ---------------- Korte ----------------
   * Zaokrouhlení na nejbližší krok 2,5 kg:
   * 1RM 100 kg → 58 % = 57,5 kg · 64 % = 65 kg · 80 % = 80 kg · 95 % = 95 kg. */
  function korteWeight(oneRMKg, percent, step) {
    const rm = num(oneRMKg); const pct = num(percent);
    if (rm == null || pct == null || rm <= 0) return null;
    const st = num(step) > 0 ? num(step) : 2.5;
    return Math.round(roundStep(rm * pct / 100, st) * 100) / 100;
  }

  function korteSchedule(oneRMKg) {
    const weeks = [
      { week: 1, phase: 'volume', label: 'Objemová', sets: 5, reps: 5, percent: 58 },
      { week: 2, phase: 'volume', label: 'Objemová', sets: 5, reps: 5, percent: 60 },
      { week: 3, phase: 'volume', label: 'Objemová', sets: 5, reps: 5, percent: 62 },
      { week: 4, phase: 'volume', label: 'Objemová', sets: 5, reps: 5, percent: 64 },
      // Soutěžní fáze podle originálu: těžký cvik dne 1–2×1, ostatní
      // technicky na 60 % (dřep/mrtvý tah 3×3, bench 5×4).
      { week: 5, phase: 'competition', label: 'Soutěžní', sets: 2, reps: 1, percent: 80, techniquePercent: 60 },
      { week: 6, phase: 'competition', label: 'Soutěžní', sets: 2, reps: 1, percent: 85, techniquePercent: 60 },
      { week: 7, phase: 'competition', label: 'Soutěžní', sets: 1, reps: 1, percent: 90, techniquePercent: 60 },
      { week: 8, phase: 'competition', label: 'Soutěžní (vrchol)', sets: 1, reps: 1, percent: 95, techniquePercent: 60 },
    ];
    return weeks.map((w) => ({ ...w, weightKg: korteWeight(oneRMKg, w.percent) }));
  }

  /* Odhad 1RM z historie (Epley) — když uživatel 1RM nezadal. */
  function estimateOneRM(sets) {
    let best = null;
    for (const s of sets || []) {
      const w = num(s && (s.weightKg != null ? s.weightKg : s.w));
      const r = num(s && (s.reps != null ? s.reps : s.r));
      if (w == null || r == null || w <= 0 || r <= 0) continue;
      const e = r === 1 ? w : w * (1 + r / 30);
      if (best == null || e > best) best = e;
    }
    return best == null ? null : Math.round(roundStep(best, 2.5) * 100) / 100;
  }

  /* ---------------- balíček I: čisté funkce ---------------- */

  function plateCalculator(totalKg, opts) {
    const o = opts || {};
    const bar = num(o.barKg) != null ? num(o.barKg) : 20;
    const plates = (o.plates || [25, 20, 15, 10, 5, 2.5, 1.25]).slice().sort((a, b) => b - a);
    const total = num(totalKg);
    if (total == null || total < bar) {
      return { totalKg: total, barKg: bar, perSide: [], achievableKg: bar, remainderKg: total == null ? null : total - bar };
    }
    let perSideKg = (total - bar) / 2;
    const perSide = [];
    for (const p of plates) {
      while (perSideKg >= p - 1e-9) { perSide.push(p); perSideKg = Math.round((perSideKg - p) * 1000) / 1000; }
    }
    const loaded = perSide.reduce((a, b) => a + b, 0);
    return {
      totalKg: total, barKg: bar, perSide,
      achievableKg: bar + loaded * 2,
      remainderKg: Math.round((total - (bar + loaded * 2)) * 1000) / 1000,
      label: perSide.length
        ? 'Osa ' + fmtKg(bar) + ' kg + na stranu: ' + perSide.map(fmtKg).join(' + ') + ' kg'
        : 'Jen osa ' + fmtKg(bar) + ' kg',
    };
  }

  function warmupRamp(topKg, opts) {
    const top = num(topKg);
    if (top == null || top <= 0) return [];
    const steps = (opts && opts.steps) || [
      { percent: 40, reps: 8 }, { percent: 60, reps: 5 }, { percent: 80, reps: 2 },
    ];
    return steps.map((s) => ({
      percent: s.percent, reps: s.reps,
      weightKg: Math.max(20, Math.round(roundStep(top * s.percent / 100, 2.5) * 100) / 100),
      label: s.percent + ' % × ' + s.reps,
    })).filter((s) => s.weightKg < top);
  }

  function bestTopSet(sets) {
    let best = null;
    for (const s of sets || []) {
      const w = num(s && (s.weightKg != null ? s.weightKg : s.w));
      const r = num(s && (s.reps != null ? s.reps : s.r));
      if (w == null || r == null || w <= 0 || r <= 0) continue;
      const e1rm = r === 1 ? w : w * (1 + r / 30);
      if (!best || e1rm > best.e1rm + 1e-9 || (Math.abs(e1rm - best.e1rm) <= 1e-9 && w > best.weightKg)) {
        best = { weightKg: w, reps: r, e1rm: Math.round(e1rm * 10) / 10 };
      }
    }
    return best;
  }

  /* Beat the logbook: překonej nejlepší top sérii historie. */
  function beatTheLogbook(sets, opts) {
    const best = bestTopSet(sets);
    if (!best) return null;
    const step = num(opts && opts.incrementKg) > 0 ? num(opts.incrementKg) : 2.5;
    const options = [
      { weightKg: best.weightKg, reps: best.reps + 1 },
      { weightKg: Math.round((best.weightKg + step) * 100) / 100, reps: Math.max(1, best.reps - 1) },
    ];
    return {
      best, options,
      label: 'Překonej ' + fmtKg(best.weightKg) + '×' + best.reps + ' → '
        + fmtKg(options[0].weightKg) + '×' + options[0].reps + ' nebo '
        + fmtKg(options[1].weightKg) + '×' + options[1].reps,
    };
  }

  function repRangePRs(sets) {
    const buckets = [
      { id: '1-5', label: '1–5 opakování', lo: 1, hi: 5 },
      { id: '6-8', label: '6–8 opakování', lo: 6, hi: 8 },
      { id: '9-12', label: '9–12 opakování', lo: 9, hi: 12 },
      { id: '13+', label: '13+ opakování', lo: 13, hi: Infinity },
    ];
    return buckets.map((b) => {
      const inBucket = (sets || []).filter((s) => {
        const r = num(s && (s.reps != null ? s.reps : s.r));
        return r != null && r >= b.lo && r <= b.hi;
      });
      const best = bestTopSet(inBucket);
      return { ...b, best, label: b.label + ': ' + (best ? fmtKg(best.weightKg) + '×' + best.reps : 'zatím nic') };
    });
  }

  /* Rozpočet selhání: kolik sérií do selhání (RIR 0) styl snese. */
  function failureBudget(style, sets) {
    const profile = profileOf(style);
    const budget = profile.failureBudget;
    const list = Array.isArray(sets) ? sets : [];
    const used = list.filter((s) => s && s.kind !== 'warmup' && (
      (Array.isArray(s.rir) && s.rir[0] === 0) || num(s.rir) === 0 || num(s.rpe) >= 10
      || s.toFailure === true || /do selhani|to failure|amrap/.test(norm(s.repsText || s.notes || ''))
    )).length;
    const over = used > budget;
    return {
      style: profile.id, budget, used, remaining: Math.max(0, budget - used), over,
      label: 'Rozpočet selhání (' + profile.name + '): ' + used + '/' + budget + ' sérií do selhání'
        + (over ? ' — překročeno, další série nech s rezervou RIR 1–2' : ''),
      warning: over
        ? 'Překročen rozpočet selhání pro styl ' + profile.name + ' (' + used + '/' + budget + '). Další série nech s rezervou, jinak zaplatíš regenerací.'
        : null,
    };
  }

  function widowmakerProgress(doneReps, target) {
    const t = num(target) > 0 ? num(target) : 20;
    const done = Math.max(0, num(doneReps) || 0);
    return {
      done, target: t, remaining: Math.max(0, t - done),
      percent: Math.min(100, Math.round(done / t * 100)),
      complete: done >= t,
      label: 'Widowmaker: ' + done + '/' + t + (done >= t ? ' — hotovo' : ', zbývá ' + (t - done)),
    };
  }

  function stretchTimer(seconds) {
    const s = num(seconds) > 0 ? num(seconds) : 60;
    return {
      seconds: s,
      label: 'Extrémní protažení ' + s + ' s',
      instruction: 'Zůstaň v protažení partie ' + s + ' s, dýchej klidně, bolest jen tahová — ne ostrá.',
    };
  }

  /* Priority svalů: zdůraznit/udržet posouvají landmarky vždy s důvodem. */
  function adjustLandmarks(band, priority) {
    const b = band || { min: 8, max: 16 };
    if (priority === 'emphasize' || priority === 'zduraznit') {
      return {
        band: { min: b.min + 2, max: b.max + 4 }, priority: 'emphasize',
        reason: 'Priorita „zdůraznit“: landmarky +2/+4 série týdně, protože sval má růst přednostně.',
      };
    }
    if (priority === 'maintain' || priority === 'udrzet') {
      return {
        band: { min: Math.max(2, b.min - 2), max: b.min + 2 }, priority: 'maintain',
        reason: 'Priorita „udržet“: stačí dolní pásmo objemu, ušetřená regenerace jde na zdůrazněné svaly.',
      };
    }
    return { band: { min: b.min, max: b.max }, priority: 'normal', reason: 'Bez priority: standardní landmarky stylu.' };
  }

  function applyMusclePriorities(landmarks, priorities) {
    const out = {};
    for (const [muscle, band] of Object.entries(landmarks || {})) {
      out[muscle] = adjustLandmarks(band, (priorities || {})[muscle]);
    }
    return out;
  }

  /* ---------------- instrukce provedení ---------------- */

  const PATTERNS = [
    [/zakopavani|leg curl|hamstring curl/, {
      setup: 'Osa válce nad patami, pánev přitisknutá k opěrce', execution: 'Ohýbej kolena a táhni paty k hýždím bez zvedání pánve', finish: 'Krátká kontrakce nahoře, spouštěj pomalu do protažení', mistake: 'Zvedání pánve a tah z beder', cue: 'Pánev dolů, paty k hýždím' }],
    [/hip thrust|glute bridge|most.*panev/, {
      setup: 'Lopatky na lavici, chodidla na šířku boků, brada dolů', execution: 'Tlač kyčle nahoru přes paty, žebra stažená', finish: 'Nahoře zatni hýždě, nepřeklápěj pánev do záklonu', mistake: 'Prohýbání v bedrech místo extenze kyčlí', cue: 'Žebra dolů, hýždě nahoru' }],
    [/glute kick|kickback.*glute|unozeni|abductor|adductor|prinzeni|prinozeni/, {
      setup: 'Stabilní trup, pánev bez rotace', execution: 'Veď nohu řízeně v daném směru bez švihu trupem', finish: 'Krátká kontrakce, pomalý návrat', mistake: 'Rotace pánve a švih', cue: 'Jen kyčel se hýbe' }],
    [/hyperextenz|back extension|reverse hyper/, {
      setup: 'Pánev na hraně lavice, záda neutrální', execution: 'Zvedej trup/nohy extenzí kyčlí, ne záklonem beder', finish: 'Nahoře zatni hýždě, tělo v jedné linii', mistake: 'Přepínání beder v horní pozici', cue: 'Hýždě, ne bedra' }],
    [/face pull|rear delt|reverse pec|zadni ramena|zadni delty|upazovani v predklonu|bent over.*(lateral|raise)/, {
      setup: 'Hrudník nahoru, lokty mírně pokrčené ve výšce ramen', execution: 'Táhni/roztahuj lokty do stran a dozadu, lopatky k sobě', finish: 'Krátká kontrakce zadních delt, pomalý návrat', mistake: 'Krčení ramen k uším a švih trupem', cue: 'Lokty dozadu, ramena dolů' }],
    [/upright row|pritah.*brad/, {
      setup: 'Úchop na šířku ramen, trup vzpřímený', execution: 'Táhni lokty nahoru a do stran jen do výšky ramen', finish: 'Spouštěj kontrolovaně, zápěstí rovná', mistake: 'Tah nad výšku ramen a vnitřní rotace', cue: 'Lokty do výšky ramen, ne výš' }],
    [/pullover|straight arm|svetr/, {
      setup: 'Lokty lehce pokrčené a fixované, žebra dolů', execution: 'Veď paže širokým obloukem od protažení nad hlavou ke stehnům', finish: 'Zatni široký sval, bedra bez prohnutí', mistake: 'Ohýbání loktů a tah z tricepsu', cue: 'Oblouk, ne přítah' }],
    [/triceps.*(stahovani|tlaky)|overhead.*extension|extenze.*nad hlavou|francouz/, {
      setup: 'Lokty u hlavy/těla a fixované, zápěstí rovná', execution: 'Propínej jen lokty, ramena bez pohybu', finish: 'Plné propnutí a krátká kontrakce', mistake: 'Lokty od těla a pohyb ramen', cue: 'Jen předloktí se hýbe' }],
    [/leg ?press|tlak nohama/, {
      setup: 'Chodidla na šířku ramen, celá plocha na desce', execution: 'Spouštěj do ~90° v koleni, kolena ve směru špiček', finish: 'Netlač kolena do zámku, bedra přitisknutá k opěrce', mistake: 'Odlepování beder a příliš hluboký rozsah', cue: 'Tlač přes celé chodidlo' }],
    [/bulgarian|bulharsk|vypad|lunge|split squat/, {
      setup: 'Přední chodidlo pevně na zemi, trup mírně vpřed, opora ruky dle potřeby', execution: 'Klesej svisle dolů, koleno přední nohy ve směru špičky', finish: 'Vstaň přes celé přední chodidlo', mistake: 'Odraz zadní nohou a koleno padající dovnitř', cue: 'Přední noha pracuje' }],
    [/hack|squat|drep/, {
      setup: 'Postoj na šířku ramen, špičky mírně ven, zpevněný střed', execution: 'Klesej s koleny ve směru špiček, hrudník vzpřímený', finish: 'Vstaň přes celé chodidlo, nahoře zatni hýždě', mistake: 'Kolena padající dovnitř a paty od podlahy', cue: 'Kolena ven, hrudník nahoru' }],
    [/mrtvy tah|deadlift|rdl|rumun|good morning|rack pull/, {
      setup: 'Kyčle vzadu, rovná záda, osa u holení', execution: 'Táhni kyčlemi, osa klouže těsně podél nohou', finish: 'Nahoře zatni hýždě, nepřeklápěj pánev', mistake: 'Kulatá záda a tah jen z beder', cue: 'Kyčle dozadu, záda jako deska' }],
    [/bench|tlak na lavic|chest press|machine press|floor press|hex press/, {
      setup: 'Lopatky stažené k sobě a dolů, chodidla pevně na zemi', execution: 'Spouštěj osu/kotouče na střed hrudníku, lokty ~45–75° od těla', finish: 'Tlač nahoru a mírně zpět, zápěstí rovná', mistake: 'Odraz od hrudníku a lokty do pravého úhlu', cue: 'Lopatky do lavice, tlač přes patu dlaně' }],
    [/overhead|military|shoulder press|tlak nad hlav|viking|push press/, {
      setup: 'Zpevněný střed, hýždě zatnuté, úchop těsně za rameny', execution: 'Tlač nahoru těsně kolem obličeje, hlava projde „oknem“', finish: 'Nahoře osa nad středem chodidel, lokty propnuté', mistake: 'Prohýbání v bedrech a tlačení před sebe', cue: 'Žebra dolů, tlač do stropu' }],
    [/pritah|row|veslovani|meadows/, {
      setup: 'Předklon/ opora hrudníku, rovná záda', execution: 'Táhni lokty dozadu k bokům, lopatky k sobě', finish: 'Krátká pauza v kontrakci, spouštěj kontrolovaně', mistake: 'Švih trupem a tah jen bicepsem', cue: 'Lokty dozadu, ne nahoru' }],
    [/stahovani kladky|lat pull|pulldown|shyb|pull.?up|chin/, {
      setup: 'Úchop o něco širší než ramena, hrudník nahoru', execution: 'Táhni lokty dolů k bokům, tyč k hornímu hrudníku', finish: 'Plné protažení nahoře bez houpání', mistake: 'Zákloň a tah za hlavu', cue: 'Lokty do kapes' }],
    [/upazovani|lateral/, {
      setup: 'Mírný předklon, lokty lehce pokrčené', execution: 'Zvedej do výšky ramen, malíček mírně nahoru', finish: 'Spouštěj pomalu, nepokládej váhu', mistake: 'Švih a krčení ramen k uším', cue: 'Véď lokty, ne zápěstí' }],
    [/rozpaz|fly|crossover|pec deck/, {
      setup: 'Lokty lehce pokrčené a fixované', execution: 'Objímej široký oblouk, cíli na protažení hrudníku', finish: 'V kontrakci krátce zatni, nevrážej závaží', mistake: 'Měnění úhlu loktů během série', cue: 'Objímaš sud' }],
    [/biceps|curl|zdvih|preacher|kladivov|hammer/, {
      setup: 'Lokty u těla, zápěstí rovná', execution: 'Zvedej bez švihu, plný rozsah dolů', finish: 'Nahoře zatni, spouštěj 2–3 s', mistake: 'Lokty ujíždějící dopředu a houpání', cue: 'Lokty přilepené k bokům' }],
    [/tricep|pushdown|pressdown|francouz|skull|kickback|dipy|dips/, {
      setup: 'Lokty u těla / na bradlech trup mírně vpřed', execution: 'Propínej lokty do plného zámku bez pohybu ramen', finish: 'Krátká kontrakce, kontrolovaný návrat', mistake: 'Lokty od těla a zkracování rozsahu', cue: 'Jen předloktí se hýbe' }],
    [/predkop|leg extension/, {
      setup: 'Osa válce nad kotníky, záda na opěrce', execution: 'Propínej kolena do plného zámku', finish: 'Pauza 1 s nahoře, spouštěj pomalu', mistake: 'Švih a odlepování stehen', cue: 'Zatni stehno nahoře' }],
    [/lytk|calf|vypon|toe/, {
      setup: 'Špičky na hraně, plný rozsah kotníku', execution: 'Výpon co nejvýš, pauza v kontrakci', finish: 'Spusť paty pod úroveň a protáhni 2 s', mistake: 'Odraz a poloviční rozsah', cue: 'Nahoru rychle, dolů pomalu' }],
    [/shrug|trapez|krceni/, {
      setup: 'Váha u boků, ruce propnuté', execution: 'Krč ramena přímo nahoru k uším', finish: 'Pauza nahoře, spouštěj do protažení', mistake: 'Kroužení rameny', cue: 'Ramena k uším' }],
    [/bricho|abs|crunch|plank|zkracovack|leg raises|zvedani nohou/, {
      setup: 'Bedra přitisknutá, žebra dolů', execution: 'Zkracuj trup/pánev k sobě, výdech v kontrakci', finish: 'Kontrolovaný návrat bez uvolnění', mistake: 'Tah za krk a švih nohama', cue: 'Výdech a zatni' }],
  ];

  function patternOf(name) {
    const n = norm(name);
    for (const [re, guide] of PATTERNS) if (re.test(n)) return guide;
    return {
      setup: 'Stabilní postoj, zpevněný střed těla',
      execution: 'Kontrolovaný pohyb v plném rozsahu, cíli na hlavní sval',
      finish: 'Krátká kontrakce, pomalý návrat do protažení',
      mistake: 'Švih a zkracování rozsahu kvůli váze',
      cue: 'Technika před váhou',
    };
  }

  /* executionGuide(exercise, prescription)
   * exercise: {name/originalName, muscleLabel, notes, shortNote, techniques}
   * prescription: volitelně {sets, restSeconds, notes} (jinak z exercise)
   * -> {setup, execution, finish, commonMistake, tempo, cue, sourceNote, short}
   * short má tvar „nastavení · provedení · ukončení“. */
  function executionGuide(exercise, prescription) {
    const ex = exercise || {};
    const pres = prescription || ex;
    const guide = patternOf(ex.name || ex.originalName || '');
    const sets = pres.sets || ex.sets || [];
    const tempoSet = sets.find((s) => s && s.tempo);
    const tempo = tempoSet ? String(tempoSet.tempo) : '2-0-1-0';
    const sourceBits = [clean(pres.notes), clean(ex.notes)].filter(Boolean);
    const shortNoteLine2 = clean(ex.shortNote).split('\n')[1] || '';
    if (shortNoteLine2 && !sourceBits.some((b) => b.includes(shortNoteLine2))) sourceBits.push(shortNoteLine2);
    const sourceNote = sourceBits.join(' ').replace(/\s+/g, ' ').slice(0, 240);
    const short = [guide.setup, guide.execution, guide.finish].join(' · ') + '.';
    return {
      setup: guide.setup, execution: guide.execution, finish: guide.finish,
      commonMistake: guide.mistake, tempo, cue: guide.cue,
      muscle: ex.muscleLabel || null,
      sourceNote: sourceNote || null,
      short: sourceNote ? short + ' ' + sourceNote : short,
    };
  }

  /* setInstruction(set, exercise, style)
   * set: {kind, role, repsMin/Max, restSeconds, rir, percent1RM, rpMini...}
   * -> {title, instruction, restSec, stopWhen} */
  function setInstruction(set, exercise, style) {
    const s = set || {};
    const ex = exercise || {};
    const profile = profileOf(style || ex.style);
    const restSec = num(s.restSeconds) != null ? num(s.restSeconds)
      : (num(ex.restSeconds) != null ? num(ex.restSeconds) : profile.defaultRestSec);
    const reps = s.repsMin != null
      ? (s.repsMin === s.repsMax || s.repsMax == null ? String(s.repsMin) : s.repsMin + '–' + s.repsMax)
      : (s.repsText || '');
    if (s.kind === 'warmup') {
      return { title: 'Zahřívací série', restSec: Math.min(restSec, 60),
        instruction: 'Lehká váha, ' + (reps || '8–10') + ' opakování, připrav dráhu pohybu a klouby.',
        stopWhen: 'Skonči s velkou rezervou — zahřátí nesmí unavit.' };
    }
    if (s.rpMini || s.role === 'rp-mini') {
      const micro = num(s.microRestSec) || (ex.restPause && num(ex.restPause.microRestSec)) || 15;
      return { title: 'Rest-pause mini-série', restSec: micro,
        instruction: 'Po ' + micro + ' s mikro-pauze pokračuj stejnou váhou do technického selhání.',
        stopWhen: 'Skonči na technickém selhání, bez dopomoci.' };
    }
    if (num(s.percent1RM) != null) {
      return { title: 'Série na ' + s.percent1RM + ' % 1RM', restSec,
        instruction: reps + ' opakování na ' + s.percent1RM + ' % 1RM (zaokrouhleno na 2,5 kg), soutěžní technika.',
        stopWhen: 'Nikdy do selhání — rezerva je součástí předpisu.' };
    }
    if (s.role === 'top') {
      return { title: 'Top série', restSec,
        instruction: 'Nejtěžší série cviku: ' + reps + ' opakování, cíl RIR 0–1. Před ní plná pauza.',
        stopWhen: 'Technické selhání; horní hranice rozsahu = příště +2,5 kg.' };
    }
    if (s.role === 'backoff') {
      return { title: 'Back-off série', restSec,
        instruction: 'Lehčí série ' + reps + ' opakování (−15 až −20 % z top váhy), čistá technika.',
        stopWhen: 'RIR 0–2; horní hranice rozsahu = příště back-off +2,5 kg.' };
    }
    if (style === 'fst7' || ex.style === 'fst7') {
      return { title: 'FST-7 série', restSec: Math.min(restSec, 45),
        instruction: reps + ' opakování, pauza jen 30–45 s — mezi sériemi sval protáhni nebo napni.',
        stopWhen: 'Poslední série do selhání; všech 7×12 = příště +2,5 kg.' };
    }
    if (s.dropSet || (ex.dropSet && s.role === 'drop')) {
      return { title: 'Shazovaná série', restSec: 0,
        instruction: 'Po selhání okamžitě sniž váhu o ~20 % a pokračuj bez pauzy.',
        stopWhen: 'Druhé technické selhání.' };
    }
    if (s.cluster || ex.cluster) {
      return { title: 'Cluster série', restSec: num(s.microRestSec) || 20,
        instruction: 'Mini-bloky opakování s krátkou mikro-pauzou, těžší váha než u rovné série.',
        stopWhen: 'Když rychlost opakování výrazně spadne.' };
    }
    if (s.openEnded || /amrap/i.test(s.repsText || '')) {
      return { title: 'AMRAP série', restSec,
        instruction: 'Co nejvíc opakování s čistou technikou při dané váze.',
        stopWhen: 'Technické selhání; příště cíl +1 opakování.' };
    }
    const rir = Array.isArray(s.rir) ? 'RIR ' + s.rir[0] + (s.rir[1] !== s.rir[0] ? '–' + s.rir[1] : '') : null;
    return {
      title: 'Pracovní série', restSec,
      instruction: (reps ? reps + ' opakování' : 'Podle předpisu') + (rir ? ', ' + rir : '')
        + ', pauza ' + restSec + ' s. ' + profile.instructions[0],
      stopWhen: rir ? 'Skonči na ' + rir + '.' : 'Skonči před ztrátou techniky.',
    };
  }

  /* ---------------- snapshoty (balíček I) ----------------
   * Aditivně S.repapexCoach.snapshots (max 5). Snapshot nese sestavy,
   * plány a nastavení kouče — ne historii tréninků (ta se importem ani
   * doporučením nemění) a ne snapshoty samotné (žádná rekurze). */

  const SNAPSHOT_MAX = 5;
  /* Revize výkonu/dat: snapshot nesmí nést fotky nastavení stroje
   * (machineSetup[].photo + zrcadlo machinePhoto, každá až 120 000
   * znaků), undo zásobník (až 10 klonů sestav) ani historii verzí
   * plánů (až 3 kopie plánu). Stav se při každém zápisu celý
   * serializuje do localStorage, takže 5 snapshotů s fotkami
   * nafouklo stav na násobky a psaní na klávesnici i kvóta úložiště
   * to odnášely. Obnova tyhle části zachová z aktuálního stavu,
   * takže se o fotky/undo/historii nepřijde. */
  function stripSnapshotBloat(data) {
    if (!data || typeof data !== 'object') return data;
    const coach = data.repapexCoach;
    if (coach && typeof coach === 'object') {
      delete coach.machinePhoto;
      delete coach.undo;
      delete coach.undoStack;
      if (coach.machineSetup && typeof coach.machineSetup === 'object') {
        for (const v of Object.values(coach.machineSetup)) {
          if (v && typeof v === 'object') { delete v.photo; delete v.photoUpdatedAt; }
        }
      }
    }
    const plans = data.pdfPrograms && data.pdfPrograms.customPlans;
    if (plans && typeof plans === 'object') {
      for (const plan of Object.values(plans)) {
        if (plan && typeof plan === 'object') delete plan.history;
      }
    }
    return data;
  }
  function snapshotData(S) {
    const coach = { ...(S.repapexCoach || {}) };
    delete coach.snapshots;
    return stripSnapshotBloat(JSON.parse(JSON.stringify({
      routines: S.routines || [],
      pdfPrograms: S.pdfPrograms || {},
      customEx: S.customEx || [],
      repapexCoach: coach,
    })));
  }
  function pushSnapshot(S, label, now) {
    if (!S || typeof S !== 'object') return null;
    S.repapexCoach = S.repapexCoach || {};
    const list = Array.isArray(S.repapexCoach.snapshots) ? S.repapexCoach.snapshots : [];
    // Migrace: staré snapshoty uložené před revizí nesou fotky/undo;
    // při dalším snapshotu se oříznou, ať stav zase zhubne.
    for (const oldSnap of list) if (oldSnap && oldSnap.data) stripSnapshotBloat(oldSnap.data);
    const snap = {
      id: 'snap-' + (now || Date.now()).toString(36) + '-' + (list.length + 1) + '-' + Math.random().toString(36).slice(2, 8),
      at: now || Date.now(),
      label: clean(label) || 'Automatický snapshot',
      data: snapshotData(S),
    };
    S.repapexCoach.snapshots = [...list, snap].slice(-SNAPSHOT_MAX);
    return snap;
  }
  function restoreSnapshot(S, id) {
    const list = (S && S.repapexCoach && S.repapexCoach.snapshots) || [];
    const snap = list.find((x) => x.id === id) || list[list.length - 1];
    if (!snap || !snap.data) return { ok: false, error: 'Snapshot není k dispozici.' };
    const keepSnapshots = list;
    const data = JSON.parse(JSON.stringify(snap.data));
    // Fotky, undo a historie verzí plánů snapshot nenese (viz
    // stripSnapshotBloat) — zachovají se z aktuálního stavu.
    const curCoach = (S && S.repapexCoach) || {};
    const curPlans = (S && S.pdfPrograms && S.pdfPrograms.customPlans) || {};
    S.routines = Array.isArray(data.routines) ? data.routines : [];
    S.pdfPrograms = data.pdfPrograms && typeof data.pdfPrograms === 'object' ? data.pdfPrograms : {};
    S.customEx = Array.isArray(data.customEx) ? data.customEx : [];
    S.repapexCoach = { ...(data.repapexCoach || {}), snapshots: keepSnapshots };
    if (curCoach.machinePhoto) S.repapexCoach.machinePhoto = curCoach.machinePhoto;
    if (curCoach.undo) S.repapexCoach.undo = curCoach.undo;
    if (curCoach.undoStack) S.repapexCoach.undoStack = curCoach.undoStack;
    const setups = S.repapexCoach.machineSetup;
    if (setups && curCoach.machineSetup) {
      for (const [setupId, v] of Object.entries(curCoach.machineSetup)) {
        if (v && typeof v === 'object' && v.photo && setups[setupId] && typeof setups[setupId] === 'object') {
          setups[setupId].photo = v.photo;
          if (v.photoUpdatedAt) setups[setupId].photoUpdatedAt = v.photoUpdatedAt;
        }
      }
    }
    const plans = S.pdfPrograms && S.pdfPrograms.customPlans;
    if (plans) {
      for (const [planId, plan] of Object.entries(plans)) {
        if (plan && typeof plan === 'object' && !plan.history && curPlans[planId] && curPlans[planId].history) {
          plan.history = curPlans[planId].history;
        }
      }
    }
    return { ok: true, label: snap.label, at: snap.at };
  }

  return {
    PROFILES, profileOf, detectStyle, detectTechniques,
    evaluateStyleProgression, prescriptionProgression, applyStyleToPlan,
    korteWeight, korteSchedule, estimateOneRM,
    plateCalculator, warmupRamp, beatTheLogbook, repRangePRs, bestTopSet,
    failureBudget, widowmakerProgress, stretchTimer,
    adjustLandmarks, applyMusclePriorities,
    executionGuide, setInstruction,
    pushSnapshot, restoreSnapshot, SNAPSHOT_MAX,
    _internals: { featuresOf, planExercises, workSets, norm },
  };
});
