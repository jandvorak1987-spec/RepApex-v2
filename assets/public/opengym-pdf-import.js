import {r as store} from './assets/useStore-DndfNqgN.js';
import {a as readConfig, c as readKey} from './assets/coach-device-BfVz_SBL.js';

const PDF_SYSTEM_PROMPT = `Jsi špičkový silový a kulturistický trenér a překladatel tréninkových plánů (styl John Meadows / Mountain Dog).
Tvým úkolem je převést surový text z PDF tréninkového plánu do přesného JSON formátu pro aplikaci RepAPEX.

PRAVIDLA:
1. Názvy cviků (pole "name" a "originalName") VŽDY ponechej v originální ANGLIČTINĚ (např. "Meadows row", "Incline dumbbell press", "Machine chest press").
2. Veškeré popisy, názvy týdnů, názvy tréninkových dnů, úvodní texty ("introduction") a poznámky ke cvikům ("notes" a "shortNote") přelož do přirozené odborné ČEŠTINY.
3. Pro každý cvik vytvoř pole "shortNote" přesně v tomto formátu:
   Řádek 1: [série]× [opakování] · RPE [hodnota, pokud je uvedena] · [technika česky: shazovaná / rest-pause / částečná / protažení / supersérie]
   Řádek 2: Stručná, výstižná česká instrukce k provedení (např. "Zvyšujte váhu po 8 opakováních, poslední série je shazovaná do selhání.").
4. Rozlišuj zahřívací série ("kind": "warmup") a pracovní série ("kind": "working"). Pokud plán uvádí např. "2 warm-up sets, 3 working sets of 8-10", vytvoř 2 objekty s "kind": "warmup" a 3 objekty s "kind": "working", "repsMin": 8, "repsMax": 10.
5. Vrať VÝHRADNĚ validní JSON bez jakéhokoliv markdownu, vysvětlivek nebo obalujících značek \`\`\`json.

POŽADOVANÁ STRUKTURA JSON:
{
  "id": "slug-nazvu-planu",
  "title": "Název plánu",
  "introduction": "Český překlad úvodu a hlavních pravidel plánu...",
  "weeks": [
    {
      "number": 1,
      "label": "Týden 1",
      "notes": "České poznámky k týdnu (pokud jsou)",
      "sessions": [
        {
          "id": "slug-planu-w1-den1",
          "title": "Den 1 · Záda a biceps",
          "notes": "Poznámka k tréninku",
          "exercises": [
            {
              "name": "Meadows row",
              "originalName": "Meadows row",
              "notes": "Detailní český překlad poznámky ke cviku",
              "shortNote": "3× 8 · RPE 10 · shazovaná\nPoslední sérii jeďte jako shazovanou až do selhání.",
              "restSeconds": 90,
              "techniques": ["shazovaná"],
              "sets": [
                {"kind": "warmup", "repsMin": 10, "repsMax": 12},
                {"kind": "working", "repsMin": 8, "repsMax": 8, "rpe": 9},
                {"kind": "working", "repsMin": 8, "repsMax": 8, "rpe": 10}
              ]
            }
          ]
        }
      ]
    }
  ]
}`;

async function ensurePdfJs() {
  if (globalThis.pdfjsLib) return globalThis.pdfjsLib;
  await new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = './pdf.min.js';
    s.onload = resolve;
    s.onerror = () => reject(Error('Knihovna pdf.min.js nebyla nalezena.'));
    document.head.append(s);
  });
  globalThis.pdfjsLib.GlobalWorkerOptions.workerSrc = './pdf.worker.min.js';
  return globalThis.pdfjsLib;
}

export async function extractPdfText(file, onProgress) {
  const pdfjs = await ensurePdfJs();
  const buf = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buf }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress?.(`Čtu stránku ${i} z ${pdf.numPages}…`);
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map(item => item.str).join(' ');
    pages.push(`--- STRANA ${i} ---\n${text}`);
  }
  return pages.join('\n\n');
}

export async function parsePdfWithGemini(file, onProgress) {
  const cfg = await readConfig();
  const key = await readKey();
  if (!key || cfg.mode !== 'byok' || cfg.provider !== 'gemini' || !cfg.model) {
    throw Error('Nejprve připojte Gemini API klíč v sekci AI trenér → Nastavení.');
  }

  const rawText = await extractPdfText(file, onProgress);
  if (!rawText.trim()) throw Error('PDF neobsahuje čitelný text (může jít o naskenovaný obrázek).');

  onProgress?.('AI převádí plán do češtiny a formátuje cviky (může trvat 30–90 s)…');
  const api = await import('./assets/coach-local-CgUEnqWE.js');
  const prompt = `Soubor: ${file.name}\n\nOBSAH PDF:\n${rawText.slice(0, 120000)}`;

  const result = await api.ADAPTERS.gemini.invoke({
    cfg: {},
    env: { GEMINI_API_KEY: key },
    model: cfg.model,
    prompt,
    system: PDF_SYSTEM_PROMPT,
    maxTokens: 16384,
    timeoutMs: 180000,
    fetch: api.guardedFetch
  });

  if (result.code) {
    throw Error('Gemini převod nedokončil: ' + (result.stderr || 'zkuste to znovu.'));
  }

  const cleaned = String(result.text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (e) {
    throw Error('AI vrátila neplatný JSON formát. Zkuste import spustit znovu.');
  }

  parsed.id = 'custom-' + (parsed.id || file.name.replace(/\.pdf$/i, '')).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  parsed.sourceFile = file.name;
  parsed.shortNotes = {};

  for (const w of parsed.weeks || []) {
    for (const s of w.sessions || []) {
      (s.exercises || []).forEach((ex, idx) => {
        if (ex.shortNote) {
          parsed.shortNotes[`${s.id}:${idx}`] = { originalName: ex.originalName || ex.name, note: ex.shortNote };
          parsed.shortNotes[`${s.id}|${ex.originalName || ex.name}`] = { originalName: ex.originalName || ex.name, note: ex.shortNote };
        }
      });
    }
  }

  globalThis.OpenGymProgramsCore.validate(parsed);

  store.getState().update(S => {
    S.pdfPrograms = S.pdfPrograms || {};
    S.pdfPrograms.customPlans = S.pdfPrograms.customPlans || {};
    S.pdfPrograms.customPlans[parsed.id] = parsed;
  });
  store.getState().saveNow?.();

  return parsed;
}
