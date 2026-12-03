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
  function count(row) { return String(row.mode).toUpperCase() === 'LVHI' ? 2 : 4; }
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
    if (mode !== 'LVHI' && mode !== 'NUBRET') {result.action='unsupported';result.label='Neznámý režim';return result;}
    if (status !== 'completed' || row.status === 'planned' || row.status === 'in_progress') return result;
    if (top === null || (mode === 'LVHI' && back === null)) {result.action='fix_weight';result.label='Doplňte platnou váhu';return result;}
    result.canApply=true;
    if (mode === 'LVHI') {
      if (reps[0]>=8 && reps[1]>=12) {
        result.action='increase_both';result.label='Zvýšit obě váhy';result.topWeight=round(top+step);result.backoffWeight=round(back+step);
      } else if (reps[0]>=8) {
        result.action='increase_top';result.label='Zvýšit Top set';result.topWeight=round(top+step);
      } else {result.action='hold';result.label='Přidat opakování';}
    } else if ((row.nubretCriterion || options.nubretCriterion || 'total') === 'each' ? reps.slice(0,4).every(function(r) {return r>=15;}) : reps.slice(0,4).reduce(function(sum,r) {return sum+r;},0)>=60) {
      result.action='increase';result.label='Zvýšit váhu';result.topWeight=round(top+step);
    } else if (reps[3]<10) {
      result.action='decrease';result.label='Snížit váhu';result.topWeight=round(Math.max(0,top-step));
    } else {result.action='hold';result.label='Přidat opakování';}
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
