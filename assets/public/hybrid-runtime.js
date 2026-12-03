import {r as useStore} from './assets/useStore-DndfNqgN.js';
const clone = value => JSON.parse(JSON.stringify(value));
const kgFactor = unit => unit === 'lb' ? 1 / 0.45359237 : 1;
const rounded = n => Math.round(n * 1000) / 1000;
function metadata(S, entry) {
  const routine=(S.routines||[]).find(r => r.id === entry.rid && r.hybrid?.version === 1);
  const meta=routine?.hybridExercise?.[entry.id];
  return meta ? {routine, meta, config:routine.ex.find(e=>e.id===entry.id)} : null;
}
export function prepareActive(S) {
  const active=S.active;
  if(!active || active.editingWorkoutId || active.backfill) return;
  for(const entry of active.entries||[]) {
    const found=metadata(S,entry);
    if(!found || entry.hybridPrepared === 1 || (entry.sets||[]).some(s=>s.done)) continue;
    const {meta}=found, lvhi=String(meta.mode).toUpperCase()==='LVHI';
    if(meta.mode==='DOUBLE') {prepareDouble(S,entry,meta);continue;}
    if(!['LVHI','NUBRET'].includes(String(meta.mode).toUpperCase())) continue;
    const factor=kgFactor(S.unit), top=window.OpenGymProgression.numeric(meta.topWeight), back=window.OpenGymProgression.numeric(meta.backoffWeight);
    // The importer requires resolving invalid weights before creating a routine.
    if(top===null || (lvhi && back===null)) continue;
    const fixedTarget=Number(String(meta.scheme||'').match(/4\s*[x×]\s*(\d+)/i)?.[1])||15;
    const ranges=String(meta.scheme||'').match(/\d+\s*[-–]\s*\d+/g)||[];
    const upper=i=>ranges[i] ? Number(ranges[i].split(/[-–]/)[1]) : i===0?8:12;
    const warmups=(entry.sets||[]).filter(s=>s.warmup||s.phase==='warmup');
    entry.sets=[...warmups,...Array.from({length:lvhi?2:4},(_,i)=>({w:rounded((lvhi&&i===1?back:top)*factor),r:lvhi?upper(i):fixedTarget,done:false}))];
    entry.target={...entry.target,weight:rounded(top*factor),sets:lvhi?2:4,reps:lvhi?upper(0):fixedTarget,restSec:meta.restSeconds,prog:'off',inc:0};
    entry.plan={policy:'off',kind:'off',why:[lvhi?'LVHI: top 8 / back-off 12':'Nubret: 4 série / 60 opakování']};
    delete entry.noProg;
    entry.hybridPrepared=1;
    entry.note=[meta.note,lvhi?'LVHI: top ≥8, back-off ≥12. Váhy se zvyšují samostatně.':'Nubret: celkem 60 opakování ve 4 sériích → přidat; jinak poslední série <10 → ubrat.'].filter(Boolean).join('\n');
  }
}
function prepareDouble(S,entry,meta) {
  const check=window.OpenGymDoubleProgression.validate({sets:meta.sets,mode:meta.doubleMode||'perSet'});
  if(!check.valid)return;
  const factor=kgFactor(S.unit),warmups=(entry.sets||[]).filter(s=>s.warmup||s.phase==='warmup'),sets=check.config.sets;
  entry.sets=[...warmups,...sets.map(s=>({w:rounded(s.weightKg*factor),r:s.max,done:false}))];
  entry.target={...entry.target,sets:sets.length,reps:sets[0].max,repsMin:sets[0].min,weight:rounded(sets[0].weightKg*factor),restSec:meta.restSeconds??90,prog:'off',inc:0};
  const ranges=sets.map((s,i)=>`S${i+1}: ${s.min}–${s.max} reps / ${s.weightKg} kg`).join(' · ');
  entry.plan={policy:'off',kind:'off',why:['Double progrese: '+ranges]};
  entry.note=[meta.note,ranges,meta.doubleMode==='allSets'?'Váha se zvýší po splnění horní hranice všech sérií.':'Každá série zvyšuje váhu samostatně po splnění horní hranice.'].filter(Boolean).join('\n');
  delete entry.noProg;entry.hybridPrepared=1;
}
function completeDouble(S,workout,entry,{routine,meta,config},sets) {
  const factor=kgFactor(S.unit),performed=(meta.sets||[]).map((plan,i)=>({reps:sets[i]?.done?Number(sets[i].r):null,completed:sets[i]?.done===true,weightKg:sets[i]?Number(sets[i].w)/factor:plan.weightKg}));
  const result=window.OpenGymDoubleProgression.evaluate({sets:meta.sets,mode:meta.doubleMode||'perSet'},performed);
  const totalReps=performed.filter(p=>p.completed).reduce((n,p)=>n+(p.reps||0),0),volume=performed.filter(p=>p.completed).reduce((n,p)=>n+(p.reps||0)*p.weightKg,0);
  const first=performed[0]?.completed?performed[0].reps:null,last=performed.at(-1)?.completed?performed.at(-1).reps:null;
  const record={workoutId:workout.id,date:workout.d,mode:'DOUBLE',reps:performed.map(p=>p.completed?p.reps:null),setWeights:performed.map(p=>p.weightKg),metrics:{totalReps,volumeKgReps:rounded(volume),dropoffPercent:first>0&&last!==null?rounded(100*(1-last/first)):null}};
  const label=result.valid?result.sets.map((s,i)=>`S${i+1}: ${s.label}${s.status==='increase'?` → ${s.nextWeightKg} kg`:''}`).join(' · '):result.errors.join(' ');
  meta.recommendation={...result,label,workoutId:workout.id,date:workout.d};meta.lastPerformance=record;
  meta.performanceHistory=[...(meta.performanceHistory||[]).filter(p=>p.workoutId!==workout.id),record];
  if(result.valid){result.sets.forEach((r,i)=>{if(r.completed)meta.sets[i].weightKg=r.nextWeightKg;});meta.topWeight=meta.sets[0].weightKg;if(config){config.weight=rounded(meta.topWeight*factor);config.prog='off';config.inc=0;}}
  entry.hybrid={mode:'DOUBLE',recommendation:clone(meta.recommendation),metrics:clone(record.metrics)};routine.hybrid.updatedAt=Date.now();
}
export function syncEditedWeights(S,before) {
  const factor=kgFactor(S.unit);
  for(const routine of S.routines||[]) {
    if(routine.hybrid?.version!==1)continue;
    const old=(before.routines||[]).find(r=>r.id===routine.id);
    if(!old)continue;
    for(const config of routine.ex||[]) {
      const previous=(old.ex||[]).find(e=>e.id===config.id), meta=routine.hybridExercise?.[config.id];
      if(meta&&previous&&config.weight!==previous.weight&&Number.isFinite(config.weight)&&config.weight>=0) {meta.topWeight=rounded(config.weight/factor);if(meta.mode==='DOUBLE'&&meta.sets?.[0])meta.sets[0].weightKg=meta.topWeight;}
    }
  }
}
export function completeHybrid(S, before) {
  const active=before?.active;
  if(!active || S.active || active.editingWorkoutId || active.backfill) return;
  const workout=(S.workouts||[]).find(w=>w.id===active.id && !(before.workouts||[]).some(old=>old.id===w.id));
  if(!workout) return;
  const factor=kgFactor(S.unit);
  for(const entry of workout.entries||[]) {
    const found=metadata(S,entry);
    if(!found) continue;
    const {routine,meta,config}=found, sets=(entry.sets||[]).filter(s=>!s.warmup&&s.phase!=='warmup');
    if(meta.mode==='DOUBLE') {completeDouble(S,workout,entry,found,sets);continue;}
    const count=String(meta.mode).toUpperCase()==='LVHI'?2:4;
    // Never treat a skipped or unfinished set as a failed set.
    const reps=sets.slice(0,count).map(s=>s.done?Number(s.r):null);
    const top=sets[0]?.done?Number(sets[0].w)/factor:meta.topWeight;
    const back=sets[1]?.done?Number(sets[1].w)/factor:meta.backoffWeight;
    const input={mode:meta.mode,reps,topWeight:top,backoffWeight:back,incrementKg:meta.incrementKg,nubretCriterion:meta.nubretCriterion||routine.hybrid.rules?.nubretCriterion||'total'};
    // A fixed-weight Nubret block needs one load for all four work sets.
    const mixed=String(meta.mode).toUpperCase()==='NUBRET'&&sets.slice(0,count).some(s=>s.done&&Math.abs(Number(s.w)/factor-top)>0.001);
    const result=window.OpenGymProgression.evaluate(input);
    if(mixed) Object.assign(result,{canApply:false,action:'mixed_weights',label:'Různé váhy v sériích: nastavte příští váhu ručně'});
    const record={workoutId:workout.id,date:workout.d,...input,metrics:window.OpenGymProgression.metrics({...input,setWeights:sets.map(s=>Number(s.w)/factor)})};
    meta.lastPerformance=record;
    meta.recommendation={...result,workoutId:workout.id,date:workout.d};
    meta.performanceHistory=[...(meta.performanceHistory||[]).filter(p=>p.workoutId!==workout.id),record];
    entry.hybrid={mode:meta.mode,recommendation:clone(meta.recommendation),metrics:clone(record.metrics)};
    if(result.canApply) {
      meta.topWeight=result.topWeight;
      if(String(meta.mode).toUpperCase()==='LVHI') meta.backoffWeight=result.backoffWeight;
      if(config) {config.weight=rounded(result.topWeight*factor);config.prog='off';config.inc=0;}
    }
    routine.hybrid.updatedAt=Date.now();
  }
}
export function syncHistoricalCorrections(S,before) {
  const id=before?.active?.editingWorkoutId;
  if(!id||S.active)return;
  const find=(arr)=>(arr||[]).find(w=>w.id===id||(!w.id&&`${w.d}|${w.start}`===id));
  const old=find(before.workouts),workout=find(S.workouts);
  if(!old||!workout)return;
  const meaningful=w=>JSON.stringify((w.entries||[]).map(e=>({id:e.id,rid:e.rid,note:e.note,sets:e.sets})));
  if(meaningful(old)===meaningful(workout))return;
  const factor=kgFactor(S.unit);
  for(const entry of workout.entries||[]) {
    const found=metadata(S,entry);if(!found)continue;
    const previousEntry=(old.entries||[]).find(e=>e.id===entry.id&&e.rid===entry.rid);
    if(previousEntry&&JSON.stringify({sets:previousEntry.sets,note:previousEntry.note})===JSON.stringify({sets:entry.sets,note:entry.note}))continue;
    const meta=found.meta,sets=(entry.sets||[]).filter(s=>!s.warmup&&s.phase!=='warmup');
    const reps=sets.map(s=>s.done?Number(s.r):null),weights=sets.map(s=>rounded(Number(s.w||0)/factor));
    const completed=sets.filter(s=>s.done),totalReps=completed.reduce((n,s)=>n+Number(s.r||0),0),volume=completed.reduce((n,s)=>n+Number(s.r||0)*Number(s.w||0)/factor,0);
    const first=reps[0],last=reps.at(-1),metrics={totalReps,volumeKgReps:rounded(volume),dropoffPercent:first>0&&last!==null?rounded(100*(1-last/first)):null};
    const record={workoutId:workout.id,date:workout.d,mode:meta.mode,reps,setWeights:weights,topWeight:weights[0]??null,backoffWeight:meta.mode==='LVHI'?weights[1]??null:null,metrics,correctedAt:Date.now()};
    const notice={action:'history_corrected',label:'Historický výkon opraven. Váhy pro příští trénink zůstaly zachované.',canApply:false,workoutId:workout.id,date:workout.d,historyCorrected:true};
    entry.hybrid={...(entry.hybrid||{}),mode:meta.mode,metrics:clone(metrics),recommendation:clone(notice)};
    const previousHistory=meta.performanceHistory||[];
    meta.performanceHistory=[...previousHistory.filter(p=>p.workoutId!==workout.id),record];
    let latest=meta.lastPerformance?.workoutId===workout.id;
    if(!meta.lastPerformance){const recent=(S.workouts||[]).filter(w=>(w.entries||[]).some(e=>e.id===entry.id&&e.rid===entry.rid)).sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||(b.start||0)-(a.start||0))[0];latest=recent?.id===workout.id;}
    if(latest){meta.lastPerformance=record;meta.recommendation=notice;}
    if(entry.hybridSourceId&&Array.isArray(meta.history)){
      const row=meta.history.find(h=>h.id===entry.hybridSourceId);
      if(row)Object.assign(row,{reps:reps.slice(),topWeight:weights[0]??null,backoffWeight:meta.mode==='LVHI'?weights[1]??null:row.backoffWeight,status:reps.every(r=>r!==null)?'completed':'in_progress',correctedAt:Date.now()});
    }
  }
}

export function installHybridRuntime(store=useStore) {
  if(store.getState().hybridRuntimeInstalled) return;
  const originalUpdate=store.getState().update;
  store.setState({hybridRuntimeInstalled:true,update(mutator,...rest) {
    const before=store.getState().S;
    return originalUpdate(draft=>{mutator(draft);syncEditedWeights(draft,before);completeHybrid(draft,before);syncHistoricalCorrections(draft,before);prepareActive(draft);},...rest);
  }});
}
installHybridRuntime();
window.OpenGymHybridRuntime={prepareActive,completeHybrid,syncHistoricalCorrections,store:useStore};
