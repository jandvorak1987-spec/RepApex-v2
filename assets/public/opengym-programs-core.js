(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OpenGymProgramsCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const clean=x=>typeof x==='string'?x.trim():'';
const norm=x=>clean(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const hash=s=>{let n=2166136261;for(const c of s){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return(n>>>0).toString(36);};
const int=x=>typeof x==='number'&&Number.isInteger(x)&&x>=1&&x<=200;
// Balíček D: debounce for preview recalculation. Trailing edge; flush()
// runs a pending call immediately (save must never read stale state),
// cancel() drops it (closing the preview). Timer functions are
// injectable so tests can drive it without real waiting.
function debounce(fn,wait,timers){
 const setT=(timers&&timers.setTimeout)||setTimeout;
 const clearT=(timers&&timers.clearTimeout)||clearTimeout;
 let timer=null,lastArgs=null,lastThis=null;
 const run=()=>{timer=null;const a=lastArgs,c=lastThis;lastArgs=lastThis=null;return fn.apply(c,a||[]);};
 function debounced(...args){lastArgs=args;lastThis=this;if(timer!==null)clearT(timer);timer=setT(run,wait);return undefined;}
 debounced.flush=()=>{if(timer===null)return undefined;clearT(timer);return run();};
 debounced.cancel=()=>{if(timer!==null)clearT(timer);timer=null;lastArgs=lastThis=null;};
 debounced.pending=()=>timer!==null;
 return debounced;
}
const key=(p,s)=>'pdf-'+hash(p+'|'+s);
// --- RepApex fix helpers (F1/F5/F10, P8/P9/P10): data-driven back-off, rest-pause, units ---
const numOrNull=x=>{if(x===null||x===undefined||typeof x==='boolean')return null;if(typeof x==='string'&&!x.trim())return null;const n=Number(typeof x==='string'?x.trim().replace(',','.'):x);return Number.isFinite(n)?n:null;};
// A unilateral set is done only when BOTH sides are done; a plain set when
// its own done flag is set. One definition for pause/PR/progression/stats.
const setDone=s=>!!s&&(s.sides?s.sides.L?.done===true&&s.sides.R?.done===true:s.done===true);
const techList=ex=>{const raw=ex?.techniques!=null?ex.techniques:ex?.technique;return(Array.isArray(raw)?raw:raw?[raw]:[]).map(x=>typeof x==='string'?x:(x&&typeof x==='object'?(x.type||''):''));};
const techText=(ex,row)=>norm([techList(ex).join(' '),ex?.notes,row?.notes,row?.repsText].filter(Boolean).join(' '));
const hasTech=(ex,row,re)=>re.test(techText(ex,row));
// Weight step (F5): round to the nearest 0.5 kg (smallest common plate; the app
// displays one decimal via S.wdec), lb -> nearest 1 lb. A coarse 2.5 kg step
// silently distorted light loads (87 % of 10 kg -> 7.5 kg = 75 %) and exact
// prescriptions (80 kg -20 % -> 65 kg instead of 64 kg). Nearest-step rounding
// is consistent and never reaches the top weight.
function weightStepFor(unit,topW){return unit==='lb'?1:0.5;}
function roundWeight(value,unit,topW){const v=numOrNull(value);if(v===null||v<=0)return 0;const step=weightStepFor(unit,topW);let r=Math.round(v/step)*step;r=Math.round(r*100)/100;const top=numOrNull(topW);if(top!==null&&top>0&&r>=top)r=Math.max(step,Math.round((top-step)*100)/100);return r;}
function backoffFactorOf(row,ex){
 const direct=[row?.weightFromTopSetFactor,row?.backoffFactor,row?.backoffPct,row?.backoffPercent,ex?.weightFromTopSetFactor,ex?.backoffFactor,ex?.backoffPct,ex?.backoffPercent];
 for(const v of direct){const n=numOrNull(v);if(n===null)continue;if(n>0.3&&n<=0.99)return n;if(n>30&&n<=99)return n/100;if(n<0&&n>=-70)return(100+n)/100;}
 const text=[row?.notes,row?.repsText,ex?.notes,ex?.shortNote].filter(Boolean).join(' ');
 let m=text.match(/[-−]\s*(\d+(?:[.,]\d+)?)\s*%/);if(m){const n=Number(m[1].replace(',','.'));if(n>0&&n<70)return(100-n)/100;}
 m=text.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:z\s*)?(?:top|top\s*set)/i);if(m){const n=Number(m[1].replace(',','.'));if(n>30&&n<=99)return n/100;}
 return null;
}
function roleOf(row,ex,workIndex){
 const raw=String(row?.role||row?.setRole||'').toLowerCase().replace(/[-_\s]/g,'');
 if(raw==='top'||raw==='topset')return'top';
 if(raw==='backoff'||raw==='bo')return'backoff';
 if(row?.backoff===true)return'backoff';
 // A declared top/back-off scheme decides roles by position; the percentage
 // (often only in the exercise text, e.g. "BACK-OFF: -12 %") must not mark
 // the top set itself as a back-off.
 if(hasTech(ex,row,/top[- ]?backoff|top set|lvhi/))return workIndex===0?'top':'backoff';
 if(backoffFactorOf(row,ex)!==null)return'backoff';
 return null;
}
function restPauseOf(ex,rows){
 // Explicit opt-out: restPause:false in plan data means the source uses
 // "rest-pause" for a pause between reps (dead-stop), not mini-sets past
 // failure. The same applies to those phrases in free-text notes
 // (Meadows rack pulls / hack squat / leg curls) unless structured data
 // says otherwise.
 if(ex?.restPause===false||(rows||[]).some(r=>r?.restPause===false))return null;
 const structured=(ex&&typeof ex.restPause==='object'&&ex.restPause)||(rows||[]).find(r=>r&&typeof r.restPause==='object'&&r.restPause)?.restPause||null;
 const text=techText(ex,(rows||[]).at(-1));
 if(!structured&&/rest pause (style|technique|these)|rest paused|pauza mezi opakovani|pause between reps/.test(text))return null;
 const isRp=!!structured||/rest[- ]?pause|restpause/.test(text);
 if(!isRp)return null;
 let count=numOrNull(structured?.count);
 if(count===null){const m=text.match(/rest[- ]?pause\s*[×x]?\s*(\d+)|\b(\d+)\s*[×x]?\s*rest[- ]?pause|\brp\s*[×x]\s*(\d+)/);count=m?Number(m[1]||m[2]||m[3]):null;}
 if(count===null||count<1)count=1;count=Math.min(10,Math.round(count));
 let micro=numOrNull(structured?.microRestSec??structured?.restSec??structured?.microRestSeconds);
 if(micro===null){const m=text.match(/rest[- ]?pause[^0-9]{0,24}(\d+)\s*s\b/)||text.match(/mikro[- ]?pauz\w*\s*(\d+)\s*s\b/);micro=m?Number(m[1]):15;}
 micro=Math.max(5,Math.min(120,Math.round(micro)));
 const work=(rows||[]).filter(r=>r.kind==='working');
 const target=numOrNull(structured?.totalReps)??(work.at(-1)?.repsMax??work.at(-1)?.repsMin??10);
 let blocks=null;
 if(Array.isArray(structured?.blocks)&&structured.blocks.length)blocks=structured.blocks.map(b=>({r:Math.max(1,Math.round(numOrNull(b?.r??b?.reps)??1)),rest:micro}));
 else if(Array.isArray(structured?.repsPerBlock)&&structured.repsPerBlock.length)blocks=structured.repsPerBlock.map(r=>({r:Math.max(1,Math.round(numOrNull(r)??1)),rest:micro}));
 else{blocks=[];let cur=Math.max(1,Math.round(target));for(let i=0;i<count;i++){blocks.push({r:cur,rest:micro});cur=Math.max(2,Math.round(cur/2));}}
 const totalReps=blocks.reduce((n,b)=>n+b.r,0);
 return{count:blocks.length,microRestSec:micro,blocks,totalReps};
}
function clusterOf(ex,rows){
 if(ex?.cluster===false)return null;
 const structured=(ex&&typeof ex.cluster==='object'&&ex.cluster)||null;
 const text=techText(ex,(rows||[]).at(-1));
 // Mini-sets already written out as their own rows (e.g. Warlock V-stance
 // leg press) must not gain a second, invented cluster on the last row.
 const miniRows=(rows||[]).filter(r=>/mini ?seri/.test(norm([r?.notes,r?.repsText].filter(Boolean).join(' ')))).length;
 if(!structured&&miniRows>=2)return null;
 const isCluster=!!structured||/cluster/.test(text)||(rows||[]).some(r=>r&&r.clusterGroup!=null)||hasTech(ex,null,/miniseri/);
 if(!isCluster)return null;
 if(Array.isArray(structured?.blocks)&&structured.blocks.length){
  const rest0=Math.max(5,Math.min(120,Math.round(numOrNull(structured.restSec??structured.microRestSec)??20)));
  const blocks=structured.blocks.map(b=>({r:Math.max(1,Math.min(30,Math.round(numOrNull(b?.r??b?.reps)??1))),rest:Math.max(5,Math.min(120,Math.round(numOrNull(b?.rest)??rest0)))}));
  return{count:blocks.length,repsPerBlock:blocks[0].r,restSec:rest0,blocks};
 }
 let count=numOrNull(structured?.count??structured?.blocks);
 if(count===null){const m=text.match(/(\d+)\s*(?:miniséri|blok|cluster)/);count=m?Number(m[1]):4;}
 count=Math.max(1,Math.min(12,Math.round(count)));
 let per=numOrNull(structured?.repsPerBlock??structured?.reps);
 if(per===null){const m=text.match(/cluster[^0-9]{0,16}(\d+)\s*(?:opak|reps)/);per=m?Number(m[1]):null;}
 if(per===null){const work=(rows||[]).filter(r=>r.kind==='working');per=work.at(-1)?.repsMin??4;}
 per=Math.max(1,Math.min(30,Math.round(per)));
 let rest=numOrNull(structured?.restSec??structured?.microRestSec);
 if(rest===null){const m=text.match(/cluster[^0-9]{0,24}(\d+)\s*s\b/);rest=m?Number(m[1]):20;}
 rest=Math.max(5,Math.min(120,Math.round(rest)));
 return{count,repsPerBlock:per,restSec:rest,blocks:Array.from({length:count},()=>({r:per,rest}))};
}
function dropsetOf(ex,rows){
 const structured=(ex&&typeof ex.dropSet==='object'&&ex.dropSet)||(ex&&typeof ex.dropset==='object'&&ex.dropset)||null;
 const text=techText(ex,(rows||[]).at(-1));
 if(!structured&&!/drop[- ]?set|dropset|shazovan/.test(text))return null;
 let count=numOrNull(structured?.count);
 if(count===null){const m=text.match(/(\d+)\s*[×x]\s*(?:drop|shazovan)|(?:drop|shazovan)\w*\s*[×x]?\s*(\d+)/);count=m?Number(m[1]||m[2]):/(triple|troj)\w*\s*(drop|shazovan)/.test(text)?3:/(double|dvoj)\w*\s*(drop|shazovan)/.test(text)?2:1;}
 count=Math.max(1,Math.min(6,Math.round(count)));
 let pct=numOrNull(structured?.pct??structured?.percent);
 if(pct===null){const m=text.match(/(?:drop|shazovan)[^0-9%]{0,24}(\d+)\s*%/);pct=m?Number(m[1]):20;}
 pct=Math.max(5,Math.min(80,Math.round(pct)));
 return{count,pct};
}
function supersetGroupOf(ex){const g=clean(ex?.supersetGroup)||clean(ex?.group);return g||null;}
// --- exercise classification (sval/zařízení místo Unknown) ---
// Codes match the native library / hybrid-import customInfo: bp chest|back|
// shoulders|upper legs|lower legs|upper arms|waist, tg pectorals|lats|delts|
// quads|hamstrings|calves|biceps|triceps|abs, eq cable|leverage machine|
// dumbbell|body weight|barbell|kettlebell.
const MUSCLE_LABEL_TO_CODES={
 'hrudnik':['chest','pectorals'],'prsa':['chest','pectorals'],'chest':['chest','pectorals'],'pectorals':['chest','pectorals'],
 'zada':['back','lats'],'back':['back','lats'],'lats':['back','lats'],
 'ramena':['shoulders','delts'],'shoulders':['shoulders','delts'],'delts':['shoulders','delts'],
 'stehna':['upper legs','quads'],'quadricepsy':['upper legs','quads'],'quads':['upper legs','quads'],
 'zadni retezec':['upper legs','hamstrings'],'hamstrings':['upper legs','hamstrings'],
 'hyzde':['upper legs','hamstrings'],'glutes':['upper legs','hamstrings'],
 'lytka':['lower legs','calves'],'calves':['lower legs','calves'],
 'biceps':['upper arms','biceps'],'triceps':['upper arms','triceps'],
 'predlokti':['upper arms','forearms'],'forearms':['upper arms','forearms'],
 'trapezy':['back','traps'],'traps':['back','traps'],
 'bricho':['waist','abs'],'abs':['waist','abs'],'nohy':['upper legs','quads'],'legs':['upper legs','quads']};
// RepApex 3.12: jednoznačné vzory mají přednost před odhadem parseru i obecnými vzory níže.
// Dřív „overhead/rope extensions“ padly na ramena (slovo overhead), předklonové upažování,
// předpažování a české názvy neměly sval vůbec – kouč i statistiky je pak nepočítaly.
const STRONG_MUSCLE_RULES=[
 /* 3.12.1: ověřeno v plánech + online (elitefts, muscleandstrength) */
 [/straight[ -]arm (pushdowns?|pulldowns?|cable)|stahovani kladky s rovnymi pazemi/,['back','lats']],
 [/wide grip dips?\b/,['chest','pectorals']],
 [/high incline (smith )?press/,['shoulders','delts']],
 [/chest pull/,['back','lats']],
 [/reverse pec ?de(c|ck)|reverzni pec/,['shoulders','delts']],
 [/glute (kick ?back|bridge)|hip thrust|zanozovani/,['upper legs','hamstrings']],
 [/leg extensions?|predkopavani/,['upper legs','quads']],
 [/stiff[ -]legg?(ed)? dead|\brdl\b|romanian dead|rumunsk/,['upper legs','hamstrings']],
 [/tricepsovy stroj|triceps tlaky stroj|dip machine|kliky na bradlech na stroji/,['upper arms','triceps']],
 [/\b6[ -]ways?\b|hang and swing|dumbb?ell (bent over )?swings?|over and back press/,['shoulders','delts']],
 [/(overhead|nad hlav|rope|lanem|lying|bent over|seated|tricep|french|francouz|kladce|kladky|dumbb?ell).*(extensions?|extentions?|extenze)|extenze.*(nad hlav|kladc|lan|tricep)/,['upper arms','triceps'],/leg|nohou|back|hip|kycl|zad|predkop|wrist|zapest|neck|krk|toe|calf/],
 [/stlacovani kladky|stahovani kladky (s lanem|pres telo)|pushdowns?|pressdowns?/,['upper arms','triceps']],
 [/rear delt|zadni delt|zadni ramen|bent over.*(raises?|fly|flyes|flies)|reverse fly|predklon.*(upaz|rozpaz)/,['shoulders','delts']],
 [/front.*raises?|predpaz/,['shoulders','delts']],
 [/(close|medium|narrow|uzk|wide|siro).*(pulldowns?|pull downs?|stahovani)|stahovani horni kladky|lat pulldown/,['back','lats']],
 [/abdukc|abduction|abductor|unozovan/,['upper legs','hamstrings']],
 [/scott|preacher/,['upper arms','biceps']],
 [/tlaky? s jednoruckami vsede|seated (dumbb?ell|db) (shoulder )?press/,['shoulders','delts']],
];
function strongMuscleCodes(name){const n=norm(name);for(const [re,codes,not] of STRONG_MUSCLE_RULES)if(re.test(n)&&!(not&&not.test(n)))return codes;return null;}
function classifyExercise(name){
 const n=norm(name);
 let codes=strongMuscleCodes(name);
 // Prefer the shared PDF parser inference when it is loaded.
 let label=null;
 if(!codes){try{label=globalThis.OpenGymPdfParser?.inferMuscle?.(name)||null;}catch{}
 codes=label?MUSCLE_LABEL_TO_CODES[norm(label)]:null;}
 if(!codes){
  // Balíček C: vzory pokrývají i anglické názvy vestavěných plánů
  // (množná čísla curls/rows, překlep calve, toe raises, chins, hypers,
  // 6 ways, spidercrawls...), aby statistiky nekončily v „Neurčeno“.
  // Pořadí je podstatné: lýtka/břicho/trapézy před obecným leg/press,
  // extenze a pressdown = triceps, úzký tlak = triceps před hrudníkem.
  if(/lytk|calf|calves|calve|toe raise|toe press|vypon|^standing raises?$/.test(n))codes=['lower legs','calves'];
  else if(/bricho|\babs\b|core|plank|crunch|zkracovack|sit ?ups?|v ups?|leg raises?|zvedani nohou|rope crunch/.test(n))codes=['waist','abs'];
  else if(/shrug|trapez|krceni ramen/.test(n))codes=['back','traps'];
  else if(/farmer|farmarsk|wrist|predlokti|forearm/.test(n))codes=['upper arms','forearms'];
  else if(/viking|push press|shoulder press|nad hlav|overhead|military|cage press|push press|ramena|upaz|lateral|face pull|zadni ramena|rear delt|front raise|y raises?|6 ways|six ways|spider ?crawls?|upright rows?|over and back press|bent over.*swings?|dumbell swings?|dumbbell swings?|hang and swing|seated.*press/.test(n)&&!/chest|hrud|bench|incline|decline|flat|floor|hex|machine press/.test(n))codes=['shoulders','delts'];
  else if(/tricep|pushdowns?|pressdowns?|francouz|kickbacks?|skull ?crushers?|lying.*exten|overhead.*exten|bent over.*exten|rope exten|tate press|jm press|extentions|uzky (bench|tlak)|close ?grip|narrow grip push/.test(n))codes=['upper arms','triceps'];
  else if(/mrtvy tah|deadlift|\brdl\b|rumun|good morning|zakopavani|leg curls?|hip thrust|hip extension|hyzde|glute|pull ?through|hyperexten|hypers?\b|back extension|ham killers?|abductor|unozovani|zanozovani/.test(n))codes=['upper legs','hamstrings'];
  else if(/biceps|zdvih|curls?\b|preacher|kladivov|hammer curls?|pinwheel|21 s$|\b21s\b|concentration/.test(n))codes=['upper arms','biceps'];
  else if(/pritah|shyb|chins?\b|pull ?ups?|pulldowns?|pull downs?|stahovani kladky|veslov|rows?\b|lat pull|pullovers?|stretchers?|rack pulls?|straight arm|meadows/.test(n))codes=['back','lats'];
  else if(/leg ?press|legpress/.test(n))codes=['upper legs','quads'];
  else if(/tlak.*(lavic|hrud|sikm)|chest|strih|pec|bench|rozpaz|fly|flye|flies|cross ?overs?|push ?ups?|klik|hex press|floor press|machine press|incline.*press|decline.*press|flat.*press|dumbell press|dumbbell press|smith.*press|press$/.test(n))codes=['chest','pectorals'];
  else if(/dipy|\bdips?\b/.test(n))codes=['upper arms','triceps'];
  else if(/drep|squat|leg|predkop|hack|pendulum|lunges?|vypad|bulgarian|adductor|snizovani|priinozovani|prinnozovani|snozovani/.test(n))codes=['upper legs','quads'];
 }
 let eq=null;
 try{const pe=globalThis.OpenGymPdfParser?.inferEquipment?.(name);if(pe)eq={'jednoručky':'dumbbell','kladka':'cable','stroj':'leverage machine','velká činka':'barbell','vlastní váha':'body weight','kettlebell':'kettlebell'}[pe]||null;}catch{}
 if(!eq){
  if(/jednoru|dumbbell|\bdb\b|\bjc\b/.test(n))eq='dumbbell';
  else if(/kladk|kladc|cable|pulldown|lanov/.test(n))eq='cable';
  else if(/stroj|machine|smith|hack|leg ?press|pec deck|prime|viking|pendulum|matrix|technogym|hammer|zakopavani|predkopavani|vypon/.test(n))eq='leverage machine';
  else if(/shyb|dipy|\bdips\b|klik|push ?up|plank|vlastni vah|bodyweight|visu/.test(n))eq='body weight';
  else if(/kettlebell/.test(n))eq='kettlebell';
  // \bez\b, ne holé ez: „vleže“ jinak klasifikovalo zakopávání jako velkou činku.
  else if(/velk[ao]u? cink|barbell|osa|mrtvy tah|drep|bench press|\bez\b/.test(n))eq='barbell';
 }
 return{bp:codes?codes[0]:null,tg:codes?codes[1]:null,eq};
}
function classifyInto(entry,name){
 const c=classifyExercise(name||entry?.n||entry?.originalName||'');
 if(c.bp)entry.bp=c.bp;if(c.tg)entry.tg=c.tg;if(c.eq)entry.eq=c.eq;
 entry.pdfUnclassified=!(c.bp&&c.tg&&c.eq);
 return entry;
}
// --- hybrid progression metadata for program/PDF routines ---
const HYBRID_RULES={incrementKg:2.5,lvhiTopTarget:8,lvhiBackoffTarget:12,nubretSets:4,nubretTarget:15,nubretReduceBelow:10,nubretCriterion:'total'};
function lastWorkWeightKg(S,ids){
 const factor=(S?.unit||'kg')==='lb'?1/0.45359237:1;
 const stamp=w=>{const d=Date.parse(String(w.d||'')+'T12:00:00');return Number.isFinite(w.end)?w.end:Number.isFinite(w.start)?w.start:Number.isFinite(d)?d:0;};
 const workouts=(S?.workouts||[]).filter(w=>w&&w.id!==S?.active?.id&&Array.isArray(w.entries)).slice().sort((a,b)=>stamp(b)-stamp(a));
 for(const w of workouts){for(const e of w.entries){if(!ids.includes(e.id))continue;const set=(e.sets||[]).find(s=>s&&!s.warmup&&s.phase!=='warmup'&&!s.rpMini&&setDone(s));if(!set)continue;const raw=set.sides?Math.max(numOrNull(set.sides.L?.w)??0,numOrNull(set.sides.R?.w)??0):numOrNull(set.w);if(raw!==null&&raw>0)return Math.round((raw/factor)*1000)/1000;}}
 return null;
}
function hybridMetaFor(e,rows,S,id,baseId){
 const work=(rows||[]).filter(r=>r.kind==='working');if(!work.length)return null;
 const topRow=work.find(r=>r.role==='top')||work[0];
 const backoffRows=work.filter(r=>r.role==='backoff');
 const factor=backoffRows.map(r=>r.weightFromTopSetFactor).find(f=>f!=null)??backoffFactorOf(topRow,e);
 const histTop=lastWorkWeightKg(S,[id,baseId].filter(Boolean));
 const topKg=numOrNull(topRow.weight)??histTop??0;
 const restSeconds=work.find(r=>r.restSeconds)?.restSeconds??rows.find(r=>r.restSeconds)?.restSeconds??90;
 const range=r=>{const lo=r.repsMin,hi=r.repsMax;if(lo==null&&hi==null)return'';if(lo!=null&&hi!=null)return lo===hi?String(lo):lo+'–'+hi;return String(hi??lo);};
 const scheme=work.length+'x'+range(topRow);
 // Balíček styly/H: režim progrese podle stylu plánu/cviku a podpisu
 // předpisu. I neurčený styl dostane režim přímo z předpisu (žádné 3×10).
 const styleId=clean(e?.style)||clean(e?.progression?.style)||null;
 const declaredMode=String(e?.progression?.mode||'').toUpperCase();
 const percent=work.map(r=>numOrNull(r.percent1RM)).find(v=>v!=null)??null;
 const repsMaxList=work.map(r=>r.repsMax??r.repsMin).filter(v=>v!=null);
 const descending=repsMaxList.length>=3&&repsMaxList.every((v,i)=>i===0||v<repsMaxList[i-1]);
 const amrap=work.some(r=>r.openEnded||/amrap/i.test(r.repsText||''));
 const styleMode={'fst7':'FST7','nubret':'NUBRET','korte':'KORTE','gvt':'GVT','five-by-five':'FIVEBYFIVE','pyramid':'PYRAMID','circuit':'CIRCUIT','doggcrapp':'DOGGCRAPP','heavy-duty':'LVHI','top-backoff':'LVHI'}[styleId]||null;
 const rpMeta=restPauseOf(e,rows);
 let mode=declaredMode&&declaredMode!=='DOUBLE'?declaredMode:styleMode;
 // Styl plánu se nesmí vnucovat každému cviku: hlavní cvik FST-7 plánu
 // (3×8–12) není 7sériový finisher, doplňkový cvik Korte bez % 1RM
 // není soutěžní cvik a Heavy Duty cvik bez back-offu nemá LVHI pár.
 // Režim platí jen, když podpis předpisu cviku odpovídá; jinak rozhodne
 // samotný předpis (horní hranice rozsahu = DOUBLE).
 const modeFits=m=>m==='FST7'?work.length===7
  :m==='GVT'?work.length===10
  :m==='FIVEBYFIVE'?repsMaxList.length>0&&repsMaxList.every(v=>v===5)
  :m==='NUBRET'?work.length>=4
  :m==='KORTE'?percent!=null
  :m==='DOGGCRAPP'?!!rpMeta
  :m==='LVHI'?backoffRows.length>0
  :m==='PYRAMID'?descending
  :m==='AMRAP'?amrap
  :true;
 if(!mode||!modeFits(mode)){
  if(percent!=null)mode='KORTE';
  else if(backoffRows.length)mode='LVHI';
  else if(work.length===7)mode='FST7';
  else if(work.length===10&&repsMaxList.every(v=>v===10))mode='GVT';
  else if(repsMaxList.length>0&&repsMaxList.every(v=>v===5)&&work.length>=3&&work.length<=5)mode='FIVEBYFIVE';
  else if(descending)mode='PYRAMID';
  else if(amrap)mode='AMRAP';
  else if(work.length>=6)mode='NUBRET';
  else mode='DOUBLE';
 }
 const setsCfg=work.map((r,j)=>{
  let weightKg=numOrNull(r.weight);
  if(weightKg===null&&r.role==='backoff'&&topKg>0&&factor)weightKg=roundWeight(topKg*factor,'kg',topKg);
  // Pyramida bez předepsaných vah: váhy dalších sérií neznáme (historie
  // je nese po sériích), nesmí se srovnat na váhu první série.
  if(weightKg===null&&!(descending&&j>0))weightKg=histTop??0;
  return{id:'s'+(j+1),pdfRow:(rows||[]).indexOf(r),min:r.repsMin??r.repsMax??1,max:r.repsMax??r.repsMin??1,weightKg,incrementKg:2.5,...numOrNull(r.percent1RM)!=null?{percent1RM:numOrNull(r.percent1RM)}:{}};
 });
 // Revize plánu: cíl navýšení je horní hranice předepsaného rozsahu série,
 // ne pevných 8/12 — top 10–12 se jinak zvyšoval už při 8 a back-off 8–11
 // nikdy (cíl 12 ležel nad rozsahem). Rest-pause minisérie se při hodnocení
 // přičítají k poslední pracovní sérii, takže její cíl roste o jejich součet.
 // Výjimka: předpis, kde rozsah už je součet včetně minisérií
 // (Doggcrapp „11–15 celkem“) — tam se součet minisérií nepřičítá znovu.
 const rpText=norm([e?.notes,e?.shortNote,e?.sourceText,...work.map(r=>[r.notes,r.repsText].filter(Boolean).join(' '))].filter(Boolean).join(' '));
 const rpRangeTotal=!!rpMeta&&/\bcelkem\b|\btotal\b/.test(rpText);
 const restPauseTotalReps=rpMeta&&!rpRangeTotal?rpMeta.totalReps:0;
 if(mode==='LVHI'&&backoffRows.length){
  const bo=backoffRows[0];
  const backoffWeight=numOrNull(bo.weight)??(topKg>0&&factor?roundWeight(topKg*factor,'kg',topKg):0);
  return{mode:'LVHI',style:styleId||'top-backoff',name:e.name,sourceId:id,topWeight:topKg,backoffWeight,incrementKg:2.5,restSeconds,scheme:range(topRow)+' / '+range(bo),
   topTarget:topRow.repsMax??topRow.repsMin??8,backoffTarget:(bo.repsMax??bo.repsMin??12)+restPauseTotalReps,restPauseTotalReps,rpRangeTotal,
   rules:{...HYBRID_RULES},warnings:[]};
 }
 if(mode!=='DOUBLE'){
  // Korte: 1RM zadané v plánu/cviku, jinak dopočtené z top váhy a procenta,
  // jinak odhad z historie (e1RM) — váha série pak = procento z 1RM.
  let oneRMKg=numOrNull(e?.oneRMKg)??numOrNull(e?.progression?.oneRMKg)??null;
  // 1RM zadané uživatelem v detailu plánu / kouči (S.repapexCoach.oneRM).
  if(oneRMKg==null&&S?.repapexCoach?.oneRM){
   const store=S.repapexCoach.oneRM,n=norm(e?.name||'');
   const lift=/drep|squat/.test(n)?'squat':/bench/.test(n)?'bench':/mrtvy tah|deadlift/.test(n)?'deadlift':null;
   oneRMKg=numOrNull(store[e?.name])??(lift?numOrNull(store[lift]):null);
  }
  if(oneRMKg==null&&percent!=null&&topKg>0)oneRMKg=Math.round(topKg/(percent/100)*2)/2;
  const korteTopKg=(percent!=null&&oneRMKg!=null)
   ?Math.round(oneRMKg*percent/100/2.5)*2.5:null;
  return{mode,style:styleId,name:e.name,sourceId:id,topWeight:korteTopKg??topKg,incrementKg:2.5,restSeconds,
   setCount:work.length,scheme,sets:setsCfg,
   targetReps:repsMaxList.length?repsMaxList[repsMaxList.length-1]:null,
   repMax:repsMaxList.length?Math.max(...repsMaxList):null,
   percent1RM:percent,oneRMKg,restPauseTotalReps,rpRangeTotal,phase:clean(e?.phase)||clean(e?.progression?.phase)||null,
   rules:{...HYBRID_RULES},warnings:[]};
 }
 // F8: stable set identity (id + prescription row index) so performed sets
 // pair by pdfRow, not by position, when a set is added/removed mid-workout.
 return{mode:'DOUBLE',style:styleId,doubleMode:'perSet',name:e.name,sourceId:id,topWeight:topKg,incrementKg:2.5,restSeconds,sets:setsCfg,restPauseTotalReps,rpRangeTotal,rules:{...HYBRID_RULES},warnings:[]};
}
function ensureHybridMeta(S,routine){
 if(!routine?.pdf?.prescriptions)return null;
 const existing=routine.hybridExercise||{};
 const ids=Object.keys(routine.pdf.prescriptions);
 if(routine.hybrid?.version===1&&ids.every(id=>existing[id]))return null;
 const upgraded=copy(routine);
 upgraded.hybridExercise={...existing};
 for(const id of ids){
  if(upgraded.hybridExercise[id])continue;
  const pres=routine.pdf.prescriptions[id];
  const cfgNote=(routine.ex||[]).find(x=>x.id===id)?.note;const meta=hybridMetaFor({name:pres.name,techniques:pres.techniques,restPause:pres.restPause,style:pres.style||routine.pdf?.style,progression:pres.progression,oneRMKg:pres.oneRMKg,phase:pres.phase,notes:pres.notes,shortNote:pres.shortNote||cfgNote},pres.rows||[],S,id,pres.instanceOf||id);
  if(meta)upgraded.hybridExercise[id]=meta;
 }
 if(!Object.keys(upgraded.hybridExercise).length)return null;
 upgraded.hybrid={version:1,sourceKey:'pdf-program',importedAt:Date.now(),rules:{...HYBRID_RULES}};
 const deload=isDeloadWeek(String(routine.name||'').split(' · ').find(x=>/^Týden/i.test(x))||'',routine.pdf?.weekNotes);
 upgraded.excludeFromProgression=deload;
 upgraded.pdf={...upgraded.pdf,nativeRoutineSignature:'off|'+deload};
 return upgraded;
}

function validate(p){if(!p||!clean(p.id)||!clean(p.title)||!Array.isArray(p.weeks)||!p.weeks.length||p.weeks.length>104)throw Error('Neplatný plán z PDF.');const ids=new Set();for(const w of p.weeks){if(!int(w.number)||!Array.isArray(w.sessions)||w.sessions.length>30)throw Error('Neplatný týden plánu.');for(const s of w.sessions){if(!clean(s.id)||ids.has(s.id)||!Array.isArray(s.exercises)||s.exercises.length>100)throw Error('Neplatný nebo duplicitní trénink.');ids.add(s.id);for(const e of s.exercises){if(!clean(e.name)||!Array.isArray(e.sets)||e.sets.length>100)throw Error('Neplatný předpis cviku.');}}}return p;}
function sessions(p){validate(p);return p.weeks.flatMap(w=>w.sessions.map(s=>({...s,week:w.number,weekLabel:w.label||'Týden '+w.number,weekNotes:w.notes||''})));}
function guideOnly(p){return p.guideOnly===true||p.kind==='guide-only';}
function rotation(p){return p.kind==='rotation-with-week-rules';}
function weekSessions(p,n){validate(p);const w=p.weeks.find(w=>w.number===Number(n));if(!w)return [];const base=sessions(p);return (w.sessions.length?w.sessions:(w.sessionTemplateIds||[]).map(id=>base.find(s=>s.id===id)).filter(Boolean)).map(s=>({...s,templateId:s.id,id:rotation(p)?s.id+'@w'+w.number:s.id,week:w.number,weekLabel:w.label||'Týden '+w.number,weekNotes:w.notes||''}));}
function resolveSession(p,sid){return p.weeks.flatMap(w=>weekSessions(p,w.number)).find(s=>s.id===sid)||sessions(p).find(s=>s.id===sid);}
function metadata(S){const m=copy(S?.pdfPrograms||{});m.schemaVersion=2;m.datasetVersion=2;m.installed=m.installed&&typeof m.installed==='object'?m.installed:{};m.appearance=m.appearance&&typeof m.appearance==='object'?m.appearance:{};for(const entry of Object.values(m.installed)){if(!entry||typeof entry!=='object')continue;if(!Array.isArray(entry.runs)||!entry.runs.length){entry.runs=[{id:'legacy',startedAt:entry.addedAt||0,legacy:true,sessionRoutineIds:copy(entry.sessionRoutineIds||{})}];entry.activeRunId='legacy';}if(!entry.runs.some(r=>r.id===entry.activeRunId))entry.activeRunId=entry.runs[0].id;entry.sessionRoutineIds=entry.runs.find(r=>r.id===entry.activeRunId).sessionRoutineIds||{};}if(m.selectedId==='acclimation-guide')m.selectedId='fe-upper-lower';return m;}
function installed(S,p){return !!S?.pdfPrograms?.installed?.[p.id];}
function activeRun(S,p){const entry=metadata(S).installed[p.id];return entry?.runs.find(r=>r.id===entry.activeRunId)||null;}
function install(S,p,now=Date.now()){validate(p);const m=metadata(S);if(!m.installed[p.id])m.installed[p.id]={id:p.id,title:p.title,sourceFile:p.sourceFile,addedAt:now,activeRunId:'run-1',runs:[{id:'run-1',startedAt:now,sessionRoutineIds:{}}],sessionRoutineIds:{}};m.selectedId=p.id;return m;}
function newRun(S,p,now=Date.now()){const m=install(S,p,now),entry=m.installed[p.id],id='run-'+now.toString(36)+'-'+(entry.runs.length+1);entry.runs.push({id,startedAt:now,sessionRoutineIds:{}});entry.activeRunId=id;entry.sessionRoutineIds=entry.runs.at(-1).sessionRoutineIds;return m;}
function selectRun(S,p,id){const m=metadata(S),entry=m.installed[p.id],run=entry?.runs.find(r=>r.id===id);if(!run)throw Error('Běh plánu není dostupný.');entry.activeRunId=id;entry.sessionRoutineIds=run.sessionRoutineIds;m.selectedId=p.id;return m;}
function progress(S,p){const list=sessions(p),run=activeRun(S,p),map=run?.sessionRoutineIds||{},done=new Set();for(const w of S?.workouts||[]){if(!w||w.id===S?.active?.id||!Array.isArray(w.entries)||!w.entries.some(e=>(e.sets||[]).some(s=>{if(!s||s.warmup===true||s.phase==='warmup')return false;const valid=r=>r?.done===true&&Number.isFinite(r.r)&&r.r>0&&Number.isFinite(r.w)&&r.w>=0;return s.sides?valid(s.sides.L)||valid(s.sides.R):valid(s);})))continue;const rids=new Set([...(w.routineIds||[]),w.routineId,...w.entries.map(e=>e.rid)].filter(Boolean));for(const [sid,rid]of Object.entries(map))if(rids.has(rid))done.add(sid);}return{total:list.length,completed:rotation(p)?done.size:list.filter(s=>done.has(s.id)).length,done:[...done],next:rotation(p)?null:list.find(s=>!done.has(s.id))||null,runId:run?.id||null};}
function appearance(S,type,id){return S?.pdfPrograms?.appearance?.[type+':'+id]||{};}
function setAppearance(S,type,id,patch){if(!['plan','routine'].includes(type)||!clean(id))throw Error('Neplatný trénink.');const m=metadata(S),old=m.appearance[type+':'+id]||{},next={...old};if('name'in patch){if(typeof patch.name!=='string'||patch.name.trim().length>100)throw Error('Název smí mít nejvýše 100 znaků.');next.name=patch.name.trim();}if('cover'in patch){if(patch.cover!==''&&!(typeof patch.cover==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(patch.cover)&&patch.cover.length<=170000))throw Error('Obrázek je příliš velký nebo neplatný.');next.cover=patch.cover;}m.appearance[type+':'+id]=next;if(JSON.stringify(m.appearance).length>1500000)throw Error('Celková velikost vlastních obrázků je příliš velká. Zmenši nebo odeberte některý obrázek.');return m;}
function exactExercise(source,library){const resolver=globalThis.OpenGymAlternativesCore;if(resolver?.resolve)return resolver.resolve(typeof source==='string'?{n:source,originalName:source}:source,library||[]).match||null;const candidates=typeof source==='string'?[source]:[source?.originalName,source?.name,source?.canonicalName,source?.n];const seen=new Set();for(const cand of candidates){const n=norm(cand||'');if(!n||seen.has(n))continue;seen.add(n);const matches=(library||[]).filter(e=>[e.n,...(Array.isArray(e.aliases)?e.aliases:[])].some(s=>norm(s)===n));if(matches.length===1)return matches[0];}return null;}
// --- exercise library matching (import preview assignments + alias memory) ---
function aliasKey(name){return norm(name||'');}
function libraryById(library,id){return (library||[]).find(e=>e&&e.id===id)||null;}
function matchStatus(ex,library){if(!ex)return{matched:false,exercise:null,via:null};if(ex.libraryId){const found=libraryById(library,ex.libraryId);return found?{matched:true,exercise:found,via:ex.matchedVia||'libraryId'}:{matched:false,exercise:null,via:'libraryId-missing'};}const m=exactExercise(ex,library);return m?{matched:true,exercise:m,via:'name'}:{matched:false,exercise:null,via:null};}
function applyLibraryAssignment(ex,libEx,via='manual'){if(!ex||!libEx)return ex;ex.originalName=ex.originalName||ex.name;ex.libraryId=libEx.id;ex.name=libEx.n;ex.canonicalName=libEx.n;ex.matchedVia=via;return ex;}
function clearLibraryAssignment(ex){if(!ex)return ex;delete ex.libraryId;ex.matchedVia='none';if(ex.originalName)ex.name=ex.originalName;let canon=null;try{canon=globalThis.OpenGymPdfParser?.canonicalName?.(ex.name)||null;}catch{}ex.canonicalName=canon;return ex;}
// Balíček C: renaming an exercise in the plan editor must re-derive its
// library assignment and muscle from the NEW name. Before, the old
// libraryId/canonicalName/muscleLabel survived and statistics kept
// classifying the exercise by its old originalName. Sets, technique and
// notes are untouched; only identity fields change.
function renameExerciseAssignment(ex,newName,library){
 if(!ex)return ex;
 const name=clean(newName)||ex.name||'';
 ex.name=name;ex.originalName=name;
 const match=exactExercise(name,library||[]);
 if(match){
  ex.libraryId=match.id;ex.canonicalName=match.n;ex.matchedVia='name';
  if(match.tg)ex.tg=match.tg;else delete ex.tg;
  if(match.bp)ex.bp=match.bp;else delete ex.bp;
  const mk=muscleKeyOf({name,tg:match.tg,bp:match.bp});
  if(mk&&mk!=='unknown')ex.muscleLabel=MUSCLE_LABELS[mk];else delete ex.muscleLabel;
 }else{
  delete ex.libraryId;ex.matchedVia='none';
  let canon=null;try{canon=globalThis.OpenGymPdfParser?.canonicalName?.(name)||null;}catch{}
  ex.canonicalName=canon||name;
  const c=classifyExercise(name);
  if(c.tg)ex.tg=c.tg;else delete ex.tg;
  if(c.bp)ex.bp=c.bp;else delete ex.bp;
  if(c.tg&&MUSCLE_LABELS[c.tg])ex.muscleLabel=MUSCLE_LABELS[c.tg];else delete ex.muscleLabel;
 }
 return ex;
}
function libraryCandidates(ex,library,query,limit=40){const lib=(library||[]).filter(e=>e&&e.id&&e.n);const q=norm(query||'');const codes=classifyExercise(ex?.originalName||ex?.name||'');const muscle=e=>!!codes.bp&&(e.bp===codes.bp||e.tg===codes.tg||e.mg===codes.tg||(Array.isArray(e.sm)&&e.sm.includes(codes.tg)));const hits=e=>!q||norm(e.n).includes(q)||(Array.isArray(e.aliases)&&e.aliases.some(a=>norm(a).includes(q)));let pool=q?lib.filter(hits):lib.filter(muscle);if(!pool.length&&!q)pool=lib.slice();pool.sort((a,b)=>{const ma=muscle(a)?0:1,mb=muscle(b)?0:1;if(ma!==mb)return ma-mb;if(q){const sa=norm(a.n).startsWith(q)?0:1,sb=norm(b.n).startsWith(q)?0:1;if(sa!==sb)return sa-sb;}return String(a.n).localeCompare(String(b.n));});const out=pool.slice(0,limit);const current=ex?.libraryId?libraryById(lib,ex.libraryId):exactExercise(ex||{},lib);if(current&&!out.some(e=>e.id===current.id))out.unshift(current);return out;}
function planExercises(plan){const out=[];for(const w of plan?.weeks||[])for(const s of w.sessions||[])for(const e of s.exercises||[])out.push(e);return out;}
function applyExerciseAliases(plan,aliases,library){let applied=0;for(const ex of planExercises(plan)){if(ex.libraryId)continue;const id=aliases?.[aliasKey(ex.originalName||ex.name)];if(!id)continue;const libEx=libraryById(library,id);if(libEx){applyLibraryAssignment(ex,libEx,'alias');applied++;}}return applied;}
function collectExerciseAliases(plan,existing={}){const out={...(existing||{})};for(const ex of planExercises(plan)){const key=aliasKey(ex.originalName||ex.name);if(!key)continue;if(ex.libraryId&&ex.matchedVia==='manual')out[key]=ex.libraryId;else if(!ex.libraryId&&ex.matchedVia==='none')delete out[key];}return out;}
function stampNameMatches(plan,library){let stamped=0;for(const ex of planExercises(plan)){if(ex.libraryId)continue;const m=exactExercise(ex,library);if(m){ex.libraryId=m.id;ex.matchedVia='name';ex.canonicalName=m.n;ex.name=m.n;stamped++;}}return stamped;}
function isOpenTarget(row){return row.repsMax===null&&int(row.repsMin)&&(row.openEnded===true||new RegExp('^'+row.repsMin+'\\s*\\+').test(clean(row.repsText)));}
function checkedRows(ex,draft){const rows=draft?.rows||ex.sets;if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error(ex.name+': doplň počet sérií.');const techniques=techList(ex);const mapped=rows.map((s,i)=>{const lo=s.repsMin,hi=s.repsMax;const openEnded=hi===null&&(s.openEnded===true||draft?.fromSource===true&&isOpenTarget(s));const sourceTextOnly=draft?.fromSource===true&&lo===null&&hi===null&&!!clean(s.repsText||s.notes||ex.notes);
if(!sourceTextOnly&&(!int(lo)||!(int(hi)&&lo<=hi||openEnded)))throw Error(ex.name+': doplň opakování od–do u série '+(i+1)+'.');if(!['working','warmup'].includes(s.kind))throw Error(ex.name+': urči pracovní/zahřívací sérii '+(i+1)+'.');const weight=s.weight;if(weight!==undefined&&weight!==null&&!(typeof weight==='number'&&Number.isFinite(weight)&&weight>=0&&weight<=5000))throw Error(ex.name+': neplatná váha.');
// P8: keep the full prescription (RPE/RIR, rest, techniques, role, back-off factor, tempo)
const rpe=numOrNull(s.rpe);const rirRaw=Array.isArray(s.rir)?s.rir:(numOrNull(s.rir)!==null?[numOrNull(s.rir),numOrNull(s.rir)]:null);const rir=rirRaw&&rirRaw.every(v=>numOrNull(v)!==null&&numOrNull(v)>=0&&numOrNull(v)<=10)?[Math.min(...rirRaw.map(Number)),Math.max(...rirRaw.map(Number))]:null;
const restRaw=numOrNull(s.restSeconds)??numOrNull(ex.restSeconds);const factor=backoffFactorOf(s,ex);
return{repsMin:lo,repsMax:hi,openEnded:int(lo)&&openEnded,kind:s.kind,...weight==null?{}:{weight},notes:clean(s.notes),repsText:clean(s.repsText),...restRaw!==null&&restRaw>0?{restSeconds:restRaw}:{},...rpe!==null&&rpe>0&&rpe<=10?{rpe}:{},...rir?{rir}:{},...factor!==null?{weightFromTopSetFactor:factor}:{},...clean(s.tempo)?{tempo:clean(s.tempo).slice(0,24)}:{},...numOrNull(s.percent1RM)!==null?{percent1RM:numOrNull(s.percent1RM)}:{},...techniques.length?{techniques}:{},...s.clusterGroup!=null?{clusterGroup:s.clusterGroup}:{},...typeof s.restPause==='object'&&s.restPause?{restPause:s.restPause}:{},...s.role?{role:s.role}:{},...s.backoff===true?{backoff:true}:{}};});
let wi=0;for(const row of mapped){if(row.kind!=='working')continue;const role=roleOf(row,ex,wi++);if(role)row.role=role;}
// A back-off row implies the first working row is the top set.
const firstWork=mapped.find(r=>r.kind==='working');if(firstWork&&!firstWork.role&&mapped.some(r=>r.role==='backoff'))firstWork.role='top';
return mapped;}
function configurationKey(e){const base=[e.id,e.sets??0,e.reps??0,e.repsMin??null,e.weight??0,e.inc??0,e.prog??null,e.warmup??null,e.restSec??null,e.note??''];const extra=[e.pyramid||null,e.pyramidRest||null,e.pyramidWeight||null,e.intensifier||null,e.backoff||false,e.sg||null];return hash(JSON.stringify(extra.some(x=>x!==null&&x!==false)?[...base,...extra]:base));}
function formatReps(row){const lo=row?.repsMin,hi=row?.repsMax,text=clean(row?.repsText);const openEnded=hi==null&&int(lo)&&(row.openEnded===true||new RegExp('^'+lo+'\\s*\\+').test(text));const num=n=>n==null?'':(Number.isInteger(n)?String(n):String(n).replace(/\.0$/,''));if(int(lo)&&openEnded)return num(lo)+'+';if(int(lo)&&int(hi))return lo===hi?num(lo):num(lo)+'–'+num(hi);if(int(lo)&&hi==null)return num(lo);if(text&&text.length<=16&&/\d/.test(text)&&!/^podle |^dle /i.test(text))return text.replace(/-/g,'–');return null;}
function techTags(ex){const raw=ex?.techniques!=null?ex.techniques:ex?.technique;const list=(Array.isArray(raw)?raw:raw?[raw]:[]).map(s=>clean(s)).filter(Boolean);const map={'protažení / délková pozice':'protažení','částečná opakování':'částečná','shazovaná série':'shazovaná','vynucená opakování':'vynucená','gigantická série':'gigantická','superserie':'supersérie','cluster':'minisérie'};const out=[];for(const t of list){const v=map[t]||t;if(!out.includes(v))out.push(v);}return out;}
function groupScheme(rows,warmup){if(!rows?.length)return '';const groups=[];for(const row of rows){const label=formatReps(row);const last=groups.at(-1);if(last&&last.label===label)last.n++;else groups.push({label,n:1});}return groups.map(g=>{if(warmup)return g.label?g.n+'× zahř. '+g.label:g.n+'× zahř.';return g.label?g.n+'× '+g.label:g.n+'×';}).join(' + ');}
function schemeLine(ex,rows){rows=rows||ex.sets||[];const warm=rows.filter(r=>r.kind==='warmup'),work=rows.filter(r=>r.kind==='working'),body=work.length?work:rows.filter(r=>r.kind!=='warmup');const parts=[];if(warm.length)parts.push(groupScheme(warm,true));if(body.length){const noReps=body.every(r=>!formatReps(r));const clusterish=techTags(ex).includes('minisérie')||ex.technique==='cluster'||body.some(r=>/miniséri|mini-séri/i.test(r.repsText||''));parts.push(noReps&&clusterish?body.length+'× minisérie':groupScheme(body,false));}return parts.filter(Boolean).join(' + ');}
function rpeBit(ex,rows){rows=rows||ex.sets||[];const work=rows.filter(r=>r.kind!=='warmup');const nums=[];for(const r of work){if(Number.isFinite(r.rpe))nums.push(Number(r.rpe));}if(!nums.length&&Number.isFinite(ex.rpe))nums.push(Number(ex.rpe));const fmt=n=>Number.isInteger(n)?String(n):String(n).replace(/\.0$/,'');if(nums.length){const lo=Math.min(...nums),hi=Math.max(...nums);return lo===hi?'RPE '+fmt(lo):'RPE '+fmt(lo)+'–'+fmt(hi);}const tags=[].concat(ex.sourceRpe||[]).map(x=>String(x).trim()).filter(Boolean).filter((t,i,a)=>a.indexOf(t)===i);return tags.length?(tags.length===1?'RPE '+tags[0]:'RPE '+tags.join('/')):'';}
function restBit(ex,rows){rows=rows||ex.sets||[];const work=rows.filter(r=>r.kind==='working');const src=work.length?work:rows.filter(r=>r.kind!=='warmup');const vals=[];for(const r of src){if(Number.isFinite(r.restSeconds)&&r.restSeconds>0)vals.push(Number(r.restSeconds));}if(!vals.length&&Number.isFinite(ex.restSeconds)&&ex.restSeconds>0)vals.push(Number(ex.restSeconds));if(!vals.length)return '';const uniq=[...new Set(vals)];const fmt=s=>s%60===0?(s/60)+' min':s+' s';if(uniq.length===1)return 'pauza '+fmt(uniq[0]);if(uniq.length===2)return 'pauza '+fmt(uniq[0])+' / '+fmt(uniq[1]);return '';}
function compactLine1(ex,rows){rows=rows||ex.sets||[];const scheme=schemeLine(ex,rows);const bits=[scheme,rpeBit(ex,rows),restBit(ex,rows)];for(const tag of techTags(ex))if(tag&&!scheme.includes(tag))bits.push(tag);return bits.filter(Boolean).join(' · ');}
function exerciseOwnedNotes(e,session){const parts=[];const own=clean(e.notes);if(own)parts.push(own);for(const x of e.sets||[]){const n=clean(x.notes);if(n&&n!==own&&!parts.includes(n))parts.push(n);}let text=parts.join('\n\n');for(const c of [session?.notes,session?.weekNotes].map(clean).filter(Boolean)){if(c&&text.includes(c))text=text.split(c).join('\n');}return text.replace(/\n{3,}/g,'\n\n').trim();}
function lookupShortNote(p,s,i,e){const pack=p?.shortNotes||{};const keys=[s.id+':'+i,s.id+'|'+(e.originalName||e.name)];for(const k of keys){const v=pack[k];const n=typeof v==='string'?v:v&&v.note;if(n&&clean(n))return clean(n);}return '';}
function cardNote(p,s,i,e,rows){return lookupShortNote(p,s,i,e)||compactLine1(e,rows);}

function prepare(S,p,sid,drafts={},library=[]){validate(p);if(guideOnly(p))throw Error('Tento dokument je průvodce, nikoli sestavený trénink.');const s=resolveSession(p,sid);if(!s||!s.exercises.length)throw Error('Trénink neobsahuje cviky.');const run=activeRun(S,p)||activeRun({pdfPrograms:install(S,p)},p),known=run?.sessionRoutineIds?.[sid],rid=known||key(p.id,sid+(run?.legacy?'':'|'+run.id)),custom=[],ex=[],prescriptions={},hybridExercise={};
// Superset groups only count when shared by 2+ exercises in this session.
const groupCounts={};for(const e of s.exercises){const g=supersetGroupOf(e);if(g)groupCounts[g]=(groupCounts[g]||0)+1;}
const usedIds=new Map();
for(const [i,e]of s.exercises.entries()){const d=drafts[i]||{},rows=checkedRows(e,d);if(e.reviewRequired&&!d.confirmed)throw Error(e.name+': potvrď kontrolu předpisu.');let match;if(Object.prototype.hasOwnProperty.call(d,'exerciseId')&&d.exerciseId!==undefined)match=d.exerciseId?(library||[]).find(x=>x.id===d.exerciseId):null;else if(e.libraryId)match=libraryById(library,e.libraryId)||exactExercise(e,library);else{const aliasId=S?.pdfPrograms?.exerciseAliases?.[aliasKey(e.originalName||e.name)];match=(aliasId?libraryById(library,aliasId):null)||exactExercise(e,library);}if(d.exerciseId&&!match)throw Error('Zvolený cvik již není v knihovně.');
let baseId=match?.id||'pdf-ex-'+hash(norm(e.originalName||e.name));
// P4: a repeated exercise in one session is allowed; later instances get their
// own custom-exercise clone so prescriptions/history stay unambiguous.
const seen=(usedIds.get(baseId)||0)+1;usedIds.set(baseId,seen);
let id=baseId;
const existingCustom=(S.customEx||[]).find(x=>x.id===id);
if(seen>1){id=baseId+'-i'+seen;if(!custom.some(x=>x.id===id)&&!(S.customEx||[]).some(x=>x.id===id))custom.push(classifyInto({id,n:e.name,originalName:e.originalName||e.name,bp:match?.bp||'unknown',tg:match?.tg||'unknown',eq:match?.eq||'unknown',custom:true,pdfInstanceOf:baseId},e.originalName||e.name));}
else if(!match&&!custom.some(x=>x.id===id)&&!existingCustom)custom.push(classifyInto({id,n:e.name,originalName:e.originalName||e.name,bp:'unknown',tg:'unknown',eq:'unknown',custom:true},e.originalName||e.name));
else if(existingCustom&&existingCustom.pdfUnclassified&&!custom.some(x=>x.id===id)){const up=classifyInto(copy(existingCustom),existingCustom.originalName||existingCustom.n||e.name);if(!up.pdfUnclassified||up.bp!=='unknown'||up.eq!=='unknown')custom.push({...up,pdfUpgraded:true});}
const pages=(e.sourcePages||s.sourcePages||[]).join(', '),short=cardNote(p,s,i,e,rows),ownNotes=exerciseOwnedNotes(e,s);const work=rows.filter(x=>x.kind==='working');if(!work.length)throw Error(e.name+': je potřeba alespoň jedna pracovní série.');
const topRow=work.find(r=>r.role==='top')||work[0];
const backoffRows=work.filter(r=>r.role==='backoff');
const backoffFactor=backoffRows.map(r=>r.weightFromTopSetFactor).find(f=>f!=null)??backoffFactorOf(topRow,e);
const rp=restPauseOf(e,rows),cluster=rp?null:clusterOf(e,rows),drop=dropsetOf(e,rows);
const restSec=work.find(r=>r.restSeconds)?.restSeconds??rows.find(r=>r.restSeconds)?.restSeconds;
const config={id,sets:work.length,reps:topRow.repsMax??topRow.repsMin??0,repsMin:topRow.repsMin,...restSec?{restSec}:{},prog:'off',inc:0,warmup:'none',...(short?{note:short}:{}),...(topRow.weight??work.find(r=>r.weight!=null)?.weight)==null?{}:{weight:topRow.weight??work.find(r=>r.weight!=null).weight}};
// Native per-set prescription: pyramid (reps per set) + parallel rest/weight arrays.
const differs=work.length>1&&(new Set(work.map(r=>r.repsMax??r.repsMin)).size>1||new Set(work.map(r=>r.weight??null)).size>1||new Set(work.map(r=>r.restSeconds??null)).size>1);
if(differs&&!rp){config.pyramid=work.map(r=>r.openEnded?'max':(r.repsMax??r.repsMin??0));if(work.every(r=>r.restSeconds))config.pyramidRest=work.map(r=>r.restSeconds);if(work.every(r=>r.weight!=null))config.pyramidWeight=work.map(r=>r.weight);}
if(rp)config.intensifier={type:'restpause',totalReps:rp.totalReps,restSec:rp.microRestSec};
else if(drop)config.intensifier={type:'dropset',count:drop.count,pct:drop.pct};
if(backoffRows.length)config.backoff=true;
const sg=supersetGroupOf(e);if(sg&&groupCounts[sg]>=2)config.sg=String(sg);
ex.push(config);
prescriptions[id]={name:e.name,rows,notes:ownNotes,shortNote:short||null,style:e.style||p.style||null,instruction:e.instruction||null,progression:e.progression||null,oneRMKg:e.oneRMKg??null,phase:e.phase||null,sourcePages:e.sourcePages||[],reviewed:!!d.confirmed||!e.reviewRequired,techniques:techList(e),...rp?{restPause:rp}:{},...cluster?{cluster}:{},...drop?{dropSet:drop}:{},...backoffFactor!=null?{backoffFactor}:{},...config.sg?{supersetGroup:config.sg}:{},...seen>1?{instance:seen,instanceOf:baseId}:{}};
const meta=hybridMetaFor(e,rows,S,id,baseId);if(meta)hybridExercise[id]=meta;}
const pdfSwaps={};ex.forEach((config,i)=>{const originName=prescriptions[config.id]?.name;const sw=exerciseSwapFor(S,p.id,s.title,i,originName);if(sw&&sw.newId!==config.id){pdfSwaps[sw.newId]={originId:config.id,originName:sw.originName||originName,newName:sw.newName||'',index:i};config.id=sw.newId;}});
return{routine:{id:rid,name:appearance(S,'routine',rid).name||(appearance(S,'plan',p.id).name||p.title)+' · '+s.weekLabel+' · '+s.title,emoji:'📄',prog:'off',excludeFromProgression:isDeloadWeek(s.weekLabel,s.weekNotes),ex,hybrid:{version:1,sourceKey:'pdf-program',importedAt:Date.now(),style:p.style||null,rules:{...HYBRID_RULES}},hybridExercise,pdf:{planId:p.id,style:p.style||null,styleConfidence:p.styleConfidence??null,planDataVersion:p.dataVersion||1,runId:run.id,sessionId:s.id,week:s.week,weekNotes:s.weekNotes||'',title:s.title,sourceFile:p.sourceFile,sourcePages:s.sourcePages||[],notes:s.notes||'',prescriptions,nativeRoutineSignature:'off|'+isDeloadWeek(s.weekLabel,s.weekNotes),nativeSignatures:Object.fromEntries(ex.map(e=>[e.id,configurationKey(e)])),swaps:pdfSwaps}},custom,session:s};}
function applyPrepared(S,p,prepared,now=Date.now()){const out={pdfPrograms:install(S,p,now),routines:copy(S.routines||[]),customEx:copy(S.customEx||[])};const old=out.routines.findIndex(r=>r.id===prepared.routine.id);if(old<0)out.routines.push(copy(prepared.routine));else{if(out.routines[old].pdf?.planId!==p.id||out.routines[old].pdf?.sessionId!==prepared.session.id)throw Error('Kolize identifikátoru tréninku.');out.routines[old]=copy(prepared.routine);}for(const e of prepared.custom){const ix=out.customEx.findIndex(x=>x.id===e.id);if(ix<0)out.customEx.push(copy(e));else if(e.pdfUpgraded){out.customEx[ix]={...out.customEx[ix],bp:e.bp,tg:e.tg,eq:e.eq,pdfUnclassified:e.pdfUnclassified};}}const entry=out.pdfPrograms.installed[p.id],run=entry.runs.find(r=>r.id===prepared.routine.pdf.runId);if(!run)throw Error('Běh plánu se změnil. Připravte trénink znovu.');run.sessionRoutineIds[prepared.session.id]=prepared.routine.id;entry.sessionRoutineIds=entry.runs.find(r=>r.id===entry.activeRunId).sessionRoutineIds;return out;}
// Per-set rest length for the native rest timer. The bundle reads
// set.restSec before target/config rest, so plan rows carry their exact
// pause: RP main set and non-final mini-sets end with the micro-pause,
// the last mini-set and normal sets with the full prescribed rest.
// Returns null when the prescription says nothing (native default then
// applies: target rest / global restSec, warm-up logic for warm-ups).
function restSecForSet({kind,restSeconds,microRestSec,clusterRestSec,fullRestSec,isLastMini}={}){
 const pos=v=>{const n=numOrNull(v);return n!==null&&n>0?Math.round(n):null;};
 if(kind==='warmup')return pos(restSeconds);
 if(kind==='rp-main')return pos(microRestSec)??pos(restSeconds)??pos(fullRestSec);
 if(kind==='rp-mini')return isLastMini?(pos(fullRestSec)??pos(restSeconds)):pos(microRestSec);
 if(kind==='cluster-main')return pos(clusterRestSec)??pos(restSeconds)??pos(fullRestSec);
 return pos(restSeconds);
}
// Historie cviku napříč týdny/běhy/opětovným importem: stejný cvik může mít
// jiné id (knihovní match vs pdf-ex hash, nový běh plánu), proto se páruje
// i podle normalizovaného názvu (bez diakritiky), aliasů a originalName.
function historyNameKeys(S,id,extra){const keys=new Set();const add=v=>{const n=norm(v||'');if(n)keys.add(n);};(extra||[]).forEach(add);add(S?.exAliases?.[id]);for(const c of S?.customEx||[])if(c&&c.id===id){add(c.n);add(c.name);add(c.originalName);(c.aliases||[]).forEach(add);}for(const r of S?.routines||[]){const p=r?.pdf?.prescriptions?.[id];if(p)add(p.name);}for(const [name,aid]of Object.entries(S?.pdfPrograms?.exerciseAliases||{}))if(aid===id)add(name);const cat=globalThis.OpenGymCatalog;const ce=cat&&(cat[id]||Object.values(cat).find(x=>x&&x.id===id));if(ce){add(ce.n);add(ce.name);(ce.aliases||[]).forEach(add);}return keys;}
function entryMatchesHistory(S,e,id,keys){if(!e)return false;if(e.id===id)return true;if(!keys||!keys.size)return false;for(const k of historyNameKeys(S,e.id,[e.name,e.originalName,e.n]))if(keys.has(k))return true;return false;}
function activeRows(S,entry,routine,opts){const prescriptionId=opts?.prescriptionId||entry.id;const p=routine?.pdf?.prescriptions?.[prescriptionId];if(!p)return null;if(routine.pdf.nativeRoutineSignature&&routine.pdf.nativeRoutineSignature!==String(routine.prog)+'|'+String(routine.excludeFromProgression))return null;const config=(routine.ex||[]).find(e=>e.id===prescriptionId),signature=routine.pdf.nativeSignatures?.[prescriptionId];if(signature&&signature!==configurationKey(config||{}))return null;const stamp=w=>{const d=Date.parse(String(w.d||'')+'T12:00:00');return Number.isFinite(w.end)?w.end:Number.isFinite(w.start)?w.start:Number.isFinite(d)?d:0;};const workouts=(S.workouts||[]).filter(w=>w&&w.id!==S.active?.id&&Array.isArray(w.entries)).slice().sort((a,b)=>stamp(b)-stamp(a)||String(b.id||'').localeCompare(String(a.id||'')));
// Repeated-exercise instances share history with their base exercise.
// After a swap the entry exercise's own history wins (weights follow the
// substitute), the origin exercise is only a fallback.
const isSwap=prescriptionId!==entry.id;
const historyIds=isSwap?[entry.id]:[entry.id,prescriptionId,...(p.instanceOf?[p.instanceOf]:[])];
// Napříč běhy/týdny/opětovným importem: nejnovější trénink téhož cviku,
// párování podle id i normalizovaného názvu (po swapu jen náhrada).
const targetKeys=historyNameKeys(S,entry.id,isSwap?[]:[p.name]);
let historical=[];
for(const w of workouts){const byId=w.entries.filter(e=>historyIds.includes(e.id));const cand=byId.length?byId:w.entries.filter(e=>entryMatchesHistory(S,e,entry.id,targetKeys));const found=cand.flatMap(e=>e.sets||[]).filter(s=>setDone(s));if(found.length){historical=found;break;}}
const isWarm=s=>s.warmup===true||s.phase==='warmup',work=historical.filter(s=>!isWarm(s)&&!s.rpMini),warm=historical.filter(isWarm),nativeWork=(entry.sets||[]).filter(s=>!isWarm(s)&&!s.rpMini),nativeWarm=(entry.sets||[]).filter(isWarm);let wi=0,wu=0;
const exLike={techniques:p.techniques||[],notes:p.notes,restPause:p.restPause,cluster:p.cluster,dropSet:p.dropSet};
const rp=p.restPause||restPauseOf(exLike,p.rows),cluster=rp?null:(p.cluster||clusterOf(exLike,p.rows));
const lastWorkIdx=p.rows.map(x=>x.kind).lastIndexOf('working');
// Full (post-set) rest from the prescription: last working row first, then
// any working row, then the native config. Null -> native default applies.
let fullRest=null;
for(const cand of [p.rows[lastWorkIdx]?.restSeconds,p.rows.find(x=>x.kind==='working'&&numOrNull(x.restSeconds)>0)?.restSeconds,config?.restSec]){const n=numOrNull(cand);if(n!==null&&n>0){fullRest=n;break;}}
const topIdx=p.rows.findIndex(r=>r.role==='top');
const firstWorkIdx=p.rows.findIndex(r=>r.kind==='working');
const topRowIdx=topIdx>=0?topIdx:firstWorkIdx;
const valid=s=>Number.isFinite(s?.w)&&s.w>=0?s.w:undefined;
const unit=S.unit||'kg';
const meta=(opts&&opts.metaOverride)||routine.hybridExercise?.[entry.id]||(isSwap?null:routine.hybridExercise?.[prescriptionId])||null;
const toDisp=kg=>{const n=numOrNull(kg);return n===null?null:Math.round(n*(unit==='lb'?1/0.45359237:1)*1000)/1000;};
const metaTopW=meta&&numOrNull(meta.topWeight)>0?toDisp(meta.topWeight):null;
const metaBackW=meta&&numOrNull(meta.backoffWeight)>0?toDisp(meta.backoffWeight):null;
// Resolve the top weight first so back-off rows can be computed from the plan factor.
// Hybrid meta is the source of truth for next weights (updated after each workout).
const topOld=work[0];
const topW=metaTopW??(isSwap?valid(topOld):p.rows[topRowIdx]?.weight??valid(topOld))??0;
const built=p.rows.map((r,i)=>{const idx=r.kind==='warmup'?wu++:wi++,old=(r.kind==='warmup'?warm:work)[idx],native=(r.kind==='warmup'?nativeWarm:nativeWork)[idx],reps=r.repsMax??r.repsMin;
const factor=r.weightFromTopSetFactor??p.backoffFactor??null;
let w=isSwap?(valid(old)??''):r.weight??valid(old)??0;
if(r.kind==='working'&&meta){
 if(String(meta.mode).toUpperCase()==='DOUBLE'){const mw=toDisp(meta.sets?.[idx]?.weightKg);if(mw!==null&&mw>0)w=mw;}
 else if(r.role==='top'&&metaTopW!==null)w=metaTopW;
 else if(r.role==='backoff'&&metaBackW!==null&&r.weight==null)w=metaBackW;
}
// Plan-faithful back-off: factor from the prescription wins over last time's weight.
if(r.role==='backoff'&&factor!=null&&topW>0&&r.weight==null&&!(meta&&metaBackW!==null))w=roundWeight(topW*factor,unit,topW);
// F6: reps stay empty; the target lives in pdfRepsMin/Max, so merely checking
// a set can never fake reaching the target. Weight may be prefilled.
const base={w,r:'',done:false,pdfRow:i,pdfRepsMin:r.repsMin,pdfRepsMax:r.repsMax,pdfOpenEnded:r.openEnded===true,...r.role?{pdfRole:r.role}:{},...factor!=null&&r.role==='backoff'?{pdfFactor:factor}:{},...r.restSeconds?{pdfRestSec:r.restSeconds}:{},...r.rpe!=null?{pdfRpe:r.rpe}:{},...r.rir?{pdfRir:r.rir}:{},...r.kind==='warmup'?{phase:'warmup',warmup:true}:{}};
if(native?.sides){base.sides={};for(const side of['L','R'])base.sides[side]={w:isSwap?(valid(old?.sides?.[side])??w):r.weight??valid(old?.sides?.[side])??w,r:'',done:false};}
if(i===lastWorkIdx&&rp){base.rp=copy(rp.blocks);base.bursts=copy(rp.blocks);base.miniSets=copy(rp.blocks);base.intensifier={type:'restpause',totalReps:rp.totalReps,restSec:rp.microRestSec};base.restPauseCount=rp.count;}
else if(i===lastWorkIdx&&cluster){base.rp=copy(cluster.blocks);base.bursts=copy(cluster.blocks);base.miniSets=copy(cluster.blocks);base.clusterCount=cluster.count;}
// Per-set rest for the native timer (bundle reads set.restSec first):
// RP main set -> micro-pause, normal sets -> prescribed rest, warm-ups ->
// prescribed warm-up rest only (otherwise the native warm-up logic decides).
const rowRest=restSecForSet({kind:r.kind==='warmup'?'warmup':(i===lastWorkIdx&&rp)?'rp-main':(i===lastWorkIdx&&cluster)?'cluster-main':'working',restSeconds:r.restSeconds,microRestSec:rp?.microRestSec,clusterRestSec:cluster?.restSec,fullRestSec:fullRest});
if(rowRest!==null)base.restSec=rowRest;
return base;});
// Visible rest-pause mini-rows: the last working set expands into the main
// row plus one explicit mini-row per RP block, so the prescription is on
// screen from the start instead of hidden behind the native timer.
if(rp){
 const mainIdx=built.map((b,i)=>b.pdfRow===lastWorkIdx?i:-1).find(i=>i>=0);
 if(mainIdx>=0){
  const main=built[mainIdx];
  const minis=rp.blocks.map((block,k)=>{
   // Mini-rows except the last end with the micro-pause; after the last
   // mini-set the full prescribed rest applies.
   const miniRest=restSecForSet({kind:'rp-mini',microRestSec:rp.microRestSec,fullRestSec:fullRest,isLastMini:k===rp.blocks.length-1});
   const mini={w:main.w>0?main.w:'',r:'',done:false,rpMini:true,rpOf:mainIdx,rpIndex:k+1,pdfRole:'restpause',pdfRow:main.pdfRow,targetReps:block.r,pdfRepsMin:block.r,pdfRepsMax:block.r,...miniRest!==null?{restSec:miniRest}:{},pdfRestSec:miniRest??rp.microRestSec};
   if(main.sides){mini.sides={};for(const side of['L','R'])mini.sides[side]={w:main.sides[side]?.w>0?main.sides[side].w:'',r:'',done:false};}
   return mini;
  });
  built.splice(mainIdx+1,0,...minis);
 }
}
// RepApex 3.8.0: drop set jako podřádky poslední pracovní série (stejná cesta jako RP
// mini-řádky: rpMini → mimo progresi a objem hlavní série; navíc dropMini pro popisky).
// Mezi drop sety se neodpočívá (5 s na přehození váhy), plná pauza až po posledním.
else if(!cluster){
 const drop=p.dropSet||dropsetOf(exLike,p.rows);
 const mainIdx=drop?built.map((b,i)=>b.pdfRow===lastWorkIdx&&!b.warmup?i:-1).find(i=>i>=0):-1;
 if(drop&&mainIdx>=0){
  const main=built[mainIdx];
  const full=numOrNull(main.restSec)??numOrNull(main.pdfRestSec)??fullRest;
  main.restSec=5;main.dropSetMain=true;
  const f=1-drop.pct/100;
  const minis=Array.from({length:drop.count},(_,k)=>{
   const isLast=k===drop.count-1;
   const st=unit==='lb'?5:2.5,w=numOrNull(main.w)>0?Math.max(st,Math.round(main.w*Math.pow(f,k+1)/st)*st):'';
   const rest=isLast?(full??90):5;
   const mini={w:w>0?w:'',r:'',done:false,rpMini:true,dropMini:true,rpOf:mainIdx,rpIndex:k+1,dropIndex:k+1,dropPct:drop.pct,pdfRole:'dropset',pdfRow:main.pdfRow,pdfRepsMin:null,pdfRepsMax:null,pdfOpenEnded:true,restSec:rest,pdfRestSec:rest};
   if(w>0)mini._dropSyncedW=w;
   if(main.sides){mini.sides={};for(const side of['L','R'])mini.sides[side]={w:mini.w,r:'',done:false};}
   return mini;
  });
  built.splice(mainIdx+1,0,...minis);
 }
}
return built;}
/* Přidaná rest-pause (v1.4.82): tlačítko „+ Minisérie“ i nabídka
 * série v bundlu přidávají generický burst do set.clusters a jeho
 * opakování rovnou přičtou k hlavní sérii. Takový řádek nemá váhu,
 * fajfku, cíl ani mikro-pauzu a hybridní agregace ho nevidí. Tady se
 * každý cluster převede na plnohodnotný RP mini-řádek ve stejném
 * tvaru, jaký vyrábí activeRows (rpMini, rpOf, rpIndex,
 * pdfRole:'restpause', targetReps, restSec), vložený za existující
 * minisérie rodiče: fialový proužek, cíl + pauza, časovač po
 * dokončení, započítání do hlavní série i progrese pak jedou
 * stejnou cestou jako u předvyplněných RP řádků z plánu.
 * - opakování clusteru se odečtou z řádku, kam je bundle přičetl
 *   (hlavní série, případně mini-řádek, pod kterým uživatel klikl),
 *   nový mini-řádek začíná s prázdným r a cílem z návrhu bundlu,
 * - pauzy drží sémantiku activeRows: neposlední mini končí
 *   mikro-pauzou, poslední plnou pauzou; přidáním další minisérie se
 *   plná pauza přesune na nový poslední řádek a předchozí poslední
 *   dostane mikro-pauzu (časovač po něm tedy odpočítá mikro-pauzu
 *   před novou minisérií),
 * - rpOf ostatních mini-řádků se přepočítá podle posunu indexů.
 * Vrací nové pole sets, nebo null, když není co převádět. Čistá
 * funkce: vstup nemění. */
function convertAddedRpClusters(sets){
 const list=Array.isArray(sets)?sets:[];
 const clustersOf=s=>{
  if(!s||typeof s!=='object')return null;
  if(Array.isArray(s.clusters)&&s.clusters.length)return{main:s.clusters};
  if(s.sides&&(Array.isArray(s.sides.L?.clusters)&&s.sides.L.clusters.length
   ||Array.isArray(s.sides.R?.clusters)&&s.sides.R.clusters.length)){
   return{L:s.sides.L?.clusters||[],R:s.sides.R?.clusters||[]};
  }
  return null;
 };
 if(!list.some(s=>clustersOf(s)))return null;
 const out=list.map(s=>copy(s));
 const parentIdxOf=i=>{
  const s=out[i];
  if(s&&s.rpMini){
   if(Number.isInteger(s.rpOf)&&out[s.rpOf]&&!out[s.rpOf].rpMini)return s.rpOf;
   for(let j=i-1;j>=0;j--)if(out[j]&&!out[j].rpMini&&!out[j].warmup&&out[j].phase!=='warmup')return j;
  }
  return i;
 };
 const minisOf=p=>out.map((s,i)=>i).filter(i=>out[i]&&out[i].rpMini&&parentIdxOf(i)===p);
 const subtract=(holder,sum)=>{
  const cur=numOrNull(holder&&holder.r);
  if(cur!==null&&sum>0)holder.r=Math.max(0,cur-sum);
 };
 // Zpracuj od konce, ať vkládání neposouvá indexy čekajících clusterů.
 for(let i=out.length-1;i>=0;i--){
  const found=clustersOf(out[i]);
  if(!found)continue;
  const host=out[i];
  const p=parentIdxOf(i);
  const parent=out[p];
  const existing=minisOf(p);
  const lastMini=existing.length?out[existing[existing.length-1]]:null;
  const blocks=Array.isArray(parent.rp)&&parent.rp.length?parent.rp
   :Array.isArray(parent.bursts)&&parent.bursts.length?parent.bursts:null;
  const micro=numOrNull(found.main?.[0]?.restSec)
   ??numOrNull(found.L?.[0]?.restSec)??numOrNull(found.R?.[0]?.restSec)
   ??numOrNull(parent.intensifier?.restSec)
   ??numOrNull(lastMini&&existing.length>1?lastMini.restSec:null)??15;
  // Plná pauza po poslední minisérii: dosud ji nesl poslední mini,
  // jinak hlavní série (u plánové RP hlavní série nese mikro-pauzu
  // a plnou poslední mini; u rovné série plnou nese hlavní).
  const full=numOrNull(lastMini?.restSec)>micro?numOrNull(lastMini.restSec)
   :numOrNull(parent.restSec)>micro?numOrNull(parent.restSec):micro;
  const prevTarget=numOrNull(lastMini?.targetReps)??numOrNull(lastMini?.pdfRepsMax);
  const count=Math.max(found.main?found.main.length:0,found.L?found.L.length:0,found.R?found.R.length:0);
  const newMinis=[];
  for(let k=0;k<count;k++){
   const rawTarget=numOrNull(found.main?.[k]?.r)
    ??numOrNull(found.L?.[k]?.r)??numOrNull(found.R?.[k]?.r);
   let target=rawTarget!==null&&rawTarget>0?Math.round(rawTarget):(prevTarget||2);
   if(prevTarget!==null&&prevTarget>0)target=Math.min(target,prevTarget);
   target=Math.min(20,Math.max(1,target));
   const isLast=k===count-1;
   const rest=isLast?full:micro;
   const mini={w:numOrNull(parent.w)>0?parent.w:'',r:'',done:false,
    rpMini:true,rpOf:p,rpIndex:existing.length+k+1,pdfRole:'restpause',
    ...(parent.pdfRow!=null?{pdfRow:parent.pdfRow}:{}),
    targetReps:target,pdfRepsMin:target,pdfRepsMax:target,
    restSec:rest,pdfRestSec:rest};
   if(parent.sides){
    mini.sides={};
    for(const side of['L','R']){
     const pw=numOrNull(parent.sides[side]?.w);
     mini.sides[side]={w:pw!==null&&pw>0?parent.sides[side].w:'',r:'',done:false};
    }
   }
   newMinis.push(mini);
  }
  // Odečti opakování, která bundle přičetl k hostitelskému řádku.
  if(found.main)subtract(host,found.main.reduce((n,c)=>n+(numOrNull(c?.r)||0),0));
  else for(const side of['L','R']){
   if(host.sides?.[side])subtract(host.sides[side],(found[side]||[]).reduce((n,c)=>n+(numOrNull(c?.r)||0),0));
  }
  delete host.clusters;
  if(host.sides)for(const side of['L','R'])if(host.sides[side])delete host.sides[side].clusters;
  if(host.type==='restpause')delete host.type;
  if(host.sides)for(const side of['L','R'])if(host.sides[side]?.type==='restpause')delete host.sides[side].type;
  // Předchozí poslední mini už není poslední: mikro-pauza.
  if(lastMini){lastMini.restSec=micro;lastMini.pdfRestSec=micro;}
  // Hlavní série končí mikro-pauzou před první minisérií.
  parent.restSec=micro;
  if(!parent.intensifier||parent.intensifier.type==='restpause'){
   const mainTarget=numOrNull(parent.pdfRepsMax)??numOrNull(parent.targetReps);
   const miniTargets=[...existing.map(j=>numOrNull(out[j].targetReps)||0),
    ...newMinis.map(m=>m.targetReps)];
   parent.intensifier={type:'restpause',
    totalReps:(mainTarget||0)+miniTargets.reduce((n,x)=>n+x,0)||undefined,
    restSec:micro};
   if(parent.intensifier.totalReps===undefined)delete parent.intensifier.totalReps;
  }
  const allBlocks=[...(blocks?copy(blocks):existing.map(j=>({
    r:numOrNull(out[j].targetReps)||2,restSec:micro}))),
   ...newMinis.map(m=>({r:m.targetReps,restSec:micro}))];
  parent.rp=copy(allBlocks);parent.bursts=copy(allBlocks);parent.miniSets=copy(allBlocks);
  parent.restPauseCount=existing.length+newMinis.length;
  const insertAt=existing.length?existing[existing.length-1]+1:p+1;
  out.splice(insertAt,0,...newMinis);
 }
 // Přepočet rpOf po posunu indexů: rodič mini-řádku je nejbližší
 // předchozí ne-mini řádek se stejným pdfRow, jinak předchozí rodič.
 for(let i=0;i<out.length;i++){
  const s=out[i];
  if(!s||!s.rpMini)continue;
  let p=-1;
  for(let j=i-1;j>=0;j--){
   const c=out[j];
   if(c&&!c.rpMini&&!c.warmup&&c.phase!=='warmup'
    &&(s.pdfRow==null||c.pdfRow==null||c.pdfRow===s.pdfRow)){p=j;break;}
  }
  if(p>=0)s.rpOf=p;
 }
 return out;
}
const glossary=[['Supersérie','Dva nebo více cviků za sebou. Pauzy a počet kol určují poznámky konkrétního plánu.'],['Shazovaná série','Po části série sniž váhu a pokračuj podle předepsaného postupu. Jednotlivé části automaticky nepočítáme jako nové pracovní série.'],['Rest-pause','Krátká pauza uvnitř série a další opakování se stejnou váhou. Počet částí i délku pauzy určuje plán.'],['Vynucená opakování','Opakování s dopomocí po vyčerpání vlastních opakování, pouze je-li výslovně předepsáno.'],['RIR / RPE','RIR je počet opakování v rezervě. RPE přibližně 10 minus RIR; rozhodující je technicky správné provedení.'],['Tempo','Čísla určují délku fází pohybu v sekundách; přesné pořadí fází ověř v úvodu zdrojového plánu.']];
// Rows schema: bump when activeRows output structure changes so prepared
// workouts regenerate their rows (preserving entered values via overlay).
const ROWS_SCHEMA=4;
function rowsStamp(routine){return 'v'+(routine?.pdf?.planDataVersion||0)+':r'+ROWS_SCHEMA;}
// Overlay previously entered values (weight/reps/done/sides) onto freshly
// generated rows, matched by prescription row + mini index. With
// opts.doneOnly only completed sets carry over: used for bundle-created swap
// entries, whose config-sheet values (3x10, rest 90 s) must never leak into
// the regenerated prescription rows.
function overlayRows(oldSets,newRows,opts){const doneOnly=opts?.doneOnly===true;
 const keyOf=s=>{const warm=s?.warmup===true||s?.phase==='warmup';return (s?.pdfRow!=null?s.pdfRow:'x')+'|'+(s?.rpMini?('rp'+(s.rpIndex||'')):'main')+'|'+(warm?'w':'x');};
 const byKey=new Map();const seq={w:[],x:[],rp:[]};
 for(const s of oldSets||[]){if(!s)continue;const k=keyOf(s);if(!byKey.has(k))byKey.set(k,s);if(s.rpMini)seq.rp.push(s);else seq[s.warmup===true||s.phase==='warmup'?'w':'x'].push(s);}
 const used=new Set();const counters={w:0,x:0,rp:0};
 const mapped=(newRows||[]).map(row=>{
  let old=byKey.get(keyOf(row));
  if(old&&used.has(old))old=null;
  if(!old){const bucket=row.rpMini?'rp':(row.warmup===true||row.phase==='warmup'?'w':'x');const cand=seq[bucket][counters[bucket]++];if(cand&&!used.has(cand))old=cand;}
  if(!old)return row;
  used.add(old);
  const merged={...row};
  // Only real entered values carry over: a native row's w=0 or prefilled
  // reps must never overwrite the generated suggestion/targets. Prepared
  // rows (pdfRow set) start with empty reps, so their r is user-entered.
  const carry=!doneOnly||setDone(old);
  if(carry&&old.w!==undefined&&old.w!==''&&old.w!==null&&Number(old.w)>0)merged.w=old.w;
  if(carry&&old.r!==undefined&&old.r!==''&&old.r!==null&&(old.done===true||old.pdfRow!=null))merged.r=old.r;
  // Chosen RIR (scalar set.rir) is a user-entered value like w/r and must
  // survive row regeneration; the prescription target lives in pdfRir.
  if(carry&&!Array.isArray(old.rir)&&old.rir!==undefined&&old.rir!==''&&old.rir!==null&&Number.isFinite(Number(old.rir))&&Number(old.rir)>=0)merged.rir=Number(old.rir);
  if(setDone(old))merged.done=true;
  if(old.sides){merged.sides=merged.sides||{};for(const side of['L','R']){const os=old.sides[side];if(!os)continue;const ms={...(merged.sides[side]||{w:'',r:'',done:false})};const sideCarry=!doneOnly||os.done===true;if(sideCarry&&os.w!==undefined&&os.w!==''&&os.w!==null&&Number(os.w)>0)ms.w=os.w;if(sideCarry&&os.r!==undefined&&os.r!==''&&os.r!==null&&(os.done===true||old.pdfRow!=null))ms.r=os.r;if(os.done===true)ms.done=true;merged.sides[side]=ms;}}
  if(old.at)merged.at=old.at;
  return merged;
 }).map((row,i,all)=>{
  // Mini-rows follow the main set's (possibly just overlaid) weight.
  if(row.rpMini&&(row.w===''||row.w==null)){const main=all[row.rpOf];if(main&&main.w!==''&&main.w!=null)return{...row,w:main.w};}
  return row;
 });
 // Přidané RP minisérie nad rámec plánu (v1.4.82) regenerace řádků
 // nesmí zahodit: staré mini-řádky bez protějšku v nových řádcích se
 // vloží za minisérie svého rodiče a pauzy se srovnají (předchozí
 // poslední mikro-pauza, přidaná poslední nese plnou).
 const extra=(oldSets||[]).filter(s=>s&&s.rpMini&&!used.has(s));
 for(const oldMini of extra){
  const parentIdx=mapped.findIndex(r=>r&&!r.rpMini
   &&(oldMini.pdfRow==null?r.pdfRole==='restpause'||r.intensifier?.type==='restpause'
     :r.pdfRow===oldMini.pdfRow));
  if(parentIdx<0)continue;
  const parent=mapped[parentIdx];
  const siblings=mapped.map((r,i)=>i).filter(i=>mapped[i].rpMini&&mapped[i].rpOf===parentIdx);
  const micro=numOrNull(parent.restSec);
  const prevLast=siblings.length?mapped[siblings[siblings.length-1]]:null;
  if(prevLast&&micro!==null&&numOrNull(prevLast.restSec)>micro){
   prevLast.restSec=micro;prevLast.pdfRestSec=micro;
  }
  const mini=copy(oldMini);
  delete mini.clusters;
  mini.rpOf=parentIdx;
  mini.rpIndex=siblings.length+1;
  if((mini.w===''||mini.w==null)&&parent.w!==''&&parent.w!=null)mini.w=parent.w;
  mapped.splice(siblings.length?siblings[siblings.length-1]+1:parentIdx+1,0,mini);
 }
 if(extra.length){
  // Posun indexů po vložení: rpOf = nejbližší předchozí rodič.
  for(let i=0;i<mapped.length;i++){
   const s=mapped[i];
   if(!s||!s.rpMini)continue;
   for(let j=i-1;j>=0;j--){
    const c=mapped[j];
    if(c&&!c.rpMini&&!c.warmup&&c.phase!=='warmup'
     &&(s.pdfRow==null||c.pdfRow==null||c.pdfRow===s.pdfRow)){s.rpOf=j;break;}
   }
  }
 }
 return mapped;
}

// --- trvalá výměna cviku v plánu (napříč týdny) ---
// Výměna se ukládá do pdfPrograms.exerciseSwaps[planId][slot], slot je
// stejná pozice cviku v daném dni (název dne + pořadí + původní cvik),
// takže platí pro všechny týdny i budoucí sestavy. Vrácení na původní
// cvik slot smaže. Uložená historie tréninků se nikdy nepřepisuje.
function swapSlotKey(sessionTitle,index,originName){return norm(sessionTitle||'')+'|'+index+'|'+norm(originName||'');}
function exerciseSwapFor(S,planId,sessionTitle,index,originName){const sw=S?.pdfPrograms?.exerciseSwaps?.[planId]?.[swapSlotKey(sessionTitle,index,originName)];return sw&&sw.newId?sw:null;}
function applyExerciseSwap(pdfPrograms,{planId,sessionTitle,index,originId,originName,newId,newName}={}){if(!pdfPrograms||!planId||!originId)return false;pdfPrograms.exerciseSwaps=pdfPrograms.exerciseSwaps||{};const byPlan=pdfPrograms.exerciseSwaps[planId]=pdfPrograms.exerciseSwaps[planId]||{};const key=swapSlotKey(sessionTitle,index,originName);if(!newId||newId===originId){if(!byPlan[key])return false;delete byPlan[key];return true;}const prev=byPlan[key];if(prev&&prev.originId===originId&&prev.newId===newId)return false;byPlan[key]={originId,originName:originName||'',newId,newName:newName||'',index,sessionTitle:sessionTitle||''};return true;}
// --- exercise swap inside an active workout ---
// The bundle replaces the entry with a fresh one built from the substitute's
// config sheet (defaults: 3x10, rest 90 s), so the plan prescription would be
// lost. We detect the replacement and keep the origin prescription on the
// entry (entry.pdfOriginId) without touching the routine: rows, rests,
// techniques and progression rules transfer to the substitute, weights come
// from the substitute's own history when it has one.
function prescriptionFullRest(routine,prescriptionId){const p=routine?.pdf?.prescriptions?.[prescriptionId];if(!p)return null;const rows=p.rows||[];const lastWorkIdx=rows.map(x=>x.kind).lastIndexOf('working');const config=(routine.ex||[]).find(e=>e.id===prescriptionId);for(const cand of [rows[lastWorkIdx]?.restSeconds,rows.find(x=>x.kind==='working'&&numOrNull(x.restSeconds)>0)?.restSeconds,config?.restSec]){const n=numOrNull(cand);if(n!==null&&n>0)return n;}return null;}
// Native target fields for a swapped entry, taken from the origin
// prescription (never the bundle config defaults 3x10 / 90 s): working set
// count, rep target of the first working row, top weight from swap meta or
// the prescription, and the full prescribed rest.
function swapTargetFor(routine,prescriptionId,meta){const p=routine?.pdf?.prescriptions?.[prescriptionId];if(!p)return null;const work=(p.rows||[]).filter(r=>r.kind==='working');if(!work.length)return null;const first=work[0];const metaTop=numOrNull(meta?.topWeight);const weight=metaTop!==null&&metaTop>0?metaTop:(numOrNull(first.weight)??0);return{sets:work.length,reps:first.repsMax??first.repsMin??0,weight,restSec:prescriptionFullRest(routine,prescriptionId)};}
function latestWorkSetsKg(S,id){const factor=(S?.unit||'kg')==='lb'?1/0.45359237:1;const stamp=w=>{const d=Date.parse(String(w.d||'')+'T12:00:00');return Number.isFinite(w.end)?w.end:Number.isFinite(w.start)?w.start:Number.isFinite(d)?d:0;};const workouts=(S?.workouts||[]).filter(w=>w&&w.id!==S?.active?.id&&Array.isArray(w.entries)).slice().sort((a,b)=>stamp(b)-stamp(a));for(const w of workouts){for(const e of w.entries){if(e.id!==id)continue;const sets=(e.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup'&&!s.rpMini&&setDone(s));if(!sets.length)continue;return sets.map(s=>{const raw=s.sides?Math.max(numOrNull(s.sides.L?.w)??0,numOrNull(s.sides.R?.w)??0):numOrNull(s.w);return raw!==null&&raw>0?Math.round((raw/factor)*1000)/1000:null;});}}return null;}
// Progression after a swap: completing a swapped workout evaluates the
// substitute against the origin prescription and moves its base weights
// (completeHybrid stores the result on routine.pdf.swapProgress and on the
// saved entry's pdfSwapMeta). The next swap of the same pair must start
// from those progressed weights, not from the last performed weight -
// otherwise an earned increase (or the F8 hold base) is silently lost.
// Only the substitute's most recent performance counts: a newer normal
// performance of the substitute falls back to plain history weights.
function latestPerformanceOf(S,id){const stamp=w=>{const d=Date.parse(String(w.d||'')+'T12:00:00');return Number.isFinite(w.end)?w.end:Number.isFinite(w.start)?w.start:Number.isFinite(d)?d:0;};const workouts=(S?.workouts||[]).filter(w=>w&&w.id!==S?.active?.id&&Array.isArray(w.entries)).slice().sort((a,b)=>stamp(b)-stamp(a));for(const w of workouts){for(const e of w.entries){if(e.id!==id)continue;const sets=(e.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup'&&!s.rpMini&&setDone(s));if(sets.length)return{workout:w,entry:e};}}return null;}
function progressedSwapWeights(S,routine,originId,newId){const latest=latestPerformanceOf(S,newId);if(!latest)return null;const sp=routine?.pdf?.swapProgress?.[originId+'->'+newId];if(sp&&sp.workoutId===latest.workout.id)return sp;const entry=latest.entry;if(entry.pdfOriginId!==originId)return null;if(entry.pdfSwapMeta)return entry.pdfSwapMeta;const rec=entry.hybrid?.recommendation;if(rec&&Array.isArray(rec.sets))return{sets:rec.sets.map(s=>({weightKg:s.status==='increase'?numOrNull(s.nextWeightKg):null}))};if(rec&&rec.canApply)return{topWeight:numOrNull(rec.topWeight),backoffWeight:numOrNull(rec.backoffWeight)};return null;}
function applySwapProgress(meta,prog){if(!meta||!prog)return meta;if(meta.mode==='DOUBLE'&&Array.isArray(meta.sets)&&Array.isArray(prog.sets)){meta.sets=meta.sets.map((s,j)=>{const src=prog.sets.find(x=>x&&x.pdfRow!=null&&s.pdfRow!=null&&x.pdfRow===s.pdfRow)??prog.sets[j];const w=numOrNull(src?.weightKg);return w!==null&&w>0?{...s,weightKg:w}:s;});meta.topWeight=meta.sets[0]?.weightKg??meta.topWeight;}else if(String(meta.mode).toUpperCase()==='LVHI'){const top=numOrNull(prog.topWeight);if(top!==null&&top>0)meta.topWeight=top;const back=numOrNull(prog.backoffWeight);if(back!==null&&back>0)meta.backoffWeight=back>=meta.topWeight?Math.max(0,meta.topWeight-0.5):back;}return meta;}
function swapMetaFor(S,routine,originId,newId,newName){const p=routine?.pdf?.prescriptions?.[originId];if(!p)return null;const exLike={name:newName||p.name,techniques:p.techniques,restPause:p.restPause,style:p.style,progression:p.progression,oneRMKg:p.oneRMKg,phase:p.phase,notes:p.notes,shortNote:p.shortNote||(routine.ex||[]).find(x=>x.id===originId)?.note};const prog=progressedSwapWeights(S,routine,originId,newId);const ownTop=lastWorkWeightKg(S,[newId]);if(ownTop!==null&&ownTop>0){const meta=hybridMetaFor(exLike,p.rows||[],S,newId,null);if(meta){meta.topWeight=ownTop;if(String(meta.mode).toUpperCase()==='LVHI'){const factor=(p.rows||[]).map(r=>r.weightFromTopSetFactor).find(f=>f!=null)??p.backoffFactor??0.8;meta.backoffWeight=Math.min(roundWeight(ownTop*factor,'kg',ownTop),Math.max(0,ownTop-0.5));}if(meta.mode==='DOUBLE'){const hist=latestWorkSetsKg(S,newId);if(hist){meta.sets=meta.sets.map((s,j)=>({...s,weightKg:hist[j]??s.weightKg}));meta.topWeight=meta.sets[0]?.weightKg??meta.topWeight;}}return applySwapProgress(meta,prog);}}
// No history of the substitute: keep only the prescription structure and
// rules. Weights stay empty (0) - the origin exercise's prefilled weight
// must never become the substitute's starting weight.
const bareRows=(p.rows||[]).map(r=>{const x={...r};delete x.weight;delete x.weightKg;return x;});
const meta=hybridMetaFor(exLike,bareRows,S,newId,null);
if(meta){meta.topWeight=0;if('backoffWeight'in meta)meta.backoffWeight=0;if(Array.isArray(meta.sets))meta.sets=meta.sets.map(x=>({...x,weightKg:0}));}
return applySwapProgress(meta,prog);}
function swapNoteFor(routine,prescriptionId,newName){const p=routine?.pdf?.prescriptions?.[prescriptionId];if(!p)return '';return compactLine1({name:newName||p.name,techniques:p.techniques,restPause:p.restPause,dropSet:p.dropSet,cluster:p.cluster},p.rows||[]);}
// Read-only swap detection over the active workout. Returns per-entry origin
// ids (null = not swapped) plus the current entry id list to persist as the
// next snapshot. A swap is: same entry count, id changed at an index, the old
// id had a prescription and the new one does not. Persisted pdfOriginId wins
// (covers repeated swaps); a position fallback covers a missing snapshot.
// Bundle mechanics (verified in sheets chunk): qg replaces the entry in
// place when nothing is logged (custom pdf* fields survive), and inserts a
// fresh entry after the detached logged one when sets are done. The inserted
// swap entry has NO addedInSession flag, while a plain exercise addition
// sets addedInSession=true - the length-change branch keys on that.
function detectSwaps(S){const a=S?.active;const entries=Array.isArray(a?.entries)?a.entries:[];const cur=entries.map(e=>e.id);const prev=Array.isArray(a?.pdfEntryIds)?a.pdfEntryIds:null;const prevEntries=Array.isArray(a?.pdfEntrySnapshot)?a.pdfEntrySnapshot:null;const doneOnly=e=>{const sets=(e?.sets||[]).filter(s=>s&&!s.rpMini);return sets.length>0&&sets.every(s=>setDone(s));};const origins=entries.map((e,i)=>{const r=(S.routines||[]).find(x=>x.id===e.rid);const pres=r?.pdf?.prescriptions;if(!pres)return null;const persistent=r.pdf.swaps?.[e.id];if(persistent&&pres[persistent.originId])return persistent.originId;if(pres[e.id])return null;if(e.pdfOriginId&&e.pdfOriginId!==e.id&&pres[e.pdfOriginId])return e.pdfOriginId;if(prev&&prev.length===cur.length&&prev[i]&&prev[i]!==e.id){const cand=e.pdfOriginId||prev[i];if(pres[cand])return cand;}if(prevEntries&&e.addedInSession!==true){const cands=Object.keys(pres).filter(id=>{if(id===e.id)return false;const prevIdx=prevEntries.findIndex(p=>p.id===id);if(prevIdx<0||Math.abs(prevIdx-i)>1)return false;const wasActive=prevEntries.some(p=>p.id===id&&!p.doneOnly);const nowGone=!cur.includes(id)||entries.filter(x=>x.id===id).every(doneOnly);return wasActive&&nowGone;});if(cands.length===1)return cands[0];if(cands.length>1){const atIdx=(r.ex||[])[i]?.id;if(atIdx&&cands.includes(atIdx))return atIdx;}}if(!prev&&entries.length===(r.ex||[]).length){const cand=(r.ex||[])[i]?.id;if(cand&&cand!==e.id&&pres[cand]&&!cur.includes(cand))return cand;}return null;});return{origins,entryIds:cur};}
// Re-prepare a stored program routine from the current plan data (exercise
// renames, superset fixes, technique changes) while preserving the user's
// hybrid progression weights. Returns the prepared patch + exercise id remap.
// Revize plánu: cviky se párují podle názvu předpisu, pozice je jen záloha —
// pouhá pozice by po přehození pořadí cviků v plánu přenesla váhy na jiný cvik.
function refreshRoutine(S,p,routine,library=[]){
 const prepared=prepare(S,p,routine.pdf.sessionId,{},library);
 const next=prepared.routine;const remap={};
 const nextByName=new Map();
 for(const ne of next.ex||[]){const n=norm(next.pdf?.prescriptions?.[ne.id]?.name||'');if(n&&!nextByName.has(n))nextByName.set(n,[]);if(n)nextByName.get(n).push(ne);}
 const usedNext=new Set();
 (routine.ex||[]).forEach((oldEx,i)=>{
  const oldName=norm(routine.pdf?.prescriptions?.[oldEx.id]?.name||'');
  const bucket=oldName?nextByName.get(oldName)||[]:[];
  let ne=bucket.find(x=>!usedNext.has(x.id));
  if(!ne&&next.ex[i]&&!usedNext.has(next.ex[i].id))ne=next.ex[i];
  if(!ne)return;usedNext.add(ne.id);remap[oldEx.id]=ne.id;
  const om=routine.hybridExercise?.[oldEx.id],nm=next.hybridExercise?.[ne.id];
  if(om&&nm){const sameMode=String(om.mode||'').toUpperCase()===String(nm.mode||'').toUpperCase();
   for(const k of['topWeight','backoffWeight','incrementKg'])if(om[k]!=null)nm[k]=copy(om[k]);
   // Doporučení z jiného režimu progrese (např. DOUBLE -> LVHI po přidání
   // back-offu) by v nové metě lhalo; váhy se přenášejí vždy.
   if(sameMode)for(const k of['recommendation','lastPerformance'])if(om[k]!=null)nm[k]=copy(om[k]);
   if(Array.isArray(om.sets)&&Array.isArray(nm.sets))nm.sets=nm.sets.map((st,j)=>om.sets[j]?.weightKg!=null?{...st,weightKg:om.sets[j].weightKg}:st);
   // Plan data can newly add a back-off row (Blood and Guts biceps SS1-A,
   // dataVersion 3): the old meta has no backoffWeight to copy, so derive
   // it from the preserved top weight and the prescription factor instead
   // of leaving 0 (rows already derive it, meta displays would not).
   if(String(nm.mode).toUpperCase()==='LVHI'&&!(numOrNull(nm.backoffWeight)>0)&&numOrNull(nm.topWeight)>0){
    const pres=next.pdf?.prescriptions?.[ne.id];
    const factor=(pres?.rows||[]).map(r=>r.weightFromTopSetFactor).find(f=>f!=null)??pres?.backoffFactor??0.8;
    nm.backoffWeight=roundWeight(nm.topWeight*factor,'kg',nm.topWeight);
   }}});
 return{prepared,remap};
}
// --- plan editing: duplication, version history, re-import diff ---
const slugOf=t=>norm(t).replace(/ /g,'-')||'plan';
function planSessionsFlat(p){const out=[];for(const w of p?.weeks||[])for(const s of w.sessions||[])out.push({session:s,week:w});return out;}
function setSignature(set){return JSON.stringify([set?.kind||'working',set?.role||null,set?.repsMin??null,set?.repsMax??null,clean(set?.repsText),set?.openEnded===true,numOrNull(set?.restSeconds),Array.isArray(set?.rir)?set.rir:numOrNull(set?.rir),numOrNull(set?.rpe),numOrNull(set?.weightFromTopSetFactor),numOrNull(set?.weightKg??set?.weight)]);}
function exerciseSignature(ex){return JSON.stringify([clean(ex?.name),setSignatureList(ex),ex?.restPause?[ex.restPause.count??null,ex.restPause.microRestSec??null]:null,ex?.dropSet?[ex.dropSet.count??null,ex.dropSet.pct??null]:null,clean(ex?.supersetGroup)||null,techList(ex).slice().sort()]);}
function setSignatureList(ex){return (ex?.sets||[]).map(setSignature);}
function repsLabel(set){if(!set)return '—';const lo=set.repsMin,hi=set.repsMax;if(int(lo)&&hi==null&&(set.openEnded===true||/\+|amrap/i.test(clean(set.repsText))))return lo+'+';if(int(lo)&&int(hi))return lo===hi?String(lo):lo+'–'+hi;if(int(lo))return String(lo);return clean(set.repsText)||'—';}
function setChanges(oldSet,newSet,index){
 const out=[];const tag='série '+(index+1)+': ';
 if((oldSet?.kind||'working')!==(newSet?.kind||'working'))out.push(tag+'typ '+(oldSet?.kind==='warmup'?'zahřívací':'pracovní')+' → '+(newSet?.kind==='warmup'?'zahřívací':'pracovní'));
 if((oldSet?.role||null)!==(newSet?.role||null))out.push(tag+'role '+(oldSet?.role||'—')+' → '+(newSet?.role||'—'));
 if(repsLabel(oldSet)!==repsLabel(newSet))out.push(tag+'opakování '+repsLabel(oldSet)+' → '+repsLabel(newSet));
 const or=numOrNull(oldSet?.restSeconds),nr=numOrNull(newSet?.restSeconds);
 if(or!==nr)out.push(tag+'pauza '+(or==null?'—':or+' s')+' → '+(nr==null?'—':nr+' s'));
 const oRir=Array.isArray(oldSet?.rir)?oldSet.rir.join('–'):(numOrNull(oldSet?.rir)!=null?String(numOrNull(oldSet.rir)):'—'),nRir=Array.isArray(newSet?.rir)?newSet.rir.join('–'):(numOrNull(newSet?.rir)!=null?String(numOrNull(newSet.rir)):'—');
 if(oRir!==nRir)out.push(tag+'RIR '+oRir+' → '+nRir);
 const oF=numOrNull(oldSet?.weightFromTopSetFactor),nF=numOrNull(newSet?.weightFromTopSetFactor);
 if(oF!==nF)out.push(tag+'back-off '+(oF==null?'—':Math.round(oF*100)+' %')+' → '+(nF==null?'—':Math.round(nF*100)+' %'));
 const oW=numOrNull(oldSet?.weightKg??oldSet?.weight),nW=numOrNull(newSet?.weightKg??newSet?.weight);
 if(oW!==nW)out.push(tag+'váha '+(oW==null?'—':oW+' kg')+' → '+(nW==null?'—':nW+' kg'));
 return out;
}
function exerciseChanges(oldEx,newEx){
 const out=[];let changedSets=0;
 const oSets=oldEx?.sets||[],nSets=newEx?.sets||[];
 if(oSets.length!==nSets.length){out.push('počet sérií '+oSets.length+' → '+nSets.length);changedSets+=Math.abs(oSets.length-nSets.length);}
 const n=Math.min(oSets.length,nSets.length);
 for(let i=0;i<n;i++){const c=setChanges(oSets[i],nSets[i],i);if(c.length){changedSets++;out.push(...c);}}
 const oRp=oldEx?.restPause?oldEx.restPause.count+'×'+oldEx.restPause.microRestSec+' s':null,nRp=newEx?.restPause?newEx.restPause.count+'×'+newEx.restPause.microRestSec+' s':null;
 if(oRp!==nRp)out.push('rest-pause '+(oRp||'—')+' → '+(nRp||'—'));
 const oDrop=oldEx?.dropSet?(oldEx.dropSet.count??1)+'×'+(oldEx.dropSet.pct??'—')+' %':null,nDrop=newEx?.dropSet?(newEx.dropSet.count??1)+'×'+(newEx.dropSet.pct??'—')+' %':null;
 if(oDrop!==nDrop)out.push('shazovaná série '+(oDrop||'—')+' → '+(nDrop||'—'));
 if((clean(oldEx?.supersetGroup)||null)!==(clean(newEx?.supersetGroup)||null))out.push('superset skupina '+(clean(oldEx?.supersetGroup)||'—')+' → '+(clean(newEx?.supersetGroup)||'—'));
 const oTech=new Set(techList(oldEx)),nTech=new Set(techList(newEx));
 for(const t of nTech)if(!oTech.has(t))out.push('technika přidána: '+t);
 for(const t of oTech)if(!nTech.has(t))out.push('technika odebrána: '+t);
 return{changes:out,changedSets};
}
// Structural diff between two plans (re-import comparison). Sessions match
// by id, exercises by normalized name within the session (occurrence order).
function diffPlans(oldPlan,newPlan){
 const summary={addedSessions:0,removedSessions:0,addedExercises:0,removedExercises:0,changedExercises:0,changedSets:0};
 const titleChanged=clean(oldPlan?.title)!==clean(newPlan?.title)?{from:oldPlan?.title||'',to:newPlan?.title||''}:null;
 const oldFlat=planSessionsFlat(oldPlan),newFlat=planSessionsFlat(newPlan);
 const newById=new Map(newFlat.map(x=>[x.session.id,x]));
 const matchedNew=new Set();const sessionDiffs=[];
 const exKey=ex=>norm(ex?.originalName||ex?.name||'');
 for(const {session:os,week:ow} of oldFlat){
  const hit=newById.get(os.id);
  if(!hit){summary.removedSessions++;summary.removedExercises+=(os.exercises||[]).length;sessionDiffs.push({sessionId:os.id,title:os.title,weekLabel:ow.label||'Týden '+ow.number,removedSession:true,added:[],removed:(os.exercises||[]).map(e=>e.name),changed:[]});continue;}
  matchedNew.add(os.id);
  const ns=hit.session;
  const newByKey=new Map();(ns.exercises||[]).forEach((ex,i)=>{const k=exKey(ex);if(!newByKey.has(k))newByKey.set(k,[]);newByKey.get(k).push(i);});
  const usedNew=new Set();const added=[],removed=[],changed=[];
  for(const oe of os.exercises||[]){
   const bucket=newByKey.get(exKey(oe))||[];const ni=bucket.find(i=>!usedNew.has(i));
   if(ni===undefined){removed.push(oe.name);summary.removedExercises++;continue;}
   usedNew.add(ni);
   const ne=ns.exercises[ni];
   if(exerciseSignature(oe)!==exerciseSignature(ne)){const{changes,changedSets}=exerciseChanges(oe,ne);changed.push({name:ne.name,changes});summary.changedExercises++;summary.changedSets+=changedSets;}
  }
  (ns.exercises||[]).forEach((ne,i)=>{if(!usedNew.has(i)){added.push(ne.name);summary.addedExercises++;}});
  if(added.length||removed.length||changed.length||clean(os.title)!==clean(ns.title))sessionDiffs.push({sessionId:os.id,title:ns.title,weekLabel:hit.week.label||'Týden '+hit.week.number,added,removed,changed,...clean(os.title)!==clean(ns.title)?{titleFrom:os.title}: {}});
 }
 for(const {session:ns,week:nw} of newFlat){if(matchedNew.has(ns.id))continue;summary.addedSessions++;summary.addedExercises+=(ns.exercises||[]).length;sessionDiffs.push({sessionId:ns.id,title:ns.title,weekLabel:nw.label||'Týden '+nw.number,addedSession:true,added:(ns.exercises||[]).map(e=>e.name),removed:[],changed:[]});}
 const hasChanges=!!titleChanged||summary.addedSessions+summary.removedSessions+summary.addedExercises+summary.removedExercises+summary.changedExercises>0;
 const lines=[];
 if(titleChanged)lines.push('Název: „'+titleChanged.from+'“ → „'+titleChanged.to+'“');
 if(summary.addedSessions)lines.push('Přidané tréninky: '+summary.addedSessions);
 if(summary.removedSessions)lines.push('Odebrané tréninky: '+summary.removedSessions);
 if(summary.addedExercises)lines.push('Přidané cviky: '+summary.addedExercises);
 if(summary.removedExercises)lines.push('Odebrané cviky: '+summary.removedExercises);
 if(summary.changedExercises)lines.push('Změněné cviky: '+summary.changedExercises+' ('+summary.changedSets+' sérií)');
 if(!hasChanges)lines.push('Žádné změny oproti uloženému plánu.');
 return{hasChanges,titleChanged,summary,sessions:sessionDiffs,lines};
}

// --- Balíček A: lossless editor/preview merge, import sanitize, plan ids ---
const canon=x=>{if(Array.isArray(x))return'['+x.map(canon).join(',')+']';if(x&&typeof x==='object')return'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';return JSON.stringify(x)??'undefined';};
const deepEqual=(a,b)=>canon(a)===canon(b);
// The ONE place a custom plan id is generated from a title.
function planIdForTitle(title){return'custom-'+slugOf(title);}
function uniquePlanId(baseId,existingIds){const taken=existingIds instanceof Set?existingIds:new Set(existingIds||[]);let id=baseId,n=2;while(taken.has(id))id=baseId+'-'+(n++);return id;}
// Foreign import data must never smuggle control fields into the store:
// _reimport would overwrite another plan, history/dataVersion would fake
// the version lineage. Stripped on every import path.
function sanitizeImportedPlan(raw){const out=copy(raw||{});delete out._reimport;delete out.history;delete out.dataVersion;delete out.savedAt;return out;}
// Merge one edited set into the original set object: fields the form does
// not show (cluster, notes, tempo, unknown keys) survive untouched. A patch
// value of undefined deletes that key (user cleared the field).
function mergeEditedSet(oldSet,fields){const out=copy(oldSet||{});for(const[k,v]of Object.entries(fields||{})){if(v===undefined)delete out[k];else out[k]=copy(v);}return out;}
const MANAGED_TECHNIQUES=['rest-pause','shazovaná','supersérie','top-backoff'];
// Merge a form patch into the original exercise instead of rebuilding it.
// patch: scalar fields (undefined = delete), sets:[{from,fields}] matched
// to original sets by index (from=null for an added set), restPause/dropSet
// as {fields} sub-patches or null. Derived fields (techniques, progression,
// exercise restSeconds) are recomputed ONLY when the input they derive from
// actually changed, so opening and saving without edits is a deep-equal
// no-op even for cluster/technique/note fields the form cannot display.
function mergeEditedExercise(oldEx,patch){
 const p=patch||{};const out=copy(oldEx||{});
 for(const[k,v]of Object.entries(p)){if(['sets','restPause','dropSet','markReviewed'].includes(k))continue;if(v===undefined)delete out[k];else out[k]=copy(v);}
 const oldSets=Array.isArray(oldEx?.sets)?oldEx.sets:[];
 if(Array.isArray(p.sets))out.sets=p.sets.map(item=>mergeEditedSet(item&&item.from!=null?oldSets[item.from]:{},item?.fields||{}));
 for(const key of['restPause','dropSet']){
  if(!(key in p))continue;
  if(p[key]===null){if(key in out)out[key]=null;}
  else out[key]={...(out[key]&&typeof out[key]==='object'?out[key]:{}),...copy(p[key].fields||{})};
 }
 const newSets=Array.isArray(out.sets)?out.sets:[];
 const topBefore=oldSets.some(x=>x?.role==='top'),topAfter=newSets.some(x=>x?.role==='top');
 const techState=ex=>({rp:!!ex?.restPause,drop:!!ex?.dropSet,ss:!!clean(ex?.supersetGroup),tb:(ex?.sets||[]).some(x=>x?.role==='top'||x?.role==='backoff')});
 const before=techState(oldEx),after=techState(out);
 if(!deepEqual(before,after)){
  const wanted=new Set([...(after.rp?['rest-pause']:[]),...(after.drop?['shazovaná']:[]),...(after.ss?['supersérie']:[]),...(after.tb?['top-backoff']:[])]);
  const kept=techList(oldEx).filter(t=>!MANAGED_TECHNIQUES.includes(t));
  out.techniques=[...kept,...MANAGED_TECHNIQUES.filter(t=>wanted.has(t))];
 }
 if(topBefore!==topAfter)out.progression=topAfter
  ?{style:'top_set_back_off',rule:'Top set: přidej váhu po dosažení horní hranice opakování; back-off dopočítej z top setu.'}
  :{style:'double_progression',rule:'Přidej váhu až po dosažení horní hranice rozsahu ve všech pracovních sériích.'};
 const restBefore=oldSets.map(x=>numOrNull(x?.restSeconds)),restAfter=newSets.map(x=>numOrNull(x?.restSeconds));
 if(!deepEqual(restBefore,restAfter))out.restSeconds=(newSets.find(x=>x.restSeconds!=null)||{}).restSeconds||null;
 if(p.markReviewed){
  const strip=x=>{const y=copy(x||{});delete y.reviewRequired;delete y.reviewedInImport;return y;};
  if(!deepEqual(strip(out),strip(oldEx))){out.reviewRequired=false;out.reviewedInImport=true;}
 }
 return out;
}
function duplicatePlan(plan,existingIds,nowIso){
 const out=copy(plan||{});
 const taken=existingIds instanceof Set?existingIds:new Set(existingIds||[]);
 const id=uniquePlanId(planIdForTitle(plan?.title)+'-kopie',taken);
 out.id=id;
 out.title=(plan?.title||'Plán')+' (kopie)';
 out.sourceType='copy';
 out.sourceName='kopie plánu '+(plan?.title||'');
 out.importedAt=nowIso||new Date().toISOString();
 out.dataVersion=1;
 delete out.history;
 return out;
}
function planSnapshot(plan,nowIso){const snap=copy(plan||{});delete snap.history;snap.savedAt=nowIso||new Date().toISOString();snap.dataVersion=plan?.dataVersion||1;return snap;}
function pushPlanHistory(plan,nowIso){return[...(Array.isArray(plan?.history)?plan.history:[]),planSnapshot(plan,nowIso)].slice(-3);}
const PLAN_META_KEYS=['sourceType','sourceName','sourceFile','sourceUrl','importedAt','source'];
// Applies an edited plan over the stored one: keeps id + import metadata,
// bumps dataVersion (drives routine refresh), stores the previous version
// in history (max 3) and clears generated short notes of changed exercises
// so the caller can regenerate them.
function applyPlanEdit(oldPlan,editedPlan,nowIso){
 validate(editedPlan);
 const stripLineage=x=>{const y=copy(x||{});delete y.history;delete y.dataVersion;delete y.shortNotes;return y;};
 if(deepEqual(stripLineage(oldPlan),stripLineage(editedPlan)))return copy(oldPlan);
 const out=copy(editedPlan);
 out.id=oldPlan.id;
 for(const k of PLAN_META_KEYS)if(oldPlan[k]!==undefined)out[k]=copy(oldPlan[k]);
 out.dataVersion=(oldPlan.dataVersion||1)+1;
 out.history=pushPlanHistory(oldPlan,nowIso);
 const oldBySession=new Map(planSessionsFlat(oldPlan).map(x=>[x.session.id,x.session]));
 for(const{session}of planSessionsFlat(out)){
  const os=oldBySession.get(session.id);
  (session.exercises||[]).forEach((ex,i)=>{
   const oe=os?.exercises?.[i];
   const sameByName=oe&&norm(oe.originalName||oe.name)===norm(ex.originalName||ex.name);
   if(!oe||!sameByName||exerciseSignature(oe)!==exerciseSignature(ex))ex.shortNote='';
  });
 }
 out.shortNotes={};
 return out;
}
// Undo: restore the newest history snapshot as the current version. The
// version being replaced goes back into history, and dataVersion keeps
// growing so stored routines refresh to the restored content.
function restorePlanVersion(plan,nowIso){
 const history=Array.isArray(plan?.history)?plan.history:[];
 if(!history.length)return null;
 const prev=history[history.length-1];
 const out=copy(prev);
 delete out.savedAt;
 out.id=plan.id;
 out.dataVersion=(plan.dataVersion||1)+1;
 out.history=[...history.slice(0,-1),planSnapshot(plan,nowIso)].slice(-3);
 out.shortNotes={};
 for(const{session}of planSessionsFlat(out))for(const ex of session.exercises||[])ex.shortNote='';
 return out;
}
function derivedSourceType(p){if(['pdf','url','text','json','copy'].includes(p?.sourceType))return p.sourceType;const file=clean(p?.sourceFile);if(file==='vložený text')return'text';if(p?.sourceUrl)return'url';if(/\.json$/i.test(file))return'json';if(file)return'pdf';return'custom';}
// Finds a stored custom plan that an incoming import would collide with:
// same id, or same source name + source type.
function findReimportMatch(customPlans,candidate){
 const plans=Object.values(customPlans||{});
 if(!plans.length||!candidate)return null;
 if(candidate.id){const byId=plans.find(p=>p.id===candidate.id);if(byId)return byId;}
 const cName=norm(candidate.sourceName||''),cType=candidate.sourceType||null;
 if(cName&&cType){const bySource=plans.find(p=>norm(p.sourceName||p.sourceFile||'')===cName&&derivedSourceType(p)===cType);if(bySource)return bySource;}
 return null;
}
// Overwrite choice for a re-import: new content takes the stored plan's id,
// dataVersion grows and the replaced version lands in history.
function applyReimportOverwrite(oldPlan,newPlan,nowIso){
 const out=sanitizeImportedPlan(newPlan);
 out.id=oldPlan.id;
 out.dataVersion=(oldPlan.dataVersion||1)+1;
 out.history=pushPlanHistory(oldPlan,nowIso);
 return out;
}
// --- catalog search/filter + plan statistics (1.4.61) ---
const MUSCLE_LABELS={pectorals:'Hrudník',lats:'Záda',delts:'Ramena',quads:'Stehna',hamstrings:'Zadní řetězec',calves:'Lýtka',biceps:'Biceps',triceps:'Triceps',forearms:'Předloktí',traps:'Trapézy',abs:'Břicho',unknown:'Neurčeno'};
const BP_TO_MUSCLE={chest:'pectorals',back:'lats',shoulders:'delts','upper legs':'quads','lower legs':'calves','upper arms':'biceps',waist:'abs'};
// Muscle key for statistics only (balíček C).
// Precedence: the explicit "Sval" field from the import preview / editor
// (ex.muscleLabel, alias ex.muscle) wins, then declared tg, then strong
// name patterns, then classifyExercise, then bp. Broad section labels
// from built-in plans ("Upper legs", "Legs", "Back", "Biceps and Triceps
// supersets") are refined by the exercise name instead of forcing one
// muscle: leg curl under Upper legs is hamstrings, a shrug under Back
// is traps, machine press under Upper legs is a leg press (quads).
const MUSCLE_LABEL_BROAD={'upper legs':'quads','legs':'quads','lower body':'quads','nohy':'quads','back':'lats','zada':'lats','upper arms':'biceps','arms':'biceps','biceps and triceps supersets':null,'triceps and biceps supersets':null};
function muscleLabelKey(raw){
 const key=norm(raw);
 if(!key)return null;
 if(key in MUSCLE_LABEL_BROAD)return{broad:true,fallback:MUSCLE_LABEL_BROAD[key]};
 if(MUSCLE_LABEL_TO_CODES[key])return{broad:false,key:MUSCLE_LABEL_TO_CODES[key][1]};
 if(MUSCLE_LABELS[key]&&key!=='unknown')return{broad:false,key};
 // Free-text label ("Hrudník a ramena", "zadní stehna"): first known word wins.
 for(const[word,codes]of Object.entries(MUSCLE_LABEL_TO_CODES)){
  if(new RegExp('(^| )'+word+'( |$)').test(key))return{broad:false,key:codes[1]};
 }
 return null;
}
function muscleKeyOf(ex){
 // 3.12: jednoznačný název (extenze nad hlavou, zadní delty…) přebije i chybný štítek z plánu
 const strong=strongMuscleCodes(ex?.originalName||ex?.name||ex?.n||'');
 if(strong&&MUSCLE_LABELS[strong[1]])return strong[1];
 const label=muscleLabelKey(ex?.muscleLabel||ex?.muscle);
 if(label&&!label.broad)return label.key;
 const tgNorm=norm(ex?.tg);
 if(!label&&MUSCLE_LABEL_TO_CODES[tgNorm])return MUSCLE_LABEL_TO_CODES[tgNorm][1];
 const tg=clean(ex?.tg).toLowerCase();
 if(!label&&MUSCLE_LABELS[tg]&&tg!=='unknown')return tg;
 const n=norm(ex?.originalName||ex?.name||ex?.n||'');
 // Broad leg section: a "machine press" there is a leg press, not chest.
 if(label&&label.fallback==='quads'&&/machine press|leg press/.test(n))return'quads';
 if(/shrug|trapez|krceni ramen/.test(n))return'traps';
 if(/tricep/.test(n))return'triceps';
 if(/biceps/.test(n)&&!/tricep/.test(n))return'biceps';
 if(/uzky bench|close ?grip|uzky tlak/.test(n))return'triceps';
 if(/dip machine|kliky na stroji/.test(n))return'triceps';
 if(/kladivov|pinwheel|nadhmatem|predlokti|forearm|wrist|reverzni zdvih|reverse curls?|zottman/.test(n))return'forearms';
 if(/pullovers?/.test(n))return'lats';
 if(/back extension|hyperexten|hypers?\b|zvedani trupu/.test(n))return'hamstrings';
 if(/zvedani nohou|leg raises?/.test(n))return'abs';
 if(/stahovani.*kladky/.test(n))return'lats';
 if(/tlaky?.*vsede/.test(n)&&!/hrudnik|chest/.test(n))return'delts';
 if(/\bdipy\b/.test(n))return label&&label.fallback?label.fallback:'triceps';
 const c=classifyExercise(ex?.originalName||ex?.name||ex?.n||'');
 if(c.tg&&MUSCLE_LABELS[c.tg])return c.tg;
 if(label&&label.fallback)return label.fallback;
 const bpNorm=norm(ex?.bp);
 if(MUSCLE_LABEL_TO_CODES[bpNorm])return MUSCLE_LABEL_TO_CODES[bpNorm][1];
 const bp=clean(ex?.bp).toLowerCase()||c.bp||'';
 if(BP_TO_MUSCLE[bp])return BP_TO_MUSCLE[bp];
 if(/klik/.test(n))return'pectorals';
 return'unknown';
}
// Source bucket for catalog filtering. Mirrors the parser's sourceMetaOf
// legacy detection and adds builtin/copy buckets (duplicatePlan stamps
// sourceType 'copy').
function planSourceOf(p){
 p=p||{};
 if(p.builtin===true||p.sourceType==='builtin')return'builtin';
 if(p.sourceType==='copy'||p.copiedFrom||p.derivedFrom||p.duplicateOf||p.copiedAt)return'copy';
 if(['pdf','url','text','json'].includes(p.sourceType))return p.sourceType;
 const file=clean(p.sourceFile);
 if(file==='vložený text')return'text';
 if(p.sourceUrl)return'url';
 if(/\.json$/i.test(file))return'json';
 if(/\.pdf$/i.test(file)||p.source==='pdf_import_local'||p.source==='pdf_import_gemini'||file)return'pdf';
 return'custom';
}
function planExerciseNames(p){
 const out=[];
 for(const w of p?.weeks||[])for(const s of w?.sessions||[])for(const e of s?.exercises||[]){
  if(e?.name)out.push(e.name);
  if(e?.originalName&&e.originalName!==e.name)out.push(e.originalName);
 }
 return out;
}
function countPlanExercises(p){
 let n=0;
 for(const w of p?.weeks||[])for(const s of w?.sessions||[])n+=(s?.exercises||[]).length;
 return n;
}
// Balíček D: lightweight catalog index entry. The catalog list/search/
// card statistics run from this metadata alone; the full plan JSON is
// fetched only when a plan detail is opened. Generated into
// program-data/catalog-index.cs.json by audit/make-catalog-index.js —
// regenerate after adding or changing a builtin plan.
function planWeekCount(p){return Number.isFinite(p?.weekCount)?p.weekCount:(p?.weeks||[]).length;}
function planExerciseCount(p){return Number.isFinite(p?.exerciseCount)?p.exerciseCount:countPlanExercises(p);}
function catalogEntry(p,searchText){
 const st=planStats(p);
 return{
  id:p.id,title:p.title||'',style:p.style||null,styleConfidence:p.styleConfidence??null,
  weekCount:(p?.weeks||[]).length,
  exerciseCount:countPlanExercises(p),
  searchText:searchText||'',
  stats:{weeks:st.weeks,sessions:st.sessions,sessionsPerWeek:st.sessionsPerWeek,
   exercises:st.exercises,uniqueExercises:st.uniqueExercises,
   workingSets:st.workingSets,workingSetsPerWeek:st.workingSetsPerWeek,
   rotation:st.rotation,cycleSessions:st.cycleSessions,
   workingSetsPerCycle:st.workingSetsPerCycle},
 };
}
// Pure catalog filter: diacritics-insensitive search over plan title and
// exercise names (every query token must match), source bucket filter and
// stable sorting (ties keep the input order, so the curated builtin order
// survives the default "newest import" sort).
function filterPlans(plans,opts={}){
 const tokens=norm(opts.query||'').split(' ').filter(Boolean);
 const source=opts.source||'all';
 const sort=opts.sort||'newest';
 const list=(Array.isArray(plans)?plans:[]).map((p,i)=>({p,i})).filter(({p})=>{
  if(!p)return false;
  const src=planSourceOf(p);
  if(source==='mine'&&src==='builtin')return false;
  if(source==='builtin'&&src!=='builtin')return false;
  if(['pdf','url','text','json','copy'].includes(source)&&src!==source)return false;
  if(tokens.length){
   const hay=norm([p.title||'',p.displayTitle||'',p.originalName||'',p.searchText||'',...planExerciseNames(p)].join(' '));
   if(!tokens.every(t=>hay.includes(t)))return false;
  }
  return true;
 });
 const dateOf=p=>{const t=Date.parse(p?.importedAt||'');return Number.isFinite(t)?t:0;};
 list.sort((a,b)=>{
  let d=0;
  if(sort==='title')d=norm(a.p.title).localeCompare(norm(b.p.title),'cs');
  else if(sort==='length')d=(planWeekCount(b.p)-planWeekCount(a.p))||(planExerciseCount(b.p)-planExerciseCount(a.p));
  else if(sort==='exercises')d=planExerciseCount(b.p)-planExerciseCount(a.p);
  else d=dateOf(b.p)-dateOf(a.p);
  return d||a.i-b.i;
 });
 return list.map(x=>x.p);
}
// Plan statistics: average working sets per week per muscle group (warm-ups
// excluded; a rest-pause exercise counts as one working set, its mini-blocks
// are reported separately), sessions per week, exercise counts, technique
// counts and the weekly volume spread. Rotation weeks without their own
// sessions resolve through sessionTemplateIds, like weekSessions().
function planStats(p){
 const weeks=Array.isArray(p?.weeks)?p.weeks:[];
 const base=new Map();
 for(const w of weeks)for(const s of w.sessions||[])if(s?.id&&!base.has(s.id))base.set(s.id,s);
 // Balíček C: rotační plán bez určeného rozvrhu (FE Upper/Lower: 6 šablon,
 // zdroj neříká, kolik tréninků týdně) se nepočítá jako všechny šablony
 // každý týden. Statistiky popisují jeden cyklus šablon; hodnoty
 // „za týden“ jsou null, ať UI nemůže tvrdit vymyšlený rozvrh.
 const isRotation=/rotation/.test(String(p?.kind||''))||weeks.some(w=>w?.scheduleUnspecified===true);
 const statWeeks=isRotation?[{number:1,sessions:[...base.values()]}]:weeks;
 let sessions=0,exercises=0,workingSets=0;
 const unique=new Set(),muscleTotals=new Map();
 const techniques={restPauseSets:0,restPauseBlocks:0,topBackoffPairs:0,dropSets:0,supersets:0};
 const weekly=[];
 for(const w of statWeeks){
  const eff=(w.sessions||[]).length?w.sessions:(w.sessionTemplateIds||[]).map(id=>base.get(id)).filter(Boolean);
  let wSets=0,wEx=0;
  for(const s of eff){
   sessions++;
   const groups=new Map();
   for(const ex of s.exercises||[]){
    exercises++;wEx++;
    const uname=norm(ex.originalName||ex.name||'');
    if(uname)unique.add(uname);
    const g=supersetGroupOf(ex);
    if(g)groups.set(g,(groups.get(g)||0)+1);
    const rows=ex.sets||[];
    const work=rows.filter(r=>r&&r.kind!=='warmup');
    workingSets+=work.length;wSets+=work.length;
    const mk=muscleKeyOf(ex);
    muscleTotals.set(mk,(muscleTotals.get(mk)||0)+work.length);
    const rp=restPauseOf(ex,rows);
    if(rp&&work.length){techniques.restPauseSets+=1;techniques.restPauseBlocks+=rp.count;}
    const drop=dropsetOf(ex,rows);
    if(drop)techniques.dropSets+=drop.count;
    let tops=0,bos=0;
    work.forEach((r,wi)=>{const role=roleOf(r,ex,wi);if(role==='top')tops++;else if(role==='backoff')bos++;});
    if(tops&&bos)techniques.topBackoffPairs+=Math.min(tops,bos);
   }
   for(const n of groups.values())if(n>=2)techniques.supersets+=1;
  }
  weekly.push({week:w.number??weekly.length+1,sessions:eff.length,exercises:wEx,workingSets:wSets});
 }
 const wk=weeks.length;
 const perWeek=n=>wk?Math.round((n/wk)*10)/10:0;
 const muscles=[...muscleTotals.entries()].map(([key,totalSets])=>({key,label:MUSCLE_LABELS[key]||key,totalSets,setsPerWeek:isRotation?totalSets:perWeek(totalSets),...(isRotation?{setsPerCycle:totalSets}:{})})).sort((a,b)=>b.setsPerWeek-a.setsPerWeek||b.totalSets-a.totalSets||a.label.localeCompare(b.label,'cs'));
 const activeWeeks=weekly.filter(x=>x.sessions>0);
 return{weeks:wk,sessions,sessionsPerWeek:isRotation?null:perWeek(sessions),exercises,uniqueExercises:unique.size,workingSets,workingSetsPerWeek:isRotation?null:perWeek(workingSets),muscles,techniques,weekly,weeklySetsMin:activeWeeks.length?Math.min(...activeWeeks.map(x=>x.workingSets)):0,weeklySetsMax:activeWeeks.length?Math.max(...activeWeeks.map(x=>x.workingSets)):0,rotation:isRotation,cycleSessions:isRotation?sessions:null,workingSetsPerCycle:isRotation?workingSets:null};
}
// RepApex 3: z progrese se vyřazují jen odlehčovací (deload) týdny plánu, ostatní týdny se počítají.
function isDeloadWeek(label,notes){return /deload|regenera|odlehč/i.test(String(label||''))||/^\s*(?:řízený\s+)?(?:deload|regenera\S*\s+týden|odlehčovací)/i.test(String(notes||''));}
return{isDeloadWeek,setDone,deepEqual,planIdForTitle,uniquePlanId,sanitizeImportedPlan,mergeEditedSet,mergeEditedExercise,isOpenTarget,validate,sessions,weekSessions,resolveSession,guideOnly,rotation,progress,installed,install,metadata,activeRun,newRun,selectRun,appearance,setAppearance,exactExercise,aliasKey,libraryById,matchStatus,applyLibraryAssignment,clearLibraryAssignment,libraryCandidates,applyExerciseAliases,collectExerciseAliases,stampNameMatches,configurationKey,prepare,applyPrepared,activeRows,convertAddedRpClusters,glossary,compactLine1,cardNote,lookupShortNote,exerciseOwnedNotes,checkedRows,backoffFactorOf,restPauseOf,clusterOf,dropsetOf,weightStepFor,roundWeight,numOrNull,classifyExercise,strongMuscleCodes,classifyInto,hybridMetaFor,ensureHybridMeta,rowsStamp,overlayRows,refreshRoutine,restSecForSet,prescriptionFullRest,swapMetaFor,swapNoteFor,swapTargetFor,detectSwaps,swapSlotKey,exerciseSwapFor,applyExerciseSwap,latestWorkSetsKg,lastWorkWeightKg,diffPlans,duplicatePlan,applyPlanEdit,restorePlanVersion,findReimportMatch,applyReimportOverwrite,pushPlanHistory,muscleKeyOf,planSourceOf,filterPlans,planStats,MUSCLE_LABELS,renameExerciseAssignment,debounce,catalogEntry,planWeekCount,planExerciseCount};
});
