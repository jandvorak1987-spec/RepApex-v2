/* RepApex v2 – oprava uložených dat ještě PŘED startem aplikace.
 *
 * Verze 1.4.38–1.4.43 („Najdi split“ a spouštění PDF tréninků) ukládaly sestavy a rozpracovaný
 * trénink ve formátu, který RepAPEX neumí vykreslit ({ entries: [{ name, sets: [...] }] } místo
 * { ex: [{ id, sets, reps, weight }] }). Aplikace pak padala na „Něco se nepovedlo“ dřív, než by se
 * stihl spustit jakýkoli doplněk. Tento skript běží synchronně v <head>, před hlavním balíkem, a
 * převede takové záznamy v localStorage na platný formát. Cviky bez známého id uloží jako vlastní
 * cviky se stejným názvem; po startu je modul src/repapex-hud.js případně spáruje s katalogem.
 * Je psaný ve starém JS bez modulů, aby běžel i na starších WebView.
 */
(function () {
  try { if (localStorage.getItem('repapex_gym_mode') === '1') document.documentElement.classList.add('rx-gym-mode'); } catch (e) {}
  var KEY = 'gym_state_v1';
  var LEGACY_ID = /^(pdf|smart)-ex-/;
  try {
    var raw = localStorage.getItem(KEY);
    if (!raw || raw.indexOf('entries') < 0) return;
    var st = JSON.parse(raw);
    if (!st || typeof st !== 'object') return;
    var now = Date.now();
    var fixed = 0;
    var custom = Array.isArray(st.customEx) ? st.customEx : (st.customEx = []);

    function uid() {
      return 'rx-' + now.toString(36) + Math.random().toString(36).slice(2, 8);
    }
    function exerciseIdFor(name) {
      var n = String(name || 'Cvik').trim();
      var low = n.toLowerCase();
      for (var i = 0; i < custom.length; i++) if (custom[i] && String(custom[i].n || '').toLowerCase() === low) return custom[i].id;
      var id = uid();
      custom.push({ id: id, n: n, bp: '', eq: '', tg: '', custom: true, _ts: now });
      return id;
    }
    function toEx(entry) {
      var sets = entry && Array.isArray(entry.sets) ? entry.sets : [];
      var reps = 8;
      for (var i = 0; i < sets.length; i++) if (Number(sets[i] && sets[i].r) > 0) { reps = Number(sets[i].r); break; }
      return { id: exerciseIdFor(entry && entry.name), sets: Math.max(1, sets.length || 2), reps: reps, weight: 0 };
    }
    function isLegacy(e) {
      // Staré záznamy (1.4.38–1.4.43) mají vždy textový název a žádný nativní cíl. Samotné id
      // „pdf-ex-…“ nestačí: takové id legitimně vytváří i nativní import PDF/JSON plánů.
      return !!e && typeof e === 'object' && typeof e.name === 'string' && !e.target;
    }

    if (Array.isArray(st.routines)) {
      st.routines = st.routines.filter(Boolean).map(function (r) {
        if (Array.isArray(r.ex)) return r;
        fixed++;
        var out = {};
        for (var k in r) if (k !== 'entries') out[k] = r[k];
        out.emoji = out.emoji || 'barbell';
        out.ex = (Array.isArray(r.entries) ? r.entries : []).map(toEx);
        out._ts = now;
        return out;
      });
    }

    var a = st.active;
    if (a && Array.isArray(a.entries) && a.entries.some(isLegacy)) {
      a.entries = a.entries.filter(Boolean).map(function (e) {
        if (!isLegacy(e)) return e;
        fixed++;
        var ex = toEx(e);
        var sets = (Array.isArray(e.sets) && e.sets.length ? e.sets : [{ r: ex.reps }]).map(function (s) {
          return { w: Number(s && s.w) || 0, r: Number(s && s.r) || ex.reps, done: !!(s && s.done) };
        });
        return { id: ex.id, target: ex, sets: sets, planned: { sets: ex.sets, reps: ex.reps, weight: 0 }, rid: e.rid || (a.routineIds && a.routineIds[0]) || null };
      });
      var d = new Date();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(a.d || ''))) a.d = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      a.cur = Math.min(Number(a.cur) || 0, Math.max(0, a.entries.length - 1));
    }

    if (Array.isArray(st.workouts)) {
      st.workouts.forEach(function (w) {
        (w && Array.isArray(w.entries) ? w.entries : []).forEach(function (e) {
          if (e && e.name && LEGACY_ID.test(String(e.id || ''))) {
            e.id = exerciseIdFor(e.name);
            fixed++;
          }
        });
      });
    }

    if (fixed) {
      st._ts = now;
      try {
        localStorage.setItem('repapex_preboot_backup_v1', raw); // záloha původních dat, pokud se vejde
      } catch (e) {}
      localStorage.setItem(KEY, JSON.stringify(st));
      localStorage.setItem('repapex_preboot_fixed', String(fixed));
      if (window.console) console.info('RepApex preboot: opraveno ' + fixed + ' poškozených záznamů');
    }
  } catch (err) {
    if (window.console) console.error('RepApex preboot repair failed', err);
  }
})();
