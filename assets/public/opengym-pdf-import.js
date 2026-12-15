import {r as store} from './assets/useStore-DndfNqgN.js';
import {a as readConfig, c as readKey} from './assets/coach-device-BfVz_SBL.js';
import {r as libraryFn} from './assets/exercises-CVUJgN8u.js';

/* PDF import for RepApex.
 *
 * Default path is fully local: pdf.js extracts text lines, the offline
 * parser (opengym-pdf-parser.js) builds the plan, the user reviews and
 * edits it in a preview, and only the confirmed plan is saved.
 * Gemini stays available as an optional supplement for uncertain items
 * and translation; its output goes through the same preview + validation.
 */

const MAX_PDF_BYTES = 60 * 1024 * 1024;
const MAX_PDF_PAGES = 400;
const MIN_TEXT_CHARS = 40;
const GEMINI_CHUNK_CHARS = 50000;

const PDF_SYSTEM_PROMPT = `Jsi špičkový silový a kulturistický trenér a překladatel tréninkových plánů.
Tvým úkolem je převést surový text z PDF tréninkového plánu do přesného JSON formátu pro aplikaci RepAPEX.

PRAVIDLA:
1. Názvy cviků ("name" i "originalName") ponechej v PŮVODNÍM jazyce PDF, nepřekládej je.
2. Popisy, názvy týdnů a dnů a poznámky přelož do přirozené odborné ČEŠTINY.
3. Pro každý cvik vytvoř "shortNote": řádek 1 schéma · RIR/RPE · pauza · technika, řádek 2 stručná česká instrukce.
4. Rozlišuj "kind": "warmup" a "working". Top set označ "role": "top", back-off série "role": "backoff" a uveď "weightFromTopSetFactor" (např. -20 % => 0.8) a "weightKg", pokud je v PDF.
5. Rest-pause uveď strukturovaně: "restPause": {"count": počet, "microRestSec": mikro-pauza v sekundách}. Supersety označ "supersetGroup": "A" a "supersetPosition": 1/2.
6. U sérií uváděj repsMin/repsMax, rir [min,max], rpe, restSeconds, tempo, pokud je PDF obsahuje. Nic si nevymýšlej; chybějící opakování nech jako null a cvik označ "reviewRequired": true.
7. Vrať VÝHRADNĚ validní JSON bez markdownu a vysvětlivek.

STRUKTURA: {"id":"slug","title":"Název","introduction":"...","weeks":[{"number":1,"label":"Týden 1","notes":"","sessions":[{"id":"w1-s1","title":"Den 1","notes":"","exercises":[{"name":"Bench press","originalName":"Bench press","notes":"","shortNote":"3× 8–12 · RIR 1–2 · pauza 90 s\\nInstrukce.","restSeconds":90,"techniques":["rest-pause"],"restPause":{"count":2,"microRestSec":15},"sets":[{"kind":"working","role":null,"repsMin":8,"repsMax":12,"rir":[1,2],"restSeconds":90}]}]}]}]}`;

let importRunning = false;
let pdfJsPromise = null;
let parserPromise = null;

function friendlyPdfError(err, file) {
  const name = (err && err.name) || '';
  const msg = String((err && err.message) || err || '');
  if (name === 'PasswordException' || /password/i.test(msg)) {
    return Error('PDF je chráněné heslem. Odemkněte ho prosím (uložte kopii bez hesla) a zkuste import znovu.');
  }
  if (name === 'InvalidPDFException' || /invalid pdf|missing pdf|not a pdf/i.test(msg)) {
    return Error('Soubor „' + (file ? file.name : '') + '“ není platné PDF nebo je poškozený.');
  }
  if (/worker|pdf\.min\.js|fake worker/i.test(msg)) {
    return Error('Nepodařilo se načíst knihovnu pro čtení PDF. Zkuste aplikaci znovu otevřít.');
  }
  return err instanceof Error ? err : Error(msg || 'Import PDF se nezdařil.');
}

async function ensurePdfJs() {
  if (globalThis.pdfjsLib) return globalThis.pdfjsLib;
  if (!pdfJsPromise) {
    pdfJsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './pdf.min.js';
      s.onload = () => {
        if (!globalThis.pdfjsLib) { pdfJsPromise = null; reject(Error('Knihovna pdf.min.js se nenačetla správně.')); return; }
        globalThis.pdfjsLib.GlobalWorkerOptions.workerSrc = './pdf.worker.min.js';
        resolve(globalThis.pdfjsLib);
      };
      s.onerror = () => { pdfJsPromise = null; reject(Error('Knihovna pdf.min.js nebyla nalezena.')); };
      document.head.append(s);
    });
  }
  return pdfJsPromise;
}

async function ensureParser() {
  if (globalThis.OpenGymPdfParser) return globalThis.OpenGymPdfParser;
  if (!parserPromise) {
    parserPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './opengym-pdf-parser.js';
      s.onload = () => {
        if (!globalThis.OpenGymPdfParser) { parserPromise = null; reject(Error('Lokální PDF parser se nenačetl správně.')); return; }
        resolve(globalThis.OpenGymPdfParser);
      };
      s.onerror = () => { parserPromise = null; reject(Error('Lokální PDF parser (opengym-pdf-parser.js) nebyl nalezen.')); };
      document.head.append(s);
    });
  }
  return parserPromise;
}

function setImportButtonsDisabled(disabled) {
  try {
    document.querySelectorAll('button').forEach((b) => {
      if ((b.textContent || '').includes('Importovat plán')) b.disabled = disabled;
    });
  } catch { /* DOM not ready */ }
}

/* ---------------- extraction ---------------- */

export async function extractPdfLines(file, onProgress, isCancelled) {
  if (!file) throw Error('Nebyl vybrán žádný soubor.');
  if (file.size > MAX_PDF_BYTES) {
    throw Error('PDF je příliš velké (' + Math.round(file.size / 1024 / 1024) + ' MB). Limit je ' + Math.round(MAX_PDF_BYTES / 1024 / 1024) + ' MB — rozdělte prosím plán na menší části.');
  }
  const parser = await ensureParser();
  const pdfjs = await ensurePdfJs();
  let pdf = null;
  try {
    const buf = await file.arrayBuffer();
    const task = pdfjs.getDocument({ data: buf });
    // Answering with an empty password makes pdf.js reject with
    // PasswordException, which friendlyPdfError turns into guidance.
    task.onPassword = (updatePassword) => { try { updatePassword(''); } catch { /* reject path handles it */ } };
    pdf = await task.promise;
    if (pdf.numPages > MAX_PDF_PAGES) {
      throw Error('PDF má ' + pdf.numPages + ' stran, limit je ' + MAX_PDF_PAGES + '. Rozdělte prosím plán na menší části.');
    }
    const pagesItems = [];
    let textChars = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      if (isCancelled && isCancelled()) throw Error('Import byl zrušen.');
      onProgress && onProgress('Čtu stránku ' + i + ' z ' + pdf.numPages + '…');
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pagesItems.push(content.items || []);
      for (const it of content.items || []) textChars += String(it.str || '').replace(/\s/g, '').length;
      page.cleanup && page.cleanup();
    }
    if (textChars < MIN_TEXT_CHARS) {
      // Balíček D: mrtvá OCR cesta odstraněna (OCR knihovna v aplikaci
      // nikdy nebyl). Naskenované PDF dostane srozumitelnou chybu.
      const err = Error('PDF neobsahuje čitelný text — vypadá to na naskenovaný obrázek. Naskenované plány zatím neumím přečíst; zkuste prosím PDF s textovou vrstvou (export z Wordu/Excelu) nebo plán přepište do textového PDF.');
      err.code = 'PDF_NO_TEXT';
      throw err;
    }
    return { lines: parser.pagesToLines(pagesItems), pages: pdf.numPages, textChars };
  } catch (e) {
    throw friendlyPdfError(e, file);
  } finally {
    if (pdf) { try { await pdf.destroy(); } catch { /* already closed */ } }
  }
}

export async function extractPdfText(file, onProgress) {
  const { lines } = await extractPdfLines(file, onProgress);
  let lastPage = null;
  const parts = [];
  for (const l of lines) {
    if (l.page !== lastPage) { parts.push('--- STRANA ' + l.page + ' ---'); lastPage = l.page; }
    parts.push(l.text);
  }
  return parts.join('\n');
}

export async function parsePdfLocal(file, onProgress, isCancelled) {
  const parser = await ensureParser();
  const { lines, pages } = await extractPdfLines(file, onProgress, isCancelled);
  onProgress && onProgress('Rozpoznávám tréninky, cviky a série…');
  const title = file.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim() || 'Importovaný plán';
  const { plan } = parser.parsePlanText(lines, { title });
  parser.adaptPlanForRules(plan);
  plan.sourceFile = file.name;
  plan.sourcePages = pages;
  return { plan, warnings: plan.warnings || [], lines };
}

/* ---------------- Gemini supplement (optional) ---------------- */

async function geminiConfig() {
  const cfg = await readConfig();
  const key = await readKey();
  if (!key || cfg.mode !== 'byok' || cfg.provider !== 'gemini' || !cfg.model) return null;
  return { cfg, key };
}

function parseGeminiJson(text) {
  const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return JSON.parse(cleaned); } catch { return null; }
}

async function geminiInvoke(cfg, key, prompt, system) {
  const api = await import('./assets/coach-local-CgUEnqWE.js');
  const result = await api.ADAPTERS.gemini.invoke({
    cfg: {},
    env: { GEMINI_API_KEY: key },
    model: cfg.model,
    prompt,
    system,
    maxTokens: 16384,
    timeoutMs: 180000,
    fetch: api.guardedFetch,
  });
  if (result.code) throw Error('Gemini převod nedokončil: ' + (result.stderr || 'zkuste to znovu.'));
  return result.text;
}

function exerciseRefs(plan) {
  const refs = [];
  (plan.weeks || []).forEach((w, wi) => (w.sessions || []).forEach((s, si) => (s.exercises || []).forEach((e, ei) => refs.push({ wi, si, ei, ex: e, session: s }))));
  return refs;
}

/* ---------------- exercise library matching ---------------- */

function programsCore() {
  return globalThis.OpenGymProgramsCore || null;
}

function currentLibrary() {
  const S = (store.getState() || {}).S || {};
  try {
    const lib = libraryFn(S);
    if (Array.isArray(lib) && lib.length) return lib;
  } catch { /* fall through to the catalog fallback */ }
  return [...(S.customEx || []), ...Object.values(globalThis.OpenGymCatalog || {})];
}

// Applies remembered manual assignments (S.pdfPrograms.exerciseAliases)
// before the preview, so previously paired exercises arrive pre-matched.
function applySavedAliases(plan) {
  const core = programsCore();
  if (!core || !core.applyExerciseAliases) return 0;
  const S = (store.getState() || {}).S || {};
  const aliases = (S.pdfPrograms || {}).exerciseAliases || {};
  if (!Object.keys(aliases).length) return 0;
  return core.applyExerciseAliases(plan, aliases, currentLibrary());
}

function matchStatusText(ex, lib) {
  const core = programsCore();
  if (!core || !core.matchStatus) return null;
  const st = core.matchStatus(ex, lib);
  if (st.matched) {
    const via = st.via === 'alias' ? ' · podle dřívějšího přiřazení'
      : st.via === 'manual' ? ' · ruční přiřazení'
      : ' · podle názvu';
    return { ok: true, text: '✓ Spárováno s knihovnou: ' + st.exercise.n + via };
  }
  if (st.via === 'libraryId-missing') {
    return { ok: false, text: '⚠ Dříve přiřazený cvik už není v knihovně — přiřaďte ho znovu níže.' };
  }
  return { ok: false, text: '⚠ Nespárováno s knihovnou — cvik nebude mít obrázek ani historii. Přiřaďte ho níže.' };
}

// Sends only uncertain exercises to Gemini, in chunks (never truncated),
// and merges the suggestions back. The user still confirms in the preview.
async function geminiFixUncertain(plan, onStatus) {
  const g = await geminiConfig();
  if (!g) throw Error('Gemini není připojeno. Klíč nastavíte v sekci AI trenér → Nastavení; lokální import funguje i bez něj.');
  const parser = await ensureParser();
  const uncertain = exerciseRefs(plan).filter((r) => r.ex.reviewRequired);
  const targets = uncertain.length ? uncertain : exerciseRefs(plan);
  if (!targets.length) throw Error('V plánu nejsou žádné cviky k doplnění.');
  const CHUNK = 8;
  let merged = 0;
  for (let i = 0; i < targets.length; i += CHUNK) {
    const chunk = targets.slice(i, i + CHUNK);
    onStatus && onStatus('Gemini doplňuje nejisté cviky ' + (i + 1) + '–' + Math.min(i + CHUNK, targets.length) + ' z ' + targets.length + '…');
    const payload = chunk.map((r) => ({
      key: r.wi + ':' + r.si + ':' + r.ei,
      name: r.ex.name,
      sourceText: r.ex.sourceText || '',
      sets: r.ex.sets,
      warnings: r.ex.warnings || [],
    }));
    const prompt = 'Pro každý cvik zkontroluj předpis proti zdrojovému textu z PDF a vrať opravené údaje. Přelož poznámky do češtiny, názvy cviků nepřekládej. Vrať JSON pole objektů {"key":"w:s:e","name":"...","notes":"česky","muscleLabel":"...","restPause":{"count":2,"microRestSec":15}|null,"sets":[{"kind":"working","role":null,"repsMin":8,"repsMax":12,"rir":[1,2],"rpe":null,"restSeconds":90,"weightKg":null,"weightFromTopSetFactor":null}]}. Nic si nevymýšlej; co ve zdroji není, nech null.\n\nCVIKY:\n' + JSON.stringify(payload);
    const parsed = parseGeminiJson(await geminiInvoke(g.cfg, g.key, prompt, PDF_SYSTEM_PROMPT));
    if (!Array.isArray(parsed)) throw Error('Gemini vrátila neplatný JSON. Zkuste doplnění znovu.');
    for (const item of parsed) {
      const ref = chunk.find((r) => r.wi + ':' + r.si + ':' + r.ei === item.key);
      if (!ref) continue;
      const ex = ref.ex;
      if (item.name) ex.name = item.name;
      if (item.notes) ex.notes = item.notes;
      if (item.muscleLabel) ex.muscleLabel = item.muscleLabel;
      if (item.restPause) ex.restPause = item.restPause;
      if (Array.isArray(item.sets) && item.sets.length) {
        ex.sets = item.sets.map((s) => {
          const out = {
            kind: s.kind === 'warmup' ? 'warmup' : 'working',
            role: s.role === 'top' || s.role === 'backoff' ? s.role : null,
            repsMin: s.repsMin != null ? s.repsMin : null,
            repsMax: s.repsMax != null ? s.repsMax : null,
          };
          if (Array.isArray(s.rir)) out.rir = s.rir;
          if (s.rpe != null) out.rpe = s.rpe;
          if (s.restSeconds != null) out.restSeconds = s.restSeconds;
          if (s.weightFromTopSetFactor != null) out.weightFromTopSetFactor = s.weightFromTopSetFactor;
          if (s.weightKg != null) { out.weightKg = s.weightKg; out.weight = s.weightKg; }
          if (out.repsMin == null) out.reviewRequired = true;
          return out;
        });
      }
      ex.geminiAssisted = true;
      ex.reviewRequired = true; // suggestions still need user confirmation
      ex.shortNote = parser.buildShortNote(ex);
      merged++;
    }
  }
  return merged;
}

// Full Gemini conversion, used only when the local parser found nothing.
// Lines are processed in page-aligned chunks and merged — never truncated.
async function geminiParseLines(lines, file) {
  const g = await geminiConfig();
  if (!g) return null;
  const chunks = [];
  let cur = [];
  let curLen = 0;
  for (const l of lines) {
    const t = '[strana ' + l.page + '] ' + l.text;
    if (curLen + t.length > GEMINI_CHUNK_CHARS && cur.length) { chunks.push(cur); cur = []; curLen = 0; }
    cur.push(t); curLen += t.length;
  }
  if (cur.length) chunks.push(cur);
  let merged = null;
  for (let i = 0; i < chunks.length; i++) {
    const prompt = 'Soubor: ' + file.name + '\nČást ' + (i + 1) + ' z ' + chunks.length + ' (zpracuj jen tuto část, týdny čísluj podle PDF).\n\nOBSAH PDF:\n' + chunks[i].join('\n');
    const parsed = parseGeminiJson(await geminiInvoke(g.cfg, g.key, prompt, PDF_SYSTEM_PROMPT));
    if (!parsed || !Array.isArray(parsed.weeks)) throw Error('Gemini vrátila neplatný JSON v části ' + (i + 1) + '. Zkuste import znovu.');
    if (!merged) merged = parsed;
    else {
      for (const w of parsed.weeks) {
        const existing = merged.weeks.find((x) => x.number === w.number);
        if (existing) existing.sessions.push(...(w.sessions || []));
        else merged.weeks.push(w);
      }
    }
  }
  if (merged) {
    const parser = await ensureParser();
    merged.id = (programsCore() && programsCore().planIdForTitle) ? programsCore().planIdForTitle(String(merged.title || file.name.replace(/\.pdf$/i, ''))) : 'custom-' + parser.slug(String(merged.id || file.name.replace(/\.pdf$/i, '')).replace(/^custom-/, ''));
    merged.sourceFile = file.name;
    merged.source = 'pdf_import_gemini';
    // unique session ids
    const seen = new Set();
    for (const w of merged.weeks) for (const s of w.sessions || []) {
      let id = s.id || 'w' + w.number + '-s' + (seen.size + 1);
      let n = 2;
      while (seen.has(id)) id = (s.id || 'session') + '-' + n++;
      s.id = id; seen.add(id);
      for (const e of s.exercises || []) {
        e.originalName = e.originalName || e.name;
        e.reviewRequired = true;
        e.warnings = ['Převedeno přes Gemini — zkontrolujte předpis.'];
        for (const set of e.sets || []) if (set.weightKg != null) set.weight = set.weightKg;
      }
    }
  }
  return merged;
}


// Balíček H: AI režim řeší jen nepřiřazené/nejisté řádky (i při částečné
// ztrátě, ne až při 0 cvicích). Každý návrh cituje zdrojový řádek a
// uživatel ho přijímá po položkách; pak proběhne validace + adaptace.
async function geminiFixUnassigned(plan, onStatus) {
  const g = await geminiConfig();
  if (!g) throw Error('Gemini není připojeno. Klíč nastavíte v sekci AI trenér → Nastavení; lokální import funguje i bez něj.');
  const parser = await ensureParser();
  const report = plan.importReport || parser.buildImportReport(plan, []);
  const targets = (report.unassigned || []).slice(0, 40);
  if (!targets.length) throw Error('Žádné nepřiřazené řádky k doplnění.');
  onStatus && onStatus('Gemini řeší ' + targets.length + ' nepřiřazených řádků…');
  const payload = targets.map((l) => ({ line: l.line, text: l.text, page: l.page }));
  const sessions = [];
  (plan.weeks || []).forEach((w) => (w.sessions || []).forEach((sess) => sessions.push(sess.title)));
  const prompt = 'Níže jsou nepřiřazené řádky z importovaného tréninkového plánu. '
    + 'Pro každý řádek, který je cvik s předpisem, vrať návrh. Nic si nevymýšlej; co v řádku není, nech null. '
    + 'Vrať JSON pole objektů {"line":číslo řádku,"sourceText":"přesná citace řádku","name":"název cviku",'
    + '"sessionTitle":"jeden z tréninků: ' + sessions.join(' / ') + '","notes":"česky",'
    + '"sets":[{"kind":"working","repsMin":8,"repsMax":12,"restSeconds":90}]}. '
    + 'Řádky, které cvik nejsou, vynech.\n\nŘÁDKY:\n' + JSON.stringify(payload);
  const parsed = parseGeminiJson(await geminiInvoke(g.cfg, g.key, prompt, PDF_SYSTEM_PROMPT));
  if (!Array.isArray(parsed)) throw Error('Gemini vrátila neplatný JSON. Zkuste doplnění znovu.');
  const suggestions = [];
  for (const item of parsed) {
    const src = targets.find((l) => l.line === item.line);
    if (!src || !item.name || !Array.isArray(item.sets) || !item.sets.length) continue;
    suggestions.push({
      line: src.line,
      sourceText: item.sourceText || src.text,
      sessionTitle: item.sessionTitle || sessions[0] || null,
      exercise: {
        name: item.name, originalName: item.name, notes: item.notes || '',
        muscleLabel: parser.inferMuscle(item.name), equipment: parser.inferEquipment(item.name),
        restSeconds: (item.sets.find((x) => x.restSeconds) || {}).restSeconds || 90,
        techniques: [], restPause: null, dropSet: null,
        supersetGroup: null, supersetPosition: null,
        sets: item.sets.map((x) => ({
          kind: x.kind === 'warmup' ? 'warmup' : 'working', role: null,
          repsMin: x.repsMin != null ? x.repsMin : null,
          repsMax: x.repsMax != null ? x.repsMax : x.repsMin,
          ...(x.restSeconds ? { restSeconds: x.restSeconds } : {}),
        })),
        reviewRequired: true,
        warnings: ['Doplněno přes Gemini ze zdrojového řádku ' + src.line + ' — zkontrolujte předpis.'],
        sourceText: src.text, sourcePages: src.page != null ? [src.page] : [],
        geminiAssisted: true,
      },
    });
    const ex = suggestions[suggestions.length - 1].exercise;
    ex.shortNote = parser.buildShortNote(ex);
  }
  return suggestions;
}

function acceptGeminiSuggestion(plan, suggestion) {
  const parser = globalThis.OpenGymPdfParser;
  let session = null;
  for (const w of plan.weeks || []) for (const sess of w.sessions || []) {
    if (!session) session = sess;
    if (sess.title === suggestion.sessionTitle) session = sess;
  }
  if (!session) return { ok: false, error: 'Plán nemá trénink pro přiřazení.' };
  session.exercises.push(suggestion.exercise);
  const report = plan.importReport;
  if (report && Array.isArray(report.lines)) {
    const item = report.lines.find((l) => l.line === suggestion.line);
    if (item) { item.kind = 'cvik'; item.detail = 'doplněno přes Gemini, přijato uživatelem'; }
    plan.importReport = parser.buildImportReport(plan, report.lines);
  }
  parser.adaptPlanForRules(plan);
  const errors = parser.validatePlan(plan);
  return { ok: true, errors, report: plan.importReport };
}

/* ---------------- preview UI ---------------- */

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const input = (cls, value, attrs) => {
  const n = el('input', cls);
  n.value = value == null ? '' : value;
  Object.assign(n, attrs || {});
  return n;
};
const numOrNull = (v) => {
  const t = String(v == null ? '' : v).trim().replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

function showPlanPreview(plan, warnings, sourceName, meta) {
  const parser = globalThis.OpenGymPdfParser;
  const opts = Array.isArray(warnings) ? { warnings, sourceName, meta } : (warnings || {});
  const existingIds = opts.existingIds || new Set(Object.keys(((store.getState().S || {}).pdfPrograms || {}).customPlans || {}));
  // Re-import: an already stored plan from the same source (or with the
  // same id) gets a diff section with overwrite / copy / cancel choices.
  const coreForDiff = programsCore();
  const storedCustom = ((store.getState().S || {}).pdfPrograms || {}).customPlans || {};
  const reimportMatch = coreForDiff && coreForDiff.findReimportMatch
    ? coreForDiff.findReimportMatch(storedCustom, { id: plan.id, sourceType: meta && meta.sourceType, sourceName: (meta && meta.sourceName) || sourceName })
    : null;
  let reimportMode = reimportMatch ? 'overwrite' : 'copy';
  return new Promise((resolve) => {
    const overlay = el('div', 'ogp-pdf-overlay');
    const panel = el('div', 'ogp-pdf-panel');
    overlay.append(panel);

    const header = el('div', 'ogp-pdf-header');
    header.append(el('h2', null, 'Náhled importovaného plánu'));
    const closeBtn = el('button', 'ogp-pdf-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Zrušit import');
    header.append(closeBtn);
    panel.append(header);
    panel.append(el('p', 'ogp-pdf-muted', 'Zkontrolujte a případně upravte předpis. Zvýrazněné cviky vyžadují potvrzení. Plán se uloží až po kliknutí na „Uložit plán“.'));
    if (opts.sourceName) panel.append(el('p', 'ogp-pdf-muted', 'Zdroj: ' + opts.sourceName));
    const lib = currentLibrary();
    const matchSummary = el('p', 'ogp-pdf-muted ogp-pdf-match-summary');
    panel.append(matchSummary);

    // Balíček H: účetnictví řádků, rozpoznaný styl (editovatelný),
    // nepřiřazené řádky a úvod ze zdroje.
    const reportWrap = el('section', 'ogp-pdf-report');
    panel.append(reportWrap);
    let aiSuggestions = [];
    function renderReport() {
      reportWrap.textContent = '';
      const report = plan.importReport
        || (parser && parser.buildImportReport ? parser.buildImportReport(plan, []) : null);
      if (report && report.totalLines) {
        reportWrap.append(el('p', 'ogp-pdf-report-summary',
          'Kontrola věrnosti importu: ' + report.summary + '.'));
      }
      const styles = globalThis.RepApexStyles;
      const styleRow = el('div', 'ogp-pdf-style-row');
      const styleSelect = el('select', 'ogp-pdf-select ogp-pdf-style-select');
      styleSelect.setAttribute('aria-label', 'Tréninkový styl plánu');
      const profileList = styles && styles.PROFILES
        ? Object.values(styles.PROFILES)
        : [{ id: 'generic', name: 'Vlastní / neurčený styl' }];
      for (const prof of profileList) {
        const o = el('option', null, prof.name);
        o.value = prof.id;
        styleSelect.append(o);
      }
      styleSelect.value = plan.style || 'generic';
      styleSelect.addEventListener('change', () => {
        collect();
        plan.style = styleSelect.value;
        plan.styleConfidence = 100;
        plan.styleReasons = ['styl zvolen ručně v náhledu importu'];
        for (const r of exerciseRefs(plan)) r.ex.style = plan.style;
        renderReport();
        refresh();
      });
      const prof = styles && styles.profileOf ? styles.profileOf(plan.style) : null;
      styleRow.append(
        el('span', null, 'Rozpoznaný styl:'),
        styleSelect,
        el('span', 'ogp-pdf-muted',
          (plan.styleConfidence ? 'jistota ' + plan.styleConfidence + ' %' : '')
          + ((plan.styleReasons || []).length ? ' — ' + plan.styleReasons.join('; ') : '')),
      );
      reportWrap.append(styleRow);
      if (prof) {
        reportWrap.append(el('p', 'ogp-pdf-muted',
          prof.description + ' Progrese: ' + prof.progression.rule));
      }
      if (plan.introduction) {
        const introWrap = el('label', 'ogp-pdf-field');
        const intro = el('textarea', 'ogp-pdf-intro');
        intro.rows = 3;
        intro.value = plan.introduction;
        intro.dataset.field = 'introduction';
        introWrap.append(el('span', null, 'Úvod plánu (ze zdroje, lze upravit)'), intro);
        reportWrap.append(introWrap);
      }
      const unassigned = (report && report.unassigned) || [];
      if (unassigned.length) {
        const box = el('div', 'ogp-pdf-unassigned');
        box.append(el('h3', null, 'Nepřiřazené řádky (' + unassigned.length + ')'));
        box.append(el('p', 'ogp-pdf-muted',
          'Tyhle řádky se nepodařilo přiřadit. Přiřaďte je ručně jako cvik, nebo je zahoďte — nic se neztratí tiše.'));
        const sessionOptions = [];
        (plan.weeks || []).forEach((w) => (w.sessions || []).forEach((sess) => sessionOptions.push(sess)));
        for (const item of unassigned) {
          const row = el('div', 'ogp-pdf-unassigned-row');
          row.append(el('span', 'ogp-pdf-unassigned-text',
            'Řádek ' + item.line + ': ' + item.text + (item.detail ? ' (' + item.detail + ')' : '')));
          const sel = el('select', 'ogp-pdf-select');
          sel.setAttribute('aria-label', 'Trénink pro přiřazení řádku ' + item.line);
          sessionOptions.forEach((sess) => {
            const o = el('option', null, sess.title);
            o.value = sess.id;
            sel.append(o);
          });
          const assignBtn = el('button', 'ogp-pdf-mini', 'Přiřadit jako cvik');
          assignBtn.type = 'button';
          assignBtn.addEventListener('click', () => {
            collect();
            const res = parser.assignUnassignedLine(plan, item.line, { type: 'exercise', sessionId: sel.value });
            status.textContent = res.ok
              ? 'Řádek ' + item.line + ' přiřazen. ' + plan.importReport.summary + '.'
              : res.error;
            render();
          });
          const discardBtn = el('button', 'ogp-pdf-mini', 'Zahodit');
          discardBtn.type = 'button';
          discardBtn.addEventListener('click', () => {
            collect();
            parser.assignUnassignedLine(plan, item.line, { type: 'discard' });
            status.textContent = 'Řádek ' + item.line + ' zahozen. ' + plan.importReport.summary + '.';
            renderReport();
            refresh();
          });
          row.append(sel, assignBtn, discardBtn);
          box.append(row);
        }
        reportWrap.append(box);
      }
      if (aiSuggestions.length) {
        const box = el('div', 'ogp-pdf-ai-suggestions');
        box.append(el('h3', null, 'Návrhy Gemini (' + aiSuggestions.length + ')'));
        aiSuggestions.forEach((sug, i) => {
          const row = el('div', 'ogp-pdf-unassigned-row');
          row.append(el('span', 'ogp-pdf-unassigned-text',
            'Zdroj (řádek ' + sug.line + '): „' + sug.sourceText + '“ → ' + sug.exercise.name
            + ' (' + sug.exercise.sets.length + ' sérií) do tréninku ' + (sug.sessionTitle || '')));
          const acceptBtn = el('button', 'ogp-pdf-mini', 'Přijmout');
          acceptBtn.type = 'button';
          acceptBtn.addEventListener('click', () => {
            collect();
            const res = acceptGeminiSuggestion(plan, sug);
            aiSuggestions.splice(i, 1);
            status.textContent = res.ok
              ? 'Návrh přijat. ' + (plan.importReport ? plan.importReport.summary + '.' : '')
              : res.error;
            render();
          });
          const rejectBtn = el('button', 'ogp-pdf-mini', 'Zahodit návrh');
          rejectBtn.type = 'button';
          rejectBtn.addEventListener('click', () => { aiSuggestions.splice(i, 1); renderReport(); });
          row.append(acceptBtn, rejectBtn);
          box.append(row);
        });
        reportWrap.append(box);
      }
    }

    const titleInput = input('ogp-pdf-title', plan.title, { type: 'text' });
    titleInput.dataset.field = 'title';
    const titleWrap = el('label', 'ogp-pdf-field');
    titleWrap.append(el('span', null, 'Název plánu'), titleInput);
    panel.append(titleWrap);

    const body = el('div', 'ogp-pdf-body');
    panel.append(body);

    const status = el('div', 'ogp-pdf-status');
    const errorsBox = el('div', 'ogp-pdf-errors');
    panel.append(status, errorsBox);

    const footer = el('div', 'ogp-pdf-actions');
    const geminiBtn = el('button', 'ogp-pdf-secondary', 'Doplnit nejisté přes Gemini');
    geminiBtn.type = 'button';
    const cancelBtn = el('button', 'ogp-pdf-secondary', 'Zrušit');
    cancelBtn.type = 'button';
    const saveBtn = el('button', 'ogp-pdf-primary', 'Uložit plán');
    saveBtn.type = 'button';
    footer.append(geminiBtn, cancelBtn, saveBtn);
    panel.append(footer);

    let collisionMode = 'copy';
    const collisionWrap = el('div', 'ogp-pdf-collision');
    collisionWrap.hidden = true;
    const collisionSelect = el('select', 'ogp-pdf-select');
    [['copy', 'Uložit jako kopii'], ['overwrite', 'Přepsat stávající plán']].forEach(([v, t]) => {
      const o = el('option', null, t); o.value = v; collisionSelect.append(o);
    });
    collisionSelect.addEventListener('change', () => { collisionMode = collisionSelect.value; });
    collisionWrap.append(el('span', null, 'Plán se stejným názvem už existuje:'), collisionSelect);
    panel.insertBefore(collisionWrap, footer);

    const diffWrap = el('section', 'ogp-pdf-diff');
    diffWrap.hidden = !reimportMatch;
    panel.insertBefore(diffWrap, footer);
    function renderDiff() {
      if (!reimportMatch || !coreForDiff || !coreForDiff.diffPlans) { diffWrap.hidden = true; return; }
      diffWrap.hidden = false;
      const d = coreForDiff.diffPlans(reimportMatch, plan);
      diffWrap.textContent = '';
      diffWrap.append(el('h3', null, 'Porovnání s uloženým plánem'));
      diffWrap.append(el('p', 'ogp-pdf-muted', 'Uložený plán: ' + reimportMatch.title + ' (verze dat ' + (reimportMatch.dataVersion || 1) + '). Nový import se od něj liší takto:'));
      const ul = el('ul');
      d.lines.forEach((l) => ul.append(el('li', null, l)));
      diffWrap.append(ul);
      for (const sd of d.sessions) {
        const det = el('details', 'ogp-pdf-source');
        det.append(el('summary', null, sd.weekLabel + ' · ' + sd.title));
        const items = [];
        if (sd.titleFrom) items.push('Název tréninku: ' + sd.titleFrom + ' → ' + sd.title);
        sd.added.forEach((n) => items.push('+ ' + n));
        sd.removed.forEach((n) => items.push('− ' + n));
        sd.changed.forEach((c) => items.push(c.name + ': ' + c.changes.join('; ')));
        det.append(el('p', null, items.join('\n')));
        diffWrap.append(det);
      }
      const group = el('div', 'ogp-pdf-reimport-choice');
      [['overwrite', 'Přepsat uložený plán'], ['copy', 'Uložit jako kopii'], ['cancel', 'Zrušit import']].forEach(([v, t]) => {
        const lab = el('label', 'ogp-pdf-confirm');
        const r = input(null, '', { type: 'radio', name: 'ogp-reimport' });
        r.value = v;
        r.checked = reimportMode === v;
        r.addEventListener('change', () => { reimportMode = v; refresh(); });
        lab.append(r, el('span', null, t));
        group.append(lab);
      });
      diffWrap.append(group);
    }

    const confirmed = new Set(); // "w:s:e" keys the user explicitly checked
    let finished = false;
    let pendingRefreshCancel = null; // nastaví debounce níže (balíček D)
    const finish = (value) => {
      if (finished) return;
      finished = true;
      if (pendingRefreshCancel) pendingRefreshCancel();
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(value);
    };
    const onKey = (e) => { if (e.key === 'Escape') finish(null); };
    document.addEventListener('keydown', onKey);
    closeBtn.addEventListener('click', () => finish(null));
    cancelBtn.addEventListener('click', () => finish(null));

    function render() {
      renderReport();
      body.textContent = '';
      (plan.weeks || []).forEach((w, wi) => {
        const weekEl = el('section', 'ogp-pdf-week');
        weekEl.append(el('h3', null, w.label || 'Týden ' + w.number));
        (w.sessions || []).forEach((s, si) => {
          const sesEl = el('div', 'ogp-pdf-session');
          const sesTitle = input('ogp-pdf-session-title', s.title, { type: 'text' });
          sesTitle.dataset.w = wi; sesTitle.dataset.s = si; sesTitle.dataset.field = 'sessionTitle';
          sesEl.append(sesTitle);
          (s.exercises || []).forEach((ex, ei) => sesEl.append(exerciseCard(ex, wi, si, ei)));
          weekEl.append(sesEl);
        });
        body.append(weekEl);
      });
      refresh();
    }

    function matchingBlock(ex, wi, si, ei) {
      const core = programsCore();
      if (!core || !core.matchStatus || !lib.length) return null;
      const block = el('div', 'ogp-pdf-match');
      const status = el('div', 'ogp-pdf-match-status');
      status.dataset.field = 'matchStatus';
      const st = matchStatusText(ex, lib);
      if (st) {
        status.textContent = st.text;
        status.classList.toggle('ogp-pdf-match-ok', st.ok);
        status.classList.toggle('ogp-pdf-match-missing', !st.ok);
      }
      const controls = el('div', 'ogp-pdf-match-controls');
      const search = input('ogp-pdf-match-search', '', { type: 'search', placeholder: 'Hledat cvik v knihovně…' });
      search.dataset.field = 'matchSearch';
      search.setAttribute('aria-label', 'Hledat cvik v knihovně');
      const select = el('select', 'ogp-pdf-select ogp-pdf-match-select');
      select.dataset.field = 'matchSelect';
      select.setAttribute('aria-label', 'Přiřadit knihovní cvik');
      // Balíček D: kandidáti z knihovny (5 632 cviků) se počítají líně —
      // až když uživatel select/hledání poprvé použije, ne pro každý
      // cvik při vykreslení náhledu. Do té doby select nese jen
      // „vlastní cvik“ a případné aktuální přiřazení.
      let optionsFilled = false;
      const fillOptions = (query) => {
        optionsFilled = true;
        const current = core.matchStatus(ex, lib);
        const selectedId = current.matched ? current.exercise.id : '';
        select.textContent = '';
        const none = el('option', null, '— vlastní cvik (bez párování) —');
        none.value = '';
        select.append(none);
        for (const cand of core.libraryCandidates(ex, lib, query)) {
          const o = el('option', null, cand.n + (cand.tg ? ' · ' + cand.tg : ''));
          o.value = cand.id;
          select.append(o);
        }
        select.value = selectedId;
      };
      const initial = core.matchStatus(ex, lib);
      const none0 = el('option', null, '— vlastní cvik (bez párování) —');
      none0.value = '';
      select.append(none0);
      if (initial.matched) {
        const o = el('option', null, initial.exercise.n + (initial.exercise.tg ? ' · ' + initial.exercise.tg : ''));
        o.value = initial.exercise.id;
        select.append(o);
        select.value = initial.exercise.id;
      }
      const ensureOptions = () => { if (!optionsFilled) fillOptions(search.value); };
      select.addEventListener('focus', ensureOptions);
      select.addEventListener('pointerdown', ensureOptions);
      const debouncedFill = core.debounce
        ? core.debounce(() => fillOptions(search.value), 200)
        : () => fillOptions(search.value);
      search.addEventListener('input', debouncedFill);
      select.addEventListener('change', () => {
        collect();
        const target = plan.weeks[wi].sessions[si].exercises[ei];
        const libEx = select.value ? core.libraryById(lib, select.value) : null;
        if (libEx) core.applyLibraryAssignment(target, libEx, 'manual');
        else core.clearLibraryAssignment(target);
        render();
      });
      controls.append(search, select);
      block.append(status, controls);
      return block;
    }

    function exerciseCard(ex, wi, si, ei) {
      const key = wi + ':' + si + ':' + ei;
      const card = el('div', 'ogp-pdf-exercise' + (ex.reviewRequired ? ' ogp-pdf-review' : ''));
      card.dataset.key = key;
      const head = el('div', 'ogp-pdf-ex-head');
      const nameIn = input('ogp-pdf-ex-name', ex.name, { type: 'text' });
      nameIn.dataset.field = 'name';
      const muscleIn = input('ogp-pdf-ex-muscle', ex.muscleLabel || '', { type: 'text', placeholder: 'Sval' });
      muscleIn.dataset.field = 'muscle';
      const ssIn = input('ogp-pdf-ex-ss', ex.supersetGroup || '', { type: 'text', placeholder: 'SS1', maxLength: 4 });
      ssIn.dataset.field = 'superset';
      const delEx = el('button', 'ogp-pdf-mini', 'Smazat cvik');
      delEx.type = 'button';
      delEx.addEventListener('click', () => { collect(); plan.weeks[wi].sessions[si].exercises.splice(ei, 1); confirmed.delete(key); render(); });
      head.append(nameIn, muscleIn, ssIn, delEx);
      card.append(head);
      const matchBlock = matchingBlock(ex, wi, si, ei);
      if (matchBlock) card.append(matchBlock);
      (ex.warnings || []).forEach((wn) => card.append(el('div', 'ogp-pdf-warning', '⚠ ' + wn)));

      const table = el('div', 'ogp-pdf-sets');
      const hdr = el('div', 'ogp-pdf-set ogp-pdf-set-head');
      ['Typ', 'Role', 'Opak. od', 'Opak. do', 'Text', 'Pauza s', 'Váha kg', 'Back-off %', 'RIR', ''].forEach((t) => hdr.append(el('span', null, t)));
      table.append(hdr);
      (ex.sets || []).forEach((set, seti) => table.append(setRow(set, seti)));
      card.append(table);
      const addSet = el('button', 'ogp-pdf-mini', '+ Přidat sérii');
      addSet.type = 'button';
      addSet.addEventListener('click', () => { collect(); ex.sets.push({ kind: 'working', role: null, repsMin: 8, repsMax: 12 }); render(); });
      card.append(addSet);

      const tech = el('div', 'ogp-pdf-tech');
      const rpCount = input('ogp-pdf-tech-in', ex.restPause ? ex.restPause.count : 0, { type: 'number', min: 0, max: 10 });
      rpCount.dataset.field = 'rpCount';
      const rpMicro = input('ogp-pdf-tech-in', ex.restPause ? ex.restPause.microRestSec : 15, { type: 'number', min: 0, max: 300 });
      rpMicro.dataset.field = 'rpMicro';
      const dropChk = input(null, '', { type: 'checkbox' });
      dropChk.checked = !!ex.dropSet;
      dropChk.dataset.field = 'dropSet';
      const rpLab = el('label', 'ogp-pdf-tech-lab'); rpLab.append(el('span', null, 'Rest-pause počet'), rpCount);
      const microLab = el('label', 'ogp-pdf-tech-lab'); microLab.append(el('span', null, 'Mikro-pauza s'), rpMicro);
      const dropLab = el('label', 'ogp-pdf-tech-lab'); dropLab.append(el('span', null, 'Shazovaná'), dropChk);
      tech.append(rpLab, microLab, dropLab);
      card.append(tech);

      const guide = globalThis.RepApexStyles?.executionGuide?.(ex);
      const instruction = ex.instruction || guide?.short;
      if (instruction) card.append(el('p', 'ogp-pdf-muted ogp-ex-instruction', 'Provedení: ' + instruction));
      const note = el('textarea', 'ogp-pdf-note');
      note.value = ex.shortNote || '';
      note.rows = 2;
      note.dataset.field = 'shortNote';
      note.dataset.original = ex.shortNote || '';
      card.append(note);
      if (ex.sourceText) {
        const det = el('details', 'ogp-pdf-source');
        det.append(el('summary', null, 'Zdrojový text'));
        det.append(el('pre', null, ex.sourceText));
        card.append(det);
      }
      if (ex.reviewRequired) {
        const lab = el('label', 'ogp-pdf-confirm');
        const chk = input(null, '', { type: 'checkbox' });
        chk.checked = confirmed.has(key);
        chk.dataset.field = 'confirm';
        chk.addEventListener('change', () => { chk.checked ? confirmed.add(key) : confirmed.delete(key); refresh(); });
        lab.append(chk, el('span', null, 'Zkontroloval jsem tento cvik'));
        card.append(lab);
      }
      return card;
    }

    function setRow(set, seti) {
      const row = el('div', 'ogp-pdf-set' + (set.reviewRequired ? ' ogp-pdf-review' : ''));
      row.dataset.set = seti;
      const kind = el('select', 'ogp-pdf-select');
      [['working', 'pracovní'], ['warmup', 'zahřívací']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; kind.append(o); });
      kind.value = set.kind === 'warmup' ? 'warmup' : 'working';
      kind.dataset.field = 'kind';
      const role = el('select', 'ogp-pdf-select');
      [['', '—'], ['top', 'top set'], ['backoff', 'back-off']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; role.append(o); });
      role.value = set.role || '';
      role.dataset.field = 'role';
      const lo = input('ogp-pdf-num', set.repsMin, { type: 'number', min: 1, max: 500 }); lo.dataset.field = 'repsMin';
      const hi = input('ogp-pdf-num', set.repsMax, { type: 'number', min: 1, max: 500 }); hi.dataset.field = 'repsMax';
      const txt = input('ogp-pdf-txt', set.repsText || '', { type: 'text', placeholder: 'AMRAP' }); txt.dataset.field = 'repsText';
      const rest = input('ogp-pdf-num', set.restSeconds, { type: 'number', min: 0, max: 3600 }); rest.dataset.field = 'restSeconds';
      const weight = input('ogp-pdf-num', set.weightKg, { type: 'number', min: 0, step: '0.25' }); weight.dataset.field = 'weightKg';
      const factor = input('ogp-pdf-num', set.weightFromTopSetFactor != null ? Math.round(set.weightFromTopSetFactor * 100) : '', { type: 'number', min: 1, max: 200 }); factor.dataset.field = 'factorPct';
      const rir = input('ogp-pdf-txt', set.rir ? set.rir[0] + (set.rir[1] !== set.rir[0] ? '-' + set.rir[1] : '') : '', { type: 'text', placeholder: '1-2' }); rir.dataset.field = 'rir';
      const del = el('button', 'ogp-pdf-mini', '×');
      del.type = 'button'; del.setAttribute('aria-label', 'Smazat sérii');
      del.addEventListener('click', () => {
        const card = row.closest('.ogp-pdf-exercise');
        collect();
        const [w, s, e] = card.dataset.key.split(':').map(Number);
        plan.weeks[w].sessions[s].exercises[e].sets.splice(seti, 1);
        render();
      });
      row.append(kind, role, lo, hi, txt, rest, weight, factor, rir, del);
      return row;
    }

    function collect() {
      const introEl = reportWrap.querySelector('[data-field="introduction"]');
      if (introEl) plan.introduction = introEl.value.trim();
      const core = programsCore();
      const title = titleInput.value.trim() || plan.title;
      if (title !== plan.title) {
        plan.title = title;
        // Balíček A: plan id is generated in ONE place (core.planIdForTitle)
        // and only when the title actually changed.
        plan.id = core && core.planIdForTitle ? core.planIdForTitle(title) : 'custom-' + parser.slug(title);
      }
      body.querySelectorAll('.ogp-pdf-session-title').forEach((n) => {
        const ses = plan.weeks[Number(n.dataset.w)].sessions[Number(n.dataset.s)];
        if (n.value.trim() && n.value.trim() !== ses.title) ses.title = n.value.trim();
      });
      body.querySelectorAll('.ogp-pdf-exercise').forEach((card) => {
        const [w, s, e] = card.dataset.key.split(':').map(Number);
        const ex = plan.weeks[w].sessions[s].exercises[e];
        if (!ex) return;
        const get = (f) => card.querySelector('[data-field="' + f + '"]');
        // Balíček A: patch-merge into the original exercise (core.
        // mergeEditedExercise). Only changed form fields enter the patch;
        // cluster, techniques, RP blocks, set notes and other fields the
        // preview cannot display survive untouched.
        const patch = {};
        const name = get('name').value.trim() || ex.name;
        if (name !== ex.name) {
          patch.name = name;
          if (!ex.originalName) patch.originalName = name;
          if (ex.libraryId && core && core.libraryById) {
            const assigned = core.libraryById(lib, ex.libraryId);
            if (!assigned || assigned.n !== name) { patch.libraryId = undefined; patch.matchedVia = null; }
          }
          patch.canonicalName = ex.libraryId && !('libraryId' in patch) ? name : parser.canonicalName(name);
        }
        const muscle = get('muscle').value.trim() || null;
        if (muscle !== (ex.muscleLabel ?? null)) patch.muscleLabel = muscle;
        const ss = get('superset').value.trim().toUpperCase().slice(0, 4);
        if ((ss || null) !== (ex.supersetGroup || null)) patch.supersetGroup = ss || null;
        const rpCount = Math.min(10, Math.round(numOrNull(get('rpCount').value) || 0));
        if (rpCount > 0) {
          const micro = numOrNull(get('rpMicro').value) || 15;
          if (!ex.restPause) patch.restPause = { fields: { count: rpCount, microRestSec: micro } };
          else {
            const rpFields = {};
            if (rpCount !== (ex.restPause.count || 0)) rpFields.count = rpCount;
            if (micro !== (ex.restPause.microRestSec ?? 15)) rpFields.microRestSec = micro;
            if (Object.keys(rpFields).length) patch.restPause = { fields: rpFields };
          }
        } else if (ex.restPause) patch.restPause = null;
        if (get('dropSet').checked) {
          if (!ex.dropSet) patch.dropSet = { fields: { count: 1, pct: null } };
        } else if (ex.dropSet) patch.dropSet = null;
        patch.sets = [];
        card.querySelectorAll('.ogp-pdf-set[data-set]').forEach((row) => {
          const g = (f) => row.querySelector('[data-field="' + f + '"]');
          const from = Number(row.dataset.set);
          const old = ex.sets[from] || {};
          const fields = {};
          const kind = g('kind').value === 'warmup' ? 'warmup' : 'working';
          if (kind !== (old.kind === 'warmup' ? 'warmup' : 'working')) fields.kind = kind;
          const role = g('role').value || null;
          if (role !== (old.role || null)) fields.role = role;
          const lo = numOrNull(g('repsMin').value), hi = numOrNull(g('repsMax').value);
          const repsMin = lo != null ? Math.round(lo) : null, repsMax = hi != null ? Math.round(hi) : null;
          if (repsMin !== (old.repsMin ?? null)) fields.repsMin = repsMin;
          if (repsMax !== (old.repsMax ?? null)) fields.repsMax = repsMax;
          const text = g('repsText').value.trim();
          if (text !== (old.repsText || '')) fields.repsText = text || undefined;
          const openEnded = repsMax === null && repsMin != null && /amrap|\+/i.test(text);
          if (openEnded && old.openEnded !== true) fields.openEnded = true;
          else if (!openEnded && old.openEnded === true && ('repsMin' in fields || 'repsMax' in fields || 'repsText' in fields)) fields.openEnded = undefined;
          const rest = numOrNull(g('restSeconds').value);
          if (rest !== (old.restSeconds ?? null)) fields.restSeconds = rest === null ? undefined : rest;
          const wgt = numOrNull(g('weightKg').value);
          if (wgt !== ((old.weightKg ?? old.weight) ?? null)) { fields.weightKg = wgt === null ? undefined : wgt; fields.weight = wgt === null ? undefined : wgt; }
          const pct = numOrNull(g('factorPct').value);
          const factor = role === 'backoff' && pct != null ? Math.round(pct) / 100 : null;
          if (factor !== (old.weightFromTopSetFactor ?? null)) fields.weightFromTopSetFactor = factor === null ? undefined : factor;
          const rirM = /^(\d+)\s*(?:[-–]\s*(\d+))?$/.exec(g('rir').value.trim());
          const rir = rirM ? [Number(rirM[1]), Number(rirM[2] || rirM[1])] : null;
          if (JSON.stringify(rir) !== JSON.stringify(Array.isArray(old.rir) ? old.rir : null)) fields.rir = rir === null ? undefined : rir;
          if (repsMin == null && !text && old.reviewRequired !== true) fields.reviewRequired = true;
          patch.sets.push({ from, fields });
        });
        const noteEl = get('shortNote');
        const noteTouched = noteEl.value !== noteEl.dataset.original;
        if (noteTouched && noteEl.value !== (ex.shortNote || '')) patch.shortNote = noteEl.value;
        const merged = core && core.mergeEditedExercise ? core.mergeEditedExercise(ex, patch) : ex;
        // Generated short note follows prescription changes; a hand-edited
        // note (above) always wins. Untouched exercise keeps its note.
        if (!noteTouched && core && core.deepEqual && !core.deepEqual(merged, ex)) merged.shortNote = parser.buildShortNote(merged);
        plan.weeks[w].sessions[s].exercises[e] = merged;
      });
      return plan;
    }

    function refresh() {
      collect();
      const core = programsCore();
      if (core && core.matchStatus && lib.length) {
        let matched = 0;
        const refs = exerciseRefs(plan);
        refs.forEach((r) => { if (core.matchStatus(r.ex, lib).matched) matched++; });
        matchSummary.textContent = 'Knihovna cviků: spárováno ' + matched + ' z ' + refs.length + ' cviků. Nespárované cviky lze přiřadit u každého cviku níže.';
        body.querySelectorAll('.ogp-pdf-exercise').forEach((card) => {
          const statusEl = card.querySelector('[data-field="matchStatus"]');
          if (!statusEl) return;
          const [w, s, e] = card.dataset.key.split(':').map(Number);
          const ex = plan.weeks[w] && plan.weeks[w].sessions[s] && plan.weeks[w].sessions[s].exercises[e];
          const st = ex && matchStatusText(ex, lib);
          if (!st) return;
          statusEl.textContent = st.text;
          statusEl.classList.toggle('ogp-pdf-match-ok', st.ok);
          statusEl.classList.toggle('ogp-pdf-match-missing', !st.ok);
        });
      } else {
        matchSummary.textContent = '';
      }
      const errors = parser.validatePlan(plan);
      const unconfirmed = [];
      exerciseRefs(plan).forEach((r) => {
        if (r.ex.reviewRequired && !confirmed.has(r.wi + ':' + r.si + ':' + r.ei)) unconfirmed.push(r.ex.name);
      });
      collisionWrap.hidden = !!reimportMatch || !existingIds.has(plan.id);
      renderDiff();
      errorsBox.textContent = '';
      if (errors.length) {
        errorsBox.append(el('strong', null, 'Před uložením opravte:'));
        const ul = el('ul');
        errors.slice(0, 12).forEach((e) => ul.append(el('li', null, e)));
        errorsBox.append(ul);
      }
      if (unconfirmed.length) errorsBox.append(el('div', 'ogp-pdf-warning', 'Ještě je potřeba zkontrolovat: ' + unconfirmed.join(', ')));
      saveBtn.textContent = reimportMatch
        ? (reimportMode === 'overwrite' ? 'Přepsat uložený plán' : reimportMode === 'copy' ? 'Uložit jako kopii' : 'Zrušit import')
        : 'Uložit plán';
      saveBtn.disabled = !(reimportMatch && reimportMode === 'cancel') && (errors.length > 0 || unconfirmed.length > 0);
      geminiBtn.disabled = !exerciseRefs(plan).some((r) => r.ex.reviewRequired)
        && !((plan.importReport && plan.importReport.unassigned) || []).length;
      return errors;
    }

    // Balíček D: přepočet celého plánu (collect + párování + validace)
    // ne při každém stisku klávesy — input jde přes debounce 250 ms,
    // change (select/checkbox) hned. Uložení a Gemini volají refresh()
    // resp. collect() přímo, takže nikdy nečtou zastaralý stav.
    const coreForDebounce = programsCore();
    const scheduleRefresh = coreForDebounce && coreForDebounce.debounce
      ? coreForDebounce.debounce(() => { if (!finished) refresh(); }, 250)
      : refresh;
    pendingRefreshCancel = scheduleRefresh.cancel || null;
    body.addEventListener('input', scheduleRefresh);
    body.addEventListener('change', () => { scheduleRefresh.cancel && scheduleRefresh.cancel(); refresh(); });
    titleInput.addEventListener('input', scheduleRefresh);

    geminiBtn.addEventListener('click', async () => {
      geminiBtn.disabled = true;
      saveBtn.disabled = true;
      try {
        collect();
        const unassignedCount = ((plan.importReport && plan.importReport.unassigned) || []).length;
        if (unassignedCount) {
          aiSuggestions = await geminiFixUnassigned(plan, (m) => { status.textContent = m; });
          status.textContent = aiSuggestions.length
            ? 'Gemini navrhla ' + aiSuggestions.length + ' doplnění — přijměte je po položkách výše.'
            : 'Gemini nenašla v nepřiřazených řádcích žádné cviky.';
          renderReport();
        } else {
          const n = await geminiFixUncertain(plan, (m) => { status.textContent = m; });
          applySavedAliases(plan);
          status.textContent = 'Gemini doplnila ' + n + ' cviků. Zkontrolujte zvýrazněné položky a potvrďte je.';
          render();
        }
      } catch (e) {
        status.textContent = e.message;
        status.classList.add('ogp-pdf-error-text');
      } finally {
        refresh();
      }
    });

    saveBtn.addEventListener('click', () => {
      if (reimportMatch && reimportMode === 'cancel') { finish(null); return; }
      const errors = refresh();
      if (errors.length) return;
      exerciseRefs(plan).forEach((r) => {
        if (r.ex.reviewRequired) { r.ex.reviewRequired = false; r.ex.reviewedInImport = true; }
        r.ex.sets.forEach((s) => { delete s.reviewRequired; });
      });
      plan.reviewRequired = false;
      plan.importWarnings = (opts && opts.warnings) || plan.warnings || [];
      if (reimportMatch && reimportMode === 'overwrite') {
        plan._reimport = { mode: 'overwrite', targetId: reimportMatch.id };
      } else if (existingIds.has(plan.id) && (reimportMatch || collisionMode === 'copy')) {
        const core = programsCore();
        plan.id = core && core.uniquePlanId ? core.uniquePlanId(plan.id, existingIds) : plan.id + '-2';
        if (!/\(kopie\)$/.test(plan.title)) plan.title = plan.title + ' (kopie)';
      }
      finish(plan);
    });

    document.body.append(overlay);
    render();
  });
}

/* ---------------- save + orchestration ---------------- */

function deriveImportMeta(plan) {
  if (plan.sourceType) return {};
  if (plan.sourceFile === 'vložený text') return { sourceType: 'text', sourceName: 'vložený text' };
  if (plan.sourceUrl) {
    let host = '';
    try { host = new URL(plan.sourceUrl).hostname; } catch { /* keep empty */ }
    return { sourceType: 'url', sourceName: host || plan.sourceFile || 'odkaz' };
  }
  if (/\.json$/i.test(plan.sourceFile || '')) return { sourceType: 'json', sourceName: plan.sourceFile };
  return { sourceType: 'pdf', sourceName: plan.sourceFile || 'PDF' };
}

function saveImportedPlan(plan, meta) {
  const parser = globalThis.OpenGymPdfParser;
  const errors = parser.validatePlan(plan);
  if (errors.length) throw Error('Plán nelze uložit: ' + errors[0]);
  const core = programsCore();
  if (core && core.stampNameMatches) core.stampNameMatches(plan, currentLibrary());
  const reimport = plan._reimport;
  // Balíček A: strip foreign control fields (_reimport/history/dataVersion)
  // that arrived inside imported data; only the preview's own explicit
  // overwrite choice (captured above) may target a stored plan.
  if (core && core.sanitizeImportedPlan) {
    const clean = core.sanitizeImportedPlan(plan);
    for (const k of Object.keys(plan)) if (!(k in clean)) delete plan[k];
  } else {
    delete plan._reimport; delete plan.history; delete plan.dataVersion;
  }
  plan.shortNotes = parser.buildShortNotes(plan);
  parser.stampImportMeta(plan, meta || deriveImportMeta(plan));
  globalThis.OpenGymProgramsCore.validate(plan);
  store.getState().update((S) => {
    // Balíček I: automatický snapshot před importem (obnova v kouči).
    try { globalThis.RepApexStyles?.pushSnapshot?.(S, 'Před importem plánu ' + plan.title); } catch { /* snapshot nesmí blokovat import */ }
    S.pdfPrograms = S.pdfPrograms || {};
    S.pdfPrograms.customPlans = S.pdfPrograms.customPlans || {};
    if (reimport && reimport.mode === 'overwrite' && core && core.applyReimportOverwrite) {
      const old = S.pdfPrograms.customPlans[reimport.targetId];
      if (old) {
        const applied = core.applyReimportOverwrite(old, plan);
        plan.id = applied.id;
        plan.dataVersion = applied.dataVersion;
        plan.history = applied.history;
      }
    }
    S.pdfPrograms.customPlans[plan.id] = plan;
    if (core && core.collectExerciseAliases) {
      S.pdfPrograms.exerciseAliases = core.collectExerciseAliases(plan, S.pdfPrograms.exerciseAliases || {});
    }
  });
  store.getState().saveNow && store.getState().saveNow();
  return plan;
}

function showProcessing(onCancel, labelText) {
  const bar = el('div', 'ogp-pdf-processing');
  const label = el('span', null, labelText || 'Zpracovávám PDF…');
  const cancel = el('button', 'ogp-pdf-mini', 'Zrušit');
  cancel.type = 'button';
  cancel.addEventListener('click', () => onCancel && onCancel());
  bar.append(label, cancel);
  document.body.append(bar);
  return {
    setText: (t) => { label.textContent = t; },
    remove: () => bar.remove(),
  };
}

async function finishImport(plan, warnings, lines, sourceName, progress, processing, meta) {
  const parser = await ensureParser();
  parser.adaptPlanForRules(plan);
  warnings = plan.warnings || warnings || [];
  if (!exerciseRefs(plan).length) {
    if (lines && lines.length) {
      progress('Lokální parser nenašel cviky, zkouším Gemini…');
      const geminiPlan = await geminiParseLines(lines, { name: sourceName || 'plan' });
      if (geminiPlan) {
        plan = geminiPlan;
        parser.adaptPlanForRules(plan);
        warnings = ['Plán převedla Gemini — zkontrolujte všechny cviky.', ...(plan.warnings || [])];
      }
    }
    if (!exerciseRefs(plan).length) {
      throw Error('Nepodařilo se rozpoznat žádný tréninkový plán. Zkontrolujte, že zdroj obsahuje rozpis tréninků (dny, cviky, série a opakování), nebo připojte Gemini klíč pro AI převod.');
    }
  }
  applySavedAliases(plan);
  processing && processing.remove();
  const confirmed = await showPlanPreview(plan, warnings, sourceName, meta);
  if (!confirmed) throw Error('Import byl zrušen, plán nebyl uložen.');
  progress('Ukládám plán…');
  return saveImportedPlan(confirmed, meta);
}

async function runImport(label, onProgress, work) {
  if (importRunning) throw Error('Import už probíhá, počkejte prosím na jeho dokončení.');
  importRunning = true;
  setImportButtonsDisabled(true);
  let cancelled = false;
  const processing = typeof document !== 'undefined' ? showProcessing(() => { cancelled = true; }, label) : null;
  const progress = (m) => { processing && processing.setText(m); onProgress && onProgress(m); };
  try {
    await ensureParser();
    return await work(progress, () => cancelled, processing);
  } finally {
    processing && processing.remove();
    importRunning = false;
    setImportButtonsDisabled(false);
  }
}

export async function parsePdfWithGemini(file, onProgress) {
  return runImport('Zpracovávám PDF…', onProgress, async (progress, isCancelled, processing) => {
    const { plan, warnings, lines } = await parsePdfLocal(file, progress, isCancelled);
    if (isCancelled()) throw Error('Import byl zrušen, plán nebyl uložen.');
    return finishImport(plan, warnings, lines, file.name, progress, processing, { sourceType: 'pdf', sourceName: file.name });
  });
}

/* ---------------- URL / text import ---------------- */

export async function fetchPlanSource(url, onProgress, opts) {
  const parser = await ensureParser();
  return parser.fetchPlanSource(url, onProgress, opts);
}

// For import paths that save without the preview (e.g. catalog JSON file
// import): stamps remembered assignments onto the plan before saving.
export function applyExerciseAliasesToPlan(plan) {
  return applySavedAliases(plan);
}

export async function importPlanFromUrl(url, onProgress) {
  return runImport('Zpracovávám odkaz…', onProgress, async (progress, isCancelled, processing) => {
    const parser = await ensureParser();
    const source = await parser.fetchPlanSource(url, progress);
    if (isCancelled()) throw Error('Import byl zrušen, plán nebyl uložen.');
    let host = source.sourceName;
    try { host = new URL(source.url).hostname; } catch { /* keep sourceName */ }
    const urlMeta = { sourceType: 'url', sourceName: host };
    if (source.kind === 'pdf') {
      const file = new File([source.bytes], source.fileName, { type: 'application/pdf' });
      const { plan, warnings, lines } = await parsePdfLocal(file, progress, isCancelled);
      if (isCancelled()) throw Error('Import byl zrušen, plán nebyl uložen.');
      plan.sourceUrl = source.url;
      return finishImport(plan, warnings, lines, source.sourceName, progress, processing, urlMeta);
    }
    if (source.kind === 'json') {
      progress('Převádím JSON plán…');
      const plan = parser.normalizeJsonPlan(source.plan, { title: source.title, sourceName: source.sourceName, url: source.url });
      if (!plan.weeks.length) throw Error('JSON na odkazu neobsahuje žádný tréninkový týden.');
      return finishImport(plan, [], null, source.sourceName, progress, processing, urlMeta);
    }
    progress('Rozpoznávám tréninky, cviky a série…');
    if (!source.lines.length) throw Error('Na odkazu se nepodařilo najít čitelný text plánu. Zkuste vložit text plánu ručně.');
    const { plan, warnings } = parser.parsePlanText(source.lines, { title: source.title });
    plan.sourceUrl = source.url;
    plan.sourceFile = source.sourceName;
    return finishImport(plan, warnings, source.lines, source.sourceName, progress, processing, urlMeta);
  });
}

export async function importPlanFromText(text, onProgress) {
  return runImport('Zpracovávám text…', onProgress, async (progress, isCancelled, processing) => {
    const parser = await ensureParser();
    const raw = String(text || '').trim();
    if (raw.length < 20) throw Error('Vložte prosím text plánu (dny, cviky, série a opakování).');
    const lines = parser.textToLines(raw);
    const firstLine = (lines[0] && lines[0].text) || '';
    const title = firstLine.length >= 3 && firstLine.length <= 80 && !/\d+\s*[x×]\s*\d+/.test(firstLine) ? firstLine : 'Importovaný plán';
    progress('Rozpoznávám tréninky, cviky a série…');
    const { plan, warnings } = parser.parsePlanText(lines, { title });
    plan.sourceFile = 'vložený text';
    return finishImport(plan, warnings, lines, 'vložený text', progress, processing, { sourceType: 'text', sourceName: 'vložený text' });
  });
}

// JSON file import goes through the same preview (and re-import diff) as
// every other source instead of saving directly.
export async function importJsonPlan(raw, meta, onProgress) {
  return runImport('Zpracovávám JSON…', onProgress, async (progress, isCancelled, processing) => {
    const parser = await ensureParser();
    if (!raw || !Array.isArray(raw.weeks)) throw Error('JSON soubor neobsahuje tréninkový plán (chybí týdny).');
    progress('Převádím JSON plán…');
    const plan = parser.normalizeJsonPlan(raw, { title: raw.title, sourceName: meta && meta.sourceName });
    // Balíček A: a foreign raw.id is never adopted - it could collide with
    // (and via re-import overwrite) an unrelated stored plan. The id comes
    // from core.planIdForTitle inside normalizeJsonPlan.
    if (!plan.weeks.length) throw Error('JSON plán neobsahuje žádný tréninkový týden.');
    if (isCancelled()) throw Error('Import byl zrušen, plán nebyl uložen.');
    return finishImport(plan, [], null, (meta && meta.sourceName) || 'JSON', progress, processing, meta || { sourceType: 'json', sourceName: 'plan.json' });
  });
}

export { parsePdfWithGemini as parsePdf };
