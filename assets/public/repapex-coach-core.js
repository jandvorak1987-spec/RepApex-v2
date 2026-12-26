/* RepApex coach core — stagnation / fatigue / deload analysis.
 *
 * Pure functions, no DOM. Works in the browser (global RepApexCoach)
 * and in Node (module.exports) so the same code is unit-tested.
 *
 * Input: the app store S (S.workouts, S.routines, S.customEx, S.unit)
 * plus optional opts {now, stagnationDays, longStagnationDays,
 * trendSessions, minSessions, inactiveDays, library}.
 * Output: {generatedAt, alerts, perExercise, weeklySummary, fatigue}
 * where alerts are Czech, rule-based recommendations sorted by severity.
 *
 * History model (verified against hybrid-runtime.js / programs core):
 *   workout {id, d:'YYYY-MM-DD', start, entries:[{id, rid, sets}]}
 *   set {w, r, done, warmup?, phase?, sides?{L:{w,r,done}, R:{...}}}
 *   w is in the display unit (S.unit 'kg'|'lb'); r may be '' (not done).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RepApexCoach = api; root.OpenGymCoachCore = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DAY = 86400000;
  const LB = 0.45359237;

  const num = (v) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(String(v).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  };
  const kgOf = (w, unit) => {
    const n = num(w);
    if (n === null) return null;
    return unit === 'lb' ? n * LB : n;
  };
  const round1 = (n) => Math.round(n * 10) / 10;
  const roundStep = (kg, step) => Math.round(kg / step) * step;

  /* Epley estimated 1RM. Reps are capped at 20 so high-rep sets do not
   * inflate the estimate; bodyweight sets (w=0) fall back to reps. */
  function epley(weightKg, reps) {
    const w = num(weightKg), r = num(reps);
    if (w === null || r === null || r <= 0) return null;
    if (w <= 0) return r;
    return w * (1 + Math.min(r, 20) / 30);
  }

  function workoutTs(w) {
    if (!w) return null;
    if (typeof w.start === 'number' && w.start > 0) return w.start;
    if (typeof w.d === 'string') {
      const t = Date.parse(w.d + 'T12:00:00');
      if (Number.isFinite(t)) return t;
    }
    return null;
  }

  /* One performed set -> {reps, weightKg, score} or null.
   * Unilateral sets (sides) use the weaker side as the limiter. */
  function setPerformance(set, unit) {
    if (!set) return null;
    const sidePerf = (s) => {
      if (!s || s.done !== true) return null;
      const reps = num(s.r);
      if (reps === null || !Number.isInteger(reps) || reps <= 0) return null;
      const weightKg = kgOf(s.w, unit);
      if (weightKg === null || weightKg < 0) return null;
      return { reps, weightKg, score: epley(weightKg, reps) };
    };
    if (set.sides) {
      // Balíček A: unilateral set counts only with BOTH sides done.
      const l = sidePerf(set.sides.L), r = sidePerf(set.sides.R);
      if (l && r) return l.score <= r.score ? l : r;
      return null;
    }
    return sidePerf(set);
  }

  const isWarmup = (s) => !!s && (s.warmup === true || s.phase === 'warmup');

  /* Performed working sets of one entry with rest-pause mini-sets folded
   * into their parent set (main 8 + RP1 3 + RP2 2 = one set of 13), the
   * same aggregation the progression runtime uses. Unfinished sets
   * (empty reps / not done) never contribute. */
  function performedGroups(entry, unit) {
    const sets = (entry && entry.sets) || [];
    const groups = [];
    sets.forEach((s, i) => {
      if (!s || isWarmup(s) || s.rpMini) return;
      const p = setPerformance(s, unit);
      if (!p) return;
      let reps = p.reps, rpReps = 0;
      sets.forEach((m, mi) => {
        // 3.8.0: drop set (nižší váha) se k hlavní sérii nepřičítá.
        if (!m || !m.rpMini || m.dropMini) return;
        const parent = Number.isInteger(m.rpOf) && sets[m.rpOf] && !sets[m.rpOf].rpMini ? m.rpOf : null;
        const attach = parent !== null ? parent : (() => {
          for (let j = mi - 1; j >= 0; j--) if (sets[j] && !sets[j].rpMini && !isWarmup(sets[j])) return j;
          return -1;
        })();
        if (attach !== i) return;
        const mp = setPerformance(m, unit);
        if (mp) { reps += mp.reps; rpReps += mp.reps; }
      });
      groups.push({
        setIndex: i, weightKg: p.weightKg, reps, baseReps: p.reps, rpReps,
        e1rm: epley(p.weightKg, reps),
      });
    });
    return groups.filter((g) => g.e1rm !== null && g.e1rm > 0);
  }

  /* ===== Jedna definice „top série“ (balíček B, v1.4.67) =====
   * Top série cviku v jednom tréninku = dokončená pracovní skupina
   * (hlavní série + její rest-pause minisérie složené do součtu
   * opakování) s nejvyšším e1RM podle Epleyho vzorce (opakování
   * zastropovaná na 20; vlastní váha w=0 → skóre = opakování).
   * Jednostranná série platí, až jsou hotové obě strany, a počítá
   * slabší strana. Zahřívací a nedokončené série se nepočítají.
   * Tuto definici používá stagnace/regrese, predikce, graf e1RM,
   * připravenost, inline panel (PR) i statistiky — žádná obrazovka
   * si top sérii nepočítá jinak. */
  function topSetOfEntry(entry, unit) {
    const groups = performedGroups(entry, unit);
    if (!groups.length) return null;
    const top = groups.reduce((a, b) => (b.e1rm > a.e1rm ? b : a));
    return { ...top, score: top.e1rm, groups: groups.length };
  }

  /* All sessions of one exercise, oldest first. The session score is
   * the canonical top set (RP mini-sets folded in), identical to the
   * e1RM series / prediction / graph numbers. */
  function exerciseSessions(S, exerciseId) {
    const unit = S && S.unit;
    const out = [];
    for (const w of (S && S.workouts) || []) {
      if (!w || !Array.isArray(w.entries)) continue;
      if (S.active && w.id === S.active.id) continue;
      const ts = workoutTs(w);
      if (ts === null) continue;
      for (const e of w.entries) {
        if (!entryMatchesExercise(S, e, exerciseId, nameKeys)) continue;
        const top = topSetOfEntry(e, unit);
        if (!top) continue;
        const planned = (e.sets || []).filter((x) => x && !isWarmup(x) && !x.rpMini);
        const performed = (e.sets || [])
          .map((x) => (x && !isWarmup(x) ? setPerformance(x, unit) : null)).filter(Boolean);
        out.push({
          workoutId: w.id, ts, date: w.d || new Date(ts).toISOString().slice(0, 10),
          rid: e.rid || null,
          top: { weightKg: round1(top.weightKg), reps: top.reps, e1rm: round1(top.e1rm) },
          score: top.e1rm,
          volume: performed.reduce((sum, x) => sum + x.weightKg * x.reps, 0),
          performedSets: top.groups,
          plannedSets: planned.length,
          incompleteRatio: planned.length ? Math.max(0, 1 - top.groups / planned.length) : 0,
        });
      }
    }
    return out.sort((a, b) => a.ts - b.ts);
  }

  /* e1RM of the canonical top set of every finished workout of the
   * exercise, oldest first, capped to the last `limit` sessions
   * (default 12). Same numbers as exerciseSessions().score. */
  function e1rmSeries(S, exerciseId, limit) {
    const unit = S && S.unit;
    const lim = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 12;
    const out = [];
    for (const w of (S && S.workouts) || []) {
      if (!w || !Array.isArray(w.entries)) continue;
      if (S.active && w.id === S.active.id) continue;
      const ts = workoutTs(w);
      if (ts === null) continue;
      for (const e of w.entries) {
        if (!e || e.id !== exerciseId) continue;
        const top = topSetOfEntry(e, unit);
        if (!top) continue;
        out.push({
          date: w.d || new Date(ts).toISOString().slice(0, 10), ts,
          e1rm: round1(top.e1rm), weightKg: round1(top.weightKg), reps: top.reps,
        });
      }
    }
    return out.sort((a, b) => a.ts - b.ts).slice(-lim);
  }

  /* ---- backup (same format as the native Settings export) ----
   * Native export writes JSON.stringify(S) and the native import accepts
   * an object with workouts[] and routines[] arrays, so a backup built
   * here round-trips through Settings -> Data & backup -> Import. */
  function backupFilename(now) {
    const d = new Date(Number.isFinite(now) ? now : Date.now());
    const pad = (n) => String(n).padStart(2, '0');
    const iso = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
    return 'repapex-backup-' + iso + '.json';
  }
  function buildBackup(S, now) {
    // Snapshoty nejsou uživatelská data, ale bezpečnostní kopie
    // sestav/plánů uvnitř stavu; v záloze by jen násobily velikost
    // souboru (až 5 kopií). Obnova v kouči si aktuální snapshoty
    // zachovává zvlášť, nativní import je nepotřebuje.
    const src = (S && typeof S === 'object') ? S : {};
    let out = src;
    if (src.repapexCoach && typeof src.repapexCoach === 'object'
        && Array.isArray(src.repapexCoach.snapshots) && src.repapexCoach.snapshots.length) {
      const coach = { ...src.repapexCoach };
      delete coach.snapshots;
      out = { ...src, repapexCoach: coach };
    }
    return { filename: backupFilename(now), text: JSON.stringify(out, null, 2) };
  }
  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }
  function isValidBackup(obj) {
    if (!isPlainObject(obj)) return false;
    if (!Array.isArray(obj.workouts) || !Array.isArray(obj.routines)) return false;
    // Hlubší tvarová kontrola: záloha s workouts:[null] nebo
    // active:"x" dřív prošla a obnova přepsala dobrá data smetím,
    // které bundle při dalším startu zahodil jako poškozený stav.
    for (const w of obj.workouts) {
      if (!isPlainObject(w)) return false;
      if (w.entries !== undefined
          && (!Array.isArray(w.entries) || !w.entries.every(isPlainObject))) return false;
    }
    for (const r of obj.routines) {
      if (!isPlainObject(r)) return false;
      if (r.ex !== undefined && !Array.isArray(r.ex)) return false;
    }
    if (obj.active !== undefined && obj.active !== null) {
      if (!isPlainObject(obj.active)) return false;
      if (obj.active.entries !== undefined && !Array.isArray(obj.active.entries)) return false;
    }
    if (obj.customEx !== undefined && !Array.isArray(obj.customEx)) return false;
    if (obj.pdfPrograms !== undefined && !isPlainObject(obj.pdfPrograms)) return false;
    if (obj.repapexCoach !== undefined && !isPlainObject(obj.repapexCoach)) return false;
    if (obj.unit !== undefined && typeof obj.unit !== 'string') return false;
    return true;
  }
  function parseBackupText(text) {
    try {
      const obj = JSON.parse(String(text ?? ''));
      return isValidBackup(obj) ? obj : null;
    } catch {
      return null;
    }
  }
  function backupAgeDays(lastBackupAt, now) {
    if (!Number.isFinite(lastBackupAt) || lastBackupAt <= 0) return null;
    return Math.floor(((Number.isFinite(now) ? now : Date.now()) - lastBackupAt) / DAY);
  }
  function backupStale(lastBackupAt, now) {
    if (!Number.isFinite(lastBackupAt) || lastBackupAt <= 0) return true;
    return ((Number.isFinite(now) ? now : Date.now()) - lastBackupAt) > 7 * DAY;
  }

  function exerciseIds(S) {
    const ids = new Set();
    for (const w of (S && S.workouts) || []) {
      for (const e of (w && w.entries) || []) if (e && e.id) ids.add(e.id);
    }
    return [...ids];
  }

  /* Balíček D: jeden průchod historií pro celou analýzu. Dřív
   * analyzeCoach volal exerciseSessions()+e1rmSeries() pro každý cvik
   * zvlášť (2× sken všech tréninků na cvik) a v druhém cyklu znovu.
   * Výsledek je totožný: stejné pořadí cviků, stejné top série. */
  function collectSessionsByExercise(S) {
    const unit = S && S.unit;
    const order = [];
    const seen = new Set();
    const byId = new Map();
    for (const w of (S && S.workouts) || []) {
      for (const e of (w && w.entries) || []) {
        if (e && e.id && !seen.has(e.id)) { seen.add(e.id); order.push(e.id); }
      }
      if (!w || !Array.isArray(w.entries)) continue;
      if (S.active && w.id === S.active.id) continue;
      const ts = workoutTs(w);
      if (ts === null) continue;
      for (const e of w.entries) {
        if (!e || !e.id) continue;
        const top = topSetOfEntry(e, unit);
        if (!top) continue;
        const planned = (e.sets || []).filter((x) => x && !isWarmup(x) && !x.rpMini);
        const performed = (e.sets || [])
          .map((x) => (x && !isWarmup(x) ? setPerformance(x, unit) : null)).filter(Boolean);
        if (!byId.has(e.id)) byId.set(e.id, []);
        byId.get(e.id).push({
          workoutId: w.id, ts, date: w.d || new Date(ts).toISOString().slice(0, 10),
          rid: e.rid || null,
          top: { weightKg: round1(top.weightKg), reps: top.reps, e1rm: round1(top.e1rm) },
          score: top.e1rm,
          volume: performed.reduce((sum, x) => sum + x.weightKg * x.reps, 0),
          performedSets: top.groups,
          plannedSets: planned.length,
          incompleteRatio: planned.length ? Math.max(0, 1 - top.groups / planned.length) : 0,
        });
      }
    }
    for (const sessions of byId.values()) sessions.sort((a, b) => a.ts - b.ts);
    return { order, byId };
  }

  /* Předpisy všech cviků jedním průchodem sestavami (stejná pravidla
   * jako prescriptionOf: poslední sestava s počtem sérií vyhrává,
   * rest-pause stačí v jedné). */
  function prescriptionsByExercise(S) {
    const byId = new Map();
    for (const r of (S && S.routines) || []) {
      for (const cfg of r.ex || []) {
        if (!cfg || !cfg.id) continue;
        let entry = byId.get(cfg.id);
        if (!entry) { entry = { workingSets: null, hasRestPause: false }; byId.set(cfg.id, entry); }
        if (Number.isFinite(cfg.sets)) entry.workingSets = cfg.sets;
        const inten = cfg.intensifier || cfg.intensifiers;
        const list = Array.isArray(inten) ? inten : inten ? [inten] : [];
        if (list.some((i) => i && /rest\s*-?\s*pause/i.test(String(i.type || i)))) entry.hasRestPause = true;
        const pres = r.pdf && r.pdf.prescriptions && r.pdf.prescriptions[cfg.id];
        if (pres && pres.restPause) entry.hasRestPause = true;
        const meta = r.hybridExercise && r.hybridExercise[cfg.id];
        if (meta && (meta.restPause || meta.rp)) entry.hasRestPause = true;
      }
    }
    return byId;
  }

  function libraryOf(S, opts) {
    if (opts && Array.isArray(opts.library)) return opts.library;
    const lib = [...((S && S.customEx) || [])];
    const catalog = (typeof globalThis !== 'undefined' && globalThis.OpenGymCatalog) || null;
    if (catalog) lib.push(...Object.values(catalog));
    return lib;
  }

  function titleCaseName(n) {
    const s = String(n || '');
    return /\p{Lu}/u.test(s) ? s : s.replace(/(^|[\s(\-\/])(\p{Ll})/gu, (m, a, c) => a + c.toUpperCase());
  }

  function exerciseInfo(S, opts, id) {
    const lib = libraryOf(S, opts);
    const ex = lib.find((x) => x && x.id === id) || null;
    return {
      id,
      // Katalog má názvy malými písmeny („sled 45 degrees leg press“); vlastní názvy necháváme beze změny.
      name: titleCaseName((ex && (ex.n || ex.name)) || id),
      muscle: (ex && (ex.tg || ex.muscle)) || null,
      bodyPart: (ex && ex.bp) || null,
      equipment: (ex && ex.eq) || null,
    };
  }

  /* Current prescription hints from routines: working-set count and
   * whether rest-pause is already prescribed for the exercise. */
  function prescriptionOf(S, exerciseId, sessions) {
    let workingSets = null, hasRestPause = false;
    for (const r of (S && S.routines) || []) {
      const cfg = (r.ex || []).find((x) => x && x.id === exerciseId);
      if (!cfg) continue;
      if (Number.isFinite(cfg.sets)) workingSets = cfg.sets;
      const inten = cfg.intensifier || cfg.intensifiers;
      const list = Array.isArray(inten) ? inten : inten ? [inten] : [];
      if (list.some((i) => i && /rest\s*-?\s*pause/i.test(String(i.type || i)))) hasRestPause = true;
      const pres = r.pdf && r.pdf.prescriptions && r.pdf.prescriptions[exerciseId];
      if (pres && pres.restPause) hasRestPause = true;
      const meta = r.hybridExercise && r.hybridExercise[exerciseId];
      if (meta && (meta.restPause || meta.rp)) hasRestPause = true;
    }
    if (workingSets === null && sessions.length) {
      workingSets = sessions[sessions.length - 1].plannedSets || null;
    }
    return { workingSets, hasRestPause };
  }

  const MUSCLE_CZ = {
    pectorals: 'prsní svaly', chest: 'prsní svaly', 'upper chest': 'horní prsní svaly',
    lats: 'široký sval zádový', 'upper back': 'horní záda', traps: 'trapézy', trapezius: 'trapézy',
    delts: 'ramena', shoulders: 'ramena', 'front delts': 'přední ramena', 'side delts': 'střední ramena',
    'rear delts': 'zadní ramena', biceps: 'bicepsy', triceps: 'tricepsy', forearms: 'předloktí',
    quads: 'kvadricepsy', quadriceps: 'kvadricepsy', hamstrings: 'hamstringy', glutes: 'hýždě',
    calves: 'lýtka', abs: 'břišní svaly', core: 'střed těla', adductors: 'adduktory', abductors: 'abduktory',
  };
  const muscleCz = (m) => (m && MUSCLE_CZ[String(m).toLowerCase()]) || m || 'stejný sval';

  function findAlternatives(S, opts, info, limit) {
    const lib = libraryOf(S, opts);
    if (!info.muscle && !info.bodyPart) return [];
    const seen = new Set([info.id]);
    const scored = [];
    for (const ex of lib) {
      if (!ex || !ex.id || seen.has(ex.id)) continue;
      const tg = ex.tg || ex.muscle, bp = ex.bp;
      const sameMuscle = info.muscle && tg && String(tg).toLowerCase() === String(info.muscle).toLowerCase();
      const samePart = info.bodyPart && bp && String(bp).toLowerCase() === String(info.bodyPart).toLowerCase();
      if (!sameMuscle && !samePart) continue;
      seen.add(ex.id);
      let score = sameMuscle ? 2 : 1;
      if (info.equipment && ex.eq && String(ex.eq).toLowerCase() !== String(info.equipment).toLowerCase()) score += 1;
      scored.push({ id: ex.id, name: ex.n || ex.name || ex.id, equipment: ex.eq || null, muscle: tg || null, score });
    }
    return scored.sort((a, b) => b.score - a.score || String(a.name).localeCompare(String(b.name)))
      .slice(0, limit || 3).map(({ score, ...rest }) => rest);
  }

  /* Sessions after the last long break. A gap of baselineResetDays
   * (default 28) or more between two exposures of the exercise resets
   * the baseline: coming back weaker after a break is neither
   * stagnation nor regression, it is a new starting point. */
  function baselineSegment(sessions, opts) {
    const gapDays = (opts && opts.baselineResetDays) ?? 28;
    /* Balíček E: změna nastavení stroje mezi tréninky zakládá novou
     * srovnávací řadu stejně jako dlouhá pauza — výkon na jiném
     * nastavení není stagnace ani regrese. */
    const setupChanges = (opts && opts.setupChangeTimes) || [];
    let start = 0, setupResetAt = null;
    for (let i = 1; i < sessions.length; i++) {
      if (sessions[i].ts - sessions[i - 1].ts >= gapDays * DAY) start = i;
      if (setupChanges.some((t) => t > sessions[i - 1].ts && t <= sessions[i].ts)) {
        start = i; setupResetAt = sessions[i].ts;
      }
    }
    return {
      segment: sessions.slice(start),
      resetAt: start > 0 ? sessions[start].ts : null,
      setupResetAt, dropped: start,
    };
  }

  /* Balíček 5 (v1.4.86): klidnější kouč. Výchozí prahy beze změny
   * (stagnace 14 dní / 3 tréninky cviku, dlouhá stagnace 28 dní /
   * 4 tréninky, neaktivita 28 dní). Klidný režim
   * (S.repapexCoach.settings.calmCoach === true) posouvá stagnaci na
   * 28 dní bez nového maxima a aspoň 4 tréninky cviku, dlouhou
   * stagnaci (návrh výměny cviku) na 56 dní / 6 tréninků a neaktivitu
   * na 56 dní, aby cvik dřív nezmizel jako „neaktivní“, než se
   * stagnace stihne ohlásit. Baseline reset po pauze 28+ dní zůstává
   * v obou režimech — chrání před falešným poplachem po návratu.
   * Explicitní opts mají vždy přednost před režimem. */
  const STAGNATION_NORMAL = {
    stagnationDays: 14, longStagnationDays: 28,
    stagnantExposures: 3, longStagnantExposures: 4,
    inactiveDays: 28, baselineResetDays: 28,
  };
  const STAGNATION_CALM = {
    stagnationDays: 28, longStagnationDays: 56,
    stagnantExposures: 4, longStagnantExposures: 6,
    inactiveDays: 56, baselineResetDays: 28,
  };
  function stagnationThresholds(opts) {
    const calm = !!(opts && opts.calmCoach);
    const base = calm ? STAGNATION_CALM : STAGNATION_NORMAL;
    const out = { calmCoach: calm };
    for (const k of Object.keys(base)) out[k] = (opts && opts[k] != null) ? opts[k] : base[k];
    return out;
  }

  /* Classification by EXPOSURES of the exercise, days only as a guard.
   * - Improvement must beat the segment best by >0,5 % (noise of one
   *   rep does not reset the clock, a real rep/weight step does).
   * - Stagnant: >=3 exposures without improvement AND >=14 days since
   *   the improvement. A rotational exercise (Doggcrapp, once per
   *   2 weeks) therefore cannot be flagged after 2 exposures, however
   *   many days passed; a daily exercise is not flagged after 3 quick
   *   sessions either (days guard).
   * - Long-stagnant (swap territory): >=4 exposures AND >=28 days.
   * - Regressing: last top set >=3 % below the best of the previous
   *   (up to) 4 exposures. One lost rep (~2,5 % e1RM) is noise. */
  function classify(sessions, opts, now) {
    opts = opts || {};
    const minSessions = opts.minSessions ?? 3;
    const th = stagnationThresholds(opts);
    const stagnationDays = th.stagnationDays;
    const longStagnationDays = th.longStagnationDays;
    const stagnantExposures = th.stagnantExposures;
    const longStagnantExposures = th.longStagnantExposures;
    const regressionPct = opts.regressionPct ?? 3;
    const inactiveDays = th.inactiveDays;
    if (!sessions.length) {
      return { status: 'new', daysSinceImprovement: null, lastImprovementTs: null, exposuresSinceImprovement: 0 };
    }
    const lastAll = sessions[sessions.length - 1];
    const daysSinceLast = Math.floor((now - lastAll.ts) / DAY);
    const { segment, resetAt, setupResetAt, dropped } = baselineSegment(sessions, { ...opts, baselineResetDays: th.baselineResetDays });
    const n = segment.length;
    const last = segment[n - 1];
    if (daysSinceLast > inactiveDays) {
      return {
        status: 'inactive', daysSinceImprovement: null, lastImprovementTs: null,
        daysSinceLast, exposuresSinceImprovement: 0, baselineResetAt: resetAt, segmentSessions: n,
      };
    }
    let best = -Infinity, bestAtImprovement = -Infinity, lastImprovementIdx = 0;
    segment.forEach((x, i) => {
      if (x.score > bestAtImprovement * 1.005 + 0.01) {
        lastImprovementIdx = i; bestAtImprovement = x.score;
      }
      if (x.score > best) best = x.score;
    });
    const lastImprovementTs = segment[lastImprovementIdx].ts;
    const daysSinceImprovement = Math.max(0, Math.floor((now - lastImprovementTs) / DAY));
    const exposuresSinceImprovement = (n - 1) - lastImprovementIdx;
    const base = {
      daysSinceImprovement, lastImprovementTs, bestScore: best,
      exposuresSinceImprovement, baselineResetAt: resetAt, setupResetAt: setupResetAt ?? null, segmentSessions: n,
      returning: dropped > 0 && n < minSessions,
    };
    if (n < minSessions) return { status: base.returning ? 'returning' : 'new', ...base };
    const prevBest = Math.max(...segment.slice(Math.max(0, n - 5), n - 1).map((x) => x.score));
    const dropPct = prevBest > 0 ? round1(((prevBest - last.score) / prevBest) * 100) : 0;
    if (th.calmCoach) {
      /* RepApex 3.4 (Spotter): pokles až když jsou POSLEDNÍ DVA tréninky
       * cviku oba ≥ regressionPct pod maximem předchozích (až 4) tréninků.
       * Jeden horší den je šum. V týdnu s novým maximem se nehlásí. */
      if (n >= minSessions + 1) {
        const ref = Math.max(...segment.slice(Math.max(0, n - 6), n - 2).map((x) => x.score));
        const prev = segment[n - 2];
        const d1 = ref > 0 ? ((ref - last.score) / ref) * 100 : 0;
        const d2 = ref > 0 ? ((ref - prev.score) / ref) * 100 : 0;
        const recentRecord = now - lastImprovementTs < 7 * DAY;
        if (d1 >= regressionPct && d2 >= regressionPct && !recentRecord) {
          return { status: 'regressing', ...base, prevBest: ref, dropPct: round1(d1), regressionSessions: 2 };
        }
      }
    } else if (dropPct >= regressionPct) {
      return { status: 'regressing', ...base, prevBest, dropPct };
    }
    if (exposuresSinceImprovement >= longStagnantExposures && daysSinceImprovement >= longStagnationDays) {
      return { status: 'long-stagnant', ...base, dropPct };
    }
    if (exposuresSinceImprovement >= stagnantExposures && daysSinceImprovement >= stagnationDays) {
      return { status: 'stagnant', ...base, dropPct };
    }
    if (lastImprovementIdx >= n - 2) return { status: 'progressing', ...base, dropPct };
    return { status: 'new', ...base, dropPct };
  }

  function trendOf(sessions, trendSessions, opts) {
    const { segment } = baselineSegment(sessions, opts || {});
    const slice = segment.slice(-(trendSessions || 4));
    if (slice.length < 2) return { direction: 'flat', changePct: 0, sessions: slice.length };
    const first = slice[0].score, last = slice[slice.length - 1].score;
    const changePct = first > 0 ? round1(((last - first) / first) * 100) : 0;
    return { direction: changePct > 1 ? 'up' : changePct < -1 ? 'down' : 'flat', changePct, sessions: slice.length };
  }

  /* Global fatigue signals from the last workouts. */
  function fatigueSignals(S, now) {
    const workouts = ((S && S.workouts) || [])
      .map((w) => ({ w, ts: workoutTs(w) }))
      .filter((x) => x.ts !== null && !(S.active && x.w.id === S.active.id))
      .sort((a, b) => a.ts - b.ts);
    const unit = S && S.unit;
    const volOf = (w) => (w.entries || []).reduce((sum, e) =>
      sum + (e.sets || []).filter((s) => !isWarmup(s)).reduce((a, s) => {
        const p = setPerformance(s, unit); return p ? a + p.weightKg * p.reps : a;
      }, 0), 0);
    const incompleteOf = (w) => {
      let planned = 0, done = 0;
      for (const e of w.entries || []) {
        for (const s of e.sets || []) {
          if (isWarmup(s)) continue;
          planned++; if (setPerformance(s, unit)) done++;
        }
      }
      return planned ? 1 - done / planned : 0;
    };
    const inWindow = (from, to) => workouts.filter((x) => x.ts >= from && x.ts < to);
    const last14 = inWindow(now - 14 * DAY, now + DAY);
    const prev14 = inWindow(now - 28 * DAY, now - 14 * DAY);
    const vol = (list) => list.reduce((s, x) => s + volOf(x.w), 0);
    const volLast = vol(last14), volPrev = vol(prev14);
    const volumeChangePct = volPrev > 0 ? round1(((volLast - volPrev) / volPrev) * 100) : null;
    const recent3 = workouts.slice(-3);
    const incompleteRatio = recent3.length
      ? round1(recent3.reduce((s, x) => s + incompleteOf(x.w), 0) / recent3.length * 100) / 100 : 0;
    const perWeek = (list, days) => list.length / (days / 7);
    const freqLast = perWeek(last14, 14);
    const freqBase = perWeek(inWindow(now - 42 * DAY, now - 14 * DAY), 28);
    const frequencyChangePct = freqBase > 0 ? round1(((freqLast - freqBase) / freqBase) * 100) : null;
    const signals = [];
    if (incompleteRatio >= 0.25) signals.push('incomplete-sets');
    if (volumeChangePct !== null && volumeChangePct <= -20) signals.push('volume-drop');
    if (frequencyChangePct !== null && frequencyChangePct <= -30) signals.push('frequency-drop');
    return {
      signals, present: signals.length > 0, strong: signals.length >= 2,
      incompleteRatio, volumeChangePct, frequencyChangePct,
      workoutsLast14: last14.length, workoutsPrev14: prev14.length,
    };
  }

  /* ===== Balíček B (v1.4.64): regenerace svalů, objemové landmarky,
   * predikce trendu. Funkce recovery* / landmark* / predict* jsou čisté
   * (bez DOM) a sdílejí počítání pracovních sérií s e1rmSeries:
   * rest-pause minisérie se skládají do rodičovské série (RP cvik s jednou
   * pracovní sérií = 1 série), zahřívací a nedokončené série se nepočítají.
   * Svalové zařazení: primární sval = 1,0 série, sekundární = 0,5 série
   * (stejná konvence jako repapex-muscle-map.js / statistiky plánu).
   * Skupiny pro landmarky: hrudník, záda, stehna (kvadricepsy +
   * adduktory), ramena, triceps, biceps, lýtka, zadní řetězec
   * (hamstringy + hýždě). Regenerace navíc sleduje předloktí a břicho.
   * V rámci skupiny se série cviku započítá nejvýš jednou (primární
   * zásah skupiny = 1,0, jinak sekundární = 0,5), takže např. mrtvý tah
   * nezapočítá zadní řetězec dvakrát. */

  const recoveryNormText = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-_]/g, ' ').trim();

  /* Raw muscle label (tg/bp/primaries) -> canonical stats muscle key,
   * mirroring OpenGymStatsCore.muscle so all screens agree. */
  function recoveryMuscleKey(value) {
    const s = recoveryNormText(value);
    if (/^(chest|pectorals?|pectoralis|prsa|hrudnik|upper chest|lower chest|inner chest)$/.test(s)) return 'chest';
    if (/^(back|upper back|lower back|lats?|latissimus dorsi|trapezius|traps?|spine|zada|rhomboids?|teres major)$/.test(s)) return 'back';
    if (/^(deltoids?|delts?|front delts?|rear delts?|side delts?|front deltoids?|rear deltoids?|lateral deltoids?|shoulders?|ramena)$/.test(s)) return 'shoulders';
    if (/^(biceps?|brachialis)$/.test(s)) return 'biceps';
    if (/^triceps?$/.test(s)) return 'triceps';
    if (/^(forearms?|brachioradialis|wrist flexors|wrist extensors|grip|grip muscles|predlokti)$/.test(s)) return 'forearms';
    if (/^(quads?|quadriceps|quadriceps femoris|stehna)$/.test(s)) return 'quads';
    if (/^(hamstrings?|biceps femoris)$/.test(s)) return 'hamstrings';
    if (/^(glutes?|gluteal|gluteus maximus|gluteus medius|hyzde)$/.test(s)) return 'glutes';
    if (/^(calves|calf|soleus|gastrocnemius|lytka)$/.test(s)) return 'calves';
    if (/^(abs|abdominals?|rectus abdominis|obliques|core|waist|lower abs|upper abs|bricho)$/.test(s)) return 'abs';
    if (/^(adductors?|inner thighs?|groin|adductor magnus)$/.test(s)) return 'adductors';
    if (/^(abductors?|hip abductors?)$/.test(s)) return 'glutes';
    if (/^(hip flexors?|iliopsoas)$/.test(s)) return 'hipFlexors';
    return null;
  }

  function recoveryMusclesOfLocal(ex) {
    ex = ex || {};
    const primaryRaw = Array.isArray(ex.primaries) ? ex.primaries
      : [ex.tg || ex.muscle || (['chest', 'back', 'shoulders', 'waist'].includes(recoveryNormText(ex.bp)) ? ex.bp : '')];
    const secondaryKnown = Array.isArray(ex.secondaries) || Array.isArray(ex.sm) || typeof ex.sm === 'string';
    const secondaryRaw = Array.isArray(ex.secondaries) ? ex.secondaries
      : Array.isArray(ex.sm) ? ex.sm : ex.sm ? [ex.sm] : [];
    const primary = [...new Set(primaryRaw.map(recoveryMuscleKey).filter(Boolean))];
    const secondary = [...new Set(secondaryRaw.map(recoveryMuscleKey).filter(Boolean))].filter((x) => !primary.includes(x));
    return { primary, secondary, secondaryKnown };
  }

  /* Curated muscle map wins when loaded (browser); local tg/bp fallback
   * keeps Node tests and catalog-only data working. */
  function recoveryResolveMuscles(ex, entry) {
    const map = (typeof globalThis !== 'undefined' && globalThis.RepAPEXMuscleMap) || null;
    if (map && typeof map.resolve === 'function') {
      try {
        const m = map.resolve(ex || {}, entry || {}, { musclesOf: recoveryMusclesOfLocal, muscle: recoveryMuscleKey });
        if (m && Array.isArray(m.primary)) return m;
      } catch { /* fall through to local resolution */ }
    }
    const m = recoveryMusclesOfLocal(ex || {});
    if (!m.primary.length && entry && entry.muscleSnapshot) {
      const snap = entry.muscleSnapshot;
      const raw = Array.isArray(snap.muscleGroups) ? snap.muscleGroups : snap.tg ? [snap.tg] : [];
      m.primary = [...new Set(raw.map(recoveryMuscleKey).filter(Boolean))];
    }
    return m;
  }

  const RECOVERY_GROUPS = [
    { id: 'chest', name: 'Hrudník', muscles: ['chest'], size: 'large', baseHours: 72 },
    { id: 'back', name: 'Záda', muscles: ['back'], size: 'large', baseHours: 72 },
    { id: 'thighs', name: 'Stehna', muscles: ['quads', 'adductors'], size: 'large', baseHours: 72 },
    { id: 'shoulders', name: 'Ramena', muscles: ['shoulders'], size: 'small', baseHours: 48 },
    { id: 'triceps', name: 'Triceps', muscles: ['triceps'], size: 'small', baseHours: 48 },
    { id: 'biceps', name: 'Biceps', muscles: ['biceps'], size: 'small', baseHours: 48 },
    { id: 'calves', name: 'Lýtka', muscles: ['calves'], size: 'small', baseHours: 48 },
    { id: 'posterior', name: 'Zadní řetězec', muscles: ['hamstrings', 'glutes'], size: 'large', baseHours: 72 },
    { id: 'forearms', name: 'Předloktí', muscles: ['forearms'], size: 'small', baseHours: 48 },
    { id: 'abs', name: 'Břicho', muscles: ['abs'], size: 'small', baseHours: 48 },
  ];
  const recoveryGroupOfMuscle = (key) => {
    const g = RECOVERY_GROUPS.find((x) => x.muscles.includes(key));
    return g ? g.id : null;
  };
  /* Per-entry group weights: primary hit = 1, secondary hit = 0.5. */
  function recoveryGroupWeights(resolved) {
    const weights = {};
    for (const key of (resolved && resolved.primary) || []) {
      const gid = recoveryGroupOfMuscle(key);
      if (gid) weights[gid] = 1;
    }
    for (const key of (resolved && resolved.secondary) || []) {
      const gid = recoveryGroupOfMuscle(key);
      if (gid && weights[gid] === undefined) weights[gid] = 0.5;
    }
    return weights;
  }

  /* Working sets of an entry with RP mini-sets folded into the parent
   * set (performedGroups) — an RP exercise with one working set counts
   * as 1 set, exactly like the plan statistics. */
  const recoveryWorkingSets = (entry, unit) => performedGroups(entry, unit).length;

  /* All muscle loads: groupId -> [{ts, date, sets, directSets,
   * indirectSets}] oldest first. sets = direct + 0.5 * indirect. */
  function recoveryCollectLoads(S, opts) {
    const unit = S && S.unit;
    const libById = new Map(libraryOf(S, opts).filter((x) => x && x.id).map((x) => [String(x.id), x]));
    const loads = {};
    for (const g of RECOVERY_GROUPS) loads[g.id] = [];
    for (const w of (S && S.workouts) || []) {
      if (!w || !Array.isArray(w.entries)) continue;
      if (S.active && w.id === S.active.id) continue;
      const ts = workoutTs(w);
      if (ts === null) continue;
      const perGroup = {};
      for (const e of w.entries) {
        if (!e || !e.id) continue;
        const sets = opts && typeof opts._countSets === 'function'
          ? opts._countSets(e, unit) : recoveryWorkingSets(e, unit);
        if (!sets) continue;
        const weights = recoveryGroupWeights(recoveryResolveMuscles(libById.get(String(e.id)) || {}, e));
        for (const [gid, weight] of Object.entries(weights)) {
          perGroup[gid] = perGroup[gid] || { directSets: 0, indirectSets: 0 };
          if (weight >= 1) perGroup[gid].directSets += sets;
          else perGroup[gid].indirectSets += sets;
        }
      }
      for (const [gid, v] of Object.entries(perGroup)) {
        loads[gid].push({
          ts, date: w.d || new Date(ts).toISOString().slice(0, 10),
          directSets: v.directSets, indirectSets: v.indirectSets,
          sets: round1(v.directSets + 0.5 * v.indirectSets),
        });
      }
    }
    for (const gid of Object.keys(loads)) loads[gid].sort((a, b) => a.ts - b.ts);
    return loads;
  }

  /* Hours a muscle needs after its last session: base (large 72 h,
   * small 48 h) prolonged by the last session's volume and the 7-day
   * volume, capped at 1.6x base. */
  function recoveryNeededHours(group, lastSessionSets, sets7d) {
    const base = group && Number.isFinite(group.baseHours) ? group.baseHours : 48;
    const mult = Math.min(1.6,
      1 + 0.08 * Math.max(0, (lastSessionSets || 0) - 2) + 0.01 * Math.max(0, (sets7d || 0) - 8));
    return Math.round(base * mult);
  }

  /* Recovery clock: only a DIRECT load resets the hours. An indirect
   * hit (bench press -> triceps) is a partial influence: it can pull
   * the estimate down by at most INDIRECT_MAX_DROP points right after
   * the session and the pull fades linearly over the needed hours.
   * Bench yesterday therefore does not make triceps look freshly
   * trained, and a direct triceps session 48 h ago stays ~ready. */
  const INDIRECT_MAX_DROP = 30;
  function recoveryForGroup(group, loads, now) {
    const list = (loads || []).filter((l) => l.ts <= now);
    const sets7d = round1(list.filter((l) => l.ts > now - 7 * DAY).reduce((x, l) => x + l.sets, 0));
    if (!list.length) {
      return {
        groupId: group.id, name: group.name, size: group.size, baseHours: group.baseHours,
        neededHours: group.baseHours, pct: 100, status: 'ready', statusLabel: 'Připravený',
        low: false, lastLoadTs: null, lastLoadDate: null, hoursSince: null,
        lastDirectTs: null, lastIndirectTs: null, indirectOnly: false,
        lastSessionSets: 0, sets7d: 0, readyInHours: 0, readyAt: null,
      };
    }
    const last = list[list.length - 1];
    const lastDirect = [...list].reverse().find((l) => l.directSets > 0) || null;
    const lastIndirect = [...list].reverse().find((l) => l.indirectSets > 0) || null;
    /* Needed hours follow the last direct session (its volume); with
     * no direct session the group base applies. */
    const neededHours = recoveryNeededHours(group, lastDirect ? lastDirect.directSets : 0, sets7d);
    let pct = 100, readyInHours = 0;
    for (const load of list) {
      const hours = Math.max(0, (now - load.ts) / 3600000);
      if (load.directSets > 0) {
        const need = recoveryNeededHours(group, load.directSets, sets7d);
        const p = Math.min(100, (100 * hours) / need);
        if (p < pct) { pct = p; readyInHours = Math.max(0, need - hours); }
      }
      if (load.indirectSets > 0) {
        const fade = Math.max(0, 1 - hours / neededHours);
        const drop = Math.min(INDIRECT_MAX_DROP, INDIRECT_MAX_DROP * fade * Math.min(1, load.indirectSets / 2));
        const p = 100 - drop;
        if (p < pct) {
          pct = p;
          /* Hours until the indirect pull fades below 10 points. */
          readyInHours = Math.max(0, neededHours * (1 - 10 / INDIRECT_MAX_DROP) - hours);
        }
      }
    }
    pct = Math.round(pct);
    const status = pct >= 90 ? 'ready' : pct >= 60 ? 'recovering' : 'fatigued';
    const clockTs = lastDirect ? lastDirect.ts : last.ts;
    const hoursSince = Math.max(0, (now - clockTs) / 3600000);
    return {
      groupId: group.id, name: group.name, size: group.size, baseHours: group.baseHours,
      neededHours, pct, status,
      statusLabel: status === 'ready' ? 'Připravený' : status === 'recovering' ? 'Regeneruje' : 'Unavený',
      low: pct < 60,
      lastLoadTs: last.ts, lastLoadDate: last.date, hoursSince: round1(hoursSince),
      lastDirectTs: lastDirect ? lastDirect.ts : null,
      lastIndirectTs: lastIndirect ? lastIndirect.ts : null,
      indirectOnly: !lastDirect,
      lastSessionSets: last.sets, sets7d,
      readyInHours: round1(pct >= 100 ? 0 : readyInHours),
      readyAt: new Date(now + (pct >= 100 ? 0 : readyInHours) * 3600000).toISOString(),
    };
  }

  function recoveryByMuscle(S, opts) {
    opts = opts || {};
    const now = opts.now ?? Date.now();
    const loads = opts._loads || recoveryCollectLoads(S, opts);
    const groups = RECOVERY_GROUPS.map((g) => recoveryForGroup(g, loads[g.id], now));
    const byGroup = {};
    for (const g of groups) byGroup[g.groupId] = g;
    return { generatedAt: new Date(now).toISOString(), groups, byGroup };
  }

  /* Gentle in-workout hint for one exercise: its least-recovered primary
   * muscle group, only when below 60 %. Never blocks anything. */
  function recoveryExerciseHint(S, exerciseId, opts) {
    opts = opts || {};
    const now = opts.now ?? Date.now();
    const recovery = opts._recovery || recoveryByMuscle(S, opts);
    const libById = new Map(libraryOf(S, opts).filter((x) => x && x.id).map((x) => [String(x.id), x]));
    const resolved = recoveryResolveMuscles(libById.get(String(exerciseId)) || {}, { id: exerciseId });
    const weights = recoveryGroupWeights(resolved);
    const primaryGroups = Object.entries(weights).filter(([, w]) => w >= 1).map(([gid]) => gid);
    const candidates = (primaryGroups.length ? primaryGroups : Object.keys(weights))
      .map((gid) => recovery.byGroup[gid]).filter(Boolean);
    if (!candidates.length) return null;
    const worst = candidates.reduce((a, b) => (b.pct < a.pct ? b : a));
    /* RepApex 3.4: klidný kouč napovídá až pod 35 % (dřív pod 60 %). */
    const low = opts.calmCoach ? worst.pct < 35 : worst.low;
    return {
      exerciseId, groupId: worst.groupId, groupName: worst.name, pct: worst.pct,
      low, readyInHours: worst.readyInHours,
      text: low ? worst.name + ' regenerace ' + worst.pct + ' % — zvaž lehčí trénink' : null,
    };
  }

  const LANDMARK_BANDS = {
    chest: { min: 10, opt: 16, max: 22 },
    back: { min: 10, opt: 18, max: 25 },
    thighs: { min: 8, opt: 14, max: 20 },
    shoulders: { min: 8, opt: 16, max: 22 },
    triceps: { min: 6, opt: 12, max: 18 },
    biceps: { min: 6, opt: 12, max: 18 },
    calves: { min: 6, opt: 12, max: 18 },
    posterior: { min: 6, opt: 10, max: 16 },
  };

  function landmarkStatus(sets, band) {
    const s = round1(sets || 0);
    if (s < band.min) {
      return { status: 'below-min', label: 'Pod minimem', detail: 'chybí ' + round1(band.min - s) + ' do minima' };
    }
    if (s > band.max) {
      return { status: 'above-max', label: 'Nad maximem', detail: round1(s - band.max) + ' nad maximum' };
    }
    const detail = s < band.opt ? 'chybí ' + round1(band.opt - s) + ' do optima'
      : s > band.opt ? round1(s - band.opt) + ' nad optimum, do maxima zbývá ' + round1(band.max - s)
      : 'přesně na optimu';
    return { status: 'optimal', label: 'V optimu', detail };
  }

  /* ---- Plánovaný týdenní objem z aktivního plánu (balíček B) ----
   * Landmarky se vztahují k plánu, ne k obecným tabulkám: optimum =
   * plánovaný objem skupiny, minimum = 60 % plánu (deload týden),
   * maximum = 135 % plánu. Nízkoobjemový Heavy Duty plán tak při
   * přesném plnění nikdy nehlásí „pod minimem“. Bez známého plánu
   * zůstávají obecné pásma LANDMARK_BANDS. */
  const medianOf = (values) => {
    const v = [...values].filter(Number.isFinite).sort((a, b) => a - b);
    if (!v.length) return null;
    const mid = Math.floor(v.length / 2);
    return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
  };

  function plannedGroupSets(exerciseLike, workingSets, opts) {
    /* Plan exercises carry a name, not library tg/bp: pass a minimal
     * object so the muscle map resolves by name pattern instead of
     * treating it as a stock library entry without a target. */
    const src = exerciseLike || {};
    const like = (src.tg || src.bp || src.primaries) ? src
      : { name: src.originalName || src.name || src.n };
    const weights = recoveryGroupWeights(recoveryResolveMuscles(like, like));
    const out = {};
    for (const [gid, w] of Object.entries(weights)) out[gid] = workingSets * w;
    return out;
  }

  /* Median weekly planned sets per group from a plan object
   * ({id,title,weeks:[{sessions:[{exercises:[{name,sets}]}]}]}).
   * Median, not mean: a deload week does not drag the target down
   * and a peak week does not inflate it. */
  function plannedWeeklyFromPlan(plan, opts) {
    if (!plan || !Array.isArray(plan.weeks)) return null;
    const base = new Map();
    for (const w of plan.weeks) for (const sess of w.sessions || []) {
      if (sess && sess.id && !base.has(sess.id)) base.set(sess.id, sess);
    }
    const weekly = [], sessionCounts = [];
    for (const w of plan.weeks) {
      const sessions = (w.sessions && w.sessions.length)
        ? w.sessions
        : (w.sessionTemplateIds || []).map((id) => base.get(id)).filter(Boolean);
      if (!sessions.length) continue;
      sessionCounts.push(sessions.length);
      const totals = {};
      for (const sess of sessions) {
        for (const ex of sess.exercises || []) {
          const rows = Array.isArray(ex.sets) ? ex.sets : [];
          const working = rows.length
            ? rows.filter((r) => r && r.kind !== 'warmup').length
            : 1;
          if (!working) continue;
          const like = {
            id: ex.libraryId || ex.id || null, name: ex.name, n: ex.name,
            originalName: ex.originalName, tg: ex.tg, bp: ex.bp,
            primaries: ex.primaries, secondaries: ex.secondaries, sm: ex.sm,
          };
          for (const [gid, v] of Object.entries(plannedGroupSets(like, working, opts))) {
            totals[gid] = (totals[gid] || 0) + v;
          }
        }
      }
      weekly.push(totals);
    }
    if (!weekly.length) return null;
    const weeklySets = {};
    for (const g of RECOVERY_GROUPS) {
      weeklySets[g.id] = round1(medianOf(weekly.map((t) => t[g.id] || 0)) || 0);
    }
    return {
      source: 'plan', planId: plan.id || null, title: plan.title || null,
      sessionsPerWeek: medianOf(sessionCounts), weeklySets, weeks: weekly.length,
    };
  }

  /* Fallback when the plan object itself is not at hand (built-in
   * plan not fetched yet): prepared routines of the selected plan,
   * grouped by plan week; the week with most sessions wins. One
   * lone routine is not a week, so it never defines landmarks. */
  function plannedWeeklyFromRoutines(S, opts) {
    const routines = (S && S.routines) || [];
    const selectedId = S && S.pdfPrograms && S.pdfPrograms.selectedId;
    const withPlan = routines.filter((r) => r && r.pdf && r.pdf.planId);
    if (!withPlan.length) return null;
    let planId = selectedId && withPlan.some((r) => r.pdf.planId === selectedId) ? selectedId : null;
    if (!planId) {
      const counts = {};
      for (const r of withPlan) counts[r.pdf.planId] = (counts[r.pdf.planId] || 0) + 1;
      planId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }
    const mine = withPlan.filter((r) => r.pdf.planId === planId);
    const byWeek = new Map();
    for (const r of mine) {
      const week = Number.isFinite(r.pdf.week) ? r.pdf.week : 0;
      if (!byWeek.has(week)) byWeek.set(week, new Map());
      byWeek.get(week).set(r.pdf.sessionId || r.id, r);
    }
    const weeks = [...byWeek.entries()]
      .map(([week, sessions]) => ({ week, routines: [...sessions.values()] }))
      .sort((a, b) => b.routines.length - a.routines.length || b.week - a.week);
    const best = weeks[0];
    if (!best || best.routines.length < 2) return null;
    const libById = new Map(libraryOf(S, opts).filter((x) => x && x.id).map((x) => [String(x.id), x]));
    const weeklySets = {};
    for (const r of best.routines) {
      for (const cfg of r.ex || []) {
        if (!cfg || !cfg.id) continue;
        const pres = r.pdf.prescriptions && r.pdf.prescriptions[cfg.id];
        const meta = r.hybridExercise && r.hybridExercise[cfg.id];
        let working = null;
        if (pres && Array.isArray(pres.rows)) {
          working = pres.rows.filter((x) => x && x.kind !== 'warmup').length;
        } else if (meta && meta.mode === 'DOUBLE' && Array.isArray(meta.sets)) working = meta.sets.length;
        else if (meta && String(meta.mode).toUpperCase() === 'LVHI') working = 2;
        else if (Number.isFinite(cfg.sets)) working = cfg.sets;
        if (!working) continue;
        const libEx = libById.get(String(cfg.id)) || {};
        const like = { ...libEx, id: cfg.id, name: (pres && pres.name) || libEx.n || libEx.name };
        for (const [gid, v] of Object.entries(plannedGroupSets(like, working, opts))) {
          weeklySets[gid] = round1((weeklySets[gid] || 0) + v);
        }
      }
    }
    if (!Object.keys(weeklySets).length) return null;
    for (const g of RECOVERY_GROUPS) if (weeklySets[g.id] === undefined) weeklySets[g.id] = 0;
    const installed = S.pdfPrograms && S.pdfPrograms.installed && S.pdfPrograms.installed[planId];
    return {
      source: 'routines', planId, title: (installed && installed.title) || null,
      sessionsPerWeek: best.routines.length, weeklySets, weeks: weeks.length, week: best.week,
    };
  }

  function plannedVolume(S, opts) {
    opts = opts || {};
    if (opts.plannedWeeklySets && typeof opts.plannedWeeklySets === 'object') {
      return {
        source: 'explicit', planId: opts.planId || null, title: opts.planTitle || null,
        sessionsPerWeek: opts.planSessionsPerWeek ?? null,
        weeklySets: { ...opts.plannedWeeklySets }, weeks: null,
      };
    }
    const usable = (planned) => planned
      && Object.values(planned.weeklySets).some((v) => v > 0) ? planned : null;
    if (opts.plan) {
      const fromPlan = usable(plannedWeeklyFromPlan(opts.plan, opts));
      if (fromPlan) return fromPlan;
    }
    const selectedId = S && S.pdfPrograms && S.pdfPrograms.selectedId;
    const custom = selectedId && S.pdfPrograms.customPlans && S.pdfPrograms.customPlans[selectedId];
    if (custom) {
      const fromCustom = usable(plannedWeeklyFromPlan(custom, opts));
      if (fromCustom) return fromCustom;
    }
    return usable(plannedWeeklyFromRoutines(S, opts));
  }

  /* Weekly working sets per muscle group over the rolling last 7 days
   * (direct + 0.5 * indirect, RP folded) vs. min/opt/max bands. With
   * an active plan the bands derive from the planned volume. */
  function landmarkWeekly(S, opts) {
    opts = opts || {};
    const now = opts.now ?? Date.now();
    const loads = opts._loads || recoveryCollectLoads(S, opts);
    const generic = { ...LANDMARK_BANDS, ...(opts.landmarks || {}) };
    const planned = opts._planned !== undefined ? opts._planned : plannedVolume(S, opts);
    const groups = RECOVERY_GROUPS.filter((g) => generic[g.id]).map((g) => {
      const inWeek = (loads[g.id] || []).filter((l) => l.ts > now - 7 * DAY && l.ts <= now);
      const directSets = inWeek.reduce((x, l) => x + l.directSets, 0);
      const indirectSets = inWeek.reduce((x, l) => x + l.indirectSets, 0);
      const sets = round1(directSets + 0.5 * indirectSets);
      const plannedSets = planned && Number.isFinite(planned.weeklySets[g.id])
        ? round1(planned.weeklySets[g.id]) : null;
      let band = generic[g.id], basis = 'generic';
      if (plannedSets !== null) {
        basis = 'plan';
        band = plannedSets > 0
          ? {
            min: round1(plannedSets * 0.6), opt: plannedSets,
            max: round1(Math.max(plannedSets * 1.35, plannedSets + 2)),
          }
          : { min: 0, opt: 0, max: 0 };
      }
      if (basis === 'plan' && plannedSets <= 0) {
        return {
          groupId: g.id, name: g.name, sets, directSets, indirectSets,
          min: 0, opt: 0, max: 0, plannedSets: 0, basis,
          genericMin: generic[g.id].min, genericOpt: generic[g.id].opt, genericMax: generic[g.id].max,
          status: 'not-in-plan', statusLabel: 'Mimo plán',
          detail: 'aktivní plán tuhle partii přímo necvičí',
          pctOfOptimum: 0, barPct: 0,
        };
      }
      // Priority svalů (balíček I): zdůraznit/udržet posouvají pásmo
      // vždy s uvedeným důvodem.
      const priorities = opts.priorities
        || (S && S.repapexCoach && S.repapexCoach.musclePriorities) || {};
      const priority = priorities[g.id] || null;
      let priorityReason = null;
      if (priority === 'emphasize') {
        band = { min: band.min + 2, opt: band.opt + 3, max: band.max + 4 };
        priorityReason = 'Priorita „zdůraznit“: landmarky +2/+4 série týdně, sval má růst přednostně.';
      } else if (priority === 'maintain') {
        band = { min: Math.max(0, band.min - 2), opt: band.min, max: band.min + 2 };
        priorityReason = 'Priorita „udržet“: stačí dolní pásmo objemu, regenerace jde na zdůrazněné svaly.';
      }
      const st = landmarkStatus(sets, band);
      let detail = st.detail;
      if (priorityReason) detail += ' ' + priorityReason;
      if (basis === 'plan') {
        detail = st.status === 'below-min'
          ? 'chybí ' + round1(band.min - sets) + ' do minima (60 % plánu ' + plannedSets + ' sérií/týden)'
          : st.status === 'above-max'
            ? round1(sets - band.max) + ' nad maximum (135 % plánu ' + plannedSets + ' sérií/týden)'
            : sets >= plannedSets * 0.9
              ? 'plníš plán (' + plannedSets + ' sérií/týden)'
              : 'v pásmu plánu (' + plannedSets + ' sérií/týden), do optima chybí ' + round1(band.opt - sets);
      }
      return {
        groupId: g.id, name: g.name, sets, directSets, indirectSets,
        min: band.min, opt: band.opt, max: band.max, plannedSets, basis,
        genericMin: generic[g.id].min, genericOpt: generic[g.id].opt, genericMax: generic[g.id].max,
        status: st.status, statusLabel: st.label, detail,
        priority, priorityReason,
        pctOfOptimum: band.opt > 0 ? Math.round((100 * sets) / band.opt) : 0,
        barPct: band.max > 0 ? Math.min(100, Math.round((100 * sets) / band.max)) : 0,
      };
    });
    const byGroup = {};
    for (const g of groups) byGroup[g.groupId] = g;
    return {
      generatedAt: new Date(now).toISOString(),
      windowDays: 7, groups, byGroup,
      basis: planned ? 'plan' : 'generic',
      plan: planned ? {
        planId: planned.planId, title: planned.title, source: planned.source,
        sessionsPerWeek: planned.sessionsPerWeek,
      } : null,
    };
  }

  /* Ordinary least squares over [{ts, e1rm}]: x in weeks since the first
   * point. Returns slope in kg/week and the fitted value at the last x. */
  function predictLinearFit(points) {
    const pts = (points || []).filter((p) => p && Number.isFinite(p.ts) && Number.isFinite(p.e1rm));
    if (pts.length < 2) return null;
    const t0 = pts[0].ts;
    const xs = pts.map((p) => (p.ts - t0) / (7 * DAY));
    const ys = pts.map((p) => p.e1rm);
    const n = pts.length;
    const mx = xs.reduce((s, x) => s + x, 0) / n;
    const my = ys.reduce((s, y) => s + y, 0) / n;
    let sxy = 0, sxx = 0;
    xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) * (x - mx); });
    if (sxx <= 0) return null;
    const slope = sxy / sxx;
    const intercept = my - slope * mx;
    return {
      points: n, spanWeeks: round1(xs[n - 1]),
      slopePerWeek: slope, intercept,
      fittedLast: intercept + slope * xs[n - 1],
    };
  }

  /* Milestone step scaled to the exercise: ~5 % of the top weight,
   * rounded to a loadable increment (upažování 10 kg -> +0,5 kg,
   * bench 87,5 kg -> +5 kg, leg press 200 kg -> +10 kg). */
  function milestoneDeltaKg(weightKg) {
    const w = num(weightKg);
    if (w === null || w <= 0) return null;
    const increment = w < 20 ? 0.5 : w < 50 ? 1 : 2.5;
    return Math.max(increment, Math.round((w * 0.05) / increment) * increment);
  }

  const PREDICTION_MAX_WEEKS = 26;

  /* Trend prediction for one exercise from its last 6–8 e1RM points
   * (canonical top sets, current baseline segment only): weeks to a
   * scaled milestone and an early stagnation warning (slope
   * <= 0,5 %/week with at least 4 points). Horizons beyond
   * PREDICTION_MAX_WEEKS are reported as "too far to estimate",
   * never as a precise absurd number of weeks. */
  function predictExercise(S, exerciseId, opts) {
    opts = opts || {};
    const unit = (S && S.unit) === 'lb' ? 'lb' : 'kg';
    const fmtW = (kg) => fmtCs(unit === 'lb' ? round1(kg / LB) : round1(kg)) + ' ' + unit;
    let series = (opts.series || e1rmSeries(S, exerciseId, 8)).slice(-8);
    /* Baseline reset: points before a long break do not bend the slope. */
    const gapDays = opts.baselineResetDays ?? 28;
    let segStart = 0;
    for (let i = 1; i < series.length; i++) {
      if (series[i].ts - series[i - 1].ts >= gapDays * DAY) segStart = i;
    }
    series = series.slice(segStart);
    const base = { exerciseId, points: series.length, available: false, stagnationRisk: false };
    if (series.length < 3) {
      return { ...base, reason: 'málo dat — predikce potřebuje aspoň 3 tréninky cviku' };
    }
    const fit = predictLinearFit(series);
    if (!fit) return { ...base, reason: 'tréninky jsou příliš blízko u sebe na odhad trendu' };
    const last = series[series.length - 1];
    const currentE1rm = round1(fit.fittedLast);
    const slopePctPerWeek = fit.fittedLast > 0 ? round1((100 * fit.slopePerWeek) / fit.fittedLast) : 0;
    const deltaKg = milestoneDeltaKg(last.weightKg);
    const targetWeightKg = deltaKg !== null ? round1(last.weightKg + deltaKg) : null;
    const targetE1rm = deltaKg !== null
      ? round1(epley(last.weightKg + deltaKg, last.reps))
      : round1(fit.fittedLast + 2);
    const delta = targetE1rm - fit.fittedLast;
    const rawWeeks = fit.slopePerWeek > 0.01 ? Math.max(0, delta / fit.slopePerWeek) : null;
    const tooFar = rawWeeks !== null && rawWeeks > PREDICTION_MAX_WEEKS;
    const weeksToMilestone = rawWeeks === null || tooFar ? null : round1(rawWeeks);
    /* Klidný režim časné varování z trendu nehlásí — ozve se až
     * skutečná stagnace podle prahů výše. */
    const stagnationRisk = !opts.calmCoach && series.length >= 4 && slopePctPerWeek <= 0.5;
    const confidence = series.length >= 6 && fit.spanWeeks >= 4 ? 'high'
      : series.length >= 4 && fit.spanWeeks >= 2 ? 'medium' : 'low';
    const milestoneLabel = deltaKg !== null
      ? 'milník +' + fmtW(deltaKg) + ' (→ ' + fmtW(targetWeightKg) + ')'
      : 'milník +2 opakování';
    const confidenceText = confidence === 'low' ? ' · nízká jistota (málo tréninků)' : '';
    return {
      exerciseId, points: series.length, available: true,
      slopeKgPerWeek: round1(fit.slopePerWeek * 10) / 10, slopePctPerWeek,
      currentE1rm, lastE1rm: last.e1rm, spanWeeks: fit.spanWeeks,
      milestoneDeltaKg: deltaKg, targetWeightKg, targetE1rm,
      weeksToMilestone, weeksCapped: tooFar, stagnationRisk,
      confidence, confidenceLabel: confidence === 'high' ? 'vysoká jistota'
        : confidence === 'medium' ? 'střední jistota' : 'nízká jistota',
      milestoneText: rawWeeks === null
        ? 'při současném trendu (' + fmtCs(slopePctPerWeek) + ' %/týden) je ' + milestoneLabel + ' nedosažitelný' + confidenceText
        : tooFar
          ? milestoneLabel + ' je při současném trendu (' + fmtCs(slopePctPerWeek)
            + ' %/týden) dál než ~' + PREDICTION_MAX_WEEKS + ' týdnů — tak daleko predikce spolehlivě nedosáhne' + confidenceText
          : milestoneLabel + ' za ~' + fmtCs(weeksToMilestone) + ' týdnů při současném trendu ('
            + fmtCs(slopePctPerWeek) + ' %/týden)' + confidenceText,
      riskText: stagnationRisk ? 'stagnace pravděpodobná do ~2 týdnů' : null,
    };
  }

  const fmtTop = (s, unit) => (s.top.weightKg > 0
    ? fmtCs(unit === 'lb' ? round1(s.top.weightKg / LB) : s.top.weightKg) + ' ' + (unit || 'kg') + ' × ' + s.top.reps
    : s.top.reps + ' opakování');
  const recentText = (sessions, unit) => sessions.slice(-3).map((x) => fmtTop(x, unit)).join(', ');


  /* ===== Styly + balíček I (v1.4.68) =====
   * Kouč respektuje styl aktivního plánu: objemové styly (Nubret/FST-7/
   * GVT/kruhový) nedostávají Heavy Duty deload jen za vysoký objem,
   * Korte nedostává návrh výměny soutěžních cviků. Čisté funkce stylu
   * žijí v repapex-styles.js; tady jsou fallbacky pro Node testy. */
  const STYLE_VOLUME = {
    'heavy-duty': 'low', doggcrapp: 'low', 'top-backoff': 'low',
    fst7: 'high', nubret: 'high', gvt: 'high', circuit: 'high',
    korte: 'medium', 'five-by-five': 'medium', pyramid: 'medium',
    'double-progression': 'medium', generic: 'medium',
  };
  const stylesApi = () => (typeof globalThis !== 'undefined' && globalThis.RepApexStyles) || null;

  function styleContextOf(S, opts) {
    opts = opts || {};
    let style = opts.style || (opts.plan && opts.plan.style) || null;
    let confidence = (opts.plan && opts.plan.styleConfidence) || null;
    let reasons = (opts.plan && opts.plan.styleReasons) || [];
    const selectedId = S && S.pdfPrograms && S.pdfPrograms.selectedId;
    const custom = selectedId && S.pdfPrograms.customPlans && S.pdfPrograms.customPlans[selectedId];
    if (!style && custom && custom.style) {
      style = custom.style; confidence = custom.styleConfidence || null; reasons = custom.styleReasons || [];
    }
    if (!style) {
      const routine = ((S && S.routines) || []).find((r) => r && ((r.pdf && r.pdf.style) || (r.hybrid && r.hybrid.style)));
      if (routine) style = (routine.pdf && routine.pdf.style) || routine.hybrid.style;
    }
    if (!style && (opts.plan || custom)) {
      const api = stylesApi();
      if (api && api.detectStyle) {
        const detected = api.detectStyle(opts.plan || custom);
        style = detected.style; confidence = detected.confidence; reasons = detected.reasons;
      }
    }
    style = style || 'generic';
    const api = stylesApi();
    const profile = api && api.profileOf ? api.profileOf(style) : null;
    return {
      style, confidence, reasons,
      name: profile ? profile.name : style,
      volume: profile ? profile.volume : (STYLE_VOLUME[style] || 'medium'),
      failureBudget: profile ? profile.failureBudget : 4,
      progressionRule: profile ? profile.progression.rule : null,
      profile,
    };
  }

  function collectSetsByExercise(S) {
    const unit = S && S.unit;
    const byId = new Map();
    for (const w of (S && S.workouts) || []) {
      if (!w || !Array.isArray(w.entries)) continue;
      if (S.active && w.id === S.active.id) continue;
      for (const e of w.entries) {
        if (!e || !e.id) continue;
        const groups = performedGroups(e, unit);
        if (!groups.length) continue;
        if (!byId.has(e.id)) byId.set(e.id, []);
        byId.get(e.id).push(...groups.map((g) => ({ weightKg: g.weightKg, reps: g.reps })));
      }
    }
    return byId;
  }

  function beatTheLogbook(sets) {
    const api = stylesApi();
    if (api && api.beatTheLogbook) return api.beatTheLogbook(sets);
    let best = null;
    for (const s of sets || []) {
      const w = num(s && s.weightKg); const r = num(s && s.reps);
      if (w == null || r == null || w <= 0 || r <= 0) continue;
      const e = epley(w, r);
      if (!best || e > best.e1rm) best = { weightKg: w, reps: r, e1rm: round1(e) };
    }
    if (!best) return null;
    const options = [
      { weightKg: best.weightKg, reps: best.reps + 1 },
      { weightKg: best.weightKg + 2.5, reps: Math.max(1, best.reps - 1) },
    ];
    return {
      best, options,
      label: 'Překonej ' + fmtCs(best.weightKg) + '×' + best.reps + ' → '
        + fmtCs(options[0].weightKg) + '×' + options[0].reps + ' nebo '
        + fmtCs(options[1].weightKg) + '×' + options[1].reps,
    };
  }

  function repRangePRs(sets) {
    const api = stylesApi();
    if (api && api.repRangePRs) return api.repRangePRs(sets);
    return [];
  }

  /* Snapshoty před importem/obnovou/doporučením: aditivně
   * S.repapexCoach.snapshots, max 5, obnova vrací sestavy/plány/nastavení. */
  const SNAPSHOT_MAX = 5;
  // Stejný ořez jako v repapex-styles.js (primární cesta): snapshot
  // nenese fotky nastavení, undo ani historii verzí plánů — jinak
  // nafukuje stav, který se při každém zápisu celý serializuje.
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
  function pushSnapshot(S, label, now) {
    const api = stylesApi();
    if (api && api.pushSnapshot) return api.pushSnapshot(S, label, now);
    if (!S || typeof S !== 'object') return null;
    S.repapexCoach = S.repapexCoach || {};
    const coach = { ...S.repapexCoach };
    delete coach.snapshots;
    const list = Array.isArray(S.repapexCoach.snapshots) ? S.repapexCoach.snapshots : [];
    for (const oldSnap of list) if (oldSnap && oldSnap.data) stripSnapshotBloat(oldSnap.data);
    const snap = {
      id: 'snap-' + (now || Date.now()).toString(36) + '-' + (list.length + 1)
        + '-' + Math.random().toString(36).slice(2, 8),
      at: now || Date.now(), label: label || 'Automatický snapshot',
      data: stripSnapshotBloat(JSON.parse(JSON.stringify({
        routines: S.routines || [], pdfPrograms: S.pdfPrograms || {},
        customEx: S.customEx || [], repapexCoach: coach,
      }))),
    };
    S.repapexCoach.snapshots = [...list, snap].slice(-SNAPSHOT_MAX);
    return snap;
  }
  function restoreSnapshot(S, id) {
    const api = stylesApi();
    if (api && api.restoreSnapshot) return api.restoreSnapshot(S, id);
    const list = (S && S.repapexCoach && S.repapexCoach.snapshots) || [];
    const snap = list.find((x) => x.id === id) || list[list.length - 1];
    if (!snap || !snap.data) return { ok: false, error: 'Snapshot není k dispozici.' };
    const data = JSON.parse(JSON.stringify(snap.data));
    const curCoach = (S && S.repapexCoach) || {};
    const curPlans = (S && S.pdfPrograms && S.pdfPrograms.customPlans) || {};
    S.routines = Array.isArray(data.routines) ? data.routines : [];
    S.pdfPrograms = data.pdfPrograms && typeof data.pdfPrograms === 'object' ? data.pdfPrograms : {};
    S.customEx = Array.isArray(data.customEx) ? data.customEx : [];
    S.repapexCoach = { ...(data.repapexCoach || {}), snapshots: list };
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

  function failureBudgetOf(S, styleCtx) {
    const api = stylesApi();
    const activeSets = ((S && S.active && S.active.entries) || [])
      .flatMap((e) => (e.sets || []).filter((x) => x && !isWarmup(x) && !x.rpMini));
    if (api && api.failureBudget) return api.failureBudget(styleCtx.style, activeSets);
    return { style: styleCtx.style, budget: styleCtx.failureBudget, used: 0, over: false, label: '', warning: null };
  }

  function analyzeCoach(S, opts) {
    opts = opts || {};
    /* Balíček 5: režim kouče z nastavení (výchozí = dosavadní prahy),
     * explicitní opts.calmCoach / prahy mají přednost. Prahy se
     * propíšou do opts, takže classify i predikce jedou konzistentně. */
    const calmCoach = opts.calmCoach != null ? !!opts.calmCoach : coachSettings(S).calmCoach;
    const thresholds = stagnationThresholds({ ...opts, calmCoach });
    opts = { ...opts, ...thresholds };
    const now = opts.now ?? Date.now();
    const trendSessions = opts.trendSessions ?? 4;
    const fatigue = fatigueSignals(S, now);
    const unit = (S && S.unit) === 'lb' ? 'lb' : 'kg';
    const fmtW = (kg) => fmtCs(unit === 'lb' ? round1(kg / LB) : round1(kg)) + ' ' + unit;
    /* Balíček B: one shared load collection feeds recovery + landmarks;
     * the active plan (opts.plan / custom plan / prepared routines)
     * defines landmark bands and the readiness frequency baseline. */
    const styleCtx = styleContextOf(S, opts);
    const setsByExercise = collectSetsByExercise(S);
    const planned = plannedVolume(S, opts);
    const packBLoads = recoveryCollectLoads(S, opts);
    const recovery = recoveryByMuscle(S, { ...opts, now, _loads: packBLoads });
    const landmarks = landmarkWeekly(S, { ...opts, now, _loads: packBLoads, _planned: planned });
    const perExercise = {};
    const alerts = [];
    const stagnant = [], regressing = [], progressing = [];

    // Balíček D: historie, knihovna i předpisy jedním průchodem.
    const collected = collectSessionsByExercise(S);
    const typeHistories = typeHistoryAll(S);
    const prescriptions = prescriptionsByExercise(S);
    const libById = new Map();
    for (const ex of libraryOf(S, opts)) {
      if (ex && ex.id && !libById.has(ex.id)) libById.set(ex.id, ex);
    }
    const infoOf = (id) => {
      const ex = libById.get(id) || null;
      return {
        id,
        name: titleCaseName((ex && (ex.n || ex.name)) || id),
        muscle: (ex && (ex.tg || ex.muscle)) || null,
        bodyPart: (ex && ex.bp) || null,
        equipment: (ex && ex.eq) || null,
      };
    };
    for (const id of collected.order) {
      const sessions = collected.byId.get(id) || [];
      if (!sessions.length) continue;
      const info = infoOf(id);
      /* Balíček E: změna nastavení stroje resetuje srovnávací řadu. */
      const setupTimes = setupChangeTimesOf(S, id);
      const clsOpts = { ...opts, setupChangeTimes: setupTimes };
      const cls = classify(sessions, clsOpts, now);
      const presBase = prescriptions.get(id) || { workingSets: null, hasRestPause: false };
      const pres = {
        workingSets: presBase.workingSets !== null
          ? presBase.workingSets
          : (sessions[sessions.length - 1].plannedSets || null),
        hasRestPause: presBase.hasRestPause,
      };
      const last = sessions[sessions.length - 1];
      const series12 = sessions.slice(-12).map((s) => ({
        date: s.date, ts: s.ts, e1rm: s.top.e1rm, weightKg: s.top.weightKg, reps: s.top.reps,
      }));
      perExercise[id] = {
        exerciseId: id, exerciseName: info.name, muscle: info.muscle,
        status: cls.status, sessions: sessions.length,
        daysSinceImprovement: cls.daysSinceImprovement,
        exposuresSinceImprovement: cls.exposuresSinceImprovement,
        dropPct: cls.dropPct ?? null, returning: !!cls.returning,
        baselineResetAt: cls.baselineResetAt ?? null,
        daysSinceLast: Math.floor((now - last.ts) / DAY),
        lastTop: last.top, bestE1rm: cls.bestScore ? round1(cls.bestScore) : null,
        trend: trendOf(sessions, trendSessions, clsOpts),
        e1rmSeries: series12,
        lastTs: last.ts,
        recent: sessions.slice(-trendSessions).map((s) => ({ date: s.date, top: s.top })),
        workingSets: pres.workingSets, hasRestPause: pres.hasRestPause,
        prediction: predictExercise(S, id, {
          ...opts, now,
          series: cls.setupResetAt ? series12.filter((x) => x.ts >= cls.setupResetAt) : series12,
        }),
        recovery: recoveryExerciseHint(S, id, { ...opts, now, _recovery: recovery, calmCoach }),
        /* Balíček E: historie/rekordy podle typu série a nastavení
         * stroje. setupChangedPending = nastavení se změnilo po
         * posledním tréninku, příští výkon zakládá novou řadu. */
        byType: typeHistories[id] || emptyTypeHistory(),
        beatLogbook: beatTheLogbook(setsByExercise.get(id) || []),
        repRangePRs: repRangePRs(setsByExercise.get(id) || []),
        machineSetup: machineSetupOf(S, id),
        setupResetAt: cls.setupResetAt ?? null,
        setupChangedPending: setupTimes.some((t) => t > last.ts),
        setupChangedAt: setupTimes.length ? setupTimes[setupTimes.length - 1] : null,
      };
      if (cls.status === 'progressing') progressing.push(id);
      if ((cls.status === 'stagnant' || cls.status === 'long-stagnant')
        && !perExercise[id].setupChangedPending) stagnant.push(id);
      if (cls.status === 'regressing') regressing.push(id);
    }

    /* Deload only on a real performance signal: several regressions,
     * broad stagnation, or regression plus fatigue. Fatigue signals
     * alone (missed sets, volume dip) earn monitoring, not a deload. */
    const deloadSignal = regressing.length >= 2 || stagnant.length >= 3
      || (regressing.length >= 1 && fatigue.present)
      || (fatigue.strong && (stagnant.length >= 1 || regressing.length >= 1));
    // Objemový styl (Nubret/FST-7/GVT/kruhový) nedostává Heavy Duty
    // deload jen za vysoký objem/stagnaci — deload až při reálném
    // poklesu výkonu aspoň 2 cviků.
    const highVolumeStyle = styleCtx.volume === 'high';
    const deloadGlobal = deloadSignal && !(highVolumeStyle && regressing.length < 2);

    for (const id of Object.keys(perExercise)) {
      const pe = perExercise[id];
      const sessions = collected.byId.get(id) || [];
      const info = infoOf(id);
      const base = { exerciseId: id, exerciseName: pe.exerciseName };
      /* RepApex 3.4: plnění předpisu za poslední (až) 3 tréninky cviku. */
      const recentSess = sessions.slice(-3);
      const plannedAvg = recentSess.length ? recentSess.reduce((a, x) => a + (x.plannedSets || 0), 0) / recentSess.length : 0;
      const doneAvg = recentSess.length ? recentSess.reduce((a, x) => a + Math.min(x.performedSets || 0, x.plannedSets || x.performedSets || 0), 0) / recentSess.length : 0;
      const missingSets = calmCoach && plannedAvg >= 2 && doneAvg / plannedAvg < 0.75;
      if (pe.status === 'regressing' && calmCoach) {
        /* 90 % z AKTUÁLNÍ top váhy (Spotter: 67,5 kg × 5 → deload ~60 kg),
         * ne z maxima — lehčí trénink musí být lehčí než poslední. */
        const curKg = (pe.lastTop && pe.lastTop.weightKg) || 0;
        const deloadKg = curKg > 0 ? roundStep(curKg * 0.9, curKg >= 20 ? 2.5 : 0.5) : null;
        alerts.push({
          ...base, type: 'deload', severity: deloadGlobal ? 'alert' : 'warn',
          title: pe.exerciseName + ': výkon klesá',
          detail: 'Poslední 2 tréninky cviku (' + recentText(sessions.slice(-2), unit) + ') jsou ' + fmtCs(pe.dropPct ?? 0)
            + ' % pod tvým maximem. Dej jeden lehčí trénink cviku'
            + (deloadKg ? ' na ~' + fmtW(deloadKg) + ' (90 % poslední váhy)' : ' na ~90 % poslední váhy')
            + ' a pak se vrať na poslední váhu, která šla čistě.'
            + (missingSets ? ''
              : ' Předepsané série plníš, takže pokles nemusí být o síle — jak spíš, jak jsi na tom se stresem a jídlem?'),
          action: { kind: 'deload', params: { scope: deloadGlobal ? 'global' : 'exercise', volumeFactor: 0.6, rir: '2-3', weightKg: deloadKg } },
        });
        continue;
      }
      if (pe.status === 'regressing') {
        alerts.push({
          ...base, type: 'deload', severity: deloadGlobal ? 'alert' : 'warn',
          title: pe.exerciseName + ': výkon klesá',
          detail: 'Poslední výkony (' + recentText(sessions, unit) + ') jsou '
            + fmtCs(pe.dropPct ?? 0) + ' % pod tvým nedávným maximem'
            + (pe.bestE1rm ? ' (e1RM ' + fmtW(pe.bestE1rm) + ')' : '')
            + '. Doporučuji odlehčovací týden: objem −40 %, série nechávej s rezervou RIR 2–3, '
            + 'a pak se vrať na poslední váhu, která šla čistě.',
          action: { kind: 'deload', params: { scope: deloadGlobal ? 'global' : 'exercise', volumeFactor: 0.6, rir: '2-3' } },
        });
        continue;
      }
      if (pe.setupChangedPending
        && (pe.status === 'stagnant' || pe.status === 'long-stagnant')) {
        const setup = pe.machineSetup || { note: '' };
        alerts.push({
          ...base, type: 'setup-changed', severity: 'info',
          title: pe.exerciseName + ': změněné nastavení stroje',
          detail: 'Nastavení stroje se změnilo'
            + (pe.setupChangedAt ? ' ' + new Date(pe.setupChangedAt).toLocaleDateString('cs-CZ') : '')
            + (setup.note ? ' (nyní: ' + setup.note + ')' : '')
            + '. Výkon na jiném nastavení není srovnatelný s předchozím, takže stagnaci '
            + 'zatím nehlásím — příští trénink cviku zakládá novou srovnávací řadu.',
          action: { kind: 'none', params: {} },
        });
        continue;
      }
      if (pe.status !== 'stagnant' && pe.status !== 'long-stagnant') continue;
      const days = pe.daysSinceImprovement;
      const facts = pe.exposuresSinceImprovement + (pe.exposuresSinceImprovement >= 5 ? ' tréninků' : ' tréninky') + ' cviku bez zlepšení za ' + days
        + ' dní. Poslední výkony: ' + recentText(sessions, unit) + '.';
      /* RepApex 3.4 (Spotter): stagnace bez splněného předpisu není
       * důvod nic přidávat — nejdřív dodělat předepsané série. */
      if (missingSets) {
        alerts.push({
          ...base, type: 'monitor', severity: 'info',
          title: pe.exerciseName + ': stagnace, ale chybí série',
          detail: facts + ' V posledních tréninkcích cviku odcvičíš v průměru ' + fmtCs(round1(doneAvg)) + ' z '
            + fmtCs(round1(plannedAvg)) + ' předepsaných pracovních sérií. Než cokoli měníme, dodělej předepsané série — '
            + 'teprve pak má smysl stagnaci řešit.',
          action: { kind: 'none', params: { doneSets: round1(doneAvg), plannedSets: round1(plannedAvg) } },
        });
        continue;
      }
      if (deloadGlobal) {
        alerts.push({
          ...base, type: 'deload', severity: 'warn',
          title: pe.exerciseName + ': stagnace v rámci celkové únavy',
          detail: facts + ' Stagnuje víc cviků najednou, takže místo přidávání objemu doporučuji '
            + 'odlehčovací týden (objem −40 %, RIR 2–3) a teprve potom znovu tlačit progres.',
          action: { kind: 'deload', params: { scope: 'global', volumeFactor: 0.6, rir: '2-3' } },
        });
        continue;
      }
      if (fatigue.present) {
        alerts.push({
          ...base, type: 'monitor', severity: 'info',
          title: pe.exerciseName + ': stagnace, ale jsou signály únavy',
          detail: facts + ' Zároveň vidím signály únavy (' + fatigue.signals.join(', ') + '), '
            + 'takže zatím nic nepřidávej. Sleduj spánek a jídlo a vyhodnoť to po dalším tréninku.',
          action: { kind: 'none', params: {} },
        });
        continue;
      }
      // Korte: stagnace se řeší fází/procenty, ne výměnou soutěžního cviku.
      const isCompetitionLift = /drep|squat|bench|mrtvy tah|deadlift/i.test(
        String(pe.exerciseName || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
      if (styleCtx.style === 'korte' && isCompetitionLift) {
        alerts.push({
          ...base, type: 'monitor', severity: 'info',
          title: pe.exerciseName + ': stagnace v Korte bloku',
          detail: facts + ' U soutěžního cviku cvik neměníme — zkontroluj fázi a procenta 1RM, '
            + 'případně sniž 1RM pro další cyklus o 2,5–5 kg a dotáhni techniku. Deload týden je součástí bloku.',
          action: { kind: 'none', params: { style: 'korte' } },
        });
        continue;
      }
      // Objemové styly: místo přidávání back-off/RP drž schéma stylu.
      if (highVolumeStyle) {
        alerts.push({
          ...base, type: 'monitor', severity: 'info',
          title: pe.exerciseName + ': stagnace ve stylu ' + styleCtx.name,
          detail: facts + ' Styl ' + styleCtx.name + ' už má vysoký objem, další série nepřidávej. '
            + (styleCtx.progressionRule || 'Drž schéma a přidávej opakování.')
            + ' Zkontroluj spánek, jídlo a pauzy podle předpisu.',
          action: { kind: 'none', params: { style: styleCtx.style } },
        });
        continue;
      }
      const alternatives = findAlternatives(S, opts, info, 3);
      const wantSwap = pe.status === 'long-stagnant' || pe.hasRestPause;
      if (wantSwap && alternatives.length) {
        alerts.push({
          ...base, type: 'swap-exercise', severity: pe.status === 'long-stagnant' ? 'alert' : 'warn',
          title: pe.exerciseName + ': čas na změnu cviku',
          detail: facts + (pe.hasRestPause
            ? ' Rest-pause už cvik má, další přidávání objemu pravděpodobně nepomůže.'
            : ' Takhle dlouhá stagnace obvykle znamená, že cvik vyčerpal svůj potenciál.')
            + ' Zkus na 4–6 týdnů jiný cvik na ' + muscleCz(info.muscle) + ': '
            + alternatives.map((a) => a.name).join(', ') + '.',
          action: { kind: 'swap', params: { alternatives } },
        });
        continue;
      }
      if ((pe.workingSets ?? 0) >= 3) {
        alerts.push({
          ...base, type: 'intensify-rp', severity: 'warn',
          title: pe.exerciseName + ': přidej rest-pause',
          detail: facts + ' Cvik už má ' + pe.workingSets + ' pracovní série, takže místo další série '
            + 'přidej u poslední série 1 rest-pause blok (pauza 15 s a pokračuj do technického selhání). '
            + 'Dostaneš se tak za hranici selhání bez dopomoci.',
          action: { kind: 'add-rp-block', params: { blocks: 1, microRestSec: 15 } },
        });
        continue;
      }
      const topKg = pe.lastTop.weightKg;
      const backoffKg = topKg > 0 ? roundStep(topKg * 0.8, 0.5) : null;
      alerts.push({
        ...base, type: 'add-volume', severity: 'warn',
        title: pe.exerciseName + ': přidej back-off sérii',
        detail: facts + ' Přidej 1 back-off sérii'
          + (backoffKg ? ' na ' + fmtW(backoffKg) + ' (−20 % z top série)' : ' s váhou −20 % z top série')
          + ' s cílem o 2–4 opakování víc než top série. Pokud ani po dalších 2 trénincích cviku nepřijde zlepšení, cvik vyměníme.',
        action: { kind: 'add-backoff', params: { sets: 1, factor: 0.8, weightKg: backoffKg } },
      });
    }

    /* Balíček B: early stagnation warning from the e1RM trend slope,
     * before the 14-day detection. Only for exercises that do not
     * already carry a stronger stagnant/regressing alert. */
    for (const id of Object.keys(perExercise)) {
      const pe = perExercise[id];
      const pred = pe.prediction;
      if (!pred || !pred.stagnationRisk) continue;
      if (pe.status !== 'progressing' && pe.status !== 'new') continue;
      if (alerts.some((a) => a.exerciseId === id)) continue;
      alerts.push({
        exerciseId: id, exerciseName: pe.exerciseName, type: 'stagnation-risk', severity: 'info',
        title: pe.exerciseName + ': riziko stagnace',
        detail: 'Trend e1RM roste jen ' + fmtCs(pred.slopePctPerWeek) + ' % týdně (' + pred.points
          + ' tréninků cviku, aktuálně ' + fmtW(pred.currentE1rm) + ') — při tomto tempu je stagnace pravděpodobná do ~2 týdnů, '
          + 'tedy dřív, než ji potvrdí detekce podle počtu tréninků cviku. Zatím nic neměň; pokud ani příští dva tréninky cviku nepřinesou zlepšení, '
          + 'připrav změnu: back-off sérii (−20 %), rest-pause blok, nebo výměnu cviku.',
        action: { kind: 'none', params: { slopePctPerWeek: pred.slopePctPerWeek, points: pred.points, weeksToMilestone: pred.weeksToMilestone } },
      });
    }

    if (!calmCoach && !deloadGlobal && fatigue.strong && !alerts.length) {
      alerts.push({
        exerciseId: null, exerciseName: null, type: 'monitor', severity: 'info',
        title: 'Signály únavy bez poklesu výkonu',
        detail: 'Vidím signály únavy (' + fatigue.signals.join(', ') + '), ale výkon zatím neklesá, '
          + 'takže deload zatím nedoporučuji. Sleduj spánek a jídlo a vyhodnoť to po dalším tréninku.',
        action: { kind: 'none', params: { signals: fatigue.signals } },
      });
    }

    if (deloadGlobal && !alerts.some((a) => a.action.kind === 'deload' && a.action.params.scope === 'global')) {
      alerts.push({
        exerciseId: null, exerciseName: null, type: 'deload', severity: 'alert',
        title: 'Celkový deload doporučen',
        detail: 'Stagnuje ' + stagnant.length + ' cviků a výkon klesá u ' + regressing.length
          + ' cviků. Doporučuji týden s objemem −40 % a rezervou RIR 2–3 u všech cviků.',
        action: { kind: 'deload', params: { scope: 'global', volumeFactor: 0.6, rir: '2-3' } },
      });
    }

    const sevRank = { alert: 0, warn: 1, info: 2 };
    alerts.sort((a, b) => (sevRank[a.severity] - sevRank[b.severity])
      || String(a.exerciseName || '').localeCompare(String(b.exerciseName || '')));

    const weekAgo = now - 7 * DAY;
    const workoutsThisWeek = ((S && S.workouts) || [])
      .filter((w) => { const t = workoutTs(w); return t !== null && t >= weekAgo; }).length;
    let suggestion;
    if (deloadGlobal) suggestion = 'Doporučuji odlehčovací týden: objem −40 %, RIR 2–3. Naplánuješ ho v upozornění níže.';
    else if (alerts.length) suggestion = 'Máš ' + alerts.length + ' doporučení ke cvikům — projdi si je před dalším tréninkem.';
    else if (progressing.length) suggestion = 'Progres drží u ' + progressing.length + ' cviků. Pokračuj stejně, nic neměň.';
    else suggestion = 'Zatím málo dat na doporučení — trénuj dál a kouč se ozve, až bude z čeho vycházet.';

    return {
      generatedAt: new Date(now).toISOString(),
      coachMode: thresholds,
      style: {
        style: styleCtx.style, name: styleCtx.name, volume: styleCtx.volume,
        confidence: styleCtx.confidence, reasons: styleCtx.reasons,
        progressionRule: styleCtx.progressionRule,
      },
      failureBudget: failureBudgetOf(S, styleCtx),
      snapshots: ((S && S.repapexCoach && S.repapexCoach.snapshots) || [])
        .map((x) => ({ id: x.id, at: x.at, label: x.label })),
      alerts,
      perExercise,
      fatigue,
      readiness: withDeloadContext(readiness(S, {
        now,
        /* A partial set of prepared routines must not define the
         * expected frequency; only a real plan (or >=3 sessions of
         * one plan week) does. */
        planSessionsPerWeek: planned
          && (planned.source !== 'routines' || planned.sessionsPerWeek >= 3)
          ? planned.sessionsPerWeek : null,
        planTitle: planned ? planned.title : null,
      }), deloadGlobal),
      plan: landmarks.plan,
      recovery,
      landmarks,
      hardSets: hardSetsByMuscle(S, { ...opts, now, _loads: packBLoads }),
      weeklySummary: {
        workouts: workoutsThisWeek,
        stagnantCount: stagnant.length,
        progressingCount: progressing.length,
        regressingCount: regressing.length,
        suggestion,
        landmarks,
      },
    };
  }

  /* ===== Aplikace doporučení kouče (balíček B, v1.4.67) =====
   * One code path for every regime (LVHI / DOUBLE / plain config /
   * plan prescription): the change is written to ALL places that
   * drive the next workout (prescription rows, hybrid meta, native
   * config) and verified before the UI commits it. Overwriting an
   * existing technique (rest-pause / cluster / drop set / existing
   * back-off) requires explicit confirmation. The input routine is
   * never mutated; a changed clone is returned. */
  function techniqueOf(routine, exerciseId) {
    const cfg = (routine.ex || []).find((e) => e && e.id === exerciseId) || {};
    const pres = routine.pdf && routine.pdf.prescriptions && routine.pdf.prescriptions[exerciseId];
    const meta = routine.hybridExercise && routine.hybridExercise[exerciseId];
    const found = [];
    if ((pres && pres.restPause) || (meta && meta.restPause)
      || (cfg.intensifier && /rest\s*-?\s*pause/i.test(String(cfg.intensifier.type || cfg.intensifier)))) {
      found.push('rest-pause');
    }
    if (pres && pres.cluster) found.push('cluster');
    if (pres && (pres.dropSet || pres.dropset)) found.push('drop set');
    const techs = pres && Array.isArray(pres.techniques) ? pres.techniques : [];
    for (const t of techs) {
      const name = String(t && (t.type || t.name) || t).toLowerCase();
      if (/cluster/.test(name) && !found.includes('cluster')) found.push('cluster');
      if (/drop/.test(name) && !found.includes('drop set')) found.push('drop set');
    }
    return found;
  }

  function hasBackoff(routine, exerciseId) {
    const cfg = (routine.ex || []).find((e) => e && e.id === exerciseId) || {};
    const pres = routine.pdf && routine.pdf.prescriptions && routine.pdf.prescriptions[exerciseId];
    const meta = routine.hybridExercise && routine.hybridExercise[exerciseId];
    if (pres && Array.isArray(pres.rows) && pres.rows.some((r) => r && r.role === 'backoff')) return true;
    if (meta && Array.isArray(meta.sets) && meta.sets.some((x) => x && x.backoff)) return true;
    if (cfg.backoff === true) return true;
    return false;
  }

  function workingCountOf(routine, exerciseId) {
    const pres = routine.pdf && routine.pdf.prescriptions && routine.pdf.prescriptions[exerciseId];
    if (pres && Array.isArray(pres.rows)) {
      return pres.rows.filter((r) => r && r.kind !== 'warmup').length;
    }
    const cfg = (routine.ex || []).find((e) => e && e.id === exerciseId);
    return cfg && Number.isFinite(cfg.sets) ? cfg.sets : null;
  }

  function applyCoachRecommendation(routine, exerciseId, action, opts) {
    opts = opts || {};
    if (!routine || !exerciseId || !action) return { ok: false, error: 'Chybí sestava, cvik nebo doporučení.' };
    const kind = action.kind;
    if (kind !== 'add-backoff' && kind !== 'add-rp-block') {
      return { ok: false, error: 'Toto doporučení se neaplikuje automaticky.' };
    }
    const r = JSON.parse(JSON.stringify(routine));
    const cfg = (r.ex || []).find((e) => e && e.id === exerciseId);
    if (!cfg) return { ok: false, error: 'Cvik v sestavě není.' };
    const pres = r.pdf && r.pdf.prescriptions ? r.pdf.prescriptions[exerciseId] : null;
    const meta = r.hybridExercise ? r.hybridExercise[exerciseId] : null;
    const beforeWorking = workingCountOf(r, exerciseId);
    const techniques = techniqueOf(r, exerciseId);

    if (kind === 'add-backoff') {
      const factor = num(action.params && action.params.factor) > 0 ? num(action.params.factor) : 0.8;
      const existing = hasBackoff(r, exerciseId);
      const warnings = [];
      if (existing) warnings.push('cvik už back-off sérii má — použitím se jen přepíše její váha/faktor, další série nepřibude');
      if (techniques.includes('rest-pause')) {
        warnings.push('cvik má rest-pause — po přidání back-off série se rest-pause přesune na ni (lehčí váha)');
      }
      if (warnings.length && !opts.confirmOverwrite) {
        return { ok: false, needsConfirm: true, warning: warnings.join('; '), routine: null };
      }
      const topKg = num(action.params && action.params.topWeightKg)
        ?? (meta && num(meta.topWeight) > 0 ? num(meta.topWeight) : null)
        ?? (num(action.params && action.params.weightKg) > 0
          ? num(action.params.weightKg) / factor : null);
      const backoffKg = num(action.params && action.params.weightKg) > 0
        ? num(action.params.weightKg)
        : topKg ? roundStep(topKg * factor, 0.5) : null;
      let rowIndex = null;
      if (pres && Array.isArray(pres.rows)) {
        const workRows = pres.rows.filter((x) => x && x.kind !== 'warmup');
        const topRow = workRows.find((x) => x.role === 'top') || workRows[0] || {};
        const existingRow = pres.rows.find((x) => x && x.role === 'backoff');
        if (existingRow) {
          existingRow.weightFromTopSetFactor = factor;
          if (backoffKg) existingRow.weight = backoffKg;
          rowIndex = pres.rows.indexOf(existingRow);
        } else {
          pres.rows.push({
            kind: 'working', role: 'backoff',
            repsMin: Number.isFinite(topRow.repsMin) ? topRow.repsMin + 2 : 10,
            repsMax: Number.isFinite(topRow.repsMax) ? topRow.repsMax + 4 : 14,
            restSeconds: topRow.restSeconds || cfg.restSec || 120,
            weightFromTopSetFactor: factor,
            ...(backoffKg ? { weight: backoffKg } : {}),
            coachAdded: true,
          });
          rowIndex = pres.rows.length - 1;
        }
        pres.backoffFactor = factor;
      }
      if (meta && String(meta.mode).toUpperCase() === 'LVHI') {
        if (backoffKg) meta.backoffWeight = backoffKg;
      } else if (meta && meta.mode === 'DOUBLE' && Array.isArray(meta.sets)) {
        const last = meta.sets[meta.sets.length - 1] || {};
        const existingSet = meta.sets.find((x) => x && x.backoff);
        if (existingSet) {
          if (backoffKg) existingSet.weightKg = backoffKg;
          if (rowIndex !== null) existingSet.pdfRow = rowIndex;
        } else {
          meta.sets.push({
            id: 'coach-backoff', pdfRow: rowIndex,
            min: Number.isFinite(last.min) ? last.min + 2 : 10,
            max: Number.isFinite(last.max) ? last.max + 4 : 14,
            weightKg: backoffKg || roundStep((num(last.weightKg) || 0) * factor, 0.5),
            incrementKg: last.incrementKg || 2.5, backoff: true,
          });
        }
      }
      cfg.backoff = true;
      let afterWorking;
      if (pres && Array.isArray(pres.rows)) {
        afterWorking = workingCountOf(r, exerciseId);
        if (afterWorking !== null) cfg.sets = afterWorking;
      } else {
        if (!existing) cfg.sets = (Number.isFinite(cfg.sets) ? cfg.sets : 1) + 1;
        afterWorking = cfg.sets;
      }
      if (r.pdf && r.pdf.nativeSignatures && typeof opts.configurationKey === 'function') {
        r.pdf.nativeSignatures[exerciseId] = opts.configurationKey(cfg);
      }
      const verified = hasBackoff(r, exerciseId)
        && (existing || beforeWorking === null || afterWorking === null || afterWorking === beforeWorking + 1);
      return {
        ok: verified, verified, routine: verified ? r : null,
        warning: warnings.join('; ') || null,
        detail: existing
          ? 'Back-off série aktualizována v sestavě ' + r.name + '.'
          : 'Back-off série přidána do sestavy ' + r.name
            + (backoffKg ? ' (' + fmtCs(backoffKg) + ' kg, ' + Math.round(factor * 100) + ' % z top série)' : '')
            + ' — ověřeno v předpisu sestavy.',
        error: verified ? null : 'Přidanou sérii se nepodařilo ověřit v sestavě, nic se nezměnilo.',
      };
    }

    /* add-rp-block */
    const micro = num(action.params && action.params.microRestSec) > 0
      ? num(action.params.microRestSec) : 15;
    const count = Math.max(1, Math.round(num(action.params && action.params.blocks) || 1));
    if (techniques.length && !opts.confirmOverwrite) {
      return {
        ok: false, needsConfirm: true, routine: null,
        warning: 'cvik už má techniku ' + techniques.join(', ')
          + ' — použitím se přepíše rest-pause blokem',
      };
    }
    /* Normalized shape the prescription/activeRows expect:
     * {count, microRestSec, blocks:[{r,rest}], totalReps}. Writing a
     * bare {count, microRestSec} would crash row generation. */
    const restPause = {
      count, microRestSec: micro,
      blocks: Array.from({ length: count }, () => ({ r: 3, rest: micro })),
      repsPerBlock: Array.from({ length: count }, () => 3),
      totalReps: count * 3,
    };
    if (pres) {
      pres.restPause = { ...restPause };
      delete pres.cluster; delete pres.dropSet; delete pres.dropset;
      const techs = (Array.isArray(pres.techniques) ? pres.techniques : [])
        .filter((t) => !/cluster|drop/i.test(String(t && (t.type || t.name) || t)));
      if (!techs.some((t) => /rest/i.test(String(t && (t.type || t.name) || t)))) techs.push('rest-pause');
      pres.techniques = techs;
    }
    if (meta) meta.restPause = { ...restPause };
    const lastReps = Number.isFinite(cfg.reps) ? cfg.reps
      : Number.isFinite(cfg.repsMax) ? cfg.repsMax : 8;
    cfg.intensifier = { type: 'restpause', totalReps: lastReps + count * 3, restSec: micro };
    if (r.pdf && r.pdf.nativeSignatures && typeof opts.configurationKey === 'function') {
      r.pdf.nativeSignatures[exerciseId] = opts.configurationKey(cfg);
    }
    const verified = techniqueOf(r, exerciseId).includes('rest-pause')
      && (!pres || (pres.restPause && pres.restPause.count === count));
    return {
      ok: verified, verified, routine: verified ? r : null,
      warning: techniques.length ? 'přepsána technika ' + techniques.join(', ') : null,
      detail: 'Rest-pause ×' + count + ' (mikro-pauza ' + micro + ' s) přidána k poslední sérii v sestavě '
        + r.name + ' — ověřeno v předpisu sestavy.',
      error: verified ? null : 'Rest-pause blok se nepodařilo ověřit v sestavě, nic se nezměnilo.',
    };
  }

  /* Helper fields the HUD writes into the ACTIVE workout
   * (rxAutoreg / rxRestBase / rxRestNote / rxRestReps) must never
   * land in workout history. Strip them from a saved workout,
   * restoring the prescribed rest. Returns the number removed. */
  const HELPER_ENTRY_FIELDS = ['rxAutoreg'];
  const HELPER_SET_FIELDS = ['rxRestBase', 'rxRestNote', 'rxRestReps'];
  function stripHelperFields(workout) {
    let removed = 0;
    for (const entry of (workout && workout.entries) || []) {
      if (!entry) continue;
      for (const f of HELPER_ENTRY_FIELDS) {
        if (f in entry) { delete entry[f]; removed++; }
      }
      for (const set of entry.sets || []) {
        if (!set) continue;
        if (num(set.rxRestBase) !== null) set.restSec = set.rxRestBase;
        for (const f of HELPER_SET_FIELDS) {
          if (f in set) { delete set[f]; removed++; }
        }
      }
    }
    return removed;
  }

  /* Coach settings (additive, old saved state = everything on). */
  function coachSettings(S) {
    const raw = (S && S.repapexCoach && S.repapexCoach.settings) || {};
    return {
      autoregulation: raw.autoregulation !== false,
      smartRest: raw.smartRest !== false,
      /* RepApex 3.4: klidný režim (pravidla ve stylu Spotteru) je výchozí,
       * vypne se jen výslovným calmCoach === false. */
      calmCoach: raw.calmCoach !== false,
    };
  }

  /* Coach routine swap: the substitute inherits the origin exercise's
   * progression regime and prescription structure, but its weights come
   * from its own history when it has one (back-off recomputed by factor);
   * otherwise weights stay empty. */
  function adjustMetaForSwap(S, meta, prescription, newId, newName) {
    if (!meta) return null;
    const m = JSON.parse(JSON.stringify(meta));
    m.name = newName || m.name;
    m.sourceId = newId;
    delete m.recommendation; delete m.lastPerformance; delete m.performanceHistory;
    const unit = S?.unit || 'kg';
    const workouts = (S?.workouts || []).filter((w) => w && Array.isArray(w.entries)).slice().sort((a, b) => workoutTs(b) - workoutTs(a));
    let setsKg = null;
    for (const w of workouts) {
      for (const e of w.entries) {
        if (e.id !== newId) continue;
        const sets = (e.sets || []).filter((s) => s && !isWarmup(s) && !s.rpMini && (s.sides ? (s.sides.L?.done === true && s.sides.R?.done === true) : s.done === true));
        if (!sets.length) continue;
        setsKg = sets.map((s) => {
          const raw = s.sides ? Math.max(kgOf(s.sides.L?.w, unit) ?? 0, kgOf(s.sides.R?.w, unit) ?? 0) : kgOf(s.w, unit);
          return raw !== null && raw > 0 ? raw : null;
        });
        break;
      }
      if (setsKg) break;
    }
    const topKg = setsKg ? setsKg.find((v) => v !== null) : null;
    if (topKg === null || topKg === undefined) {
      // Balíček A: no substitute history -> empty weights, never the
      // origin exercise's prefilled weight.
      m.topWeight = 0;
      if ('backoffWeight' in m) m.backoffWeight = 0;
      if (Array.isArray(m.sets)) m.sets = m.sets.map((x) => ({ ...x, weightKg: 0 }));
    }
    if (topKg !== null && topKg !== undefined) {
      const round05 = (v) => Math.round(v * 2) / 2;
      if (String(m.mode).toUpperCase() === 'LVHI') {
        const rows = prescription?.rows || [];
        const factor = rows.map((r) => r.weightFromTopSetFactor).find((f) => f != null) ?? prescription?.backoffFactor ?? (m.topWeight > 0 && m.backoffWeight > 0 ? m.backoffWeight / m.topWeight : 0.8);
        m.topWeight = round05(topKg);
        m.backoffWeight = Math.min(round05(topKg * factor), Math.max(0, m.topWeight - 0.5));
      } else if (m.mode === 'DOUBLE' && Array.isArray(m.sets)) {
        m.sets = m.sets.map((s, j) => ({ ...s, weightKg: setsKg[j] ?? round05(topKg) }));
        m.topWeight = m.sets[0]?.weightKg ?? round05(topKg);
      } else {
        m.topWeight = round05(topKg);
      }
    }
    return m;
  }

  /* ---- Balíček A: připravenost, autoregulace, chytrá pauza ----
   * Čisté funkce bez DOM a bez dotazníků — jen tréninková data.
   * České texty důvodů se skládají tady, UI je jen zobrazuje. */

  const clamp100 = (v) => Math.max(0, Math.min(100, v));
  const pluralTrenink = (n) => (n === 1 ? 'trénink' : n >= 2 && n <= 4 ? 'tréninky' : 'tréninků');
  const fmtCs = (v) => {
    const r = Math.round(v * 100) / 100;
    return String(r).replace('.', ',');
  };

  /* RepApex 3: připravenost hodnotí dnešek, deload je signál za několik týdnů. Bez propojení karta
   * říkala „Plný výkon – můžeš jet naplno“ a hned pod tím „doporučuji odlehčovací týden“. */
  function withDeloadContext(r, deloadGlobal) {
    if (!r || !deloadGlobal || r.band === 'light') return r;
    return { ...r, band: 'normal', label: 'Normál · zvaž deload',
      advice: 'Na dnešek jsi odpočatý, ale výkon za poslední týdny stojí nebo klesá – zvaž odlehčovací týden (návrh níže).' };
  }

  function readinessBand(score) {
    if (!Number.isFinite(score)) return 'unknown';
    if (score >= 75) return 'full';
    if (score >= 50) return 'normal';
    return 'light';
  }

  /* Skóre připravenosti 0–100 z posledních 14 dnů tréninkových dat.
   * Vstupy: podíl nedokončených pracovních sérií, trend objemu
   * (2. týden vs 1. týden okna), trend výkonu (průměrná delta e1RM
   * top série per cvik), dny od posledního tréninku a frekvence.
   * Model: 100 minus penalizace per faktor (viz factors.penalties),
   * malý bonus za rostoucí výkon; výsledek se ořízne na 0–100.
   * Při méně než 2 trénincích za 14 dní vrací score null. */
  function readiness(S, opts) {
    opts = opts || {};
    const now = opts.now ?? Date.now();
    const unit = S && S.unit;
    const workouts = ((S && S.workouts) || [])
      .map((w) => ({ w, ts: workoutTs(w) }))
      .filter((x) => x.ts !== null && !(S.active && x.w.id === S.active.id))
      .sort((a, b) => a.ts - b.ts);
    const in14 = workouts.filter((x) => x.ts >= now - 14 * DAY && x.ts < now + DAY);
    const emptyFactors = {
      workouts14: in14.length, incompleteRatio: null, volumeChangePct: null,
      performanceDeltaPct: null, daysSinceLast: null, penalties: {},
    };
    if (in14.length < 2) {
      return {
        score: null, band: 'unknown', label: 'Málo dat',
        confidence: 'low', confidenceLabel: 'nízká jistota', scoreDisplay: null,
        reason: 'Zatím málo dat — skóre se ukáže po aspoň dvou trénincích za posledních 14 dní.',
        advice: 'Trénuj podle plánu a zapisuj série; připravenost se spočítá z dat.',
        factors: emptyFactors,
      };
    }

    let planned = 0, performed = 0;
    const volOf = (w) => (w.entries || []).reduce((sum, e) =>
      sum + (e.sets || []).filter((s) => !isWarmup(s)).reduce((a, s) => {
        const p = setPerformance(s, unit); return p ? a + p.weightKg * p.reps : a;
      }, 0), 0);
    const perExerciseE1rm = new Map();
    for (const { w } of in14) {
      for (const e of w.entries || []) {
        for (const s of e.sets || []) {
          if (isWarmup(s) || s.rpMini) continue;
          planned++; if (setPerformance(s, unit)) performed++;
        }
        const groups = performedGroups(e, unit);
        if (groups.length && e.id) {
          const top = groups.reduce((a, b) => (b.e1rm > a.e1rm ? b : a));
          if (!perExerciseE1rm.has(e.id)) perExerciseE1rm.set(e.id, []);
          perExerciseE1rm.get(e.id).push(top.e1rm);
        }
      }
    }
    const incompleteRatio = planned ? round1((1 - performed / planned) * 100) / 100 : null;
    const volW1 = in14.filter((x) => x.ts < now - 7 * DAY).reduce((s, x) => s + volOf(x.w), 0);
    const volW2 = in14.filter((x) => x.ts >= now - 7 * DAY).reduce((s, x) => s + volOf(x.w), 0);
    const volumeChangePct = volW1 > 0 ? round1(((volW2 - volW1) / volW1) * 100) : null;
    const deltas = [];
    for (const series of perExerciseE1rm.values()) {
      if (series.length < 2 || !(series[0] > 0)) continue;
      const d = ((series[series.length - 1] - series[0]) / series[0]) * 100;
      deltas.push(Math.max(-15, Math.min(15, d)));
    }
    const performanceDeltaPct = deltas.length ? round1(deltas.reduce((a, b) => a + b, 0) / deltas.length) : null;
    const daysSinceLast = Math.max(0, Math.floor((now - in14[in14.length - 1].ts) / DAY));
    const workouts14 = in14.length;

    const penalties = { incomplete: 0, volume: 0, performance: 0, recency: 0, frequency: 0 };
    if (incompleteRatio !== null) penalties.incomplete = round1(incompleteRatio * 40);
    if (volumeChangePct !== null) {
      if (volumeChangePct > 30) penalties.volume = round1(Math.min(15, (volumeChangePct - 30) / 4));
      else if (volumeChangePct < -40) penalties.volume = 5;
    }
    let bonus = 0;
    if (performanceDeltaPct !== null) {
      if (performanceDeltaPct < 0) penalties.performance = round1(Math.min(25, -performanceDeltaPct * 2.5));
      else bonus = round1(Math.min(5, performanceDeltaPct));
    }
    penalties.recency = daysSinceLast === 0 ? 15 : daysSinceLast === 1 ? 5
      : daysSinceLast <= 4 ? 0 : daysSinceLast <= 7 ? 5 : daysSinceLast <= 14 ? 10 : 15;
    /* Frequency is judged against the active plan: 4 sessions/week
     * (Blood and Guts) is the plan, not a dense regime. Without a
     * known plan the generic 2–3 sessions/week baseline applies. */
    const planPerWeek = num(opts.planSessionsPerWeek);
    const expected14 = planPerWeek !== null && planPerWeek > 0 ? planPerWeek * 2 : null;
    if (expected14 !== null) {
      penalties.frequency = workouts14 > expected14 + 2
        ? Math.min(10, (workouts14 - expected14 - 2) * 5)
        : workouts14 < Math.max(2, expected14 - 4) ? 5 : 0;
    } else {
      penalties.frequency = workouts14 <= 3 ? 5 : workouts14 <= 6 ? 0 : workouts14 <= 8 ? 5 : 10;
    }

    const totalPenalty = Object.values(penalties).reduce((a, b) => a + b, 0);
    const score = clamp100(Math.round(100 - totalPenalty + bonus));
    const band = readinessBand(score);

    const reasons = {
      incomplete: 'nedokončené série ' + Math.round((incompleteRatio || 0) * 100) + ' % za 14 dní',
      volume: volumeChangePct !== null && volumeChangePct > 30
        ? 'objem za posledních 7 dní +' + fmtCs(volumeChangePct) + ' % proti předchozím 7 dnům'
        : volW2 === 0 ? 'posledních 7 dní bez zapsaného tréninku'
          : 'objem za posledních 7 dní −' + fmtCs(Math.abs(volumeChangePct || 0)) + ' % proti předchozím 7 dnům',
      performance: 'výkon klesá (e1RM ' + fmtCs(performanceDeltaPct || 0) + ' % za 14 dní)',
      recency: daysSinceLast <= 1
        ? 'poslední trénink ' + (daysSinceLast === 0 ? 'dnes' : 'včera') + ' — krátká regenerace'
        : 'poslední trénink před ' + daysSinceLast + ' dny',
      frequency: expected14 !== null
        ? workouts14 + ' ' + pluralTrenink(workouts14) + ' za 14 dní (plán počítá s '
          + fmtCs(expected14) + ')'
        : workouts14 >= 7
          ? workouts14 + ' ' + pluralTrenink(workouts14) + ' za 14 dní — hustý režim'
          : 'jen ' + workouts14 + ' ' + pluralTrenink(workouts14) + ' za 14 dní',
    };
    let reason = 'stabilní výkon, objem i rytmus';
    let worstKey = null, worstVal = 0;
    for (const [k, v] of Object.entries(penalties)) if (v > worstVal) { worstVal = v; worstKey = k; }
    if (worstKey && worstVal >= 4) reason = reasons[worstKey];

    const labels = { full: 'Plný výkon', normal: 'Normál', light: 'Lehčí trénink / deload' };
    const advices = {
      full: 'Můžeš trénovat naplno.',
      normal: 'Jeď podle plánu a sleduj zahřívací série.',
      light: 'Zvaž lehčí trénink nebo deload (objem −40 %, rezerva RIR 2–3).',
    };
    /* Confidence: few workouts or no comparable exercise trend means
     * the score is an orientation value, shown rounded with a low-
     * confidence note instead of a falsely precise percentage. */
    const confidence = workouts14 >= 6 && deltas.length >= 2 ? 'high'
      : workouts14 >= 4 && deltas.length >= 1 ? 'medium' : 'low';
    const scoreDisplay = confidence === 'low' ? Math.round(score / 5) * 5 : score;
    return {
      score, scoreDisplay, band, label: labels[band], reason, advice: advices[band],
      confidence,
      confidenceLabel: confidence === 'high' ? 'vysoká jistota'
        : confidence === 'medium' ? 'střední jistota' : 'nízká jistota',
      planSessionsPerWeek: planPerWeek !== null && planPerWeek > 0 ? planPerWeek : null,
      factors: {
        workouts14, incompleteRatio, volumeChangePct, performanceDeltaPct,
        daysSinceLast, penalties, bonus, expectedWorkouts14: expected14,
        comparableExercises: deltas.length,
      },
    };
  }

  /* Autoregulace podle zahřívacích sérií. Hodnotí poslední dokončenou
   * zahřívací sérii proti předpisu (targetReps = horní hranice cíle):
   *  - opakování ≤ cíl − 2, nebo ručně snížená váha (weight <
   *    prescribedWeight) → návrh top váhy −5 % (zaokrouhleno na step,
   *    snížení aspoň minDownDelta; 80 kg → 76 kg),
   *  - opakování ≥ cíl + 2 při předepsané váze → návrh +upDelta (2,5 kg),
   *  - jinak null. Návrh se nikdy neaplikuje sám — vrací jen data
   *    pro UI s tlačítkem Použít. Váhy jsou v zobrazené jednotce. */
  function warmupAutoregulation(input) {
    input = input || {};
    const top = num(input.topWeight);
    if (top === null || top <= 0) return null;
    const step = num(input.step) > 0 ? num(input.step) : 0.5;
    const unitLabel = input.unit || 'kg';
    /* Thresholds scale with the load (balíček B): upažování 10 kg
     * moves by 0,5 kg, bench 80 kg by 2,5 kg, leg press 200 kg by
     * 5 kg. Explicit upDelta/minDownDelta still win. */
    const topKg = unitLabel === 'lb' ? top * LB : top;
    const incrementKg = topKg < 20 ? 0.5 : topKg < 50 ? 1 : 2.5;
    const scaledUpKg = Math.max(incrementKg, Math.round((topKg * 0.03) / incrementKg) * incrementKg);
    const scaledMinDownKg = Math.min(2.5, Math.max(incrementKg,
      Math.floor((topKg * 0.0625) / step) * step));
    const toDisplay = (kg) => (unitLabel === 'lb' ? kg / LB : kg);
    const upDelta = num(input.upDelta) > 0 ? num(input.upDelta) : toDisplay(scaledUpKg);
    const minDownDelta = num(input.minDownDelta) > 0 ? num(input.minDownDelta) : toDisplay(scaledMinDownKg);
    const done = (input.warmups || []).filter((w) => w && w.done === true
      && num(w.reps) !== null && num(w.targetReps) > 0);
    if (!done.length) return null;
    const w = done[done.length - 1];
    const reps = num(w.reps), target = num(w.targetReps);
    const weight = num(w.weight), prescribed = num(w.prescribedWeight);
    const weightReduced = prescribed !== null && prescribed > 0
      && weight !== null && weight > 0 && weight < prescribed - 1e-9;
    const warmupInfo = { reps, targetReps: target, weight, prescribedWeight: prescribed, weightReduced };
    if (reps <= target - 2 || weightReduced) {
      let to = roundStep(top * 0.95, step);
      if (top - to < minDownDelta) to = roundStep(top - minDownDelta, step);
      to = Math.max(step, Math.round(to * 100) / 100);
      if (to >= top) to = Math.max(step, Math.round((top - step) * 100) / 100);
      const reason = weightReduced && reps > target - 2
        ? 'Zahřívací váha snížena ' + fmtCs(prescribed) + ' → ' + fmtCs(weight) + ' ' + unitLabel
          + ' → top ' + fmtCs(top) + ' → ' + fmtCs(to) + ' ' + unitLabel
        : 'Zahřívací série ' + reps + '/' + target + ' → top ' + fmtCs(top) + ' → ' + fmtCs(to) + ' ' + unitLabel;
      return { direction: 'down', fromWeight: top, toWeight: to, delta: round1(to - top), reason, warmup: warmupInfo };
    }
    const atPrescribed = prescribed === null || weight === null || weight >= prescribed - 1e-9;
    if (reps >= target + 2 && atPrescribed) {
      let to = roundStep(top + upDelta, step);
      to = Math.round(to * 100) / 100;
      if (to <= top) to = Math.round((top + step) * 100) / 100;
      return {
        direction: 'up', fromWeight: top, toWeight: to, delta: round1(to - top),
        reason: 'Zahřívací série ' + reps + '/' + target + ' → top ' + fmtCs(top) + ' → ' + fmtCs(to) + ' ' + unitLabel,
        warmup: warmupInfo,
      };
    }
    return null;
  }

  /* Chytrá pauza po pracovní sérii podle obtížnosti:
   *  - opakování ≤ dolní hranice cíle (série u selhání) → ×1,25,
   *    nejvýš +60 s,
   *  - opakování ≥ horní hranice (a zároveň nad dolní) → ×0,85,
   *    zkrácení aspoň o 15 s,
   *  - jinak předepsaná pauza.
   * Výsledek se zaokrouhlí na 15 s (půlka dolů: 150 s ×1,25 = 187,5
   * → 180 s). RP mikro-pauzy a pauzy po zahřátí se nemění. U cíle
   * s jedním číslem (min = max) znamená přesné trefení cíle sérii
   * u selhání (delší pauza), překročení cíle kratší pauzu. */
  function smartRest(input) {
    input = input || {};
    const base = num(input.restSec);
    if (base === null || base <= 0) return null;
    const unchanged = { restSec: base, baseRestSec: base, factor: 1, changed: false, direction: 'same', reason: null };
    if (input.isRpMicro === true || input.kind === 'micro') return unchanged;
    if (input.isWarmup === true || input.kind === 'warmup') return unchanged;
    const reps = num(input.reps), lo = num(input.repsMin), hi = num(input.repsMax);
    if (reps === null || (lo === null && hi === null)) return unchanged;
    const rangeTxt = lo !== null && hi !== null ? (lo === hi ? String(lo) : lo + '–' + hi) : String(hi ?? lo);
    const round15 = (v) => Math.floor(v / 15 + 0.5 - 1e-9) * 15;
    /* A set taken to failure (rest-pause block, RIR 0, RPE 10) never
     * earns a shorter rest, however many reps it reached. */
    const toFailure = input.toFailure === true || input.afterRestPause === true
      || (num(input.rir) !== null && num(input.rir) <= 0)
      || (num(input.rpe) !== null && num(input.rpe) >= 10);
    let direction = 'same';
    if (!toFailure && hi !== null && reps >= hi && (lo === null || reps > lo)) direction = 'shorter';
    else if (lo !== null && reps <= lo) direction = 'longer';
    else if (toFailure && hi !== null && reps < hi) direction = 'longer';
    if (direction === 'longer') {
      let v = round15(Math.min(base * 1.25, base + 60));
      if (v <= base) v = base + 15;
      if (v > base + 60) v = base + 60;
      return {
        restSec: v, baseRestSec: base, factor: 1.25, changed: v !== base, direction,
        reason: 'Pauza prodloužena: série u selhání (' + reps + ' opak. při cíli ' + rangeTxt + ') · ' + base + ' → ' + v + ' s',
      };
    }
    if (direction === 'shorter') {
      let v = round15(Math.min(base * 0.85, base - 15));
      if (v >= base) v = base - 15;
      v = Math.max(15, v);
      return {
        restSec: v, baseRestSec: base, factor: 0.85, changed: v !== base, direction,
        reason: 'Pauza zkrácena: série nad cílem (' + reps + ' opak. při cíli ' + rangeTxt + ') · ' + base + ' → ' + v + ' s',
      };
    }
    return unchanged;
  }

  /* ===== Balíček E (v1.4.67): kontext série, nastavení stroje,
   * porovnání podle typu série, tvrdé série, export/import po sériích.
   * Čisté funkce bez DOM. Datové změny jen aditivní:
   *  - set.rir (číslo, opakování v rezervě; 4 = „4 a víc“),
   *  - entry.machineSetup (snapshot poznámky nastavení stroje),
   *  - S.repapexCoach.machineSetup[id] = {note, updatedAt, history}.
   * Starý uložený stav bez těchto polí funguje beze změny.
   * Typ série: warmup / top / backoff / rest-pause / rest-pause-mini /
   * working. Rest-pause má přednost před rolí (součet s minisériemi není
   * srovnatelný s prostou sérií), pak backoff, pak top. „Top“ řada pro
   * historii/rekordy je kanonická top série z balíčku B (topSetOfEntry),
   * i když ji v rovném schématu nese prostá pracovní série. */
  const SET_TYPE_LABELS = {
    warmup: 'Zahřátí', top: 'Top set', backoff: 'Back-off',
    'rest-pause': 'Rest-pause', 'rest-pause-mini': 'Rest-pause mini',
    working: 'Pracovní série',
  };

  function routineContextOf(S, entry) {
    const routine = ((S && S.routines) || []).find((r) => r && entry && r.id === entry.rid) || null;
    if (!routine || !entry) return { routine: null, config: null, hybridMeta: null, prescription: null };
    const config = (routine.ex || []).find((e) => e && e.id === entry.id)
      || (entry.pdfOriginId ? (routine.ex || []).find((e) => e && e.id === entry.pdfOriginId) : null) || null;
    const hybridMeta = routine.hybrid && routine.hybrid.version === 1
      ? (routine.hybridExercise && routine.hybridExercise[entry.id]) || entry.pdfSwapMeta || null
      : null;
    const prescription = (routine.pdf && routine.pdf.prescriptions && routine.pdf.prescriptions[entry.id])
      || (entry.pdfOriginId && routine.pdf && routine.pdf.prescriptions
        ? routine.pdf.prescriptions[entry.pdfOriginId] : null) || null;
    return { routine, config, hybridMeta, prescription };
  }

  function setHasRestPause(sets, idx) {
    const s = (sets || [])[idx];
    if (!s || s.rpMini) return false;
    if (s.intensifier && /rest\s*-?pause/i.test(String(s.intensifier.type || s.intensifier))) return true;
    if (Number(s.restPauseCount) > 0) return true;
    if (Array.isArray(s.bursts) && s.bursts.length) return true;
    return (sets || []).some((m, mi) => m && m.rpMini && rpParentOf(sets, mi) === idx);
  }
  function rpParentOf(sets, idx) {
    const s = (sets || [])[idx];
    if (!s) return -1;
    if (!s.rpMini) return idx;
    if (Number.isInteger(s.rpOf) && sets[s.rpOf] && !sets[s.rpOf].rpMini) return s.rpOf;
    for (let j = idx - 1; j >= 0; j--) {
      if (sets[j] && !sets[j].rpMini && !isWarmup(sets[j])) return j;
    }
    return -1;
  }

  /* Typ každé série záznamu cviku + pořadí (ordinal) mezi sériemi
   * téhož typu. opts: {config, hybridMeta} nebo se odvodí ze S. */
  function entrySetTypes(entry, opts) {
    opts = opts || {};
    const sets = (entry && entry.sets) || [];
    const config = opts.config || null;
    const hybridMeta = opts.hybridMeta || null;
    const parents = sets.map((s, i) => i).filter((i) => sets[i] && !isWarmup(sets[i]) && !sets[i].rpMini);
    const roleOf = (s) => {
      const r = s && (s.pdfRole || s.role);
      return r === 'top' || r === 'backoff' ? r : null;
    };
    const hasBackoffRole = parents.some((i) => roleOf(sets[i]) === 'backoff');
    const lvhi = String((hybridMeta && hybridMeta.mode) || '').toUpperCase() === 'LVHI';
    const derivedScheme = !hasBackoffRole && parents.length > 1
      && ((config && config.backoff === true) || lvhi);
    const types = sets.map((s, i) => {
      if (!s) return { setIndex: i, type: 'working', ordinal: 0 };
      if (isWarmup(s)) return { setIndex: i, type: 'warmup', ordinal: 0 };
      if (s.rpMini) return { setIndex: i, type: 'rest-pause-mini', ordinal: 0, parentIndex: rpParentOf(sets, i) };
      if (setHasRestPause(sets, i)) return { setIndex: i, type: 'rest-pause', ordinal: 0 };
      const role = roleOf(s);
      if (role) return { setIndex: i, type: role, ordinal: 0 };
      if (derivedScheme) {
        return { setIndex: i, type: parents.indexOf(i) === 0 ? 'top' : 'backoff', ordinal: 0 };
      }
      return { setIndex: i, type: 'working', ordinal: 0 };
    });
    const counters = {};
    for (const t of types) {
      if (t.type === 'warmup' || t.type === 'rest-pause-mini') continue;
      t.ordinal = counters[t.type] || 0;
      counters[t.type] = t.ordinal + 1;
    }
    return types;
  }

  /* Dokončené pracovní skupiny s typem, RIR a příznakem kanonické
   * top série. RP minisérie složené do rodiče (performedGroups). */
  function typedGroups(entry, unit, opts) {
    const types = entrySetTypes(entry, opts);
    const top = topSetOfEntry(entry, unit);
    return performedGroups(entry, unit).map((g) => {
      const set = (entry.sets || [])[g.setIndex] || {};
      const rir = num(set.rir);
      const rpe = num(set.rpe);
      return {
        ...g,
        type: types[g.setIndex] ? types[g.setIndex].type : 'working',
        ordinal: types[g.setIndex] ? types[g.setIndex].ordinal : 0,
        rir: rir !== null && rir >= 0 ? rir : null,
        rpe: rpe !== null && rpe > 0 ? rpe : null,
        failure: set.failure === true,
        isCanonicalTop: !!top && top.setIndex === g.setIndex,
      };
    });
  }

  /* Tvrdá série = blízko selhání: RIR 0–2, RPE ≥ 8, selhání,
   * rest-pause skupina, top set (vč. kanonické top série). Prostá
   * série bez zapsaného RIR se jako tvrdá nepočítá — nevíme. */
  function isHardGroup(g) {
    if (!g) return false;
    if (g.type === 'rest-pause' || g.type === 'top' || g.isCanonicalTop) return true;
    if (g.failure) return true;
    if (g.rir !== null && g.rir !== undefined && g.rir <= 2) return true;
    if (g.rpe !== null && g.rpe !== undefined && g.rpe >= 8) return true;
    return false;
  }
  const hardGroupsOfEntry = (entry, unit, opts) =>
    typedGroups(entry, unit, opts).filter(isHardGroup).length;

  /* Poslední výkon stejného typu série (a stejného pořadí mezi
   * sériemi téhož typu), aktivní trénink se nepočítá. */

  /* Historie napříč týdny/běhy/opětovným importem: cvik může mít jiné id,
   * páruje se i podle normalizovaného názvu, aliasů a originalName. */
  const normName = (v) => String(v ?? '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function exerciseNameKeys(S, id, extra) {
    const keys = new Set();
    const add = (v) => { const n = normName(v); if (n) keys.add(n); };
    (extra || []).forEach(add);
    add(S && S.exAliases && S.exAliases[id]);
    for (const c of (S && S.customEx) || []) {
      if (c && c.id === id) { add(c.n); add(c.name); add(c.originalName); (c.aliases || []).forEach(add); }
    }
    for (const r of (S && S.routines) || []) {
      const p = r && r.pdf && r.pdf.prescriptions && r.pdf.prescriptions[id];
      if (p) add(p.name);
    }
    const aliases = (S && S.pdfPrograms && S.pdfPrograms.exerciseAliases) || {};
    for (const [name, aid] of Object.entries(aliases)) if (aid === id) add(name);
    const cat = globalThis.OpenGymCatalog;
    const ce = cat && (cat[id] || Object.values(cat).find((x) => x && x.id === id));
    if (ce) { add(ce.n); add(ce.name); (ce.aliases || []).forEach(add); }
    return keys;
  }
  function entryMatchesExercise(S, e, id, keys) {
    if (!e) return false;
    if (e.id === id) return true;
    if (!keys || !keys.size) return false;
    for (const k of exerciseNameKeys(S, e.id, [e.name, e.originalName, e.n])) {
      if (keys.has(k)) return true;
    }
    return false;
  }
  function lastPerformanceOfType(S, exerciseId, type, ordinal, opts) {
    const unit = S && S.unit;
    const ord = Number.isInteger(ordinal) && ordinal >= 0 ? ordinal : 0;
    const workouts = ((S && S.workouts) || [])
      .map((w) => ({ w, ts: workoutTs(w) }))
      .filter((x) => x.ts !== null && !(S.active && x.w.id === S.active.id))
      .sort((a, b) => b.ts - a.ts);
    const nameKeys = exerciseNameKeys(S, exerciseId, opts && opts.names);
    for (const { w, ts } of workouts) {
      const entries = (w.entries || []).slice().sort((a, b) =>
        (b && b.id === exerciseId ? 1 : 0) - (a && a.id === exerciseId ? 1 : 0));
      for (const e of entries) {
        if (!entryMatchesExercise(S, e, exerciseId, nameKeys)) continue;
        const groups = typedGroups(e, unit, routineContextOf(S, e));
        const match = type === 'top'
          ? (groups.find((g) => g.type === 'top' && g.ordinal === ord)
            || groups.find((g) => g.isCanonicalTop))
          : groups.find((g) => g.type === type && g.ordinal === ord)
            || (ord > 0 ? groups.filter((g) => g.type === type).pop() : null);
        if (match) {
          return {
            date: w.d || new Date(ts).toISOString().slice(0, 10), ts,
            type: match.type, weightKg: round1(match.weightKg), reps: match.reps,
            baseReps: match.baseReps, rpReps: match.rpReps,
            e1rm: round1(match.e1rm), rir: match.rir,
            machineSetup: typeof e.machineSetup === 'string' ? e.machineSetup : null,
          };
        }
      }
    }
    return null;
  }

  /* Historie a rekordy podle typu série. Na trénink se bere nejlepší
   * skupina daného typu (top = kanonická top série, balíček B).
   * typeHistoryAll projde historii jednou pro všechny cviky
   * (balíček D), typeHistory je výběr jednoho cviku. */
  function emptyTypeHistory() {
    const mk = (type) => ({
      type, label: SET_TYPE_LABELS[type], series: [], record: null, last: null, groups: 0,
    });
    return { top: mk('top'), backoff: mk('backoff'), 'rest-pause': mk('rest-pause'), working: mk('working') };
  }
  function typeHistoryAll(S, targetId) {
    const unit = S && S.unit;
    const targetKeys = targetId ? exerciseNameKeys(S, targetId) : null;
    const all = {};
    const workouts = ((S && S.workouts) || [])
      .map((w) => ({ w, ts: workoutTs(w) }))
      .filter((x) => x.ts !== null && !(S.active && x.w.id === S.active.id))
      .sort((a, b) => a.ts - b.ts);
    for (const { w, ts } of workouts) {
      const date = w.d || new Date(ts).toISOString().slice(0, 10);
      for (const e of w.entries || []) {
        if (!e || !e.id) continue;
        if (targetId && !entryMatchesExercise(S, e, targetId, targetKeys)) continue;
        const groups = typedGroups(e, unit, routineContextOf(S, e));
        if (!groups.length) continue;
        const keyId = targetId || e.id;
        const byType = all[keyId] || (all[keyId] = emptyTypeHistory());
        const bestOf = {};
        for (const g of groups) {
          if (byType[g.type]) byType[g.type].groups++;
          const key = g.isCanonicalTop ? 'top' : g.type;
          if (byType[key] && (!bestOf[key] || g.e1rm > bestOf[key].e1rm)) bestOf[key] = g;
          if (g.type !== 'top' && g.isCanonicalTop && byType[g.type]
            && (!bestOf[g.type] || g.e1rm > bestOf[g.type].e1rm)) bestOf[g.type] = g;
        }
        for (const [key, g] of Object.entries(bestOf)) {
          byType[key].series.push({
            date, ts, e1rm: round1(g.e1rm), weightKg: round1(g.weightKg),
            reps: g.reps, rir: g.rir,
          });
        }
      }
    }
    for (const byType of Object.values(all)) {
      for (const t of Object.values(byType)) {
        t.series = t.series.slice(-12);
        t.last = t.series.length ? t.series[t.series.length - 1] : null;
        t.record = t.series.length
          ? t.series.reduce((a, b) => (b.e1rm > a.e1rm ? b : a)) : null;
      }
    }
    return all;
  }
  function typeHistory(S, exerciseId) {
    return typeHistoryAll(S, exerciseId)[exerciseId] || emptyTypeHistory();
  }

  /* PR podle typu série: základ je nejlepší historická skupina
   * téhož typu (top = kanonická top série). Když typ ještě historii
   * nemá, základ je kanonické maximum cviku — první back-off se tak
   * neoslavuje, dokud nepřekoná aspoň dosavadní top výkon. */
  function bestHistoricalByType(S, exerciseId, type) {
    const unit = S && S.unit;
    let bestType = 0, bestOverall = 0;
    const nameKeys = exerciseNameKeys(S, exerciseId);
    for (const w of (S && S.workouts) || []) {
      if (!w || !Array.isArray(w.entries)) continue;
      if (S.active && w.id === S.active.id) continue;
      for (const e of w.entries) {
        if (!e || e.id !== exerciseId) continue;
        for (const g of typedGroups(e, unit, routineContextOf(S, e))) {
          if (g.e1rm > bestOverall) bestOverall = g.e1rm;
          const matches = type === 'top' ? g.isCanonicalTop : g.type === type;
          if (matches && g.e1rm > bestType) bestType = g.e1rm;
        }
      }
    }
    return { bestType, bestOverall, baseline: bestType > 0 ? bestType : bestOverall };
  }

  /* ---- Připnuté nastavení stroje ---- */
  function normalizeSetupNote(note) {
    return String(note ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
  }
  function machineSetupOf(S, exerciseId) {
    const raw = S && S.repapexCoach && S.repapexCoach.machineSetup
      && S.repapexCoach.machineSetup[exerciseId];
    if (!raw || typeof raw !== 'object') return { note: '', updatedAt: null, history: [] };
    return {
      note: normalizeSetupNote(raw.note),
      updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : null,
      history: Array.isArray(raw.history) ? raw.history.filter((h) => h && Number.isFinite(h.at)) : [],
    };
  }
  /* Zapíše poznámku nastavení do předaného (draft) stavu. Změna
   * neprázdné poznámky na jinou se zaznamená do historie s datem —
   * podle ní kouč pozná nesrovnatelný výkon. První zapsání poznámky
   * změna není (stroj tak mohl být nastavený vždycky). */
  function applyMachineSetup(S, exerciseId, note, now) {
    const at = Number.isFinite(now) ? now : Date.now();
    const next = normalizeSetupNote(note);
    const prev = machineSetupOf(S, exerciseId);
    if (prev.note === next) return { changed: false, previous: prev.note, current: next, at: prev.updatedAt };
    S.repapexCoach = S.repapexCoach || {};
    S.repapexCoach.machineSetup = S.repapexCoach.machineSetup || {};
    const history = [...prev.history, { at, from: prev.note, to: next }].slice(-20);
    S.repapexCoach.machineSetup[exerciseId] = { note: next, updatedAt: at, history };
    return { changed: true, previous: prev.note, current: next, at };
  }
  function setupChangeTimesOf(S, exerciseId) {
    return machineSetupOf(S, exerciseId).history
      .filter((h) => normalizeSetupNote(h.from) !== '' && normalizeSetupNote(h.from) !== normalizeSetupNote(h.to))
      .map((h) => h.at)
      .sort((a, b) => a - b);
  }
  /* Poznámka platná v čase ts podle historie; null = nevíme. */
  function setupAtTime(S, exerciseId, ts) {
    const setup = machineSetupOf(S, exerciseId);
    if (!setup.history.length) {
      return setup.note && setup.updatedAt !== null && setup.updatedAt <= ts ? setup.note : null;
    }
    let note = normalizeSetupNote(setup.history[0].from);
    for (const h of setup.history) {
      if (h.at <= ts) note = normalizeSetupNote(h.to);
      else break;
    }
    return note;
  }

  /* Řádky kontextu série pro tréninkovou obrazovku: u každé pracovní
   * série cíl z předpisu, minulý výkon stejného typu a dnešní RIR. */
  function setContextRows(S, entry, opts) {
    opts = opts || {};
    const unit = (S && S.unit) === 'lb' ? 'lb' : 'kg';
    const ctx = opts.config || opts.hybridMeta || opts.prescription
      ? opts : routineContextOf(S, entry);
    const types = entrySetTypes(entry, ctx);
    const sets = (entry && entry.sets) || [];
    const workParents = sets.map((s, i) => i)
      .filter((i) => sets[i] && !isWarmup(sets[i]) && !sets[i].rpMini);
    const weightOfSet = (s) => {
      const raw = s && s.sides
        ? Math.max(num(s.sides.L && s.sides.L.w) ?? 0, num(s.sides.R && s.sides.R.w) ?? 0)
        : num(s && s.w);
      return raw !== null && raw > 0 ? raw : null;
    };
    const repsRange = (s, workIdx) => {
      let min = num(s && s.pdfRepsMin), max = num(s && s.pdfRepsMax);
      if (min === null && max === null) {
        const t = num(s && s.targetReps);
        if (t !== null) { min = t; max = t; }
      }
      if (min === null && max === null && ctx.prescription && Array.isArray(ctx.prescription.rows)) {
        const row = ctx.prescription.rows[s && s.pdfRow];
        if (row) { min = num(row.repsMin); max = num(row.repsMax); }
      }
      if (min === null && max === null && ctx.hybridMeta && Array.isArray(ctx.hybridMeta.sets)) {
        const ms = ctx.hybridMeta.sets[workIdx];
        if (ms) { min = num(ms.min); max = num(ms.max); }
      }
      if (min === null && max === null && entry && entry.target) {
        min = num(entry.target.repsMin); max = num(entry.target.reps);
      }
      if (min !== null && max === null) max = min;
      if (max !== null && min === null) min = max;
      return { min, max };
    };
    const topTargetWeight = (() => {
      const topIdx = types.findIndex((t) => t.type === 'top');
      const idx = topIdx >= 0 ? topIdx : workParents[0];
      return idx !== undefined && idx >= 0 ? weightOfSet(sets[idx]) : null;
    })();
    const fmtW = (w) => (w === null || w === undefined ? '—' : fmtCs(round1(w)));
    return workParents.map((setIndex, workIdx) => {
      const set = sets[setIndex];
      const t = types[setIndex];
      const range = repsRange(set, workIdx);
      let targetWeight = weightOfSet(set);
      if (targetWeight === null && ctx.prescription && Array.isArray(ctx.prescription.rows)) {
        const row = ctx.prescription.rows[set.pdfRow];
        targetWeight = row ? num(row.weight) : null;
        if ((targetWeight === null || targetWeight <= 0) && row && topTargetWeight) {
          const f = num(row.weightFromTopSetFactor);
          if (f !== null && f > 0 && f < 1) targetWeight = roundStep(topTargetWeight * f, unit === 'lb' ? 1 : 0.5);
        }
      }
      if (targetWeight !== null && targetWeight <= 0) targetWeight = null;
      const repsTxt = range.min === null ? '—'
        : range.min === range.max ? String(range.min) : range.min + '–' + range.max;
      const last = entry && entry.id
        ? lastPerformanceOfType(S, entry.id, t.type, t.ordinal, { names: [entry.name, entry.originalName] }) : null;
      const lastWeight = last
        ? round1(unit === 'lb' ? last.weightKg / LB : last.weightKg) : null;
      /* Zvolené RIR je skalár v set.rir; cíl z předpisu je set.pdfRir,
       * případně řádek předpisu, případně starý zápis cíle polem
       * v set.rir. Cíl se ukazuje jako nápověda, dokud uživatel
       * nezvolí vlastní hodnotu, a nikdy se za volbu nevydává. */
      const rir = Array.isArray(set.rir) ? null : num(set.rir);
      const prescRow = ctx.prescription && Array.isArray(ctx.prescription.rows)
        ? ctx.prescription.rows[set.pdfRow] : null;
      const targetRaw = set.pdfRir !== null && set.pdfRir !== undefined ? set.pdfRir
        : Array.isArray(set.rir) ? set.rir
          : prescRow ? prescRow.rir : null;
      const targetVals = (Array.isArray(targetRaw) ? targetRaw : [targetRaw])
        .map((v) => (Array.isArray(v) ? null : num(v)))
        .filter((v) => v !== null && v >= 0 && v <= 10);
      const targetRir = targetVals.length
        ? [Math.min(...targetVals), Math.max(...targetVals)] : null;
      return {
        setIndex, type: t.type, typeLabel: SET_TYPE_LABELS[t.type], ordinal: t.ordinal,
        target: { weight: targetWeight, repsMin: range.min, repsMax: range.max, unit },
        targetText: 'Cíl ' + fmtW(targetWeight) + '×' + repsTxt,
        last,
        lastText: last
          ? 'Minule ' + fmtW(lastWeight) + '×' + last.reps
            + (last.rir !== null && last.rir !== undefined ? ' · RIR ' + last.rir : '')
          : 'Minule —',
        rir: rir !== null && rir >= 0 ? rir : null,
        targetRir,
        done: set.sides
          ? !!(set.sides.L && set.sides.L.done === true && set.sides.R && set.sides.R.done === true)
          : set.done === true,
      };
    });
  }

  /* Mapa tvrdých sérií + regenerace za 7/14 dní. Tvrdé série se
   * započítávají stejně jako objem (přímé 1,0, nepřímé 0,5, RP
   * složené do rodiče), jen se počítají tvrdé skupiny místo všech
   * pracovních. Regenerace je z balíčku B. */
  function hardSetsByMuscle(S, opts) {
    opts = opts || {};
    const now = opts.now ?? Date.now();
    const hardLoads = recoveryCollectLoads(S, {
      ...opts, _countSets: (entry, unit) => hardGroupsOfEntry(entry, unit, routineContextOf(S, entry)),
    });
    const workLoads = opts._loads || recoveryCollectLoads(S, opts);
    const recovery = recoveryByMuscle(S, { ...opts, now, _loads: workLoads });
    const windowOf = (days) => {
      const groups = RECOVERY_GROUPS.map((g) => {
        const inWin = (loads) => (loads[g.id] || [])
          .filter((l) => l.ts > now - days * DAY && l.ts <= now);
        const hard = inWin(hardLoads), work = inWin(workLoads);
        const sum = (list, f) => list.reduce((x, l) => x + f(l), 0);
        const directHard = sum(hard, (l) => l.directSets);
        const indirectHard = sum(hard, (l) => l.indirectSets);
        const rec = recovery.byGroup[g.id];
        return {
          groupId: g.id, name: g.name,
          hardSets: round1(directHard + 0.5 * indirectHard),
          directHard, indirectHard,
          workingSets: round1(sum(work, (l) => l.directSets + 0.5 * l.indirectSets)),
          recoveryPct: rec && rec.lastLoadTs ? rec.pct : null,
          recoveryLabel: rec ? rec.statusLabel : null,
        };
      });
      const byGroup = {};
      for (const g of groups) byGroup[g.groupId] = g;
      return {
        days, groups, byGroup,
        totalHard: round1(groups.reduce((x, g) => x + g.directHard, 0)),
      };
    };
    return {
      generatedAt: new Date(now).toISOString(),
      windows: { 7: windowOf(7), 14: windowOf(14) },
      recovery,
      definition: 'Tvrdá série = RIR 0–2, RPE 8+, selhání, rest-pause nebo top set. '
        + 'Prostá série bez zapsaného RIR se jako tvrdá nepočítá.',
    };
  }

  /* ---- Export / import po sériích (CSV) + JSON záloha ----
   * CSV: středník (český Excel), desetinná čárka, BOM. Import umí
   * i čárku jako oddělovač a desetinnou tečku. Exportují se jen
   * dokončené série (historie); jednostranná série = dva řádky L/R. */
  const CSV_COLUMNS = ['date', 'workout_id', 'exercise_id', 'exercise_name',
    'entry_index', 'set_index', 'set_type', 'side', 'weight', 'unit', 'reps', 'rir',
    'rp_of', 'rp_index', 'machine_setup'];
  const CSV_SET_TYPES = ['warmup', 'top', 'backoff', 'rest-pause', 'rest-pause-mini', 'working'];

  function historySetRows(S, opts) {
    opts = opts || {};
    const unit = (S && S.unit) === 'lb' ? 'lb' : 'kg';
    const nameOf = typeof opts.nameOf === 'function'
      ? opts.nameOf
      : (id) => exerciseInfo(S, opts, id).name;
    const rows = [];
    const workouts = ((S && S.workouts) || [])
      .map((w) => ({ w, ts: workoutTs(w) }))
      .filter((x) => x.ts !== null && !(S.active && x.w.id === S.active.id))
      .sort((a, b) => a.ts - b.ts);
    for (const { w, ts } of workouts) {
      const date = w.d || new Date(ts).toISOString().slice(0, 10);
      const entrySeen = {};
      for (const e of w.entries || []) {
        if (!e || !e.id) continue;
        // Opakovaný cvik v jednom tréninku: bez pořadí záznamu by se
        // jeho série při importu slily do prvního záznamu / duplicit.
        const entryIndex = entrySeen[e.id] || 0;
        entrySeen[e.id] = entryIndex + 1;
        const types = entrySetTypes(e, routineContextOf(S, e));
        const setup = typeof e.machineSetup === 'string'
          ? e.machineSetup : (setupAtTime(S, e.id, ts) || '');
        (e.sets || []).forEach((s, i) => {
          if (!s) return;
          const base = {
            date, workoutId: w.id || '', exerciseId: e.id,
            exerciseName: nameOf(e.id), entryIndex, setIndex: i,
            setType: types[i] ? types[i].type : 'working',
            unit, rir: num(s.rir),
            rpOf: s.rpMini ? rpParentOf(e.sets, i) : null,
            rpIndex: s.rpMini ? (s.rpIndex || 1) : null,
            machineSetup: setup,
          };
          if (s.sides) {
            for (const side of ['L', 'R']) {
              const part = s.sides[side];
              if (!part || part.done !== true) continue;
              const reps = num(part.r);
              if (reps === null || reps <= 0) continue;
              rows.push({ ...base, side, weight: num(part.w) ?? 0, reps });
            }
          } else if (s.done === true) {
            const reps = num(s.r);
            if (reps === null || reps <= 0) return;
            rows.push({ ...base, side: '', weight: num(s.w) ?? 0, reps });
          }
        });
      }
    }
    return rows;
  }

  function csvEscape(value) {
    const s = String(value ?? '');
    return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  const csvNum = (v) => (v === null || v === undefined || v === ''
    ? '' : String(round1(Number(v) * 10) / 10).replace('.', ','));

  function buildSetsCsv(S, opts) {
    const rows = historySetRows(S, opts);
    const lines = [CSV_COLUMNS.join(';')];
    for (const r of rows) {
      lines.push([
        r.date, r.workoutId, r.exerciseId, r.exerciseName, r.entryIndex || 0, r.setIndex,
        r.setType, r.side, csvNum(r.weight), r.unit, r.reps,
        r.rir === null || r.rir === undefined ? '' : csvNum(r.rir),
        r.rpOf === null || r.rpOf === undefined ? '' : r.rpOf,
        r.rpIndex === null || r.rpIndex === undefined ? '' : r.rpIndex,
        r.machineSetup,
      ].map(csvEscape).join(';'));
    }
    const now = (opts && Number.isFinite(opts.now)) ? opts.now : Date.now();
    const d = new Date(now);
    const pad = (n) => String(n).padStart(2, '0');
    const filename = 'repapex-serie-' + d.getFullYear() + '-' + pad(d.getMonth() + 1)
      + '-' + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + '.csv';
    return { filename, text: '\ufeff' + lines.join('\r\n') + '\r\n', rows: rows.length };
  }

  /* CSV parser s uvozovkami; oddělovač podle hlavičky (; nebo ,). */
  function parseCsvText(text) {
    const src = String(text ?? '').replace(/^\ufeff/, '');
    const firstLine = src.split(/\r?\n/, 1)[0] || '';
    const delim = firstLine.includes(';') ? ';' : ',';
    const table = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) {
        if (ch === '"') {
          if (src[i + 1] === '"') { field += '"'; i++; }
          else quoted = false;
        } else field += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === delim) { row.push(field); field = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && src[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.some((c) => c.trim() !== '')) table.push(row);
        row = [];
      } else field += ch;
    }
    row.push(field);
    if (row.some((c) => c.trim() !== '')) table.push(row);
    return table;
  }

  function parseSetsCsv(text) {
    const table = parseCsvText(text);
    const errors = [];
    if (!table.length) return { rows: [], errors: [{ line: 1, message: 'Soubor je prázdný.' }] };
    const header = table[0].map((h) => h.trim().toLowerCase());
    const col = {};
    for (const name of CSV_COLUMNS) col[name] = header.indexOf(name);
    for (const required of ['date', 'exercise_id', 'set_index', 'set_type', 'weight', 'reps']) {
      if (col[required] < 0) errors.push({ line: 1, message: 'Chybí sloupec ' + required + '.' });
    }
    if (errors.length) return { rows: [], errors };
    const get = (cells, name) => (col[name] >= 0 ? String(cells[col[name]] ?? '').trim() : '');
    const rows = [];
    table.slice(1).forEach((cells, k) => {
      const line = k + 2;
      const date = get(cells, 'date');
      const exerciseId = get(cells, 'exercise_id');
      const entryIndexRaw = get(cells, 'entry_index');
      const entryIndex = entryIndexRaw === '' ? 0 : num(entryIndexRaw);
      const setIndex = num(get(cells, 'set_index'));
      const setType = get(cells, 'set_type').toLowerCase();
      const side = get(cells, 'side').toUpperCase();
      const weight = num(get(cells, 'weight'));
      const reps = num(get(cells, 'reps'));
      const rirRaw = get(cells, 'rir');
      const rir = rirRaw === '' ? null : num(rirRaw);
      const unitRaw = get(cells, 'unit').toLowerCase();
      const problems = [];
      // Neplatné datum (2026-13-40) nesmí shodit parser:
      // toISOString() na Invalid Date hází RangeError.
      const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? new Date(date + 'T12:00:00') : null;
      const dateOk = !!parsedDate && !isNaN(parsedDate)
        && parsedDate.toISOString().slice(0, 10) === date;
      if (!dateOk) {
        problems.push('neplatné datum „' + date + '“');
      }
      if (entryIndex === null || !Number.isInteger(entryIndex) || entryIndex < 0 || entryIndex > 99) {
        problems.push('neplatné entry_index');
      }
      if (!exerciseId) problems.push('chybí exercise_id');
      if (setIndex === null || !Number.isInteger(setIndex) || setIndex < 0 || setIndex > 99) {
        problems.push('neplatné set_index');
      }
      if (!CSV_SET_TYPES.includes(setType)) problems.push('neznámý set_type „' + setType + '“');
      if (side !== '' && side !== 'L' && side !== 'R') problems.push('neplatná strana „' + side + '“');
      if (weight === null || weight < 0 || weight > 2000) problems.push('neplatná váha');
      if (reps === null || !Number.isInteger(reps) || reps <= 0 || reps > 999) {
        problems.push('neplatný počet opakování');
      }
      if (rirRaw !== '' && (rir === null || rir < 0 || rir > 10)) problems.push('neplatné RIR');
      if (unitRaw !== '' && unitRaw !== 'kg' && unitRaw !== 'lb') problems.push('neznámá jednotka');
      if (problems.length) {
        errors.push({ line, message: problems.join('; ') });
        return;
      }
      rows.push({
        line, date,
        workoutId: get(cells, 'workout_id'),
        exerciseId,
        exerciseName: get(cells, 'exercise_name'),
        entryIndex, setIndex, setType, side, weight,
        unit: unitRaw || 'kg', reps, rir,
        rpOf: get(cells, 'rp_of') === '' ? null : num(get(cells, 'rp_of')),
        rpIndex: get(cells, 'rp_index') === '' ? null : num(get(cells, 'rp_index')),
        machineSetup: normalizeSetupNote(get(cells, 'machine_setup')),
      });
    });
    return { rows, errors };
  }

  const rowWeightKg = (r) => (r.unit === 'lb' ? r.weight * LB : r.weight);
  const rowSignature = (date, exerciseId, entryIndex, setIndex, side, weightKg, reps) =>
    [date, exerciseId, entryIndex || 0, setIndex, side || '', round1(weightKg), reps].join('|');

  /* Náhled importu: co přibude, co jsou duplicity, co konflikty.
   * Nic nemění. Duplicita = stejné datum/cvik/index/strana/váha/
   * opakování už v historii je. Konflikt = workout_id existuje a
   * slot série drží jiný výkon — nikdy se nepřepisuje. */
  function planCsvImport(S, parsed) {
    const rows = (parsed && parsed.rows) || [];
    const existingSigs = new Set();
    const workoutById = new Map();
    for (const w of (S && S.workouts) || []) {
      if (!w) continue;
      if (w.id) workoutById.set(String(w.id), w);
      const ts = workoutTs(w);
      const date = w.d || (ts ? new Date(ts).toISOString().slice(0, 10) : '');
      const entrySeen = {};
      for (const e of w.entries || []) {
        const entryIndex = e && e.id ? (entrySeen[e.id] || 0) : 0;
        if (e && e.id) entrySeen[e.id] = entryIndex + 1;
        (e && e.sets || []).forEach((s, i) => {
          if (!s) return;
          const add = (side, part) => {
            if (!part || part.done !== true) return;
            const reps = num(part.r);
            if (reps === null || reps <= 0) return;
            existingSigs.add(rowSignature(date, e.id, entryIndex, i, side,
              kgOf(part.w, S && S.unit) ?? 0, reps));
          };
          if (s.sides) { add('L', s.sides.L); add('R', s.sides.R); }
          else add('', s);
        });
      }
    }
    let duplicates = 0, conflicts = 0;
    const fresh = [];
    const seenFresh = new Set();
    for (const r of rows) {
      const sig = rowSignature(r.date, r.exerciseId, r.entryIndex, r.setIndex, r.side, rowWeightKg(r), r.reps);
      if (existingSigs.has(sig) || seenFresh.has(sig)) { duplicates++; continue; }
      const existingWorkout = r.workoutId ? workoutById.get(String(r.workoutId)) : null;
      if (existingWorkout) {
        const entry = (existingWorkout.entries || [])
          .filter((e) => e && e.id === r.exerciseId)[r.entryIndex || 0];
        const slot = entry && (entry.sets || [])[r.setIndex];
        const slotPart = slot && (r.side ? slot.sides && slot.sides[r.side] : slot);
        if (slotPart && slotPart.done === true && num(slotPart.r) > 0) { conflicts++; continue; }
      }
      seenFresh.add(sig);
      fresh.push(r);
    }
    const newWorkoutIds = new Set(fresh
      .map((r) => r.workoutId || 'csv-' + r.date)
      .filter((id) => !workoutById.has(String(id))));
    const dates = rows.map((r) => r.date).sort();
    return {
      totalRows: rows.length,
      errors: (parsed && parsed.errors) || [],
      fresh, newSets: fresh.length, duplicates, conflicts,
      newWorkouts: newWorkoutIds.size,
      exercises: [...new Set(rows.map((r) => r.exerciseName || r.exerciseId))],
      dateFrom: dates[0] || null, dateTo: dates[dates.length - 1] || null,
    };
  }

  /* Import se provede jen s confirm:true a jen do předaného draftu;
   * bez potvrzení vrací jen náhled a data nemění. */
  function applyCsvImport(S, parsed, opts) {
    const plan = planCsvImport(S, parsed);
    if (!opts || opts.confirm !== true) return { applied: false, ...plan, fresh: undefined };
    const unit = (S && S.unit) === 'lb' ? 'lb' : 'kg';
    const toDisplay = (r) => {
      const kg = rowWeightKg(r);
      const v = unit === 'lb' ? kg / LB : kg;
      return Math.round(v * 100) / 100;
    };
    S.workouts = S.workouts || [];
    const byId = new Map(S.workouts.filter((w) => w && w.id).map((w) => [String(w.id), w]));
    let addedWorkouts = 0;
    for (const r of plan.fresh) {
      const wid = r.workoutId || 'csv-' + r.date;
      let workout = byId.get(String(wid));
      if (!workout) {
        workout = {
          id: wid, d: r.date, start: Date.parse(r.date + 'T12:00:00'),
          name: 'Import CSV', entries: [],
        };
        S.workouts.push(workout);
        byId.set(String(wid), workout);
        addedWorkouts++;
      }
      let entry = (workout.entries || [])
        .filter((e) => e && e.id === r.exerciseId)[r.entryIndex || 0];
      if (!entry) {
        entry = { id: r.exerciseId, rid: 'csv-import', sets: [] };
        workout.entries.push(entry);
      }
      if (r.machineSetup && !entry.machineSetup) entry.machineSetup = r.machineSetup;
      while (entry.sets.length <= r.setIndex) entry.sets.push({ w: 0, r: '', done: false });
      let set = entry.sets[r.setIndex];
      if (!set || typeof set !== 'object') { set = { w: 0, r: '', done: false }; entry.sets[r.setIndex] = set; }
      if (r.setType === 'warmup') { set.warmup = true; set.phase = 'warmup'; }
      if (r.setType === 'top' || r.setType === 'backoff') { set.role = r.setType; set.pdfRole = r.setType; }
      if (r.setType === 'rest-pause-mini') {
        set.rpMini = true;
        if (Number.isInteger(r.rpOf)) set.rpOf = r.rpOf;
        set.rpIndex = Number.isInteger(r.rpIndex) ? r.rpIndex : 1;
      }
      if (r.setType === 'rest-pause' && !set.restPauseCount) set.restPauseCount = 1;
      if (r.rir !== null && r.rir !== undefined) set.rir = r.rir;
      if (r.side) {
        set.sides = set.sides || {};
        set.sides[r.side] = { w: toDisplay(r), r: r.reps, done: true };
        set.done = !!(set.sides.L && set.sides.L.done && set.sides.R && set.sides.R.done);
      } else {
        set.w = toDisplay(r);
        set.r = r.reps;
        set.done = true;
      }
    }
    S.workouts.sort((a, b) => (workoutTs(a) || 0) - (workoutTs(b) || 0));
    return {
      applied: true, addedSets: plan.fresh.length, addedWorkouts,
      duplicates: plan.duplicates, conflicts: plan.conflicts,
      errors: plan.errors, totalRows: plan.totalRows,
    };
  }

  /* Náhled + obnovení JSON zálohy (stejný formát jako export).
   * Obnovení přepíše celý stav, proto jen s confirm:true. */
  function planJsonImport(S, text) {
    const obj = parseBackupText(text);
    if (!obj) return { ok: false, error: 'Soubor není platná záloha RepApex Coach (chybí workouts/routines).' };
    // Prázdná záloha nesmí přepsat neprázdná data (typicky omylem
    // vybraný soubor z čerstvé instalace).
    const currentCount = ((S && S.workouts) || []).length + ((S && S.routines) || []).length;
    // Záloha jen s nastavením (sbalení bloků, vlastní cviky, plány)
    // je legitimní; blokuje se jen opravdu prázdná.
    const meaningful = (Array.isArray(obj.customEx) && obj.customEx.length > 0)
      || (Array.isArray(obj.bodyweight) && obj.bodyweight.length > 0)
      || Object.keys((obj.pdfPrograms && obj.pdfPrograms.customPlans) || {}).length > 0
      || (obj.repapexCoach && Object.keys(obj.repapexCoach)
        .some((k) => k !== 'snapshots' && k !== 'lastBackupAt'));
    if (!obj.workouts.length && !obj.routines.length && !meaningful && currentCount > 0) {
      return { ok: false, error: 'Záloha je prázdná (0 tréninků, 0 sestav) a současná data nejsou — obnova by je smazala, proto je odmítnutá.' };
    }
    return {
      ok: true,
      workouts: obj.workouts.length,
      routines: obj.routines.length,
      currentWorkouts: ((S && S.workouts) || []).length,
      currentRoutines: ((S && S.routines) || []).length,
      unit: obj.unit || null,
    };
  }
  function applyJsonImport(S, text, opts) {
    const plan = planJsonImport(S, text);
    if (!plan.ok) return { applied: false, ...plan };
    if (!opts || opts.confirm !== true) return { applied: false, ...plan };
    const obj = parseBackupText(text);
    for (const key of Object.keys(S)) delete S[key];
    Object.assign(S, JSON.parse(JSON.stringify(obj)));
    return { applied: true, ...plan };
  }

  return {
    analyzeCoach, exerciseSessions, exerciseIds, collectSessionsByExercise, prescriptionsByExercise, classify, trendOf, adjustMetaForSwap,
    readiness, readinessBand, warmupAutoregulation, smartRest,
    fatigueSignals, findAlternatives, prescriptionOf, epley, setPerformance,
    e1rmSeries, performedGroups, topSetOfEntry, baselineSegment,
    applyCoachRecommendation, techniqueOf, hasBackoff, stripHelperFields, coachSettings,
    stagnationThresholds, STAGNATION_NORMAL, STAGNATION_CALM,
    plannedVolume, plannedWeeklyFromPlan, plannedWeeklyFromRoutines, milestoneDeltaKg,
    /* Balíček B exports */
    RECOVERY_GROUPS, LANDMARK_BANDS,
    recoveryMuscleKey, recoveryResolveMuscles, recoveryGroupWeights, recoveryWorkingSets,
    recoveryCollectLoads, recoveryNeededHours, recoveryForGroup, recoveryByMuscle, recoveryExerciseHint,
    landmarkStatus, landmarkWeekly,
    predictLinearFit, predictExercise,
    backupFilename, buildBackup, isValidBackup, parseBackupText, backupAgeDays, backupStale,
    /* Styly + balíček I exports */
    styleContextOf, beatTheLogbook, repRangePRs, collectSetsByExercise,
    pushSnapshot, restoreSnapshot, failureBudgetOf,
    /* Balíček E exports */
    SET_TYPE_LABELS, routineContextOf, entrySetTypes, typedGroups, isHardGroup,
    hardGroupsOfEntry, lastPerformanceOfType, typeHistory, typeHistoryAll, bestHistoricalByType,
    normalizeSetupNote, machineSetupOf, applyMachineSetup, setupChangeTimesOf,
    setupAtTime, setContextRows, hardSetsByMuscle,
    CSV_COLUMNS, historySetRows, buildSetsCsv, parseSetsCsv, planCsvImport,
    applyCsvImport, planJsonImport, applyJsonImport,
    _internals: { num, kgOf, workoutTs, recentText },
  };
});
