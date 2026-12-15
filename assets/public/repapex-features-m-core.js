/* RepApex Coach — balíček M (v1.4.72): funkce z konkurence, čisté jádro.
 *
 * Bez DOM. V prohlížeči global RepApexFeaturesM, v Node module.exports,
 * takže stejný kód pokrývají testy (audit/tests-m).
 *
 * Obsah:
 *  - měsíční report (monthlyReport + shareText),
 *  - radar svalů nad landmarky kouče (radarData),
 *  - foto nastavení stroje (validace, limit, aditivní zápis/mazání),
 *  - automatický přechod na další cvik (nextExerciseDecision),
 *  - sekundární časovač (čistý stav stopky/odpočet).
 *
 * Počítání sérií NEPŘEPISUJE: pracovní/tvrdé skupiny, top série i
 * landmarky bere z repapex-coach-core.js (opts.core), aby všechny
 * obrazovky mluvily o stejných číslech (RP minisérie složené do
 * rodiče, zahřívací a nedokončené série se nepočítají, tvrdá série =
 * RIR 0–2 / RPE 8+ / selhání / rest-pause / top set).
 *
 * Datové změny jen aditivní:
 *  - S.repapexCoach.machineSetup[id].photo (+ photoUpdatedAt) — foto
 *    nastavení stroje jako data URL s limitem velikosti,
 *  - S.repapexCoach.machinePhoto[id] — zrcadlo fotky. Textové
 *    nastavení přepisují starší vrstvy celým objektem
 *    {note, updatedAt, history} (HUD i applyMachineSetup v jádru
 *    kouče), takže bez zrcadla by úprava poznámky fotku smazala.
 *    photoOf() čte obě místa, rehydrateMachinePhoto() fotku do
 *    machineSetup vrátí. Starý stav bez těchto polí funguje beze změny.
 *  - S.repapexCoach.settings.autoAdvanceNext (chybí = zapnuto, stejně
 *    jako ostatní nastavení kouče),
 *  - S.repapexCoach.featuresM.timerPresetSec (poslední předvolba
 *    sekundárního časovače).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RepApexFeaturesM = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DAY = 86400000;
  const round1 = (n) => Math.round(n * 10) / 10;
  const pad2 = (n) => String(n).padStart(2, '0');

  function workoutTs(w) {
    if (!w) return null;
    if (typeof w.start === 'number' && w.start > 0) return w.start;
    if (typeof w.d === 'string') {
      const t = Date.parse(w.d + 'T12:00:00');
      if (Number.isFinite(t)) return t;
    }
    return null;
  }
  const isoOfTs = (ts) => {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  };

  /* ================= Měsíční report ================= */

  const MONTHS_CS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen',
    'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];

  function parseMonth(month, now) {
    const m = /^(\d{4})-(\d{2})$/.exec(String(month || ''));
    if (m) {
      const y = Number(m[1]), mo = Number(m[2]);
      if (mo >= 1 && mo <= 12) return { year: y, month: mo };
    }
    const d = new Date(Number.isFinite(now) ? now : Date.now());
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  }

  /* Souhrn jednoho kalendářního měsíce.
   * opts: {core (povinné), now, month 'YYYY-MM', nameOf(id)->jméno}
   * Trénink = uložený trénink aspoň s jednou dokončenou pracovní
   * skupinou; aktivní (rozpracovaný) trénink se nepočítá, stejně
   * jako v kouči. PR = top série cviku, která překoná dosavadní
   * maximum e1RM cviku z předchozích tréninků (první záznam cviku
   * PR není, je to základna). Objem = Σ váha×opakování dokončených
   * pracovních sérií vč. RP minisérií; jednostranná série se počítá
   * slabší stranou (setPerformance jádra), stejně jako objem
   * v exerciseSessions. */
  function monthlyReport(S, opts) {
    opts = opts || {};
    const core = opts.core;
    if (!core || typeof core.performedGroups !== 'function') {
      throw new Error('monthlyReport potřebuje jádro kouče (opts.core).');
    }
    const now = Number.isFinite(opts.now) ? opts.now : Date.now();
    const { year, month } = parseMonth(opts.month, now);
    const monthKey = year + '-' + pad2(month);
    const from = new Date(year, month - 1, 1).getTime();
    const to = new Date(year, month, 1).getTime(); // výlučně
    const daysInMonth = new Date(year, month, 0).getDate();
    const isCurrentMonth = now >= from && now < to;
    const elapsedDays = isCurrentMonth
      ? Math.min(daysInMonth, new Date(now).getDate()) : daysInMonth;
    const unit = (S && S.unit) === 'lb' ? 'lb' : 'kg';
    const nameOf = typeof opts.nameOf === 'function' ? opts.nameOf : (id) => id;

    const workouts = ((S && S.workouts) || [])
      .map((w) => ({ w, ts: workoutTs(w) }))
      .filter((x) => x.ts !== null && !(S.active && x.w.id === S.active.id))
      .sort((a, b) => a.ts - b.ts);

    let trainings = 0, workingSets = 0, hardSets = 0, volumeKg = 0;
    const trainingDates = new Set();
    const prs = [];
    const bestBefore = new Map(); // exerciseId -> nejlepší e1RM před měsícem / průběžně
    const inMonth = new Map(); // exerciseId -> {first,last,sessions,sets}
    let lastTrainingDate = null;

    for (const { w, ts } of workouts) {
      const inRange = ts >= from && ts < to;
      let workoutSets = 0;
      for (const e of w.entries || []) {
        if (!e || !e.id) continue;
        const groups = core.performedGroups(e, unit);
        if (!groups.length) continue;
        const top = groups.reduce((a, b) => (b.e1rm > a.e1rm ? b : a));
        if (!inRange) {
          if (ts < from) {
            const prev = bestBefore.get(e.id);
            if (prev === undefined || top.e1rm > prev) bestBefore.set(e.id, top.e1rm);
          }
          continue;
        }
        workoutSets += groups.length;
        workingSets += groups.length;
        hardSets += core.hardGroupsOfEntry(e, unit, core.routineContextOf(S, e));
        for (const s of e.sets || []) {
          if (!s || s.warmup === true || s.phase === 'warmup') continue;
          const p = core.setPerformance(s, unit);
          if (p) volumeKg += p.weightKg * p.reps;
        }
        const prevBest = bestBefore.get(e.id);
        if (prevBest !== undefined && top.e1rm > prevBest + 0.05) {
          prs.push({
            exerciseId: e.id, name: nameOf(e.id),
            date: w.d || isoOfTs(ts),
            weightKg: round1(top.weightKg), reps: top.reps,
            e1rm: round1(top.e1rm), prevE1rm: round1(prevBest),
          });
        }
        if (prevBest === undefined || top.e1rm > prevBest) bestBefore.set(e.id, top.e1rm);
        const rec = inMonth.get(e.id) || {
          exerciseId: e.id, name: nameOf(e.id), sessions: 0, sets: 0,
          firstE1rm: top.e1rm, lastE1rm: top.e1rm,
          baseE1rm: prevBest === undefined ? null : prevBest,
          lastWeightKg: round1(top.weightKg), lastReps: top.reps,
        };
        rec.sessions += 1;
        rec.sets += groups.length;
        rec.lastE1rm = top.e1rm;
        rec.lastWeightKg = round1(top.weightKg);
        rec.lastReps = top.reps;
        inMonth.set(e.id, rec);
      }
      if (inRange && workoutSets > 0) {
        trainings += 1;
        trainingDates.add(w.d || isoOfTs(ts));
        lastTrainingDate = w.d || isoOfTs(ts);
      }
    }

    /* Nejlepší pokrok: poslední top e1RM měsíce proti základně —
     * maximu před měsícem, jinak prvnímu výkonu měsíce. Jedna
     * session bez historie pokrok netvrdí. */
    let bestProgress = null;
    for (const rec of inMonth.values()) {
      const base = rec.baseE1rm !== null ? rec.baseE1rm
        : (rec.sessions >= 2 ? rec.firstE1rm : null);
      if (base === null || base <= 0) continue;
      const delta = rec.lastE1rm - base;
      if (delta <= 0.05) continue;
      const cand = {
        exerciseId: rec.exerciseId, name: rec.name,
        fromE1rm: round1(base), toE1rm: round1(rec.lastE1rm),
        deltaKg: round1(delta), deltaPct: round1((100 * delta) / base),
        weightKg: rec.lastWeightKg, reps: rec.lastReps,
        sessions: rec.sessions,
      };
      if (!bestProgress || cand.deltaKg > bestProgress.deltaKg) bestProgress = cand;
    }

    const dates = [...trainingDates].sort();
    let longestGapDays = null;
    for (let i = 1; i < dates.length; i++) {
      const gap = Math.round((Date.parse(dates[i] + 'T12:00:00')
        - Date.parse(dates[i - 1] + 'T12:00:00')) / DAY);
      if (longestGapDays === null || gap > longestGapDays) longestGapDays = gap;
    }
    const topExercise = [...inMonth.values()]
      .sort((a, b) => b.sets - a.sets || a.name.localeCompare(b.name, 'cs'))[0] || null;

    return {
      month: monthKey,
      monthLabel: MONTHS_CS[month - 1] + ' ' + year,
      isCurrentMonth, daysInMonth, elapsedDays,
      trainings,
      trainingDays: dates.length,
      workingSets, hardSets,
      volumeKg: Math.round(volumeKg),
      prCount: prs.length,
      prs,
      bestProgress,
      regularity: {
        perWeek: elapsedDays > 0 ? round1(trainings / (elapsedDays / 7)) : 0,
        longestGapDays,
        lastTrainingDate,
      },
      topExercise: topExercise
        ? { exerciseId: topExercise.exerciseId, name: topExercise.name, sets: topExercise.sets }
        : null,
      exercises: inMonth.size,
    };
  }

  const fmtCs = (n) => Number(n).toLocaleString('cs-CZ', { maximumFractionDigits: 1 });
  const plural = (n, one, few, many) => (n === 1 ? one : (n >= 2 && n <= 4 ? few : many));

  /* Sdílitelný text reportu (navigator.share / schránka). */
  function shareText(report) {
    if (!report) return '';
    const lines = ['RepApex Coach — ' + report.monthLabel];
    if (!report.trainings) {
      lines.push('Zatím žádný uložený trénink.');
      return lines.join('\n');
    }
    lines.push(
      report.trainings + ' ' + plural(report.trainings, 'trénink', 'tréninky', 'tréninků')
      + ' · ' + report.workingSets + ' pracovních sérií ('
      + report.hardSets + ' tvrdých)',
      'Objem ' + fmtCs(report.volumeKg) + ' kg · '
      + fmtCs(report.regularity.perWeek) + ' tréninku týdně',
    );
    if (report.prCount) {
      lines.push('PR: ' + report.prs.map((p) =>
        p.name + ' ' + fmtCs(p.weightKg) + ' kg × ' + p.reps).join(', '));
    }
    if (report.bestProgress) {
      const b = report.bestProgress;
      lines.push('Největší pokrok: ' + b.name + ' e1RM '
        + fmtCs(b.fromE1rm) + ' → ' + fmtCs(b.toE1rm) + ' kg (+'
        + fmtCs(b.deltaKg) + ' kg)');
    }
    return lines.join('\n');
  }

  /* ================= Radar svalů ================= */

  /* Týdenní série na svalovou skupinu (posledních 7 dní, přímé 1,0 +
   * nepřímé 0,5, RP složené) proti landmarkům aktivního plánu —
   * data bere z core.landmarkWeekly, tady jen geometrie pro SVG.
   * Jedna společná škála pro všechny osy (scaleMax), jinak by radar
   * lhal o rovnováze. Souřadnice ve viewBoxu 0 0 100 100, střed
   * 50/50, poloměr 38; první osa nahoru, dál po směru hodin. */
  function radarData(S, opts) {
    opts = opts || {};
    const core = opts.core;
    if (!core || typeof core.landmarkWeekly !== 'function') {
      throw new Error('radarData potřebuje jádro kouče (opts.core).');
    }
    const lm = core.landmarkWeekly(S, {
      now: opts.now, library: opts.library, plan: opts.plan,
      priorities: opts.priorities,
    });
    const groups = lm.groups || [];
    const scaleMax = Math.max(4, ...groups.map((g) =>
      Math.max(g.sets || 0, g.opt || 0, g.max || 0))) * 1.1;
    const cx = 50, cy = 50, radius = 38;
    const point = (i, value) => {
      const angle = (-90 + (360 / Math.max(1, groups.length)) * i) * Math.PI / 180;
      const r = radius * Math.min(1, Math.max(0, (value || 0) / scaleMax));
      return {
        x: Math.round((cx + r * Math.cos(angle)) * 10) / 10,
        y: Math.round((cy + r * Math.sin(angle)) * 10) / 10,
      };
    };
    const axes = groups.map((g, i) => ({
      groupId: g.groupId, name: g.name,
      sets: g.sets, directSets: g.directSets, indirectSets: g.indirectSets,
      min: g.min, opt: g.opt, max: g.max,
      plannedSets: g.plannedSets, basis: g.basis,
      status: g.status, statusLabel: g.statusLabel, detail: g.detail,
      angleDeg: -90 + (360 / Math.max(1, groups.length)) * i,
      point: point(i, g.sets),
      targetPoint: point(i, g.opt),
      labelPoint: point(i, scaleMax * 1.16),
    }));
    const poly = (key) => axes.map((a) => a[key].x + ',' + a[key].y).join(' ');
    return {
      generatedAt: lm.generatedAt, windowDays: lm.windowDays,
      basis: lm.basis, plan: lm.plan,
      scaleMax: round1(scaleMax),
      axes,
      polygon: poly('point'),
      targetPolygon: poly('targetPoint'),
      hasData: axes.some((a) => a.sets > 0),
    };
  }

  /* ================= Foto nastavení stroje ================= */

  /* Limit jedné fotky: data URL max 120 000 znaků (~90 kB binárně).
   * Stav aplikace se ukládá jako jeden JSON (localStorage + zálohy +
   * snapshoty kopírují repapexCoach), takže fotka musí být malá;
   * UI zmenšuje na max 800 px a JPEG kvalitu snižuje, dokud se
   * nevejde. Celkový strop všech fotek 3 000 000 znaků (~2,25 MB)
   * chrání kvótu úložiště před zaplněním fotkami. */
  const PHOTO_MAX_CHARS = 120000;
  const PHOTO_TOTAL_MAX_CHARS = 3000000;
  const PHOTO_MAX_DIM = 800;

  function validatePhotoDataUrl(url) {
    if (typeof url !== 'string' || !url) return { ok: false, reason: 'prázdná fotka' };
    const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(url);
    if (!m) return { ok: false, reason: 'fotka není obrázek JPEG/PNG/WebP (data URL)' };
    if (url.length > PHOTO_MAX_CHARS) {
      return {
        ok: false, reason: 'fotka je po zmenšení pořád moc velká ('
          + Math.round(url.length / 1024) + ' kB, limit '
          + Math.round(PHOTO_MAX_CHARS / 1024) + ' kB)',
      };
    }
    return { ok: true, mime: 'image/' + m[1], chars: url.length, approxBytes: Math.floor(m[2].length * 3 / 4) };
  }

  /* Rozměry po zmenšení delší strany na maxDim (poměr stran drží,
   * nikdy nezvětšuje). */
  function scaledSize(width, height, maxDim) {
    const w = Number(width), h = Number(height);
    const cap = Number.isFinite(maxDim) && maxDim > 0 ? maxDim : PHOTO_MAX_DIM;
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
    const scale = Math.min(1, cap / Math.max(w, h));
    return {
      width: Math.max(1, Math.round(w * scale)),
      height: Math.max(1, Math.round(h * scale)),
      scaled: scale < 1,
    };
  }

  function rawSetup(S, exerciseId) {
    const raw = S && S.repapexCoach && S.repapexCoach.machineSetup
      && S.repapexCoach.machineSetup[exerciseId];
    if (!raw) return null;
    if (typeof raw === 'string') return { note: raw, updatedAt: null, history: [] };
    return typeof raw === 'object' ? raw : null;
  }
  function mirrorPhoto(S, exerciseId) {
    const raw = S && S.repapexCoach && S.repapexCoach.machinePhoto
      && S.repapexCoach.machinePhoto[exerciseId];
    if (!raw) return null;
    const url = typeof raw === 'string' ? raw : raw.photo;
    return validatePhotoDataUrl(url).ok ? url : null;
  }

  /* Fotka cviku: primárně machineSetup[id].photo, záložně zrcadlo
   * (když textové nastavení mezitím přepsalo celý objekt). */
  /* RepApex 3: fotky v IndexedDB (repapex-photo-store.js). Bez něj (testy, starý prohlížeč)
   * platí původní ukládání do stavu. */
  function photoStore() {
    const ps = typeof globalThis !== 'undefined' ? globalThis.RepApexPhotoStore : null;
    return ps && ps.available ? ps : null;
  }

  function photoOf(S, exerciseId) {
    const setup = rawSetup(S, exerciseId);
    if (setup && validatePhotoDataUrl(setup.photo).ok) return setup.photo;
    const ps = photoStore();
    const stored = ps && ps.get(exerciseId);
    if (stored && validatePhotoDataUrl(stored).ok) return stored;
    return mirrorPhoto(S, exerciseId);
  }

  function photoBudget(S) {
    const photos = (S && S.repapexCoach && S.repapexCoach.machinePhoto) || {};
    let count = 0, chars = 0;
    for (const raw of Object.values(photos)) {
      const url = typeof raw === 'string' ? raw : raw && raw.photo;
      if (typeof url === 'string' && url) { count += 1; chars += url.length; }
    }
    const ps = photoStore();
    if (ps) {
      const t = ps.totals();
      // Fotky mimo stav nezatěžují každé uložení, limit může být vyšší.
      return { count: count + t.count, chars: chars + t.chars, maxChars: PHOTO_TOTAL_MAX_CHARS * 10 };
    }
    return { count, chars, maxChars: PHOTO_TOTAL_MAX_CHARS };
  }

  /* Aditivní zápis fotky do předaného (draft) stavu. Poznámku,
   * historii ani updatedAt textového nastavení nemění. */
  function applyMachinePhoto(S, exerciseId, dataUrl, now) {
    const check = validatePhotoDataUrl(dataUrl);
    if (!check.ok) return { applied: false, error: check.reason };
    if (!S || !exerciseId) return { applied: false, error: 'chybí cvik' };
    const previous = photoOf(S, exerciseId);
    const budget = photoBudget(S);
    const nextChars = budget.chars - (previous ? previous.length : 0) + dataUrl.length;
    if (nextChars > budget.maxChars) {
      return {
        applied: false,
        error: 'fotky nastavení už zabírají moc místa (limit celkem cca '
          + Math.round(budget.maxChars * 3 / 4 / 1024 / 1024 * 10) / 10
          + ' MB) — smaž některou starší fotku',
      };
    }
    const at = Number.isFinite(now) ? now : Date.now();
    S.repapexCoach = S.repapexCoach || {};
    S.repapexCoach.machineSetup = S.repapexCoach.machineSetup || {};
    const prev = rawSetup(S, exerciseId) || { note: '', updatedAt: null, history: [] };
    const ps = photoStore();
    if (ps) {
      ps.put(exerciseId, dataUrl, at).catch((e) => console.warn('RepApex: zápis fotky', e));
      const { photo: _old, ...rest } = prev;
      S.repapexCoach.machineSetup[exerciseId] = { ...rest, photoUpdatedAt: at };
      if (S.repapexCoach.machinePhoto) delete S.repapexCoach.machinePhoto[exerciseId];
      return { applied: true, replaced: !!previous, chars: dataUrl.length, at };
    }
    S.repapexCoach.machineSetup[exerciseId] = {
      ...prev, photo: dataUrl, photoUpdatedAt: at,
    };
    S.repapexCoach.machinePhoto = S.repapexCoach.machinePhoto || {};
    S.repapexCoach.machinePhoto[exerciseId] = { photo: dataUrl, photoUpdatedAt: at };
    return { applied: true, replaced: !!previous, chars: dataUrl.length, at };
  }

  function removeMachinePhoto(S, exerciseId) {
    if (!S || !S.repapexCoach || !exerciseId) return { removed: false };
    let removed = false;
    const setup = rawSetup(S, exerciseId);
    if (setup && setup.photo) {
      const { photo, photoUpdatedAt, ...rest } = setup;
      S.repapexCoach.machineSetup[exerciseId] = rest;
      removed = true;
    }
    if (S.repapexCoach.machinePhoto && S.repapexCoach.machinePhoto[exerciseId]) {
      delete S.repapexCoach.machinePhoto[exerciseId];
      removed = true;
    }
    const ps = photoStore();
    if (ps && ps.del(exerciseId)) {
      removed = true;
      const cur = rawSetup(S, exerciseId);
      if (cur && 'photoUpdatedAt' in cur) {
        const { photoUpdatedAt, ...rest } = cur;
        S.repapexCoach.machineSetup[exerciseId] = rest;
      }
    }
    return { removed };
  }

  /* Vrátí fotku ze zrcadla do machineSetup, když ji přepis poznámky
   * smazal. Vrací true, jen když opravdu něco změnila (UI pak
   * commitne; další render už nic nemění, takže žádná smyčka). */
  function rehydrateMachinePhoto(S, exerciseId) {
    if (!S || !exerciseId) return false;
    const setup = rawSetup(S, exerciseId);
    if (setup && validatePhotoDataUrl(setup.photo).ok) return false;
    const ps = photoStore();
    if (ps && ps.has(exerciseId)) return false;
    const mirror = mirrorPhoto(S, exerciseId);
    if (!mirror) return false;
    S.repapexCoach = S.repapexCoach || {};
    S.repapexCoach.machineSetup = S.repapexCoach.machineSetup || {};
    const prev = setup || { note: '', updatedAt: null, history: [] };
    const mirrorRaw = S.repapexCoach.machinePhoto[exerciseId];
    S.repapexCoach.machineSetup[exerciseId] = {
      ...prev, photo: mirror,
      photoUpdatedAt: mirrorRaw && Number.isFinite(mirrorRaw.photoUpdatedAt)
        ? mirrorRaw.photoUpdatedAt : null,
    };
    return true;
  }

  /* ================= Automatický přechod na další cvik ================= */

  const isWarmupSet = (s) => !!s && (s.warmup === true || s.phase === 'warmup');
  function isSetDone(set) {
    if (!set) return false;
    if (set.sides) return set.sides.L?.done === true && set.sides.R?.done === true;
    return set.done === true;
  }
  /* Cvik je hotový, když jsou hotové všechny pracovní série vč. RP
   * minisérií. Zahřívací série se nepočítají (jdou přeskočit). */
  function isEntryComplete(entry) {
    const work = ((entry && entry.sets) || []).filter((s) => s && !isWarmupSet(s));
    return work.length > 0 && work.every(isSetDone);
  }
  /* Klíč supersérie: nativní entry.sg (i config.sg ze sestavy),
   * případně supersetGroup z předpisu plánu. */
  function supersetKeyOf(entry, config) {
    const raw = (entry && (entry.sg || entry.group || entry.supersetGroup))
      || (config && (config.sg || config.supersetGroup)) || null;
    const key = raw === null ? '' : String(raw).trim();
    return key || null;
  }
  /* Souvislý blok stejné supersérie kolem indexu (bundle supersety
   * drží pohromadě; stejný klíč oddělený jiným cvikem je jiný blok). */
  function supersetBlock(keys, index) {
    const key = keys[index];
    if (!key) return [index];
    let start = index, end = index;
    while (start > 0 && keys[start - 1] === key) start -= 1;
    while (end < keys.length - 1 && keys[end + 1] === key) end += 1;
    const block = [];
    for (let i = start; i <= end; i++) block.push(i);
    return block;
  }

  /* Rozhodnutí po dokončení cviku completedIndex.
   * input: {entries, completedIndex, enabled, supersetKeys?}
   * supersetKeys se odvodí z entries, když nejsou předané (UI je
   * může doplnit ze sestavy/předpisu).
   * Pravidla:
   *  - vypnuto / cvik není hotový → nepřecházet,
   *  - uprostřed supersetu (jiný cvik bloku není hotový) →
   *    nepřecházet, pořadí kol řídí bundle,
   *  - jinak první nedokončený cvik za dokončeným (resp. za celým
   *    supersetem); zpět na přeskočený cvik se nevrací. */
  function nextExerciseDecision(input) {
    const { entries, completedIndex, enabled } = input || {};
    const list = Array.isArray(entries) ? entries : [];
    const no = (reason, extra) => ({ advance: false, toIndex: null, reason, ...(extra || {}) });
    if (enabled === false) return no('disabled');
    if (!Number.isInteger(completedIndex) || !list[completedIndex]) return no('no-entry');
    if (!isEntryComplete(list[completedIndex])) return no('not-complete');
    const keys = Array.isArray(input.supersetKeys) && input.supersetKeys.length === list.length
      ? input.supersetKeys : list.map((e) => supersetKeyOf(e));
    const block = supersetBlock(keys, completedIndex);
    if (block.length > 1) {
      const openInBlock = block.filter((i) => !isEntryComplete(list[i]));
      if (openInBlock.length) {
        return no('superset-incomplete', { block, nextInSuperset: openInBlock[0] });
      }
    }
    const from = block[block.length - 1] + 1;
    for (let i = from; i < list.length; i++) {
      if (!isEntryComplete(list[i])) {
        return {
          advance: true, toIndex: i,
          reason: block.length > 1 ? 'superset-complete' : 'exercise-complete',
          block,
        };
      }
    }
    return no(list.every(isEntryComplete) ? 'all-complete' : 'no-next', { block });
  }

  /* Indexy cviků, které se mezi dvěma stavy nově dokončily
   * (přechod nehotový → hotový). UI podle toho pozná okamžik
   * dokončení, ne jen stav při otevření tréninku. */
  function completedTransitions(prevEntries, nextEntries) {
    const prev = Array.isArray(prevEntries) ? prevEntries : [];
    const next = Array.isArray(nextEntries) ? nextEntries : [];
    const out = [];
    next.forEach((entry, i) => {
      if (isEntryComplete(entry) && !isEntryComplete(prev[i])) out.push(i);
    });
    return out;
  }

  function autoAdvanceOn(S) {
    return !(S && S.repapexCoach && S.repapexCoach.settings
      && S.repapexCoach.settings.autoAdvanceNext === false);
  }

  /* ================= Sekundární časovač ================= */

  /* Čistý stav: {mode:'countdown'|'stopwatch', durationSec,
   * startedAt, pausedAt, accumulatedMs, running, finished}
   * Čas se vždy počítá z časových razítek, ne z počtu tiků, takže
   * zamčená obrazovka / uspání WebView odpočet nerozhodí. */
  function createTimer(opts) {
    opts = opts || {};
    const mode = opts.mode === 'stopwatch' ? 'stopwatch' : 'countdown';
    const durationSec = mode === 'countdown'
      ? Math.max(1, Math.round(Number(opts.durationSec) || 60)) : 0;
    return {
      mode, durationSec, startedAt: null, pausedAt: null,
      accumulatedMs: 0, running: false, finished: false,
    };
  }
  function timerElapsedMs(state, now) {
    if (!state) return 0;
    const at = Number.isFinite(now) ? now : Date.now();
    let ms = state.accumulatedMs || 0;
    if (state.running && Number.isFinite(state.startedAt)) {
      ms += Math.max(0, at - state.startedAt);
    }
    return ms;
  }
  function timerView(state, now) {
    const elapsedSec = Math.floor(timerElapsedMs(state, now) / 1000);
    if (!state || state.mode === 'stopwatch') {
      return {
        mode: 'stopwatch', elapsedSec, remainingSec: null,
        displaySec: elapsedSec, finished: false,
        running: !!(state && state.running),
      };
    }
    const remainingMs = state.durationSec * 1000 - timerElapsedMs(state, now);
    const finished = remainingMs <= 0 && (state.running || state.finished
      || (state.accumulatedMs || 0) > 0);
    return {
      mode: 'countdown', elapsedSec,
      remainingSec: Math.max(0, Math.ceil(remainingMs / 1000)),
      displaySec: Math.max(0, Math.ceil(remainingMs / 1000)),
      finished: !!finished, running: !!state.running && !finished,
    };
  }
  function timerStart(state, now) {
    const at = Number.isFinite(now) ? now : Date.now();
    if (!state || state.running) return state;
    if (state.finished) return { ...createTimer(state), startedAt: at, running: true };
    return { ...state, startedAt: at, pausedAt: null, running: true };
  }
  function timerPause(state, now) {
    const at = Number.isFinite(now) ? now : Date.now();
    if (!state || !state.running) return state;
    return {
      ...state, running: false, pausedAt: at, startedAt: null,
      accumulatedMs: timerElapsedMs(state, at),
    };
  }
  function timerReset(state) {
    return createTimer(state || {});
  }
  /* Přidání/ubrání času odpočtu za běhu i v pauze (±15 s apod.);
   * nikdy pod 1 s, dokončený časovač prodloužení oživí do pauzy. */
  function timerAdjust(state, deltaSec, now) {
    if (!state || state.mode !== 'countdown') return state;
    const durationSec = Math.max(1, state.durationSec + Math.round(Number(deltaSec) || 0));
    const next = { ...state, durationSec };
    if (timerView(next, now).finished && !next.running) next.finished = true;
    else next.finished = false;
    return next;
  }
  function fmtClock(totalSec) {
    const s = Math.max(0, Math.round(Number(totalSec) || 0));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h > 0
      ? h + ':' + pad2(m) + ':' + pad2(sec)
      : m + ':' + pad2(sec);
  }

  return {
    monthlyReport, shareText, radarData,
    PHOTO_MAX_CHARS, PHOTO_TOTAL_MAX_CHARS, PHOTO_MAX_DIM, photoStore,
    validatePhotoDataUrl, scaledSize, photoOf, photoBudget,
    applyMachinePhoto, removeMachinePhoto, rehydrateMachinePhoto,
    isEntryComplete, supersetKeyOf, supersetBlock,
    nextExerciseDecision, completedTransitions, autoAdvanceOn,
    createTimer, timerView, timerStart, timerPause, timerReset,
    timerAdjust, fmtClock,
    _internals: { workoutTs, parseMonth, MONTHS_CS },
  };
});
