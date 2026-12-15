/* OpenGym personalized progression: pure functions, no network or storage. */
(function(root) {
  'use strict';
  function numeric(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null;
    if (typeof value !== 'number' && typeof value !== 'string') return null;
    if (typeof value === 'string' && !value.trim()) return null;
    var n = Number(typeof value === 'string' ? value.trim().replace(',', '.') : value);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  function repsOf(row) {
    return (Array.isArray(row.reps) ? row.reps : []).map(function(value) {
      var n = numeric(value); return Number.isInteger(n) ? n : null;
    });
  }
  // Balíček styly: počet sérií podle režimu / předpisu (meta.setCount),
  // nikdy pevné 4 pro nové režimy. Starý NUBRET bez setCount = 4 série.
  function count(row) {
    var mode = String(row.mode).toUpperCase();
    if (mode === 'LVHI') return 2;
    // Uložená meta nese skutečný počet sérií předpisu (FST-7 plán má
    // hlavní cviky 3×8–12, Starting Strength 3×5): pevných 7/10/5 by
    // takové cviky nechalo navždy ve stavu „dokončete série“.
    var declared = numeric(row.setCount);
    if (declared && declared >= 1) return Math.round(declared);
    if (mode === 'FST7') return 7;
    if (mode === 'GVT') return 10;
    if (mode === 'FIVEBYFIVE') return 5;
    if (mode !== 'NUBRET' && Array.isArray(row.reps) && row.reps.length) return row.reps.length;
    return 4;
  }
  function classify(row) {
    var reps = repsOf(row), required = count(row);
    if (!reps.some(function(v) { return v !== null; })) return 'planned';
    for (var i=0;i<required;i++) if (reps[i] === undefined || reps[i] === null) return 'in_progress';
    return 'completed';
  }
  function round(n) { return Math.round((n + Number.EPSILON) * 1000) / 1000; }
  function evaluate(row, options) {
    options=options || {};
    var mode=String(row.mode || '').toUpperCase(), reps=repsOf(row), status=classify(row);
    var top=numeric(row.topWeight), back=numeric(row.backoffWeight);
    var step=numeric(row.incrementKg === undefined ? options.incrementKg : row.incrementKg);
    if (step === null || step === 0) step=2.5;
    var result={status:status,action:'pending',label:'Nejprve dokončete série',topWeight:top,backoffWeight:back,incrementKg:step,canApply:false};
    var MODES=['LVHI','NUBRET','FST7','GVT','FIVEBYFIVE','PYRAMID','CIRCUIT','KORTE','DOGGCRAPP','AMRAP'];
    if (MODES.indexOf(mode) < 0) {result.action='unsupported';result.label='Neznámý režim';return result;}
    if (status !== 'completed' || row.status === 'planned' || row.status === 'in_progress') return result;
    if (top === null || (mode === 'LVHI' && back === null)) {result.action='fix_weight';result.label='Doplňte platnou váhu';return result;}
    result.canApply=true;
    if (mode === 'LVHI') {
      // Cíl = horní hranice předepsaného rozsahu série (meta topTarget/
      // backoffTarget, back-off včetně rest-pause minisérií); pevných 8/12
      // zůstává jen jako fallback pro staré mety bez cílů.
      var topTarget=numeric(row.topTarget)||8, backTarget=numeric(row.backoffTarget)||12;
      if (reps[0]>=topTarget && reps[1]>=backTarget) {
        // Back-off nikdy nad (novou) top váhu, ani když byl předpis
        // uložený s back-offem na úrovni / nad top setem.
        result.action='increase_both';result.label='Zvýšit obě váhy';result.topWeight=round(top+step);
        result.backoffWeight=round(Math.min(back+step, result.topWeight-step));
        if (result.backoffWeight<=back) result.backoffWeight=round(Math.min(back, result.topWeight-step));
      } else if (reps[0]>=topTarget) {
        result.action='increase_top';result.label='Zvýšit Top set';result.topWeight=round(top+step);
      } else if (reps[1]>=backTarget) {
        // F7: the back-off progresses on its own when it hits its target,
        // but it must stay below the top weight.
        var nextBack=round(back+step);
        if (nextBack>=top) nextBack=round(top-step);
        if (nextBack>back) {result.action='increase_backoff';result.label='Zvýšit Back-off';result.backoffWeight=nextBack;}
        else {result.action='hold';result.label='Přidat opakování';}
      } else {result.action='hold';result.label='Přidat opakování';}
    } else if (mode === 'NUBRET') {
      var required = count(row), slice = reps.slice(0, required), lastRep = slice[slice.length-1];
      var total = slice.reduce(function(sum,r) {return sum+r;},0);
      // Pravidlo „celkem 60“ platí pro Nubret schéma 4×15 / 6×12. Jiný
      // počet sérií (doplňkový cvik v Nubret plánu) se řídí horní
      // hranicí předpisu, jinak by 3 série nikdy nedosáhly 60 a
      // poslední <10 by váhu neoprávněně snižovala.
      var standard = required===4 || required===6;
      var repMax = numeric(row.repMax);
      var eachTarget = repMax || 15;
      if (!standard && repMax) {
        if (slice.every(function(r) {return r>=repMax;})) {result.action='increase';result.label='Zvýšit váhu';result.topWeight=round(top+step);}
        else {result.action='hold';result.label='Přidat opakování';}
      } else if ((row.nubretCriterion || options.nubretCriterion || 'total') === 'each' ? slice.every(function(r) {return r>=eachTarget;}) : total>=60 && lastRep>=10) {
        // F7: under the `total` criterion a collapsed last set (e.g. 20+20+15+5)
        // must not earn an increase; last<10 falls through to decrease.
        // Styly: stejné pravidlo platí i pro 6×12 (celkem ≥60, poslední ≥10).
        result.action='increase';result.label='Zvýšit váhu';result.topWeight=round(top+step);
      } else if (lastRep<10) {
        result.action='decrease';result.label='Snížit váhu';result.topWeight=round(Math.max(0,top-step));
      } else {result.action='hold';result.label='Přidat opakování';}
    } else {
      // Nové režimy delegují na čisté funkce repapex-styles.js, když je
      // modul načtený; jinak stejná pravidla níže (Node testy bez globálu).
      var styleId = {FST7:'fst7',GVT:'gvt',FIVEBYFIVE:'five-by-five',PYRAMID:'pyramid',CIRCUIT:'circuit',KORTE:'korte',DOGGCRAPP:'doggcrapp',AMRAP:'generic'}[mode];
      var styles = (typeof root !== 'undefined' && root.RepApexStyles) || (typeof globalThis !== 'undefined' && globalThis.RepApexStyles);
      var r = styles && styles.evaluateStyleProgression
        ? styles.evaluateStyleProgression(styleId, {reps: reps.slice(0, count(row)), weightKg: top, incrementKg: step,
            targetReps: row.targetReps, repMax: row.repMax, setCount: count(row), amrap: mode==='AMRAP',
            phase: row.phase, percent1RM: row.percent1RM, oneRMKg: row.oneRMKg, restSec: row.restSeconds})
        : null;
      if (!r) {
        var rr = reps.slice(0, count(row)), tot = rr.reduce(function(a,b){return a+b;},0);
        var tgt = numeric(row.repMax);
        if (mode==='FST7') {var t7=tgt||12; r = rr.every(function(x){return x>=t7;}) ? {action:'increase',label:'Všech '+rr.length+' sérií ≥'+t7+' → zvýšit váhu',nextWeightKg:top+step} : {action:'hold',label:'Držet váhu do '+rr.length+'×'+t7,nextWeightKg:top};}
        else if (mode==='GVT') {var tg=tgt||10; r = rr.every(function(x){return x>=tg;}) ? {action:'increase',label:'Všech '+rr.length+' sérií ≥'+tg+' → zvýšit váhu',nextWeightKg:top+step} : {action:'hold',label:'Držet váhu ('+tot+'/'+(rr.length*tg)+')',nextWeightKg:top};}
        else if (mode==='FIVEBYFIVE') {var t5=tgt||5; r = rr.every(function(x){return x>=t5;}) ? {action:'increase',label:rr.length+'×'+t5+' splněno → zvýšit váhu',nextWeightKg:top+step} : {action:'hold',label:'Váhu opakovat',nextWeightKg:top};}
        else if (mode==='KORTE') r = rr.every(function(x){return x>=(row.targetReps||5);}) ? {action:'increase',label:'Korte: série splněny → 1RM +2,5 kg',nextWeightKg:top} : {action:'hold',label:'Korte: procenta držet',nextWeightKg:top};
        else if (mode==='AMRAP') r = {action:'increase_reps',label:'AMRAP: příště cíl +1 opakování',nextWeightKg:top,nextTargetReps:Math.max.apply(null,rr)+1};
        else if (mode==='PYRAMID') {var tp=numeric(row.targetReps)??tgt; r = tp!==null&&rr[rr.length-1]>=tp ? {action:'increase',label:'Pyramida: nejtěžší série ≥'+tp+' → zvýšit váhu',nextWeightKg:top+step} : {action:'hold',label:'Pyramida: držet váhy',nextWeightKg:top};}
        else if (mode==='CIRCUIT') {var tc=numeric(row.targetReps)??tgt; r = tc!==null&&rr.every(function(x){return x>=tc;}) ? {action:'increase_density',label:'Kruh dokončen v cíli → zkrať pauzu o 5 s',nextWeightKg:top,nextRestSec:Math.max(0,(numeric(row.restSeconds)??20)-5)} : {action:'hold',label:'Kruh: držet nastavení',nextWeightKg:top};}
        else if (mode==='DOGGCRAPP') {var hi=tgt||15; r = tot>=hi ? {action:'increase',label:'Doggcrapp: celkem '+tot+' ≥'+hi+' → zvýšit váhu',nextWeightKg:top+step} : {action:'hold',label:'Doggcrapp: držet váhu, celkem '+tot+'/'+hi,nextWeightKg:top};}
        else r = {action:'hold',label:'Přidat opakování',nextWeightKg:top};
      }
      result.action = r.action; result.label = r.label;
      if (r.nextWeightKg != null) result.topWeight = round(r.nextWeightKg);
      if (r.nextOneRMKg != null) result.nextOneRMKg = r.nextOneRMKg;
      if (r.nextTargetReps != null) result.nextTargetReps = r.nextTargetReps;
      if (r.nextRestSec != null) result.nextRestSec = r.nextRestSec;
    }
    return result;
  }
  function metrics(row) {
    var reps=repsOf(row), required=count(row), present=reps.filter(function(n) {return n!==null;}), first=reps[0], last=reps[required-1];
    var retention=first>0 && last!==undefined && last!==null ? last/first : null;
    var volume=0, unknown=false;
    reps.forEach(function(r,i) {
      if (r===null) return;
      var w=Array.isArray(row.setWeights) ? numeric(row.setWeights[i]) : numeric(String(row.mode).toUpperCase()==='LVHI' && i===1 ? row.backoffWeight : row.topWeight);
      if (w===null) unknown=true; else volume+=w*r;
    });
    return {totalReps:present.length ? present.reduce(function(a,b){return a+b;},0) : null,volumeKgReps:!present.length || unknown ? null : round(volume),retentionRatio:retention,dropoffPercent:retention===null ? null : round(100*(1-retention)),status:classify(row)};
  }
  var api={numeric:numeric,classify:classify,evaluate:evaluate,metrics:metrics};
  root.OpenGymProgression=api;
  if (typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window!=='undefined' ? window : globalThis);
