/* OpenGym PDF parser — local, offline training-plan parser for RepApex.
 *
 * Pure functions, no DOM. Works in the browser (global OpenGymPdfParser)
 * and in Node (module.exports) so the same code is unit-tested.
 *
 * Input: reconstructed PDF lines (strings or {text, page}).
 * Output: {plan, warnings} where plan matches the built-in plan model:
 *   plan.weeks[].sessions[].exercises[].sets[]
 * with structured techniques (restPause{count,microRestSec}, dropSet,
 * supersetGroup), set roles (top/backoff), weightFromTopSetFactor,
 * shortNote in the built-in format and reviewRequired flags.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OpenGymPdfParser = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const clean = (x) => (typeof x === 'string' ? x.trim() : '');
  const norm = (x) => clean(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const slug = (x) => norm(x).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'plan';
  const num = (x) => {
    if (x == null) return null;
    const n = Number(String(x).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  };
  const intIn = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;

  /* ---------------- line reconstruction from pdf.js items ---------------- */

  function itemXY(item) {
    const t = item.transform || [];
    return {
      x: Number.isFinite(item.x) ? item.x : (t[4] || 0),
      y: Number.isFinite(item.y) ? item.y : (t[5] || 0),
      w: Number.isFinite(item.width) ? item.width : 0,
      h: Math.abs(Number.isFinite(item.height) ? item.height : (t[3] || 10)) || 10,
    };
  }

  // Groups pdf.js text items into visual lines: same baseline (y) = one line,
  // items sorted by x, word/column gaps derived from x distances, hasEOL
  // honoured, hyphenated words joined across lines.
  // Balíček H: dvousloupcové PDF. Najde svislý prázdný pás (gutter) mezi
  // 25–75 % šířky stránky, který žádný textový prvek nepřekračuje a na
  // obou stranách je dost prvků se překrývajícími se y. Pak se čte levý
  // sloupec celý a teprve potom pravý — jinak vznikají slepence řádků.
  function columnSplit(usable) {
    const pts = usable.map((i) => ({ item: i, ...itemXY(i) }));
    if (pts.length < 8) return null;
    const pageW = Math.max(...pts.map((p) => p.x + p.w));
    if (!(pageW > 0)) return null;
    const edges = [...new Set(pts.flatMap((p) => [p.x, p.x + p.w]))].sort((a, b) => a - b);
    let best = null;
    for (let i = 0; i + 1 < edges.length; i++) {
      const lo = edges[i]; const hi = edges[i + 1];
      if (hi - lo < 18) continue;
      const mid = (lo + hi) / 2;
      if (mid < pageW * 0.25 || mid > pageW * 0.75) continue;
      const left = pts.filter((p) => p.x + p.w <= lo + 1);
      const right = pts.filter((p) => p.x >= hi - 1);
      if (left.length + right.length < pts.length) continue; // něco pás překračuje
      if (left.length < 3 || right.length < 3) continue;
      const yOverlap = Math.min(...left.map((p) => p.y)) <= Math.max(...right.map((p) => p.y))
        && Math.min(...right.map((p) => p.y)) <= Math.max(...left.map((p) => p.y));
      if (!yOverlap) continue;
      if (!best || hi - lo > best.width) best = { mid, width: hi - lo, left, right };
    }
    return best;
  }

  function itemsToLines(items, page) {
    const usable = (items || []).filter((i) => i && typeof i.str === 'string' && i.str !== '');
    const split = columnSplit(usable);
    if (split) {
      const left = linesFromItems(split.left.map((p) => p.item), page, 1);
      const right = linesFromItems(split.right.map((p) => p.item), page, 2);
      return [...left, ...right];
    }
    return linesFromItems(usable, page, null);
  }

  function linesFromItems(usable, page, column) {
    const rows = [];
    for (const item of usable) {
      const p = itemXY(item);
      const tol = Math.max(2, p.h * 0.55);
      let row = rows.find((r) => Math.abs(r.y - p.y) <= tol);
      if (!row) { row = { y: p.y, h: p.h, items: [] }; rows.push(row); }
      row.items.push({ str: item.str, x: p.x, w: p.w, h: p.h, eol: item.hasEOL === true });
      row.h = Math.max(row.h, p.h);
    }
    rows.sort((a, b) => b.y - a.y); // PDF coordinates grow upwards
    const lines = [];
    for (const row of rows) {
      row.items.sort((a, b) => a.x - b.x);
      let text = '';
      let prev = null;
      for (const it of row.items) {
        if (prev) {
          const gap = it.x - (prev.x + prev.w);
          const h = Math.max(it.h, prev.h, 8);
          if (gap > h * 2.4) text += ' | ';        // table column break
          else if (gap > h * 0.22) text += ' ';     // word gap
          // smaller gap: glyphs of one word, join without a space
        }
        text += it.str;
        prev = it;
        if (it.eol && text.trim()) { lines.push(text.replace(/\s+/g, ' ').trim()); text = ''; prev = null; }
      }
      if (text.trim()) lines.push(text.replace(/\s+/g, ' ').trim());
    }
    // Join words split by a hyphen at a line end ("bench-\npress").
    const joined = [];
    for (const line of lines) {
      const last = joined[joined.length - 1];
      if (last && /[A-Za-zÀ-ž]-$/.test(last.text) && /^[a-zà-ž]/.test(line)) {
        last.text = last.text.slice(0, -1) + line;
      } else {
        joined.push({ text: line, page: page || null, ...(column ? { column } : {}) });
      }
    }
    return joined;
  }

  function pagesToLines(pagesItems) {
    const out = [];
    (pagesItems || []).forEach((items, i) => out.push(...itemsToLines(items, i + 1)));
    return out;
  }

  /* ---------------- exercise knowledge (aliases, muscle, equipment) ---------------- */

  // Balíček C: stejné rozšíření jako classifyExercise v programs-core
  // (anglické názvy, množná čísla, calve/toe raises, chins, hypers...),
  // aby importovaný cvik dostal sval už při parsování, ne „Neurčeno“.
  const MUSCLES = [
    [/lytk|calf|calves|calve|toe raises?|toe press|vypon|wspiecia|^standing raises?$/, 'Lýtka'],
    [/bricho|\babs\b|core|plank|crunch|zkracovack|sit.?ups?|v.?ups?|leg raises?|zvedani nohou/, 'Břicho'],
    [/shrug|trapez|krceni ramen/, 'Trapézy'],
    [/farmer|farmarsk|wrist|predlokti|forearm/, 'Předloktí'],
    [/nad hlav|overhead|military|cage press|push press|ramena|barki|shoulder press|lateral|upaz|face pull|zadni ramena|rear delt|front raises?|y.?raises?|6 ways|spider.?crawls?|upright rows?/, 'Ramena'],
    [/tricep|pushdowns?|pressdowns?|francouz|kickbacks?|skull.?crushers?|lying.*exten|overhead.*exten|bent over.*exten|tate press|uzky (bench|tlak)|close.?grip|narrow grip push/, 'Triceps'],
    [/mrtvy tah|deadlift|martwy ciag|\brdl\b|rumun|good morning|zakopavani|leg curls?|hip thrust|hip extensions?|hyzde|posladki|glute|pull.?through|hyperexten|hypers?\b|back extension|abductor|unozovani/, 'Zadní řetězec'],
    [/biceps|zdvih|curls?\b|preacher|uginanie|kladivov|hammer curls?|pinwheel|concentration/, 'Biceps'],
    [/pritah|rows?\b|veslovani|wiostowanie|lat pull|stahovani kladky|pulldowns?|pull downs?|shyb|pull.?ups?|chins?\b|podciag|pullovers?|stretchers?|rack pulls?|straight arm|meadows/, 'Záda'],
    [/bench|tlak na lavic|wyciskanie|chest|rozpaz|fly|flye|flies|cross.?overs?|tlak na hrudnik|push.?ups?|klik|hex press|floor press|machine press|incline.*press|decline.*press|flat.*press|dumbell press|dumbbell press/, 'Hrudník'],
    [/dipy|\bdips?\b/, 'Triceps'],
    [/drep|squat|leg press|nohy|przysiady|vypad|lunges?|hack|bulgarian|adductor|snozovani|predkop/, 'Stehna'],
  ];
  function inferMuscle(name) {
    const n = norm(name);
    for (const [re, muscle] of MUSCLES) if (re.test(n)) return muscle;
    return null;
  }
  function inferEquipment(name) {
    const n = norm(name);
    if (/jednoru|dumbbell|\bdb\b/.test(n)) return 'jednoručky';
    if (/kladk|kladc|cable|lanov/.test(n)) return 'kladka';
    if (/stroj|machine|smith|hack|leg press|pec deck|zakopavani|predkopavani|vypon/.test(n)) return 'stroj';
    if (/velk[ao]u? cink|barbell|osa|mrtvy tah|drep|bench press/.test(n)) return 'velká činka';
    if (/shyb|dipy|dips|klik|push.?up|plank|vlastni vah|bodyweight/.test(n)) return 'vlastní váha';
    if (/kettlebell/.test(n)) return 'kettlebell';
    return null;
  }
  // Normalized CZ/EN aliases -> canonical library-friendly name. The plan
  // keeps the original name; canonicalName only helps pairing.
  const ALIASES = [
    [/^(bench press|tlak na lavici|tlak s velkou cinkou na lavici|wyciskanie sztangi)$/, 'Bench Press'],
    [/^(drep|drep s velkou cinkou|squat|back squat|przysiady)$/, 'Squat'],
    [/^(mrtvy tah|deadlift|martwy ciag)$/, 'Deadlift'],
    [/^(rumunsky mrtvy tah|romanian deadlift|rdl)$/, 'Romanian Deadlift'],
    [/^(shyb|shyby|pull up|pullup|podciaganie)$/, 'Pull-Up'],
    [/^(tlak nad hlavu|overhead press|military press|tlaky s jednoruckami nad hlavu|dumbbell shoulder press)$/, 'Overhead Press'],
    [/^(pritah v predklonu|barbell row|bent over row|veslovani)$/, 'Barbell Row'],
    [/^(stahovani kladky|lat pulldown|stahovani horni kladky)$/, 'Lat Pulldown'],
    [/^(upazovani|upazovani s kladkou|lateral raise|cable lateral raise)$/, 'Lateral Raise'],
    [/^(tricepsove stahovani kladky|triceps pushdown|cable pushdown)$/, 'Triceps Pushdown'],
    [/^(lytkove vypony|calf raise|standing calf raise)$/, 'Calf Raise'],
    [/^(hip thrust|hip thrust s velkou cinkou)$/, 'Hip Thrust'],
    [/^(bicepsovy zdvih|biceps curl|barbell curl)$/, 'Biceps Curl'],
    [/^(leg press|tlak nohama)$/, 'Leg Press'],
  ];
  function canonicalName(name) {
    const n = norm(name).replace(/\s+/g, ' ');
    for (const [re, canon] of ALIASES) if (re.test(n)) return canon;
    return null;
  }

  /* ---------------- notation patterns ---------------- */

  const WEEK_RE = /^\s*(tyden|week|tydzien)\s*(\d+)\b[:\-–.]?\s*(.*)$/i;
  const DAY_RE = /^\s*(den|day|trenink|trening|workout|session|jednotka)\s*([0-9]+|[a-d])?\b[:\-–.]?\s*(.*)$/i;
  const ORDINAL_DAY_RE = /^\s*(\d+)\s*[.)]\s*(den|day|trenink|trening|workout|session|jednotka)\b[:\-–.]?\s*(.*)$/i;
  const WEEKDAY_RE = /^\s*(pondeli|utery|streda|ctvrtek|patek|sobota|nedele|poniedzialek|wtorek|sroda|czwartek|piatek|niedziela|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b[:\-–.]?\s*(.*)$/i;
  const SETS_REPS_RE = /(\d+)\s*(?:x|×|s[eé]ri[eií]?|sets?|serie)\s*(?:po\s*|of\s*)?(\d+)\s*(?:[-–]\s*(\d+))?/i;
  const SINGLE_REPS_RE = /\b(\d+)\s*[-–]\s*(\d+)\s*(?:opak|reps?|powt)/i;
  const REST_RE = /(?:pauza|odpocinek|przerwa|rest|oddech)\D{0,12}(\d+)\s*(?:[-–]\s*(\d+))?\s*(s|sec|min|m\b)/i;
  const RIR_RE = /\bRIR\s*(\d+)\s*(?:[-–]\s*(\d+))?/i;
  const RPE_RE = /\bRPE\s*(\d+(?:[.,]\d+)?)/i;
  const TEMPO_RE = /tempo\s*(\d\s*[-–]?\s*\d\s*[-–]?\s*\d\s*(?:[-–]?\s*\d)?)/i;
  const WEIGHT_RE = /(\d+(?:[.,]\d+)?)\s*kg\b/i;
  const PERCENT_RE = /[-−]?\s*(\d+(?:[.,]\d+)?)\s*%/;
  const SUPERSET_RE = /^\s*([A-D])\s*([1-9])\b[.)]?\s*/i;
  const RP_COUNT_RE = /(?:(\d+)\s*[x×]\s*)?(?:rest[\s\-]?pause|\bRP\b)(?:\s*(?:[x×]\s*)?(\d+))?/i;
  const RP_MICRO_RE = /(?:rest[\s\-]?pause|\bRP\b)\D{0,20}(\d+)\s*s\b/i;
  const WARMUP_RE = /warm[\s\-]?up|zahřív|zahrev|rozcvic|rozcvič/i;
  const AMRAP_RE = /\bamrap\b|do selhani|to failure|do upadku|max(?:imum)?\s*(?:opak|reps)|kolik zvladnes/i; // testuje se na norm() textu (diakritika)
  const AMRAP_SETS_RE = /(\d+)\s*(?:x|×)\s*(?:amrap|do selhani|max)/i;
  const SETS_ONLY_RE = /(\d+)\s*(?:s[eé]ri[eií]?|sets?|serie)\b/i;
  const TIME_SET_RE = /\b(\d+)\s*(s|sec|sekund|min)(?![A-Za-zÀ-ž])/i;
  const WARMUP_SETS_RE = /(\d+)\s*(?:warm[\s\-]?up|zahřívací|zahrevaci|rozcvičovací)\s*(?:sets?|s[eé]ri[eií]?|serie)?\s*(?:of|po)?\s*(\d+)\s*(?:[-–]\s*(\d+))?/i;

  function parseRestSeconds(text) {
    const m = REST_RE.exec(text || '');
    if (!m) return null;
    const lo = Number(m[1]);
    return /^m/i.test(m[3]) ? lo * 60 : lo;
  }

  function detectTechniques(text) {
    const techs = [];
    const s = text || '';
    if (/rest[\s\-]?pause|\bRP\b/i.test(s)) {
      const m = RP_COUNT_RE.exec(s);
      const rawCount = m ? Number(m[1] || m[2]) : NaN;
      const count = Number.isFinite(rawCount) && rawCount >= 1 && rawCount <= 10 ? rawCount : null;
      const micro = RP_MICRO_RE.exec(s)
        || /mikro[\s\-]?pauz\w*\D{0,10}(\d+)\s*s\b/i.exec(norm(s))
        || /(?:rest[\s\-]?pause|\brp\b)[^0-9]{0,24}\((\d+)\s*s\)/i.exec(s);
      techs.push({
        type: 'rest_pause',
        count: count || 1,
        microRestSec: micro ? Number(micro[1]) : 15,
        confidence: count ? 'high' : 'medium',
      });
    }
    if (/myo[\s\-]?reps?/i.test(s)) techs.push({ type: 'myo_reps', confidence: 'high' });
    if (/drop[\s\-]?set|shazovan/i.test(s)) {
      const pct = PERCENT_RE.exec(s);
      techs.push({ type: 'drop_set', count: 1, pct: pct ? num(pct[1]) : null, confidence: 'high' });
    }
    if (/cluster/i.test(s)) techs.push({ type: 'cluster', confidence: 'high' });
    if (/giant[\s\-]?set/.test(norm(s))) techs.push({ type: 'giant_set', confidence: 'high' });
    if (/super[\s\-]?set|superseri/.test(norm(s))) techs.push({ type: 'superset', confidence: 'high' });
    // Balíček H: „do selhání“ se testuje bez diakritiky, jinak se technika ztrácela.
    if (AMRAP_RE.test(norm(s))) techs.push({ type: 'to_failure', confidence: 'high' });
    if (/cast[ec]n|partial/i.test(norm(s))) techs.push({ type: 'partials', confidence: 'medium' });
    return techs;
  }

  function cleanExerciseName(raw) {
    let name = String(raw || '').replace(SUPERSET_RE, '').trim();
    name = name.replace(/\(\s*(top|back[\s\-]?off)\s*\)/gi, ' ');
    name = name.split(/\b(top\s*set|back[\s\-]?off|rest[\s\-]?pause|\bRP\b|myo[\s\-]?reps?|drop[\s\-]?set|cluster|warm[\s\-]?up|amrap|do selhání|to failure|pauza|rest|RIR|RPE|tempo)(?![a-zà-ž])/i)[0];
    name = name.replace(/\s*\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{1,2}(?:\s*\/\s*\d{1,2})*\s*$/, '');
    name = name.replace(/[\s+]+$/, '');
    name = name.replace(SETS_REPS_RE, '').replace(AMRAP_SETS_RE, '').replace(SETS_ONLY_RE, '');
    name = name.trim().replace(/\s+\d+\s*$/, '');
    name = name.trim().replace(/[-–:·•|,;]+$/, '').replace(/^[-–:·•|,;\s]+/, '');
    return name.replace(/\s{2,}/g, ' ').trim();
  }

  function baseSet(line) {
    const s = {};
    const rest = parseRestSeconds(line);
    if (rest != null) s.restSeconds = rest;
    const rir = RIR_RE.exec(line);
    if (rir) s.rir = [Number(rir[1]), Number(rir[2] || rir[1])];
    const rpe = RPE_RE.exec(line);
    if (rpe) s.rpe = num(rpe[1]);
    const tempo = TEMPO_RE.exec(line);
    if (tempo) s.tempo = tempo[1].replace(/\s+/g, '');
    return s;
  }

  // One prescription line -> list of set groups (prototype semantics).
  function parseSetGroups(line) {
    const groups = [];
    const wm = WEIGHT_RE.exec(line);
    const weight = wm ? num(wm[1]) : null;
    const warmupLine = WARMUP_RE.test(line);

    const fillReps = (g, seg) => {
      const wsm = WARMUP_SETS_RE.exec(seg);
      if (wsm) { g.sets = Number(wsm[1]); g.repMin = Number(wsm[2]); g.repMax = Number(wsm[3] || wsm[2]); if (g.kind !== 'warmup' && !g.role) g.kind = 'warmup'; return; }
      const am = AMRAP_SETS_RE.exec(norm(seg));
      if (am) { g.sets = Number(am[1]); g.repMin = 1; g.repMax = null; g.openEnded = true; g.repsText = 'AMRAP'; return; }
      const m = SETS_REPS_RE.exec(seg);
      if (m) {
        g.sets = Number(m[1]);
        g.repMin = Number(m[2]);
        // „2x8+“ je otevřený cíl, ne pevných 8: plus se nesmí ztratit,
        // jinak progrese zvýší váhu už při dosažení minima.
        const plus = !m[3] && /^\s*\+/.test(seg.slice(m.index + m[0].length));
        g.repMax = plus ? null : Number(m[3] || m[2]);
        if (plus) { g.openEnded = true; g.repsText = m[2] + '+'; }
        return;
      }
      const so = SETS_ONLY_RE.exec(seg);
      if (so) { g.sets = Number(so[1]); return; } // sets known, reps missing
      g.sets = 1;
      const sm = SINGLE_REPS_RE.exec(seg) || /\b(\d+)\s*[-–]\s*(\d+)\b/.exec(seg);
      if (sm) { g.repMin = Number(sm[1]); g.repMax = Number(sm[2]); return; }
      if (AMRAP_RE.test(norm(seg))) { g.repMin = 1; g.repMax = null; g.openEnded = true; g.repsText = 'AMRAP'; return; }
      const tm = TIME_SET_RE.exec(seg);
      if (tm && !/pauza|rest|odpocinek/i.test(seg.slice(Math.max(0, tm.index - 12), tm.index))) {
        g.repMin = null; g.repMax = null; g.repsText = tm[1] + ' ' + (/^m/i.test(tm[2]) ? 'min' : 's');
      }
    };

    const segments = String(line).split(/(top\s*set|back[\s\-]?off(?:\s*set)?)/i);
    if (segments.length > 1) {
      let role = null;
      for (const seg of segments) {
        const sl = norm(seg);
        if (/top set/.test(sl)) { role = 'top'; continue; }
        if (/back/.test(sl) && /off/.test(sl)) { role = 'backoff'; continue; }
        if (role === null) {
          // Text before the first top/back-off keyword is the exercise name,
          // but it may carry warm-up sets ("2 warm-up sets of 5, top set ...").
          const wsm = WARMUP_SETS_RE.exec(seg);
          if (wsm) {
            const wg = { ...baseSet(line), kind: 'warmup', role: null, sets: Number(wsm[1]), repMin: Number(wsm[2]), repMax: Number(wsm[3] || wsm[2]) };
            groups.push(wg);
          } else if (WARMUP_RE.test(seg) && SETS_REPS_RE.test(seg)) {
            const wg = { ...baseSet(line), kind: 'warmup', role: null };
            fillReps(wg, seg);
            groups.push(wg);
          }
          continue;
        }
        const g = { ...baseSet(line), kind: 'working', role };
        fillReps(g, seg);
        const pct = PERCENT_RE.exec(seg);
        if (role === 'backoff' && pct) {
          const pctVal = num(pct[1]);
          const factor = /[-−]\s*\d/.test(seg) ? (100 - pctVal) / 100 : pctVal / 100;
          g.weightFromTopSetFactor = Math.round(factor * 1000) / 1000;
          if (weight != null) g.weightKg = Math.round(weight * factor * 100) / 100;
        } else if (role === 'top' && weight != null) {
          g.weightKg = weight;
        }
        groups.push(g);
      }
      return groups;
    }

    // "1×5 (top) + 1×8 −20 %" style: a second set spec after '+' with a
    // percentage is a back-off derived from the first (top) set.
    const plusParts = String(line).split(/\s*\+\s*/);
    if (plusParts.length > 1 && SETS_REPS_RE.test(plusParts[0]) && SETS_REPS_RE.test(plusParts[1]) && PERCENT_RE.test(plusParts[1])) {
      const topG = { ...baseSet(line), kind: 'working', role: 'top' };
      fillReps(topG, plusParts[0]);
      if (weight != null) topG.weightKg = weight;
      const boG = { ...baseSet(line), kind: 'working', role: 'backoff' };
      fillReps(boG, plusParts[1]);
      const pctVal = num(PERCENT_RE.exec(plusParts[1])[1]);
      const factor = /[-−]\s*\d/.test(plusParts[1]) ? (100 - pctVal) / 100 : pctVal / 100;
      boG.weightFromTopSetFactor = Math.round(factor * 1000) / 1000;
      if (weight != null) boG.weightKg = Math.round(weight * factor * 100) / 100;
      groups.push(topG, boG);
      return groups;
    }

    // Balíček H: pyramida „12/10/8/6“ — každý stupeň jedna série,
    // bez duplicit z obecného SETS_REPS párování.
    const pyr = /(?:^|[^\d])(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{1,2}))?(?:\s*\/\s*(\d{1,2}))?/.exec(line)
      || /pyramid\w*\D{0,12}(\d{1,2})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})(?:\s*,\s*(\d{1,2}))?/i.exec(norm(line));
    if (pyr && !SETS_REPS_RE.test(line)) {
      const steps = pyr.slice(1).filter(Boolean).map(Number);
      if (steps.length >= 3 && steps.every((v) => v >= 1 && v <= 100)) {
        return steps.map((reps) => ({
          ...baseSet(line), kind: 'working', role: null,
          sets: 1, repMin: reps, repMax: reps, pyramid: true,
        }));
      }
    }

    const g = { ...baseSet(line), kind: warmupLine ? 'warmup' : 'working', role: null };
    fillReps(g, line);
    if (g.repMin == null && !g.repsText) {
      const so = SETS_ONLY_RE.exec(line);
      if (so) g.sets = Number(so[1]); // sets known, reps missing -> reviewRequired downstream
    }
    if (weight != null) g.weightKg = weight;
    const pct = PERCENT_RE.exec(line);
    if (pct && !g.weightKg && /1\s?rm|max/i.test(line)) g.percent1RM = num(pct[1]);
    groups.push(g);
    return groups;
  }

  function progressionFor(groups) {
    if (groups.some((g) => g.role === 'top')) {
      return {
        style: 'top_set_back_off',
        rule: 'Top set: přidej váhu, když dosáhneš horní hranice opakování při cílovém RIR. Back-off váhu dopočítej z top setu podle uvedeného procenta a zaokrouhli na dostupné kotouče.',
      };
    }
    return {
      style: 'double_progression',
      rule: 'Přidej váhu teprve tehdy, když ve všech pracovních sériích dosáhneš horní hranice rozsahu opakování při cílovém RIR; jinak příště přidej opakování.',
    };
  }

  function schemeText(sets) {
    const groups = [];
    for (const s of sets) {
      const label = s.repsText && s.repsMin == null ? s.repsText
        : s.openEnded ? s.repsMin + '+'
        : s.repsMin == null ? '?'
        : s.repsMin === s.repsMax ? String(s.repsMin) : s.repsMin + '–' + s.repsMax;
      const key = s.kind + '|' + label;
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.n++;
      else groups.push({ key, label, n: 1, warmup: s.kind === 'warmup' });
    }
    return groups.map((g) => g.n + '× ' + (g.warmup ? 'zahř. ' : '') + g.label).join(' + ');
  }


  /* Balíček H: krátké české instrukce z poznámek zdroje. Běžné anglické
   * fráze se překládají deterministicky, text se vyčistí a zkrátí. */
  const PHRASE_CZ = [
    [/keep (your )?chest up/gi, 'hrudník nahoru'],
    [/chest up/gi, 'hrudník nahoru'],
    [/squeeze( at the top| the muscle)?/gi, 'zatni v kontrakci'],
    [/slow eccentric|lower slowly|control the negative/gi, 'pomalu spouštěj (3 s)'],
    [/full range of motion|full rom/gi, 'plný rozsah pohybu'],
    [/elbows? (tucked|in)/gi, 'lokty u těla'],
    [/shoulder blades (back|together|down)/gi, 'lopatky stažené k sobě a dolů'],
    [/brace (your )?core/gi, 'zpevni střed těla'],
    [/pause at the (top|bottom)/gi, 'pauza v krajní poloze'],
    [/stretch at the bottom/gi, 'protažení dole'],
    [/to failure/gi, 'do selhání'],
    [/leave (1|one) rep in reserve/gi, 'nech 1 opakování v rezervě'],
    [/no swinging|don'?t swing/gi, 'bez švihu'],
    [/strict form/gi, 'striktní technika'],
    [/feel the (muscle|contraction)/gi, 'ciť cílový sval'],
    [/rest between sets/gi, 'pauza mezi sériemi'],
    [/warm[\s\-]?up/gi, 'zahřátí'],
  ];
  function translatePhrases(text) {
    let out = String(text || '');
    for (const [re, cz] of PHRASE_CZ) out = out.replace(re, cz);
    return out;
  }
  function cleanInstruction(text, maxLen) {
    let out = translatePhrases(clean(text))
      .replace(/\b\d+\s*[x×]\s*\d+(?:\s*[-–]\s*\d+)?\b/g, '') // předpis patří do schématu
      .replace(/\s+/g, ' ').replace(/^[-–·•|,;: ]+/, '').trim();
    const limit = maxLen || 180;
    if (out.length > limit) out = out.slice(0, limit - 1).replace(/\s+\S*$/, '') + '…';
    return out;
  }
  // Instrukce provedení z repapex-styles.js, když je modul načtený.
  function executionShort(ex) {
    try {
      const styles = typeof globalThis !== 'undefined' && globalThis.RepApexStyles;
      if (styles && styles.executionGuide) return styles.executionGuide(ex).short;
    } catch { /* fallback níže */ }
    return cleanInstruction(ex.notes) || (ex.muscleLabel
      ? ex.muscleLabel + (ex.equipment ? ' · ' + ex.equipment : '') + '. Kontrolovaný pohyb v plném rozsahu.'
      : 'Technika podle importovaného plánu.');
  }

  function buildShortNote(ex) {
    const bits = [schemeText(ex.sets)];
    const work = ex.sets.filter((s) => s.kind === 'working');
    const rirs = work.flatMap((s) => (s.rir ? [s.rir[0], s.rir[1]] : []));
    if (rirs.length) bits.push('RIR ' + Math.min(...rirs) + (Math.max(...rirs) !== Math.min(...rirs) ? '–' + Math.max(...rirs) : ''));
    const rpes = work.map((s) => s.rpe).filter((x) => x != null);
    if (rpes.length) bits.push('RPE ' + Math.max(...rpes));
    const rest = ex.restSeconds || (work.find((s) => s.restSeconds) || {}).restSeconds;
    if (rest) bits.push('pauza ' + (rest >= 60 && rest % 60 === 0 ? rest / 60 + ' min' : rest + ' s'));
    if (ex.restPause) bits.push('rest-pause ×' + ex.restPause.count);
    if (ex.dropSet) bits.push('shazovaná');
    if (work.some((s) => s.role === 'top')) bits.push('top set');
    if (work.some((s) => s.role === 'backoff')) {
      const f = (work.find((s) => s.role === 'backoff') || {}).weightFromTopSetFactor;
      bits.push('back-off' + (f ? ' ' + Math.round(f * 100) + ' %' : ''));
    }
    if (ex.supersetGroup) bits.push('supersérie ' + ex.supersetGroup);
    // Balíček H: tempo, % 1RM a selhání patří do poznámky, ne do ztracena.
    const tempo = (work.find((x) => x.tempo) || {}).tempo;
    if (tempo) bits.push('tempo ' + tempo);
    const pct = (work.find((x) => x.percent1RM != null) || {}).percent1RM;
    if (pct != null) bits.push(pct + ' % 1RM');
    const techs = ex.techniques || [];
    if (techs.includes('do selhání') || techs.includes('to_failure')) bits.push('do selhání');
    if (techs.includes('cluster')) bits.push('cluster');
    if (techs.includes('giant set')) bits.push('giant set');
    const line1 = bits.filter(Boolean).join(' · ');
    const noteCz = cleanInstruction(ex.notes);
    const line2 = noteCz || executionShort(ex);
    return line1 ? line1 + '\n' + line2 : line2;
  }

  function expandSets(groups) {
    const sets = [];
    let topWeight = null;
    for (const g of groups) if (g.role === 'top' && g.weightKg != null) topWeight = g.weightKg;
    for (const g of groups) {
      const n = intIn(g.sets, 1, 100) ? g.sets : 1;
      for (let i = 0; i < n; i++) {
        const s = {
          kind: g.kind === 'warmup' ? 'warmup' : 'working',
          role: g.role || null,
          repsMin: g.repMin != null ? g.repMin : null,
          repsMax: g.repMax != null ? g.repMax : null,
        };
        if (g.repsText) s.repsText = g.repsText;
        if (g.openEnded) s.openEnded = true;
        if (g.rir) s.rir = g.rir.slice();
        if (g.rpe != null) s.rpe = g.rpe;
        if (g.restSeconds != null) s.restSeconds = g.restSeconds;
        if (g.tempo) s.tempo = g.tempo;
        if (g.percent1RM != null) s.percent1RM = g.percent1RM;
        if (g.pyramid) s.pyramid = true;
        let w = g.weightKg != null ? g.weightKg : null;
        if (g.role === 'backoff' && g.weightFromTopSetFactor != null) {
          s.weightFromTopSetFactor = g.weightFromTopSetFactor;
          if (w == null && topWeight != null) w = Math.round(topWeight * g.weightFromTopSetFactor * 100) / 100;
        }
        if (w != null) { s.weightKg = w; s.weight = w; }
        if (s.repsMin == null && !s.repsText) s.reviewRequired = true;
        sets.push(s);
      }
    }
    return sets;
  }

  /* ---------------- main parse ---------------- */


  /* Balíček H: souhrn účetnictví řádků pro náhled importu. */
  function buildImportReport(plan, lineReport) {
    const lines = Array.isArray(lineReport) ? lineReport : (plan.importReport && plan.importReport.lines) || [];
    const counts = { cvik: 0, 'předpis': 0, 'poznámka': 0, nadpis: 0, 'nepřiřazený': 0 };
    for (const l of lines) if (counts[l.kind] != null) counts[l.kind]++;
    const unassigned = lines.filter((l) => l.kind === 'nepřiřazený' && !l.discarded);
    let exerciseCount = 0; let uncertainExercises = 0;
    for (const w of plan.weeks || []) for (const s of w.sessions || []) {
      for (const ex of s.exercises || []) {
        exerciseCount++;
        if (ex.reviewRequired) uncertainExercises++;
      }
    }
    const uncertainLines = lines.filter((l) => l.detail && /^nejistý/.test(l.detail)).length;
    const uncertain = Math.max(uncertainExercises, uncertainLines);
    return {
      totalLines: lines.length,
      exercises: exerciseCount,
      counts,
      unassigned,
      uncertain,
      lines,
      summary: lines.length + ' řádků → ' + exerciseCount + ' cviků, '
        + unassigned.length + ' nepřiřazených, ' + uncertain + ' nejistých',
    };
  }

  /* Rozpoznání stylu: přednost má repapex-styles.js (podpis předpisu),
   * bez něj lehká lokální detekce podle klíčových slov a schématu. */
  function detectStyleLite(plan) {
    const text = norm([plan.title, plan.introduction,
      ...(plan.weeks || []).flatMap((w) => (w.sessions || []).flatMap((s) => (s.exercises || []).map((e) => e.name + ' ' + (e.sourceText || ''))))].join('\n'));
    const exs = (plan.weeks || []).flatMap((w) => (w.sessions || []).flatMap((s) => s.exercises || []));
    const work = (e) => (e.sets || []).filter((x) => x.kind !== 'warmup');
    if (/fst[\s\-]?7/.test(text) || exs.some((e) => work(e).length === 7)) return { style: 'fst7', confidence: 85, reasons: ['7 sérií / FST-7 v textu'] };
    if (/nubret/.test(text) || exs.some((e) => work(e).length === 6)) return { style: 'nubret', confidence: 80, reasons: ['6 sérií / Nubret v textu'] };
    if (/\bkorte\b/.test(text) || exs.some((e) => work(e).some((x) => x.percent1RM != null))) return { style: 'korte', confidence: 80, reasons: ['% 1RM v předpisu'] };
    if (/\bgvt\b/.test(text) || exs.some((e) => work(e).length === 10)) return { style: 'gvt', confidence: 85, reasons: ['10×10'] };
    if (/doggcrapp|widowmaker/.test(text)) return { style: 'doggcrapp', confidence: 85, reasons: ['Doggcrapp / widowmaker'] };
    if (/blood and guts|heavy duty/.test(text)) return { style: 'heavy-duty', confidence: 85, reasons: ['Heavy Duty v textu'] };
    if (/kruhovy|circuit|stanoviste/.test(text)) return { style: 'circuit', confidence: 75, reasons: ['kruhový trénink v textu'] };
    if (exs.some((e) => work(e).some((x) => x.role === 'top') && work(e).some((x) => x.role === 'backoff'))) {
      return { style: 'top-backoff', confidence: 75, reasons: ['top set + back-off'] };
    }
    return { style: 'generic', confidence: 40, reasons: ['styl neurčen — předpis se bere doslova'] };
  }

  function applyDetectedStyle(plan, styleId) {
    try {
      const styles = typeof globalThis !== 'undefined' && globalThis.RepApexStyles;
      if (styles && styles.applyStyleToPlan) return styles.applyStyleToPlan(plan, styleId);
    } catch { /* fallback níže */ }
    const detected = styleId ? { style: styleId, confidence: 100, reasons: ['styl zvolen ručně'] } : detectStyleLite(plan);
    const out = JSON.parse(JSON.stringify(plan));
    out.style = detected.style;
    out.styleConfidence = detected.confidence;
    out.styleReasons = detected.reasons;
    const defaultRest = { fst7: 35, nubret: 45, korte: 180, gvt: 60, circuit: 20, 'heavy-duty': 150, doggcrapp: 120 }[detected.style] || 90;
    for (const w of out.weeks || []) for (const s of w.sessions || []) for (const ex of s.exercises || []) {
      ex.style = ex.style || detected.style;
      if (ex.restSeconds == null) ex.restSeconds = defaultRest;
      for (const set of ex.sets || []) if (set.kind !== 'warmup' && set.restSeconds == null) set.restSeconds = ex.restSeconds;
      if (!ex.instruction) ex.instruction = executionShort(ex);
    }
    return out;
  }

  /* Ruční přiřazení/zahození nepřiřazeného řádku z náhledu importu.
   * action: {type:'discard'} | {type:'exercise', sessionId} |
   *         {type:'note', sessionId, exerciseIndex} */
  function assignUnassignedLine(plan, lineNo, action) {
    const report = plan.importReport || buildImportReport(plan, []);
    const item = (report.lines || []).find((l) => l.line === lineNo && l.kind === 'nepřiřazený');
    if (!item) return { ok: false, error: 'Řádek není mezi nepřiřazenými.' };
    const act = action || { type: 'discard' };
    if (act.type === 'discard') {
      item.discarded = true;
      item.detail = 'zahozeno uživatelem';
    } else {
      let session = null;
      for (const w of plan.weeks || []) for (const s of w.sessions || []) {
        if (!act.sessionId || s.id === act.sessionId) { session = s; break; }
      }
      if (!session) return { ok: false, error: 'Trénink pro přiřazení nebyl nalezen.' };
      if (act.type === 'note') {
        const ex = session.exercises[act.exerciseIndex || 0];
        if (!ex) return { ok: false, error: 'Cvik pro poznámku nebyl nalezen.' };
        ex.notes = ((ex.notes || '') + ' ' + item.text).trim();
        ex.shortNote = buildShortNote(ex);
        item.kind = 'poznámka';
      } else {
        const reparsed = parsePlanText(['Den 1', item.text], { title: plan.title });
        const ex = reparsed.plan.weeks[0] && reparsed.plan.weeks[0].sessions[0]
          && reparsed.plan.weeks[0].sessions[0].exercises[0];
        if (!ex) {
          // Samotný název cviku: vytvoří se cvik k doplnění v náhledu
          // (žádné vymyšlené 3×10 — opakování doplní uživatel).
          const name = cleanExerciseName(item.text) || item.text;
          session.exercises.push({
            name, originalName: name, canonicalName: canonicalName(name), notes: '',
            muscleLabel: inferMuscle(name), equipment: inferEquipment(name),
            restSeconds: 90, techniques: [], restPause: null, dropSet: null,
            supersetGroup: null, supersetPosition: null,
            progression: progressionFor([]),
            sets: [{ kind: 'working', role: null, repsMin: null, repsMax: null, restSeconds: 90, reviewRequired: true }],
            reviewRequired: true,
            warnings: ['Předpis chyběl ve zdroji — doplň série a opakování.'],
            sourceText: item.text, sourcePages: [],
            instruction: '', shortNote: '',
          });
          const created = session.exercises[session.exercises.length - 1];
          created.instruction = executionShort(created);
          created.shortNote = buildShortNote(created);
          item.kind = 'cvik';
          item.detail = 'ručně přiřazeno (předpis k doplnění)';
          plan.importReport = buildImportReport(plan, report.lines);
          plan.reviewRequired = true;
          return { ok: true, report: plan.importReport };
        }
        session.exercises.push(ex);
        item.kind = 'cvik';
      }
      item.detail = 'ručně přiřazeno';
    }
    plan.importReport = buildImportReport(plan, report.lines);
    plan.reviewRequired = plan.importReport.unassigned.length > 0
      || (plan.weeks || []).some((w) => (w.sessions || []).some((s) => (s.exercises || []).some((e) => e.reviewRequired)));
    return { ok: true, report: plan.importReport };
  }

  function parsePlanText(lines, options) {
    const opts = options || {};
    const planTitle = clean(opts.title) || 'Importovaný plán';
    const rawLines = typeof lines === 'string'
      ? lines.split(/\r?\n/).map((text) => ({ text, page: null }))
      : (lines || []).map((l) => (typeof l === 'string' ? { text: l, page: null } : { text: clean(l && l.text), page: l && l.page != null ? l.page : null }));

    const warnings = [];
    const weeks = [];
    let week = null;
    let session = null;
    let current = null; // current exercise (prototype shape)
    let sessionCounter = 0;

    const ensureWeek = (number, label) => {
      week = weeks.find((w) => w.number === number);
      if (!week) { week = { number, label: label || 'Týden ' + number, notes: '', sessions: [] }; weeks.push(week); }
      return week;
    };
    const ensureSession = (title, page) => {
      ensureWeek(week ? week.number : 1);
      sessionCounter++;
      session = {
        id: 'w' + week.number + '-s' + sessionCounter,
        title: title || 'Trénink ' + sessionCounter,
        notes: '',
        sourcePages: page != null ? [page] : [],
        exercises: [],
      };
      week.sessions.push(session);
      current = null;
      return session;
    };

    const finishExercise = () => { current = null; };

    /* ---- Balíček H: účetnictví řádků ----
     * Každý neprázdný řádek zdroje dostane klasifikaci
     * cvik/předpis/poznámka/nadpis/nepřiřazený. Nic se tiše neztratí:
     * nepřiřazené a nejisté řádky jdou do plan.importReport a náhled
     * je ukáže s možností ručního přiřazení/zahození. */
    const lineReport = [];
    const globalProse = [];
    const classifyLine = (lineNo, text, page, kind, detail) => {
      lineReport.push({ line: lineNo, text, page: page != null ? page : null, kind, ...(detail ? { detail } : {}) });
    };
    const addTechniques = (ex, text) => {
      for (const t of detectTechniques(text)) {
        const existing = ex.techniques.find((x) => x.type === t.type);
        if (!existing) { ex.techniques.push(t); continue; }
        // Nedublovat techniky: opakovaná zmínka jen zpřesní počet/mikro-pauzu.
        if (t.count && (!existing.count || t.count > existing.count)) existing.count = t.count;
        if (t.microRestSec && t.microRestSec !== 15) existing.microRestSec = t.microRestSec;
        if (t.confidence === 'high') existing.confidence = 'high';
      }
    };
    const dashNoteOf = (line) => {
      const m = /\s[-–—]\s(.{8,})$/.exec(line);
      if (!m) return '';
      const note = m[1].trim();
      if (/^\d+\s*%/.test(note) || SETS_REPS_RE.test(note)) return '';
      return note.split(/\s+/).length >= 2 ? note : '';
    };
    const addExercise = (name, line, page, extra) => {
      if (!session) ensureSession(null, page);
      const ex = {
        name, originalName: name,
        notes: (extra && extra.notes) || dashNoteOf(line),
        setGroups: (extra && extra.setGroups) || parseSetGroups(line),
        techniques: [],
        supersetGroup: (extra && extra.supersetGroup) || null,
        supersetPosition: (extra && extra.supersetPosition) || null,
        sourceText: (extra && extra.sourceText) || line,
        sourcePages: page != null ? [page] : [],
        warnings: (extra && extra.warnings) || [],
      };
      addTechniques(ex, ex.sourceText);
      if (extra && extra.techniqueText) addTechniques(ex, extra.techniqueText);
      ex.progression = progressionFor(ex.setGroups);
      session.exercises.push(ex);
      if (page != null && !session.sourcePages.includes(page)) session.sourcePages.push(page);
      current = ex;
      return ex;
    };

    const SPLIT_HEADING_RE = /^(push|pull|legs|upper|lower|full\s*body|push\s*day|pull\s*day|leg\s*day|hrudnik|zada|nohy|ramena|ruce)(\s*[·\-–:]\s*.+)?$/;
    const PYRAMID_RE = /\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{1,2}/;
    const hasPrescriptionOf = (line) => {
      const n = norm(line);
      return SETS_REPS_RE.test(line) || AMRAP_SETS_RE.test(n) || SETS_ONLY_RE.test(line)
        || /top\s*set|back[\s\-]?off/i.test(line) || PYRAMID_RE.test(line)
        || (AMRAP_RE.test(n) && cleanExerciseName(line).length >= 3);
    };
    const prescriptionOnly = (line) => hasPrescriptionOf(line) && cleanExerciseName(line).length < 3;

    /* Tabulkový režim: hlavička mapuje sloupce, buňka „120 s“ je pauza. */
    let tableHeader = null;
    const headerKey = (cell) => {
      const c = norm(cell).replace(/[^a-z]/g, '');
      if (/^(cvik|exercise|nazev|name|pohyb)$/.test(c)) return 'name';
      if (/^(serie|sets|set|pocetserii)$/.test(c)) return 'sets';
      if (/^(opakovani|reps|rep|pocetopakovani)$/.test(c)) return 'reps';
      if (/^(pauza|rest|odpocinek|prestavka)$/.test(c)) return 'rest';
      if (/^(poznamka|note|notes|instrukce|technika)$/.test(c)) return 'note';
      if (/^(vaha|weight|kg|zatez)$/.test(c)) return 'weight';
      if (/^(den|day|trenink|session)$/.test(c)) return 'day';
      if (/^(rir|rpe)$/.test(c)) return c;
      return null;
    };
    const restCellSec = (cell) => {
      const m = /(\d+)\s*(?:[-–]\s*\d+\s*)?(s|sec|sekund|min|m)?\b/i.exec(clean(cell));
      if (!m) return null;
      const v = Number(m[1]);
      return /^m/i.test(m[2] || '') ? v * 60 : v;
    };
    const parseTableRow = (cells, line, page) => {
      const byKey = {};
      if (tableHeader) {
        tableHeader.forEach((key, i) => { if (key && cells[i] != null) byKey[key] = clean(cells[i]); });
      } else {
        // Bez hlavičky: název | předpis | pauza | poznámka pozičně.
        byKey.name = clean(cells[0]);
        for (const cell of cells.slice(1)) {
          const c = clean(cell);
          if (!byKey.sets && (SETS_REPS_RE.test(c) || /^\d+$/.test(c))) byKey.sets = c;
          else if (!byKey.rest && /^\d+\s*(s|sec|min)$/i.test(c)) byKey.rest = c;
          else if (!byKey.note && c) byKey.note = c;
        }
      }
      const name = cleanExerciseName(byKey.name || '');
      if (!name) return null;
      if (byKey.day && (!session || norm(session.title) !== norm(byKey.day))) {
        ensureSession(byKey.day, page);
      }
      const rest = byKey.rest ? restCellSec(byKey.rest) : null;
      const groups = [];
      const setsCell = clean(byKey.sets);
      const repsCell = clean(byKey.reps);
      if (SETS_REPS_RE.test(setsCell)) {
        groups.push(...parseSetGroups(setsCell + (rest ? ', pauza ' + rest + ' s' : '')));
      } else {
        const setCount = /^\d+$/.test(setsCell) ? Number(setsCell) : 1;
        const rm = /(\d+)\s*(?:[-–]\s*(\d+))?/.exec(repsCell);
        const g = { kind: 'working', role: null, sets: setCount };
        if (/amrap|do selhani/i.test(norm(repsCell))) { g.repMin = 1; g.repMax = null; g.openEnded = true; g.repsText = 'AMRAP'; }
        else if (rm) { g.repMin = Number(rm[1]); g.repMax = Number(rm[2] || rm[1]); }
        if (rest) g.restSeconds = rest;
        const w = num((byKey.weight || '').replace(/kg/i, ''));
        if (w != null) g.weightKg = w;
        const rirM = /(\d+)\s*(?:[-–]\s*(\d+))?/.exec(byKey.rir || '');
        if (rirM) g.rir = [Number(rirM[1]), Number(rirM[2] || rirM[1])];
        groups.push(g);
      }
      const warnings = [];
      if (!repsCell && !SETS_REPS_RE.test(setsCell)) warnings.push('V tabulce chybí opakování, zkontroluj v náhledu.');
      return addExercise(name, line, page, {
        setGroups: groups, notes: cleanInstruction(byKey.note || ''),
        techniqueText: (byKey.note || '') + ' ' + line, warnings,
      });
    };

    let supersetCounter = 0;
    const splitSupersetLine = (line) => {
      const isGiant = /giant[\s\-]?set/i.test(line);
      const isSuper = /super[\s\-]?set|superseri/i.test(norm(line));
      const body = line.replace(/^(giant[\s\-]?set|super[\s\-]?set|supers[ée]rie)\s*[:\-–]?\s*/i, '');
      const parts = body.split(/\s+\+\s+|\s+\/\s+/).map(clean).filter(Boolean);
      if (parts.length < 2) return null;
      const named = parts.filter((part) => hasPrescriptionOf(part) && /[A-Za-zÀ-ž]{3,}/.test(cleanExerciseName(part)));
      if (named.length < 2 || named.length !== parts.length) return null;
      if (!isSuper && !isGiant && parts.length > 2) return null;
      return { parts, giant: isGiant || parts.length >= 3 };
    };

    const nonEmpty = rawLines.map((l, i) => ({ ...l, lineNo: i + 1 })).filter((l) => clean(l.text));
    for (let idx = 0; idx < nonEmpty.length; idx++) {
      const { text: raw, page, lineNo } = nonEmpty[idx];
      const line = clean(raw);
      const nline = norm(line);

      const wm = WEEK_RE.exec(nline);
      if (wm) {
        ensureWeek(Number(wm[2]), line.replace(/[:.\-]+$/, ''));
        session = null; current = null; tableHeader = null;
        classifyLine(lineNo, line, page, 'nadpis');
        continue;
      }
      const dm = DAY_RE.exec(nline) || ORDINAL_DAY_RE.exec(nline) || WEEKDAY_RE.exec(nline);
      if ((dm && !SETS_REPS_RE.test(line)) || (SPLIT_HEADING_RE.test(nline) && !hasPrescriptionOf(line))) {
        ensureSession(line.replace(/[:.\-]+$/, ''), page);
        tableHeader = null;
        classifyLine(lineNo, line, page, 'nadpis');
        continue;
      }

      // Tabulka: hlavička / řádek s |
      if (line.includes('|')) {
        const cells = line.split('|').map(clean);
        const keys = cells.map(headerKey);
        if (keys.includes('name') && keys.filter(Boolean).length >= 2) {
          tableHeader = keys;
          classifyLine(lineNo, line, page, 'nadpis', 'hlavička tabulky');
          continue;
        }
        const ex = parseTableRow(cells, line, page);
        if (ex) {
          classifyLine(lineNo, line, page, 'cvik', ex.warnings.length ? 'nejistý: chybí opakování' : 'tabulkový řádek');
          continue;
        }
        classifyLine(lineNo, line, page, 'nepřiřazený', 'tabulkový řádek bez názvu cviku');
        warnings.push('Nepřiřazený tabulkový řádek: ' + line);
        continue;
      }

      const isNote = /^[-–•*]\s+/.test(line) || /^(poznamka|pozn\.|note|uwaga|technika|tip)\b/.test(nline);
      const hasPrescription = hasPrescriptionOf(line);

      const startsKeyword = /^\s*(rest[\s\-]?pause|rp\b|back[\s\-]?off|top\s*set|myo|drop[\s\-]?set|cluster|giant[\s\-]?set|super[\s\-]?set)/i.test(line);
      if (startsKeyword && current && !splitSupersetLine(line)) {
        if (/^\s*(back[\s\-]?off|top\s*set)/i.test(line)) {
          current.setGroups.push(...parseSetGroups(line));
          current.progression = progressionFor(current.setGroups);
        }
        addTechniques(current, line);
        current.sourceText += '\n' + line;
        classifyLine(lineNo, line, page, 'předpis');
        continue;
      }

      if (isNote && current && !hasPrescription) {
        const note = line.replace(/^[-–•*]\s+/, '').replace(/^(poznámka|poznamka|pozn\.|note|uwaga|technika|tip)\s*[:.\-]?\s*/i, '').trim();
        current.notes = (current.notes + ' ' + note).trim();
        addTechniques(current, line);
        current.sourceText += '\n' + line;
        classifyLine(lineNo, line, page, 'poznámka');
        continue;
      }

      // Název cviku na jednom řádku, předpis na dalším.
      if (!hasPrescription && !isNote && line.length >= 3 && line.length <= 70
        && line.split(/\s+/).length <= 8 && !/[.!?]$/.test(line)) {
        const next = nonEmpty[idx + 1];
        if (next && prescriptionOnly(clean(next.text))) {
          const name = cleanExerciseName(line) || line;
          const ex = addExercise(name, line + ' ' + clean(next.text), page, {
            setGroups: parseSetGroups(clean(next.text)),
            sourceText: line + '\n' + clean(next.text),
          });
          classifyLine(lineNo, line, page, 'cvik', 'název, předpis na dalším řádku');
          classifyLine(next.lineNo, clean(next.text), next.page, 'předpis', 'předpis k cviku ' + ex.name);
          idx++;
          continue;
        }
      }

      // Dlouhá věta je próza, ne cvik — i když obsahuje „7 sérií“.
      if (line.length > 80 && /[.!?]/.test(line) && line.split(/\s+/).length > 10) {
        if (current && session && session.exercises.length) {
          current.notes = (current.notes + ' ' + line).trim();
          current.sourceText += '\n' + line;
          classifyLine(lineNo, line, page, 'poznámka');
        } else {
          globalProse.push(line);
          classifyLine(lineNo, line, page, 'poznámka', 'globální text zdroje (úvod)');
        }
        continue;
      }

      if (hasPrescription) {
        const split = splitSupersetLine(line);
        if (split) {
          supersetCounter++;
          const group = String.fromCharCode(64 + ((supersetCounter - 1) % 26) + 1);
          split.parts.forEach((part, pi) => {
            addExercise(cleanExerciseName(part), part, page, {
              supersetGroup: group, supersetPosition: pi + 1, sourceText: line,
            });
          });
          classifyLine(lineNo, line, page, 'cvik',
            (split.giant ? 'giant set' : 'supersérie') + ' ' + group + ': ' + split.parts.length + ' cviky');
          continue;
        }
        const ss = SUPERSET_RE.exec(line);
        const name = cleanExerciseName(line);
        if (!name) {
          if (current) {
            current.setGroups.push(...parseSetGroups(line));
            current.progression = progressionFor(current.setGroups);
            addTechniques(current, line);
            current.sourceText += '\n' + line;
            classifyLine(lineNo, line, page, 'předpis', 'předpis bez názvu přiřazen k ' + current.name);
          } else {
            classifyLine(lineNo, line, page, 'nepřiřazený', 'předpis bez názvu cviku');
            warnings.push('Řádek bez názvu cviku: ' + line);
          }
          continue;
        }
        const prescriptionCount = (line.match(/\d+\s*[x×]\s*\d+/g) || []).length;
        const slepenec = prescriptionCount >= 2 && !/top\s*set|back[\s\-]?off/i.test(line);
        const ex = addExercise(name, line, page, {
          supersetGroup: ss ? ss[1].toUpperCase() : null,
          supersetPosition: ss ? Number(ss[2]) : null,
          warnings: slepenec
            ? ['Řádek obsahuje dva předpisy (možný slepenec sloupců) — zkontroluj, zda nechybí druhý cvik.']
            : [],
        });
        classifyLine(lineNo, line, page, 'cvik', slepenec ? 'nejistý: dva předpisy na řádku' : undefined);
        if (slepenec) warnings.push(ex.name + ': řádek obsahuje dva předpisy (možný slepenec).');
        continue;
      }

      if (!hasPrescription && line.split(/\s+/).length <= 6 && !/[.!?]$/.test(line)
        && (inferMuscle(line) || canonicalName(line)) && !detectTechniques(line).length) {
        classifyLine(lineNo, line, page, 'nepřiřazený', 'název cviku bez předpisu');
        warnings.push('Nepřiřazený řádek (cvik bez předpisu): ' + line);
        continue;
      }
      if (current && detectTechniques(line).length) {
        addTechniques(current, line);
        current.notes = (current.notes + ' ' + line).trim();
        current.sourceText += '\n' + line;
        classifyLine(lineNo, line, page, 'poznámka');
        continue;
      }
      if (current && line.length > 3 && session && session.exercises.length) {
        current.notes = (current.notes + ' ' + line).trim();
        current.sourceText += '\n' + line;
        classifyLine(lineNo, line, page, 'poznámka');
        continue;
      }
      // Globální próza před prvním cvikem: nabídne se jako úvod plánu.
      if (line.length > 40 || /[.!?]$/.test(line)) {
        globalProse.push(line);
        classifyLine(lineNo, line, page, 'poznámka', 'globální text zdroje (úvod)');
        continue;
      }
      if (inferMuscle(line) || canonicalName(line)) {
        classifyLine(lineNo, line, page, 'nepřiřazený', 'název cviku bez předpisu');
        warnings.push('Nepřiřazený řádek (cvik bez předpisu): ' + line);
        continue;
      }
      classifyLine(lineNo, line, page, 'nadpis');
    }
    finishExercise();

    if (!weeks.length || !weeks.some((w) => w.sessions.length)) {
      warnings.push('Nepodařilo se najít žádný tréninkový den.');
    }

    // Map prototype exercises onto the built-in plan model.
    let planReview = false;
    for (const w of weeks) {
      for (const s of w.sessions) {
        s.exercises = s.exercises.map((ex) => {
          const sets = expandSets(ex.setGroups);
          const rp = ex.techniques.filter((t) => t.type === 'rest_pause');
          const restPause = rp.length
            ? { count: Math.max(...rp.map((t) => t.count || 1)), microRestSec: rp[0].microRestSec || 15 }
            : null;
          const drop = ex.techniques.find((t) => t.type === 'drop_set');
          const techniqueStrings = [];
          if (restPause) techniqueStrings.push('rest-pause');
          if (drop) techniqueStrings.push('shazovaná');
          if (ex.techniques.some((t) => t.type === 'cluster')) techniqueStrings.push('cluster');
          if (ex.techniques.some((t) => t.type === 'myo_reps')) techniqueStrings.push('myo-reps');
          if (ex.techniques.some((t) => t.type === 'partials')) techniqueStrings.push('částečná');
          if (ex.supersetGroup) techniqueStrings.push('supersérie');
          if (ex.techniques.some((t) => t.type === 'giant_set')) techniqueStrings.push('giant set');
          if (ex.techniques.some((t) => t.type === 'to_failure')) techniqueStrings.push('do selhání');
          if (sets.some((x) => x.tempo)) techniqueStrings.push('tempo');
          if (sets.some((x) => x.percent1RM != null)) techniqueStrings.push('% 1RM');
          if (sets.some((x) => x.role === 'top' || x.role === 'backoff')) techniqueStrings.push('top-backoff');

          const exWarnings = ex.warnings.slice();
          const missingReps = sets.some((x) => x.repsMin == null && !x.repsText);
          if (missingReps) exWarnings.push('Chybí rozsah opakování, zkontroluj v náhledu.');
          if (rp.some((t) => t.confidence === 'medium')) exWarnings.push('Počet rest-pause nebyl v PDF uveden, předpokládá se 1.');
          if (!sets.some((x) => x.kind === 'working')) exWarnings.push('Cvik nemá pracovní sérii.');
          const reviewRequired = exWarnings.length > 0;
          if (reviewRequired) planReview = true;
          warnings.push(...exWarnings.map((x) => ex.name + ': ' + x));

          const restSeconds = (sets.find((x) => x.restSeconds != null) || {}).restSeconds || null;
          const mapped = {
            name: ex.name,
            originalName: ex.originalName,
            canonicalName: canonicalName(ex.name),
            notes: ex.notes,
            muscleLabel: inferMuscle(ex.name),
            equipment: inferEquipment(ex.name),
            restSeconds,
            techniques: techniqueStrings,
            restPause,
            dropSet: drop ? { count: drop.count || 1, pct: drop.pct != null ? drop.pct : null } : null,
            supersetGroup: ex.supersetGroup,
            supersetPosition: ex.supersetPosition,
            progression: ex.progression,
            sets,
            reviewRequired,
            warnings: exWarnings,
            sourceText: ex.sourceText,
            sourcePages: ex.sourcePages,
          };
          mapped.instruction = executionShort(mapped);
          mapped.shortNote = buildShortNote(mapped);
          return mapped;
        });
      }
    }

    const plan = {
      id: 'custom-' + slug(planTitle),
      title: planTitle,
      // Balíček H: globální próza zdroje se nabídne jako úvod místo šablony.
      introduction: globalProse.length ? cleanInstruction(globalProse.join(' '), 1200) : '',
      sourceIntroduction: globalProse.length ? globalProse.join('\n') : null,
      source: 'pdf_import_local',
      weeks,
      warnings,
      reviewRequired: planReview,
    };
    // Rozpoznání stylu (podpis předpisu) + doplnění pauz/progrese/instrukcí.
    const styled = applyDetectedStyle(plan);
    Object.assign(plan, styled);
    plan.importReport = buildImportReport(plan, lineReport);
    if (plan.importReport.unassigned.length) plan.reviewRequired = true;
    return { plan, warnings, report: plan.importReport };
  }

  /* ---------------- validation (stricter than core.validate) ---------------- */

  function validatePlan(plan) {
    const errors = [];
    if (!plan || !clean(plan.id) || !clean(plan.title)) errors.push('Plán nemá název.');
    const weeks = (plan && plan.weeks) || [];
    if (!weeks.length) errors.push('Plán neobsahuje žádný týden.');
    const sessionIds = new Set();
    for (const w of weeks) {
      if (!intIn(w.number, 1, 104)) errors.push('Neplatné číslo týdne.');
      for (const s of w.sessions || []) {
        if (!clean(s.id)) errors.push('Trénink bez identifikátoru.');
        if (sessionIds.has(s.id)) errors.push('Duplicitní trénink: ' + s.id);
        sessionIds.add(s.id);
        if (!(s.exercises || []).length) errors.push('Trénink „' + (s.title || s.id) + '“ neobsahuje cviky.');
        for (const e of s.exercises || []) {
          if (!clean(e.name)) errors.push('Cvik bez názvu.');
          if (!(e.sets || []).length) errors.push(e.name + ': chybí série.');
          (e.sets || []).forEach((set, i) => {
            const tag = e.name + ', série ' + (i + 1) + ': ';
            if (!['working', 'warmup'].includes(set.kind)) errors.push(tag + 'určete pracovní/zahřívací sérii.');
            const lo = set.repsMin, hi = set.repsMax;
            const open = hi === null && set.openEnded === true && intIn(lo, 1, 500);
            const textOnly = lo == null && hi == null && clean(set.repsText);
            if (!open && !textOnly && !(intIn(lo, 1, 500) && intIn(hi, 1, 500) && lo <= hi)) {
              errors.push(tag + 'doplňte opakování od–do.');
            }
            if (set.weightKg != null && !(Number.isFinite(set.weightKg) && set.weightKg >= 0 && set.weightKg <= 5000)) errors.push(tag + 'neplatná váha.');
            if (set.weightFromTopSetFactor != null && !(set.weightFromTopSetFactor > 0 && set.weightFromTopSetFactor <= 2)) errors.push(tag + 'neplatný faktor back-offu.');
            if (set.restSeconds != null && !(Number.isFinite(set.restSeconds) && set.restSeconds >= 0 && set.restSeconds <= 3600)) errors.push(tag + 'neplatná pauza.');
          });
          if (!(e.sets || []).some((x) => x.kind === 'working')) errors.push(e.name + ': je potřeba alespoň jedna pracovní série.');
        }
      }
    }
    return errors;
  }

  function buildShortNotes(plan) {
    const out = {};
    for (const w of plan.weeks || []) {
      for (const s of w.sessions || []) {
        (s.exercises || []).forEach((ex, idx) => {
          if (!ex.shortNote) ex.shortNote = buildShortNote(ex);
          const entry = { originalName: ex.originalName || ex.name, note: ex.shortNote };
          out[s.id + ':' + idx] = entry;
          out[s.id + '|' + (ex.originalName || ex.name)] = entry;
        });
      }
    }
    return out;
  }


  /* ---------------- URL / HTML / text import ---------------- */

  const HTML_ENTITIES = {
    nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
    ndash: '–', mdash: '—', minus: '−', times: '×', rsquo: '’', lsquo: '‘',
    rdquo: '”', ldquo: '“', hellip: '…', deg: '°', middot: '·', bull: '•',
    eacute: 'é', aacute: 'á', iacute: 'í', oacute: 'ó', uacute: 'ú',
    ccaron: 'č', dcaron: 'ď', ecaron: 'ě', ncaron: 'ň', rcaron: 'ř', scaron: 'š', tcaron: 'ť', zcaron: 'ž',
    uring: 'ů', Ccaron: 'Č', Scaron: 'Š', Zcaron: 'Ž', Rcaron: 'Ř', Ecaron: 'Ě',
  };
  function decodeHtmlEntities(text) {
    let out = String(text || '');
    out = out.replace(/&#x([0-9a-f]+);/gi, (m, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    });
    out = out.replace(/&#(\d+);/g, (m, dec) => {
      const n = Number(dec);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    });
    out = out.replace(/&([a-zA-Z][a-zA-Z0-9]+);/g, (m, name) => {
      if (name === 'amp') return m; // decode &amp; last so "&amp;nbsp;" stays literal
      return Object.prototype.hasOwnProperty.call(HTML_ENTITIES, name) ? HTML_ENTITIES[name] : m;
    });
    return out.replace(/&amp;/g, '&');
  }

  function linesFromRawTexts(texts) {
    const cleaned = (texts || []).map((t) => clean(t)).filter(Boolean);
    const counts = new Map();
    for (const t of cleaned) {
      const key = norm(t);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    // Repeated short digit-free lines are navigation/menu noise.
    const kept = cleaned.filter((t) => {
      const key = norm(t);
      const isNavNoise = counts.get(key) > 3 && t.length <= 40 && !/\d/.test(t);
      return !isNavNoise;
    });
    return kept.map((text, i) => ({ text, page: 1, y: 100000 - i }));
  }

  // Pure HTML -> plan lines (no DOM, Node-testable). Block elements become
  // line breaks, table cells are separated, scripts/navigation are dropped.
  function htmlToLines(html) {
    let s = String(html || '');
    s = s.replace(/<!--[\s\S]*?-->/g, ' ');
    s = s.replace(/<(script|style|nav|footer|header|aside|noscript|svg|iframe|form|select|button)\b[\s\S]*?<\/\1\s*>/gi, ' ');
    s = s.replace(/<(script|style)\b[^>]*>[\s\S]*$/gi, ' ');
    s = s.replace(/<br\s*\/?>/gi, '\n');
    s = s.replace(/<\/(td|th)\s*>/gi, ' | ');
    s = s.replace(/<\/(p|div|li|tr|h[1-6]|section|article|table|ul|ol|blockquote|pre|figure|figcaption|main)\s*>/gi, '\n');
    s = s.replace(/<(p|div|li|tr|h[1-6]|section|article|table|ul|ol|blockquote|pre|figure|figcaption|main)\b[^>]*>/gi, '\n');
    s = s.replace(/<[^>]+>/g, ' ');
    s = decodeHtmlEntities(s);
    const texts = s.split(/\r?\n/).map((t) => t.replace(/\s+/g, ' ').replace(/\s*\|\s*$/g, '').trim());
    return linesFromRawTexts(texts);
  }

  function textToLines(text) {
    return linesFromRawTexts(String(text || '').split(/\r?\n/).map((t) => t.replace(/\s+/g, ' ').trim()));
  }

  function htmlTitle(html) {
    const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html || ''));
    if (!m) return null;
    const t = clean(decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' '));
    return t || null;
  }

  function titleFromUrl(u) {
    try {
      const url = new URL(u);
      const seg = url.pathname.split('/').filter(Boolean).pop() || url.hostname;
      const base = decodeURIComponent(seg).replace(/\.(pdf|json|html?|txt)$/i, '').replace(/[-_]+/g, ' ').trim();
      return base ? base.charAt(0).toUpperCase() + base.slice(1) : url.hostname;
    } catch { return 'Importovaný plán'; }
  }

  function fileNameFromUrl(u, fallback) {
    try {
      const url = new URL(u);
      const seg = decodeURIComponent(url.pathname.split('/').filter(Boolean).pop() || '');
      return seg || fallback;
    } catch { return fallback; }
  }

  // Fetch a plan source (PDF / JSON / HTML / text) for the URL import.
  // Pure apart from global fetch, so Node tests can stub fetch.
  async function fetchPlanSource(url, onProgress, opts) {
    const timeoutMs = (opts && opts.timeoutMs) || 20000;
    const raw = clean(url);
    let parsed;
    try { parsed = new URL(raw); } catch { throw Error('Zadejte platnou adresu začínající http:// nebo https://.'); }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw Error('Odkaz musí začínat http:// nebo https://.');
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    let res;
    try {
      onProgress && onProgress('Stahuji obsah odkazu…');
      res = await fetch(parsed.href, {
        method: 'GET',
        redirect: 'follow',
        headers: { Accept: 'application/pdf,application/json,text/html,text/plain,*/*' },
        ...(controller ? { signal: controller.signal } : {}),
      });
    } catch (e) {
      if (e && (e.name === 'AbortError' || /abort/i.test(String(e.message || '')))) {
        throw Error('Načtení odkazu trvalo příliš dlouho (limit ' + Math.round(timeoutMs / 1000) + ' s). Zkuste to znovu, nebo stáhněte soubor a importujte ho.');
      }
      throw Error('Stránka nedovoluje stažení z aplikace – stáhněte PDF a importujte soubor, nebo vložte text plánu níže.');
    } finally {
      if (timer) clearTimeout(timer);
    }
    if (!res || !res.ok) {
      throw Error('Odkaz vrátil chybu HTTP ' + (res ? res.status : '?') + '. Zkontrolujte adresu, nebo stáhněte soubor a importujte ho.');
    }
    const contentType = String((res.headers && res.headers.get && res.headers.get('content-type')) || '').toLowerCase();
    const finalUrl = res.url || parsed.href;
    const pathName = (() => { try { return new URL(finalUrl).pathname.toLowerCase(); } catch { return ''; } })();
    const buf = new Uint8Array(await res.arrayBuffer());
    const isPdf = contentType.includes('application/pdf') || pathName.endsWith('.pdf') ||
      (buf.length > 4 && buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46); // %PDF
    if (isPdf) {
      let fileName = fileNameFromUrl(finalUrl, 'plan-z-odkazu.pdf');
      if (!/\.pdf$/i.test(fileName)) fileName += '.pdf';
      return { kind: 'pdf', bytes: buf, fileName, title: titleFromUrl(finalUrl), sourceName: fileName, url: finalUrl };
    }
    const text = new TextDecoder('utf-8').decode(buf);
    const trimmed = text.replace(/^\uFEFF/, '').trim();
    const looksJson = contentType.includes('json') || pathName.endsWith('.json') || trimmed.startsWith('{') || trimmed.startsWith('[');
    if (looksJson) {
      try {
        const json = JSON.parse(trimmed);
        if (json && Array.isArray(json.weeks)) {
          return { kind: 'json', plan: json, title: clean(json.title) || titleFromUrl(finalUrl), sourceName: fileNameFromUrl(finalUrl, 'plan.json'), url: finalUrl };
        }
      } catch { /* not JSON after all — fall through to text/HTML */ }
    }
    const looksHtml = contentType.includes('html') || /<(html|body|div|p|table|h[1-6]|ul|li)\b/i.test(text.slice(0, 4000));
    if (looksHtml) {
      return { kind: 'html', lines: htmlToLines(text), title: htmlTitle(text) || titleFromUrl(finalUrl), sourceName: parsed.hostname, url: finalUrl };
    }
    return { kind: 'text', lines: textToLines(text), title: titleFromUrl(finalUrl), sourceName: parsed.hostname, url: finalUrl };
  }

  // Light normalization for JSON plans arriving from a URL/file so the
  // preview can edit them like locally parsed plans.
  function normalizeJsonPlan(raw, opts) {
    const o = opts || {};
    const plan = JSON.parse(JSON.stringify(raw || {}));
    // Balíček A: foreign control fields must not survive import - _reimport
    // would overwrite another stored plan, history/dataVersion would fake
    // the version lineage. The id is always regenerated from the title
    // (same rule as core.planIdForTitle, the single id generator).
    delete plan._reimport; delete plan.history; delete plan.dataVersion; delete plan.savedAt;
    plan.title = clean(plan.title) || clean(o.title) || 'Importovaný plán';
    plan.id = 'custom-' + slug(plan.title);
    plan.introduction = plan.introduction || '';
    plan.source = plan.source || 'url_import';
    if (o.sourceName) plan.sourceFile = o.sourceName;
    if (o.url) plan.sourceUrl = o.url;
    plan.weeks = Array.isArray(plan.weeks) ? plan.weeks : [];
    plan.weeks.forEach((w, wi) => {
      w.number = Number.isInteger(w.number) ? w.number : wi + 1;
      w.label = w.label || 'Týden ' + w.number;
      w.sessions = Array.isArray(w.sessions) ? w.sessions : [];
      w.sessions.forEach((s, si) => {
        s.id = clean(s.id) || 'w' + w.number + '-s' + (si + 1);
        s.title = s.title || 'Trénink ' + (si + 1);
        s.exercises = Array.isArray(s.exercises) ? s.exercises : [];
        s.exercises.forEach((ex) => {
          ex.originalName = ex.originalName || ex.name;
          if (!ex.canonicalName) ex.canonicalName = canonicalName(ex.name);
          if (ex.libraryId != null) ex.libraryId = String(ex.libraryId);
          ex.techniques = Array.isArray(ex.techniques) ? ex.techniques : [];
          ex.warnings = Array.isArray(ex.warnings) ? ex.warnings : [];
          ex.sets = (Array.isArray(ex.sets) ? ex.sets : []).map((set) => {
            const out = { ...set };
            out.kind = out.kind === 'warmup' ? 'warmup' : 'working';
            out.role = out.role || null;
            if (out.repsMin == null && out.reps != null) out.repsMin = out.reps;
            if (out.repsMax == null) out.repsMax = out.repsMin;
            if (out.weightKg == null && out.weight != null) out.weightKg = out.weight;
            if (out.weightKg != null) out.weight = out.weightKg;
            return out;
          });
          if (!ex.shortNote) ex.shortNote = buildShortNote(ex);
        });
      });
    });
    const styled = applyDetectedStyle(plan);
    Object.assign(plan, styled);
    plan.shortNotes = buildShortNotes(plan);
    return plan;
  }

  /* ---------------- safety adaptation ("podle našich pravidel") ---------------- */

  const FORCED_RE = /forced\s*reps?|vynucen\w*\s+opakov|dopomoc|partner[\s\-]?assisted|spotter|asistovan\w*\s+opakov|s\s+dopomoc/i;
  const FORCED_NEGATION_RE = /bez\s+(dopomoc|asistence|vynucen)|zadn\w*\s+vynucen|no\s+forced|bez\s+partnera|samostatn/i;
  const DANGER_RP_RE = /drep|squat|mrtvy\s*tah|deadlift|good\s*morning|predklon\s+s\s+(velkou\s+)?cinkou/;
  const FORCED_PROPOSAL = 'Vynucená opakování s dopomocí nahrazena rest-pause / technickým selháním (RIR 0–1).';

  function exerciseText(ex) {
    return [ex.name, ex.originalName, ex.notes, ex.shortNote, ex.sourceText,
      ...(Array.isArray(ex.techniques) ? ex.techniques : [])].filter(Boolean).join('\n');
  }
  function hasForcedReps(ex) {
    const text = exerciseText(ex);
    // Ignore negated mentions ("bez dopomoci", "žádné vynucené opakování").
    const segments = text.split(/[\n.;]/).filter((seg) => !FORCED_NEGATION_RE.test(norm(seg)));
    return segments.some((seg) => FORCED_RE.test(seg) || FORCED_RE.test(norm(seg)));
  }
  function isBarbellExercise(ex) {
    const eq = inferEquipment(ex.name || '');
    if (eq === 'stroj' || eq === 'kladka' || eq === 'jednoručky' || eq === 'vlastní váha' || eq === 'kettlebell') return false;
    if (eq === 'velká činka') return true;
    return /barbell|velk[ao]u?\s*cink|\bosa\b|ez\s*cink/.test(norm(ex.name || ''));
  }
  function isDangerRpExercise(ex) {
    const n = norm(ex.name || '');
    if (!DANGER_RP_RE.test(n)) return false;
    // Machine variants (hack squat, Smith, leg press) stay safe for rest-pause.
    if (/hack|smith|multipress|stroj|machine|leg\s*press|pendulum/.test(n)) return false;
    return true;
  }

  // Applies Honza's safety rules to an imported plan. Every change is
  // surfaced via exercise warnings + reviewRequired so the preview shows it.
  // Idempotent: calling it twice does not duplicate warnings.
  function adaptPlanForRules(plan) {
    const added = [];
    if (!plan || !Array.isArray(plan.weeks)) return added;
    plan.warnings = Array.isArray(plan.warnings) ? plan.warnings : [];
    const flag = (ex, message) => {
      ex.warnings = Array.isArray(ex.warnings) ? ex.warnings : [];
      if (!ex.warnings.includes(message)) ex.warnings.push(message);
      ex.reviewRequired = true;
      plan.reviewRequired = true;
      const full = ex.name + ': ' + message;
      if (!plan.warnings.includes(full)) { plan.warnings.push(full); added.push(full); }
    };
    for (const w of plan.weeks) {
      for (const s of w.sessions || []) {
        for (const ex of s.exercises || []) {
          let changed = false;
          if (hasForcedReps(ex)) {
            ex.techniques = (ex.techniques || []).filter((t) => !FORCED_RE.test(String(t)) && !FORCED_RE.test(norm(String(t))));
            ex.notes = ((ex.notes || '') + ' ' + FORCED_PROPOSAL).trim();
            flag(ex, FORCED_PROPOSAL);
            changed = true;
          }
          if (ex.restPause) {
            if (!(ex.restPause.count >= 1)) { ex.restPause = null; changed = true; }
            else if (!(ex.restPause.microRestSec > 0)) {
              ex.restPause.microRestSec = 15;
              flag(ex, 'Mikro-pauza rest-pause nebyla uvedena, doplněno 15 s.');
              changed = true;
            }
          }
          if (ex.restPause && isDangerRpExercise(ex)) {
            ex.restPause = null;
            ex.techniques = (ex.techniques || []).filter((t) => !/rest[-\s]?pause/i.test(String(t)));
            for (const set of ex.sets || []) if (set.kind === 'working') set.rir = [0, 1];
            flag(ex, 'Rest-pause na tomto cviku s volnou činkou je nebezpečná — odebrána, série končí na technickém selhání (RIR 0–1).');
            changed = true;
          } else if (ex.restPause && isBarbellExercise(ex)) {
            flag(ex, 'Rest-pause na volné čince jen s bezpečnostními zarážkami / multipressem.');
          }
          if (changed) ex.shortNote = buildShortNote(ex);
        }
      }
    }
    return added;
  }

  /* ---------------- catalog metadata, stats, introduction ---------------- */

  function planStats(plan) {
    const weeks = (plan && plan.weeks) || [];
    let sessions = 0, exercises = 0;
    for (const w of weeks) for (const s of w.sessions || []) { sessions++; exercises += (s.exercises || []).length; }
    return { weeks: weeks.length, sessions, exercises };
  }

  function pluralCs(n, one, few, many) { return n === 1 ? one : (n >= 2 && n <= 4 ? few : many); }

  function formatPlanStats(plan) {
    const st = planStats(plan);
    return st.weeks + ' ' + pluralCs(st.weeks, 'týden', 'týdny', 'týdnů') + ' · ' +
      st.sessions + ' ' + pluralCs(st.sessions, 'trénink', 'tréninky', 'tréninků') + ' · ' +
      st.exercises + ' ' + pluralCs(st.exercises, 'cvik', 'cviky', 'cviků');
  }

  const SOURCE_BADGES = { pdf: 'PDF', url: 'Odkaz', text: 'Text', json: 'JSON', copy: 'Kopie', custom: 'Vlastní plán' };

  function hostnameOf(url) { try { return new URL(url).hostname; } catch { return ''; } }

  // Display metadata for a custom plan, with backward compatibility for
  // plans imported before import metadata existed (sourceFile/sourceUrl).
  function sourceMetaOf(plan) {
    const p = plan || {};
    let type = ['pdf', 'url', 'text', 'json', 'copy'].includes(p.sourceType) ? p.sourceType : null;
    const file = clean(p.sourceFile);
    if (!type) {
      if (file === 'vložený text') type = 'text';
      else if (p.sourceUrl) type = 'url';
      else if (/\.json$/i.test(file)) type = 'json';
      else if (/\.pdf$/i.test(file) || p.source === 'pdf_import_local' || p.source === 'pdf_import_gemini' || file) type = 'pdf';
      else type = 'custom';
    }
    let name = clean(p.sourceName);
    if (!name) {
      if (type === 'text') name = 'vložený text';
      else if (type === 'url') name = hostnameOf(p.sourceUrl) || file || 'odkaz';
      else name = file || 'Vlastní plán';
    }
    return { type, badge: SOURCE_BADGES[type], name, importedAt: clean(p.importedAt) || null };
  }

  const ADAPTATION_MARKERS = [FORCED_PROPOSAL, 'nebezpečná', 'Mikro-pauza rest-pause nebyla uvedena', 'bezpečnostními zarážkami'];

  function adaptedExerciseCount(plan) {
    let n = 0;
    for (const w of (plan && plan.weeks) || []) for (const s of w.sessions || []) for (const ex of s.exercises || []) {
      if ((ex.warnings || []).some((x) => ADAPTATION_MARKERS.some((m) => String(x).includes(m)))) n++;
    }
    return n;
  }

  // Generated introduction so imported plans read like built-in ones in
  // the plan detail: source, structure, adaptations, progression rules.
  function buildIntroduction(plan, opts) {
    const o = opts || {};
    const meta = sourceMetaOf(plan);
    const sourceLabel = clean(o.sourceLabel) || meta.name;
    const lines = [];
    lines.push('Importovaný plán' + (sourceLabel && sourceLabel !== 'Vlastní plán' ? ' ze zdroje: ' + sourceLabel : '') + '.');
    lines.push('Struktura: ' + formatPlanStats(plan) + '.');
    const adapted = adaptedExerciseCount(plan);
    if (adapted) lines.push('Bezpečnostní adaptace podle pravidel RepApex proběhly u ' + adapted + ' ' + pluralCs(adapted, 'cviku', 'cviků', 'cviků') + ' (vynucená opakování a nebezpečné rest-pause byly upraveny; podrobnosti jsou u jednotlivých cviků).');
    if (plan.style && plan.style !== 'generic') {
      lines.push('Rozpoznaný styl: ' + plan.style + (plan.styleConfidence ? ' (jistota ' + plan.styleConfidence + ' %)' : '')
        + ((plan.styleReasons || []).length ? ' — ' + plan.styleReasons.join('; ') : '') + '.');
    }
    lines.push('Progrese se řídí předpisem a stylem plánu (Double Progression, top set + back-off, FST-7, Nubret, Korte podle % 1RM).');
    return lines.join('\n');
  }

  // Stamps import metadata (importedAt, sourceType, sourceName) and a
  // generated introduction when the plan has none. core.validate tolerates
  // these extra fields, so they live directly on the plan.
  function stampImportMeta(plan, meta) {
    const m = meta || {};
    if (!plan) return plan;
    if (m.sourceType) plan.sourceType = m.sourceType;
    if (m.sourceName) plan.sourceName = m.sourceName;
    plan.importedAt = m.at || new Date().toISOString();
    if (!clean(plan.introduction)) plan.introduction = buildIntroduction(plan, { sourceLabel: plan.sourceName });
    return plan;
  }

  function renamePlan(plan, title) {
    const t = clean(title);
    if (!plan || !t) return false;
    plan.title = t;
    return true;
  }

  function exportPlanJson(plan) {
    const copy = JSON.parse(JSON.stringify(plan || {}));
    copy.shortNotes = buildShortNotes(copy);
    return { fileName: slug(copy.title || 'plan') + '.json', json: JSON.stringify(copy, null, 2) };
  }

  return {
    parsePlanText,
    itemsToLines,
    pagesToLines,
    validatePlan,
    buildShortNotes,
    buildShortNote,
    htmlToLines,
    textToLines,
    fetchPlanSource,
    normalizeJsonPlan,
    adaptPlanForRules,
    planStats,
    formatPlanStats,
    sourceMetaOf,
    adaptedExerciseCount,
    buildIntroduction,
    stampImportMeta,
    renamePlan,
    exportPlanJson,
    inferMuscle,
    inferEquipment,
    canonicalName,
    slug,
    buildImportReport,
    applyDetectedStyle,
    assignUnassignedLine,
    cleanInstruction,
    translatePhrases,
    _internals: { parseSetGroups, detectTechniques, cleanExerciseName, expandSets, detectStyleLite, columnSplit },
  };
});
