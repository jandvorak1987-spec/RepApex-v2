// RepApex: české názvy cviků pro katalog základu OpenGym.
// Základ umí přeložené názvy (soubor id → název) pro jiné jazyky, čeština chyběla.
// Skript (1) vytvoří assets/cs-exnames.js: název přeložený ze slovníku pojmů, když
// slovník zná všechna slova; jinak anglický název s velkým jen prvním písmenem,
// (2) zapíše češtinu do seznamu jazyků s překlady názvů a do mapy importů.
// Opakovatelné (i po aktualizaci základu):  node tools/cs-exercise-names.mjs [--dry] [--sample N]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'assets/public/assets');
const dry = process.argv.includes('--dry');
const sampleN = Number(process.argv[process.argv.indexOf('--sample') + 1]) || 0;

// role: m = pohyb (právě jeden), q = náčiní (nejvýš jedno), p = poloha/úchop/varianta
const G = {
  m: {
    'bench press': 'bench press', 'chest press': 'tlaky na hrudník', 'shoulder press': 'tlaky na ramena',
    'overhead press': 'tlaky nad hlavu', 'military press': 'vojenský tlak', 'press': 'tlaky', 'floor press': 'tlaky na zemi',
    'leg press': 'leg press', 'squat': 'dřep', 'front squat': 'čelní dřep', 'hack squat': 'hack dřep', 'goblet squat': 'goblet dřep',
    'split squat': 'výpad na místě', 'bulgarian split squat': 'bulharský dřep', 'deadlift': 'mrtvý tah',
    'romanian deadlift': 'rumunský mrtvý tah', 'stiff leg deadlift': 'mrtvý tah s napnutýma nohama', 'sumo deadlift': 'sumo mrtvý tah',
    'row': 'přítahy', 'bent over row': 'přítahy v předklonu', 'upright row': 'přítahy k bradě', 't-bar row': 'přítahy T-osy',
    'curl': 'bicepsový zdvih', 'biceps curl': 'bicepsový zdvih', 'hammer curl': 'kladivový zdvih', 'preacher curl': 'zdvih na Scottově lavici',
    'concentration curl': 'koncentrovaný zdvih', 'drag curl': 'drag zdvih', 'spider curl': 'spider zdvih', 'wrist curl': 'zápěstní zdvih',
    'reverse curl': 'zdvih nadhmatem', 'lateral raise': 'upažování', 'front raise': 'předpažování', 'rear delt raise': 'zadní upažování',
    'rear delt fly': 'zadní rozpažování', 'reverse fly': 'zadní rozpažování', 'rear fly': 'zadní rozpažování', 'fly': 'rozpažování', 'flye': 'rozpažování',
    'crossover': 'křížení kladek', 'pullover': 'přetahování', 'pulldown': 'stahování', 'lat pulldown': 'stahování na široký sval',
    'pushdown': 'tricepsové stahování', 'triceps pushdown': 'tricepsové stahování', 'triceps extension': 'tricepsové extenze',
    'lying triceps extension': 'francouzský tlak', 'skull crusher': 'francouzský tlak', 'kickback': 'zanožování paže', 'triceps kickback': 'tricepsový kickback',
    'shrug': 'krčení ramen', 'lunge': 'výpady', 'walking lunge': 'výpady v chůzi', 'reverse lunge': 'výpady vzad', 'calf raise': 'výpony',
    'leg extension': 'předkopávání', 'leg curl': 'zakopávání', 'hip thrust': 'hip thrust', 'glute bridge': 'hýžďový most',
    'crunch': 'zkracovačky', 'sit-up': 'sed-lehy', 'plank': 'prkno', 'push-up': 'kliky', 'pull-up': 'shyby', 'chin-up': 'shyby podhmatem',
    'dip': 'kliky na bradlech', 'dips': 'kliky na bradlech', 'hyperextension': 'hyperextenze', 'back extension': 'záklony',
    'good morning': 'good morning', 'step-up': 'výstupy', 'face pull': 'face pull', 'hip abduction': 'unožování', 'hip adduction': 'přinožování',
    'leg raise': 'zvedání nohou', 'hanging leg raise': 'zvedání nohou ve visu', 'russian twist': 'ruský twist', 'woodchopper': 'dřevorubec',
    'thruster': 'thruster', 'clean': 'přemístění', 'snatch': 'trh', 'jerk': 'trhavý tlak', 'swing': 'švih', 'farmers walk': 'farmářská chůze',
    'pec deck': 'peck deck', 'bicep curl': 'bicepsový zdvih', 'tricep extension': 'tricepsové extenze', 'tricep pushdown': 'tricepsové stahování',
    'tricep kickback': 'tricepsový kickback', 'arnold press': 'arnoldovy tlaky', 'rack pull': 'mrtvý tah z rámu', 'zercher squat': 'zercher dřep',
    'power clean': 'silové přemístění', 'hang clean': 'přemístění ze visu', 'pallof press': 'pallof press', 'renegade row': 'renegade přítahy',
    'external rotation': 'vnější rotace', 'internal rotation': 'vnitřní rotace', 'sit up': 'sed-lehy', 'step up': 'výstupy', 'push up': 'kliky',
    'pull up': 'shyby', 'chin up': 'shyby podhmatem', 'side lateral raise': 'upažování', 'jump squat': 'dřep s výskokem', 'box squat': 'dřep na bednu',
    'pin press': 'tlaky z rámu', 'carry': 'nošení', 'shoulder shrug': 'krčení ramen', 'seated row': 'přítahy vsedě', 'cable row': 'přítahy na kladce', 'chest fly': 'rozpažování', 'pull through': 'protažení', 'kneeling crunch': 'zkracovačky vkleče', 'reverse crunch': 'obrácené zkracovačky', 'rear lateral raise': 'zadní upažování', 'side bend': 'úklony', 'hip extension': 'zanožování',
    'knee raise': 'přitahování kolen', 'hanging knee raise': 'přitahování kolen ve visu', 'pressdown': 'tricepsové stahování', 'glute ham raise': 'glute ham raise',
    'superman': 'superman', 'superman hold': 'superman výdrž', 'inverted row': 'přítahy ve visu', 'dead bug': 'dead bug', 'side plank': 'boční prkno',
    'chest dip': 'kliky na bradlech', 'arm curl': 'bicepsový zdvih', 'lateral pulldown': 'stahování na široký sval', 'box jump': 'výskoky na bednu',
    'donkey kick': 'oslí kopy', 'zottman curl': 'Zottmanův zdvih', 'curtsey lunge': 'křížový výpad', 'curtsy lunge': 'křížový výpad', 'frog pump': 'žabí most',
    'jumping jack': 'jumping jacks', 'jumping jacks': 'jumping jacks', 'mountain climber': 'horolezec', 'burpee': 'angličák', 'hip raise': 'zvedání pánve',
    'bench dip': 'kliky za tělem', 'full squat': 'hluboký dřep', 'jump lunge': 'výpady s výskokem', 'split jump': 'výpadové výskoky', 'pull-down': 'stahování',
    'pallof hold': 'pallof výdrž', 'bicycle crunch': 'bicyklové zkracovačky', 'oblique crunch': 'šikmé zkracovačky', 'v-up': 'V-sed', 'v up': 'V-sed',
    'wall sit': 'sed u zdi', 'hollow hold': 'hollow výdrž', 'bird dog': 'bird dog', 'cossack squat': 'kozácký dřep', 'sissy squat': 'sissy dřep',
    'pistol squat': 'dřep na jedné noze', 'nordic curl': 'nordický zákopový zdvih', 'hip hinge': 'předklon v kyčlích', 'pike push-up': 'kliky v pike poloze',
    'diamond push-up': 'diamantové kliky', 'decline push-up': 'kliky s nohama výš', 'incline push-up': 'kliky s rukama výš', 'seal row': 'přítahy vleže na lavici',
    'pendlay row': 'pendlay přítahy', 'meadows row': 'meadows přítahy', 'y raise': 'Y upažování', 'w raise': 'W upažování', 'scaption': 'upažování v rovině lopatky',
    'pullover hold': 'přetahování výdrž', 'fire hydrant': 'fire hydrant', 'clamshell': 'škeble', 'toe touch': 'dotyk špiček', 'toes to bar': 'nohy k hrazdě',
  },
  q: {
    'barbell': 's velkou činkou', 'olympic barbell': 's olympijskou osou', 'dumbbell': 's jednoručkami', 'cable': 'na kladce',
    'lever': 'na stroji', 'smith': 'v multipressu', 'smith machine': 'v multipressu', 'ez barbell': 's EZ činkou', 'ez bar': 's EZ činkou',
    'kettlebell': 's kettlebellem', 'trap bar': 's trap bar osou', 'sled': 'na stroji', 'band': 's gumou', 'weighted': 'se zátěží',
    'machine': 'na stroji', 'stability ball': 'na gymballu', 'plate loaded': 'na stroji s kotouči', 'lever plate loaded': 'na stroji s kotouči', 'landmine': 's landmine', 'assisted': 's dopomocí', 'bodyweight': 's vlastní vahou', 'bottle': 's lahví', 'bottle weighted': 's lahví', 'suspender': 'v závěsném systému', 'suspension': 'v závěsném systému',
    'trx': 'v závěsném systému', 'ring': 'na kruzích', 'rings': 'na kruzích', 'banded': 's gumou', 'resistance band': 's gumou', 'with resistance band': 's gumou',
    'on stability ball': 'na gymballu', 'exercise ball': 'na gymballu', 'on exercise ball': 'na gymballu', 'bosu ball': 'na bosu', 'on bosu ball': 'na bosu',
    'sandbag': 's pytlem', 'plate': 's kotoučem', 'weight plate': 's kotoučem', 'medicine ball': 's medicinbalem', 'dumbbells': 's jednoručkami', 'cables': 'na kladkách',
  },
  p: {
    'incline bench': 'na šikmé lavici', 'decline bench': 'na negativní lavici', 'flat bench': 'na rovné lavici',
    'incline': 'na šikmé lavici', 'decline': 'na negativní lavici', 'flat': 'na rovné lavici', 'seated': 'vsedě', 'standing': 'vestoje',
    'lying': 'vleže', 'kneeling': 'vkleče', 'prone': 'na břiše', 'one arm': 'jednoruč', 'single arm': 'jednoruč', 'one leg': 'jednonož',
    'single leg': 'jednonož', 'close grip': 'úzkým úchopem', 'close-grip': 'úzkým úchopem', 'wide grip': 'širokým úchopem', 'wide-grip': 'širokým úchopem',
    'reverse grip': 'podhmatem', 'underhand': 'podhmatem', 'neutral grip': 'neutrálním úchopem', 'overhand': 'nadhmatem',
    'overhead': 'nad hlavou', 'alternate': 'střídavě', 'alternating': 'střídavě', 'bent over': 'v předklonu', 'straight arm': 'nataženýma rukama',
    'straight leg': 's napnutýma nohama', 'rear delt': 'na zadní delty', 'high': 'vysoko', 'low': 'nízko', 'paused': 's pauzou', 'pause': 's pauzou',
    'chest supported': 's oporou hrudníku', 'on bench': 'na lavici', 'bench': 'na lavici', 'half': 'poloviční', 'partial': 'částečné',
    'wide': 'široce', 'narrow': 'úzce', 'twisting': 's rotací', 'sumo': 'sumo', 'front': 'vpředu', 'behind the neck': 'za hlavu', 'behind neck': 'za hlavu',
    'with rope': 's lanem', 'with rope attachment': 's lanem', 'with v bar': 's V-držadlem', 'with v-bar': 's V-držadlem', 'rope': 's lanem',
    'with bar': 's tyčí', 'reverse-grip': 'podhmatem', 'pronated': 'nadhmatem', 'pronated grip': 'nadhmatem', 'unilateral': 'jednostranně',
    'two arm': 'obouruč', 'deficit': 'z vyvýšení', 'side': 'bokem', 'staggered stance': 'v nerovném postoji', 'wide stance': 'širokým postojem', 'close stance': 'úzkým postojem', 'with towel': 's ručníkem', 'with band': 's gumou', 'crossbody': 'přes tělo', 'cross body': 'přes tělo', 'floor': 'na zemi', 'on floor': 'na zemi', 'with twist': 's rotací', 'twist': 's rotací', 'elevated heel': 's podloženými patami', 'heel elevated': 's podloženými patami',
    'horizontal': 'vodorovně', 'hammer grip': 'neutrálním úchopem', 'parallel grip': 'neutrálním úchopem', 'single-arm': 'jednoruč', 'one-arm': 'jednoruč', 'single-leg': 'jednonož',
    'back pov': '(pohled zezadu)', 'side pov': '(pohled z boku)', 'front pov': '(pohled zepředu)', '45 degrees': 'pod úhlem 45°', '45 degree': 'pod úhlem 45°', '45°': 'pod úhlem 45°',
    'feet elevated': 's nohama výš', 'with pause': 's pauzou', 'isometric': 'izometricky', 'explosive': 'výbušně', 'tempo': 'tempem', 'rear': 'zadní', 'lateral': 'bočně',
    'reverse': 'obráceně', 'full': 'plný', 'plyo': 'plyometricky', 'plyometric': 'plyometricky', 'to bench': 'na lavici', 'on bench': 'na lavici', 'assisted motion': 's dopomocí',
  },
};
const phrases = Object.entries(G).flatMap(([role, d]) => Object.entries(d).map(([en, cs]) => ({ en: en.split(' '), cs, role })))
  .sort((a, b) => b.en.length - a.en.length);
// výjimky podle id (přednost před slovníkem)
const OVERRIDES = {};

const sentence = (s) => { const t = String(s).trim(); return t ? t[0].toLocaleUpperCase('cs') + t.slice(1) : t; };
function translate(en) {
  const ver = en.match(/\bv\.\s*(\d+)\s*$/i);
  if (ver) { const t = translate(en.slice(0, ver.index)); return t ? t + ' (v' + ver[1] + ')' : null; }
  const words = en.toLowerCase().replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
  let i = 0; const out = { m: [], q: [], p: [] };
  while (i < words.length) {
    const hit = phrases.find((ph) => ph.en.every((w, k) => words[i + k] === w));
    if (!hit) return null;
    out[hit.role].push(hit.cs); i += hit.en.length;
  }
  if (out.m.length !== 1 || out.q.length > 1) return null;
  let q = out.q[0] || '';
  if (q === 's jednoručkami' && out.p.includes('jednoruč')) q = 's jednoručkou';
  if (q === 'na kladce' && /kladk/.test(out.m[0])) q = ''; // „Křížení kladek“ už kladku říká
  return sentence([out.m[0], ...out.p, q].filter(Boolean).join(' '));
}

const exFile = fs.readdirSync(dir).find((f) => /^exercises-[\w-]+\.js$/.test(f));
const exSrc = fs.readFileSync(path.join(dir, exFile), 'utf8');
const list = [...exSrc.matchAll(/\{"id":"(\w+)","n":"([^"]+)"/g)].map((m) => ({ id: m[1], n: m[2] }));
const names = {}; let cs = 0;
for (const { id, n } of list) {
  const t = OVERRIDES[id] || translate(n);
  if (t) cs++;
  names[id] = t || sentence(n);
}
console.log(`cviků: ${list.length}, česky: ${cs} (${Math.round((100 * cs) / list.length)} %)`);
if (sampleN) {
  const tr = list.filter((x) => translate(x.n));
  for (let k = 0; k < sampleN; k++) { const x = tr[Math.floor((k * tr.length) / sampleN)]; console.log('  ', x.n, '→', names[x.id]); }
}
if (process.argv.includes('--missing')) {
  const cnt = {};
  for (const { n } of list) if (!translate(n) && /^(barbell|dumbbell|cable|lever|smith|ez barbell)\b/.test(n)) {
    for (const w of n.toLowerCase().replace(/[()]/g, ' ').split(/\s+/)) if (w && !phrases.some((ph) => ph.en.includes(w))) cnt[w] = (cnt[w] || 0) + 1;
  }
  console.log(Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 70).map(([w, c]) => w + ':' + c).join('  '));
}
if (dry) process.exit(0);

// (1) soubor s názvy
const file = 'cs-exnames.js';
fs.writeFileSync(path.join(dir, file), 'var e=JSON.parse(' + JSON.stringify(JSON.stringify(names)) + ');export{e as default};\n');
// (2a) čeština v seznamu jazyků s překlady názvů (pole začínající `ar`,`bn`,`de`)
let ex = exSrc;
if (!/t=\[`cs`,`ar`,`bn`/.test(ex)) {
  ex = ex.replace(/t=\[`ar`,`bn`,`de`/, 't=[`cs`,`ar`,`bn`,`de`');
  if (ex === exSrc) throw new Error('Seznam jazyků s názvy cviků nenalezen v ' + exFile);
  fs.writeFileSync(path.join(dir, exFile), ex);
}
// (2a2) přeložené názvy bez vynuceného Každé Slovo Velkým: základ tuto výjimku dává jen jazykům
// v seznamu de=[`de`] (němčina). Česká věta má velké jen první písmeno, které už je v souboru názvů.
{
  const cur = fs.readFileSync(path.join(dir, exFile), 'utf8');
  if (!/de=\[`de`,`cs`\]/.test(cur)) {
    const next = cur.replace(/de=\[`de`\]/, 'de=[`de`,`cs`]');
    if (next === cur) throw new Error('Seznam jazyků bez capitalize (de=[`de`]) nenalezen v ' + exFile);
    if (!dry) fs.writeFileSync(path.join(dir, exFile), next);
  }
}
// (2b) mapa importů ../exercise-names/
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  if (s.includes('"../exercise-names/cs.js"')) continue;
  // mapa může být po slim-locales prázdná: me=Object.assign({}) před he=Object.assign({"../exercise-desc/
  const entry = '"../exercise-names/cs.js":()=>I(()=>import(`./' + file + '`),[],import.meta.url)';
  let o = s;
  if (s.includes('Object.assign({"../exercise-names/')) o = s.replace('Object.assign({"../exercise-names/', 'Object.assign({' + entry + ',"../exercise-names/');
  else o = s.replace(/(\w+=Object\.assign\(\{)(\}\),\w+=Object\.assign\(\{"\.\.\/exercise-desc\/)/, '$1' + entry + '$2');
  if (o === s) continue;
  fs.writeFileSync(path.join(dir, f), o);
  console.log('mapa názvů doplněna:', f);
}
console.log('zapsáno:', file);
