// Plan editor for custom (imported) plans: edit exercises, sets and
// techniques after import, with version history + undo. Saving bumps
// plan.dataVersion so prepared routines and in-progress workouts refresh
// through the existing core.refreshRoutine / overlayRows mechanism.
import {r as store} from './assets/useStore-DndfNqgN.js';
import {r as library} from './assets/exercises-CVUJgN8u.js';
const core=globalThis.OpenGymProgramsCore;
const state=()=>store.getState().S;
const clone=x=>JSON.parse(JSON.stringify(x));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const numOrNull=v=>{const t=String(v==null?'':v).trim().replace(',','.');if(!t)return null;const n=Number(t);return Number.isFinite(n)?n:null;};
let parserPromise=null;
function ensureParser(){
 if(globalThis.OpenGymPdfParser)return Promise.resolve(globalThis.OpenGymPdfParser);
 if(!parserPromise)parserPromise=new Promise((resolve,reject)=>{
  const s=document.createElement('script');
  s.src='./opengym-pdf-parser.js';
  s.onload=()=>globalThis.OpenGymPdfParser?resolve(globalThis.OpenGymPdfParser):reject(Error('Lokální PDF parser se nenačetl správně.'));
  s.onerror=()=>{parserPromise=null;reject(Error('Lokální PDF parser (opengym-pdf-parser.js) nebyl nalezen.'));};
  document.head.append(s);
 });
 return parserPromise;
}
function input(cls,value,attrs={}){const n=el('input',cls);n.value=value==null?'':value;for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;}
function button(text,fn,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;}
function generatedIntro(intro){const t=String(intro||'');return t.startsWith('Importovaný plán')&&t.includes('Struktura:');}
// Re-prepare stored routines of this plan from the edited data, preserving
// hybrid weights and entered workout values (same pattern as the built-in
// stale-routine refresh in opengym-programs.js).
function refreshPlanRoutines(plan){
 const want=plan.dataVersion||1;
 const stale=(state().routines||[]).filter(r=>r?.pdf?.planId===plan.id&&(r.pdf.planDataVersion||0)<want);
 for(const r of stale){
  try{
   const{prepared,remap}=core.refreshRoutine(state(),plan,r,library(state()));
   const patch=core.applyPrepared(state(),plan,prepared);
   store.getState().update(T=>{T.pdfPrograms=patch.pdfPrograms;T.routines=patch.routines;T.customEx=patch.customEx;
    for(const e of T.active?.entries||[]){if(e.rid!==r.id)continue;const nid=remap[e.id];if(nid&&nid!==e.id)e.id=nid;delete e.pdfRowsStamp;}});
  }catch(err){/* keep the old routine if refresh fails */}
 }
 if(stale.length){store.getState().saveNow?.();globalThis.OpenGymPrograms?.applyRuntime?.();}
}
function savePlanToStore(plan){
 store.getState().update(S=>{
  S.pdfPrograms=S.pdfPrograms||{};
  S.pdfPrograms.customPlans=S.pdfPrograms.customPlans||{};
  S.pdfPrograms.customPlans[plan.id]=plan;
  if(S.pdfPrograms.installed?.[plan.id])S.pdfPrograms.installed[plan.id].title=plan.title;
 });
 store.getState().saveNow?.();
}
let editorHandle=null,editorOpening=null;
async function openPlanEditor(planId,hooks={}){
 if(editorHandle&&document.querySelector('.ogp-editor-overlay'))return editorHandle;
 if(editorOpening)return editorOpening;
 editorOpening=openPlanEditorInner(planId,hooks);
 try{editorHandle=await editorOpening;return editorHandle;}
 finally{editorOpening=null;}
}
async function openPlanEditorInner(planId,hooks={}){
 document.querySelectorAll('.ogp-editor-overlay').forEach(n=>n.remove());
 const stored=state().pdfPrograms?.customPlans?.[planId];
 if(!stored)throw Error('Editor je dostupný jen pro vlastní (importované) plány. Vestavěný plán nejprve duplikuj.');
 const parser=await ensureParser();
 const work=clone(stored);
 const originalNotes=new Map();
 for(const w of stored.weeks||[])for(const s of w.sessions||[])(s.exercises||[]).forEach((ex,i)=>originalNotes.set(s.id+'|'+i,ex.shortNote||''));
 let wi=0,si=0,dirty=false,closed=false;
 const overlay=el('div','ogp-editor-overlay');
 const panel=el('section','ogp-panel ogp-editor-panel');
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Editor plánu');
 const header=el('header');
 const closeBtn=button('Zrušit',()=>close());
 const saveBtn=button('Uložit změny',()=>save(),'ogp-primary');
 header.append(closeBtn,el('h1',null,'Upravit plán'),saveBtn);
 const notice=el('p','ogp-notice');notice.setAttribute('role','status');
 const body=el('div','ogp-body ogp-editor-body');
 const errorsBox=el('div','ogp-editor-errors');
 const footer=el('div','ogp-editor-footer');
 panel.append(header,notice,body,errorsBox,footer);
 overlay.append(panel);
 document.body.append(overlay);
 const say=(t,err=false)=>{notice.textContent=t;notice.classList.toggle('ogp-error',err);};
 async function close(){if(closed)return;if(dirty&&!(window.RepApexDialog?await window.RepApexDialog.confirm('Zahodit neuložené změny?','Úpravy plánu, které jsi neuložil, se ztratí.',{ok:'Zahodit změny',cancel:'Pokračovat v úpravách',danger:true}):confirm('Zahodit neuložené změny plánu?')))return;closed=true;document.removeEventListener('keydown',onKey);overlay.remove();editorHandle=null;hooks.onClose?.();}
 const onKey=e=>{if(e.key==='Escape')close();};
 document.addEventListener('keydown',onKey);
 overlay.onclick=e=>{if(e.target===overlay)close();};
 body.addEventListener('input',()=>{dirty=true;});
 body.addEventListener('change',()=>{dirty=true;});
 const week=()=>work.weeks[wi];
 const session=()=>week()?.sessions?.[si];
 function collectSession(){
  const s=session();if(!s)return;
  const sesTitle=body.querySelector('[data-ed="sessionTitle"]');
  if(sesTitle&&sesTitle.value.trim()&&sesTitle.value.trim()!==s.title)s.title=sesTitle.value.trim();
  const weekLabel=body.querySelector('[data-ed="weekLabel"]');
  if(weekLabel&&weekLabel.value.trim()&&weekLabel.value.trim()!==week().label)week().label=weekLabel.value.trim();
  body.querySelectorAll('.ogp-editor-exercise').forEach(card=>{
   const ei=Number(card.dataset.ei);const ex=s.exercises[ei];if(!ex)return;
   const get=f=>card.querySelector('[data-ed="'+f+'"]');
   // Balíček A: patch-merge into the original exercise. Only fields whose
   // form value actually differs from the stored value enter the patch, so
   // untouched exercises (cluster, techniques, RP blocks, set notes...)
   // survive byte-identical and open+save without edits is a no-op.
   const patch={markReviewed:true};
   const name=get('name').value.trim()||ex.name;
   if(name!==ex.name){
    // Balíček C: přejmenování přepočítá knihovní přiřazení a sval podle
    // nového názvu (jinak statistiky dál klasifikují podle starého).
    const renamed=core.renameExerciseAssignment({...ex},name,library(state()));
    for(const f of['name','originalName','libraryId','canonicalName','matchedVia','muscleLabel','tg','bp'])patch[f]=renamed[f];
   }
   const ss=get('superset').value.trim().toUpperCase().slice(0,4);
   if((ss||null)!==(ex.supersetGroup||null))patch.supersetGroup=ss||null;
   const rpCount=Math.min(10,Math.round(numOrNull(get('rpCount').value)||0));
   if(rpCount>0){
    const rpFields={};
    if(rpCount!==(ex.restPause?.count||0))rpFields.count=rpCount;
    const micro=numOrNull(get('rpMicro').value)||15;
    if(micro!==(ex.restPause?.microRestSec??15))rpFields.microRestSec=micro;
    const blocksRaw=get('rpBlocks').value.trim();
    const blocks=blocksRaw?blocksRaw.split(/[,;\s]+/).map(x=>numOrNull(x)).filter(x=>x!=null&&x>=1).map(x=>Math.round(x)):[];
    const oldBlocks=ex.restPause?.repsPerBlock||[];
    if(blocks.join(',')!==oldBlocks.join(','))rpFields.repsPerBlock=blocks.length?blocks:undefined;
    if(!ex.restPause)patch.restPause={fields:{count:rpCount,microRestSec:micro,...blocks.length?{repsPerBlock:blocks}:{}}};
    else if(Object.keys(rpFields).length)patch.restPause={fields:rpFields};
   }else if(ex.restPause)patch.restPause=null;
   if(get('dropSet').checked){
    const dropFields={};
    const dc=Math.min(6,Math.max(1,Math.round(numOrNull(get('dropCount').value)||1)));
    if(dc!==(ex.dropSet?.count??1))dropFields.count=dc;
    const dp=numOrNull(get('dropPct').value);
    if(dp!==(ex.dropSet?.pct??null))dropFields.pct=dp;
    if(!ex.dropSet)patch.dropSet={fields:{count:dc,pct:dp}};
    else if(Object.keys(dropFields).length)patch.dropSet={fields:dropFields};
   }else if(ex.dropSet)patch.dropSet=null;
   patch.sets=[];
   card.querySelectorAll('.ogp-editor-set[data-set]').forEach(row=>{
    const g=f=>row.querySelector('[data-ed="'+f+'"]');
    const from=Number(row.dataset.set);
    const old=ex.sets[from]||{};
    const fields={};
    const kind=g('kind').value==='warmup'?'warmup':'working';
    if(kind!==(old.kind==='warmup'?'warmup':'working'))fields.kind=kind;
    const role=g('role').value||null;
    if(role!==(old.role||null))fields.role=role;
    const lo=numOrNull(g('repsMin').value),hi=numOrNull(g('repsMax').value);
    const repsMin=lo!=null?Math.round(lo):null,repsMax=hi!=null?Math.round(hi):null;
    if(repsMin!==(old.repsMin??null))fields.repsMin=repsMin;
    if(repsMax!==(old.repsMax??null))fields.repsMax=repsMax;
    const text=g('repsText').value.trim();
    if(text!==(old.repsText||''))fields.repsText=text||undefined;
    const openEnded=repsMax===null&&repsMin!=null&&/amrap|\+/i.test(text);
    if(openEnded&&old.openEnded!==true)fields.openEnded=true;
    else if(!openEnded&&old.openEnded===true&&('repsMin'in fields||'repsMax'in fields||'repsText'in fields))fields.openEnded=undefined;
    const rest=numOrNull(g('restSeconds').value);
    if(rest!==(old.restSeconds??null))fields.restSeconds=rest===null?undefined:rest;
    const wgt=numOrNull(g('weightKg').value);
    if(wgt!==((old.weightKg??old.weight)??null)){fields.weightKg=wgt===null?undefined:wgt;fields.weight=wgt===null?undefined:wgt;}
    const pct=numOrNull(g('factorPct').value);
    const factor=role==='backoff'&&pct!=null?Math.round(pct)/100:null;
    if(factor!==(old.weightFromTopSetFactor??null))fields.weightFromTopSetFactor=factor===null?undefined:factor;
    const rirM=/^(\d+)\s*(?:[-–]\s*(\d+))?$/.exec(g('rir').value.trim());
    const rir=rirM?[Number(rirM[1]),Number(rirM[2]||rirM[1])]:null;
    const oldRir=Array.isArray(old.rir)?old.rir:null;
    if(JSON.stringify(rir)!==JSON.stringify(oldRir))fields.rir=rir===null?undefined:rir;
    patch.sets.push({from,fields});
   });
   const note=get('shortNote').value;
   if(note!==(ex.shortNote||''))patch.shortNote=note;
   s.exercises[ei]=core.mergeEditedExercise(ex,patch);
  });
 }
 function setRow(set,seti,exName){
  // Balíček G: dvourádková karta místo 10sloupcové tabulky. Datový
  // kontrakt (data-ed pole) je beze změny, collectSession čte stejně.
  const row=el('div','ogp-editor-set');row.dataset.set=seti;
  const ctx=(exName||'Cvik')+', série '+(seti+1)+': ';
  const field=(label,node,mode)=>{
   const lab=el('label','ogp-editor-set-field');
   node.setAttribute('aria-label',ctx+label);
   if(mode)node.setAttribute('inputmode',mode);
   lab.append(el('span',null,label),node);
   return lab;
  };
  const kind=el('select');kind.dataset.ed='kind';
  [['working','pracovní'],['warmup','zahřívací']].forEach(([v,t])=>{const o=el('option',null,t);o.value=v;kind.append(o);});
  kind.value=set.kind==='warmup'?'warmup':'working';
  const role=el('select');role.dataset.ed='role';
  [['','—'],['top','▲ top set'],['backoff','back-off −20 %']].forEach(([v,t])=>{const o=el('option',null,t);o.value=v;role.append(o);});
  role.value=set.role||'';
  const lo=input('ogp-editor-num',set.repsMin,{type:'number',min:1,max:500});lo.dataset.ed='repsMin';
  const hi=input('ogp-editor-num',set.repsMax,{type:'number',min:1,max:500});hi.dataset.ed='repsMax';
  const txt=input('ogp-editor-txt',set.repsText||'',{type:'text',placeholder:'AMRAP'});txt.dataset.ed='repsText';
  const rest=input('ogp-editor-num',set.restSeconds,{type:'number',min:0,max:3600});rest.dataset.ed='restSeconds';
  const weight=input('ogp-editor-num',set.weightKg??set.weight,{type:'number',min:0,step:'0.25'});weight.dataset.ed='weightKg';
  const factor=input('ogp-editor-num',set.weightFromTopSetFactor!=null?Math.round(set.weightFromTopSetFactor*100):'',{type:'number',min:1,max:200});factor.dataset.ed='factorPct';
  const rir=input('ogp-editor-txt',set.rir?set.rir[0]+(set.rir[1]!==set.rir[0]?'-'+set.rir[1]:''):'',{type:'text',placeholder:'1-2'});rir.dataset.ed='rir';
  const del=button('×',()=>{collectSession();session().exercises[Number(row.closest('.ogp-editor-exercise').dataset.ei)].sets.splice(seti,1);dirty=true;render();});
  del.setAttribute('aria-label',ctx+'smazat sérii');
  del.className='ogp-editor-set-del';
  const row1=el('div','ogp-editor-set-row');
  row1.append(field('Typ',kind),field('Role',role),field('Opak. od',lo,'numeric'),field('Opak. do',hi,'numeric'),field('Text',txt));
  const row2=el('div','ogp-editor-set-row');
  row2.append(field('Pauza s',rest,'numeric'),field('Váha kg',weight,'decimal'),field('Back-off %',factor,'numeric'),field('RIR',rir),del);
  row.append(row1,row2);
  return row;
 }
 function exerciseCard(ex,ei){
  const card=el('section','ogp-card ogp-editor-exercise');card.dataset.ei=ei;
  const head=el('div','ogp-editor-ex-head');
  const nameIn=input('ogp-editor-ex-name',ex.name,{type:'text'});nameIn.dataset.ed='name';nameIn.setAttribute('list','ogp-editor-library');
  const up=button('↑',()=>{collectSession();const s=session();if(ei>0){[s.exercises[ei-1],s.exercises[ei]]=[s.exercises[ei],s.exercises[ei-1]];dirty=true;render();}});
  up.setAttribute('aria-label','Přesunout cvik nahoru');
  const down=button('↓',()=>{collectSession();const s=session();if(ei<s.exercises.length-1){[s.exercises[ei+1],s.exercises[ei]]=[s.exercises[ei],s.exercises[ei+1]];dirty=true;render();}});
  down.setAttribute('aria-label','Přesunout cvik dolů');
  const del=button('Smazat cvik',()=>{collectSession();session().exercises.splice(ei,1);dirty=true;render();});
  head.append(el('strong',null,(ei+1)+'.'),nameIn,up,down,del);
  card.append(head);
  const match=core.exactExercise(ex,library(state()));
  card.append(el('p','ogp-muted',match?'Knihovna: '+match.n:'Vlastní cvik (není v knihovně)'));
  const table=el('div','ogp-editor-sets');
  (ex.sets||[]).forEach((set,seti)=>table.append(setRow(set,seti,ex.name)));
  card.append(table);
  card.append(button('+ Přidat sérii',()=>{collectSession();ex.sets.push({kind:'working',role:null,repsMin:8,repsMax:12});dirty=true;render();}));
  const tech=el('div','ogp-editor-tech');
  const rpCount=input('ogp-editor-num',ex.restPause?ex.restPause.count:0,{type:'number',min:0,max:10});rpCount.dataset.ed='rpCount';
  const rpMicro=input('ogp-editor-num',ex.restPause?ex.restPause.microRestSec:15,{type:'number',min:0,max:300});rpMicro.dataset.ed='rpMicro';
  const rpBlocks=input('ogp-editor-txt',ex.restPause?.repsPerBlock?ex.restPause.repsPerBlock.join(','):'',{type:'text',placeholder:'3,2'});rpBlocks.dataset.ed='rpBlocks';
  const dropChk=input(null,'',{type:'checkbox'});dropChk.checked=!!ex.dropSet;dropChk.dataset.ed='dropSet';
  const dropCount=input('ogp-editor-num',ex.dropSet?.count??1,{type:'number',min:1,max:6});dropCount.dataset.ed='dropCount';
  const dropPct=input('ogp-editor-num',ex.dropSet?.pct??20,{type:'number',min:5,max:80});dropPct.dataset.ed='dropPct';
  const ssIn=input('ogp-editor-txt',ex.supersetGroup||'',{type:'text',placeholder:'SS1',maxLength:4});ssIn.dataset.ed='superset';
  const lab=(t,node)=>{const l=el('label','ogp-editor-tech-lab');l.append(el('span',null,t),node);return l;};
  tech.append(lab('Rest-pause počet',rpCount),lab('Mikro-pauza s',rpMicro),lab('RP opakování bloků',rpBlocks),lab('Shazovaná',dropChk),lab('Drop počet',dropCount),lab('Drop %',dropPct),lab('Superset skupina',ssIn));
  card.append(tech);
  const note=el('textarea','ogp-editor-note');note.value=ex.shortNote||'';note.rows=2;note.dataset.ed='shortNote';
  card.append(el('label','ogp-editor-note-lab','Krátká informace'),note);
  return card;
 }
 function render(){
  body.textContent='';
  const titleWrap=el('label','ogp-editor-field');
  const titleIn=input('ogp-editor-title',work.title,{type:'text'});titleIn.dataset.ed='planTitle';
  titleIn.addEventListener('input',()=>{work.title=titleIn.value;});
  titleWrap.append(el('span',null,'Název plánu'),titleIn);
  body.append(titleWrap);
  const nav=el('div','ogp-editor-nav');
  const weekSel=el('select');weekSel.setAttribute('aria-label','Týden plánu');
  work.weeks.forEach((w,i)=>{const o=el('option',null,w.label||'Týden '+w.number);o.value=i;weekSel.append(o);});
  weekSel.value=wi;
  weekSel.onchange=()=>{collectSession();wi=Number(weekSel.value);si=0;render();};
  const sesSel=el('select');sesSel.setAttribute('aria-label','Trénink');
  (week()?.sessions||[]).forEach((s,i)=>{const o=el('option',null,s.title);o.value=i;sesSel.append(o);});
  sesSel.value=si;
  sesSel.onchange=()=>{collectSession();si=Number(sesSel.value);render();};
  nav.append(weekSel,sesSel);
  body.append(nav);
  const names=el('div','ogp-editor-nav');
  const weekLabel=input('ogp-editor-txt',week()?.label||'',{type:'text'});weekLabel.dataset.ed='weekLabel';
  const sesTitle=input('ogp-editor-txt',session()?.title||'',{type:'text'});sesTitle.dataset.ed='sessionTitle';
  const lw=el('label','ogp-editor-field');lw.append(el('span',null,'Název týdne'),weekLabel);
  const ls=el('label','ogp-editor-field');ls.append(el('span',null,'Název tréninku'),sesTitle);
  names.append(lw,ls);
  body.append(names);
  const dl=el('datalist');dl.id='ogp-editor-library';
  for(const ex of library(state())){const o=el('option');o.value=ex.n;dl.append(o);}
  body.append(dl);
  const s=session();
  if(!s){body.append(el('p','ogp-muted','Tento týden neobsahuje samostatné tréninky k úpravě. Zvol jiný týden.'));footer.append(button('Uložit změny',()=>save(),'ogp-primary'));return;}
  (s.exercises||[]).forEach((ex,ei)=>body.append(exerciseCard(ex,ei)));
  const addRow=el('div','ogp-editor-add');
  const addName=input('ogp-editor-txt','',{type:'text',placeholder:'Název nového cviku'});addName.setAttribute('list','ogp-editor-library');
  addRow.append(addName,button('+ Přidat cvik',()=>{
   const name=addName.value.trim();if(!name){say('Zadej název cviku.',true);return;}
   collectSession();
   session().exercises.push({name,originalName:name,techniques:[],warnings:[],sets:[{kind:'working',role:null,repsMin:8,repsMax:12,restSeconds:90}],shortNote:''});
   dirty=true;render();
  }));
  body.append(addRow);
  footer.textContent='';
  if((stored.history||[]).length){
   footer.append(button('Vrátit předchozí verzi',undo));
   footer.append(el('span','ogp-muted','Uloženo '+stored.history.length+' předchozích verzí (verze dat '+(stored.dataVersion||1)+').'));
  }
  footer.append(button('Uložit změny',()=>save(),'ogp-primary'));
 }
 function finalize(plan){
  // Manually edited short notes survive; generated ones were cleared by
  // applyPlanEdit/restore for changed exercises and rebuild here.
  plan.shortNotes=parser.buildShortNotes(plan);
  if(generatedIntro(stored.introduction))plan.introduction=parser.buildIntroduction(plan,{sourceLabel:plan.sourceName});
  return plan;
 }
 function save(){
  collectSession();
  work.title=(work.title||'').trim();
  // Balíček A: open + save without edits must not bump dataVersion, push
  // history or regenerate notes - the stored plan stays identical.
  if(core.deepEqual(work,state().pdfPrograms?.customPlans?.[planId])){
   dirty=false;closed=true;document.removeEventListener('keydown',onKey);overlay.remove();editorHandle=null;
   hooks.onSaved?.(state().pdfPrograms.customPlans[planId]);
   return;
  }
  const errors=parser.validatePlan(work);
  errorsBox.textContent='';
  if(errors.length){
   errorsBox.append(el('strong',null,'Před uložením opravte:'));
   const ul=el('ul');errors.slice(0,12).forEach(e=>ul.append(el('li',null,e)));errorsBox.append(ul);
   say('Plán nelze uložit, opravte chyby.',true);return;
  }
  let next;
  try{next=core.applyPlanEdit(state().pdfPrograms.customPlans[planId],work);}
  catch(e){say(e.message,true);return;}
  // Restore short notes the user edited by hand (applyPlanEdit clears
  // generated notes of changed exercises so they can be regenerated).
  for(const w of next.weeks||[])for(const s of w.sessions||[])(s.exercises||[]).forEach((ex,i)=>{
   const edited=(work.weeks.find(x=>x.number===w.number)?.sessions.find(x=>x.id===s.id)?.exercises||[])[i];
   const orig=originalNotes.get(s.id+'|'+i);
   if(edited&&edited.shortNote&&edited.shortNote!==orig)ex.shortNote=edited.shortNote;
  });
  finalize(next);
  savePlanToStore(next);
  refreshPlanRoutines(next);
  dirty=false;closed=true;document.removeEventListener('keydown',onKey);overlay.remove();editorHandle=null;
  hooks.onSaved?.(next);
 }
 async function undo(){
  const current=state().pdfPrograms?.customPlans?.[planId];
  if(!current||!(current.history||[]).length)return;
  if(!(window.RepApexDialog?await window.RepApexDialog.confirm('Vrátit předchozí verzi plánu?','Současná verze se uloží do historie, takže vrácení půjde zopakovat.',{ok:'Vrátit verzi',cancel:'Zrušit'}):confirm('Vrátit plán na předchozí uloženou verzi? Současná verze se uloží do historie, takže vrácení půjde zopakovat.')))return;
  const restored=core.restorePlanVersion(current);
  if(!restored)return;
  finalize(restored);
  savePlanToStore(restored);
  refreshPlanRoutines(restored);
  dirty=false;closed=true;document.removeEventListener('keydown',onKey);overlay.remove();editorHandle=null;
  hooks.onSaved?.(restored);
 }
 render();
 saveBtn.focus();
 return{close};
}
globalThis.OpenGymPlanEditor={openPlanEditor,refreshPlanRoutines};
export{openPlanEditor,refreshPlanRoutines};
