/* RepApex v2 – párování cviků z importovaných plánů (PDF / JSON) na katalog aplikace.
 *
 * Plány píšou cviky „posilovnovými“ názvy (Smith machine shoulder press, Hammer Strength chest press,
 * Leg extension…), katalog používá názvy ExerciseDB (smith seated shoulder press, lever chest press,
 * lever leg extension…). Původní přísné párování skoro nic nenašlo, takže import zakládal vlastní
 * cviky bez obrázků, svalů a bez propojení s historií.
 *
 * Postup: 1) ruční slovník běžných názvů → přesný katalogový název,
 *         2) přepis synonym (machine → lever, smith machine → smith, one-arm → one arm …)
 *            a hledání katalogového cviku, který obsahuje všechna podstatná slova,
 *         3) jinak původní párování aplikace (beze změny).
 * Nikdy nepřebíjí shodu na stejné katalogové ID ani ruční volbu uživatele (ta jde mimo resolve).
 */
(function () {
  'use strict';
  var api = globalThis.OpenGymAlternativesCore;
  if (!api || typeof api.resolve !== 'function' || api.__repapexMatch) return;

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/[-–/,.+&]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Normalizovaný posilovnový název → přesný název v katalogu.
  var DICT = {
    'back extension': 'hyperextension',
    'hyperextension': 'hyperextension',
    '45 degree back extension': '45 degrees back extension',
    'cable cross over': 'cable standing crossover',
    'cable crossover': 'cable standing crossover',
    'cable cross over pec deck fly': 'cable standing crossover',
    'cable fly': 'cable standing fly',
    'pec deck': 'lever seated fly',
    'pec deck fly': 'lever seated fly',
    'machine fly': 'lever seated fly',
    'cable crunch': 'cable kneeling crunch',
    'cable triceps pushdown': 'cable pushdown',
    'triceps pushdown': 'cable pushdown',
    'rope pushdown': 'cable pushdown',
    'chest supported machine row': 'lever seated row',
    'chest supported row': 'lever seated row',
    'machine row': 'lever seated row',
    'seated cable row': 'cable seated row',
    'close grip neutral pulldown': 'cable close grip front lat pulldown',
    'close grip pulldown': 'cable close grip front lat pulldown',
    'neutral grip pulldown': 'cable neutral grip lat pulldown',
    'lat pulldown': 'cable wide grip lat pulldown',
    'wide grip lat pulldown': 'cable wide grip lat pulldown',
    'iso lateral wide pulldown': 'lever front pulldown',
    'machine pulldown': 'lever front pulldown',
    'dumbbell shrug': 'dumbbell shrug',
    'hack squat': 'sled hack squat',
    'hammer strength chest press': 'lever chest press',
    'machine chest press': 'lever chest press',
    'chest press': 'lever chest press',
    'incline machine chest press': 'lever incline chest press',
    'machine incline chest press': 'lever incline chest press',
    'hanging leg raise': 'hanging leg raise',
    'incline dumbbell curl': 'dumbbell incline curl',
    'incline dumbbell press': 'dumbbell incline bench press',
    'dumbbell incline press': 'dumbbell incline bench press',
    'leg extension': 'lever leg extension',
    'leg press': 'sled 45° leg press',
    'linear back row': 'lever row',
    'lying leg curl': 'lever lying leg curl',
    'seated leg curl': 'lever seated leg curl',
    'machine cable lateral raise': 'lever lateral raise',
    'machine lateral raise': 'lever lateral raise',
    'cable lateral raise': 'cable lateral raise',
    'one arm cable lateral raise': 'cable one arm lateral raise',
    'seated dumbbell lateral raise': 'dumbbell seated lateral raise',
    'dumbbell lateral raise': 'dumbbell lateral raise',
    'machine preacher curl': 'lever preacher curl',
    'machine triceps extension': 'lever triceps extension',
    'precor machine triceps extension': 'lever triceps extension',
    'one arm dumbbell row': 'dumbbell one arm bent over row',
    'overhead cable rope extension': 'cable overhead triceps extension',
    'overhead cable triceps extension': 'cable overhead triceps extension',
    'pendulum squat': 'lever pendulum squat',
    'rear delt machine fly': 'lever seated reverse fly',
    'reverse pec deck': 'lever seated reverse fly',
    'seated calf raise': 'lever seated calf raise',
    'standing calf raise': 'lever standing calf raise',
    'smith machine shoulder press': 'smith seated shoulder press',
    'smith shoulder press': 'smith seated shoulder press',
    'standing cable pullover': 'cable straight arm pulldown',
    'cable pullover': 'cable straight arm pulldown',
    'straight arm pulldown': 'cable straight arm pulldown',
    'bench press': 'barbell bench press',
    'incline bench press': 'barbell incline bench press',
    'romanian deadlift': 'barbell romanian deadlift',
    'hip thrust': 'barbell hip thrust',
    'bulgarian split squat': 'dumbbell bulgarian split squat'
  };

  // Přepis synonym pro automatické hledání.
  var REWRITE = [
    [/\bsmith machine\b/g, 'smith'],
    [/\b(hammer strength|iso lateral|precor|prime|matrix|plate loaded)\b/g, 'lever'],
    [/\bmachine\b/g, 'lever'],
    [/\bone arm\b/g, 'one arm'],
    [/\brear delt\b/g, 'rear delt'],
    [/\bpec deck\b/g, 'lever seated fly'],
    [/\b(db)\b/g, 'dumbbell'],
    [/\b(bb)\b/g, 'barbell']
  ];
  var FILLER = { with: 1, the: 1, a: 1, on: 1, and: 1, or: 1, grip: 0 };
  var ODD_EQUIPMENT = /\b(band|resistance band|suspender|kettlebell|ring|bodyweight|stability ball|exercise ball|bosu|trx|weighted|assisted)\b/;
  var NOISE = /\b(v \d|variation|stretch|hold|isometric|on floor)\b/;

  var byName = new WeakMap();
  function index(catalog) {
    var m = byName.get(catalog);
    if (m) return m;
    m = new Map();
    for (var i = 0; i < catalog.length; i++) {
      var x = catalog[i];
      if (!x || x.custom) continue;
      var k = norm(x.n);
      if (!m.has(k)) m.set(k, x);
    }
    byName.set(catalog, m);
    return m;
  }

  function fuzzy(name, catalog) {
    var q = norm(name);
    REWRITE.forEach(function (r) { q = q.replace(r[0], r[1]); });
    var words = q.split(' ').filter(function (w) { return w && !FILLER[w]; });
    if (words.length < 2) return null;
    var best = null;
    var bestScore = Infinity;
    for (var i = 0; i < catalog.length; i++) {
      var x = catalog[i];
      if (!x || x.custom) continue;
      var n = norm(x.n);
      var tokens = ' ' + n + ' ';
      var ok = true;
      for (var j = 0; j < words.length; j++) if (tokens.indexOf(' ' + words[j] + ' ') < 0) { ok = false; break; }
      if (!ok) continue;
      var extra = n.split(' ').length - words.length;
      var score = extra * 10 + n.length;
      if (ODD_EQUIPMENT.test(n) && !ODD_EQUIPMENT.test(q)) score += 200;
      if (NOISE.test(n)) score += 100;
      if (extra > 3) continue;
      if (score < bestScore) { bestScore = score; best = x; }
    }
    return best;
  }

  function lookup(source, catalog) {
    var idx = index(catalog);
    var names = [source.originalName, source.name, source.n].filter(Boolean);
    for (var i = 0; i < names.length; i++) {
      var target = DICT[norm(names[i])];
      if (target) {
        var hit = idx.get(norm(target));
        if (hit) return { match: hit, how: 'slovník' };
      }
    }
    for (var k = 0; k < names.length; k++) {
      var direct = idx.get(norm(names[k]));
      if (direct) return { match: direct, how: 'název' };
    }
    for (var f = 0; f < names.length; f++) {
      var fz = fuzzy(names[f], catalog);
      if (fz) return { match: fz, how: 'podobnost' };
    }
    return null;
  }

  var original = api.resolve;
  api.resolve = function (source, catalog, options) {
    var res = original.apply(this, arguments);
    try {
      var src = typeof source === 'string' ? { n: source, originalName: source } : source || {};
      var cat = Array.isArray(catalog) ? catalog : [];
      // Stejné katalogové ID nebo už katalogová shoda → nic neměníme.
      if (res && res.match && !res.match.custom) return res;
      if (!cat.length || (src.id && !src.custom && cat.some(function (x) { return String(x.id) === String(src.id); }))) return res;
      var found = lookup(src, cat);
      if (!found) return res;
      return {
        status: 'matched',
        match: found.match,
        confidence: found.how === 'podobnost' ? 'medium' : 'high',
        reason: 'RepApex: cvik spárován s katalogem (' + found.how + ').',
        candidates: [found.match]
      };
    } catch (err) {
      return res;
    }
  };
  api.__repapexMatch = { lookup: lookup, norm: norm, DICT: DICT };
})();
