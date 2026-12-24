import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const H = require('../assets/public/src/repapex-hud.js');
const P = require('../assets/public/opengym-programs-core.js');
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

// Složený popis plánu/session/týdne, jak ho starší verze ukládala
// do poznámky cviku (legacyNote) a jak může být uložený v telefonu.
const legacy = ['PROTITAH 40+', 'Týden 1', 'Zadní A · den 3 cyklu (záda a triceps)',
  'Náběhový cyklus na cca 85 % cílového objemu. ' + 'Pokyny pro týden. '.repeat(40),
  'Zadní A, priorita záda a triceps. ' + 'Pokyny k tréninku. '.repeat(60)].join('\n\n');

test('Provedení: složený popis plánu/session se zahodí celý, i z uložených dat', () => {
  assert.equal(H.cleanGuideNote(legacy), '');
  assert.deepEqual(H.guideRows(null, legacy), []);
  assert.deepEqual(H.nativeDescTexts([{ text: legacy }, { text: 'Krátká poznámka cviku.' }]),
    ['Krátká poznámka cviku.']);
  const rows = H.guideRows({ setup: 'Opora hrudníku', sourceNote: legacy }, legacy);
  assert.deepEqual(rows, [{ label: 'Postoj / úchop', text: 'Opora hrudníku' }]);
});

test('Provedení: krátká poznámka cviku zůstává, předpis sérií se neduplikuje', () => {
  const note = '2× zahř. + top 7–10 + back-off 11–14 · RIR 1–2 / 1 · pauza 180/120 s\n'
    + 'Opora hrudníku šetří bedra; trhačky, aby úchop nelimitoval záda.';
  assert.equal(H.cleanGuideNote(note),
    'Opora hrudníku šetří bedra; trhačky, aby úchop nelimitoval záda.');
  assert.ok(H.cleanGuideNote('Věta o technice. '.repeat(60)).length <= 321);
});

test('prepare: poznámka cviku je krátký předpis, ne popis plánu a session', () => {
  const plan = {
    id: 'test-plan', title: 'TEST PLÁN', style: 'heavy-duty', dataVersion: 1,
    introduction: 'Úvod plánu. '.repeat(50),
    weeks: [{ number: 1, label: 'Týden 1', notes: 'Pokyny týdne. '.repeat(50), sessions: [{
      id: 's1', title: 'Zadní A', notes: 'Pokyny tréninku. '.repeat(80),
      exercises: [{ name: 'Přítahy na stroji', muscleLabel: 'Záda', restSeconds: 180,
        shortNote: 'top 7–10 · RIR 1 · pauza 180 s\nOpora hrudníku šetří bedra.',
        sets: [{ kind: 'working', repsMin: 7, repsMax: 10, restSeconds: 180 }] }],
    }] }],
  };
  const prep = P.prepare({ unit: 'kg', workouts: [], routines: [] }, plan, 's1', {}, []);
  const note = prep.routine.ex[0].note || '';
  assert.ok(note.length <= 120, note);
  assert.ok(!note.includes('Pokyny tréninku') && !note.includes('Pokyny týdne')
    && !note.includes('TEST PLÁN'), note);
});

test('Provedení: tělo bloku neobsahuje nativní popis cviku (descHtml)', () => {
  const hud = read('../assets/public/src/repapex-hud.js');
  assert.ok(!/const body = descHtml/.test(hud));
  assert.ok(!/descHtml \? ''/.test(hud));
});

test('AI trenér: stav analýzy je vidět přímo u tlačítka, chyby nezmizí', () => {
  const ai = read('../assets/public/hybrid-ai.js');
  // okamžitý viditelný stav + uplynulý čas + zakázané tlačítko + zrušení
  assert.match(ai, /run\.disabled=true;cancelBtn\.disabled=false/);
  assert.match(ai, /Analyzuji… '\+s\+' s/);
  assert.match(ai, /ai-status/);
  assert.match(ai, /cancelBtn=btn\('Zrušit probíhající analýzu'/);
  // souhlas a chybějící klíč řeknou jasně a hned, co chybí
  assert.match(ai, /Analýza neběží: nejprve zaškrtněte souhlas/);
  assert.match(ai, /Gemini není připojené, analýza neběží/);
  assert.match(ai, /Nastavení Gemini \(API klíč\)/);
  // chyba i úspěch se hlásí u tlačítka (setStatus), ne jen v notice nahoře
  assert.match(ai, /'Analýza se nezdařila: '\+scrub/);
  assert.match(ai, /setStatus\(o\.mode==='muscles'\?'Analýza dokončena/);
  // denní limit se odečítá až po úspěšné odpovědi, ne před voláním
  const invokeAt = ai.indexOf('ADAPTERS.gemini.invoke');
  const dailyAt = ai.indexOf("config({daily:{d:date(),n:daily+1}})");
  assert.ok(invokeAt > 0 && dailyAt > invokeAt);
  const css = read('../assets/public/hybrid-ai.css');
  assert.match(css, /\.ai-status-error/);
  assert.match(css, /\.ai-status-busy/);
});
