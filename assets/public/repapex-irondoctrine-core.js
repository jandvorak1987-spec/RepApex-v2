/* RepApex Iron balíčky 3–5 (v1.4.86) — čistá logika bez DOM.
 * Balíček 3: výživa lehce (cíle pro tréninkový/volný den, protokol
 * suplementů s odškrtnutím na dnešek). Balíček 4: model sdíleného
 * obrázku tréninku, tisknutelný export plánu a sestavení PDF z JPEG
 * stránek vykreslených na canvas (pdf.min.js je jen čtečka, generovat
 * neumí; textové PDF by bez vloženého fontu rozbilo českou diakritiku).
 * Data žijí aditivně v S.repapexCoach.nutrition a přežívají
 * zálohu/obnovu stejně jako zbytek repapexCoach. Žádné fotky/base64,
 * žádné vymyšlené osobní údaje — výchozí stav je prázdný.
 * Funguje v prohlížeči (global RepApexIronCore) i v Node (testy). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RepApexIronCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const clean = (x, max) => (typeof x === 'string' ? x.trim().slice(0, max || 200) : '');
  const arr = (x) => (Array.isArray(x) ? x : []);
  const isIsoDay = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

  /* ---------------- Balíček 3: výživa ---------------- */

  const TARGET_FIELDS = ['kcal', 'protein', 'carbs', 'fat'];
  const TARGET_MAX = { kcal: 20000, protein: 2000, carbs: 2000, fat: 2000 };
  const MAX_SUPPLEMENTS = 30;

  function emptyTargets() {
    return { kcal: null, protein: null, carbs: null, fat: null };
  }
  // Jedna hodnota cíle: prázdné/neplatné/mimo rozsah = null (nenastaveno).
  // Nikdy nevymýšlíme číslo za uživatele.
  function targetValue(field, value) {
    if (value === null || value === undefined || value === '') return null;
    const n = Number(String(value).replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0 || n > (TARGET_MAX[field] || 20000)) return null;
    return Math.round(n);
  }
  function normalizeTargets(raw) {
    const out = emptyTargets();
    if (!raw || typeof raw !== 'object') return out;
    for (const f of TARGET_FIELDS) out[f] = targetValue(f, raw[f]);
    return out;
  }
  function targetsSet(t) {
    return !!t && TARGET_FIELDS.some((f) => t[f] !== null && t[f] !== undefined);
  }
  // Energie z maker (4/4/9 kcal na gram) — jen kontrolní součet pro UI.
  function macroKcal(t) {
    if (!t || (t.protein == null && t.carbs == null && t.fat == null)) return null;
    return 4 * (t.protein || 0) + 4 * (t.carbs || 0) + 9 * (t.fat || 0);
  }

  function normalizeSupplement(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    const name = clean(raw.name, 60);
    if (!name) return null;
    return {
      id: clean(raw.id, 48) || ('sup-' + (index + 1)),
      name,
      dose: clean(raw.dose, 40),
      when: clean(raw.when, 60),
    };
  }

  /* Normalizace celého bloku výživy. Odškrtnutí suplementů i ruční
   * přepnutí dne platí jen pro den, kdy vznikly — jiný den znamená
   * prázdné odškrtnutí a žádné ruční přepnutí. Historie odškrtnutí
   * se tedy nehromadí: drží se jediný den. Neznámá pole se zahodí,
   * aby stav nenabobtnal. */
  function normalizeNutrition(raw, todayIso) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const supplements = arr(src.supplements)
      .map(normalizeSupplement).filter(Boolean).slice(0, MAX_SUPPLEMENTS);
    const ids = new Set(supplements.map((s) => s.id));
    const takenRaw = src.taken && typeof src.taken === 'object' ? src.taken : {};
    const taken = isIsoDay(todayIso) && takenRaw.date === todayIso
      ? { date: todayIso, ids: [...new Set(arr(takenRaw.ids).filter((id) => ids.has(id)))] }
      : { date: isIsoDay(todayIso) ? todayIso : null, ids: [] };
    const ov = src.dayOverride && typeof src.dayOverride === 'object' ? src.dayOverride : null;
    const dayOverride = ov && isIsoDay(todayIso) && ov.date === todayIso
      && (ov.kind === 'training' || ov.kind === 'rest')
      ? { date: todayIso, kind: ov.kind }
      : null;
    return {
      targets: {
        training: normalizeTargets(src.targets && src.targets.training),
        rest: normalizeTargets(src.targets && src.targets.rest),
      },
      supplements,
      taken,
      dayOverride,
    };
  }

  function nutritionOf(S, todayIso) {
    return normalizeNutrition(S && S.repapexCoach && S.repapexCoach.nutrition, todayIso);
  }
  // Zápis vždy přes normalizaci — do stavu se nedostane nic navíc.
  function writeNutrition(S, nutrition, todayIso) {
    if (!S || typeof S !== 'object') return null;
    S.repapexCoach = S.repapexCoach || {};
    S.repapexCoach.nutrition = normalizeNutrition(nutrition, todayIso);
    return S.repapexCoach.nutrition;
  }
  function setTargets(S, kind, targets, todayIso) {
    if (kind !== 'training' && kind !== 'rest') return nutritionOf(S, todayIso);
    const n = nutritionOf(S, todayIso);
    n.targets[kind] = normalizeTargets(targets);
    return writeNutrition(S, n, todayIso);
  }
  function upsertSupplement(S, item, todayIso, idGen) {
    const n = nutritionOf(S, todayIso);
    const cleanItem = normalizeSupplement(item, n.supplements.length);
    if (!cleanItem) return { ok: false, error: 'Název suplementu nesmí být prázdný.', nutrition: n };
    const existing = n.supplements.findIndex((s) => s.id === cleanItem.id && item && item.id);
    if (existing >= 0) {
      n.supplements[existing] = cleanItem;
    } else {
      if (n.supplements.length >= MAX_SUPPLEMENTS) {
        return { ok: false, error: 'Protokol má maximum ' + MAX_SUPPLEMENTS + ' položek.', nutrition: n };
      }
      cleanItem.id = clean(item && item.id, 48)
        || (typeof idGen === 'function' ? clean(idGen(), 48) : '')
        || ('sup-' + Date.now().toString(36));
      if (n.supplements.some((s) => s.id === cleanItem.id)) {
        cleanItem.id = cleanItem.id + '-' + n.supplements.length;
      }
      n.supplements.push(cleanItem);
    }
    return { ok: true, item: cleanItem, nutrition: writeNutrition(S, n, todayIso) };
  }
  function removeSupplement(S, id, todayIso) {
    const n = nutritionOf(S, todayIso);
    n.supplements = n.supplements.filter((s) => s.id !== id);
    n.taken.ids = n.taken.ids.filter((x) => x !== id);
    return writeNutrition(S, n, todayIso);
  }
  function toggleSupplementTaken(S, id, todayIso) {
    const n = nutritionOf(S, todayIso);
    if (!n.supplements.some((s) => s.id === id)) return writeNutrition(S, n, todayIso);
    n.taken = n.taken.ids.includes(id)
      ? { date: todayIso, ids: n.taken.ids.filter((x) => x !== id) }
      : { date: todayIso, ids: [...n.taken.ids, id] };
    return writeNutrition(S, n, todayIso);
  }
  // Ruční přepnutí platí jen pro dnešek; kind null přepnutí ruší.
  function setDayOverride(S, kind, todayIso) {
    const n = nutritionOf(S, todayIso);
    n.dayOverride = (kind === 'training' || kind === 'rest') && isIsoDay(todayIso)
      ? { date: todayIso, kind } : null;
    return writeNutrition(S, n, todayIso);
  }

  function hasDoneSet(w) {
    const entries = arr(w && w.entries);
    if (!entries.length) return !!(arr(w && w.routineIds).length || (w && w.routineId));
    return entries.some((e) => arr(e && e.sets).some((s) => {
      if (!s || s.warmup === true || s.phase === 'warmup') return false;
      if (s.sides) return !!(s.sides.L && s.sides.L.done) || !!(s.sides.R && s.sides.R.done);
      return s.done === true;
    }));
  }

  /* Určení dnešního dne. Pořadí: 1) ruční přepnutí pro dnešek,
   * 2) dnes už dokončený trénink, 3) rozběhnutý trénink,
   * 4) sestava naplánovaná na dnešek v kalendáři (scheduledIds —
   *    včetně sestav aktuálního plánu přiřazených na dnešek),
   * 5) jinak volný den. Samotný „další den aktuálního plánu“ bez
   * data dnešek neurčuje — jinak by každý den byl tréninkový;
   * proto se plán počítá jen přes naplánování na konkrétní den
   * a zbytek kryje ruční přepnutí. */
  function todayKind(S, opts) {
    const o = opts || {};
    const todayIso = o.today;
    const n = nutritionOf(S, todayIso);
    if (n.dayOverride) {
      return {
        kind: n.dayOverride.kind, source: 'manual', override: true,
        reason: 'Ruční přepnutí pro dnešek.',
      };
    }
    const doneToday = arr(S && S.workouts)
      .some((w) => w && w.d === todayIso && hasDoneSet(w)
        && !(S.active && w.id === S.active.id));
    if (doneToday) {
      return { kind: 'training', source: 'done', override: false, reason: 'Dnešní trénink už je uložený.' };
    }
    if (S && S.active && arr(S.active.entries).length) {
      return { kind: 'training', source: 'active', override: false, reason: 'Trénink právě běží.' };
    }
    if (arr(o.scheduledIds).length) {
      return { kind: 'training', source: 'scheduled', override: false, reason: 'Na dnešek je naplánovaná sestava.' };
    }
    return { kind: 'rest', source: 'none', override: false, reason: 'Dnes zatím žádný trénink ani naplánovaná sestava.' };
  }

  /* ---------------- Balíček 4: sdílení a export ---------------- */

  function escapeHtml(x) {
    return String(x == null ? '' : x)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function slugify(t) {
    return String(t || 'export').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'export';
  }
  const fmtNum = (v) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return '0';
    return String(Math.round(n * 10) / 10).replace('.', ',');
  };

  function setText(s, unit) {
    const one = (w, r) => {
      const reps = Number(r) || 0;
      const weight = Number(w) || 0;
      return weight > 0 ? fmtNum(weight) + ' ' + unit + ' × ' + reps : 'vl. váha × ' + reps;
    };
    let text;
    if (s && s.sides && (s.sides.L || s.sides.R)) {
      const parts = [];
      if (s.sides.L) parts.push('L ' + one(s.sides.L.w, s.sides.L.r));
      if (s.sides.R) parts.push('P ' + one(s.sides.R.w, s.sides.R.r));
      text = parts.join(' / ');
    } else {
      text = one(s && s.w, s && s.r);
    }
    if (s && s.rpMini) text = '+ ' + text + ' (rest-pause)';
    return text;
  }
  function isWorkingDone(s) {
    if (!s || s.warmup === true || s.phase === 'warmup') return false;
    if (s.sides) return !!(s.sides.L && s.sides.L.done) || !!(s.sides.R && s.sides.R.done);
    return s.done === true;
  }

  /* Model karty dokončeného tréninku pro obrázek. Jen dokončené
   * pracovní série (zahřívací se neukazují), názvy cviků dodá UI
   * přes nameOf(entry) — jádro knihovnu cviků nezná. */
  function workoutShareModel(w, opts) {
    const o = opts || {};
    const unit = o.unit === 'lb' ? 'lb' : 'kg';
    const nameOf = typeof o.nameOf === 'function' ? o.nameOf : (e) => (e && e.id) || 'Cvik';
    const lines = [];
    let totalSets = 0, totalReps = 0, tonnage = 0;
    for (const entry of arr(w && w.entries)) {
      const sets = arr(entry && entry.sets).filter(isWorkingDone);
      if (!sets.length) continue;
      for (const s of sets) {
        totalSets += 1;
        if (s.sides) {
          for (const side of [s.sides.L, s.sides.R]) {
            if (!side) continue;
            totalReps += Number(side.r) || 0;
            tonnage += (Number(side.w) || 0) * (Number(side.r) || 0);
          }
        } else {
          totalReps += Number(s.r) || 0;
          tonnage += (Number(s.w) || 0) * (Number(s.r) || 0);
        }
      }
      lines.push({
        name: clean(nameOf(entry), 80) || 'Cvik',
        setsText: sets.map((s) => setText(s, unit)).join('  ·  '),
        setCount: sets.length,
      });
    }
    const dateIso = isIsoDay(w && w.d) ? w.d : null;
    const durationMin = Number.isFinite(w && w.start) && Number.isFinite(w && w.end) && w.end > w.start
      ? Math.round((w.end - w.start) / 60000) : null;
    return {
      title: clean(w && w.name, 90) || 'Trénink',
      dateIso,
      unit,
      lines,
      totalSets,
      totalReps,
      tonnage: Math.round(tonnage),
      durationMin,
      filename: slugify((w && w.name) || 'trenink') + (dateIso ? '-' + dateIso : '') + '.png',
    };
  }

  /* Zalomení textu podle měřicí funkce UI (canvas measureText).
   * Čisté a testovatelné: measure(text) vrací šířku v px. */
  function wrapText(text, measure, maxWidth) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? current + ' ' + word : word;
      if (current && measure(candidate) > maxWidth) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
      // Jedno slovo delší než řádek: necháme ho celé (canvas ho ořízne
      // jen vizuálně), radši než rozbíjet názvy cviků uprostřed.
    }
    if (current) lines.push(current);
    return lines;
  }

  function exerciseLineFallback(ex) {
    const rows = arr(ex && ex.sets);
    const working = rows.filter((r) => r && r.kind !== 'warmup');
    if (!working.length) return '';
    const reps = working.map((r) => {
      if (r.repsMin != null && r.repsMax != null && r.repsMin !== r.repsMax) {
        return r.repsMin + '–' + r.repsMax;
      }
      return r.repsMax != null ? String(r.repsMax) : (r.repsText || '');
    }).filter(Boolean);
    const same = reps.length && reps.every((r) => r === reps[0]);
    return working.length + '×' + (same ? reps[0] : reps.join('/'));
  }

  /* Model plánu pro tisk/PDF. Týdny bez vlastních tréninků se doplní
   * ze šablon (sessionTemplateIds) stejně jako v katalogu. Popisek
   * předpisu dodá UI přes lineOf(exercise) (compactLine1), jinak
   * jednoduchý záložní popisek z řádků. */
  function planPrintModel(plan, opts) {
    const o = opts || {};
    const lineOf = typeof o.lineOf === 'function' ? o.lineOf : null;
    const p = plan && typeof plan === 'object' ? plan : {};
    const weeksRaw = arr(p.weeks).slice()
      .sort((a, b) => (Number(a && a.number) || 0) - (Number(b && b.number) || 0));
    const byId = new Map();
    for (const w of weeksRaw) {
      for (const s of arr(w && w.sessions)) if (s && s.id && !byId.has(s.id)) byId.set(s.id, s);
    }
    let sessionCount = 0, exerciseCount = 0;
    const weeks = weeksRaw.map((w) => {
      const own = arr(w && w.sessions).filter((s) => s && (s.id || s.title));
      const sessionsRaw = own.length
        ? own
        : arr(w && w.sessionTemplateIds).map((id) => byId.get(id)).filter(Boolean);
      const sessions = sessionsRaw.map((s) => {
        sessionCount += 1;
        const exercises = arr(s && s.exercises).map((ex) => {
          exerciseCount += 1;
          let line = '';
          try { line = lineOf ? clean(lineOf(ex), 160) : ''; } catch { line = ''; }
          return {
            name: clean(ex && ex.name, 90) || 'Cvik',
            line: line || exerciseLineFallback(ex),
          };
        });
        return {
          title: clean(s && s.title, 90) || 'Trénink',
          notes: clean(s && s.notes, 600),
          exercises,
        };
      });
      return {
        label: clean(w && w.label, 90) || ('Týden ' + (Number(w && w.number) || 1)),
        notes: clean(w && w.notes, 600),
        sessions,
      };
    }).filter((w) => w.sessions.length);
    return {
      title: clean(p.title, 110) || 'Tréninkový plán',
      introduction: clean(p.introduction, 1200),
      weeks,
      weekCount: weeks.length,
      sessionCount,
      exerciseCount,
      filenameBase: slugify(p.title || 'plan'),
    };
  }

  /* Ploché řádky pro vykreslení stránek PDF na canvas. kind řídí
   * velikost/řez písma v UI: title, meta, h1 (týden), h2 (trénink),
   * body (cvik), note (poznámka). */
  function planTextLines(model) {
    const m = model || {};
    const lines = [
      { text: m.title || 'Tréninkový plán', kind: 'title' },
      {
        text: (m.weekCount || 0) + ' týdnů · ' + (m.sessionCount || 0)
          + ' tréninků · export z RepApex Coach',
        kind: 'meta',
      },
    ];
    if (m.introduction) lines.push({ text: m.introduction, kind: 'note' });
    for (const week of arr(m.weeks)) {
      lines.push({ text: week.label, kind: 'h1' });
      if (week.notes) lines.push({ text: week.notes, kind: 'note' });
      for (const session of arr(week.sessions)) {
        lines.push({ text: session.title, kind: 'h2' });
        session.exercises.forEach((ex, i) => {
          lines.push({
            text: (i + 1) + '. ' + ex.name + (ex.line ? ' — ' + ex.line : ''),
            kind: 'body',
          });
        });
        if (session.notes) lines.push({ text: session.notes, kind: 'note' });
      }
    }
    return lines;
  }

  /* Samostatný tisknutelný HTML export (otevřít v prohlížeči a dát
   * Tisk / Uložit jako PDF). Světlé pozadí kvůli tisku, grafitové
   * nadpisy a limetkový akcent v tmavším odstínu pro kontrast. */
  function planPrintHtml(plan, opts) {
    const m = planPrintModel(plan, opts);
    const weekHtml = m.weeks.map((week) => {
      const sessions = week.sessions.map((session) => {
        const rows = session.exercises.map((ex, i) =>
          '<li><span class="n">' + (i + 1) + '.</span> <strong>'
          + escapeHtml(ex.name) + '</strong>'
          + (ex.line ? ' <span class="line">— ' + escapeHtml(ex.line) + '</span>' : '')
          + '</li>').join('');
        return '<section class="session"><h3>' + escapeHtml(session.title) + '</h3>'
          + (rows ? '<ol>' + rows + '</ol>' : '')
          + (session.notes ? '<p class="note">' + escapeHtml(session.notes) + '</p>' : '')
          + '</section>';
      }).join('');
      return '<section class="week"><h2>' + escapeHtml(week.label) + '</h2>'
        + (week.notes ? '<p class="note">' + escapeHtml(week.notes) + '</p>' : '')
        + sessions + '</section>';
    }).join('');
    return '<!DOCTYPE html>\n<html lang="cs"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<title>' + escapeHtml(m.title) + '</title><style>'
      + 'body{font-family:-apple-system,"Segoe UI",Roboto,sans-serif;color:#16191f;'
      + 'background:#fff;margin:32px auto;max-width:760px;padding:0 20px;line-height:1.45}'
      + 'h1{font-size:28px;margin:0 0 4px}.meta{color:#4b5563;margin:0 0 8px}'
      + '.rule{height:4px;background:#c6f135;border-radius:2px;margin:12px 0 20px}'
      + 'h2{font-size:21px;margin:28px 0 8px;border-bottom:2px solid #16191f;padding-bottom:4px}'
      + 'h3{font-size:17px;margin:18px 0 6px;color:#3f660b}'
      + 'ol{list-style:none;padding:0;margin:0}li{padding:5px 0;border-bottom:1px solid #e5e7eb}'
      + '.n{color:#4b5563}.line{color:#374151}.note{color:#4b5563;white-space:pre-wrap}'
      + '@media print{body{margin:0}.week{break-inside:avoid-page}.session{break-inside:avoid}}'
      + '</style></head><body>'
      + '<h1>' + escapeHtml(m.title) + '</h1>'
      + '<p class="meta">' + m.weekCount + ' týdnů · ' + m.sessionCount
      + ' tréninků · export z RepApex Coach</p><div class="rule"></div>'
      + (m.introduction ? '<p class="note">' + escapeHtml(m.introduction) + '</p>' : '')
      + weekHtml
      + '</body></html>';
  }

  /* Minimální PDF 1.4 z JPEG stránek (canvas → JPEG → DCTDecode).
   * Každá stránka je obrázek A4; text tedy není vybíratelný, ale
   * česká diakritika i vzhled jsou přesně jako na canvasu a soubor
   * jde sdílet/uložit bez dalších knihoven. Vrací Uint8Array. */
  function buildPdfFromJpegs(pages) {
    const list = arr(pages).filter((p) => p && p.bytes && p.bytes.length > 0
      && p.width > 0 && p.height > 0);
    if (!list.length) throw new Error('PDF nelze sestavit bez stránek.');
    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [0]; // index = číslo objektu, 0 je volný
    let length = 0;
    const push = (bytes) => { chunks.push(bytes); length += bytes.length; };
    const pushText = (text) => push(enc.encode(text));
    const beginObject = (num) => { offsets[num] = length; pushText(num + ' 0 obj\n'); };

    pushText('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
    const pageObj = (i) => 3 + i * 3;
    const contentObj = (i) => 4 + i * 3;
    const imageObj = (i) => 5 + i * 3;
    const totalObjects = 2 + list.length * 3;

    beginObject(1);
    pushText('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    beginObject(2);
    pushText('<< /Type /Pages /Count ' + list.length + ' /Kids ['
      + list.map((_, i) => pageObj(i) + ' 0 R').join(' ') + '] >>\nendobj\n');

    list.forEach((page, i) => {
      const pw = page.pageWidthPt || 595;
      const ph = page.pageHeightPt || 842;
      beginObject(pageObj(i));
      pushText('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] '
        + '/Resources << /XObject << /Im' + i + ' ' + imageObj(i) + ' 0 R >> >> '
        + '/Contents ' + contentObj(i) + ' 0 R >>\nendobj\n');
      const content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im' + i + ' Do Q\n';
      beginObject(contentObj(i));
      pushText('<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream\nendobj\n');
      beginObject(imageObj(i));
      pushText('<< /Type /XObject /Subtype /Image /Width ' + page.width
        + ' /Height ' + page.height + ' /ColorSpace /DeviceRGB '
        + '/BitsPerComponent 8 /Filter /DCTDecode /Length ' + page.bytes.length
        + ' >>\nstream\n');
      push(page.bytes instanceof Uint8Array ? page.bytes : new Uint8Array(page.bytes));
      pushText('\nendstream\nendobj\n');
    });

    const xrefAt = length;
    let xref = 'xref\n0 ' + (totalObjects + 1) + '\n0000000000 65535 f \n';
    for (let num = 1; num <= totalObjects; num++) {
      xref += String(offsets[num]).padStart(10, '0') + ' 00000 n \n';
    }
    xref += 'trailer\n<< /Size ' + (totalObjects + 1) + ' /Root 1 0 R >>\n'
      + 'startxref\n' + xrefAt + '\n%%EOF\n';
    pushText(xref);

    const out = new Uint8Array(length);
    let at = 0;
    for (const chunk of chunks) { out.set(chunk, at); at += chunk.length; }
    return out;
  }

  return {
    TARGET_FIELDS, MAX_SUPPLEMENTS,
    emptyTargets, normalizeTargets, targetsSet, macroKcal,
    normalizeNutrition, nutritionOf, writeNutrition,
    setTargets, upsertSupplement, removeSupplement,
    toggleSupplementTaken, setDayOverride, todayKind, hasDoneSet,
    escapeHtml, slugify, workoutShareModel, wrapText,
    planPrintModel, planTextLines, planPrintHtml, buildPdfFromJpegs,
  };
});
