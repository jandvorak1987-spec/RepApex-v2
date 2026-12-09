/*
 * RepApex v2 · Generátor splitu (Najdi split)
 *
 * Postup:
 *  1. Týdenní cíl pracovních sérií pro každý sval: základ podle úrovně (9 / 12 / 14) × poměr svalu
 *     (velké partie 1, malé 0,6–0,9) × priorita (×1,4–1,8) × důraz na nohy (udržet ×0,55, výrazně ×1,25).
 *  2. Rozvrh podle počtu dní tak, aby každá partie dostala aspoň 2 tréninky týdně (u „nohy udržet“
 *     stačí 1–2) a mezi tréninky stejné partie byly aspoň 2 dny (48 h).
 *  3. Do každého dne základní komplexní cviky, pak se po jedné sérii doplňuje partie s největším
 *     relativním deficitem. Objem se počítá frakčně: hlavní sval 1 série, pomocný 0,5
 *     (tlak na hrudník = 1 hrudník + 0,5 triceps + 0,5 přední delty).
 *  4. Limity: max 4 série na cvik, 6 (začátečník) / 8 sérií na sval v jednom tréninku a délka tréninku
 *     (45 / 60 / 80 min) spočítaná z pauz (komplexní 2–2,5 min, izolace 60–75 s) a ~40 s na sérii + 8 min rozcvičení.
 *  5. Pořadí: komplexní cviky prioritní partie, ostatní komplexní od největších, izolace, lýtka.
 *  6. Předpis: začátečník 8–12 opak. RIR 2–3; mírně pokročilý dvojitá progrese 6–10 RIR 1–2;
 *     pokročilý top set + back-off u komplexních cviků (RIR 0–1) a rest-pause u izolace prioritní partie.
 */

export const MUSCLES = {
  chest: 'Hrudník',
  lats: 'Záda – šířka',
  upperBack: 'Záda – tloušťka',
  frontDelt: 'Přední delty',
  sideDelt: 'Boční delty',
  rearDelt: 'Zadní delty',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quads: 'Přední stehna',
  hams: 'Zadní stehna',
  glutes: 'Hýždě',
  calves: 'Lýtka'
};
const LOWER = new Set(['quads', 'hams', 'glutes', 'calves']);

// type: compound / isolation; hit: zatížení svalů (1 = hlavní, 0,5 = pomocný); en = název v katalogu.
export const SLOTS = {
  inclinePress: { pattern: 'Horní hrudník · šikmý tlak', type: 'compound', hit: { chest: 1, frontDelt: 0.5, triceps: 0.5 }, reps: [6, 10], options: [['Šikmé tlaky na stroji', 'lever incline chest press'], ['Šikmé tlaky na multipressu', 'smith incline bench press'], ['Šikmé tlaky s jednoručkami', 'dumbbell incline bench press'], ['Šikmý bench press', 'barbell incline bench press']] },
  flatPress: { pattern: 'Hrudník · horizontální tlak', type: 'compound', hit: { chest: 1, triceps: 0.5, frontDelt: 0.5 }, reps: [6, 10], options: [['Tlaky na hrudník na stroji', 'lever chest press'], ['Tlaky s jednoručkami', 'dumbbell bench press'], ['Bench press na multipressu', 'smith bench press']] },
  chestFly: { pattern: 'Hrudník · rozpažování (protažení)', type: 'isolation', hit: { chest: 1 }, reps: [10, 15], options: [['Pec-deck', 'lever seated fly'], ['Kladky vsedě', 'cable seated chest fly'], ['Rozpažování s JČ na šikmé', 'dumbbell incline fly']] },
  latPulldown: { pattern: 'Šířka zad · vertikální tah', type: 'compound', hit: { lats: 1, biceps: 0.5, upperBack: 0.5 }, reps: [8, 12], options: [['Stahování horní kladky', 'cable bar lateral pulldown'], ['Stahování na stroji', 'lever front pulldown'], ['Jednoruční kladka', 'cable one arm lat pulldown']] },
  supportedRow: { pattern: 'Tloušťka zad · horizontální tah s oporou', type: 'compound', hit: { upperBack: 1, lats: 0.5, rearDelt: 0.5, biceps: 0.5 }, reps: [8, 12], options: [['Přítahy vsedě na stroji', 'lever narrow grip seated row'], ['T-bar s oporou hrudníku', 'lever lying t bar row'], ['Spodní kladka vsedě', 'cable front seated row'], ['Přítah JČ s oporou', 'dumbbell one arm row (rack support)']] },
  shoulderPress: { pattern: 'Delty · vertikální tlak', type: 'compound', hit: { frontDelt: 1, sideDelt: 0.5, triceps: 0.5 }, reps: [6, 10], options: [['Tlaky na ramena na stroji', 'lever shoulder press'], ['Tlaky na multipressu vsedě', 'smith seated shoulder press'], ['Tlaky s jednoručkami vsedě', 'dumbbell seated shoulder press']] },
  lateralRaise: { pattern: 'Boční delty · upažování', type: 'isolation', hit: { sideDelt: 1 }, reps: [12, 20], options: [['Upažování na stroji', 'lever lateral raise'], ['Upažování kladkou jednoruč', 'cable one arm lateral raise'], ['Upažování s jednoručkami', 'dumbbell lateral raise']] },
  rearDelt: { pattern: 'Zadní delty · rozpažování', type: 'isolation', hit: { rearDelt: 1 }, reps: [12, 20], options: [['Reverse pec-deck', 'lever seated reverse fly'], ['Kladka – přítah na zadní delty', 'cable rear delt row'], ['Rozpažování v předklonu', 'dumbbell rear delt fly']] },
  bicepsCurl: { pattern: 'Biceps · flexe lokte', type: 'isolation', hit: { biceps: 1 }, reps: [8, 12], options: [['Zdvihy JČ na šikmé lavici (protažení)', 'dumbbell incline biceps curl'], ['Scottova lavice na stroji', 'lever preacher curl'], ['Bicepsový zdvih na kladce', 'cable biceps curl (sz bar)'], ['Kladivové zdvihy', 'dumbbell hammer curl']] },
  tricepsExt: { pattern: 'Triceps · extenze lokte', type: 'isolation', hit: { triceps: 1 }, reps: [8, 12], options: [['Extenze nad hlavou na kladce (dlouhá hlava)', 'cable overhead triceps extension (rope attachment)'], ['Stahování kladky s lanem', 'cable pushdown (with rope attachment)'], ['Dip na stroji', 'lever overhand triceps dip'], ['Francouzský tlak s JČ', 'dumbbell lying triceps extension']] },
  quadsPress: { pattern: 'Přední stehna · dřep / tlak nohama', type: 'compound', hit: { quads: 1, glutes: 0.5 }, reps: [6, 10], options: [['Legpress 45°', 'sled 45 degrees leg press'], ['Pendulum dřep', 'lever pendulum squat (plate loaded)'], ['Hacken dřep', 'barbell hack squat'], ['Bulharský dřep', 'dumbbell bulgarian split squat']] },
  legExt: { pattern: 'Přední stehna · předkopávání', type: 'isolation', hit: { quads: 1 }, reps: [10, 15], options: [['Předkopávání na stroji', 'lever leg extension']] },
  hinge: { pattern: 'Zadní řetězec · předklon v kyčli', type: 'compound', hit: { hams: 1, glutes: 1 }, reps: [6, 10], options: [['Rumunský mrtvý tah s JČ', 'dumbbell romanian deadlift'], ['Rumunský mrtvý tah s osou', 'barbell romanian deadlift'], ['Hyperextenze', 'hyperextension']] },
  hamsCurl: { pattern: 'Zadní stehna · zakopávání', type: 'isolation', hit: { hams: 1 }, reps: [8, 12], options: [['Zakopávání vsedě (protažení)', 'lever seated leg curl'], ['Zakopávání vleže', 'lever lying leg curl']] },
  hipThrust: { pattern: 'Hýždě · extenze kyčle', type: 'compound', hit: { glutes: 1, hams: 0.25 }, reps: [8, 12], options: [['Hip thrust na stroji', 'lever hip thrust'], ['Hip thrust s osou', 'barbell hip thrust']] },
  calfRaise: { pattern: 'Lýtka · výpony', type: 'isolation', hit: { calves: 1 }, reps: [10, 15], options: [['Výpony vsedě', 'lever seated calf raise'], ['Výpony v legpressu', 'sled 45° calf press'], ['Výpony vestoje s JČ', 'dumbbell standing calf raise']] }
};

// Cviky, které doplňují sval, v pořadí střídání (první = základní komplexní).
const ROTATION = {
  chest: ['inclinePress', 'flatPress', 'chestFly'],
  lats: ['latPulldown'],
  upperBack: ['supportedRow'],
  frontDelt: ['shoulderPress'],
  sideDelt: ['lateralRaise'],
  rearDelt: ['rearDelt'],
  biceps: ['bicepsCurl'],
  triceps: ['tricepsExt'],
  quads: ['quadsPress', 'legExt'],
  hams: ['hamsCurl', 'hinge'],
  glutes: ['hipThrust'],
  calves: ['calfRaise']
};

const REGIONS = {
  full: Object.keys(MUSCLES),
  upper: ['chest', 'lats', 'upperBack', 'frontDelt', 'sideDelt', 'rearDelt', 'biceps', 'triceps'],
  lower: ['quads', 'hams', 'glutes', 'calves'],
  push: ['chest', 'frontDelt', 'sideDelt', 'triceps'],
  pull: ['lats', 'upperBack', 'rearDelt', 'biceps', 'sideDelt'],
  pushQ: ['chest', 'frontDelt', 'sideDelt', 'triceps', 'quads', 'calves'],
  pullH: ['lats', 'upperBack', 'rearDelt', 'biceps', 'sideDelt', 'hams', 'glutes']
};
// Komplexní základ dne podle oblasti (index = kolikátý den této oblasti v týdnu → střídání variant).
const ANCHORS = {
  full: [['inclinePress', 'latPulldown', 'quadsPress', 'hamsCurl'], ['flatPress', 'supportedRow', 'hinge'], ['shoulderPress', 'latPulldown', 'quadsPress', 'hamsCurl']],
  upper: [['inclinePress', 'latPulldown', 'supportedRow'], ['shoulderPress', 'flatPress', 'supportedRow', 'latPulldown']],
  lower: [['quadsPress', 'hamsCurl'], ['hinge', 'quadsPress']],
  push: [['inclinePress', 'shoulderPress'], ['flatPress', 'shoulderPress']],
  pull: [['latPulldown', 'supportedRow'], ['supportedRow', 'latPulldown']],
  pushQ: [['inclinePress', 'shoulderPress', 'quadsPress'], ['flatPress', 'inclinePress', 'quadsPress']],
  pullH: [['latPulldown', 'supportedRow', 'hamsCurl'], ['supportedRow', 'latPulldown', 'hinge']]
};
const DAY_NAMES = { full: 'Fullbody', upper: 'Upper', lower: 'Lower', push: 'Push', pull: 'Pull', pushQ: 'Push + přední stehna', pullH: 'Pull + zadní řetězec' };

function template(freq, legFocus) {
  const keep = legFocus === 'maintain';
  if (freq <= 2) return { name: 'Fullbody 2× týdně', days: [['full', 1], ['full', 4]] };
  if (freq === 3) return { name: 'Fullbody 3× týdně', days: [['full', 1], ['full', 3], ['full', 5]] };
  if (freq === 4) return keep
    ? { name: 'Push / Pull 4× týdně (nohy na udržení)', days: [['pushQ', 1], ['pullH', 2], ['pushQ', 4], ['pullH', 5]] }
    : { name: 'Upper / Lower 4× týdně', days: [['upper', 1], ['lower', 2], ['upper', 4], ['lower', 5]] };
  return keep
    ? { name: 'Push / Pull / Legs 5× týdně', days: [['push', 1], ['pull', 2], ['lower', 3], ['push', 5], ['pull', 6]] }
    : { name: 'Upper / Lower + Push / Pull / Legs', days: [['upper', 1], ['lower', 2], ['push', 4], ['pull', 5], ['lower', 6]] };
}

export function targets(ans) {
  const base = { beginner: 9, intermediate: 12, advanced: 14 }[ans.level] || 12;
  const ratio = { chest: 1, lats: 0.75, upperBack: 0.75, frontDelt: 0, sideDelt: 0.9, rearDelt: 0.6, biceps: 0.6, triceps: 0.6, quads: 1, hams: 0.8, glutes: 0.5, calves: 0.6 };
  const prio = {
    chest: { chest: 1.4 }, backWidth: { lats: 1.5 }, backThick: { upperBack: 1.5 },
    shoulders: { sideDelt: 1.5, rearDelt: 1.3, frontDelt: 0 }, arms: { biceps: 1.6, triceps: 1.6 }
  }[ans.upperPrio] || {};
  const lprio = { quads: { quads: 1.4 }, hams: { hams: 1.5 }, glutes: { glutes: 2 }, calves: { calves: 1.8 } }[ans.lowerPrio] || {};
  const legMul = { maintain: 0.55, moderate: 1, high: 1.25 }[ans.legFocus] || 1;
  const out = {};
  for (const m of Object.keys(MUSCLES)) {
    let t = base * ratio[m] * (prio[m] || 1) * (lprio[m] || 1);
    if (LOWER.has(m)) t *= legMul;
    if (ans.upperPrio === 'shoulders' && m === 'frontDelt') t = base * 0.3;
    out[m] = Math.round(t);
  }
  return out;
}

const PRIORITY_MUSCLES = (ans) => [
  ...({ chest: ['chest'], backWidth: ['lats'], backThick: ['upperBack'], shoulders: ['sideDelt', 'rearDelt'], arms: ['biceps', 'triceps'] }[ans.upperPrio] || []),
  ...(ans.legFocus === 'maintain' ? [] : { quads: ['quads'], hams: ['hams'], glutes: ['glutes'], calves: ['calves'] }[ans.lowerPrio] || [])
];

export function volumeOf(days) {
  const v = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, 0]));
  for (const d of days) for (const it of d.items) {
    const sets = it.mode === 'restpause' ? 2 : it.sets; // rest-pause ≈ 2 efektivní série
    for (const [m, f] of Object.entries(SLOTS[it.slot].hit)) v[m] += sets * f;
  }
  for (const m of Object.keys(v)) v[m] = Math.round(v[m] * 2) / 2;
  return v;
}

export function generateSplit(ans) {
  const freq = Math.max(2, Math.min(5, Number(ans.freq) || 4));
  const level = ans.level || 'intermediate';
  const T = targets(ans);
  const prio = PRIORITY_MUSCLES(ans);
  const tpl = template(freq, ans.legFocus);
  const maxMin = { 45: 45, 60: 60, 75: 80 }[Number(ans.time)] || 60;
  const maxPerMuscle = level === 'beginner' ? 6 : 8;
  const seen = {};
  const days = tpl.days.map(([region, weekday]) => {
    const n = (seen[region] = (seen[region] || 0) + 1);
    const label = String.fromCharCode(64 + n);
    const count = tpl.days.filter(([r]) => r === region).length;
    const muscles = new Set(REGIONS[region]);
    // Malé prioritní partie (delty, ruce) rychle regenerují: smí i do opačného dne vršku (boční delty v Pull dni).
    if (region !== 'lower') for (const m of prio) if (['sideDelt', 'rearDelt', 'biceps', 'triceps'].includes(m)) muscles.add(m);
    return { region, weekday, name: count > 1 ? `${DAY_NAMES[region]} ${label}` : DAY_NAMES[region], muscles, items: [], idx: n - 1 };
  });

  const add = (day, slot, sets) => {
    const it = day.items.find((x) => x.slot === slot);
    if (it) it.sets += sets;
    else day.items.push({ slot, sets });
  };
  const restOf = (slot) => { const s = SLOTS[slot]; const main = Object.entries(s.hit).find(([, f]) => f === 1)[0]; return s.type === 'compound' ? (level === 'advanced' ? 150 : 120) : (['sideDelt', 'calves', 'rearDelt'].includes(main) ? 60 : 75); };
  const setMin = (slot) => (restOf(slot) + 40) / 60;
  const dayMin = (d) => 8 + d.items.reduce((t, i) => t + i.sets * setMin(i.slot), 0);
  const fits = (d, slot, n = 1) => dayMin(d) + n * setMin(slot) <= maxMin + 0.01;
  const dayMuscle = (d, m) => d.items.reduce((t, i) => t + i.sets * (SLOTS[i.slot].hit[m] || 0), 0);

  // 1) Komplexní základ (jen pro svaly, které mají cíl > 0 nebo jsou v oblasti dne).
  for (const d of days) {
    const anchors = ANCHORS[d.region][d.idx % ANCHORS[d.region].length];
    for (const s of anchors) {
      const main = Object.entries(SLOTS[s].hit).find(([, f]) => f === 1)[0];
      if (T[main] > 0 || s === 'shoulderPress') add(d, s, 2);
    }
    // Prioritní partie: komplexní cvik i v dnech, kde by jinak nebyl.
    for (const m of prio) if (d.muscles.has(m) && ROTATION[m][0] && SLOTS[ROTATION[m][0]].type === 'compound' && !d.items.some((i) => SLOTS[i.slot].hit[m] === 1)) add(d, ROTATION[m][0], 2);
  }

  // 2) Doplňování podle relativního deficitu.
  for (let guard = 0; guard < 400; guard++) {
    const v = volumeOf(days);
    const need = Object.keys(MUSCLES)
      .filter((m) => T[m] > 0 && v[m] < T[m] - 0.25)
      .sort((a, b) => (v[a] / T[a]) * (prio.includes(a) ? 0.6 : 1) - (v[b] / T[b]) * (prio.includes(b) ? 0.6 : 1));
    let progressed = false;
    for (const m of need) {
      const cands = days.filter((d) => d.muscles.has(m) && dayMuscle(d, m) < maxPerMuscle)
        .sort((a, b) => dayMuscle(a, m) - dayMuscle(b, m) || dayMin(a) - dayMin(b));
      for (const d of cands) {
        // a) přidat sérii existujícímu cviku, kde je sval hlavní (max 4 série, izolace 3 u začátečníka)
        const cap = (slot) => (SLOTS[slot].type === 'isolation' && level === 'beginner' ? 3 : prio.includes(m) && level !== 'beginner' ? 5 : 4);
        const existing = d.items.filter((i) => SLOTS[i.slot].hit[m] === 1 && i.sets < cap(i.slot))
          .sort((a, b) => (SLOTS[a.slot].type === 'isolation') - (SLOTS[b.slot].type === 'isolation') || a.sets - b.sets);
        // Raději nejdřív nový cvik z rotace, pokud je stávající už na 3 sériích (pestřejší podnět, nižší únava).
        const next = ROTATION[m].find((s) => !d.items.some((i) => i.slot === s) && !(s === 'hinge' && days.some((x) => x !== d && x.items.some((i) => i.slot === 'hinge'))));
        if (existing.length && (existing[0].sets < 3 || !next) && fits(d, existing[0].slot)) { existing[0].sets += 1; progressed = true; break; }
        if (next && fits(d, next, 2)) { add(d, next, 2); progressed = true; break; }
        if (existing.length && fits(d, existing[0].slot)) { existing[0].sets += 1; progressed = true; break; }
      }
      if (progressed) break;
    }
    if (!progressed) break;
  }

  // 3) Pořadí a předpis.
  const order = (it) => {
    const s = SLOTS[it.slot];
    const main = Object.entries(s.hit).find(([, f]) => f === 1)[0];
    const isPrio = prio.includes(main);
    const size = { quads: 0, hams: 1, chest: 1, lats: 2, upperBack: 2, glutes: 3, frontDelt: 4 }[main] ?? 5;
    if (main === 'calves') return 90;
    return (s.type === 'compound' ? 0 : 40) + (isPrio ? 0 : 20) + size;
  };
  for (const d of days) {
    d.items.sort((a, b) => order(a) - order(b));
    let rpUsed = false;
    for (const it of d.items) {
      const s = SLOTS[it.slot];
      const main = Object.entries(s.hit).find(([, f]) => f === 1)[0];
      const [lo, hi] = s.reps;
      if (level === 'beginner') {
        Object.assign(it, { repsMin: Math.max(8, lo), reps: Math.max(12, hi), rir: '2–3', mode: 'straight' });
      } else if (level === 'intermediate') {
        Object.assign(it, { repsMin: lo, reps: hi, rir: '1–2', mode: 'straight' });
      } else if (s.type === 'compound' && it.sets >= 2) {
        Object.assign(it, { repsMin: lo, reps: Math.min(hi, lo + 3), rir: '0–1', mode: 'backoff' });
      } else if (s.type === 'isolation' && prio.includes(main) && !rpUsed && main !== 'calves' && it.sets === 2) {
        rpUsed = true;
        Object.assign(it, { repsMin: lo, reps: hi, rir: '0', mode: 'restpause', rpTotal: Math.round(hi / 2) });
      } else {
        Object.assign(it, { repsMin: lo, reps: hi, rir: '0–1', mode: 'straight' });
      }
      it.rest = restOf(it.slot);
    }
    d.minutes = Math.round(d.items.reduce((t, i) => t + (i.mode === 'restpause' ? 2 : i.sets) * (i.rest + 40), 0) / 60 + 8);
  }

  // 4) Kontroly: frekvence a regenerace.
  const v = volumeOf(days);
  const notes = [];
  const freqOf = (m) => days.filter((d) => dayMuscle(d, m) >= 1).length;
  const lowFreq = Object.keys(MUSCLES).filter((m) => T[m] > 0 && freqOf(m) < 2 && !(LOWER.has(m) && ans.legFocus === 'maintain'));
  notes.push(lowFreq.length ? `Jen 1× týdně: ${lowFreq.map((m) => MUSCLES[m]).join(', ')}.` : 'Každá partie aspoň 2× týdně.');
  const gaps = [];
  // 48 h hlídáme u velkých partií; delty, ruce a lýtka regenerují rychleji a snesou i dny po sobě.
  for (const m of ['chest', 'lats', 'upperBack', 'quads', 'hams', 'glutes']) {
    const wd = days.filter((d) => dayMuscle(d, m) >= 2).map((d) => d.weekday).sort((a, b) => a - b);
    for (let i = 0; i < wd.length; i++) {
      const next = i + 1 < wd.length ? wd[i + 1] : wd[0] + 7;
      if (wd.length > 1 && next - wd[i] < 2) gaps.push(MUSCLES[m]);
    }
  }
  notes.push(gaps.length ? `Méně než 48 h mezi tréninky: ${[...new Set(gaps)].join(', ')}.` : 'Velké partie mají mezi tréninky aspoň 2 dny na regeneraci.');
  if (prio.length) notes.push(`Priorita ${prio.map((m) => MUSCLES[m]).join(' + ')}: víc sérií a cvik na začátku tréninku.`);
  if (ans.legFocus === 'maintain') notes.push('Nohy na udržení: zhruba třetina až polovina běžného objemu.');
  const short = Object.keys(MUSCLES).filter((m) => T[m] > 0 && v[m] < T[m] - 1.5);
  if (short.length > 5) notes.push(`V ${freq}× ${Number(ans.time) || 60} min týdně se doporučený objem nevejde – tohle je minimum pro udržení a pomalý růst. Víc dní nebo delší trénink by pomohly.`);
  else if (short.length) notes.push(`Pod cílem zůstává: ${short.map((m) => MUSCLES[m]).join(', ')} (strop sérií na trénink nebo délka tréninku). Víc dní nebo delší trénink by pomohly.`);
  notes.push({ beginner: 'Začátečník: 8–12 opakování, 2–3 v rezervě, techniku před vahou.', intermediate: 'Dvojitá progrese: drž váhu, až dáš horní hranici ve všech sériích, přidej.', advanced: 'Top set + back-off u komplexních cviků, rest-pause u izolace prioritní partie.' }[level]);

  return {
    name: tpl.name,
    freq,
    level,
    days: days.map(({ muscles, idx, ...d }) => d),
    volume: v,
    targets: T,
    notes
  };
}
