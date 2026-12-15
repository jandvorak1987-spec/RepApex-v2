// Výběr dnešního tréninku podle aktuálního plánu (v1.4.76, ruční
// připnutí v1.4.77): čistá logika bez DOM. Určí aktuální plán z dat
// (ručně připnutý plán, poslední trénink, aktivní/vybraný plán,
// připravené sestavy), týden a další den z historie a sestaví model
// obrazovky výběru (primární sekce aktuálního plánu + ostatní plány).
// UI žije v opengym-addons.js; start tréninku jde stávající cestou
// (připravená sestava / OpenGymPrograms.prepareSession + startRoutine).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RepApexPlanPickerCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const clean = (x) => (typeof x === 'string' ? x.trim() : '');
  const arr = (x) => (Array.isArray(x) ? x : []);

  // Krátké názvy týdnů Blood and Guts podle zadání; plné popisky v datech
  // jsou delší („Týden 1 · Kalibrace vah“ apod.).
  const BLOOD_AND_GUTS_WEEKS = { 1: 'Kalibrace', 2: 'Progrese', 3: 'Vrchol', 4: 'Deload' };

  function weekName(planId, week) {
    const n = Number(week && week.number);
    if (planId === 'blood-and-guts-4w' && BLOOD_AND_GUTS_WEEKS[n]) return BLOOD_AND_GUTS_WEEKS[n];
    const label = clean(week && week.label);
    const m = label.match(/^Týden\s+\d+\s*[·\-–]\s*(.+)$/i);
    return m ? m[1].trim() : '';
  }
  function weekDisplay(planId, week) {
    const n = Number(week && week.number) || 1;
    if (planId === 'blood-and-guts-4w' && BLOOD_AND_GUTS_WEEKS[n]) {
      return 'Týden ' + n + ' · ' + BLOOD_AND_GUTS_WEEKS[n];
    }
    return clean(week && week.label) || ('Týden ' + n);
  }

  // Plochý seznam tréninků plánu v pořadí týdnů a dní. Týdny bez vlastních
  // tréninků se doplní ze šablon (sessionTemplateIds) stejně jako
  // core.weekSessions v opengym-programs-core.js; u rotačních plánů má
  // trénink id šablony s příponou @w<týden>.
  function planSessions(plan) {
    if (!plan || !Array.isArray(plan.weeks)) return [];
    const weeks = plan.weeks.slice().sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
    const byId = new Map();
    for (const w of weeks) for (const s of arr(w.sessions)) if (s && s.id && !byId.has(s.id)) byId.set(s.id, s);
    const rotation = plan.kind === 'rotation-with-week-rules';
    const out = [];
    for (const w of weeks) {
      const own = arr(w.sessions).filter((s) => s && s.id);
      const list = own.length
        ? own.map((s) => ({ session: s, sessionId: s.id, templateId: s.id }))
        : arr(w.sessionTemplateIds)
            .map((id) => byId.get(id))
            .filter(Boolean)
            .map((s) => ({ session: s, sessionId: rotation ? s.id + '@w' + w.number : s.id, templateId: s.id }));
      list.forEach(({ session, sessionId, templateId }, i) => {
        out.push({
          index: out.length,
          sessionId,
          templateId,
          week: Number(w.number) || 1,
          weekLabel: clean(w.label) || ('Týden ' + (Number(w.number) || 1)),
          weekName: weekName(plan.id, w),
          weekDisplay: weekDisplay(plan.id, w),
          dayIndex: i + 1,
          title: clean(session.title) || ('Den ' + (i + 1)),
          exerciseCount: arr(session.exercises).length,
        });
      });
    }
    return out;
  }

  function routineRef(routine) {
    const pdf = routine && routine.pdf;
    if (!pdf || !clean(pdf.planId)) return null;
    return {
      planId: pdf.planId,
      sessionId: clean(pdf.sessionId) || null,
      week: Number(pdf.week) || null,
      runId: clean(pdf.runId) || null,
      routineId: routine.id || null,
    };
  }

  // Časové razítko tréninku pro řazení historie (end > start > datum dne).
  function workoutStamp(w) {
    if (!w) return 0;
    if (Number.isFinite(w.end)) return w.end;
    if (Number.isFinite(w.start)) return w.start;
    const d = Date.parse(String(w.d || '') + 'T12:00:00');
    return Number.isFinite(d) ? d : 0;
  }

  // Dokončený = uložený trénink aspoň s jednou hotovou pracovní sérií
  // (stejný princip jako core.progress). Starší záznamy bez entries se
  // počítají podle přiřazené sestavy.
  function isCompletedWorkout(w) {
    if (!w || typeof w !== 'object') return false;
    const entries = arr(w.entries);
    if (!entries.length) return !!(arr(w.routineIds).length || w.routineId);
    const valid = (s) => !!s && s.done === true && Number.isFinite(Number(s.r)) && Number(s.r) > 0
      && s.w !== '' && s.w != null && Number.isFinite(Number(s.w)) && Number(s.w) >= 0;
    return entries.some((e) => arr(e && e.sets).some((s) => {
      if (!s || s.warmup === true || s.phase === 'warmup') return false;
      return s.sides ? valid(s.sides.L) || valid(s.sides.R) : valid(s);
    }));
  }

  // Kterým plánům/tréninkům uložený (nebo rozdělaný) trénink patří.
  // Přes sestavy (routineIds / routineId / entries[].rid -> routine.pdf),
  // záložně přes mapování běhů nainstalovaných plánů (sestava už nemusí
  // existovat, mapování sessionRoutineIds v pdfPrograms zůstává).
  // Reverzní index mapování běhů: routineId -> [{planId, sessionId, runId}].
  function installedIndex(S) {
    const index = new Map();
    const installed = (S && S.pdfPrograms && S.pdfPrograms.installed) || {};
    const add = (rid, ref) => {
      if (!rid) return;
      if (!index.has(rid)) index.set(rid, []);
      index.get(rid).push(ref);
    };
    for (const [planId, entry] of Object.entries(installed)) {
      for (const run of arr(entry && entry.runs)) {
        for (const [sid, rid] of Object.entries((run && run.sessionRoutineIds) || {})) {
          add(rid, { planId, sessionId: sid, week: null, runId: run.id || null, routineId: rid });
        }
      }
      for (const [sid, rid] of Object.entries((entry && entry.sessionRoutineIds) || {})) {
        add(rid, { planId, sessionId: sid, week: null, runId: null, routineId: rid });
      }
    }
    return index;
  }
  function refsWith(w, routinesById, index) {
    const rids = [...new Set([
      ...arr(w && w.routineIds),
      w && w.routineId,
      ...arr(w && w.entries).map((e) => e && e.rid),
    ].filter(Boolean))];
    const refs = [];
    const seen = new Set();
    const push = (ref) => {
      if (!ref || !ref.planId) return;
      const k = ref.planId + '|' + (ref.sessionId || '');
      if (seen.has(k)) return;
      seen.add(k);
      refs.push(ref);
    };
    for (const rid of rids) push(routineRef(routinesById.get(rid)));
    for (const rid of rids) for (const ref of index.get(rid) || []) push(ref);
    return refs;
  }
  function lookupContext(S) {
    return {
      routinesById: new Map(arr(S && S.routines).filter((r) => r && r.id).map((r) => [r.id, r])),
      index: installedIndex(S),
    };
  }
  function workoutRefs(w, S) {
    const ctx = lookupContext(S);
    return refsWith(w, ctx.routinesById, ctx.index);
  }

  // Dokončené tréninky daného plánu, nejnovější první.
  function completedForPlan(S, planId) {
    const ctx = lookupContext(S);
    return arr(S && S.workouts)
      .filter((w) => w && w.id !== (S && S.active && S.active.id) && isCompletedWorkout(w))
      .map((w) => ({ workout: w, ref: refsWith(w, ctx.routinesById, ctx.index).find((r) => r.planId === planId) || null, stamp: workoutStamp(w) }))
      .filter((x) => x.ref)
      .sort((a, b) => b.stamp - a.stamp || String(b.workout.id || '').localeCompare(String(a.workout.id || '')));
  }

  // Dokončené tréninky z plánů, nejnovější první (sdílené určením
  // aktuálního plánu i kontrolou, zda připnutí nepřevážila historie).
  function completedHistory(S, ctx, ok) {
    return arr(S && S.workouts)
      .filter((w) => w && w.id !== (S && S.active && S.active.id) && isCompletedWorkout(w))
      .map((w) => ({ workout: w, refs: refsWith(w, ctx.routinesById, ctx.index).filter((r) => ok(r.planId)), stamp: workoutStamp(w) }))
      .filter((x) => x.refs.length)
      .sort((a, b) => b.stamp - a.stamp || String(b.workout.id || '').localeCompare(String(a.workout.id || '')));
  }

  // Ruční připnutí aktuálního plánu (v1.4.77), uložené aditivně v
  // S.repapexCoach.pinnedPlanId (+ pinnedAt a id posledního dokončeného
  // tréninku v době připnutí). Připnutý plán má přednost před automatikou
  // z historie, dokud uživatel nedokončí trénink z jiného plánu — pak
  // připnutí přestane platit a aktuální plán určí historie (tedy ten
  // jiný plán). Jednorázový trénink z jiného plánu tak připnutí přepne;
  // text u tlačítka v detailu plánu to říká předem, takže to nepřekvapí.
  function pinnedPlan(S) {
    const coach = (S && S.repapexCoach) || {};
    const planId = clean(coach.pinnedPlanId);
    if (!planId) return null;
    return {
      planId,
      pinnedAt: Number.isFinite(Number(coach.pinnedAt)) ? Number(coach.pinnedAt) : null,
      lastWorkoutId: clean(coach.pinnedLastWorkoutId) || null,
    };
  }
  function pinStatus(S, knownPlanIds) {
    const pin = pinnedPlan(S);
    if (!pin) return null;
    const known = knownPlanIds ? new Set(knownPlanIds) : null;
    if (known && !known.has(pin.planId)) return { ...pin, active: false, unknown: true, supersededByPlanId: null };
    const ctx = lookupContext(S);
    const ok = (id) => !!id && (!known || known.has(id));
    const latest = completedHistory(S, ctx, ok)[0] || null;
    let supersededByPlanId = null;
    if (latest && latest.refs[0].planId !== pin.planId) {
      const isNewer = pin.lastWorkoutId
        ? String(latest.workout.id || '') !== pin.lastWorkoutId
          && (pin.pinnedAt == null || latest.stamp >= pin.pinnedAt - 86400000)
        : pin.pinnedAt != null && latest.stamp > pin.pinnedAt;
      if (isNewer) supersededByPlanId = latest.refs[0].planId;
    }
    return { ...pin, active: !supersededByPlanId, unknown: false, supersededByPlanId };
  }
  // Zápis/odepnutí připnutí do stavu (volá UI přes store.update).
  // now je injektovatelné kvůli testům.
  function setPinnedPlan(S, planId, now) {
    if (!S || typeof S !== 'object') return null;
    S.repapexCoach = S.repapexCoach || {};
    const id = clean(planId);
    if (!id) { clearPinnedPlan(S); return null; }
    const ctx = lookupContext(S);
    const latest = completedHistory(S, ctx, () => true)[0] || null;
    S.repapexCoach.pinnedPlanId = id;
    S.repapexCoach.pinnedAt = Number.isFinite(Number(now)) ? Number(now) : Date.now();
    S.repapexCoach.pinnedLastWorkoutId = latest ? (latest.workout.id || null) : null;
    return pinnedPlan(S);
  }
  function clearPinnedPlan(S) {
    if (!S || !S.repapexCoach) return;
    delete S.repapexCoach.pinnedPlanId;
    delete S.repapexCoach.pinnedAt;
    delete S.repapexCoach.pinnedLastWorkoutId;
  }

  // Aktuální plán z dat. Pořadí zdrojů:
  // 1) ručně připnutý plán (pokud ho nepřevážil novější dokončený
  //    trénink z jiného plánu), 2) rozdělaný trénink, 3) poslední
  //    dokončený trénink z plánu, 4) aktivní/vybraný plán
  //    (pdfPrograms.selectedId; prepare i „Přidat do mých plánů“ ho
  //    nastavují, takže je novější než pouhé sestavy), 5) připravené
  //    sestavy s pdf.planId (nejnovější podle hybrid.importedAt, při
  //    shodě podle počtu sestav), 6) nainstalované plány (addedAt).
  // knownPlanIds (volitelné): kandidát mimo známé plány (smazaný vlastní
  // plán) se přeskočí a pokračuje se dalším zdrojem.
  function currentPlan(S, knownPlanIds) {
    const known = knownPlanIds ? new Set(knownPlanIds) : null;
    const ok = (id) => !!id && (!known || known.has(id));
    const pdf = (S && S.pdfPrograms) || {};

    const pin = pinStatus(S, knownPlanIds);
    if (pin && pin.active) return { planId: pin.planId, source: 'pinned', pinnedAt: pin.pinnedAt };

    const ctx = lookupContext(S);
    if (S && S.active) {
      const ref = refsWith(S.active, ctx.routinesById, ctx.index).find((r) => ok(r.planId));
      if (ref) return { planId: ref.planId, source: 'active', sessionId: ref.sessionId, routineId: ref.routineId };
    }
    const history = completedHistory(S, ctx, ok);
    if (history.length) {
      const ref = history[0].refs[0];
      return {
        planId: ref.planId, source: 'history', sessionId: ref.sessionId,
        routineId: ref.routineId, workoutId: history[0].workout.id || null,
        date: history[0].workout.d || null,
      };
    }
    const selected = pdf.selectedId === 'acclimation-guide' ? 'fe-upper-lower' : pdf.selectedId;
    if (ok(selected)) return { planId: selected, source: 'selected' };
    const byPlan = new Map();
    for (const r of arr(S && S.routines)) {
      const ref = routineRef(r);
      if (!ref || !ok(ref.planId)) continue;
      const at = Number(r.hybrid && r.hybrid.importedAt) || 0;
      const cur = byPlan.get(ref.planId) || { planId: ref.planId, count: 0, latestAt: 0, routineId: null };
      cur.count += 1;
      if (at >= cur.latestAt) { cur.latestAt = at; cur.routineId = r.id; }
      byPlan.set(ref.planId, cur);
    }
    if (byPlan.size) {
      const best = [...byPlan.values()].sort((a, b) =>
        b.latestAt - a.latestAt || b.count - a.count || String(a.planId).localeCompare(String(b.planId)))[0];
      return { planId: best.planId, source: 'routines', routineId: best.routineId, routineCount: best.count };
    }
    const installed = Object.entries(pdf.installed || {})
      .filter(([id]) => ok(id))
      .map(([id, entry]) => ({ planId: id, addedAt: Number(entry && entry.addedAt) || 0 }))
      .sort((a, b) => b.addedAt - a.addedAt || String(a.planId).localeCompare(String(b.planId)));
    if (installed.length) return { planId: installed[0].planId, source: 'installed' };
    return null;
  }

  // Doporučený další den plánu podle historie: další trénink v pořadí po
  // posledním dokončeném; po posledním dni týdne další týden; po posledním
  // týdnu nový cyklus od týdne 1. Bez historie týden 1, den 1.
  function recommendation(S, plan) {
    const sessions = planSessions(plan);
    if (!plan || !sessions.length) return null;
    let done = completedForPlan(S, plan.id);
    // Nový běh plánu začíná od týdne 1: dokončené tréninky předchozího
    // běhu nesmí posunout doporučení doprostřed plánu. Trénink aktivního
    // běhu se pozná podle runId, záložně podle času založení běhu.
    const entry = S && S.pdfPrograms && S.pdfPrograms.installed
      && S.pdfPrograms.installed[plan.id];
    const run = entry && arr(entry.runs).find((r) => r && r.id === entry.activeRunId);
    if (run && !run.legacy) {
      const startedAt = Number(run.startedAt) || 0;
      done = done.filter((x) => x.ref.runId === run.id
        || (startedAt > 0 && x.stamp >= startedAt));
    }
    const last = done[0] || null;
    let next = sessions[0];
    let newCycle = false;
    let basedOn = null;
    if (last) {
      const idx = sessions.findIndex((s) => s.sessionId === last.ref.sessionId);
      if (idx >= 0) {
        basedOn = {
          sessionId: sessions[idx].sessionId, week: sessions[idx].week,
          dayIndex: sessions[idx].dayIndex, title: sessions[idx].title,
          date: last.workout.d || null, workoutId: last.workout.id || null,
        };
        if (idx + 1 < sessions.length) next = sessions[idx + 1];
        else { next = sessions[0]; newCycle = true; }
      } else if (last.ref.week) {
        // Trénink plánu existuje, ale jeho sessionId už v datech plánu není
        // (plán se změnil): pokračovat prvním dnem téhož týdne, je-li znám.
        const inWeek = sessions.find((s) => s.week === last.ref.week);
        if (inWeek) next = inWeek;
        basedOn = { sessionId: last.ref.sessionId, week: last.ref.week, dayIndex: null, title: null, date: last.workout.d || null, workoutId: last.workout.id || null };
      }
    }
    // Hotové dny zobrazovaného týdne: jen když doporučení pokračuje v témže
    // týdnu jako poslední dokončený trénink (jinak jde o čerstvý týden /
    // nový cyklus a dny z minulého cyklu se jako hotové neoznačují).
    const doneIds = new Set(done.map((x) => x.ref.sessionId));
    const sameWeekAsLast = !!(basedOn && basedOn.week === next.week && !newCycle);
    const days = sessions.filter((s) => s.week === next.week).map((s) => ({
      ...s,
      status: s.sessionId === next.sessionId ? 'recommended'
        : sameWeekAsLast && doneIds.has(s.sessionId) ? 'done' : 'upcoming',
    }));
    return {
      planId: plan.id,
      planTitle: clean(plan.title) || plan.id,
      week: next.week,
      weekLabel: next.weekLabel,
      weekName: next.weekName,
      weekDisplay: next.weekDisplay,
      sessionId: next.sessionId,
      dayIndex: next.dayIndex,
      title: next.title,
      exerciseCount: next.exerciseCount,
      newCycle,
      basedOn,
      days,
      doneSessionIds: days.filter((d) => d.status === 'done').map((d) => d.sessionId),
      totalWeeks: Math.max(...sessions.map((s) => s.week)),
      totalSessions: sessions.length,
    };
  }

  // Štítek zdroje vlastního (importovaného) plánu, zrcadlí sourceMeta
  // v opengym-programs.js.
  function sourceLabel(plan) {
    const p = plan || {};
    const badges = { pdf: 'PDF', url: 'Odkaz', text: 'Text', json: 'JSON', copy: 'Kopie', custom: 'Vlastní plán', builtin: 'V aplikaci' };
    let type = ['pdf', 'url', 'text', 'json', 'copy', 'builtin'].includes(p.sourceType) ? p.sourceType : null;
    const file = clean(p.sourceFile);
    if (!type) {
      if (file === 'vložený text') type = 'text';
      else if (p.sourceUrl) type = 'url';
      else if (/\.json$/i.test(file)) type = 'json';
      else if (/\.pdf$/i.test(file) || p.source === 'pdf_import_local' || p.source === 'pdf_import_gemini' || file) type = 'pdf';
      else type = 'custom';
    }
    return badges[type] || 'Vlastní plán';
  }

  function planMeta(plan) {
    const sessions = planSessions(plan);
    if (!sessions.length) return '';
    const weeks = new Set(sessions.map((s) => s.week)).size;
    const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
    return weeks + ' ' + plural(weeks, 'týden', 'týdny', 'týdnů')
      + ' · ' + sessions.length + ' ' + plural(sessions.length, 'trénink', 'tréninky', 'tréninků');
  }

  // Model obrazovky výběru. plans = deskriptory všech plánů
  // ({id,title,source:'builtin'|'custom',sourceType?,weeks?}); deskriptor
  // aktuálního plánu má nést weeks (vlastní plán je má v datech, vestavěný
  // se dotáhne z program-data), jinak current.needsData === true a UI data
  // načte a model přepočítá. Bez aktuálního plánu je current null a všechny
  // plány jsou v others (žádná primární sekce).
  function pickerModel(S, plans) {
    const list = arr(plans).filter((p) => p && p.id);
    const cur = currentPlan(S, list.map((p) => p.id));
    const descriptor = (p) => ({
      id: p.id,
      title: clean(p.title) || p.id,
      source: p.source === 'builtin' ? 'builtin' : 'custom',
      sourceLabel: p.source === 'builtin' ? 'V aplikaci' : sourceLabel(p),
      meta: planMeta(p),
    });
    const others = list.filter((p) => !cur || p.id !== cur.planId).map(descriptor);
    // Vlastní (importované) plány první, pak vestavěné; uvnitř pořadí vstupu.
    others.sort((a, b) => (a.source === b.source ? 0 : a.source === 'custom' ? -1 : 1));
    // Stav připnutí pro UI: aktivní připnutí i připnutí převážené
    // historií (UI ho pak ze stavu uklidí, ať detail plánu nelže).
    const pin = pinStatus(S, list.map((p) => p.id));
    if (!cur) return { current: null, others, pinned: pin };
    const plan = list.find((p) => p.id === cur.planId);
    const rec = planSessions(plan).length ? recommendation(S, plan) : null;
    return {
      current: {
        ...descriptor(plan),
        determinedBy: cur.source,
        pinned: cur.source === 'pinned',
        needsData: !rec,
        recommendation: rec,
      },
      others,
      pinned: pin,
    };
  }

  // Připravená sestava pro konkrétní den plánu: přednost má sestava
  // aktivního běhu plánu, jinak libovolná sestava téhož dne.
  function preparedRoutine(S, planId, sessionId) {
    const candidates = arr(S && S.routines).filter((r) => {
      const ref = routineRef(r);
      return ref && ref.planId === planId && ref.sessionId === sessionId;
    });
    if (!candidates.length) return null;
    const entry = S && S.pdfPrograms && S.pdfPrograms.installed && S.pdfPrograms.installed[planId];
    const activeRunId = entry && entry.activeRunId;
    const mappedId = entry && entry.sessionRoutineIds && entry.sessionRoutineIds[sessionId];
    return candidates.find((r) => r.id === mappedId)
      || candidates.find((r) => activeRunId && r.pdf && r.pdf.runId === activeRunId)
      || candidates[0];
  }

  return {
    BLOOD_AND_GUTS_WEEKS,
    weekName, weekDisplay, planSessions,
    routineRef, workoutStamp, isCompletedWorkout, workoutRefs, completedForPlan,
    currentPlan, recommendation, sourceLabel, planMeta, pickerModel, preparedRoutine,
    pinnedPlan, pinStatus, setPinnedPlan, clearPinnedPlan,
  };
});
