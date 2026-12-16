import {r as store} from './assets/useStore-DndfNqgN.js';
import {r as exerciseLibrary,G as displayName} from './assets/exercises-CVUJgN8u.js';

/* RepApex Coach UI.
 * Renders alerts from the pure analysis module repapex-coach-core.js
 * (globalThis.OpenGymCoachCore.analyzeCoach) and lets the user apply
 * them to routines. Nothing is changed without an explicit click and,
 * for swaps, an explicit confirmation. Every applied change keeps an
 * undo snapshot in S.repapexCoach.undo. If the core module is missing,
 * the UI degrades to a notice instead of throwing. */

const state=()=>store.getState().S;
const clone=x=>JSON.parse(JSON.stringify(x));
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(text,fn,cls)=>{const n=el('button',text,cls||'rc-btn');n.type='button';n.onclick=fn;return n;};
const isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>isoOf(new Date());
const dayLabel=iso=>new Date(iso+'T12:00:00').toLocaleDateString('cs-CZ');
const fmt=n=>Number.isFinite(n)?n.toLocaleString('cs-CZ',{maximumFractionDigits:1}):'—';
const unit=()=>state().unit==='lb'?'lb':'kg';
const toUnit=kg=>unit()==='lb'?kg/0.45359237:kg;
const stepFor=()=>unit()==='lb'?1:0.5;
const roundW=kg=>{const st=stepFor();return Math.max(st,Math.round(toUnit(kg)/st)*st);};

/* Balíček 1 (animace): dopočítání čísel týdenního souhrnu do 600 ms.
 * Respektuje prefers-reduced-motion i přepínač data-repapex-motion;
 * při sníženém pohybu se rovnou ukáže konečná hodnota. */
const RXA_COUNT_MS=600;
const reducedMotion=()=>{try{return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.repapexMotion==='reduced';}catch{return false;}};
let weeklyCounted=false;
function countUp(strong,value,animate){
  const target=Number(value);
  if(!Number.isFinite(target)){strong.textContent=value===null||value===undefined?'—':String(value);return;}
  strong.dataset.rxaCount=String(target);
  if(!animate||reducedMotion()||target===0){strong.textContent=fmt(target);return;}
  const t0=performance.now();
  const tick=t=>{
    const p=Math.min(1,(t-t0)/RXA_COUNT_MS);
    const eased=1-Math.pow(1-p,3);
    strong.textContent=fmt(Math.round(target*eased));
    if(p<1&&strong.isConnected)requestAnimationFrame(tick);
    else strong.textContent=fmt(target);
  };
  strong.textContent='0';
  requestAnimationFrame(tick);
}

let corePromise=null;
function ensureCore(){
  if(globalThis.OpenGymCoachCore)return Promise.resolve(globalThis.OpenGymCoachCore);
  if(!corePromise){
    corePromise=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='./repapex-coach-core.js';
      s.onload=()=>{if(!globalThis.OpenGymCoachCore){corePromise=null;reject(Error('Modul kouče se nenačetl správně.'));return;}resolve(globalThis.OpenGymCoachCore);};
      s.onerror=()=>{corePromise=null;reject(Error('Modul kouče (repapex-coach-core.js) nebyl nalezen.'));};
      document.head.append(s);
    });
  }
  return corePromise;
}

let analysis=null,analysisError=null,analysisAt=0,analysisKey=null;
// Balíček D: analýza závisí na historii/sestavách/nastavení/plánu a
// id aktivního tréninku (ten se z historie vylučuje), NE na průběhu
// sérií. Dřív každá zaškrtnutá série resetovala cache a hint spouštěl
// plnou analýzu znovu.
function currentAnalysisKey(){
  const S=state();
  return [S.workouts,S.routines,S.repapexCoach,S.unit||'kg',
    S.pdfPrograms?.selectedId||'',S.active?.id||'',today()];
}
function analysisKeyMatches(key){
  if(!key||!analysisKey||key.length!==analysisKey.length)return false;
  return key.every((v,i)=>v===analysisKey[i]);
}
let planCache={id:null,plan:null};
/* Aktivní plán pro landmarky/připravenost: vlastní plán je uložený
 * v datech, vestavěný se načte stejně jako v katalogu. Když načtení
 * selže, jádro odvodí plánovaný objem z připravených sestav. */
async function activePlan(){
  const S=state();
  const id=S.pdfPrograms?.selectedId;
  if(!id)return null;
  const custom=S.pdfPrograms?.customPlans?.[id];
  if(custom)return custom;
  if(planCache.id===id)return planCache.plan;
  try{
    const r=await fetch('./program-data/'+id+'.json');
    if(!r.ok)throw Error('plan fetch');
    const plan=await r.json();
    planCache={id,plan:plan&&plan.id===id?plan:null};
  }catch{planCache={id,plan:null};}
  return planCache.plan;
}
async function analyze(force=false,opts={}){
  const key=currentAnalysisKey();
  // Hint během tréninku smí použít i starší analýzu, dokud se nezměnila
  // historie — regenerace před tréninkem se sériemi nemění.
  if(!force&&analysis&&analysisKeyMatches(key)
    &&(opts.allowStale||Date.now()-analysisAt<30000))return analysis;
  try{
    const core=await ensureCore();
    const plan=await activePlan();
    analysis=core.analyzeCoach(state(),{today:today(),plan,library:exerciseLibrary(state())})||{alerts:[],perExercise:{},weeklySummary:{}};
    analysisError=null;analysisAt=Date.now();analysisKey=currentAnalysisKey();
  }catch(e){analysisError=e;analysis=null;analysisKey=null;}
  return analysis;
}

const coachState=()=>state().repapexCoach||{};
const alertKey=a=>`${a.type||'info'}:${a.exerciseId||'global'}`;
const isDismissed=a=>{const until=coachState().dismissed?.[alertKey(a)];return Number.isFinite(until)&&until>Date.now();};
const severityRank=s=>({alert:0,high:0,critical:0,warn:1,medium:1,warning:1,info:2,low:2})[String(s||'').toLowerCase()]??1;
const severityLabel=s=>({alert:'Důležité',high:'Důležité',critical:'Důležité',warn:'Doporučení',medium:'Doporučení',warning:'Doporučení',info:'Info',low:'Tip'})[String(s||'').toLowerCase()]||'Doporučení';
const severityClass=s=>severityRank(s)===0?'rc-sev-high':severityRank(s)===1?'rc-sev-med':'rc-sev-low';

function commit(mutator){
  store.getState().update(S=>{S.repapexCoach=S.repapexCoach||{};mutator(S);});
  store.getState().saveNow?.();
}
function dismiss(a){
  commit(S=>{S.repapexCoach.dismissed={...(S.repapexCoach.dismissed||{}),[alertKey(a)]:Date.now()+7*86400000};});
  say('Upozornění skryto na 7 dní.');draw();
}
const undoStack=()=>{
  const c=coachState();
  if(Array.isArray(c.undoStack))return c.undoStack;
  return c.undo?[c.undo]:[];
};
function saveUndo(S,routine,label){
  const stack=Array.isArray(S.repapexCoach.undoStack)?S.repapexCoach.undoStack
    :(S.repapexCoach.undo?[S.repapexCoach.undo]:[]);
  stack.push({label,at:Date.now(),routineId:routine.id,routine:clone(routine)});
  S.repapexCoach.undoStack=stack.slice(-10);
  S.repapexCoach.undo=null;
}
function undoLast(){
  const stack=undoStack();
  const u=stack[stack.length-1];if(!u)return;
  commit(S=>{
    const i=(S.routines||[]).findIndex(r=>r.id===u.routineId);
    if(i>=0)S.routines[i]=clone(u.routine);
    const cur=Array.isArray(S.repapexCoach.undoStack)?S.repapexCoach.undoStack
      :(S.repapexCoach.undo?[S.repapexCoach.undo]:[]);
    cur.pop();
    S.repapexCoach.undoStack=cur;
    S.repapexCoach.undo=null;
  });
  say('Změna vrácena: '+u.label);draw();
}

const routinesWith=exerciseId=>(state().routines||[]).filter(r=>(r.ex||[]).some(e=>e.id===exerciseId));
function pickRoutine(a,select){
  const list=routinesWith(a.exerciseId);
  if(a.action?.params?.routineId){const r=list.find(x=>x.id===a.action.params.routineId);if(r)return r;}
  if(select&&select.value){const r=list.find(x=>x.id===select.value);if(r)return r;}
  return list.length===1?list[0]:null;
}

/* Aplikace doporučení: jeden postup v jádru pro všechny režimy
 * (LVHI/DOUBLE/plain/předpis plánu). Přepis existující techniky
 * vyžaduje potvrzení, výsledek se před uložením ověří i přes
 * activeRows předpisu — série se musí v sestavě reálně objevit. */
async function applyRecommendation(a,select){
  const routine=pickRoutine(a,select);
  if(!routine){say('Sestavu se nepodařilo jednoznačně určit — ber to jako doporučení.',true);return;}
  let core;
  try{core=await ensureCore();}catch{say('Modul kouče se nenačetl, změnu nelze použít.',true);return;}
  const programs=globalThis.OpenGymProgramsCore;
  const opts={configurationKey:programs?.configurationKey};
  let result=core.applyCoachRecommendation(routine,a.exerciseId,a.action,opts);
  if(result.needsConfirm){
    const ok=confirm('Pozor: '+result.warning+'. Opravdu pokračovat?');
    if(!ok){say('Změna zrušena, sestava zůstává beze změny.');return;}
    result=core.applyCoachRecommendation(routine,a.exerciseId,a.action,{...opts,confirmOverwrite:true});
  }
  if(!result.ok||!result.routine){say(result.error||'Změnu se nepodařilo použít.',true);return;}
  /* Ověření přes generování řádků předpisu: přidaná back-off série /
   * RP mini-řádky musí být vidět v příštím tréninku. */
  if(programs?.activeRows&&result.routine.pdf?.prescriptions?.[a.exerciseId]){
    const rows=programs.activeRows(state(),{id:a.exerciseId,rid:routine.id,sets:[]},result.routine);
    if(rows){
      const seen=a.action.kind==='add-backoff'
        ?rows.some(x=>x.pdfRole==='backoff')
        :rows.some(x=>x.rpMini);
      if(!seen){say('Změnu se nepodařilo ověřit v předpisu sestavy, nic se neuložilo.',true);return;}
    }
  }
  const label=a.action.kind==='add-backoff'?'Přidání back-off série':'Přidání rest-pause bloku';
  commit(S=>{
    const i=(S.routines||[]).findIndex(r=>r.id===routine.id);if(i<0)return;
    try{window.RepApexStyles?.pushSnapshot?.(S,'Před doporučením kouče: '+label);}catch{}
    saveUndo(S,S.routines[i],label);
    S.routines[i]=clone(result.routine);
  });
  say(result.detail);draw();
}
const applyAddBackoff=(a,select)=>applyRecommendation(a,select);
const applyAddRpBlock=(a,select)=>applyRecommendation(a,select);

function alternativesFor(a){
  const fromParams=(a.action?.params?.alternatives||[]).map(x=>typeof x==='string'?{exerciseId:x}:{exerciseId:x.exerciseId||x.id,name:x.name}).filter(x=>x.exerciseId);
  if(fromParams.length)return fromParams.slice(0,3);
  const lib=exerciseLibrary(state());
  const cur=lib.find(x=>x.id===a.exerciseId);
  if(!cur)return[];
  return lib.filter(x=>x.id!==cur.id&&x.bp===cur.bp&&x.tg===cur.tg).slice(0,3).map(x=>({exerciseId:x.id,name:displayName(x)||x.n}));
}

async function applySwap(a,alt,routineId){
  let applied='';
  let core=null;
  try{core=await ensureCore();}catch{core=null;}
  commit(S=>{
    const r=(S.routines||[]).find(x=>x.id===routineId);if(!r)return;
    const entry=(r.ex||[]).find(e=>e.id===a.exerciseId);if(!entry)return;
    try{window.RepApexStyles?.pushSnapshot?.(S,'Před výměnou cviku '+a.exerciseName);}catch{}
    saveUndo(S,r,'Výměna cviku');
    entry.id=alt.exerciseId;
    const pres=r.pdf?.prescriptions;
    const oldPres=pres?.[a.exerciseId]||null;
    if(oldPres){pres[alt.exerciseId]={...oldPres,name:alt.name||oldPres.name};delete pres[a.exerciseId];}
    if(r.hybridExercise?.[a.exerciseId]){
      const oldMeta=r.hybridExercise[a.exerciseId];
      // Substitute keeps the regime and set structure; weights come from its
      // own history when it has one (back-off recomputed by factor).
      r.hybridExercise[alt.exerciseId]=(core&&core.adjustMetaForSwap)?core.adjustMetaForSwap(S,oldMeta,oldPres,alt.exerciseId,alt.name):oldMeta;
      delete r.hybridExercise[a.exerciseId];
    }
    if(r.pdf?.nativeSignatures){delete r.pdf.nativeSignatures[a.exerciseId];delete r.pdf.nativeSignatures[alt.exerciseId];}
    applied=`Cvik ${a.exerciseName||a.exerciseId} byl v sestavě ${r.name} nahrazen cvikem ${alt.name||alt.exerciseId} se stejnými sériemi a pravidly. Historie zůstává beze změny.`;
  });
  say(applied||'Výměnu se nepodařilo provést.',!applied);draw();
}

/* Backup: same JSON format as the native Settings export (raw S), shared
 * through the system share sheet so the user can pick Drive. Direct
 * Google API upload would need an OAuth client, so sharing is the path. */
async function shareBackup(){
  let core;
  try{core=await ensureCore();}catch{say('Modul kouče se nenačetl, zálohu nelze vytvořit.',true);return;}
  const {filename,text}=core.buildBackup(state(),Date.now());
  if(!core.parseBackupText(text)){say('Zálohu se nepodařilo vytvořit (neplatný formát dat).',true);return;}
  const file=new File([text],filename,{type:'application/json'});
  let shared=false;
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:'Záloha RepApex Coach'});
      shared=true;
    }
  }catch(e){
    if(e?.name==='AbortError'){say('Sdílení zálohy bylo zrušeno — záloha se neuložila.');return;}
  }
  if(!shared){
    const url=URL.createObjectURL(file);
    const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
  }
  // Balíček A: share/download completion does not prove the file landed
  // (Drive may still fail, download may be discarded). Only the user's
  // confirmation marks the backup as saved.
  if(!overlay)open();
  await draw();
  const saved=confirm(shared
    ?`Sdílení zálohy ${filename} skončilo. Uložila se záloha skutečně v cílové aplikaci (např. na Drive)?`
    :`Stažení zálohy ${filename} bylo spuštěno. Je soubor skutečně uložený v zařízení (Downloads)?`);
  if(saved){
    commit(S=>{S.repapexCoach.lastBackupAt=Date.now();});
    await draw();
    say(`Záloha ${filename} potvrzena jako uložená.`);
  }else{
    say('Záloha není potvrzená jako uložená — datum poslední zálohy se nemění.',true);
  }
}

function planDeload(a){
  commit(S=>{S.repapexCoach.deload={from:today(),weeks:Number(a.action?.params?.weeks)||1};});
  say('Deload naplánován od dneška.');draw();
}
function endDeload(){commit(S=>{S.repapexCoach.deload=null;});say('Deload ukončen.');draw();}
const deloadActive=()=>{const d=coachState().deload;if(!d?.from)return false;const end=new Date(d.from+'T12:00:00');end.setDate(end.getDate()+7*(Number(d.weeks)||1));return new Date(today()+'T12:00:00')<end;};

/* ---------------- rendering ---------------- */
let overlay,body,notice,previous,oldOverflow,unsubscribe;
const say=(text,error=false)=>{if(notice){notice.textContent=text;notice.setAttribute('role',error?'alert':'status');}};
const section=(title,sub)=>{const n=el('section',undefined,'rc-section');n.append(el('h2',title));if(sub)n.append(el('p',sub,'rc-muted'));return n;};
/* Balíček L: navržený prázdný stav — znak činky v kruhu, jedna věta,
 * jedno tlačítko. Stejný jazyk jako katalog/hub/statistiky. */
const emptyState=(text,btnLabel,fn)=>{
  const box=el('div',undefined,'rc-empty');
  const icon=el('span',undefined,'rc-empty-icon');icon.setAttribute('aria-hidden','true');
  icon.innerHTML='<svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 18v12M13 13v22M35 13v22M42 18v12M13 24h22"/></svg>';
  box.append(icon,el('p',text,'rc-empty-text rx-decision'));
  if(btnLabel&&fn)box.append(btn(btnLabel,fn,'rc-btn rc-primary'));
  return box;
};

function weeklyBlock(){
  const w=analysis?.weeklySummary||{};
  const per=Object.values(analysis?.perExercise||{});
  const count=st=>per.filter(p=>String(p.status||p.trend||'').toLowerCase()===st).length;
  const trainings=w.workouts??w.workoutsThisWeek??w.trainings??null;
  const progressing=w.progressingCount??w.progressing??count('progressing');
  const stagnant=w.stagnantCount??w.stagnant??count('stagnant')+count('long-stagnant');
  const box=section('Týdenní souhrn');
  const grid=el('div',undefined,'rc-stats');
  const animate=!weeklyCounted;weeklyCounted=true;
  const stat=(label,value)=>{const s=el('div',undefined,'rc-stat');const strong=el('strong');countUp(strong,value,animate);s.append(strong,el('span',label));return s;};
  grid.append(stat('tréninků tento týden',trainings),stat('cviků roste',progressing),stat('cviků stagnuje',stagnant));
  box.append(grid);
  if(w.suggestion)box.append(el('p',w.suggestion,'rc-muted'));
  box.append(landmarksBlock());
  if(deloadActive()){
    const d=coachState().deload;
    const note=el('div',undefined,'rc-deload-note');
    note.append(el('strong',`Probíhá deload od ${dayLabel(d.from)} (${Number(d.weeks)||1} týden).`),
      el('p','Objem sniž zhruba o 40 %, cvič s rezervou RIR 2–3 a nechoď do selhání. Sestavy jsem neměnil — řiď se pocitem a příští týden navaž tam, kde jsi skončil.'));
    note.append(btn('Ukončit deload',endDeload));
    box.append(note);
  }
  return box;
}

/* Balíček A: připravenost 0–100 jen z tréninkových dat (14 dní).
 * Pásma: ≥75 plný výkon, 50–74 normál, <50 lehčí trénink/deload.
 * Skóre i důvody počítá core (analysis.readiness), tady se jen zobrazují. */
function readinessBlock(){
  const r=analysis?.readiness;
  const box=section('Připravenost','Skóre z posledních 14 dní tréninkových dat — nedokončené série, trend objemu a výkonu (e1RM), odstup od posledního tréninku a frekvence. Žádné dotazníky.');
  if(!r){box.append(emptyState('Připravenost se nepodařilo spočítat. Zkus analýzu načíst znovu.','Aktualizovat analýzu',()=>{analysisAt=0;draw();}));return box;}
  if(r.score===null||r.score===undefined){box.append(emptyState((r.reason||'Zatím málo dat.')+' Připravenost se ukáže po prvních uložených trénincích.','Otevřít moje tréninky',()=>{close();window.OpenGymTrainingHub?.open?.('today');}));return box;}
  const f=r.factors||{};
  const head=el('div',undefined,'rc-ready-head');
  const scoreEl=el('strong',r.confidence==='low'?`cca ${r.scoreDisplay??r.score} %`:`${r.score} %`,'rc-ready-score rc-ready-'+r.band);
  head.append(scoreEl,el('span',r.label,'rc-chip rc-ready-chip-'+r.band));
  box.append(head);
  const bar=el('div',undefined,'rc-bar');
  bar.setAttribute('role','img');
  bar.setAttribute('aria-label',`Připravenost ${r.score} %, ${r.label.toLowerCase()}: ${r.reason}`);
  const fill=el('div',undefined,'rc-bar-fill rc-ready-fill-'+r.band);fill.style.width=`${Math.max(0,Math.min(100,r.score))}%`;
  bar.append(fill);box.append(bar);
  box.append(el('p',`${r.reason}. ${r.advice}${r.confidence==='low'?' Jistota odhadu je nízká (málo tréninků), ber procento jen orientačně.':''}${r.planSessionsPerWeek?` Frekvence se hodnotí vůči plánu (${fmt(r.planSessionsPerWeek)}× týdně).`:''}`,'rc-ready-text'));
  const pct=v=>Number.isFinite(v)?`${fmt(v)} %`:'—';
  const facts=[
    `nedokončené série ${Number.isFinite(f.incompleteRatio)?Math.round(f.incompleteRatio*100)+' %':'—'}`,
    `trend výkonu ${pct(f.performanceDeltaPct)}`,
    `trend objemu ${pct(f.volumeChangePct)}`,
    `poslední trénink ${Number.isFinite(f.daysSinceLast)?(f.daysSinceLast===0?'dnes':f.daysSinceLast===1?'včera':`před ${f.daysSinceLast} dny`):'—'}`,
    `${f.workouts14??'—'} tréninků za 14 dní`,
  ];
  box.append(el('p',facts.join(' · '),'rc-facts'));
  return box;
}

/* Balíček B: volume landmarks inside the weekly overview. Sets are the
 * rolling 7-day working sets (direct + 0.5 indirect, RP folded) from the
 * core; the bar is scaled to the maximum, ticks mark min and optimum. */
function landmarksBlock(){
  const wrap=el('div',undefined,'rc-lm-wrap');
  wrap.append(el('h3','Objemové landmarky (7 dní)','rc-subhead'));
  const lm=analysis?.landmarks;
  wrap.append(el('p',lm?.basis==='plan'
    ?`Pásma jsou odvozená z aktivního plánu${lm.plan?.title?' „'+lm.plan.title+'“':''}: optimum = plánovaný týdenní objem, minimum 60 % plánu (deload), maximum 135 % plánu. Plnění plánu tedy nikdy nehlásí „pod minimem“.`
    :'Aktivní plán se nepodařilo určit, pásma jsou obecná orientační (minimum/optimum/maximum z tabulek).','rc-muted'));
  const groups=analysis?.landmarks?.groups||analysis?.weeklySummary?.landmarks?.groups||[];
  if(!groups.length){wrap.append(el('p','Landmarky se ukážou po prvních zapsaných trénincích.','rc-muted'));return wrap;}
  groups.forEach(g=>{
    const row=el('div',undefined,'rc-lm-row');
    const head=el('div',undefined,'rc-lm-head');
    head.append(el('strong',g.name),el('span',`${fmt(g.sets)} sérií`,'rc-lm-sets'),
      el('span',g.statusLabel,'rc-chip '+(g.status==='optimal'?'rc-chip-ok':g.status==='not-in-plan'?'rc-chip-mid':g.status==='above-max'?'rc-chip-high':'rc-chip-low')));
    row.append(head);
    const bar=el('div',undefined,'rc-bar'+(g.status==='above-max'?' rc-bar-over':''));
    bar.setAttribute('role','img');
    bar.setAttribute('aria-label',`${g.name}: ${fmt(g.sets)} pracovních sérií za 7 dní, ${g.statusLabel.toLowerCase()} (minimum ${g.min}, optimum ${g.opt}, maximum ${g.max})`);
    const fill=el('div',undefined,'rc-bar-fill');fill.style.width=`${Math.max(0,Math.min(100,g.barPct??0))}%`;
    bar.append(fill);
    [['min',g.min],['opt',g.opt]].forEach(([kind,v])=>{
      if(!(g.max>0))return;
      const tick=el('span',undefined,'rc-bar-tick rc-tick-'+kind);
      tick.style.left=`${Math.min(100,Math.round(100*v/g.max))}%`;
      bar.append(tick);
    });
    row.append(bar);
    const prioRow=el('div',undefined,'rc-priority-row');
    const prioSelect=el('select');
    prioSelect.setAttribute('aria-label','Priorita svalu '+g.name);
    [['','Priorita: normální'],['emphasize','Priorita: zdůraznit'],['maintain','Priorita: udržet']]
      .forEach(([v,t])=>{const o=el('option',t);o.value=v;prioSelect.append(o);});
    prioSelect.value=g.priority||'';
    prioSelect.onchange=()=>{
      commit(S=>{
        S.repapexCoach.musclePriorities={...(S.repapexCoach.musclePriorities||{})};
        if(prioSelect.value)S.repapexCoach.musclePriorities[g.groupId]=prioSelect.value;
        else delete S.repapexCoach.musclePriorities[g.groupId];
      });
      analysisAt=0;draw();
      say('Priorita '+g.name+': '+(prioSelect.value==='emphasize'?'zdůraznit — landmarky +2/+4 série týdně.'
        :prioSelect.value==='maintain'?'udržet — stačí dolní pásmo objemu.':'normální.'));
    };
    prioRow.append(prioSelect);
    if(g.priorityReason)prioRow.append(el('span',g.priorityReason,'rc-muted'));
    row.append(prioRow);
    row.append(el('p',g.status==='not-in-plan'
      ?`${g.detail} (přímé ${fmt(g.directSets)}, nepřímé ${fmt(g.indirectSets)} × 0,5)`
      :`minimum ${fmt(g.min)} · optimum ${fmt(g.opt)} · maximum ${fmt(g.max)}${g.basis==='plan'?' · plán '+fmt(g.plannedSets)+' sérií/týden':''} — ${g.detail} (přímé ${fmt(g.directSets)}, nepřímé ${fmt(g.indirectSets)} × 0,5)`,'rc-muted rc-lm-meta'));
    wrap.append(row);
  });
  return wrap;
}

/* Balíček B: muscle recovery section. Estimate only — never blocks. */
function recoveryBlock(){
  const box=section('Regenerace svalů','Odhad podle času od posledního zatížení a objemu: malé svaly ~48 h, velké ~72 h, vyšší objem regeneraci prodlužuje. Jen orientační, trénink nikdy neblokuje.');
  const groups=(analysis?.recovery?.groups||[]).filter(g=>g.lastLoadTs);
  if(!groups.length){box.append(emptyState('Zatím žádný záznam zatížení — regenerace svalů se ukáže po prvním uloženém tréninku.','Otevřít moje tréninky',()=>{close();window.OpenGymTrainingHub?.open?.('today');}));return box;}
  /* Silueta těla (v1.4.65): barva podle % regenerace (nízká = varovná,
   * plná = zelená, bez záznamu = neutrální přerušovaný obrys). Klíče
   * skupin bere přímo z regenerace (RECOVERY_GROUPS); trapézy vlastní
   * skupinu nemají, regenerace je skládá do zad, proto hodnota zad. */
  const silApi=globalThis.RepApexBodySilhouette;
  let silWrap=null;
  if(silApi?.html){
    const allGroups=analysis?.recovery?.groups||[];
    const back=allGroups.find(g=>g.groupId==='back');
    silWrap=el('div');
    silWrap.innerHTML=silApi.html({mode:'recovery',entries:[
      ...allGroups.map(g=>({key:g.groupId,value:g.lastLoadTs?g.pct:null,
        detail:g.lastLoadTs?`regenerace ${g.pct} %`:'bez záznamu zatížení'})),
      {key:'traps',value:back?.lastLoadTs?back.pct:null,
        detail:back?.lastLoadTs?`součást zad, regenerace ${back.pct} %`:'bez záznamu zatížení'},
    ]});
    box.append(silWrap);
  }
  if(silWrap){
    silApi.bindSelection(silWrap);
    silApi.activate(silWrap);
  }
  return box;
}

/* e1RM sparkline: trend line + last point, min/max/current in text next to
 * it and as the SVG's accessible label. Series comes from the core
 * (perExercise.e1rmSeries, RP mini-sets folded into the top set). */
function sparkline(series,name){
  if(!Array.isArray(series)||series.length<2)return null;
  const vals=series.map(p=>toUnit(Number(p.e1rm))).filter(Number.isFinite);
  if(vals.length<2)return null;
  const min=Math.min(...vals),max=Math.max(...vals),last=vals[vals.length-1];
  const W=120,H=36,P=3;
  const x=i=>P+i*(W-2*P)/(vals.length-1);
  const y=v=>max===min?H/2:H-P-((v-min)/(max-min))*(H-2*P);
  const pts=vals.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const label=`Trend e1RM cviku ${name}: aktuálně ${fmt(last)} ${unit()}, minimum ${fmt(min)}, maximum ${fmt(max)}, ${vals.length} tréninků`;
  const wrap=el('div',undefined,'rc-spark-wrap');
  wrap.innerHTML=`<svg class="rc-spark" viewBox="0 0 ${W} ${H}" role="img"><title></title><polyline class="rc-spark-line" pathLength="100" points="${pts}" fill="none"/><circle class="rc-spark-dot" cx="${x(vals.length-1).toFixed(1)}" cy="${y(last).toFixed(1)}" r="2.6"/></svg>`;
  const svg=wrap.querySelector('svg');
  svg.setAttribute('aria-label',label);
  svg.querySelector('title').textContent=label;
  wrap.append(el('span',`min ${fmt(min)} · max ${fmt(max)} · nyní ${fmt(last)} ${unit()}`,'rc-spark-meta'));
  return wrap;
}

function trendsBlock(){
  const per=Object.values(analysis?.perExercise||{});
  const rows=per.map(p=>({p,series:p.e1rmSeries||[]}))
    .filter(r=>r.series.length>=2)
    .sort((a,b)=>(b.p.lastTs||0)-(a.p.lastTs||0));
  const box=section('Trendy cviků','Odhadované maximum (e1RM) top série z posledních tréninků; rest-pause minisérie se počítají do top série.');
  if(!rows.length){
    box.append(emptyState('Zatím málo dat — trend cviku se ukáže po aspoň dvou uložených trénincích téhož cviku.','Otevřít moje tréninky',()=>{close();window.OpenGymTrainingHub?.open?.('today');}));
    return box;
  }
  rows.forEach(({p,series})=>{
    const row=el('div',undefined,'rc-trend-row');
    const head=el('div',undefined,'rc-trend-head');
    head.append(el('strong',p.exerciseName||p.exerciseId));
    const dir=p.trend?.direction,pct=p.trend?.changePct;
    if(dir)head.append(el('span',dir==='up'?`roste ${fmt(pct)} %`:dir==='down'?`klesá ${fmt(pct)} %`:'stabilní','rc-chip'));
    row.append(head);
    const sp=sparkline(series,p.exerciseName||p.exerciseId);
    if(sp)row.append(sp);
    /* Balíček E: porovnání podle typu série — rekord a poslední
     * výkon zvlášť pro top set, back-off, rest-pause a pracovní
     * série, s mini grafem e1RM tam, kde jsou aspoň 2 tréninky. */
    const byType=p.byType||{};
    ['top','backoff','rest-pause','working'].forEach(type=>{
      const t=byType[type];
      if(!t?.last)return;
      if(type==='top'&&!byType.backoff?.last&&!byType['rest-pause']?.last)return;
      const line=el('p',undefined,'rc-type-line');
      const rec=t.record,lastT=t.last;
      line.textContent=`${t.label}: rekord ${fmt(toUnit(rec.weightKg))} ${unit()} × ${rec.reps} (${dayLabel(rec.date)}) · minule ${fmt(toUnit(lastT.weightKg))} ${unit()} × ${lastT.reps}${lastT.rir!==null&&lastT.rir!==undefined?' · RIR '+lastT.rir:''}`;
      row.append(line);
      if(type!=='top'){
        const tsp=sparkline(t.series,(p.exerciseName||p.exerciseId)+' '+t.label.toLowerCase());
        if(tsp)row.append(tsp);
      }
    });
    if(p.machineSetup?.note){
      row.append(el('p',`Nastavení stroje: ${p.machineSetup.note}`,'rc-type-line'));
    }
    if(p.setupResetAt){
      row.append(el('p',`Nastavení stroje se změnilo, srovnávací řada běží od ${dayLabel(new Date(p.setupResetAt).toISOString().slice(0,10))} — starší výkony na jiném nastavení do trendu nepočítám.`,'rc-type-line'));
    }
    const pred=p.prediction;
    if(pred?.available){
      const line=el('p',undefined,'rc-predict');
      line.textContent=`Predikce: ${pred.milestoneText}.`;
      row.append(line);
      if(pred.stagnationRisk)row.append(el('p','Riziko stagnace: při současném trendu je stagnace pravděpodobná do ~2 týdnů.','rc-predict-risk'));
    }
    box.append(row);
  });
  return box;
}

/* Balíček E: mapa tvrdých sérií a regenerace za 7/14 dní.
 * Tvrdá série = RIR 0–2, RPE 8+, selhání, rest-pause nebo top set
 * (jádro hardSetsByMuscle). Silueta v režimu load, vlastní legenda,
 * protože vestavěná mluví o pracovních sériích plánu. */
let hardWindow=7;
function hardSetsBlock(){
  const box=section('Tvrdé série a regenerace','Místo pouhého objemu: kolik sérií bylo opravdu blízko selhání (RIR 0–2, RPE 8+, selhání, rest-pause, top set) a jak jsou svaly zregenerované. Prostá série bez zapsaného RIR se jako tvrdá nepočítá — RIR zapisuješ přímo u série v tréninku.');
  const hs=analysis?.hardSets;
  if(!hs?.windows){box.append(emptyState('Tvrdé série se ukážou po prvních zapsaných trénincích s RIR, selháním nebo rest-pause.','Otevřít moje tréninky',()=>{close();window.OpenGymTrainingHub?.open?.('today');}));return box;}
  const toggle=el('div',undefined,'rc-toggle');
  toggle.setAttribute('role','group');toggle.setAttribute('aria-label','Období tvrdých sérií');
  [7,14].forEach(days=>{
    const b=btn(days+' dní',()=>{hardWindow=days;draw();},'rc-btn rc-toggle-btn'+(hardWindow===days?' is-on':''));
    b.setAttribute('aria-pressed',String(hardWindow===days));
    toggle.append(b);
  });
  box.append(toggle);
  const win=hs.windows[hardWindow]||hs.windows[7];
  const groups=win.groups.filter(g=>g.hardSets>0||g.workingSets>0);
  if(!groups.length){
    box.append(emptyState(`Za posledních ${hardWindow} dní žádné pracovní série. Zkus delší období.`,'Zobrazit 14 dní',()=>{hardWindow=14;draw();}));
    return box;
  }
  const silApi=globalThis.RepApexBodySilhouette;
  let silWrap=null;
  if(silApi?.html){
    const back=win.byGroup.back;
    silWrap=el('div');
    silWrap.innerHTML=silApi.html({mode:'load',legend:false,entries:[
      ...win.groups.map(g=>({key:g.groupId,value:g.hardSets,
        detail:`${fmt(g.hardSets)} tvrdých sérií za ${hardWindow} dní`})),
      {key:'traps',value:back?back.hardSets:0,
        detail:`součást zad, ${fmt(back?back.hardSets:0)} tvrdých sérií za ${hardWindow} dní`},
    ]});
    box.append(silWrap);
    box.append(el('p',`Postava: tvrdé série za ${hardWindow} dní vůči nejzatíženějšímu svalu (plná červená), přirozený tón = žádná tvrdá série. Klepnutím na sval nebo řádek seznamu zobrazíš detail.`,'rc-muted'));
  }
  if(silWrap){
    silApi.bindSelection(silWrap);
    silApi.activate(silWrap);
  }
  return box;
}

/* Balíček E: export/import po sériích (CSV) a obnovení JSON zálohy.
 * Import vždy nejdřív náhled; data se mění až potvrzením a duplicity
 * ani konflikty se nikdy nepřepisují. */
let importPreview=null;
async function shareOrDownload(file,title){
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title});
      return 'shared';
    }
  }catch(e){
    if(e?.name==='AbortError')return 'aborted';
  }
  const url=URL.createObjectURL(file);
  const a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  return 'downloaded';
}
async function exportSetsCsv(){
  let core;
  try{core=await ensureCore();}catch{say('Modul kouče se nenačetl, CSV nelze vytvořit.',true);return;}
  const lib=exerciseLibrary(state());
  const nameOf=id=>{const ex=lib.find(x=>x.id===id);return ex?(displayName(ex)||ex.n||id):id;};
  const {filename,text,rows}=core.buildSetsCsv(state(),{nameOf});
  const file=new File([text],filename,{type:'text/csv'});
  const how=await shareOrDownload(file,'Série RepApex Coach (CSV)');
  say(how==='aborted'
    ?'Sdílení CSV bylo zrušeno.'
    :`CSV ${filename} obsahuje ${rows} řádků sérií a ${how==='shared'?'bylo předáno ke sdílení':'se stahuje'}.`);
}
function pickFile(accept,onText){
  const input=document.createElement('input');
  input.type='file';input.accept=accept;input.style.display='none';
  input.onchange=async()=>{
    const file=input.files?.[0];
    input.remove();
    if(!file)return;
    try{onText(await file.text(),file.name);}
    catch{say('Soubor se nepodařilo přečíst.',true);}
  };
  document.body.append(input);
  input.click();
}
async function previewCsvImport(text,filename){
  let core;
  try{core=await ensureCore();}catch{say('Modul kouče se nenačetl, import nelze připravit.',true);return;}
  const parsed=core.parseSetsCsv(text);
  const plan=core.planCsvImport(state(),parsed);
  importPreview={kind:'csv',filename,parsed,plan};
  await draw();
  say(`Náhled importu ${filename}: ${plan.newSets} nových sérií, ${plan.duplicates} duplicit, ${plan.conflicts} konfliktů. Nic zatím není změněné.`);
}
async function previewJsonImport(text,filename){
  let core;
  try{core=await ensureCore();}catch{say('Modul kouče se nenačetl, import nelze připravit.',true);return;}
  const plan=core.planJsonImport(state(),text);
  importPreview={kind:'json',filename,text,plan};
  await draw();
  say(plan.ok
    ?`Náhled zálohy ${filename}: ${plan.workouts} tréninků a ${plan.routines} sestav. Nic zatím není změněné.`
    :plan.error,!plan.ok);
}
async function confirmImport(){
  if(!importPreview)return;
  let core;
  try{core=await ensureCore();}catch{say('Modul kouče se nenačetl, import nelze provést.',true);return;}
  const preview=importPreview;
  if(preview.kind==='csv'){
    let result=null;
    commit(S=>{try{window.RepApexStyles?.pushSnapshot?.(S,'Před importem CSV historie');}catch{} result=core.applyCsvImport(S,preview.parsed,{confirm:true});});
    importPreview=null;analysisAt=0;
    await draw();
    say(`Import hotový: přidáno ${result.addedSets} sérií v ${result.addedWorkouts} nových trénincích, přeskočeno ${result.duplicates} duplicit a ${result.conflicts} konfliktů.`);
    return;
  }
  if(!confirm(`Opravdu přepsat všechna současná data zálohou ${preview.filename} (${preview.plan.workouts} tréninků, ${preview.plan.routines} sestav)? Současná data (${preview.plan.currentWorkouts} tréninků) se nahradí.`))return;
  let result=null;
  commit(S=>{
    let snaps=null;
    try{window.RepApexStyles?.pushSnapshot?.(S,'Před obnovou zálohy '+preview.filename);snaps=S.repapexCoach?.snapshots;}catch{}
    result=core.applyJsonImport(S,preview.text,{confirm:true});
    if(snaps&&result?.applied){S.repapexCoach=S.repapexCoach||{};S.repapexCoach.snapshots=snaps;}
  });
  importPreview=null;analysisAt=0;
  await draw();
  say(result?.applied
    ?`Záloha ${preview.filename} obnovena: ${result.workouts} tréninků, ${result.routines} sestav.`
    :'Zálohu se nepodařilo obnovit, data zůstala beze změny.',!result?.applied);
}
function importPreviewBlock(){
  if(!importPreview)return null;
  const box=el('div',undefined,'rc-import-preview');
  const {kind,filename,plan}=importPreview;
  box.append(el('strong',`Náhled importu: ${filename}`));
  if(kind==='csv'){
    box.append(el('p',`${plan.totalRows} platných řádků${plan.dateFrom?` (${dayLabel(plan.dateFrom)} – ${dayLabel(plan.dateTo)})`:''}, cviky: ${plan.exercises.slice(0,8).join(', ')}${plan.exercises.length>8?'…':''}. Přibude ${plan.newSets} sérií (${plan.newWorkouts} nových tréninků), přeskočí se ${plan.duplicates} duplicit a ${plan.conflicts} konfliktů — existující data se nepřepisují.`));
    if(plan.errors?.length){
      box.append(el('p',`${plan.errors.length} řádků je neplatných a přeskočí se: ${plan.errors.slice(0,5).map(e=>`řádek ${e.line} (${e.message})`).join('; ')}${plan.errors.length>5?'…':''}`,'rc-import-errors'));
    }
    const actions=el('div',undefined,'rc-actions');
    actions.append(
      btn(`Importovat ${plan.newSets} sérií`,confirmImport,'rc-btn rc-primary'),
      btn('Zrušit',()=>{importPreview=null;draw();},'rc-btn rc-ghost'),
    );
    box.append(actions);
  }else if(plan.ok){
    box.append(el('p',`Záloha obsahuje ${plan.workouts} tréninků a ${plan.routines} sestav. Obnovení přepíše všechna současná data (${plan.currentWorkouts} tréninků, ${plan.currentRoutines} sestav). Před obnovením doporučuju vytvořit čerstvou zálohu současných dat.`));
    const actions=el('div',undefined,'rc-actions');
    actions.append(
      btn('Přepsat data zálohou',confirmImport,'rc-btn rc-primary'),
      btn('Zrušit',()=>{importPreview=null;draw();},'rc-btn rc-ghost'),
    );
    box.append(actions);
  }else{
    box.append(el('p',plan.error,'rc-import-errors'));
    box.append(btn('Zavřít náhled',()=>{importPreview=null;draw();},'rc-btn rc-ghost'));
  }
  return box;
}

function backupBlock(){
  const box=section('Data a záloha','JSON záloha je stejný formát jako export v Nastavení → Data a záloha a jde obnovit tady i v Nastavení. CSV obsahuje historii po jednotlivých sériích (datum, cvik, typ série, váha, opakování, RIR, nastavení stroje) a jde importovat zpět — vždy s náhledem, duplicity se přeskočí.');
  const last=coachState().lastBackupAt;
  const stale=!Number.isFinite(last)||(Date.now()-last)>7*86400000;
  const line=el('p',undefined,stale?'rc-backup-stale':'rc-muted');
  line.textContent=Number.isFinite(last)
    ?`Poslední záloha: ${new Date(last).toLocaleString('cs-CZ')}${stale?' — starší než 7 dní, doporučuju novou.':''}`
    :'Zatím žádná záloha — doporučuju vytvořit první.';
  box.append(line);
  const actions=el('div',undefined,'rc-actions');
  actions.append(
    btn('Vytvořit zálohu (uložit na Drive přes sdílení)',shareBackup,'rc-btn rc-primary'),
    btn('Obnovit ze zálohy JSON',()=>pickFile('.json,application/json',previewJsonImport)),
    btn('Export sérií do CSV',exportSetsCsv),
    btn('Import sérií z CSV',()=>pickFile('.csv,text/csv',previewCsvImport)),
  );
  box.append(actions);
  const preview=importPreviewBlock();
  if(preview)box.append(preview);
  return box;
}

function alertCard(a){
  const card=el('article',undefined,'rc-alert '+severityClass(a.severity));
  const head=el('div',undefined,'rc-alert-head');
  const sevIcon=severityRank(a.severity)===0?'⚠ ':severityRank(a.severity)===1?'● ':'i ';
  head.append(el('span',sevIcon+severityLabel(a.severity),'rc-chip'),el('h3',a.title||a.exerciseName||'Upozornění kouče'));
  card.append(head);
  if(a.exerciseName&&a.title)card.append(el('p',a.exerciseName,'rc-alert-ex'));
  if(a.detail)card.append(el('p',a.detail,'rc-alert-detail rx-decision'));
  const per=analysis?.perExercise?.[a.exerciseId];
  const days=a.daysWithoutProgress??per?.daysSinceImprovement??per?.daysSinceProgress;
  const exposures=per?.exposuresSinceImprovement;
  const last=per?.recent||per?.lastPerformances||a.lastPerformances;
  const facts=[];
  if(Number.isFinite(exposures)&&exposures>0)facts.push(`${exposures} ${exposures>=5?'tréninků':exposures===1?'trénink':'tréninky'} cviku bez zlepšení${Number.isFinite(days)?` za ${days} dní`:''}`);
  else if(Number.isFinite(days))facts.push(`${days} dní bez progresu`);
  if(Array.isArray(last)&&last.length)facts.push('poslední top sety: '+last.slice(-3).map(x=>typeof x==='string'?x:`${fmt(toUnit(Number(x.top?.weightKg??x.weightKg??x.w)))} ${unit()} × ${x.top?.reps??x.reps??x.r??'—'}`).join(' · '));
  if(facts.length)card.append(el('p','Proč: '+facts.join(' · ')+'.','rc-facts rc-why rx-decision'));
  const sp=sparkline(per?.e1rmSeries,a.exerciseName||per?.exerciseName||'cvik');
  if(sp)card.append(sp);

  const actions=el('div',undefined,'rc-actions');
  const kind=a.action?.kind;
  const routines=a.exerciseId?routinesWith(a.exerciseId):[];
  let select=null;
  if((kind==='add-backoff'||kind==='add-rp-block'||kind==='swap')&&routines.length>1){
    select=el('select');select.setAttribute('aria-label','Sestava pro úpravu');
    routines.forEach(r=>select.append(new Option(r.name,r.id)));
    actions.append(select);
  }
  if(kind==='add-backoff'){
    if(routines.length)actions.append(btn('Použít: přidat back-off sérii',()=>applyAddBackoff(a,select),'rc-btn rc-primary'));
    else card.append(el('p','Doporučení: přidej jednu back-off sérii na 80 % top setu. Cvik není v žádné sestavě, takže ji nelze přidat automaticky.','rc-muted'));
  }else if(kind==='add-rp-block'){
    if(routines.length)actions.append(btn('Použít: přidat rest-pause blok',()=>applyAddRpBlock(a,select),'rc-btn rc-primary'));
    else card.append(el('p','Doporučení: u poslední série přidej rest-pause blok (mikro-pauza 15 s). Cvik není v žádné sestavě, takže ho nelze přidat automaticky.','rc-muted'));
  }else if(kind==='swap'){
    const alts=alternativesFor(a);
    if(alts.length&&routines.length){
      const list=el('div',undefined,'rc-alts');
      alts.forEach(alt=>{
        list.append(btn('Nahradit: '+(alt.name||alt.exerciseId),()=>{
          const routine=pickRoutine(a,select)||routines[0];
          list.replaceChildren();
          list.append(el('p',`Opravdu nahradit cvik ${a.exerciseName||a.exerciseId} cvikem ${alt.name||alt.exerciseId} v sestavě ${routine.name}? Historie se nemění.`));
          list.append(btn('Ano, nahradit',()=>applySwap(a,alt,routine.id),'rc-btn rc-primary'),btn('Zpět',()=>draw()));
        }));
      });
      card.append(list);
    }else card.append(el('p','Doporučení: zkus na pár týdnů vyměnit cvik za variantu na stejnou partii. Vhodnou náhradu se nepodařilo určit automaticky.','rc-muted'));
  }else if(kind==='deload'){
    if(!deloadActive())actions.append(btn('Naplánovat deload',()=>planDeload(a),'rc-btn rc-primary'));
    card.append(el('p','Deload: objem −40 %, rezerva RIR 2–3, žádná série do selhání. Sestavy se nemění, jen si pohlídáš lehčí týden.','rc-muted'));
  }
  actions.append(btn('Skrýt na 7 dní',()=>dismiss(a),'rc-btn rc-ghost'));
  card.append(actions);
  return card;
}


/* Balíček I: beat-the-logbook, kalkulačka kotoučů + zahřívací rampa,
 * rozpočet selhání, extrémní protažení, widowmaker, snapshoty. */
let stretchTimerId=null;
function toolsBlock(){
  const styles=window.RepApexStyles;
  const box=section('Nástroje a cíle',
    'Cíl top série proti historii, rozpis kotoučů, zahřívací rampa a rozpočet selhání podle stylu aktivního plánu.');
  const style=analysis?.style;
  if(style)box.append(el('p','Aktivní styl: '+style.name
    +(style.confidence?' (jistota '+style.confidence+' %)':'')
    +((style.reasons||[]).length?' — '+style.reasons.join('; '):'')
    +(style.progressionRule?'. Progrese: '+style.progressionRule:''),'rc-muted'));
  const fb=analysis?.failureBudget;
  if(fb&&fb.label)box.append(el('p',fb.label,fb.over?'rc-backup-stale':'rc-muted'));

  // Beat the logbook: cviky s historií, nejnovější nahoře.
  const per=Object.values(analysis?.perExercise||{})
    .filter(x=>x.beatLogbook).sort((a,b)=>(b.lastTs||0)-(a.lastTs||0)).slice(0,6);
  if(per.length){
    box.append(el('h3','Beat the logbook — cíl top série','rc-subhead'));
    for(const x of per){
      const prs=(x.repRangePRs||[]).filter(r=>r.best).map(r=>r.label).join(' · ');
      box.append(el('p',x.exerciseName+': '+x.beatLogbook.label+(prs?' | PR: '+prs:''),'rc-facts'));
    }
  }

  // Kalkulačka kotoučů + rampa.
  if(styles?.plateCalculator){
    const row=el('div',undefined,'rc-tools-row');
    const input=el('input');input.type='number';input.min='20';input.step='2.5';input.inputMode='decimal';
    input.value='100';input.setAttribute('aria-label','Cílová váha v kg');
    const out=el('p','','rc-facts');
    const update=()=>{
      const total=Number(String(input.value).replace(',','.'));
      if(!Number.isFinite(total)||total<20){out.textContent='Zadej váhu aspoň 20 kg (osa).';return;}
      const plates=styles.plateCalculator(total);
      const ramp=styles.warmupRamp(total).map(r=>r.weightKg+' kg × '+r.reps+' ('+r.percent+' %)').join(' · ');
      out.textContent=plates.label+'. Zahřívací rampa: '+ramp+'.';
    };
    input.oninput=update;
    const lab=el('label','Kotouče a rampa pro váhu (kg)');lab.append(input);
    row.append(lab);box.append(row,out);update();
  }

  // Extrémní protažení (Doggcrapp) + widowmaker počítadlo.
  const stretch=styles?.stretchTimer?styles.stretchTimer(60):null;
  if(stretch){
    const row=el('div',undefined,'rc-tools-row');
    const label=el('span',stretch.label+': '+stretch.instruction,'rc-muted');
    const startBtn=btn('Spustit 60 s',()=>{
      let left=stretch.seconds;
      startBtn.disabled=true;
      label.textContent='Extrémní protažení: zbývá '+left+' s';
      clearInterval(stretchTimerId);
      stretchTimerId=setInterval(()=>{
        left--;
        if(left<=0){
          clearInterval(stretchTimerId);
          label.textContent='Extrémní protažení hotovo.';
          startBtn.disabled=false;
          try{navigator.vibrate?.([200,100,200]);}catch{}
        }else label.textContent='Extrémní protažení: zbývá '+left+' s';
      },1000);
    });
    row.append(startBtn,label);box.append(row);
  }
  if(styles?.widowmakerProgress){
    const row=el('div',undefined,'rc-tools-row');
    const input=el('input');input.type='number';input.min='0';input.max='40';input.inputMode='numeric';
    input.value='0';input.setAttribute('aria-label','Widowmaker hotová opakování');
    const out=el('span','','rc-facts');
    const update=()=>{out.textContent=styles.widowmakerProgress(Number(input.value)||0,20).label;};
    input.oninput=update;
    const lab=el('label','Widowmaker (cíl 20) — hotovo');lab.append(input);
    row.append(lab,out);box.append(row);update();
  }

  // Snapshoty: automatické před importem/obnovou/doporučením.
  const snaps=analysis?.snapshots||coachState().snapshots||[];
  box.append(el('h3','Automatické snapshoty','rc-subhead'));
  if(!snaps.length){
    box.append(el('p','Zatím žádné. Snapshot vznikne automaticky před importem plánu, obnovou zálohy a použitím doporučení kouče (max 5).','rc-muted'));
  }else{
    [...snaps].reverse().forEach(snap=>{
      const row=el('div',undefined,'rc-tools-row');
      row.append(el('span',snap.label+' · '+new Date(snap.at).toLocaleString('cs-CZ'),'rc-muted'));
      row.append(btn('Obnovit snapshot',async()=>{
        if(!confirm('Obnovit snapshot „'+snap.label+'“? Sestavy, plány a nastavení kouče se vrátí do tohoto stavu; historie tréninků zůstane.'))return;
        let core;try{core=await ensureCore();}catch{say('Modul kouče se nenačetl.',true);return;}
        let result=null;
        commit(S=>{result=core.restoreSnapshot(S,snap.id);});
        analysisAt=0;await draw();
        say(result?.ok?'Snapshot obnoven: '+result.label:(result?.error||'Obnova se nezdařila.'),!result?.ok);
      }));
      box.append(row);
    });
  }
  return box;
}

function settingsBlock(){
  const box=section('Nastavení kouče','Vypnutá funkce nic nemění ani nenavrhuje. Nastavení se ukládá do tvých dat, starší data bez nastavení znamenají vše zapnuté.');
  const settings=state().repapexCoach?.settings||{};
  const row=(key,label,sub)=>{
    const wrap=el('label',undefined,'rc-setting');
    const input=el('input');input.type='checkbox';input.checked=settings[key]!==false;
    input.setAttribute('aria-label',label);
    input.onchange=()=>{
      commit(S=>{S.repapexCoach.settings={...(S.repapexCoach.settings||{}),[key]:input.checked};});
      say(label+': '+(input.checked?'zapnuto':'vypnuto')+'.');
    };
    const texts=el('span');texts.append(el('strong',label),el('small',sub,'rc-muted'));
    wrap.append(input,texts);return wrap;
  };
  box.append(
    row('autoregulation','Autoregulace podle zahřívacích sérií','Návrh úpravy top váhy po zahřátí; nikdy se nepoužije sám.'),
    row('smartRest','Chytrá pauza','Prodlouží pauzu po sérii u selhání, zkrátí jen po sérii nad cílem bez selhání.'),
  );
  /* Balíček 5: klidnější kouč — přepínač jako tlačítko (ne checkbox),
   * výchozí vypnuto = dosavadní prahy. Volba aditivně v
   * S.repapexCoach.settings.calmCoach, přežije zálohu/obnovu. */
  const calm=settings.calmCoach!==false;
  const calmWrap=el('div',undefined,'rc-setting rc-setting-calm');
  const calmTexts=el('span');
  calmTexts.append(
    el('strong','Klidnější kouč'),
    el('small',calm
      ?'Zapnuto (výchozí): stagnace až po 28 dnech bez nového maxima (aspoň 4 tréninky cviku), pokles až po 2 slabších trénincích, v týdnu s rekordem ticho, u cviku jen jeden návrh. Když chybí předepsané série, nejdřív je doplň.'
      :'Vypnuto: stagnace po cca 14 dnech bez zlepšení (aspoň 3 tréninky cviku), pokles už po jednom slabším tréninku, časné varování z trendu.','rc-muted'),
  );
  const calmBtn=btn(calm?'Klidnější kouč: zapnuto ✓':'Klidnější kouč: vypnuto',()=>{
    commit(S=>{S.repapexCoach.settings={...(S.repapexCoach.settings||{}),calmCoach:!calm};});
    analysisAt=0;draw();
    say('Klidnější kouč '+(calm?'vypnut — platí dosavadní prahy stagnace (14/28 dní).':'zapnut — stagnace se hlásí až po 28 dnech, výměna cviku až po 56 dnech.'));
  },'rc-btn rc-calm-toggle'+(calm?' is-on':''));
  calmBtn.setAttribute('aria-pressed',String(calm));
  calmWrap.append(calmTexts,calmBtn);
  box.append(calmWrap);
  return box;
}

async function draw(){
  if(!overlay)return;
  body.replaceChildren();notice.textContent='';
  body.append(el('p','Analyzuji tvoje tréninky…','rc-muted'));
  await analyze();
  if(!overlay)return;
  body.replaceChildren();
  if(analysisError){
    const box=section('Kouč není k dispozici','Analýzu se nepodařilo načíst. Zkus to prosím znovu.');
    box.append(btn('Zkusit znovu',()=>{analysisAt=0;draw();},'rc-btn rc-primary'));
    body.append(box);return;
  }
  /* Upozornění nahoře, řazená podle závažnosti — souhrn, regenerace
   * a trendy až pod nimi. */
  const alerts=(analysis.alerts||[]).filter(a=>!isDismissed(a)).sort((x,y)=>severityRank(x.severity)-severityRank(y.severity));
  const box=section('Upozornění',alerts.length?'Seřazeno podle důležitosti. Nic se nemění bez tvého potvrzení.':'Žádná aktivní upozornění.');
  if(!alerts.length)box.append(emptyState('Všechny sledované cviky se vyvíjejí podle plánu. Pokračuj v zápisu a kouč tě upozorní, až bude potřeba zásah.','Aktualizovat analýzu',()=>{analysisAt=0;draw();}));
  alerts.forEach(a=>box.append(alertCard(a)));
  body.append(box);
  const stack=undoStack();
  if(stack.length){
    const ubox=section('Změny kouče');
    [...stack].reverse().forEach((u,i)=>{
      ubox.append(el('p',`${u.label} · ${new Date(u.at).toLocaleString('cs-CZ')}${i===0?' · poslední':''}`,'rc-muted'));
    });
    ubox.append(btn('Vrátit poslední změnu',undoLast));
    body.append(ubox);
  }
  body.append(weeklyBlock());
  body.append(readinessBlock());
  body.append(hardSetsBlock());
  body.append(recoveryBlock());
  body.append(trendsBlock());
  body.append(toolsBlock());
  body.append(settingsBlock());
  body.append(backupBlock());
}

function close(){unsubscribe?.();unsubscribe=null;document.querySelectorAll('.rc-overlay').forEach(n=>n.remove());overlay=body=notice=null;document.body.style.overflow=oldOverflow||'';previous?.focus?.();}
function open(){
  if(overlay&&overlay.isConnected)return;
  overlay=body=notice=null;
  document.querySelectorAll('.rc-overlay').forEach(n=>n.remove());
  weeklyCounted=false;
  previous=document.activeElement;oldOverflow=document.body.style.overflow;
  overlay=el('div',undefined,'rc-overlay');
  const dialog=el('section',undefined,'rc-panel');
  dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Kouč');
  const header=el('header',undefined,'rc-header');
  const title=el('div');title.append(el('p','REPAPEX / PROGRES','rc-eyebrow'),el('h1','Kouč'));
  const exit=btn('Zavřít',close);header.append(title,exit);
  notice=el('p','','rc-notice');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
  body=el('div',undefined,'rc-body');
  dialog.append(header,notice,body);overlay.append(dialog);
  overlay.onclick=e=>{if(e.target===overlay)close();};
  overlay.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.key==='Tab'){const nodes=[...dialog.querySelectorAll('button,input,select,summary')].filter(n=>!n.disabled&&n.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  };
  document.body.append(overlay);document.body.style.overflow='hidden';
  draw();exit.focus();
  unsubscribe=store.subscribe((now,old)=>{if(now.S.workouts!==old.S.workouts||now.S.routines!==old.S.routines||now.S.repapexCoach!==old.S.repapexCoach){analysisAt=0;draw();}});
}

/* Home card (same mount contract as repapex-goals mountCard).
 * Balíček L: připravenost jako velké číslo s důvodem a pruhem, pod ní
 * nejdůležitější návrh kouče i s „proč“ (detail + fakta stagnace).
 * Použití návrhu zůstává v kouči (potvrzení + undo), domov jen vede. */
function mountCard(container){
  const host=el('section',undefined,'rc-home-card');container.append(host);
  let dead=false;
  async function render(){
    if(dead)return;
    host.replaceChildren();
    const header=el('div',undefined,'rc-home-heading');
    header.append(el('h2','Kouč'),btn('Otevřít kouče',open,'rc-text-button'));
    host.append(header);
    await analyze();
    if(dead)return;
    if(analysisError){host.append(emptyState('Analýza progresu se nepodařila načíst.','Zkusit znovu',()=>{analysisAt=0;render();}));return;}
    const r=analysis.readiness;
    if(r&&r.score!==null&&r.score!==undefined){
      const ready=el('div',undefined,'rc-home-ready-block');
      const head=el('div',undefined,'rc-ready-head');
      head.append(el('strong',r.confidence==='low'?`cca ${r.scoreDisplay??r.score} %`:`${r.score} %`,'rc-ready-score rc-num rc-ready-'+r.band),
        el('span','Připravenost · '+r.label,'rc-chip rc-ready-chip-'+r.band));
      const bar=el('div',undefined,'rc-bar');
      bar.setAttribute('role','img');
      bar.setAttribute('aria-label',`Připravenost ${r.score} %, ${r.label.toLowerCase()}: ${r.reason}`);
      const fill=el('div',undefined,'rc-bar-fill rc-ready-fill-'+r.band);
      fill.style.width=`${Math.max(0,Math.min(100,r.score))}%`;
      bar.append(fill);
      ready.append(head,bar,el('p',`Proč: ${r.reason}. ${r.advice||''}`.trim(),'rc-home-ready rx-decision rc-ready-'+r.band));
      host.append(ready);
    }else if(r){
      host.append(el('p','Připravenost: '+(r.reason||'zatím málo dat.'),'rc-home-ready rx-decision'));
    }
    const alerts=(analysis.alerts||[]).filter(a=>!isDismissed(a)).sort((x,y)=>severityRank(x.severity)-severityRank(y.severity));
    if(!alerts.length){host.append(el('p','Žádná aktivní upozornění — progres jde správným směrem.','rc-home-ok rx-decision'));return;}
    const a=alerts[0];
    const per=analysis.perExercise?.[a.exerciseId];
    const days=a.daysWithoutProgress??per?.daysSinceImprovement??per?.daysSinceProgress;
    const exposures=per?.exposuresSinceImprovement;
    const why=[a.detail,
      Number.isFinite(exposures)&&exposures>0?`${exposures} ${exposures>=5?'tréninků':exposures===1?'trénink':'tréninky'} cviku bez zlepšení${Number.isFinite(days)?` za ${days} dní`:''}`
        :Number.isFinite(days)?`${days} dní bez progresu`:null].filter(Boolean).join(' ');
    const tip=el('div',undefined,'rc-home-tip');
    tip.append(el('p',a.title||a.exerciseName||'Návrh kouče','rc-home-alert rx-decision'));
    if(why)tip.append(el('p','Proč: '+why,'rc-home-why rx-decision'));
    if(alerts.length>1)tip.append(el('p',`A další ${alerts.length-1} ${alerts.length-1===1?'upozornění':'upozornění'} v kouči.`,'rc-muted'));
    tip.append(btn('Otevřít návrh kouče',open,'rc-btn rc-primary rc-home-open'));
    host.append(tip);
  }
  // Analýza kouče nesmí blokovat první vykreslení domova (v1.4.69):
  // první render karty odložíme na volný čas prohlížeče.
  if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{if(!dead)render();},{timeout:1500});
  else setTimeout(()=>{if(!dead)render();},300);
  const stop=store.subscribe((now,old)=>{if(now.S.workouts!==old.S.workouts||now.S.repapexCoach!==old.S.repapexCoach){analysisAt=0;render();}});
  return()=>{dead=true;stop();host.remove();};
}

/* Balíček L: data pro figuru ve statistikách (opengym-extended-stats)
 * — jedna analýza kouče, žádný druhý výpočet regenerace/tvrdých sérií. */
async function figureData(){
  await analyze();
  if(analysisError||!analysis)return null;
  return {
    recovery: analysis.recovery?.groups||[],
    hardWindows: analysis.hardSets?.windows||null,
    landmarks: analysis.landmarks?.groups||analysis.weeklySummary?.landmarks?.groups||[],
  };
}

/* Balíček C: vstup do kouče je jeden — rozcestník „Kouč“ v hubu
 * „Moje tréninky“ (hybrid-hub.js) + karta na domově. Záloha dat je
 * od v1.4.70 řádná sekce hubu, tlačítko se sem už nevkládá. */

/* In-workout hint: passive bar, never writes foreign values. */
let hintBar=null,hintDismissedFor=null,hintSig='';
/* Inline under the exercise info (after the set recommendation panel when present), never floating. */
function placeHintBar(){
  if(!hintBar)return;
  const inlinePanel=document.getElementById('repapex-inline-coach');
  const setrow=Array.from(document.querySelectorAll('#root .setrow')).find((n)=>n.getClientRects().length>0);
  if(inlinePanel&&inlinePanel.parentElement){
    // 3.6.0: stačí být ve stejné kartě (pořadí řeší CSS order) — přesné „hned za panelem“
    // se přetahovalo s fotkou stroje a smyčkou mutací.
    if(hintBar.parentElement!==inlinePanel.parentElement)inlinePanel.after(hintBar);
  }else if(setrow&&setrow.parentElement){
    if(hintBar.nextElementSibling!==setrow)setrow.parentElement.insertBefore(hintBar,setrow);
  }
}
async function renderHint(){
  const S=state();
  const active=S.active;
  if(!active||active.editingWorkoutId||!Array.isArray(active.entries)){hintBar?.remove();hintBar=null;hintSig='';return;}
  await analyze(false,{allowStale:true});
  if(analysisError||!analysis)return;
  // RepApex 3.2: v kartách tréninku jen upozornění k právě zobrazenému cviku (dřív první z celé sestavy).
  const curEntry=active.workoutView!=='list'&&Number.isInteger(active.cur)?active.entries[active.cur]:null;
  const ids=new Set(curEntry?[curEntry.id]:active.entries.map(e=>e.id));
  const relevant=(analysis.alerts||[]).filter(a=>a.exerciseId&&ids.has(a.exerciseId)&&!isDismissed(a)&&a.action?.kind!=='none'&&(['stagnant','long-stagnant','regressing'].includes(analysis.perExercise?.[a.exerciseId]?.status)||severityRank(a.severity)===0));
  if(!relevant.length){
    /* Balíček B: gentle recovery hint (<60 %) — informs, never blocks. */
    const recLow=[...ids].map(id=>analysis.perExercise?.[id]?.recovery).filter(r=>r?.low&&r.text)
      .sort((a,b)=>a.pct-b.pct)[0];
    if(!recLow){hintBar?.remove();hintBar=null;hintSig='';return;}
    const rkey=active.id+':recovery:'+recLow.groupId;
    if(hintDismissedFor===rkey)return;
    if(!hintBar){hintBar=el('div',undefined,'rc-hint rc-hint-rec');hintBar.setAttribute('role','status');hintSig='';}
    placeHintBar();
    if(!hintBar.parentElement)return;
    // Sig pojistka (v1.4.69): stejný hint se nepřekresluje — replaceChildren
    // na každou mutaci DOM živilo smyčku observer→render→mutace.
    const rsig=rkey+'|'+recLow.text;
    if(hintSig===rsig)return;
    hintSig=rsig;
    hintBar.replaceChildren(
      el('span',recLow.text+'.'),
      btn('Detail',()=>open(),'rc-text-button'),
      btn('Skrýt',()=>{hintDismissedFor=rkey;hintBar?.remove();hintBar=null;},'rc-text-button')
    );
    return;
  }
  const a=relevant[0];
  const key=active.id+':'+alertKey(a);
  if(hintDismissedFor===key)return;
  if(!hintBar){
    hintBar=el('div',undefined,'rc-hint');hintBar.setAttribute('role','status');hintSig='';
  }
  if(hintBar.className!=='rc-hint')hintBar.className='rc-hint';
  placeHintBar();
  if(!hintBar.parentElement)return;
  const per=analysis.perExercise?.[a.exerciseId];
  const days=a.daysWithoutProgress??per?.daysSinceImprovement??per?.daysSinceProgress;
  const exposures=per?.exposuresSinceImprovement;
  const tip=a.action?.kind==='add-rp-block'?'zkus dnes rest-pause u poslední série':a.action?.kind==='add-backoff'?'zkus dnes přidat back-off sérii':'zvaž doporučení kouče';
  const sig=key+'|'+tip+'|'+(exposures??'')+'|'+(days??'');
  if(hintSig===sig)return;
  hintSig=sig;
  hintBar.replaceChildren(
    el('span',`${a.exerciseName||'Cvik'}: ${Number.isFinite(exposures)&&exposures>0?exposures+(exposures>=5?' tréninků':exposures===1?' trénink':' tréninky')+' cviku bez zlepšení — ':Number.isFinite(days)?days+' dní bez progresu — ':''}${tip}.`),
    btn('Detail',()=>open(),'rc-text-button'),
    btn('Skrýt',()=>{hintDismissedFor=key;hintBar?.remove();hintBar=null;},'rc-text-button')
  );
}
let hintQueued=false;
const queueHint=()=>{if(hintQueued)return;hintQueued=true;requestAnimationFrame(()=>{hintQueued=false;renderHint();});};
store.subscribe((now,old)=>{if(now.S.active!==old.S.active||now.S.workouts!==old.S.workouts){if(now.S.workouts!==old.S.workouts)analysisAt=0;queueHint();}});
window.RepApexDomObserver?.subscribe(()=>queueHint(),{when:()=>!!state().active});
queueHint();

window.OpenGymCoach={open,close,mountCard,shareBackup,figureData,refresh:()=>{analysisAt=0;draw();queueHint();}};
export{open,close,mountCard};
