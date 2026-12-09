// PDF catalogue is additive; the original routines, scheduler and progression remain intact.
import {r as store} from './assets/useStore-DndfNqgN.js';
import {openCheck,pdfDays} from './opengym-plan-check.js';
import {r as library} from './assets/exercises-CVUJgN8u.js';
import {c as startRoutine} from './assets/sheets-DObTDx8L.js';
import {t as ui} from './assets/useUI-DzNhKiG-.js';
import {cover,titleFor,appearanceButton,viewToggle,viewMode,scheduleNative} from './opengym-program-covers.js';
import {parsePdfWithGemini} from './opengym-pdf-import.js';
import {ensureTranslations,status as translationStatus,translateText,localizePlan} from './opengym-program-translations.js';
const core=globalThis.OpenGymProgramsCore;
const sources=[['fe-upper-lower','FE Upper/Lower · Acclimation'],['creeping-death','Creeping Death II'],['baby-groot','Baby Groot'],['intermediate-warlock','Intermediate Warlock'],['gamma-bomb','The Gamma Bomb']];
const cache=new Map(),presentations=new Map(),state=()=>store.getState().S,el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},button=(text,fn,cls='')=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
let overlay,body,notice,panel,previous,oldOverflow='',view='catalog',selectedPlan=null,selectedWeek=1,selectedSession=null,forms=[],frame=0;
function say(text,error=false){if(!notice)return;notice.textContent=text;notice.classList.toggle('ogp-error',error);}
const clone=x=>JSON.parse(JSON.stringify(x));
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
/* RepApex v2: týdny zadané jen odkazem na tréninky jiného týdne (sessionTemplateIds) rozepíšeme na vlastní tréninky.
   Jinak by týden 2 a 3 byly TÝMIŽ tréninky jako týden 1 – postup plánu by počítal 8 místo 16 tréninků,
   odcvičený den 1 by byl hotový ve všech týdnech a k tréninku by se nedostaly pokyny daného týdne. */
function expandWeekTemplates(p){if(!p||p.kind==='rotation-with-week-rules'||!Array.isArray(p.weeks))return false;const base=new Map();for(const w of p.weeks)for(const s of w.sessions||[])base.set(s.id,s);let changed=false;for(const w of p.weeks){if((w.sessions||[]).length||!Array.isArray(w.sessionTemplateIds)||!w.sessionTemplateIds.length)continue;w.sessions=w.sessionTemplateIds.map(id=>base.get(id)).filter(Boolean).map(t=>({...clone(t),id:t.id+'-t'+w.number,templateId:t.id}));if(p.shortNotes)for(const t of w.sessions)for(const [k,v] of Object.entries(p.shortNotes)){if(k.startsWith(t.templateId+':')||k.startsWith(t.templateId+'|'))p.shortNotes[t.id+k.slice(t.templateId.length)]=v;}delete w.sessionTemplateIds;changed=true;}return changed;}
async function load(id){if(id==='acclimation-guide')id='fe-upper-lower';let customPlan=state().pdfPrograms?.customPlans?.[id];if(customPlan){const fixed=clone(customPlan);if(expandWeekTemplates(fixed)){core.validate(fixed);store.getState().update(S=>{S.pdfPrograms.customPlans[id]=fixed;});store.getState().saveNow?.();customPlan=fixed;}/* RepApex v2: vlastní PDF plány musí být také v presentations, jinak prepareSession hlásí „Nejprve načtěte plán“ */presentations.set(id,freeze(clone(customPlan)));return clone(customPlan);}if(!sources.some(s=>s[0]===id))throw Error('Neznámý plán.');if(!cache.has(id)){const r=await fetch('./program-data/'+id+'.json');if(!r.ok)throw Error('Plán nelze načíst.');const p=await r.json();core.validate(p);if(p.id!==id)throw Error('Nesouhlasí identifikátor plánu.');try{const sr=await fetch('./program-data/'+id+'.short.cs.json');if(sr.ok)p.shortNotes=await sr.json();}catch{}cache.set(id,freeze(p));}await ensureTranslations(id,{retry:true});if(!presentations.has(id))presentations.set(id,freeze(localizePlan(cache.get(id),id)));return clone(presentations.get(id));}
function glossary(){const d=el('details',undefined,'ogp-card ogp-glossary');d.append(el('summary','Slovníček tréninkových technik'));for(const [term,text]of core.glossary)d.append(el('h3',term),el('p',text));return d;}
function setHeader(title,back){panel.querySelector('h1').textContent=title;const b=panel.querySelector('[data-ogp-back]');b.hidden=!back;b.onclick=back||null;body.replaceChildren();say('');}
function route(){return(location.hash.replace(/^#(?:!)?/,'')||location.pathname).split('?')[0];}
function install(p){const metadata=core.install(state(),p);store.getState().update(S=>{S.pdfPrograms=metadata;});store.getState().saveNow?.();}
function catalog(){view='catalog';selectedPlan=null;setHeader('Plány',null);body.append(el('p','Vyberte plán a konkrétní týden. Původní sestavy zůstávají v nabídce Workout.','ogp-muted'),viewToggle(catalog));const selected=core.metadata(state()).selectedId;if(selected){const card=el('section',undefined,'ogp-card');card.append(el('h2','Můj vybraný plán'),el('p',titleFor('plan',selected,state().pdfPrograms?.installed?.[selected]?.title||sources.find(x=>x[0]===selected)?.[1]||selected)),button('Pokračovat v plánu',()=>showPlan(selected),'ogp-primary'));body.append(card);}const pdfInput=el('input');pdfInput.type='file';pdfInput.accept='.pdf,.json,application/pdf,application/json';pdfInput.hidden=true;
pdfInput.onchange=async()=>{const f=pdfInput.files?.[0];if(!f)return;try{if(f.name.toLowerCase().endsWith('.json')){const p=JSON.parse((await f.text()).replace(/^\uFEFF/,'').trim());p.id=p.id||('custom-'+Date.now());p.sourceFile=f.name;expandWeekTemplates(p);p.shortNotes=p.shortNotes||{};for(const w of p.weeks||[])for(const s of w.sessions||[])(s.exercises||[]).forEach((ex,idx)=>{if(ex.shortNote){p.shortNotes[s.id+':'+idx]={originalName:ex.originalName||ex.name,note:ex.shortNote};p.shortNotes[s.id+'|'+(ex.originalName||ex.name)]={originalName:ex.originalName||ex.name,note:ex.shortNote};}});core.validate(p);store.getState().update(S=>{S.pdfPrograms=S.pdfPrograms||{};S.pdfPrograms.customPlans=S.pdfPrograms.customPlans||{};S.pdfPrograms.customPlans[p.id]=p;});store.getState().saveNow?.();say('JSON plán '+p.title+' byl úspěšně importován.');catalog();}else{const p=await parsePdfWithGemini(f,msg=>say(msg));say('Plán '+p.title+' byl úspěšně přeložen a uložen.');catalog();}}catch(e){say(e.message,true);}finally{pdfInput.value='';}};
body.append(pdfInput,button('+ Importovat plán (PDF / JSON)',()=>pdfInput.click(),'ogp-primary'));
const customList=Object.values(state().pdfPrograms?.customPlans||{}).map(p=>[p.id,p.title]);
const allSources=[...customList,...sources];
const list=el('div',undefined,'ogp-plan-list '+(viewMode()==='catalog'?'ogp-catalog':''));for(const[id,title]of allSources){const card=el('section',undefined,'ogp-card ogp-plan-card');card.dataset.planId=id;card.append(cover('plan',id),el('h2',titleFor('plan',id,title)),el('p',id==='fe-upper-lower'?'Trénink FE a společné vysvětlivky Acclimation.':'Úvod, všechny zdrojové týdny, tréninky a poznámky.','ogp-muted'),button('Otevřít plán',()=>showPlan(id)),appearanceButton('plan',id,title,catalog),...(state().pdfPrograms?.customPlans?.[id]?[button('Smazat',()=>{if(!confirm('Opravdu smazat plán '+title+'?'))return;store.getState().update(S=>{if(S.pdfPrograms?.customPlans)delete S.pdfPrograms.customPlans[id];if(S.pdfPrograms?.installed)delete S.pdfPrograms.installed[id];if(S.pdfPrograms?.selectedId===id)S.pdfPrograms.selectedId=null;});store.getState().saveNow?.();say('Plán '+title+' byl smazán.');catalog();})]:[]));list.append(card);}body.append(list,glossary());}
function saveMetadata(m){store.getState().update(S=>{S.pdfPrograms=m;});store.getState().saveNow?.();}
function askNewRun(p){if(state().active){say('Nejprve dokončete rozpracovaný trénink.',true);return;}const box=el('section',undefined,'ogp-card ogp-new-run');box.append(el('h2','Začít nový běh plánu?'),el('p','Nový běh začne původními předpisy. Vaše starší sestavy, váhy a historie zůstanou uložené. Zátěže staršího běhu se do nového automaticky nepřenášejí.'),button('Začít nový běh',()=>{saveMetadata(core.newRun(state(),p));selectedWeek=p.weeks[0].number;drawPlan();say('Nový běh je připravený od původních hodnot.');},'ogp-primary'),button('Zrušit',()=>box.remove()));body.prepend(box);box.scrollIntoView({block:'start'});}
async function showPlan(id,week){try{say('Načítám plán…');const p=await load(id);if(!overlay)return;selectedPlan=p;view='plan';const progress=core.progress(state(),p);selectedWeek=week??progress.next?.week??p.weeks[0].number;drawPlan();}catch(e){say(e.message,true);}}
function details(title,text){const d=el('details',undefined,'ogp-source');d.append(el('summary',title),el('p',typeof text==='string'?text:JSON.stringify(text)));return d;}
function warningText(w,p){if(typeof w==='string')return w;const title=core.sessions(p).find(s=>s.id===w.session);const context=title?title.weekLabel+' · '+title.title+': ':'';return context+(w.message|| (w.type==='source-number-sequence'?'Ve zdroji je nepravidelné číslování cviků. Podrobný předpis je zachován.':'Zdroj obsahuje nejasný předpis. Zkontrolujte uvedené stránky a původní poznámky.'));}
function drawPlan(){const p=selectedPlan;if(!p)return;view='plan';setHeader(titleFor('plan',p.id,p.title),catalog);const progress=core.progress(state(),p),saved=core.installed(state(),p),summary=el('section',undefined,'ogp-card');summary.append(el('p',core.guideOnly(p)?'Průvodce · bez konkrétních tréninků':core.rotation(p)?`${p.weeks.length} týdnů pravidel · ${progress.total} šablon · rozvrh volitelný · dokončeno ${progress.completed} tréninků`:`${p.weeks.length} týdnů · ${progress.total} zdrojových tréninků · dokončeno ${progress.completed}/${progress.total}`),details('Důležité informace a úvod plánu',p.introduction||'Úvod není ve zdroji uveden.'));if(p.warnings?.length){const w=details('Upozornění ze zdroje',p.warnings.map(x=>warningText(x,p)).join('\n\n'));summary.append(w);}summary.append(cover('plan',p.id),appearanceButton('plan',p.id,p.title,drawPlan));if(!core.guideOnly(p))summary.append(button(saved?'Používat tento plán':'Přidat do mých plánů',()=>{install(p);drawPlan();say('Plán je připraven. Zvolte týden a trénink; jeho předpis zkontrolujete před přidáním do Workout.');},'ogp-primary'));if(saved){const m=core.metadata(state()),entry=m.installed[p.id],label=el('label','Běh plánu','ogp-week'),select=el('select');select.setAttribute('aria-label','Běh plánu');entry.runs.forEach((run,i)=>{const o=el('option',(i+1)+'. běh'+(run.legacy?' · původní':''));o.value=run.id;select.append(o);});select.value=entry.activeRunId;select.onchange=()=>{saveMetadata(core.selectRun(state(),p,select.value));drawPlan();};label.append(select);summary.append(label,button('Nový běh plánu',()=>askNewRun(p)),el('p','Předloha v zásobníku je původní. Úpravy a historie patří jen vybranému běhu.','ogp-muted'));}if(saved&&progress.next)summary.append(button('Další trénink · '+progress.next.weekLabel,()=>review(progress.next.id)));if(saved&&!progress.next&&!core.guideOnly(p)&&!core.rotation(p))summary.append(el('p','Všechny dostupné tréninky jsou dokončené. Můžete se vrátit k libovolnému týdnu.'));summary.append(el('p','Celý zdrojový plán je součástí této verze aplikace. Do zálohy se ukládá výběr plánu, připravené sestavy a historie.','ogp-muted'));body.append(summary);const label=el('label','Týden plánu','ogp-week'),select=el('select');select.setAttribute('aria-label','Týden plánu');for(const w of p.weeks){const o=el('option',w.label||'Týden '+w.number);o.value=w.number;select.append(o);}select.value=selectedWeek;select.onchange=()=>{selectedWeek=Number(select.value);drawPlan();};label.append(select);body.append(label);const week=p.weeks.find(w=>w.number===Number(selectedWeek))||p.weeks[0];if(week.notes)body.append(details('Pokyny pro tento týden',week.notes));const weekSessions=core.weekSessions(p,week.number);
if(weekSessions.length)body.append(button('Zkontrolovat pokrytí svalů',()=>openCheck({
 heading:core.rotation(p)?'Pokrytí šablon · zvol tréninkové dny':'Pokrytí svalů · '+(week.label||'Týden '+week.number),
 getDays:()=>pdfDays(p,weekSessions,core.exactExercise,auditChoice),
 chooseDays:core.rotation(p)
}),'ogp-primary'));if(!weekSessions.length)body.append(el('p',core.guideOnly(p)?'Tento týden obsahuje doporučení, nikoli hotový trénink.':'Zdroj pro tento týden neuvádí samostatné tréninky. Použijte zdrojové šablony a týdenní pravidla; rozvrh není odhadován.','ogp-muted'));for(const s of weekSessions){const card=el('section',undefined,'ogp-card');card.append(el('h2',s.title),el('p',`${s.exercises.length} cviků${progress.done.includes(s.id)?' · ✓ Dokončeno':''}`),el('p',(s.sourcePages||[]).length?'Strana '+s.sourcePages.join(', '):'','ogp-muted'));if(s.notes)card.append(details('Pokyny k tréninku',s.notes));card.append(button('Otevřít trénink',()=>review(s.id),'ogp-primary'));body.append(card);}body.append(glossary());body.scrollTop=0;}
function auditChoice(S,plan,session,index){
 const run=core.activeRun(S,plan);
 return S.pdfAuditChoices?.[plan.id+'|'+run?.id]?.[session.id+'|'+index];
}
function savedRoutine(S,plan,session){
 const id=core.activeRun(S,plan)?.sessionRoutineIds?.[session.id];
 return S.routines?.find(routine=>routine.id===id);
}
function rowTarget(row){
 if(row.repsMin==null||row.repsMax==null&&!core.isOpenTarget(row))return row.repsText||'Podle pokynů';
 if(core.isOpenTarget(row))return row.repsMin+'+ opak.';
 return (row.repsMin===row.repsMax?row.repsMin:row.repsMin+'–'+row.repsMax)+' opak.';
}
function displayRows(card,rows){
 const list=el('ol',undefined,'ogp-preview-sets');
 for(const row of rows){
  const type={working:'Pracovní',warmup:'Zahřívací',unspecified:'Typ podle provedení'}[row.kind];
  const li=el('li');
  li.append(el('span',type),el('strong',rowTarget(row)));
  list.append(li);
 }
 card.append(list);
}
function review(sid){
 const p=selectedPlan,s=core.resolveSession(p,sid);
 if(!s)return;
 selectedSession=s;view='review';setHeader(s.weekLabel+' · '+s.title,drawPlan);
 const S=state(),routine=savedRoutine(S,p,s),all=library(S);
 const actions=el('section',undefined,'ogp-preview-actions');
 actions.append(button('Zahájit trénink',()=>saveSession(true),'ogp-primary'));
 if(!routine)actions.append(button('Uložit do sestav',()=>saveSession(false)));
 body.append(actions);
 if(s.weekNotes)body.append(details('Pokyny pro tento týden',s.weekNotes));
 if(s.notes)body.append(details('Pokyny k tréninku',s.notes));
 forms=[];
 const rows=routine?routine.ex.map(entry=>{
  const source=routine.pdf?.prescriptions?.[entry.id];
  const exercise=all.find(item=>item.id===entry.id);
  const preserved=source&&routine.pdf.nativeSignatures?.[entry.id]===core.configurationKey(entry);
  return {name:exercise?.n||source?.name||entry.id,
    sets:preserved?source.rows:Array.from({length:entry.sets||0},()=>({kind:'working',repsMin:entry.repsMin||entry.reps||null,repsMax:entry.reps||null})),
    notes:source?.notes||entry.note};
 }):s.exercises;
 for(const [index,exercise] of rows.entries()){
  const selectedId=routine?undefined:auditChoice(S,p,s,index);
  const replacement=selectedId?all.find(item=>item.id===selectedId):null;
  const card=el('section',undefined,'ogp-card ogp-exercise ogp-preview-exercise');
  card.append(el('h2',(index+1)+'. '+(replacement?.n||exercise.name)));
  if(replacement)card.append(el('p','Změna z kontroly plánu · '+exercise.name,'ogp-muted'));
  displayRows(card,exercise.sets);
  const brief=core.cardNote(p,s,index,exercise,exercise.sets);
  if(brief)card.append(el('p',brief,'ogp-short-note'));
  if(exercise.notes)card.append(details('Technika a pokyny',exercise.notes));
  const unknown=exercise.sets.some(row=>!['working','warmup'].includes(row.kind));
  if(!routine&&unknown){
   const field=el('label','Od které série začíná pracovní část?','ogp-preview-field');
   const select=el('select');
   select.append(new Option('Vyber první pracovní sérii',''));
   exercise.sets.forEach((row,i)=>select.append(new Option('Série '+(i+1)+' · '+rowTarget(row),String(i))));
   field.append(select);
   card.append(el('p','PDF nerozlišuje zahřátí a pracovní série.','ogp-muted'),field);
   forms.push({index,select});
  }
  body.append(card);
 }
 body.scrollTop=0;
}
function readDrafts(){
 const p=selectedPlan,s=selectedSession,S=state();
 const answers=new Map(forms.map(({index,select})=>[index,select]));
 return Object.fromEntries(s.exercises.map((exercise,index)=>{
  const input=answers.get(index);
  if(input&&input.value===''){
   input.focus();
   throw Error(exercise.name+' · zvol první pracovní sérii.');
  }
  const replacement=auditChoice(S,p,s,index);
  const rows=exercise.sets.map((row,i)=>{
   const kind=['working','warmup'].includes(row.kind)?row.kind:i<Number(input.value)?'warmup':'working';
   return {...row,kind,repsMin:row.repsMin??null,repsMax:row.repsMax??null,...replacement?{weight:null}:{}};
  });
  return [index,{confirmed:true,fromSource:true,rows,...replacement?{exerciseId:replacement}:{}}];
 }));
}
function prepareSession(planId,sid,drafts){const p=presentations.get(planId)||(selectedPlan?.id===planId?selectedPlan:null);if(!p)throw Error('Nejprve načtěte plán.');const prepared=core.prepare(state(),p,sid,drafts,library(state())),patch=core.applyPrepared(state(),p,prepared);store.getState().update(S=>{S.pdfPrograms=patch.pdfPrograms;S.routines=patch.routines;S.customEx=patch.customEx;});store.getState().saveNow?.();return prepared.routine.id;}
function saveSession(start){try{if(start&&state().active)throw Error('Nejprve dokončete rozpracovaný trénink.');const rid=savedRoutine(state(),selectedPlan,selectedSession)?.id||prepareSession(selectedPlan.id,selectedSession.id,readDrafts());if(start){close();startRoutine([rid],null);applyRuntime();}else{review(selectedSession.id);say('Trénink je uložený v sestavách.');}}catch(e){say(e.message,true);}}
function applyRuntime(){const S=state(),a=S.active;if(!a||a.editingWorkoutId||!Array.isArray(a.entries))return;const pending=a.entries.map((e,i)=>{const r=(S.routines||[]).find(r=>r.id===e.rid);return r?.pdf&&!e.pdfPrepared&&!e.sets?.some(s=>s.done||s.sides?.L?.done||s.sides?.R?.done)?{i,rows:core.activeRows(S,e,r),notes:r.pdf.prescriptions[e.id]?.notes,cardNote:(r.ex||[]).find(x=>x.id===e.id)?.note||''}:null;}).filter(x=>x?.rows);if(!pending.length)return;store.getState().update(T=>{if(T.active?.id!==a.id)return;for(const x of pending){const e=T.active.entries[x.i];if(e.pdfPrepared)continue;e.sets=x.rows;e.pdfPrepared=true;e.pdfSourceNotes=x.notes;e.noProg=true;if(x.cardNote&&!(e.target?.note||'').trim())e.target={...e.target||{},note:x.cardNote};}});}
function close(){overlay?.remove();overlay=body=notice=panel=null;document.body.style.overflow=oldOverflow;previous?.focus?.();schedule();}
function open(){if(overlay)return;previous=document.activeElement;oldOverflow=document.body.style.overflow;overlay=el('div',undefined,'ogp-overlay');panel=el('section',undefined,'ogp-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Plány');const header=el('header'),back=button('Zpět',catalog);back.dataset.ogpBack='1';header.append(back,el('h1','Plány'),button('Zavřít',close));notice=el('p','','ogp-notice');notice.setAttribute('role','status');body=el('div',undefined,'ogp-body');panel.append(header,notice,body);overlay.append(panel);document.body.append(overlay);document.body.style.overflow='hidden';overlay.onclick=e=>{if(e.target===overlay)close();};panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const nodes=[...panel.querySelectorAll('button,input,select,summary')].filter(n=>!n.disabled&&!n.hidden&&n.getClientRects().length),first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};const boBar=el('div',undefined,'ogp-backoff-bar');
boBar.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 12px;margin-bottom:8px;border-radius:10px;background:rgba(255,255,255,0.05);font-size:13px;';
const boLabel=el('span','Back-off váha:');
boBar.append(boLabel);
const renderBoBtns=()=>{
boBar.querySelectorAll('button').forEach(b=>b.remove());
const cur=Math.round(getBackoffRatio()*100);
[80,85,87,90].forEach(pct=>{
const btn=button(pct+' %',()=>{localStorage.setItem('repapex_backoff_pct',String(pct/100));renderBoBtns();say('Back-off nastaven na '+pct+' %');});
if(cur===pct)btn.classList.add('ogp-primary');
btn.style.padding='4px 8px';
boBar.append(btn);
});
const customBtn=button(![80,85,87,90].includes(cur)?'Vlastní ('+cur+' %)':'Vlastní %',()=>{
const raw=prompt('Zadej procento váhy pro Back-off sérii (např. 82 pro 82 %):',String(cur));
const num=parseInt(raw,10);
if(Number.isFinite(num)&&num>=50&&num<=99){localStorage.setItem('repapex_backoff_pct',String(num/100));renderBoBtns();say('Back-off nastaven na '+num+' %');}
});
if(![80,85,87,90].includes(cur))customBtn.classList.add('ogp-primary');
customBtn.style.padding='4px 8px';
boBar.append(customBtn);
};
renderBoBtns();
body.before(boBar);
catalog();header.querySelector('button:last-child').focus();schedule();}

const shortNotePacks=new Map();
async function ensureShortNotes(id){if(!id)return {};if(shortNotePacks.has(id))return shortNotePacks.get(id);const cached=cache.get(id)?.shortNotes||presentations.get(id)?.shortNotes;if(cached){shortNotePacks.set(id,cached);return cached;}try{const r=await fetch('./program-data/'+id+'.short.cs.json');const j=r.ok?await r.json():{};shortNotePacks.set(id,j);return j;}catch{shortNotePacks.set(id,{});return {};}}
function noteFromPack(pack,sessionId,index,originalName){if(!pack)return '';for(const k of [sessionId+':'+index,sessionId+'|'+(originalName||'')]){const v=pack[k];const n=typeof v==='string'?v:v&&v.note;if(n&&n.trim())return n.trim();}return '';}
function exerciseOnlyText(sourceNotes,routine){let t=sourceNotes||'';const cuts=[routine?.pdf?.notes,routine?.pdf?.weekNotes,routine?.pdf?.title].filter(Boolean);for(const c of cuts){if(c&&t.includes(c))t=t.split(c).join('\n');}t=t.replace(/^\s*Strana [0-9, ]+/m,'').replace(/\n{3,}/g,'\n\n').trim();return t;}
function backfillPdfCardNotes(){const S=state();const routines=(S.routines||[]).filter(r=>r?.pdf?.planId&&r.pdf.sessionId);const ids=[...new Set(routines.map(r=>r.pdf.planId))];return Promise.all(ids.map(id=>ensureShortNotes(id).catch(()=>({})))).then(()=>{let changed=false;store.getState().update(T=>{for(const routine of T.routines||[]){if(!routine?.pdf?.planId)continue;const pack=shortNotePacks.get(routine.pdf.planId)||{};const sid=routine.pdf.sessionId;(routine.ex||[]).forEach((ex,i)=>{const name=routine.pdf.prescriptions?.[ex.id]?.name;const generated=noteFromPack(pack,sid,i,name);if(!generated)return;const cur=(ex.note||'').trim();if(cur&&cur!==generated)return;if(!cur){ex.note=generated;changed=true;}if(routine.pdf.nativeSignatures)routine.pdf.nativeSignatures[ex.id]=core.configurationKey(ex);});}const a=T.active;if(a&&Array.isArray(a.entries)&&!a.editingWorkoutId){for(const e of a.entries){const r=(T.routines||[]).find(x=>x.id===e.rid);if(!r?.pdf)continue;const want=(r.ex||[]).find(x=>x.id===e.id)?.note;if(!want)continue;e.target=e.target||{};if(!(e.target.note||'').trim()){e.target.note=want;changed=true;}}}});if(changed)store.getState().saveNow?.();});}

function sync(){frame=0;scheduleNative();const s=store.getState(),ready=!!(s.ready&&(s.user||s.isGuest?.())&&!s.needsMobileOnboarding&&!s.permSteps&&!s.tourSandbox),r=route(),host=document.querySelector('#root [data-path="'+CSS.escape(r||'/home')+'"] .narrow')||(['','/','/home'].includes(r)?document.querySelector('#root .narrow'):null),allowed=ready&&(['/','/home','/plan','/routines','/settings'].includes(r)||r==='/workout'&&!state().active);let entry=document.getElementById('opengym-programs-entry');if(allowed&&host){if(!entry){entry=button('📄 Tréninkové plány z PDF',open,'ogp-entry');entry.id='opengym-programs-entry';const hdr=host.querySelector('.hdr,.sp-search');if(hdr)hdr.after(entry);else host.prepend(entry);}}else entry?.remove();let check=document.getElementById('ogp-plan-check-entry');
if(ready&&host&&['/plan','/routines'].includes(r)){
 if(!check){check=button('Zkontrolovat tréninkový plán',()=>openCheck(),'ogp-entry');check.id='ogp-plan-check-entry';host.prepend(check);}
}else check?.remove();
const active=state().active,pdfRoutines=(active?.routineIds||[]).map(id=>(state().routines||[]).find(r=>r.id===id)).filter(r=>r?.pdf),workoutHost=document.querySelector('#root [data-path="/workout"] .narrow')||document.querySelector('#root [data-path="/workout"]'),existingNotes=document.getElementById('opengym-pdf-workout-notes');
const ids=[...new Set(pdfRoutines.map(r=>r.pdf.planId).filter(Boolean))];for(const id of ids)if(translationStatus(id)==='idle')ensureTranslations(id).then(schedule,()=>schedule());const stamp=ids.map(id=>id+':'+translationStatus(id)).join('|'),translationsReady=ids.every(id=>translationStatus(id)==='ready');

if(r==='/workout'&&workoutHost&&pdfRoutines.length){if(!existingNotes||existingNotes.dataset.activeId!==active.id||existingNotes.dataset.localeState!==stamp){existingNotes?.remove();const notes=el('details',undefined,'ogp-workout-notes');notes.id='opengym-pdf-workout-notes';notes.dataset.activeId=active.id;notes.dataset.localeState=stamp;notes.append(el('summary','PDF · Jak cvičit tento trénink'));
if(!translationsReady){const failed=ids.some(id=>translationStatus(id)==='error');notes.append(el('p',failed?'České pokyny se nepodařilo načíst.':'Načítám české pokyny…'));if(failed)notes.append(button('Zkusit znovu',()=>{for(const id of ids)ensureTranslations(id,{retry:true}).then(schedule,()=>schedule());schedule();}));}
else for(const routine of pdfRoutines){const id=routine.pdf.planId;notes.append(el('p','Týden '+routine.pdf.week+' · '+translateText(routine.pdf.title,id)));if(routine.pdf.weekNotes)notes.append(details('Pokyny pro tento týden',translateText(routine.pdf.weekNotes,id)));if(routine.pdf.notes)notes.append(details('Pokyny k tréninku',translateText(routine.pdf.notes,id)));if(routine.pdf.nativeRoutineSignature&&routine.pdf.nativeRoutineSignature!==String(routine.prog)+'|'+String(routine.excludeFromProgression)||(routine.ex||[]).some(ex=>routine.pdf.nativeSignatures?.[ex.id]&&routine.pdf.nativeSignatures[ex.id]!==core.configurationKey(ex)))notes.append(el('p','Tato sestava byla upravena v původním editoru. Používá vaše aktuální nastavení; níže zůstává původní předpis PDF pro srovnání.'));for(const source of Object.values(routine.pdf.prescriptions||{})){const own=exerciseOnlyText(translateText(source.notes,id),routine);const sourceDetail=details(translateText(source.name,id)+' · předpis a technika',own);sourceDetail.append(el('p',source.rows.map((row,i)=>`S${i+1}: ${row.kind==='warmup'?'zahřívací':'pracovní'} · ${rowTarget(row)}`).join('\n')));notes.append(sourceDetail);}}notes.append(glossary());const whdr=workoutHost.querySelector('.whdr,.hdr');if(whdr)whdr.after(notes);else workoutHost.prepend(notes);}}else existingNotes?.remove();const hub=document.querySelector('.th-panel');if(ready&&hub&&!hub.querySelector('[data-ogp-hub]')){const b=button('Plány',()=>{window.OpenGymTrainingHub?.close?.();if(window.RepApexPlans)setTimeout(()=>window.RepApexPlans.open(),60);else open();},'th-button');b.dataset.ogpHub='1';hub.querySelector('.th-content')?.before(b)||hub.append(b);}}
function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
function resolveDynamicSubstitutes(exName){
 const n=String(exName||'').toLowerCase();
 if(/incline.*(press|bench)|šikm.*(tlak|lavic)/.test(n))return["Hammer Strength Incline Press","Tlaky na multipressu na šikmé lavici (30°)","Tlaky s jednoručkami na šikmé lavici (30°)"];
 if(/(chest|bench|hrudník).*press|tlaky.*hrudník/.test(n))return["Hammer Strength Chest Press","Tlaky na multipressu na rovné lavici","Tlaky s jednoručkami na rovné lavici (JČ)"];
 if(/fly|pec.?deck|cross.?over|střih|rozpaž/.test(n))return["Pec-Deck (stroj na rozpažování)","Protisměrné kladky vsedě","Rozpažování s jednoručkami na šikmé lavici"];
 if(/pulldown|stahování.*kladk|shyb/.test(n))return["Hammer Strength ISO-Lateral Pulldown","Stahování horní kladky širokým úchopem","Stahování horní kladky jednou rukou vkleče"];
 if(/chest.?supported.*row|oporou.*hrudník|t-bar|high row/.test(n))return["Hammer Strength ISO-Lateral Row (s oporou)","Přítahy střední kladky vsedě s oporou","Přítahy jednoruček s oporou o šikmou lavici"];
 if(/row|přítahy/.test(n))return["Matrix / Technogym Seated Row (stroj)","Spodní kladka vsedě (úzký V-adaptér)","Přítahy jednoručky v předklonu s oporou o lavici"];
 if(/pullover|svetr/.test(n))return["Stroj na pullover (Nautilus / Hammer)","Pullover na horní kladce s lanem","Pullover s jednoručkou napříč přes lavici"];
 if(/(shoulder|overhead|viking).*press|tlaky.*ramen/.test(n))return["Hammer Strength Shoulder Press","Tlaky na multipressu vsedě s oporou zad","Tlaky na ramena s jednoručkami vsedě"];
 if(/lateral.*raise|upažování/.test(n))return["Stroj na upažování vsedě (Lateral Raise)","Upažování spodní kladkou jednou rukou","Upažování s jednoručkami vsedě"];
 if(/rear.*delt|reverse.*pec|face.?pull|zadní.*ramen/.test(n))return["Reverse Pec-Deck (zadní delty na stroji)","Protisměrné horní kladky (zadní delty)","Upažování v předklonu s oporou čela (JČ)"];
 if(/hack|pendulum|leg.?press|squat|dřep/.test(n))return["Pendulum Squat / klasický Hacken dřep","Šikmý Legpress (45°) / Horizontální Legpress","Bulharské dřepy s jednoručkami (s oporou ruky)"];
 if(/leg.*ext|předkop/.test(n))return["Předkopávání na stroji (jednou nohou)","Sissy dřepy s oporou o stojan","Předkopávání na spodní kladce s páskem"];
 if(/lying.*leg.*curl|zakopávání.*vleže/.test(n))return["Zakopávání vsedě na stroji","Zakopávání vestoje (jednou nohou)","Rumunský mrtvý tah s jednoručkami (RDL)"];
 if(/seated.*leg.*curl|leg.*curl|zakopávání|rdl|romanian|rumunsk/.test(n))return["Zakopávání vleže na stroji","Zakopávání vestoje (jednou nohou)","Rumunský mrtvý tah s jednoručkami (RDL)"];
 if(/calf|lýtk|výpon/.test(n))return["Výpony na lýtka vsedě na stroji","Výpony na Legpressu (špičky na hraně)","Výpony na lýtka vestoje na jedné noze s JČ"];
 if(/overhead.*ext|za hlavou|nad hlavou/.test(n))return["Stroj na extenze tricepsu nad hlavou","Extenze s lanem ze spodní kladky nad hlavou","Francouzský tlak s jednoručkou za hlavou vsedě"];
 if(/tricep|pushdown|dip|kliky|triceps/.test(n))return["Dip Machine (kliky na stroji vsedě)","Stahování horní kladky s lanem / tyčí","Úzký bench-press na multipressu"];
 if(/preacher|scott/.test(n))return["Scottova lavice na stroji (Machine Preacher)","Bicepsový zdvih na spodní kladce s EZ","Koncentrovaný bicepsový zdvih s JČ o stehno"];
 if(/hammer|kladiv/.test(n))return["Kladivové zdvihy na spodní kladce s lanem","Kladivové zdvihy s JČ s oporou o šikmou lavici","Pinwheel zdvihy s jednoručkami ve stoji"];
 if(/curl|biceps/.test(n))return["Scottova lavice na stroji (Machine Preacher)","Bicepsový zdvih na spodní kladce s EZ adaptérem","Bicepsový zdvih s jednoručkami na šikmé lavici"];
 return[];
}
function applyGymModeSwap(){
 const a=state().active;
 if(!a||!Array.isArray(a.entries))return;
 const modeRaw=prompt(
  "Vyber úroveň vybavení pro toto fitko:\n" +
  "0 = Původní plán (Prime / Matrix / Meadows)\n" +
  "1 = Jiný stroj (Hammer Strength / Panatta)\n" +
  "2 = Kladky & Multipress\n" +
  "3 = Jednoručky (univerzální v každém fitku)",
  "1"
 );
 if(modeRaw===null)return;
 const lvl=parseInt(modeRaw,10);
 if(![0,1,2,3].includes(lvl))return;
 const S=state();
 const allEx=[...(S.customEx||[]),...Object.values(window.OpenGymCatalog||{})];
 let changed=0;
 for(const entry of a.entries){
  if(!entry._origExId)entry._origExId=entry.id;
  const origObj=allEx.find(x=>x&&x.id===entry._origExId);
  const origName=origObj?(origObj.n||origObj.name):entry._origExId;
  const subs=(entry.target?.substitutes?.length)?entry.target.substitutes:resolveDynamicSubstitutes(origName);
  if(!subs.length)continue;
  if(lvl===0){
   if(entry.id!==entry._origExId){entry.id=entry._origExId;changed++;}
  }else{
   const altName=subs[Math.min(lvl-1,subs.length-1)];
   const match=allEx.find(x=>x&&String(x.n||x.name||'').toLowerCase()===altName.toLowerCase());
   entry.id=match?match.id:altName;
   changed++;
  }
 }
 if(changed>0){
  store.getState().update(()=>{});
  const names=["Původní plán","Jiný stroj (Hammer / Panatta)","Kladky & Multipress","Jednoručky"];
  say('Přepnuto na: '+names[lvl]+' ('+changed+' cviků).');
 }
}
function calcE1RM(w,r){return(Number.isFinite(w)&&w>0&&Number.isFinite(r)&&r>0)?Math.round(w*(1+r/30)*10)/10:0;}
function analyzeExerciseAnalytics(S,entry){
 const workouts=(S.workouts||[]).filter(w=>w&&w.id!==S.active?.id&&Array.isArray(w.entries)).slice().sort((a,b)=>String(b.d||'').localeCompare(String(a.d||'')));
 const hist=[];
 for(const w of workouts){
  const found=w.entries.filter(x=>x.id===entry.id).flatMap(x=>x.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup'&&(s.done||s.sides?.L?.done||s.sides?.R?.done));
  if(found.length){
   const top=found[0];
   const wVal=top.sides?Math.max(top.sides.L?.w||0,top.sides.R?.w||0):(top.w||0);
   const rVal=top.sides?Math.max(top.sides.L?.r||0,top.sides.R?.r||0):(top.r||0);
   hist.push({d:w.d,w:wVal,r:rVal,e1rm:calcE1RM(wVal,rVal)});
  }
  if(hist.length>=2)break;
 }
 const curWork=(entry.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup');
 const curTop=curWork[0];
 const curW=curTop?(curTop.sides?Math.max(curTop.sides.L?.w||0,curTop.sides.R?.w||0):(curTop.w||0)):0;
 const curR=curTop?(curTop.sides?Math.max(curTop.sides.L?.r||0,curTop.sides.R?.r||0):(curTop.r||0)):0;
 const curE1rm=calcE1RM(curW,curR);
 const prev=hist[0]||null,prev2=hist[1]||null;
 const deloadNeeded=!!(prev&&prev2&&prev.e1rm>0&&prev2.e1rm>0&&prev.e1rm<prev2.e1rm&&(curE1rm===0||curE1rm<=prev.e1rm));
 return{curE1rm,prev,deloadNeeded};
}
function injectProStyles(){
 if(document.getElementById('ogp-pro-polish'))return;
 const st=document.createElement('style');
 st.id='ogp-pro-polish';
 st.textContent=`
  .ogp-overlay{z-index:9999 !important;background:rgba(0,0,0,0.88) !important;padding-top:max(44px, env(safe-area-inset-top)) !important;padding-bottom:max(24px, env(safe-area-inset-bottom)) !important;box-sizing:border-box;}
  .ogp-panel{max-height:calc(100dvh - 72px) !important;display:flex;flex-direction:column;overflow:hidden;border-radius:16px;background:#121212 !important;}
  .ogp-panel header{position:sticky;top:0;z-index:10;background:inherit;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;gap:8px;}
  .ogp-body{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 12px 24px;flex:1;}
  .ogp-backoff-bar{position:relative;z-index:2;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;margin:8px 0;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);font-size:12.5px;}
  .ogp-backoff-bar button{min-height:30px;border-radius:8px;font-weight:600;cursor:pointer;}
  .ogp-analytics-strip{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 10px;padding:7px 10px;border-radius:9px;background:rgba(30,144,255,0.10);border:1px solid rgba(30,144,255,0.25);font-size:12px;line-height:1.35;}
  .ogp-deload-warn{background:rgba(255,152,0,0.14);border-color:rgba(255,152,0,0.45);color:#ffd180;}
  .ogp-backup-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;margin:8px 0;border-radius:10px;background:rgba(76,175,80,0.14);border:1px solid rgba(76,175,80,0.35);font-size:12.5px;}
  /* ogp-fab-fix */ .ogp-coach-hud{margin:6px 12px 8px !important;border-radius:12px;background:rgba(22,24,29,0.96);border:1px solid rgba(255,255,255,0.14);overflow:hidden;font-size:12.5px;position:relative;z-index:20;} button[style*='position: fixed'], .ogp-fab, [class*='fab']{bottom:84px !important;} .ogp-coach-hud-base{margin:6px 0 8px;border-radius:11px;background:rgba(24,26,31,0.92);border:1px solid rgba(255,255,255,0.11);overflow:hidden;font-size:12.5px;}
  .ogp-coach-hud.has-warn{border-color:rgba(255,152,0,0.55);background:rgba(42,30,14,0.92);}
  .ogp-hud-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 11px;min-height:36px;cursor:pointer;user-select:none;}
  .ogp-hud-summary{display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500;}
  .ogp-hud-pill{padding:2px 6px;border-radius:6px;background:rgba(255,255,255,0.08);font-size:11.5px;font-weight:600;}
  .ogp-hud-chevron{font-size:11px;opacity:0.75;flex-shrink:0;}
  .ogp-hud-drawer{padding:8px 11px 11px;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:8px;}
  .ogp-hud-drawer[hidden]{display:none !important;}
  .ogp-hud-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
  .ogp-hud-actions button{min-height:30px;padding:4px 9px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;}
 `;
 document.head.appendChild(st);
}
function exportQuickBackup(){
 try{
  const blob=new Blob([JSON.stringify(state(),null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download='repapex-backup-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
  localStorage.setItem('repapex_last_backup_ts',String(Date.now()));
  say('Záloha byla uložena do Stažených souborů.');
 }catch(err){say('Zálohu se nepodařilo uložit.',true);}
}
function renderWorkoutProHud(workoutHost){
 const S=state(),a=S.active;
 if(!a||!Array.isArray(a.entries))return;
 document.getElementById('ogp-workout-bo-bar')?.remove();
 document.getElementById('ogp-live-analytics')?.remove();
 document.getElementById('ogp-backup-reminder')?.remove();
 const idx=Number.isInteger(a.focusIdx)?a.focusIdx:0;
 const entry=a.entries[idx]||a.entries[0];
 const info=entry?analyzeExerciseAnalytics(S,entry):{curE1rm:0,prev:null,deloadNeeded:false};
 const curPct=Math.round(getBackoffRatio()*100);
 const lastBk=Number(localStorage.getItem('repapex_last_backup_ts')||0);
 const backupOld=((Date.now()-lastBk)/(1000*60*60*24))>=7&&(S.workouts||[]).length>0;
 const gymLabel=localStorage.getItem('repapex_gym_mode_label')||'Prime';
 let hud=document.getElementById('ogp-coach-hud');
 if(!hud){
  hud=el('div',undefined,'ogp-coach-hud');
  hud.id='ogp-coach-hud';
 }
 const headings=Array.from(document.querySelectorAll('h1,h2,h3,[class*="title"],[class*="name"]'));
 const exTitle=headings.find(h=>h.offsetParent!==null&&h.getBoundingClientRect().top>70&&h.getBoundingClientRect().top<260&&h.textContent.trim().length>2&&!h.closest('#ogp-coach-hud')&&!h.textContent.includes('Trénink'));
 if(exTitle){
  const row=exTitle.parentElement&&exTitle.parentElement.getBoundingClientRect().height<75?exTitle.parentElement:exTitle;
  if(hud.nextElementSibling!==row)row.before(hud);
 }else if(!hud.parentElement){
  const main=document.querySelector('#root main,#root > div')||document.body;
  main.prepend(hud);
 }
 const isOpen=localStorage.getItem('repapex_hud_open')==='1';
 hud.className='ogp-coach-hud'+((info.deloadNeeded||backupOld)?' has-warn':'');
 const e1Text=info.curE1rm>0?('⚡ '+info.curE1rm+' kg'):'⚡ e1RM –';
 let deltaText='';
 if(info.curE1rm>0&&info.prev?.e1rm>0){
  const d=Math.round((info.curE1rm-info.prev.e1rm)*10)/10;
  deltaText=' ('+(d>0?'+'+d:d)+')';
 }
 const warnBadge=info.deloadNeeded?' ⚠️ Deload':(backupOld?' 🛡️ Záloha':'');
 const sig=[e1Text,deltaText,curPct,gymLabel,warnBadge,isOpen,info.prev?.w,info.prev?.r].join('|');
 if(hud.dataset.sig===sig)return;
 hud.dataset.sig=sig;
 hud.innerHTML='';
 const bar=el('div',undefined,'ogp-hud-bar');
 const sum=el('div',undefined,'ogp-hud-summary');
 sum.innerHTML='<span>'+e1Text+deltaText+'</span><span class="ogp-hud-pill">BO '+curPct+'%</span><span class="ogp-hud-pill">🏋️ '+gymLabel+'</span>'+(warnBadge?'<span>'+warnBadge+'</span>':'');
 const chev=el('span',isOpen?'▲':'▼','ogp-hud-chevron');
 bar.append(sum,chev);
 bar.onclick=()=>{
  const next=!isOpen;
  localStorage.setItem('repapex_hud_open',next?'1':'0');
  hud.dataset.sig='';
  renderWorkoutProHud(workoutHost);
 };
 const drawer=el('div',undefined,'ogp-hud-drawer');
 drawer.hidden=!isOpen;
 const detail=el('div');
 detail.style.lineHeight='1.4';
 const dParts=[];
 if(info.curE1rm>0)dParts.push('Aktuální Top e1RM: <strong>'+info.curE1rm+' kg</strong>');
 if(info.prev?.e1rm>0)dParts.push('Minule: '+info.prev.w+'×'+info.prev.r+' (e1RM '+info.prev.e1rm+' kg)');
 if(info.deloadNeeded)dParts.push('<br>⚠️ <strong>Únava CNS/šlach:</strong> 2× pokles e1RM – zvaž deload (-15 %).');
 detail.innerHTML=dParts.length?dParts.join(' · '):'Zadej váhu a opakování 1. série pro živý výpočet e1RM.';
 const boRow=createBackoffBar(()=>{hud.dataset.sig='';renderWorkoutProHud(workoutHost);});
 boRow.style.margin='0';
 boRow.querySelectorAll('button').forEach(b=>{if(b.textContent.includes('Jiné fitko'))b.remove();});
 const actRow=el('div',undefined,'ogp-hud-actions');
 const gymBtn=button('🔄 Fitko: '+gymLabel,()=>{
  applyGymModeSwap();
  const names=['Prime','Hammer','Kladky','Jednoručky'];
  const idxG=names.findIndex(x=>gymLabel.includes(x));
  localStorage.setItem('repapex_gym_mode_label',names[(idxG+1)%names.length]);
  hud.dataset.sig='';renderWorkoutProHud(workoutHost);
 });
 const bkBtn=button(backupOld?'🛡️ Uložit zálohu (doporučeno)':'🛡️ Export zálohy (.json)',()=>{
  exportQuickBackup();hud.dataset.sig='';renderWorkoutProHud(workoutHost);
 });
 if(backupOld)bkBtn.classList.add('ogp-primary');
 actRow.append(gymBtn,bkBtn);
 drawer.append(detail,boRow,actRow);
 hud.append(bar,drawer);
}
function getBackoffRatio(){const v=parseFloat(localStorage.getItem('repapex_backoff_pct'));return(Number.isFinite(v)&&v>=0.5&&v<=0.99)?v:0.87;}
function syncBackoffWeights(forceRecalc=false){
 const a=state().active;
 if(!a||a.editingWorkoutId||!Array.isArray(a.entries))return;
 const S=state();
 let dirty=false;
 for(const e of a.entries){
  const work=(e.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup');
  if(work.length<2)continue;
  const top=work[0],bo=work[1];
  const rObj=(S.routines||[]).find(r=>r.id===e.rid);
  const rEx=(rObj?.ex||[]).find(x=>x.id===e.id);
  const noteTxt=[e.target?.note,e.note,rEx?.note,rObj?.name].filter(Boolean).join(' ');
  const topTarget=Number.isFinite(top.pdfRepsMax)?top.pdfRepsMax:(Number.isFinite(top.r)&&top.r>0?top.r:null);
  const boTarget=Number.isFinite(bo.pdfRepsMax)?bo.pdfRepsMax:(Number.isFinite(bo.r)&&bo.r>0?bo.r:null);
  const isTopBo=/back-?off|lvhi|top\s*\d+/i.test(noteTxt)||(topTarget&&boTarget&&boTarget>topTarget);
  if(!isTopBo||bo.done||bo.sides?.L?.done||bo.sides?.R?.done)continue;
  const topW=top.sides?(top.sides.L?.w||top.sides.R?.w||0):(top.w||0);
  const ratio=getBackoffRatio();
  if(topW>0&&(forceRecalc||top._lastSyncedTopW!==topW||top._lastSyncedRatio!==ratio)){
   const calcW=Math.round((topW*ratio)/2.5)*2.5;
   if(calcW>0){
    top._lastSyncedTopW=topW;
    top._lastSyncedRatio=ratio;
    if(bo.sides){for(const side of['L','R'])if(bo.sides[side])bo.sides[side].w=calcW;}
    bo.w=calcW;
    dirty=true;
   }
  }
 }
 if(dirty)store.getState().update(()=>{});
}
function createBackoffBar(onAfterChange){
 const bar=el('div',undefined,'ogp-backoff-bar');
 bar.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 12px;margin:8px 0;border-radius:10px;background:rgba(255,255,255,0.05);font-size:13px;';
 const render=()=>{
  bar.innerHTML='';
  bar.append(el('span','Back-off váha:'));
  const cur=Math.round(getBackoffRatio()*100);
  [80,85,87,90].forEach(pct=>{
   const btn=button(pct+' %',()=>{localStorage.setItem('repapex_backoff_pct',String(pct/100));render();syncBackoffWeights(true);onAfterChange?.(pct);});
   if(cur===pct)btn.classList.add('ogp-primary');
   btn.style.padding='4px 8px';
   bar.append(btn);
  });
  const customBtn=button(![80,85,87,90].includes(cur)?'Vlastní ('+cur+' %)':'Vlastní %',()=>{
   const raw=prompt('Zadej procento váhy pro Back-off sérii (např. 84 pro 84 %):',String(cur));
   const num=parseInt(raw,10);
   if(Number.isFinite(num)&&num>=50&&num<=99){localStorage.setItem('repapex_backoff_pct',String(num/100));render();syncBackoffWeights(true);onAfterChange?.(num);}
  });
  if(![80,85,87,90].includes(cur))customBtn.classList.add('ogp-primary');
  customBtn.style.padding='4px 8px';
  bar.append(customBtn);const gymBtn=button('🔄 Jiné fitko',()=>applyGymModeSwap());gymBtn.style.padding='4px 8px';bar.append(gymBtn);
 };
 render();
 return bar;
}
function mount(){store.subscribe((a,b)=>{syncBackoffWeights();if(a.S.active!==b.S.active)applyRuntime();if(overlay&&view==='plan'&&(a.S.workouts!==b.S.workouts||a.S.pdfPrograms!==b.S.pdfPrograms))drawPlan();schedule();});ui.subscribe(schedule);for(const event of['hashchange','popstate','opengym-route-change'])window.addEventListener(event,schedule);new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});applyRuntime();backfillPdfCardNotes().then(()=>{applyRuntime();schedule();});schedule();}
window.OpenGymPrograms={open,close,load,showPlan:async(id,week)=>{open();await showPlan(id,week);},startSession:async(id,sid)=>{open();await showPlan(id);if(selectedPlan?.id===id)review(sid);},prepareSession,applyRuntime,newRun:async id=>{const p=await load(id);if(state().active)throw Error('Nejprve dokončete rozpracovaný trénink.');saveMetadata(core.newRun(state(),p));return core.activeRun(state(),p);},progress:plan=>core.progress(state(),plan),catalog};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
export{open,close,load,prepareSession,applyRuntime};




