import {r as useStore} from './assets/useStore-DndfNqgN.js';
const clone = value => JSON.parse(JSON.stringify(value));
const kgFactor = unit => unit === 'lb' ? 1 / 0.45359237 : 1;
const rounded = n => Math.round(n * 1000) / 1000;
// F13: weights stored in meta are rounded to the 0.5 kg plate step so lb
// conversions never leave values like 87.125 kg in the UI. Meta always
// stores kg, so the step applies to the kg value regardless of display unit.
const roundKg = n => { const v=Number(n); return Number.isFinite(v) ? Math.round(v*2)/2 : n; };
// F3: an empty/invalid reps field is "not performed", never 0. Number('')===0
// used to turn a checked-but-blank set into a failed set and cut the weight.
const numericOrNull = v => (window.OpenGymProgression?.numeric ? window.OpenGymProgression.numeric(v) : (v===''||v===null||v===undefined?null:(Number.isFinite(Number(String(v).replace(',','.')))?Number(String(v).replace(',','.')):null)));
const performedReps = s => { if(!s) return null; if(s.sides){ if(s.sides.L?.done!==true||s.sides.R?.done!==true) return null; const l=numericOrNull(s.sides.L.r),r=numericOrNull(s.sides.R.r); return Number.isInteger(l)&&Number.isInteger(r)?Math.min(l,r):null; } if(s.done!==true) return null; const n=numericOrNull(s.r); return Number.isInteger(n) ? n : null; };
const performedWeightKg = (s, factor) => { if(s?.sides){ const l=numericOrNull(s.sides.L?.w),r=numericOrNull(s.sides.R?.w); const vals=[l,r].filter(v=>v!==null&&v>0); return vals.length?Math.min(...vals)/factor:null; } const n=numericOrNull(s?.w); return n===null ? null : n/factor; };
// Rest-pause mini-rows belong to their parent set: the performed reps of a
// set = main reps + mini reps. Minis never count as separate work sets and
// empty minis add 0 (never a regression).
function aggregateSets(sets) {
  const parents=[]; const byOrig=new Map();
  (sets||[]).forEach((s,i)=>{
    if(s?.rpMini){
      const parent=(Number.isInteger(s.rpOf)&&byOrig.get(s.rpOf))||parents[parents.length-1];
      if(parent)parent.minis.push(s);
      return;
    }
    const agg={set:s,origIndex:i,minis:[]};
    parents.push(agg); byOrig.set(i,agg);
  });
  for(const agg of parents){
    const mainReps=performedReps(agg.set);
    const miniSum=agg.minis.reduce((n,m)=>n+(performedReps(m)??0),0);
    agg.reps=mainReps===null?(miniSum>0?miniSum:null):mainReps+miniSum;
    agg.completed=mainReps!==null;
  }
  return parents;
}
const isWorkSet = s => s && !s.warmup && s.phase!=='warmup';
function carryMinis(oldSets,newWorkRows){
  // Re-attach visible RP mini-rows after their parent in a rebuilt set list.
  const minis=(oldSets||[]).filter(s=>s?.rpMini);
  if(!minis.length||!newWorkRows.length)return newWorkRows;
  const out=[];
  newWorkRows.forEach((row,i)=>{
    out.push(row);
    const mine=minis.filter(m=>Number.isInteger(m.rpOf)?m.rpOf===i:i===newWorkRows.length-1);
    for(const m of mine)out.push({...m,w:row.w>0?row.w:'',rpOf:out.length-1});
  });
  return out;
}
// F8: pair a performed (aggregated) set with its planned meta set. Stable
// pairing by the prescription row (pdfRow) wins; legacy meta without pdfRow
// falls back to position. An extra set added mid-workout has no matching
// pdfRow, so it can never shift the pairing of the planned sets.
function pairPlanSet(aggregated,plan,i,used){
  if(plan&&plan.pdfRow!=null){
    const agg=aggregated.find(a=>!used.has(a)&&a.set?.pdfRow===plan.pdfRow);
    if(agg){used.add(agg);return agg;}
    return null;
  }
  const agg=aggregated[i];
  if(agg&&!used.has(agg)){used.add(agg);return agg;}
  return null;
}
function applyMetaWeightsInPlace(entry,meta,factor){
  // PDF/program routines keep their prescription structure (warmups, roles,
  // RP mini-rows); only the weights follow the hybrid meta.
  const sets=entry.sets||[];
  const parents=aggregateSets(sets.filter(isWorkSet));
  const lvhi=String(meta.mode).toUpperCase()==='LVHI';
  const top=window.OpenGymProgression.numeric(meta.topWeight), back=window.OpenGymProgression.numeric(meta.backoffWeight);
  const usedPlan=new Set();
  parents.forEach((agg,i)=>{
    const s=agg.set;
    if(meta.mode==='DOUBLE'){
      let plan=null;
      if(s.pdfRow!=null)plan=(meta.sets||[]).find(p=>!usedPlan.has(p)&&p.pdfRow===s.pdfRow)||null;
      else if(meta.sets?.[i]&&!usedPlan.has(meta.sets[i]))plan=meta.sets[i];
      if(plan)usedPlan.add(plan);
      const mw=window.OpenGymProgression.numeric(plan?.weightKg);
      if(mw!==null&&mw>0)s.w=rounded(mw*factor);
    }else if(lvhi){
      const isBack=s.pdfRole==='backoff'||s.role==='backoff'||i>0;
      const w=isBack?back:top;
      if(w!==null&&w>0)s.w=rounded(w*factor);
    }else{
      // Ostatní režimy: per-set váha z mety jen když je skutečně známá
      // (pyramida s různými váhami), back-off řádek podle faktoru,
      // jinak top váha. Dřív se všechny série srovnaly na meta.sets
      // váhu odvozenou z historie první série.
      let plan=null;
      if(s.pdfRow!=null)plan=(meta.sets||[]).find(p=>!usedPlan.has(p)&&p.pdfRow===s.pdfRow)||null;
      else if(meta.sets?.[i]&&!usedPlan.has(meta.sets[i]))plan=meta.sets[i];
      if(plan)usedPlan.add(plan);
      const mw=window.OpenGymProgression.numeric(plan?.weightKg);
      const isBack=s.pdfRole==='backoff'||s.role==='backoff';
      if(isBack&&back!==null&&back>0)s.w=rounded(back*factor);
      else if(mw!==null&&mw>0)s.w=rounded(mw*factor);
      else if(isBack&&top!==null&&top>0&&s.pdfFactor>0&&s.pdfFactor<1)s.w=rounded(top*s.pdfFactor*factor);
      else if(top!==null&&top>0&&!(String(meta.mode).toUpperCase()==='PYRAMID'&&i>0&&s.w>0))s.w=rounded(top*factor);
    }
    for(const m of agg.minis)m.w=s.w>0?s.w:'';
  });
  return parents.length;
}
function metadata(S, entry) {
  const routine=(S.routines||[]).find(r => r.id === entry.rid && r.hybrid?.version === 1);
  const meta=routine?.hybridExercise?.[entry.id];
  if(meta) return {routine, meta, config:routine.ex.find(e=>e.id===entry.id)};
  // Swapped-in exercise: progression rules transfer from the origin exercise
  // via the entry-owned meta snapshot. config stays null so completion never
  // rewrites the origin exercise's routine config with substitute weights.
  if(routine&&entry.pdfOriginId&&entry.pdfSwapMeta) return {routine, meta:entry.pdfSwapMeta, config:null};
  return null;
}
export function prepareActive(S) {
  const active=S.active;
  if(!active || active.editingWorkoutId || active.backfill) return;
  for(const entry of active.entries||[]) {
    const found=metadata(S,entry);
    if(!found || entry.hybridPrepared === 1 || (entry.sets||[]).some(s=>s.done)) continue;
    const {meta,routine}=found, lvhi=String(meta.mode).toUpperCase()==='LVHI';
    if(routine.pdf?.prescriptions?.[entry.id]||entry.pdfOriginId){
      // Program/PDF routine: keep prescription rows (incl. RP mini-rows),
      // only sync weights from meta. applyRuntime/activeRows owns structure.
      applyMetaWeightsInPlace(entry,meta,kgFactor(S.unit));
      entry.plan={policy:'off',kind:'off',why:[meta.mode==='DOUBLE'?'Double progrese dle plánu':meta.mode==='LVHI'?'LVHI dle plánu: top/back-off':(meta.style||meta.mode)+' dle plánu: '+(meta.scheme||'')]};
      delete entry.noProg; entry.hybridPrepared=1;
      continue;
    }
    if(meta.mode==='DOUBLE') {prepareDouble(S,entry,meta);continue;}
    if(!['LVHI','NUBRET','FST7','GVT','FIVEBYFIVE','PYRAMID','CIRCUIT','KORTE','DOGGCRAPP','AMRAP'].includes(String(meta.mode).toUpperCase())) continue;
    const factor=kgFactor(S.unit), back=window.OpenGymProgression.numeric(meta.backoffWeight);
    let top=window.OpenGymProgression.numeric(meta.topWeight);
    // Korte / procentuální předpis: váha z % 1RM, když není zapsaná.
    if((top===null||top===0)&&meta.percent1RM&&meta.oneRMKg&&window.RepApexStyles?.korteWeight){
      top=window.RepApexStyles.korteWeight(meta.oneRMKg,meta.percent1RM);
      if(top)meta.topWeight=top;
    }
    // The importer requires resolving invalid weights before creating a routine.
    if(top===null || (lvhi && back===null)) continue;
    const fixedTarget=Number(String(meta.scheme||'').match(/\d+\s*[x×]\s*(\d+)/i)?.[1])||15;
    const ranges=String(meta.scheme||'').match(/\d+\s*[-–]\s*\d+/g)||[];
    const upper=i=>ranges[i] ? Number(ranges[i].split(/[-–]/)[1]) : i===0?8:12;
    // Styly: počet sérií a cíle přímo z předpisu/meta (FST-7 = 7, Nubret
    // 6, GVT 10, Korte podle fáze) — nikdy výchozí 3×10 ani pevné 4.
    const setCount=lvhi?2:Math.min(20,Math.max(1,Math.floor(Number(meta.setCount)||meta.sets?.length||4)));
    const targetFor=i=>meta.sets?.[i]?.max??(lvhi?upper(i):fixedTarget);
    const weightFor=i=>{const mw=window.OpenGymProgression.numeric(meta.sets?.[i]?.weightKg);return mw!==null&&mw>0?mw:(lvhi&&i===1?back:top);};
    const warmups=(entry.sets||[]).filter(s=>s.warmup||s.phase==='warmup');
    entry.sets=[...warmups,...carryMinis(entry.sets,Array.from({length:setCount},(_,i)=>({w:rounded(weightFor(i)*factor),r:'',targetReps:targetFor(i),targetRepsMin:meta.sets?.[i]?.min,done:false})))];
    entry.target={...entry.target,weight:rounded(top*factor),sets:setCount,reps:targetFor(0),restSec:meta.restSeconds,prog:'off',inc:0};
    const styleLabel=window.RepApexStyles?.profileOf?.(meta.style)?.name||meta.mode;
    entry.plan={policy:'off',kind:'off',why:[lvhi?'LVHI: top '+(meta.topTarget||8)+' / back-off '+(meta.backoffTarget||12):styleLabel+': '+(meta.scheme||setCount+' sérií')+' · pauza '+(meta.restSeconds??90)+' s']};
    delete entry.noProg;
    entry.hybridPrepared=1;
    const ruleText=window.RepApexStyles?.profileOf?.(meta.style)?.progression?.rule;
    entry.note=[meta.note,lvhi?'LVHI: top ≥'+(meta.topTarget||8)+', back-off ≥'+(meta.backoffTarget||12)+' (horní hranice rozsahu, u rest-pause včetně minisérií). Váhy se zvyšují samostatně.':(ruleText||'Nubret: celkem 60 opakování → přidat; jinak poslední série <10 → ubrat.')].filter(Boolean).join('\n');
  }
}
function prepareDouble(S,entry,meta) {
  const check=window.OpenGymDoubleProgression.validate({sets:meta.sets,mode:meta.doubleMode||'perSet'});
  if(!check.valid)return;
  const factor=kgFactor(S.unit),warmups=(entry.sets||[]).filter(s=>s.warmup||s.phase==='warmup'),sets=check.config.sets;
  const routine=(S.routines||[]).find(r=>r.id===entry.rid);
  if(routine?.pdf?.prescriptions?.[entry.id]||entry.pdfOriginId){
    applyMetaWeightsInPlace(entry,meta,factor);
    const ranges=sets.map((s,i)=>`S${i+1}: ${s.min}–${s.max} opak. / ${s.weightKg} kg`).join(' · ');
    entry.plan={policy:'off',kind:'off',why:['Double progrese: '+ranges]};
    entry.note=[meta.note,ranges].filter(Boolean).join('\n');
    delete entry.noProg;entry.hybridPrepared=1;
    return;
  }
  entry.sets=[...warmups,...carryMinis(entry.sets,sets.map(s=>({w:rounded(s.weightKg*factor),r:'',targetReps:s.max,targetRepsMin:s.min,done:false})))];
  entry.target={...entry.target,sets:sets.length,reps:sets[0].max,repsMin:sets[0].min,weight:rounded(sets[0].weightKg*factor),restSec:meta.restSeconds??90,prog:'off',inc:0};
  const ranges=sets.map((s,i)=>`S${i+1}: ${s.min}–${s.max} opak. / ${s.weightKg} kg`).join(' · ');
  entry.plan={policy:'off',kind:'off',why:['Double progrese: '+ranges]};
  entry.note=[meta.note,ranges,meta.doubleMode==='allSets'?'Váha se zvýší po splnění horní hranice všech sérií.':'Každá série zvyšuje váhu samostatně po splnění horní hranice.'].filter(Boolean).join('\n');
  delete entry.noProg;entry.hybridPrepared=1;
}
// Uložená meta z dřívější verze může nést restPauseTotalReps i pro
// předpis, kde rozsah už je součet včetně minisérií (Doggcrapp
// „11–15 celkem“): cíl by byl 20 místo 15. Text předpisu rozhodne.
function rpRangeIsTotal(routine,entry,meta){
  if(meta?.rpRangeTotal===true)return true;
  const pres=routine?.pdf?.prescriptions?.[entry?.pdfOriginId||entry?.id];
  const cfg=(routine?.ex||[]).find(e=>e.id===(entry?.pdfOriginId||entry?.id));
  const text=[pres?.notes,pres?.shortNote,cfg?.note,...(pres?.rows||[]).map(r=>[r.notes,r.repsText].filter(Boolean).join(' '))].filter(Boolean).join(' ')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  return /\bcelkem\b|\btotal\b/.test(text);
}
function completeDouble(S,workout,entry,{routine,meta,config},sets) {
  const factor=kgFactor(S.unit),aggregated=aggregateSets(sets),usedAgg=new Set(),performed=(meta.sets||[]).map((plan,i)=>{const agg=pairPlanSet(aggregated,plan,i,usedAgg);const reps=agg?agg.reps:null;return{reps,completed:!!agg?.completed,weightKg:(agg?performedWeightKg(agg.set,factor):null)??plan.weightKg};});
  // Balíček A: an empty planned weight (substitute without history) bases
  // progression on the weight actually performed, never on 0 + increment.
  const rpTotal=rpRangeIsTotal(routine,entry,meta)?0:(Number(meta.restPauseTotalReps)||0);
  const planSets=(meta.sets||[]).map((plan,i,arr)=>({...plan,...(rpTotal&&i===arr.length-1?{max:(plan.max||0)+rpTotal}:{}),weightKg:plan.weightKg>0?plan.weightKg:(performed[i]?.completed&&performed[i].weightKg>0?performed[i].weightKg:plan.weightKg)}));
  const result=window.OpenGymDoubleProgression.evaluate({sets:planSets,mode:meta.doubleMode||'perSet'},performed);
  const totalReps=performed.filter(p=>p.completed).reduce((n,p)=>n+(p.reps||0),0),volume=performed.filter(p=>p.completed).reduce((n,p)=>n+(p.reps||0)*p.weightKg,0);
  const first=performed[0]?.completed?performed[0].reps:null,last=performed.at(-1)?.completed?performed.at(-1).reps:null;
  const record={workoutId:workout.id,date:workout.d,mode:'DOUBLE',reps:performed.map(p=>p.completed?p.reps:null),setWeights:performed.map(p=>p.weightKg),metrics:{totalReps,volumeKgReps:rounded(volume),dropoffPercent:first>0&&last!==null?rounded(100*(1-last/first)):null}};
  const label=result.valid?result.sets.map((s,i)=>`S${i+1}: ${s.label}${s.status==='increase'?` → ${s.nextWeightKg} kg`:''}`).join(' · '):result.errors.join(' ');
  meta.recommendation={...result,label,workoutId:workout.id,date:workout.d};meta.lastPerformance=record;
  meta.performanceHistory=[...(meta.performanceHistory||[]).filter(p=>p.workoutId!==workout.id),record];
  // F8: only an increase/decrease moves the planned base weight. A hold keeps
  // the planned weight (the performed one stays in lastPerformance.setWeights),
  // so a one-off manual change mid-workout cannot silently rewrite the plan.
  if(result.valid){result.sets.forEach((r,i)=>{if(r.completed&&(r.status==='increase'||r.status==='decrease'))meta.sets[i].weightKg=roundKg(r.nextWeightKg);else if(r.completed&&!(meta.sets[i].weightKg>0)&&performed[i]?.weightKg>0)meta.sets[i].weightKg=roundKg(performed[i].weightKg);});meta.topWeight=roundKg(meta.sets[0].weightKg);if(config){config.weight=rounded(meta.topWeight*factor);config.prog='off';config.inc=0;}}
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
      if(meta&&previous&&config.weight!==previous.weight&&Number.isFinite(config.weight)&&config.weight>=0) {
        // F8: editing the routine weight shifts every DOUBLE set by the same
        // delta (per-set differences survive); LVHI edits only the top weight
        // and leaves the back-off to its own progression (F7).
        const editedKg=roundKg(config.weight/factor);
        if(meta.sets?.length&&String(meta.mode).toUpperCase()!=='LVHI'){
          const delta=editedKg-(window.OpenGymProgression.numeric(meta.sets[0].weightKg)??editedKg);
          meta.sets.forEach(s=>{s.weightKg=Math.max(0,roundKg((window.OpenGymProgression.numeric(s.weightKg)??0)+delta));});
          meta.topWeight=meta.sets[0].weightKg;
        }else meta.topWeight=editedKg;
      }
    }
  }
}
// Swap progression persistence: a swapped entry's meta lives on the entry,
// not in the routine, so the progressed base weights are also stored on
// routine.pdf.swapProgress (keyed origin->substitute). swapMetaFor reads
// them back on the next swap; without this the earned increase is lost
// and the substitute restarts from its last performed weight.
function persistSwapProgress(routine, entry, meta, workout) {
  if(!entry.pdfOriginId || !routine?.pdf || !meta) return;
  routine.pdf.swapProgress = routine.pdf.swapProgress || {};
  routine.pdf.swapProgress[entry.pdfOriginId+'->'+entry.id] = {
    mode: meta.mode,
    topWeight: meta.topWeight ?? null,
    backoffWeight: meta.backoffWeight ?? null,
    sets: Array.isArray(meta.sets) ? meta.sets.map(s=>({id:s.id??null, pdfRow:s.pdfRow??null, weightKg:s.weightKg})) : null,
    workoutId: workout.id,
    updatedAt: Date.now(),
  };
}
// Balíček B: HUD helper fields (rxAutoreg / rxRestBase / rxRestNote /
// rxRestReps) live only in the active workout. When it is saved into
// history they are stripped and the prescribed rest is restored, so
// saved workouts never carry coach scratch state.
export function stripCoachHelperFields(workout) {
  let removed = 0;
  for (const entry of workout?.entries || []) {
    if (!entry) continue;
    if ('rxAutoreg' in entry) { delete entry.rxAutoreg; removed++; }
    for (const set of entry.sets || []) {
      if (!set) continue;
      const base = numericOrNull(set.rxRestBase);
      if (base !== null) set.restSec = base;
      for (const f of ['rxRestBase', 'rxRestNote', 'rxRestReps']) {
        if (f in set) { delete set[f]; removed++; }
      }
    }
  }
  return removed;
}
export function completeHybrid(S, before) {
  const active=before?.active;
  if(!active || S.active || active.editingWorkoutId || active.backfill) return;
  const workout=(S.workouts||[]).find(w=>w.id===active.id && !(before.workouts||[]).some(old=>old.id===w.id));
  if(!workout) return;
  stripCoachHelperFields(workout);
  const factor=kgFactor(S.unit);
  for(const entry of workout.entries||[]) {
    let found=metadata(S,entry);
    // The bundle may not carry pdfOriginId/pdfSwapMeta into the saved
    // workout; recover them from the pre-finish active entry so the swap
    // is still evaluated (and stamp them back onto the saved entry).
    if(!entry.pdfSwapMeta) {
      const activeEntry=(active.entries||[]).find(e=>e.id===entry.id && e.rid===entry.rid && e.pdfOriginId && e.pdfSwapMeta);
      if(activeEntry) {
        entry.pdfOriginId=activeEntry.pdfOriginId;
        entry.pdfSwapMeta=clone(activeEntry.pdfSwapMeta);
        const routine=(S.routines||[]).find(r=>r.id===entry.rid && r.hybrid?.version===1);
        if(routine) found={routine, meta:entry.pdfSwapMeta, config:null};
      }
    }
    if(!found) continue;
    const {routine,meta,config}=found, sets=(entry.sets||[]).filter(s=>!s.warmup&&s.phase!=='warmup');
    if(meta.mode==='DOUBLE') {completeDouble(S,workout,entry,found,sets);persistSwapProgress(routine,entry,meta,workout);continue;}
    const count=String(meta.mode).toUpperCase()==='LVHI'?2:Math.min(20,Math.max(1,Math.floor(Number(meta.setCount)||meta.sets?.length||4)));
    // RP mini-rows fold into their parent set; never count as work sets.
    const aggregated=aggregateSets(sets);
    // Never treat a skipped or unfinished set as a failed set.
    const reps=aggregated.slice(0,count).map(a=>a.reps);
    const top=aggregated[0]?.completed?(performedWeightKg(aggregated[0].set,factor)??meta.topWeight):meta.topWeight;
    const back=aggregated[1]?.completed?(performedWeightKg(aggregated[1].set,factor)??meta.backoffWeight):meta.backoffWeight;
    const input={mode:meta.mode,reps,topWeight:top,backoffWeight:back,incrementKg:meta.incrementKg,setCount:count,targetReps:meta.targetReps,repMax:meta.repMax,topTarget:meta.topTarget,backoffTarget:(rpRangeIsTotal(routine,entry,meta)&&Number(meta.restPauseTotalReps)>0&&Number(meta.backoffTarget)>Number(meta.restPauseTotalReps)?Number(meta.backoffTarget)-Number(meta.restPauseTotalReps):meta.backoffTarget),percent1RM:meta.percent1RM,oneRMKg:meta.oneRMKg,phase:meta.phase,restSeconds:meta.restSeconds,nubretCriterion:meta.nubretCriterion||routine.hybrid.rules?.nubretCriterion||'total'};
    // A fixed-weight Nubret block needs one load for all four work sets.
    const mixed=['NUBRET','FST7','GVT'].includes(String(meta.mode).toUpperCase())&&aggregated.slice(0,count).some(a=>a.completed&&performedWeightKg(a.set,factor)!==null&&Math.abs(performedWeightKg(a.set,factor)-top)>0.001);
    const result=window.OpenGymProgression.evaluate(input);
    if(mixed) Object.assign(result,{canApply:false,action:'mixed_weights',label:'Různé váhy v sériích: nastavte příští váhu ručně'});
    const record={workoutId:workout.id,date:workout.d,...input,metrics:window.OpenGymProgression.metrics({...input,setWeights:aggregated.map(a=>performedWeightKg(a.set,factor))})};
    meta.lastPerformance=record;
    meta.recommendation={...result,workoutId:workout.id,date:workout.d};
    meta.performanceHistory=[...(meta.performanceHistory||[]).filter(p=>p.workoutId!==workout.id),record];
    entry.hybrid={mode:meta.mode,recommendation:clone(meta.recommendation),metrics:clone(record.metrics)};
    if(result.canApply) {
      // result.topWeight/backoffWeight are authoritative for every action
      // (increase_both, increase_top, increase_backoff, hold, decrease).
      meta.topWeight=roundKg(result.topWeight);
      if(String(meta.mode).toUpperCase()==='LVHI') meta.backoffWeight=roundKg(result.backoffWeight);
      // Styly: váha se propíše i do per-set předpisu, Korte 1RM a pauza
      // kruhového tréninku se posunou podle výsledku progrese.
      if(Array.isArray(meta.sets)&&['increase','decrease'].includes(result.action)){
        // Posun o stejné delta zachová rozdíly mezi sériemi (pyramida,
        // back-off v DOUBLE-like metě); srovnání na top váhu by je smazalo.
        const delta=roundKg(result.topWeight)-roundKg(top);
        meta.sets.forEach(st=>{const w=window.OpenGymProgression.numeric(st.weightKg);if(w!==null&&w>0)st.weightKg=Math.max(0,roundKg(w+delta));});
      }
      if(result.nextOneRMKg!=null)meta.oneRMKg=result.nextOneRMKg;
      if(result.nextRestSec!=null)meta.restSeconds=result.nextRestSec;
      if(result.nextTargetReps!=null)meta.targetReps=result.nextTargetReps;
      if(config) {config.weight=rounded(meta.topWeight*factor);config.prog='off';config.inc=0;}
    }
    persistSwapProgress(routine,entry,meta,workout);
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
    const aggregated=aggregateSets(sets);
    const reps=aggregated.map(a=>a.reps),weights=aggregated.map(a=>{const w=performedWeightKg(a.set,factor);return w===null?null:rounded(w);});
    const completed=aggregated.filter(a=>a.completed),totalReps=completed.reduce((n,a)=>n+a.reps,0),volume=completed.reduce((n,a)=>n+a.reps*(performedWeightKg(a.set,factor)??0),0);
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
window.OpenGymHybridRuntime={prepareActive,completeHybrid,syncHistoricalCorrections,syncEditedWeights,pairPlanSet,aggregateSets,stripCoachHelperFields,store:useStore};
