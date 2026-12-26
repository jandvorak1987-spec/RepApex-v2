// PDF catalogue is additive; the original routines, scheduler and progression remain intact.
import {store} from './src/repapex-bridge.js';
import {openCheck,pdfDays} from './opengym-plan-check.js';
import {r as library} from './assets/exercises-CVUJgN8u.js';
import {c as startRoutine} from './assets/sheets-DObTDx8L.js';
import {t as ui} from './assets/useUI-DzNhKiG-.js';
import {cover,coverTitleFor,titleFor,appearanceButton,editAppearance,viewToggle,viewMode,scheduleNative} from './opengym-program-covers.js';
import {parsePdfWithGemini,importPlanFromUrl,importPlanFromText,importJsonPlan} from './opengym-pdf-import.js';
import {ensureTranslations,status as translationStatus,translateText,localizePlan} from './opengym-program-translations.js';
const core=globalThis.OpenGymProgramsCore;
const sources=[['blood-and-guts-4w','Blood and Guts · Natural 40+'],['doggcrapp-dc-8w','Doggcrapp (DC Training) · Natural 40+'],['torso-appendage-arms-4w','Torso / Appendage / Arms · Natural 40+'],['heavy-duty-natural-40-6w','Heavy Duty · Natural 40+'],['protitah-40-5w','PROTITAH 40+'],['helms-40-12w','HELMS 40+'],['upper-lower-density-8w','Upper / Lower · Density 40+'],['fe-upper-lower','FE Upper/Lower · Acclimation'],['creeping-death','Creeping Death II'],['baby-groot','Baby Groot'],['intermediate-warlock','Intermediate Warlock'],['gamma-bomb','The Gamma Bomb'],['fst7-4w','FST-7 · 5denní split'],['nubret-4w','Nubret · Vysokoobjemový split'],['korte-3x3-8w','Korte 3×3 · Silový blok']];
const cache=new Map(),presentations=new Map(),state=()=>store.getState().S,el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},button=(text,fn,cls='')=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
let overlay,body,notice,panel,previous,oldOverflow='',view='catalog',navSeq=0,selectedPlan=null,selectedWeek=1,selectedSession=null,forms=[],frame=0;
// Catalog search/filter state (1.4.61): kept across re-renders; only the
// list containers re-render so the search field never loses focus.
let catalogQuery='',catalogSource='all',catalogSort='newest',mineWrap=null,builtinWrap=null,emptyWrap=null,importWrap=null,resultCountEl=null,resetFiltersBtn=null,catalogSearchInput=null,catalogChipsEl=null,catalogSortSel=null;
// Balíček D: lehký rejstřík katalogu (metadata + hledaný text +
// statistiky karet). Katalog už při otevření sekvenčně neparsuje plné
// JSON všech vestavěných plánů; plná data načte až load() při detailu.
let catalogIndex=null,catalogIndexState='idle',catalogStatusEl=null;
function say(text,error=false){if(!notice)return;notice.textContent=text;notice.classList.toggle('ogp-error',error);}
const clone=x=>JSON.parse(JSON.stringify(x));
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
async function load(id){if(id==='acclimation-guide')id='fe-upper-lower';const customPlan=state().pdfPrograms?.customPlans?.[id];if(customPlan){core.validate(clone(customPlan));if(!presentations.has(id))presentations.set(id,freeze(ensureCustomPresentation(clone(customPlan))));return clone(presentations.get(id));}if(!sources.some(s=>s[0]===id))throw Error('Neznámý plán.');if(!cache.has(id)){const r=await fetch('./program-data/'+id+'.json');if(!r.ok)throw Error('Plán nelze načíst.');const p=await r.json();core.validate(p);if(p.id!==id)throw Error('Nesouhlasí identifikátor plánu.');try{const sr=await fetch('./program-data/'+id+'.short.cs.json');if(sr.ok)p.shortNotes=await sr.json();}catch{}cache.set(id,freeze(p));}await ensureTranslations(id,{retry:true});if(!presentations.has(id))presentations.set(id,freeze(localizePlan(cache.get(id),id)));return clone(presentations.get(id));}
function glossary(){const d=el('details',undefined,'ogp-card ogp-glossary');d.append(el('summary','Slovníček tréninkových technik'));for(const [term,text]of core.glossary)d.append(el('h3',term),el('p',text));return d;}
function setHeader(title,back,scrollTop=0){navSeq++;panel.querySelector('h1').textContent=title;const b=panel.querySelector('[data-ogp-back]');b.hidden=!back;b.onclick=back||null;body.replaceChildren();mineWrap=builtinWrap=emptyWrap=importWrap=resultCountEl=resetFiltersBtn=catalogStatusEl=null;body.scrollTop=scrollTop;say('');}
function route(){return(location.hash.replace(/^#(?:!)?/,'')||location.pathname).split('?')[0];}
function install(p){const metadata=core.install(state(),p);store.getState().update(S=>{S.pdfPrograms=metadata;});store.getState().saveNow?.();}
// Ruční připnutí aktuálního plánu (v1.4.77): připnutý plán se ve výběru
// dnešního tréninku i na kartě „Co dnes?“ nabízí primárně místo plánu
// určeného z historie — přepnutí třeba z Blood and Guts na Doggcrapp
// tak jde udělat ještě před prvním tréninkem z nového plánu. Jakmile
// uživatel dokončí trénink z jiného plánu, připnutí přestane platit a
// aktuální plán zase určuje historie (logika v repapex-plan-picker-core).
function pinCore(){return globalThis.RepApexPlanPickerCore||null;}
function pinnedPlanIdNow(){
 const picker=pinCore();
 if(picker?.pinStatus)return picker.pinStatus(state())?.active?picker.pinStatus(state()).planId:null;
 return state().repapexCoach?.pinnedPlanId||null;
}
function pinPlanBlock(p){
 const box=el('div',undefined,'ogp-pin-plan');
 const pinned=pinnedPlanIdNow()===p.id;
 const btn=button(pinned?'Aktuální plán ✓ — odepnout':'Nastavit jako aktuální plán',()=>{
  const picker=pinCore();
  store.getState().update(S=>{
   if(picker?.setPinnedPlan&&picker?.clearPinnedPlan){if(pinned)picker.clearPinnedPlan(S);else picker.setPinnedPlan(S,p.id);}
   else{S.repapexCoach=S.repapexCoach||{};if(pinned){delete S.repapexCoach.pinnedPlanId;delete S.repapexCoach.pinnedAt;delete S.repapexCoach.pinnedLastWorkoutId;}else{S.repapexCoach.pinnedPlanId=p.id;S.repapexCoach.pinnedAt=Date.now();}}
  });
  store.getState().saveNow?.();
  drawPlan();
  say(pinned?'Připnutí zrušeno. Aktuální plán se zase určuje z historie tréninků.'
   :'Plán je připnutý jako aktuální. Ve výběru dnešního tréninku se nabídne primárně, dokud nedokončíš trénink z jiného plánu — pak se aktuální plán přepne na něj.');
 },pinned?'ogp-pin-btn is-pinned':'ogp-pin-btn');
 btn.setAttribute('aria-pressed',pinned?'true':'false');
 box.append(btn,el('p',pinned
  ?'Tento plán je ručně připnutý jako aktuální. Nabízí se primárně, dokud nedokončíš trénink z jiného plánu — pak se aktuální plán přepne na něj.'
  :'Připnutý plán se ve výběru dnešního tréninku nabídne primárně, i před prvním tréninkem z něj. Jakmile dokončíš trénink z jiného plánu, aktuální plán se přepne na něj.','ogp-muted ogp-pin-note'));
 return box;
}
// --- custom (imported) plan catalog helpers; mirror parser metadata logic ---
function planStats(p){let sessions=0,exercises=0;for(const w of p?.weeks||[])for(const s of w.sessions||[]){sessions++;exercises+=(s.exercises||[]).length;}return{weeks:(p?.weeks||[]).length,sessions,exercises};}
function pluralCs(n,one,few,many){return n===1?one:(n>=2&&n<=4?few:many);}
function formatStats(p){return formatStatsFromStats(core.planStats(p));}
function formatStatsFromStats(st){if(st.rotation)return st.weeks+' '+pluralCs(st.weeks,'týden','týdny','týdnů')+' pravidel · '+st.sessions+' '+pluralCs(st.sessions,'šablona','šablony','šablon')+' v cyklu · '+st.uniqueExercises+' unikátních '+pluralCs(st.uniqueExercises,'cvik','cviky','cviků');return st.weeks+' '+pluralCs(st.weeks,'týden','týdny','týdnů')+' · '+st.sessions+' '+pluralCs(st.sessions,'trénink','tréninky','tréninků')+' · '+st.uniqueExercises+' unikátních '+pluralCs(st.uniqueExercises,'cvik','cviky','cviků');}
function sourceMeta(p){p=p||{};const badges={pdf:'PDF',url:'Odkaz',text:'Text',json:'JSON',copy:'Kopie',custom:'Vlastní plán'};let type=['pdf','url','text','json','copy'].includes(p.sourceType)?p.sourceType:null;const file=String(p.sourceFile||'').trim();if(!type){if(file==='vložený text')type='text';else if(p.sourceUrl)type='url';else if(/\.json$/i.test(file))type='json';else if(/\.pdf$/i.test(file)||p.source==='pdf_import_local'||p.source==='pdf_import_gemini'||file)type='pdf';else type='custom';}let name=String(p.sourceName||'').trim();if(!name){if(type==='text')name='vložený text';else if(type==='url'){try{name=new URL(p.sourceUrl).hostname;}catch{name=file||'odkaz';}}else name=file||'Vlastní plán';}return{type,badge:badges[type],name,importedAt:p.importedAt||null};}
function formatImportDate(iso){if(!iso)return '';const d=new Date(iso);if(isNaN(d))return '';return d.toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric',year:'numeric'});}
function adaptedCount(p){let n=0;for(const w of p?.weeks||[])for(const s of w.sessions||[])for(const ex of s.exercises||[])if((ex.warnings||[]).some(x=>/nahrazena rest-pause|nebezpečná|Mikro-pauza rest-pause nebyla uvedena|bezpečnostními zarážkami/.test(String(x))))n++;return n;}
function buildIntro(p){const meta=sourceMeta(p);const lines=['Importovaný plán'+(meta.name&&meta.name!=='Vlastní plán'?' ze zdroje: '+meta.name:'')+'.','Struktura: '+formatStats(p)+'.'];const adapted=adaptedCount(p);if(adapted)lines.push('Bezpečnostní adaptace podle pravidel RepApex proběhly u '+adapted+' '+pluralCs(adapted,'cviku','cviků','cviků')+' (vynucená opakování a nebezpečné rest-pause byly upraveny; podrobnosti jsou u jednotlivých cviků).');lines.push('Progrese se řídí pravidly RepApex: Double Progression, u top setů režim top set + back-off.');return lines.join('\n');}
function ensureCustomPresentation(p){p.shortNotes=p.shortNotes||{};for(const w of p.weeks||[])for(const s of w.sessions||[])(s.exercises||[]).forEach((ex,idx)=>{if(ex.shortNote){if(!p.shortNotes[s.id+':'+idx])p.shortNotes[s.id+':'+idx]={originalName:ex.originalName||ex.name,note:ex.shortNote};if(!p.shortNotes[s.id+'|'+(ex.originalName||ex.name)])p.shortNotes[s.id+'|'+(ex.originalName||ex.name)]={originalName:ex.originalName||ex.name,note:ex.shortNote};}});if(!String(p.introduction||'').trim())p.introduction=buildIntro(p);return p;}
function slugify(t){return String(t||'plan').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'plan';}
async function sharePlan(p){const json=JSON.stringify(p,null,2);const name=slugify(p.title)+'.json';try{const file=new File([json],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:p.title});say('Plán '+p.title+' byl sdílen.');return;}}catch(e){if(e&&e.name==='AbortError')return;}const blob=new Blob([json],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Plán '+p.title+' byl uložen jako '+name+'.');}
// Balíček C: vlastní dialog místo systémových confirm/prompt — vysvětlí
// následky, drží fokus, Esc zavírá a po akci nabídne Vrátit (undo).
let undoTimer=0;
function showUndo(text,undoFn){
 document.querySelector('.ogp-undo-bar')?.remove();clearTimeout(undoTimer);
 const bar=el('div',undefined,'ogp-undo-bar');bar.setAttribute('role','status');
 bar.append(el('span',text));
 const undoBtn=button('Vrátit',()=>{bar.remove();undoFn();},'ogp-undo-btn');
 const closeBtn=button('Zavřít',()=>bar.remove(),'ogp-undo-close');closeBtn.setAttribute('aria-label','Zavřít oznámení');
 bar.append(undoBtn,closeBtn);overlay.append(bar);
 undoTimer=setTimeout(()=>bar.remove(),20000);
}
function planDialog({title,bodyText,inputValue=null,confirmText,danger=false,onConfirm}){
 const oldFocus=document.activeElement;
 const wrap=el('div',undefined,'ogp-dialog-overlay');
 const box=el('section',undefined,'ogp-dialog');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',title);
 box.append(el('h2',title),el('p',bodyText,'ogp-muted'));
 let input=null;
 if(inputValue!==null){input=el('input');input.type='text';input.className='ogp-dialog-input';input.value=inputValue;input.maxLength=120;input.setAttribute('aria-label','Nový název plánu');box.append(input);}
 const actions=el('div',undefined,'ogp-dialog-actions');
 const close=()=>{wrap.remove();oldFocus?.focus?.();};
 const cancelBtn=button('Zrušit',close);
 const confirmBtn=button(confirmText,()=>{const v=input?input.value.trim():null;if(input&&!v){input.focus();return;}close();onConfirm(v);},danger?'ogp-danger-btn':'ogp-primary');
 actions.append(cancelBtn,confirmBtn);box.append(actions);wrap.append(box);overlay.append(wrap);
 wrap.onclick=e=>{if(e.target===wrap)close();};
 wrap.onkeydown=e=>{
  if(e.key==='Escape'){e.stopPropagation();close();}
  if(e.key==='Enter'&&input&&document.activeElement===input){e.preventDefault();confirmBtn.click();}
  if(e.key==='Tab'){const nodes=[...box.querySelectorAll('button,input')].filter(n=>!n.disabled),first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
 };
 (input||confirmBtn).focus();input?.select?.();
}
function renameCustomPlan(id){
 const p=state().pdfPrograms?.customPlans?.[id];if(!p)return;
 const oldTitle=p.title;
 planDialog({
  title:'Přejmenovat plán',
  bodyText:'Změní se jen název plánu v katalogu a u vybraného plánu. Připravené sestavy, váhy a historie tréninků zůstanou beze změny.',
  inputValue:oldTitle,confirmText:'Přejmenovat',
  onConfirm:t=>{
   if(t===oldTitle)return;
   store.getState().update(S=>{if(S.pdfPrograms?.customPlans?.[id])S.pdfPrograms.customPlans[id].title=t;if(S.pdfPrograms?.installed?.[id])S.pdfPrograms.installed[id].title=t;});
   presentations.delete(id);store.getState().saveNow?.();catalog();
   showUndo('Plán byl přejmenován na '+t+'.',()=>{
    store.getState().update(S=>{if(S.pdfPrograms?.customPlans?.[id])S.pdfPrograms.customPlans[id].title=oldTitle;if(S.pdfPrograms?.installed?.[id])S.pdfPrograms.installed[id].title=oldTitle;});
    presentations.delete(id);store.getState().saveNow?.();catalog();say('Přejmenování bylo vráceno.');
   });
  }
 });
}
function deleteCustomPlan(id,title){
 const snapshot={
  plan:clone(state().pdfPrograms?.customPlans?.[id]||null),
  installed:clone(state().pdfPrograms?.installed?.[id]||null),
  selectedId:state().pdfPrograms?.selectedId||null,
  pinned:state().repapexCoach?.pinnedPlanId===id
   ?{pinnedAt:state().repapexCoach?.pinnedAt??null,pinnedLastWorkoutId:state().repapexCoach?.pinnedLastWorkoutId??null}:null
 };
 if(!snapshot.plan)return;
 planDialog({
  title:'Smazat plán '+title+'?',
  bodyText:'Plán zmizí z „Moje plány“ a přestane být vybraným plánem. Připravené sestavy v nabídce Workout a historie tréninků zůstanou uložené. Smazání můžeš hned po akci vrátit tlačítkem Vrátit.',
  confirmText:'Smazat plán',danger:true,
  onConfirm:()=>{
   store.getState().update(S=>{if(S.pdfPrograms?.customPlans)delete S.pdfPrograms.customPlans[id];if(S.pdfPrograms?.installed)delete S.pdfPrograms.installed[id];if(S.pdfPrograms?.selectedId===id)S.pdfPrograms.selectedId=null;if(S.repapexCoach?.pinnedPlanId===id){delete S.repapexCoach.pinnedPlanId;delete S.repapexCoach.pinnedAt;delete S.repapexCoach.pinnedLastWorkoutId;}});
   presentations.delete(id);store.getState().saveNow?.();catalog();
   showUndo('Plán '+title+' byl smazán.',()=>{
    store.getState().update(S=>{S.pdfPrograms=S.pdfPrograms||{};S.pdfPrograms.customPlans=S.pdfPrograms.customPlans||{};S.pdfPrograms.customPlans[id]=snapshot.plan;if(snapshot.installed){S.pdfPrograms.installed=S.pdfPrograms.installed||{};S.pdfPrograms.installed[id]=snapshot.installed;}S.pdfPrograms.selectedId=snapshot.selectedId;if(snapshot.pinned){S.repapexCoach=S.repapexCoach||{};S.repapexCoach.pinnedPlanId=id;S.repapexCoach.pinnedAt=snapshot.pinned.pinnedAt;S.repapexCoach.pinnedLastWorkoutId=snapshot.pinned.pinnedLastWorkoutId;}});
    presentations.delete(id);store.getState().saveNow?.();catalog();say('Plán '+title+' byl vrácen.');
   });
  }
 });
}
function storeCustomPlan(p){store.getState().update(S=>{S.pdfPrograms=S.pdfPrograms||{};S.pdfPrograms.customPlans=S.pdfPrograms.customPlans||{};S.pdfPrograms.customPlans[p.id]=p;});presentations.delete(p.id);store.getState().saveNow?.();}
async function duplicatePlanById(id){try{const src=state().pdfPrograms?.customPlans?.[id]||await load(id);const existing=new Set(Object.keys(state().pdfPrograms?.customPlans||{}));const copyPlan=core.duplicatePlan(clone(src),existing);core.validate(copyPlan);storeCustomPlan(copyPlan);say('Plán byl duplikován jako '+copyPlan.title+'.');catalog();return copyPlan;}catch(e){say(e.message,true);return null;}}
async function openEditorFor(id){try{await globalThis.OpenGymPlanEditor.openPlanEditor(id,{onSaved:async saved=>{presentations.delete(saved.id);await showPlan(saved.id);say('Plán '+saved.title+' byl uložen (verze dat '+saved.dataVersion+'). Změny se propsaly do připravených tréninků.');}});}catch(e){say(e.message,true);}}
async function duplicateAndEdit(id){const copyPlan=await duplicatePlanById(id);if(copyPlan)await openEditorFor(copyPlan.id);}
// Balíček C: na kartě je jedna hlavní akce a zbytek v menu ⋯
// (dřív 7 tlačítek na vlastní kartě). Menu: aria-haspopup/expanded,
// Esc zavírá a vrací fokus, klik mimo zavírá.
function cardActions(primaryText,primaryFn,items){
 const wrap=el('div',undefined,'ogp-card-actions');
 wrap.append(button(primaryText,primaryFn,'ogp-primary ogp-card-primary'));
 const menuWrap=el('div',undefined,'ogp-menu-wrap');
 const menuBtn=button('⋯',null,'ogp-menu-btn');
 menuBtn.setAttribute('aria-label','Další akce plánu');menuBtn.setAttribute('aria-haspopup','menu');menuBtn.setAttribute('aria-expanded','false');
 const menu=el('div',undefined,'ogp-menu');menu.setAttribute('role','menu');menu.hidden=true;
 const closeMenu=()=>{menu.hidden=true;menuBtn.setAttribute('aria-expanded','false');document.removeEventListener('click',outside);};
 const outside=e=>{if(!menuWrap.contains(e.target))closeMenu();};
 menuBtn.onclick=()=>{
  const open=menu.hidden;
  document.querySelectorAll('.ogp-menu:not([hidden])').forEach(m=>{m.hidden=true;});
  document.querySelectorAll('.ogp-menu-btn[aria-expanded="true"]').forEach(b=>b.setAttribute('aria-expanded','false'));
  menu.hidden=!open;menuBtn.setAttribute('aria-expanded',String(open));
  if(open){const r=menuWrap.getBoundingClientRect();menu.classList.toggle('is-down',r.top<menu.offsetHeight+110);}
  if(open){document.addEventListener('click',outside);menu.querySelector('button')?.focus();}
  else document.removeEventListener('click',outside);
 };
 menuWrap.onkeydown=e=>{if(e.key==='Escape'&&!menu.hidden){e.stopPropagation();closeMenu();menuBtn.focus();}};
 for(const[label,fn,danger]of items){
  const item=button(label,()=>{closeMenu();fn();},danger?'ogp-menu-item ogp-menu-danger':'ogp-menu-item');
  item.setAttribute('role','menuitem');menu.append(item);
 }
 menuWrap.append(menuBtn,menu);wrap.append(menuWrap);
 return wrap;
}
/* Balíček L: jednotný rám obálky pro všechny plány — realistické
 * WebP obálky i generativní SVG dostanou stejný ořez, ztmavení dole
 * a štítek zdroje, takže katalog vypadá jako jedna aplikace.
 * Název vestavěného plánu je čitelný CSS overlay dole na obálce
 * (v obrázku žádný text není); v seznamu se overlay skrývá, název
 * je vedle miniatury. */
function coverFrame(img,label,title,extraCls){
 const frame=el('div',undefined,'ogp-cover-frame'+(extraCls?' '+extraCls:''));
 frame.append(img);
 if(label)frame.append(el('span',label,'ogp-cover-label'));
 if(title)frame.append(el('span',title,'ogp-cover-title'));
 return frame;
}
function emptyPlansState(text,btnLabel,fn){
 const box=el('div',undefined,'ogp-empty-state');
 const icon=el('span',undefined,'ogp-empty-icon');icon.setAttribute('aria-hidden','true');
 icon.innerHTML='<svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 18v12M13 13v22M35 13v22M42 18v12M13 24h22"/></svg>';
 box.append(icon,el('p',text,'ogp-empty-text rx-decision'));
 if(btnLabel&&fn)box.append(button(btnLabel,fn,'ogp-primary ogp-empty-btn'));
 return box;
}
function customCard(p){const meta=sourceMeta(p);const card=el('section',undefined,'ogp-card ogp-plan-card ogp-custom-card');card.dataset.planId=p.id;const metaRow=el('p',undefined,'ogp-plan-meta');metaRow.append(el('span',meta.badge,'ogp-badge'),el('span',meta.name,'ogp-muted'));card.append(coverFrame(cover('plan',p.id),meta.badge),metaRow,el('h2',titleFor('plan',p.id,p.title)),el('p',formatStats(p)+(meta.importedAt?' · importováno '+formatImportDate(meta.importedAt):''),'ogp-muted ogp-plan-stats'),cardActions('Otevřít plán',()=>showPlan(p.id),[
 ['Upravit plán',()=>openEditorFor(p.id)],
 ['Název a obrázek',()=>editAppearance('plan',p.id,p.title,catalog)],
 ['Přejmenovat',()=>renameCustomPlan(p.id)],
 ['Duplikovat',()=>duplicatePlanById(p.id)],
 ['Sdílet',()=>sharePlan(state().pdfPrograms?.customPlans?.[p.id]||p)],
 ['Smazat',()=>deleteCustomPlan(p.id,p.title),true]
]));return card;}
function builtinStatsLine(id){
 const st=catalogIndex?.plans?.[id]?.stats||(cache.has(id)?core.planStats(cache.get(id)):null);
 if(!st)return catalogIndexState==='error'?'Statistiky nejsou k dispozici.':'Statistiky se načítají…';
 const sets=st.rotation?st.workingSets+' pracovních sérií/cyklus':fmtNum(st.workingSetsPerWeek)+' pracovních sérií/týden';
 return formatStatsFromStats(st)+' · '+sets;
}
function builtinCard(id,title){const card=el('section',undefined,'ogp-card ogp-plan-card');card.dataset.planId=id;const statsLine=builtinStatsLine(id);const loadingStats=statsLine.includes('načítají');card.append(coverFrame(cover('plan',id),'V aplikaci',coverTitleFor('plan',id)),el('h2',titleFor('plan',id,title)),el('p',statsLine,'ogp-muted ogp-plan-stats'+(loadingStats?' ogp-skeleton':'')),cardActions('Otevřít plán',()=>showPlan(id),[
 ['Název a obrázek',()=>editAppearance('plan',id,title,catalog)],
 ['Duplikovat',()=>duplicatePlanById(id)]
]));return card;}
// --- catalog search/filter + plan statistics UI (1.4.61, rejstřík D) ---
// Jeden fetch lehkého rejstříku místo osmi plných plánů. Dokud rejstřík
// není načtený, hledání to otevřeně říká (indikátor + počty jako
// předběžné) — nesmí tiše tvrdit „žádný plán neodpovídá“.
function ensureCatalogIndex(){
 if(catalogIndex||catalogIndexState==='loading')return;
 catalogIndexState='loading';
 (async()=>{
  try{
   const r=await fetch('./program-data/catalog-index.cs.json');
   if(!r.ok)throw Error('catalog index '+r.status);
   const data=await r.json();
   if(!data||typeof data.plans!=='object')throw Error('catalog index format');
   catalogIndex=data;catalogIndexState='ready';
  }catch{catalogIndexState='error';}
  if(view==='catalog'&&mineWrap)renderCatalogList();
 })();
}
function builtinDescriptor(id,title){
 const e=catalogIndex?.plans?.[id];
 return{id,title,displayTitle:titleFor('plan',id,title),
  searchText:e?.searchText||'',builtin:true,sourceType:'builtin',
  weekCount:e?.weekCount,exerciseCount:e?.exerciseCount};
}
function fmtNum(n){const v=Math.round(Number(n||0)*10)/10;return Number.isInteger(v)?String(v):String(v).replace('.',',');}
function renderCatalogList(){
 if(!mineWrap||!builtinWrap||!emptyWrap)return;
 const customPlans=Object.values(state().pdfPrograms?.customPlans||{});
 const descriptors=[...customPlans.map(p=>({...p,displayTitle:titleFor('plan',p.id,p.title)})),...sources.map(([id,title])=>builtinDescriptor(id,title))];
 const filtered=core.filterPlans(descriptors,{query:catalogQuery,source:catalogSource,sort:catalogSort});
 const mine=filtered.filter(p=>core.planSourceOf(p)!=='builtin');
 const built=filtered.filter(p=>core.planSourceOf(p)==='builtin');
 const filtering=!!catalogQuery.trim()||catalogSource!=='all';
 mineWrap.replaceChildren();builtinWrap.replaceChildren();emptyWrap.replaceChildren();
 if(mine.length){mineWrap.append(el('h2','Moje plány','ogp-section-title'));const list=el('div',undefined,'ogp-plan-list '+(viewMode()==='catalog'?'ogp-catalog':''));for(const p of mine)list.append(customCard(p));mineWrap.append(list);}
 else if(!customPlans.length&&!filtering){mineWrap.append(el('h2','Moje plány','ogp-section-title'),emptyPlansState('Zatím tu žádné vlastní plány nemáš. Importovaný plán z PDF, odkazu, textu nebo JSON se uloží sem a bude fungovat stejně jako plány v aplikaci.','Importovat plán',()=>document.querySelector('.ogp-import-btn')?.click()));}
 if(built.length){builtinWrap.append(el('h2','Plány v aplikaci','ogp-section-title'));const list=el('div',undefined,'ogp-plan-list '+(viewMode()==='catalog'?'ogp-catalog':''));for(const d of built)list.append(builtinCard(d.id,d.title));builtinWrap.append(list);}
 const indexPending=catalogIndexState==='loading'||catalogIndexState==='idle';
 if(!mine.length&&!built.length&&!indexPending&&catalogIndexState!=='error')emptyWrap.append(emptyPlansState('Žádný plán neodpovídá hledání ani filtru. Zkus jiný název cviku, nebo hledání zruš.','Zrušit hledání a filtry',resetCatalogFilters));
 if(catalogStatusEl){
  catalogStatusEl.replaceChildren();
  catalogStatusEl.hidden=catalogIndexState==='ready';
  if(indexPending){
   const spin=el('span',undefined,'ogp-loading-spinner');spin.setAttribute('aria-hidden','true');
   catalogStatusEl.append(spin,el('span','Načítám rejstřík katalogu… Hledání ve vestavěných plánech bude úplné za okamžik.'));
  }else if(catalogIndexState==='error'){
   catalogStatusEl.append(el('span','Rejstřík katalogu se nepodařilo načíst — hledání ve vestavěných plánech a jejich statistiky nejsou úplné. '),
    button('Zkusit znovu',()=>{ensureCatalogIndex();renderCatalogList();},'ogp-reset-filters ogp-catalog-retry'));
  }
 }
 if(catalogSearchInput)catalogSearchInput.setAttribute('aria-busy',String(indexPending));
 // Balíček C: importní karty při hledání/filtru pryč, počty výsledků
 // a reset filtrů na očích.
 if(importWrap)importWrap.hidden=filtering;
 if(resultCountEl){
  const total=mine.length+built.length;
  resultCountEl.textContent=(filtering
   ?'Nalezeno '+total+' '+pluralCs(total,'plán','plány','plánů')+' (Moje '+mine.length+' · V aplikaci '+built.length+')'
   :'Celkem '+(customPlans.length+sources.length)+' plánů (Moje '+customPlans.length+' · V aplikaci '+sources.length+')')
   +(indexPending?' · zatím neúplné, načítám rejstřík…':catalogIndexState==='error'?' · rejstřík chybí, výsledky nemusí být úplné':'');
 }
 if(resetFiltersBtn)resetFiltersBtn.hidden=!filtering&&catalogSort==='newest';
}
function resetCatalogFilters(){
 catalogQuery='';catalogSource='all';catalogSort='newest';
 if(catalogSearchInput)catalogSearchInput.value='';
 catalogChipsEl?.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source==='all')));
 if(catalogSortSel)catalogSortSel.value='newest';
 renderCatalogList();catalogSearchInput?.focus();
}
function catalogTools(){
 const tools=el('section',undefined,'ogp-card ogp-catalog-tools');
 const searchLabel=el('label','Hledání','ogp-tools-label');
 const search=el('input');search.type='search';search.className='ogp-search-input';search.placeholder='Hledat plán nebo cvik…';search.setAttribute('aria-label','Hledat plán nebo cvik');search.value=catalogQuery;
 catalogSearchInput=search;
 search.oninput=()=>{catalogQuery=search.value;renderCatalogList();};
 searchLabel.append(search);tools.append(searchLabel);
 resultCountEl=el('p','','ogp-result-count');resultCountEl.setAttribute('aria-live','polite');
 resetFiltersBtn=button('Zrušit hledání a filtry',resetCatalogFilters,'ogp-reset-filters');
 resetFiltersBtn.hidden=true;
 const countRow=el('div',undefined,'ogp-count-row');countRow.append(resultCountEl,resetFiltersBtn);tools.append(countRow);
 catalogStatusEl=el('p','','ogp-catalog-status');catalogStatusEl.setAttribute('role','status');catalogStatusEl.setAttribute('aria-live','polite');catalogStatusEl.hidden=true;tools.append(catalogStatusEl);
 const chips=el('div',undefined,'ogp-filter-chips');catalogChipsEl=chips;chips.setAttribute('role','group');chips.setAttribute('aria-label','Filtr zdroje plánů');
 for(const[val,label]of[['all','Vše'],['mine','Moje plány'],['pdf','PDF'],['url','Odkaz'],['text','Text'],['json','JSON'],['copy','Kopie'],['builtin','Vestavěné']]){
  const chip=button(label,()=>{catalogSource=val;chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===val)));renderCatalogList();},'ogp-chip');
  chip.dataset.source=val;chip.setAttribute('aria-pressed',String(catalogSource===val));chips.append(chip);
 }
 tools.append(chips);
 const sortLabel=el('label','Řazení','ogp-tools-label');
 const sortSel=el('select');sortSel.className='ogp-sort-select';catalogSortSel=sortSel;sortSel.setAttribute('aria-label','Řazení plánů');
 for(const[v,t]of[['newest','Nejnovější import'],['title','Název A–Z'],['length','Délka plánu'],['exercises','Počet cviků']]){const o=el('option',t);o.value=v;sortSel.append(o);}
 sortSel.value=catalogSort;sortSel.onchange=()=>{catalogSort=sortSel.value;renderCatalogList();};
 sortLabel.append(sortSel);tools.append(sortLabel);
 return tools;
}
function planStatsSection(p){
 const st=core.planStats(p);
 // Balíček C: statistiky jsou sbalitelné (detail má nahoře hlavní akce),
 // silueta se aktivuje až při prvním otevření.
 const card=el('details',undefined,'ogp-card ogp-plan-stats-card');
 const summary=el('summary',undefined,'ogp-stats-summary-line');
 summary.append(el('span','Statistiky plánu','ogp-stats-title'));
 card.append(summary);
 if(!st.sessions){card.append(el('p','Průvodce bez konkrétních tréninků — statistiky nejsou k dispozici.','ogp-muted'));return card;}
 const unit=st.rotation?'cyklus':'týden';
 const summaryText=st.rotation
  ?st.sessions+' '+pluralCs(st.sessions,'šablona','šablony','šablon')+' v cyklu · '+st.uniqueExercises+' unikátních '+pluralCs(st.uniqueExercises,'cvik','cviky','cviků')+' · '+st.workingSets+' pracovních sérií/cyklus'
  :fmtNum(st.sessionsPerWeek)+' '+pluralCs(Math.round(st.sessionsPerWeek),'trénink','tréninky','tréninků')+'/týden · '+st.uniqueExercises+' unikátních '+pluralCs(st.uniqueExercises,'cvik','cviky','cviků')+' · '+fmtNum(st.workingSetsPerWeek)+' '+pluralCs(Math.round(st.workingSetsPerWeek),'pracovní série','pracovní série','pracovních sérií')+'/týden';
 summary.append(el('span',summaryText,'ogp-muted ogp-stats-summary'));
 if(st.rotation)card.append(el('p','Rotační plán: zdroj neurčuje rozvrh ani počet tréninků týdně, proto jsou série uvedené za jeden cyklus šablon, ne za týden.','ogp-muted'));
 const unknown=st.muscles.find(m=>m.key==='unknown');
 if(unknown&&st.workingSets)card.append(el('p','Neurčeno: '+fmtNum(unknown.totalSets/st.workingSets*100)+' % pracovních sérií ('+fmtNum(unknown.setsPerWeek)+'/'+unit+').','ogp-muted ogp-stats-unknown'));
 // Balíček C: stejná škála jako silueta — maximum BEZ „Neurčeno“ a
 // stejná akcentová škála (color-mix podle intenzity), ne duhová paleta
 // a maximum včetně unknown (pruh zad měl 24 %, silueta 100 %).
 const silApi=globalThis.RepApexBodySilhouette;
 let silWrap=null;
 if(silApi?.html){
  silWrap=el('div');
  silWrap.innerHTML=silApi.html({mode:'load',entries:st.muscles.map(m=>({key:m.key,value:m.setsPerWeek,detail:fmtNum(m.setsPerWeek)+' sérií/'+unit}))});
  card.append(silWrap);
 }
 if(silWrap){
  silApi.bindSelection(silWrap);
  let activated=false;
  card.addEventListener('toggle',()=>{
   if(card.open&&!activated){activated=true;silApi.activate(silWrap);}
  });
 }
 const t=st.techniques,chips=[];
 // Balíček J: čip techniky nese sémantickou třídu (barva techniky, ne akcent).
 if(t.restPauseSets)chips.push(['●‖●‖● Rest-pause: '+t.restPauseSets+' '+pluralCs(t.restPauseSets,'série','série','sérií')+' ('+t.restPauseBlocks+' '+pluralCs(t.restPauseBlocks,'blok','bloky','bloků')+')','is-rp']);
 if(t.topBackoffPairs)chips.push(['▲ Top/back-off páry: '+t.topBackoffPairs,'is-top']);
 if(t.dropSets)chips.push(['Drop sety: '+t.dropSets,'is-drop']);
 if(t.supersets)chips.push(['Supersety: '+t.supersets,'is-superset']);
 if(chips.length){const wrap=el('div',undefined,'ogp-tech-chips');for(const c of chips)wrap.append(el('span',c[0],'ogp-tech-chip '+c[1]));card.append(wrap);}
 else card.append(el('p','Bez speciálních technik.','ogp-muted'));
 if(!st.rotation&&st.weeks>1&&st.weeklySetsMin!==st.weeklySetsMax)card.append(el('p','Týdenní objem: '+st.weeklySetsMin+'–'+st.weeklySetsMax+' pracovních sérií podle týdne.','ogp-muted'));
 return card;
}
function catalog(){if(!overlay||!panel||!body)return;view='catalog';selectedPlan=null;setHeader('Tréninkové plány',null);body.append(el('p','Vyber plán a konkrétní týden. Původní sestavy zůstávají v nabídce Workout.','ogp-muted'),viewToggle(catalog));const selected=core.metadata(state()).selectedId;if(selected){const card=el('section',undefined,'ogp-card');card.append(el('h2','Můj vybraný plán'),el('p',titleFor('plan',selected,state().pdfPrograms?.installed?.[selected]?.title||sources.find(x=>x[0]===selected)?.[1]||selected)),button('Pokračovat v plánu',()=>showPlan(selected),'ogp-primary'));body.append(card);}const pdfInput=el('input');pdfInput.type='file';pdfInput.accept='.pdf,.json,application/pdf,application/json';pdfInput.hidden=true;
pdfInput.onchange=async()=>{const f=pdfInput.files?.[0];if(!f)return;try{if(f.name.toLowerCase().endsWith('.json')){const raw=JSON.parse((await f.text()).replace(/^\uFEFF/,'').trim());const p=await importJsonPlan(raw,{sourceType:'json',sourceName:f.name},msg=>say(msg));presentations.delete(p.id);say('JSON plán '+p.title+' byl úspěšně importován.');catalog();}else{const p=await parsePdfWithGemini(f,msg=>say(msg));presentations.delete(p.id);say('Plán '+p.title+' byl úspěšně importován a uložen.');catalog();}}catch(e){say(e.message,true);}finally{pdfInput.value='';}};
body.append(catalogTools());
emptyWrap=el('div');body.append(emptyWrap);
mineWrap=el('div',undefined,'ogp-catalog-section');body.append(mineWrap);
importWrap=el('div',undefined,'ogp-import-wrap');
importWrap.append(pdfInput,button('+ Importovat plán (PDF / JSON)',()=>pdfInput.click(),'ogp-primary ogp-import-btn'));
const urlCard=el('section',undefined,'ogp-card ogp-url-import');
urlCard.append(el('h2','Importovat plán z odkazu'),el('p','Vlož odkaz na článek, PDF nebo JSON s tréninkovým programem. Plán se převede podle pravidel RepApex (techniky jako data, progrese, bezpečnostní úpravy) a před uložením ho zkontroluješ v náhledu.','ogp-muted'));
const urlInput=el('input');urlInput.type='url';urlInput.inputMode='url';urlInput.placeholder='https://…';urlInput.className='ogp-url-input';urlInput.setAttribute('aria-label','Odkaz na tréninkový plán');
urlCard.append(urlInput,button('Načíst a převést',async()=>{const u=urlInput.value.trim();if(!u){say('Vlož prosím odkaz na plán.',true);return;}try{const p=await importPlanFromUrl(u,msg=>say(msg));presentations.delete(p.id);say('Plán '+p.title+' byl úspěšně importován a uložen.');catalog();}catch(e){say(e.message,true);}},'ogp-primary'));
const textDetails=el('details',undefined,'ogp-url-text');textDetails.append(el('summary','Vložit text plánu'));
const textArea=el('textarea');textArea.className='ogp-text-input';textArea.rows=8;textArea.placeholder='Den 1\nBench press 3x8-12\n…';textArea.setAttribute('aria-label','Text tréninkového plánu');
textDetails.append(textArea,button('Převést text',async()=>{try{const p=await importPlanFromText(textArea.value,msg=>say(msg));presentations.delete(p.id);say('Plán '+p.title+' byl úspěšně importován a uložen.');catalog();}catch(e){say(e.message,true);}}));
urlCard.append(textDetails);
importWrap.append(urlCard);body.append(importWrap);
builtinWrap=el('div',undefined,'ogp-catalog-section');body.append(builtinWrap,glossary());
renderCatalogList();ensureCatalogIndex();}
function saveMetadata(m){store.getState().update(S=>{S.pdfPrograms=m;});store.getState().saveNow?.();}
function askNewRun(p){if(state().active){say('Nejprve dokonči rozpracovaný trénink.',true);return;}const box=el('section',undefined,'ogp-card ogp-new-run');box.append(el('h2','Začít nový běh plánu?'),el('p','Nový běh začne původními předpisy. Tvoje starší sestavy, váhy a historie zůstanou uložené. Zátěže staršího běhu se do nového automaticky nepřenášejí.'),button('Začít nový běh',()=>{saveMetadata(core.newRun(state(),p));selectedWeek=p.weeks[0].number;drawPlan();say('Nový běh je připravený od původních hodnot.');},'ogp-primary'),button('Zrušit',()=>box.remove()));body.prepend(box);box.scrollIntoView({block:'start'});}
async function showPlan(id,week){const token=overlay,seq=++navSeq;try{say('Načítám plán…');const p=await load(id);if(!overlay||overlay!==token||navSeq!==seq)return;selectedPlan=p;view='plan';const progress=core.progress(state(),p);selectedWeek=week??progress.next?.week??p.weeks[0].number;drawPlan();}catch(e){say(e.message,true);}}
function details(title,text){const d=el('details',undefined,'ogp-source');d.append(el('summary',title),el('p',typeof text==='string'?text:JSON.stringify(text)));return d;}
function warningText(w,p){if(typeof w==='string')return w;const title=core.sessions(p).find(s=>s.id===w.session);const context=title?title.weekLabel+' · '+title.title+': ':'';return context+(w.message|| (w.type==='source-number-sequence'?'Ve zdroji je nepravidelné číslování cviků. Podrobný předpis je zachován.':'Zdroj obsahuje nejasný předpis. Zkontroluj uvedené stránky a původní poznámky.'));}

// Balíček H/I + styly: rozpoznaný styl plánu, důvody, ruční změna
// (u vlastních plánů se ukládá k plánu) a Korte 1RM vstupy.
function styleBlock(p){
 const styles=window.RepApexStyles;
 const detected=p.style?{style:p.style,confidence:p.styleConfidence,reasons:p.styleReasons||[]}
  :(styles?.detectStyle?styles.detectStyle(p):{style:'generic',confidence:null,reasons:[]});
 const prof=styles?.profileOf?styles.profileOf(detected.style):null;
 const box=el('section',undefined,'ogp-card ogp-style-block');
 const badge=el('span',prof?prof.name:detected.style,'ogp-style-badge');
 box.append(el('h2','Tréninkový styl'),badge);
 box.append(el('p',(detected.confidence?'Jistota rozpoznání '+detected.confidence+' %. ':'')
  +((detected.reasons||[]).length?'Důvody: '+detected.reasons.join('; ')+'.':''),'ogp-muted'));
 if(prof)box.append(el('p',prof.description),el('p','Progrese: '+prof.progression.rule,'ogp-muted'),
  el('p','Pauzy: '+prof.restRange[0]+'–'+prof.restRange[1]+' s · '+prof.scheme,'ogp-muted'));
 const isCustom=!!state().pdfPrograms?.customPlans?.[p.id];
 if(isCustom&&styles?.PROFILES){
  const label=el('label','Změnit styl plánu','ogp-week'),select=el('select');
  select.setAttribute('aria-label','Změnit styl plánu');
  for(const pr of Object.values(styles.PROFILES)){const o=el('option',pr.name);o.value=pr.id;select.append(o);}
  select.value=detected.style;
  select.onchange=()=>{
   store.getState().update(S=>{
    try{window.RepApexStyles?.pushSnapshot?.(S,'Před změnou stylu plánu '+p.title);}catch{}
    const plan=S.pdfPrograms?.customPlans?.[p.id];if(!plan)return;
    plan.style=select.value;plan.styleConfidence=100;
    plan.styleReasons=['styl zvolen ručně v detailu plánu'];
    for(const w of plan.weeks||[])for(const sess of w.sessions||[])for(const ex of sess.exercises||[])ex.style=select.value;
   });
   store.getState().saveNow?.();
   presentations.delete(p.id);
   say('Styl plánu změněn na '+(styles.profileOf(select.value)?.name||select.value)+'.');
   showPlan(p.id,selectedWeek);
  };
  label.append(select);box.append(label);
 }
 if(detected.style==='korte'){
  const row=el('div',undefined,'ogp-onerm-row');
  const saved=state().repapexCoach?.oneRM||{};
  for(const [key,labelText] of [['squat','1RM dřep (kg)'],['bench','1RM bench (kg)'],['deadlift','1RM mrtvý tah (kg)']]){
   const lab=el('label',labelText),input=el('input');
   input.type='number';input.min='0';input.step='2.5';input.inputMode='decimal';
   input.value=saved[key]??'';
   input.setAttribute('aria-label',labelText);
   input.onchange=()=>{
    const v=Number(String(input.value).replace(',','.'));
    store.getState().update(S=>{
     S.repapexCoach=S.repapexCoach||{};
     S.repapexCoach.oneRM={...(S.repapexCoach.oneRM||{}),[key]:Number.isFinite(v)&&v>0?v:null};
    });
    store.getState().saveNow?.();
    say(Number.isFinite(v)&&v>0
     ?labelText+': '+v+' kg → 58 % = '+styles.korteWeight(v,58)+' kg, 64 % = '+styles.korteWeight(v,64)+' kg, 80 % = '+styles.korteWeight(v,80)+' kg, 95 % = '+styles.korteWeight(v,95)+' kg.'
     :'1RM smazáno, váhy se odhadnou z historie.');
   };
   lab.append(input);row.append(lab);
  }
  box.append(el('p','Zadej 1RM pro výpočet vah podle procent (zaokrouhlení na 2,5 kg). Bez něj se 1RM odhadne z historie.','ogp-muted'),row);
 }
 return box;
}

function drawPlan(opts={}){
 const p=selectedPlan;if(!p||!overlay||!panel||!body)return;
 view='plan';
 // Balíček C: změna týdne/běhu zachová pozici rolování.
 setHeader(titleFor('plan',p.id,p.title),catalog,opts.scrollTop||0);
 const progress=core.progress(state(),p),saved=core.installed(state(),p);
 const summary=el('section',undefined,'ogp-card');
 summary.append(el('p',core.guideOnly(p)?'Průvodce · bez konkrétních tréninků':core.rotation(p)?`${p.weeks.length} týdnů pravidel · ${progress.total} šablon · rozvrh volitelný · dokončeno ${progress.completed} tréninků`:`${p.weeks.length} týdnů · ${progress.total} zdrojových tréninků · dokončeno ${progress.completed}/${progress.total}`));
 // Hlavní akce nahoru, hned pod souhrn — ne až pod obálkou a úvodem.
 const mainActions=el('div',undefined,'ogp-main-actions');
 if(saved&&progress.next)mainActions.append(button('Další trénink · '+progress.next.weekLabel,()=>review(progress.next.id),'ogp-primary'));
 if(!core.guideOnly(p))mainActions.append(button(saved?'Používat tento plán':'Přidat do mých plánů',()=>{install(p);drawPlan();say('Plán je připraven. Zvol týden a trénink; jeho předpis zkontroluješ před přidáním do Workout.');},saved&&progress.next?'':'ogp-primary'));
 if(mainActions.children.length)summary.append(mainActions);
 if(!core.guideOnly(p))summary.append(pinPlanBlock(p));
 if(saved&&!progress.next&&!core.guideOnly(p)&&!core.rotation(p))summary.append(el('p','Všechny dostupné tréninky jsou dokončené. Můžeš se vrátit k libovolnému týdnu.'));
 summary.append(coverFrame(cover('plan',p.id),null,coverTitleFor('plan',p.id),'ogp-cover-frame--detail'));
 if(state().pdfPrograms?.customPlans?.[p.id]){const meta=sourceMeta(p);summary.append(el('p',meta.badge+' · '+meta.name+(meta.importedAt?' · importováno '+formatImportDate(meta.importedAt):''),'ogp-muted'));}
 summary.append(details('Důležité informace a úvod plánu',p.introduction||'Úvod není ve zdroji uveden.'));
 if(p.warnings?.length)summary.append(details('Upozornění ze zdroje',p.warnings.map(x=>warningText(x,p)).join('\n\n')));
 const secondary=el('div',undefined,'ogp-secondary-actions');
 secondary.append(appearanceButton('plan',p.id,p.title,drawPlan));
 if(state().pdfPrograms?.customPlans?.[p.id]){
  secondary.append(button('Upravit plán',()=>openEditorFor(p.id)),button('Duplikovat',()=>duplicatePlanById(p.id)));
  const hist=state().pdfPrograms.customPlans[p.id].history||[];
  if(hist.length)summary.append(el('p','Verze dat '+(p.dataVersion||1)+' · v historii '+hist.length+' předchozích verzí (vrácení najdeš v editoru plánu).','ogp-muted'));
 }else if(!core.guideOnly(p))secondary.append(button('Duplikovat a upravit',()=>duplicateAndEdit(p.id)));
 // Balíček 4: export plánu z detailu — PDF (stránky z canvasu) a
 // tisknutelný HTML export pro prohlížeč (Tisk / Uložit jako PDF).
 secondary.append(
  button('Plán jako PDF',()=>{if(window.RepApexIron?.exportPlanPdf)window.RepApexIron.exportPlanPdf(p);else say('Export PDF se nenačetl, zkus aplikaci znovu otevřít.',true);}),
  button('Tisknutelný export (HTML)',()=>{if(window.RepApexIron?.exportPlanHtml)window.RepApexIron.exportPlanHtml(p);else say('Export se nenačetl, zkus aplikaci znovu otevřít.',true);}),
 );
 summary.append(secondary);
 if(saved){
  const m=core.metadata(state()),entry=m.installed[p.id],label=el('label','Běh plánu','ogp-week'),select=el('select');
  select.setAttribute('aria-label','Běh plánu');
  entry.runs.forEach((run,i)=>{const o=el('option',(i+1)+'. běh'+(run.legacy?' · původní':''));o.value=run.id;select.append(o);});
  select.value=entry.activeRunId;
  select.onchange=()=>{const st=body.scrollTop;saveMetadata(core.selectRun(state(),p,select.value));drawPlan({scrollTop:st});};
  label.append(select);
  summary.append(label,button('Nový běh plánu',()=>askNewRun(p)),el('p','Předloha v zásobníku je původní. Úpravy a historie patří jen vybranému běhu.','ogp-muted'));
 }
 summary.append(el('p',state().pdfPrograms?.customPlans?.[p.id]?'Plán je uložený v tvých datech aplikace; do zálohy se ukládá spolu s připravenými sestavami a historií.':'Celý zdrojový plán je součástí této verze aplikace. Do zálohy se ukládá výběr plánu, připravené sestavy a historie.','ogp-muted'));
 body.append(summary);
 body.append(styleBlock(p));
 body.append(planStatsSection(p));
 const label=el('label','Týden plánu','ogp-week'),select=el('select');
 select.setAttribute('aria-label','Týden plánu');
 for(const w of p.weeks){const o=el('option',w.label||'Týden '+w.number);o.value=w.number;select.append(o);}
 select.value=selectedWeek;
 select.onchange=()=>{const st=body.scrollTop;selectedWeek=Number(select.value);drawPlan({scrollTop:st});};
 label.append(select);body.append(label);
 const week=p.weeks.find(w=>w.number===Number(selectedWeek))||p.weeks[0];
 if(week.notes)body.append(details('Pokyny pro tento týden',week.notes));
 const weekSessions=core.weekSessions(p,week.number);
 if(weekSessions.length)body.append(button('Zkontrolovat pokrytí svalů',()=>openCheck({
  heading:core.rotation(p)?'Pokrytí šablon · zvol tréninkové dny':'Pokrytí svalů · '+(week.label||'Týden '+week.number),
  getDays:()=>pdfDays(p,weekSessions,core.exactExercise,auditChoice),
  chooseDays:core.rotation(p)
 }),'ogp-primary'));
 if(!weekSessions.length)body.append(el('p',core.guideOnly(p)?'Tento týden obsahuje doporučení, nikoli hotový trénink.':'Zdroj pro tento týden neuvádí samostatné tréninky. Použij zdrojové šablony a týdenní pravidla; rozvrh není odhadován.','ogp-muted'));
 for(const s of weekSessions){
  const card=el('section',undefined,'ogp-card');
  card.append(el('h2',s.title),el('p',`${s.exercises.length} cviků${progress.done.includes(s.id)?' · ✓ Dokončeno':''}`),el('p',(s.sourcePages||[]).length?'Strana '+s.sourcePages.join(', '):'','ogp-muted'));
  const exList=el('ol',undefined,'ogp-session-exercises');
  for(const ex of s.exercises){const li=el('li');li.append(el('span',ex.name,'ogp-session-ex-name'),el('span',core.compactLine1(ex,ex.sets),'ogp-session-ex-scheme'));exList.append(li);}
  card.append(exList);
  if(s.notes)card.append(details('Pokyny k tréninku',s.notes));
  card.append(button('Otevřít trénink',()=>review(s.id),'ogp-primary'));
  body.append(card);
 }
 body.append(glossary());
 body.scrollTop=opts.scrollTop||0;
}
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
function displayRows(card,rows,exercise){
 const list=el('ol',undefined,'ogp-preview-sets');
 const lastWork=rows.map(r=>r.kind).lastIndexOf('working');
 const fmtRest=sec=>sec%60===0?(sec/60)+' min':sec+' s';
 rows.forEach((row,i)=>{
  const role=row.kind==='warmup'?['Zahřívací','is-warm']:row.role==='top'?['Top set','is-top']:row.role==='backoff'?['Back-off','is-bo']:['Pracovní','is-work'];
  const li=el('li',undefined,'ogp-preview-set');
  li.append(el('span',role[0],'ogp-set-badge '+role[1]),el('strong',rowTarget(row)));
  const meta=[];
  if(row.weightFromTopSetFactor)meta.push('−'+Math.round((1-row.weightFromTopSetFactor)*100)+' % z top váhy');
  if(Array.isArray(row.rir))meta.push('RIR '+row.rir[0]+'–'+row.rir[1]);
  else if(row.rpe)meta.push('RPE '+row.rpe);
  if(row.restSeconds)meta.push('pauza '+fmtRest(row.restSeconds));
  if(meta.length)li.append(el('span',meta.join(' · '),'ogp-set-meta'));
  list.append(li);
  // Rest-pause minisérie jsou součástí předpisu, ne skrytý dodatek poznámky.
  if(i===lastWork&&exercise?.restPause?.count){
   const blocks=Array.isArray(exercise.restPause.repsPerBlock)&&exercise.restPause.repsPerBlock.length?exercise.restPause.repsPerBlock:Array.from({length:exercise.restPause.count},()=>null);
   blocks.forEach((reps,k)=>{
    const mini=el('li',undefined,'ogp-preview-set is-rp-mini');
    mini.append(el('span','Rest-pause mini '+(k+1),'ogp-set-badge is-rp'),el('strong',reps?reps+' opak.':'do selhání'),el('span','mikro-pauza '+(exercise.restPause.microRestSec||15)+' s · stejná váha','ogp-set-meta'));
    list.append(mini);
   });
  }
 });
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
    techniques:source?.techniques||[],restPause:source?.restPause||null,supersetGroup:source?.supersetGroup||null,
    notes:source?.notes||entry.note};
 }):s.exercises;
 for(const [index,exercise] of rows.entries()){
  const selectedId=routine?undefined:auditChoice(S,p,s,index);
  const replacement=selectedId?all.find(item=>item.id===selectedId):null;
  const card=el('section',undefined,'ogp-card ogp-exercise ogp-preview-exercise'+(exercise.supersetGroup?' ogp-superset-card':''));
  card.append(el('h2',(index+1)+'. '+(replacement?.n||exercise.name)));
  if(exercise.supersetGroup)card.append(el('p','Supersérie '+exercise.supersetGroup+' · bez pauzy přejdi na druhý cvik, pauza až po kole','ogp-superset-badge'));
  if(replacement)card.append(el('p','Změna z kontroly plánu · '+exercise.name,'ogp-muted'));
  displayRows(card,exercise.sets,exercise);
  const brief=core.cardNote(p,s,index,exercise,exercise.sets);
  if(brief)card.append(el('p',brief,'ogp-short-note'));
  // Instrukce provedení (nastavení · provedení · ukončení) + pokyn k sérii.
  const guide=window.RepApexStyles?.executionGuide?.(exercise);
  const instruction=exercise.instruction||guide?.short;
  if(instruction)card.append(el('p','Provedení: '+instruction,'ogp-ex-instruction'));
  const firstWork=(exercise.sets||[]).find(row=>row.kind==='working');
  const setGuide=firstWork&&window.RepApexStyles?.setInstruction?.(firstWork,exercise,p.style||exercise.style);
  if(setGuide)card.append(el('p',setGuide.title+': '+setGuide.instruction+' '+setGuide.stopWhen,'ogp-ex-instruction'));
  if(exercise.notes)card.append(details('Technika a pokyny',exercise.notes));
  const unknown=exercise.sets.some(row=>!['working','warmup'].includes(row.kind));
  if(!routine&&exercise.reviewRequired){
   const field=el('label','Předpis je nejistý – zkontroloval jsem ho','ogp-preview-field');
   const confirmBox=el('input');confirmBox.type='checkbox';confirmBox.className='ogp-confirm-check';
   field.append(confirmBox);
   card.append(el('p','Tento cvik byl při importu označen k ruční kontrole.','ogp-muted'),field);
   forms.push({index,confirmBox});
  }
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
 const answers=new Map(forms.filter(f=>f.select).map(({index,select})=>[index,select]));
 const confirms=new Map(forms.filter(f=>f.confirmBox).map(({index,confirmBox})=>[index,confirmBox]));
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
  const confirmBox=confirms.get(index);
  const confirmed=!exercise.reviewRequired||!!input||!!confirmBox?.checked;
  if(exercise.reviewRequired&&!confirmed)throw Error(exercise.name+' · potvrď kontrolu předpisu.');
  return [index,{confirmed,fromSource:true,rows,...replacement?{exerciseId:replacement}:{}}];
 }));
}
function prepareSession(planId,sid,drafts){let p=presentations.get(planId);if(!p&&selectedPlan&&selectedPlan.id===planId)p=selectedPlan;if(!p){const customPlan=state().pdfPrograms?.customPlans?.[planId];if(customPlan){presentations.set(planId,freeze(clone(customPlan)));p=presentations.get(planId);}}if(!p)throw Error('Nejprve načti plán.');const prepared=core.prepare(state(),p,sid,drafts,library(state())),patch=core.applyPrepared(state(),p,prepared);store.getState().update(S=>{S.pdfPrograms=patch.pdfPrograms;S.routines=patch.routines;S.customEx=patch.customEx;});store.getState().saveNow?.();return prepared.routine.id;}
function saveSession(start){try{if(start&&state().active)throw Error('Nejprve dokonči rozpracovaný trénink.');const rid=savedRoutine(state(),selectedPlan,selectedSession)?.id||prepareSession(selectedPlan.id,selectedSession.id,readDrafts());if(start){close();startRoutine([rid],null);applyRuntime();}else{review(selectedSession.id);say('Trénink je uložený v sestavách.');}}catch(e){say(e.message,true);}}
let upgradeCacheRoutines=null,upgradeCacheCustomEx=null;
function upgradeProgramData(){
 // Existing program routines (prepared before hybrid meta existed) get
 // progression meta + exercise classification on the fly.
 const S=state();
 // Revize výkonu: applyRuntime běží při každé změně aktivního
 // tréninku (každá číslice na klávesnici). Sken sestav/cviků má
 // smysl jen když se jejich reference změnila; jinak stačí
 // (throttlovaná) kontrola zastaralých rutin.
 if(S.routines===upgradeCacheRoutines&&S.customEx===upgradeCacheCustomEx){refreshStaleRoutines();return;}
 upgradeCacheRoutines=S.routines;upgradeCacheCustomEx=S.customEx;
 const routineUpgrades=new Map();
 for(const r of S.routines||[]){if(!r?.pdf?.prescriptions)continue;const up=core.ensureHybridMeta(S,r);if(up)routineUpgrades.set(r.id,up);}
 const customUpgrades=new Map();
 for(const ex of S.customEx||[]){
  // 3.12: i dřív zařazené cviky z plánů (pdfUnclassified=false) se opraví, když na ně platí
  // jednoznačné pravidlo (např. extenze nad hlavou = triceps, ne ramena). Ruční cviky beze změny.
  if(ex?.pdfUnclassified===false){const sc=core.strongMuscleCodes?.(ex.originalName||ex.n||'');if(sc&&(sc[0]!==ex.bp||sc[1]!==ex.tg))customUpgrades.set(ex.id,{bp:sc[0],tg:sc[1],eq:ex.eq});continue;}
  if(!ex?.pdfUnclassified)continue;const c=core.classifyExercise(ex.originalName||ex.n||'');if((c.bp&&c.bp!==ex.bp)||(c.tg&&c.tg!==ex.tg)||(c.eq&&c.eq!==ex.eq))customUpgrades.set(ex.id,c);}
 if(!routineUpgrades.size&&!customUpgrades.size){refreshStaleRoutines();return;}
 store.getState().update(T=>{
  for(const [id,up] of routineUpgrades){const ix=(T.routines||[]).findIndex(r=>r.id===id);if(ix>=0)T.routines[ix]={...T.routines[ix],hybrid:up.hybrid,hybridExercise:up.hybridExercise,excludeFromProgression:false,pdf:{...T.routines[ix].pdf,nativeRoutineSignature:'off|false'}};}
  for(const ex of T.customEx||[]){const c=customUpgrades.get(ex.id);if(!c)continue;if(c.bp)ex.bp=c.bp;if(c.tg)ex.tg=c.tg;if(c.eq)ex.eq=c.eq;ex.pdfUnclassified=!(ex.bp&&ex.tg&&ex.eq);}
 });
 store.getState().saveNow?.();
 refreshStaleRoutines();
}
// Stored routines keep the prescriptions from the app version that prepared
// them. When the bundled plan data changes (renamed exercises, superset or
// technique fixes), re-prepare those routines from the current plan and
// remap any active workout entries; entered set values survive via overlay.
const refreshingPlans=new Set();
let refreshThrottleRoutines=null,refreshThrottleAt=0;
async function refreshStaleRoutines(){
 const S=state();
 // Stejné sestavy se nekontrolují častěji než 1×/min (load plánů
 // a porovnání verzí při každém stisku klávesnice je zbytečné);
 // po změně sestav nebo po minutě se případný neúspěch zopakuje.
 if(S.routines===refreshThrottleRoutines&&Date.now()-refreshThrottleAt<60000)return;
 refreshThrottleRoutines=S.routines;refreshThrottleAt=Date.now();const planIds=[...new Set((S.routines||[]).filter(r=>r?.pdf?.planId&&(sources.some(x=>x[0]===r.pdf.planId)||S.pdfPrograms?.customPlans?.[r.pdf.planId])).map(r=>r.pdf.planId))];
 for(const planId of planIds){
  if(refreshingPlans.has(planId))continue;refreshingPlans.add(planId);
  try{
   const p=await load(planId);const want=p.dataVersion||1;
   const stale=(state().routines||[]).filter(r=>r?.pdf?.planId===planId&&(r.pdf.planDataVersion||0)<want);
   for(const r of stale){
    try{
     const{prepared,remap}=core.refreshRoutine(state(),p,r,library(state()));
     const patch=core.applyPrepared(state(),p,prepared);
     store.getState().update(T=>{T.pdfPrograms=patch.pdfPrograms;T.routines=patch.routines;T.customEx=patch.customEx;
      for(const e of T.active?.entries||[]){if(e.rid!==r.id)continue;const nid=remap[e.id];if(nid&&nid!==e.id)e.id=nid;delete e.pdfRowsStamp;}});
    }catch(err){/* keep the old routine if refresh fails */}
   }
   if(stale.length){store.getState().saveNow?.();applyRuntime();}
  }catch(err){/* plan unavailable; retry on next runtime pass */}
  finally{refreshingPlans.delete(planId);}
 }
}
function applyRuntime(){upgradeProgramData();const S=state(),a=S.active;if(!a||a.editingWorkoutId||!Array.isArray(a.entries))return;const det=core.detectSwaps?core.detectSwaps(S):{origins:a.entries.map(()=>null),entryIds:a.entries.map(e=>e.id)};const libName=id=>{try{return library(S).find(x=>x.id===id)?.n||id;}catch{return id;}};const swapChanges=[];a.entries.forEach((e,i)=>{const r=(S.routines||[]).find(r=>r.id===e.rid);if(!r?.pdf?.planId||!core.applyExerciseSwap)return;const originId=det.origins[i]||null;const pres=r.pdf.prescriptions||{};if(originId&&pres[originId]){const change={planId:r.pdf.planId,sessionTitle:r.pdf.title,index:i,originId,originName:pres[originId].name,newId:e.id,newName:libName(e.id)};const cur=core.exerciseSwapFor?core.exerciseSwapFor(S,change.planId,change.sessionTitle,i,change.originName):null;if(!cur||cur.newId!==e.id||cur.originId!==originId)swapChanges.push(change);}else if(e.pdfOriginId&&e.pdfOriginId===e.id&&pres[e.id]){const cur=core.exerciseSwapFor?core.exerciseSwapFor(S,r.pdf.planId,r.pdf.title,i,pres[e.id].name):null;if(cur)swapChanges.push({planId:r.pdf.planId,sessionTitle:r.pdf.title,index:i,originId:e.id,originName:pres[e.id].name,newId:e.id,newName:libName(e.id)});}});
const pending=a.entries.map((e,i)=>{const r=(S.routines||[]).find(r=>r.id===e.rid);if(!r?.pdf)return null;const originId=det.origins[i]||null;const presId=originId||e.id;const swapMeta=originId?core.swapMetaFor(S,r,originId,e.id,libName(e.id)):null;const hasMeta=!!(swapMeta||(r.hybrid?.version===1&&r.hybridExercise?.[e.id]));const stamp=core.rowsStamp(r)+(originId?':swap:'+e.id:'');const stale=e.pdfRowsStamp!==stamp;if(e.pdfPrepared&&!stale&&(originId||null)===(e.pdfOriginId||null))return null;const gen=core.activeRows(S,e,r,originId?{prescriptionId:originId,metaOverride:swapMeta,globalHistory:true}:undefined);if(!gen)return null;const hasValues=(e.sets||[]).some(s=>s&&(core.setDone(s)||(s.w!==''&&s.w!=null)||(s.r!==''&&s.r!=null)));const bundleCreated=!!originId&&!(e.sets||[]).some(s=>s&&s.pdfRow!=null);const justSwapped=!!originId&&(e.pdfOriginId!==originId||e.pdfSwapDirect===true);return{i,rows:(stale||hasValues)?core.overlayRows(e.sets,gen,{doneOnly:bundleCreated||justSwapped}):gen,notes:r.pdf.prescriptions[presId]?.notes,cardNote:originId?core.swapNoteFor(r,originId,libName(e.id)):((r.ex||[]).find(x=>x.id===e.id)?.note||''),hasMeta,stamp,originId,swapMeta,swapTarget:originId?core.swapTargetFor(r,originId,swapMeta):null,fullRest:core.prescriptionFullRest(r,presId)};}).filter(x=>x?.rows);const snapshot=a.entries.map(e=>({id:e.id,doneOnly:(e.sets||[]).filter(s=>s&&!s.rpMini).length>0&&(e.sets||[]).filter(s=>s&&!s.rpMini).every(s=>core.setDone(s))}));const idsChanged=JSON.stringify(a.pdfEntryIds||null)!==JSON.stringify(det.entryIds)||JSON.stringify(a.pdfEntrySnapshot||null)!==JSON.stringify(snapshot);if(!pending.length&&!idsChanged&&!swapChanges.length)return;store.getState().update(T=>{if(T.active?.id!==a.id)return;if(swapChanges.length&&core.applyExerciseSwap){T.pdfPrograms=T.pdfPrograms||{};for(const change of swapChanges)core.applyExerciseSwap(T.pdfPrograms,change);}T.active.pdfEntryIds=det.entryIds;T.active.pdfEntrySnapshot=snapshot;for(const x of pending){const e=T.active.entries[x.i];if(e.pdfPrepared&&e.pdfRowsStamp===x.stamp&&(x.originId||null)===(e.pdfOriginId||null))continue;e.sets=x.rows;e.pdfPrepared=true;e.pdfRowsStamp=x.stamp;e.pdfSourceNotes=x.notes;if(x.originId){e.pdfOriginId=x.originId;e.pdfSwapMeta=x.swapMeta;delete e.pdfSwapDirect;const st=x.swapTarget;e.target={...e.target||{},...(st?{sets:st.sets,reps:st.reps,weight:st.weight}:{}),...(x.fullRest?{restSec:x.fullRest}:{}),...(x.cardNote?{note:x.cardNote}:{})};}else{if(e.pdfOriginId){e.target={...e.target||{},note:x.cardNote||'',...(x.fullRest?{restSec:x.fullRest}:{})};}delete e.pdfOriginId;delete e.pdfSwapMeta;delete e.pdfSwapDirect;}if(x.hasMeta)delete e.noProg;else e.noProg=true;if(x.cardNote&&!(e.target?.note||'').trim())e.target={...e.target||{},note:x.cardNote};}});}
function close(){navSeq++;document.querySelectorAll('.ogp-overlay').forEach(n=>n.remove());overlay=body=notice=panel=null;mineWrap=builtinWrap=emptyWrap=null;document.body.style.overflow=oldOverflow;previous?.focus?.();schedule();}
function open(planId){if(overlay&&overlay.isConnected){if(planId)showPlan(planId);return;}overlay=body=notice=panel=null;document.querySelectorAll('.ogp-overlay').forEach(n=>n.remove());previous=document.activeElement;oldOverflow=document.body.style.overflow;overlay=el('div',undefined,'ogp-overlay');panel=el('section',undefined,'ogp-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Tréninkové plány');const header=el('header'),back=button('Zpět',catalog);back.dataset.ogpBack='1';header.append(back,el('h1','Tréninkové plány'),button('Zavřít',close));notice=el('p','','ogp-notice');notice.setAttribute('role','status');body=el('div',undefined,'ogp-body');panel.append(header,notice,body);overlay.append(panel);document.body.append(overlay);document.body.style.overflow='hidden';overlay.onclick=e=>{if(e.target===overlay)close();};panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const nodes=[...panel.querySelectorAll('button,input,select,summary')].filter(n=>!n.disabled&&!n.hidden&&n.getClientRects().length),first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};const boBar=el('div',undefined,'ogp-backoff-bar');
/* styles in opengym-programs.css (.ogp-backoff-bar) */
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
const customBtn=button(![80,85,87,90].includes(cur)?'Vlastní ('+cur+' %)':'Vlastní %',async()=>{
const raw=window.RepApexDialog?await window.RepApexDialog.number({title:'Váha back-off série',text:'Kolik procent váhy top série použít (50–99 %).',value:cur,min:50,max:99,suffix:'%'}):prompt('Zadej procento váhy pro Back-off sérii (např. 82 pro 82 %):',String(cur));
const num=parseInt(raw,10);
if(Number.isFinite(num)&&num>=50&&num<=99){localStorage.setItem('repapex_backoff_pct',String(num/100));renderBoBtns();say('Back-off nastaven na '+num+' %');}
});
if(![80,85,87,90].includes(cur))customBtn.classList.add('ogp-primary');
customBtn.style.padding='4px 8px';
boBar.append(customBtn);
};
renderBoBtns();
body.before(boBar);
if(planId)showPlan(planId);else catalog();header.querySelector('button:last-child').focus();schedule();}

const shortNotePacks=new Map();
async function ensureShortNotes(id){if(!id)return {};if(shortNotePacks.has(id))return shortNotePacks.get(id);const cached=cache.get(id)?.shortNotes||presentations.get(id)?.shortNotes;if(cached){shortNotePacks.set(id,cached);return cached;}try{const r=await fetch('./program-data/'+id+'.short.cs.json');const j=r.ok?await r.json():{};shortNotePacks.set(id,j);return j;}catch{shortNotePacks.set(id,{});return {};}}
function noteFromPack(pack,sessionId,index,originalName){if(!pack)return '';for(const k of [sessionId+':'+index,sessionId+'|'+(originalName||'')]){const v=pack[k];const n=typeof v==='string'?v:v&&v.note;if(n&&n.trim())return n.trim();}return '';}
function exerciseOnlyText(sourceNotes,routine){let t=sourceNotes||'';const cuts=[routine?.pdf?.notes,routine?.pdf?.weekNotes,routine?.pdf?.title].filter(Boolean);for(const c of cuts){if(c&&t.includes(c))t=t.split(c).join('\n');}t=t.replace(/^\s*Strana [0-9, ]+/m,'').replace(/\n{3,}/g,'\n\n').trim();return t;}
function backfillPdfCardNotes(){const S=state();const routines=(S.routines||[]).filter(r=>r?.pdf?.planId&&r.pdf.sessionId);const ids=[...new Set(routines.map(r=>r.pdf.planId))];return Promise.all(ids.map(id=>ensureShortNotes(id).catch(()=>({})))).then(()=>{
 // Revize výkonu/dat: dřív se update() volal vždy — draft naklonoval
 // sestavy+aktivní trénink a celý stav se při startu znovu
 // serializoval do localStorage, i když se nic neměnilo. Nejdřív
 // levný předsken nad aktuálním stavem.
 const cur=state();let needed=false;
 for(const routine of cur.routines||[]){if(!routine?.pdf?.planId)continue;const pack=shortNotePacks.get(routine.pdf.planId)||{};const sid=routine.pdf.sessionId;(routine.ex||[]).forEach((ex,i)=>{const generated=noteFromPack(pack,sid,i,routine.pdf.prescriptions?.[ex.id]?.name);if(generated&&!(ex.note||'').trim())needed=true;});}
 if(!needed&&cur.active&&Array.isArray(cur.active.entries)&&!cur.active.editingWorkoutId){for(const e of cur.active.entries){const r=(cur.routines||[]).find(x=>x.id===e.rid);if(r?.pdf&&(r.ex||[]).find(x=>x.id===e.id)?.note&&!(e.target?.note||'').trim())needed=true;}}
 if(!needed)return;
 let changed=false;store.getState().update(T=>{for(const routine of T.routines||[]){if(!routine?.pdf?.planId)continue;const pack=shortNotePacks.get(routine.pdf.planId)||{};const sid=routine.pdf.sessionId;(routine.ex||[]).forEach((ex,i)=>{const name=routine.pdf.prescriptions?.[ex.id]?.name;const generated=noteFromPack(pack,sid,i,name);if(!generated)return;const cur=(ex.note||'').trim();if(cur&&cur!==generated)return;if(!cur){ex.note=generated;changed=true;}if(routine.pdf.nativeSignatures)routine.pdf.nativeSignatures[ex.id]=core.configurationKey(ex);});}const a=T.active;if(a&&Array.isArray(a.entries)&&!a.editingWorkoutId){for(const e of a.entries){const r=(T.routines||[]).find(x=>x.id===e.rid);if(!r?.pdf)continue;const want=(r.ex||[]).find(x=>x.id===e.id)?.note;if(!want)continue;e.target=e.target||{};if(!(e.target.note||'').trim()){e.target.note=want;changed=true;}}}});if(changed)store.getState().saveNow?.();});}

// The catalog entry lives only on the native Plan screen (bottom "Plán"
// tab): route /plan + visible planner host + active Plan tab. The native
// planner stays fully usable below the entry card; there is no home entry.
function planEntryAllowed(o){return !!(o&&o.ready&&o.route==='/plan'&&o.hostVisible&&(!o.tabFound||o.tabActive));}
function planEntryCard(){const card=button('',open,'ogp-plan-entry');card.id='opengym-programs-entry';card.setAttribute('aria-label','Tréninkové plány');const copy=el('span',undefined,'ogp-plan-entry-copy');copy.append(el('span','Tréninkové plány','ogp-plan-entry-title'),el('span','Moje plány · vestavěné plány · import PDF a odkazů','ogp-plan-entry-sub'));card.append(copy,el('span','›','ogp-plan-entry-chev'));return card;}
function sync(){frame=0;scheduleNative();const s=store.getState(),ready=!!(s.ready&&(s.user||s.isGuest?.())&&!s.needsMobileOnboarding&&!s.permSteps&&!s.tourSandbox),r=route(),host=document.querySelector('#root [data-path="/plan"] .narrow');let entry=document.getElementById('opengym-programs-entry');const planTab=document.querySelector('#tabbar [data-tour="tab-plan"]');const showEntry=planEntryAllowed({ready,route:r,hostVisible:!!(host&&host.getClientRects().length),tabFound:!!planTab,tabActive:!!planTab?.classList.contains('on')});if(showEntry){if(!entry)entry=planEntryCard();if(entry.parentNode!==host){const hdr=host.querySelector('.hdr,.sp-search');if(hdr)hdr.after(entry);else host.prepend(entry);}}else entry?.remove();let check=document.getElementById('ogp-plan-check-entry');
if(ready&&host&&r==='/plan'){
 if(!check){check=button('Zkontrolovat tréninkový plán',()=>openCheck(),'ogp-entry');check.id='ogp-plan-check-entry';}
 if(entry&&entry.parentNode===host){if(check.previousElementSibling!==entry)entry.after(check);}else if(check.parentNode!==host)host.prepend(check);
}else check?.remove();
const active=state().active,pdfRoutines=(active?.routineIds||[]).map(id=>(state().routines||[]).find(r=>r.id===id)).filter(r=>r?.pdf),workoutHost=document.querySelector('#root [data-path="/workout"] .narrow')||document.querySelector('#root [data-path="/workout"]'),existingNotes=document.getElementById('opengym-pdf-workout-notes');
const ids=[...new Set(pdfRoutines.map(r=>r.pdf.planId).filter(Boolean))];for(const id of ids)if(translationStatus(id)==='idle')ensureTranslations(id).then(schedule,()=>schedule());const stamp=ids.map(id=>id+':'+translationStatus(id)).join('|'),translationsReady=ids.every(id=>translationStatus(id)==='ready');

if(r==='/workout'&&workoutHost&&pdfRoutines.length){if(!existingNotes||existingNotes.dataset.activeId!==active.id||existingNotes.dataset.localeState!==stamp){existingNotes?.remove();const notes=el('details',undefined,'ogp-workout-notes');notes.id='opengym-pdf-workout-notes';notes.dataset.activeId=active.id;notes.dataset.localeState=stamp;notes.append(el('summary','PDF · Jak cvičit tento trénink'));
if(!translationsReady){const failed=ids.some(id=>translationStatus(id)==='error');notes.append(el('p',failed?'České pokyny se nepodařilo načíst.':'Načítám české pokyny…'));if(failed)notes.append(button('Zkusit znovu',()=>{for(const id of ids)ensureTranslations(id,{retry:true}).then(schedule,()=>schedule());schedule();}));}
else for(const routine of pdfRoutines){const id=routine.pdf.planId;notes.append(el('p','Týden '+routine.pdf.week+' · '+translateText(routine.pdf.title,id)));if(routine.pdf.weekNotes)notes.append(details('Pokyny pro tento týden',translateText(routine.pdf.weekNotes,id)));if(routine.pdf.notes)notes.append(details('Pokyny k tréninku',translateText(routine.pdf.notes,id)));if(routine.pdf.nativeRoutineSignature&&routine.pdf.nativeRoutineSignature!==String(routine.prog)+'|'+String(routine.excludeFromProgression)||(routine.ex||[]).some(ex=>routine.pdf.nativeSignatures?.[ex.id]&&routine.pdf.nativeSignatures[ex.id]!==core.configurationKey(ex)))notes.append(el('p','Tato sestava byla upravena v původním editoru. Používá tvoje aktuální nastavení; níže zůstává původní předpis PDF pro srovnání.'));for(const source of Object.values(routine.pdf.prescriptions||{})){const own=exerciseOnlyText(translateText(source.notes,id),routine);const sourceDetail=details(translateText(source.name,id)+' · předpis a technika',own);sourceDetail.append(el('p',source.rows.map((row,i)=>`S${i+1}: ${row.kind==='warmup'?'zahřívací':'pracovní'} · ${rowTarget(row)}`).join('\n')));notes.append(sourceDetail);}}notes.append(glossary());const whdr=workoutHost.querySelector('.whdr,.hdr');if(whdr)whdr.after(notes);else workoutHost.prepend(notes);}}else existingNotes?.remove();document.querySelector('[data-ogp-hub]')?.remove();}
function schedule(){
 // Sync řeší jen vstup v Plánu a poznámky v tréninku; mimo tyhle
 // trasy (a bez zbylých uzlů k odstranění) nemá při každé změně
 // store skenovat DOM.
 const r=route();
 if(r!=='/plan'&&r!=='/workout'
   &&!document.getElementById('opengym-programs-entry')
   &&!document.getElementById('ogp-plan-check-entry')
   &&!document.getElementById('opengym-pdf-workout-notes'))return;
 if(!frame)frame=requestAnimationFrame(sync);
}
function resolveDynamicSubstitutes(exName){
 const n=String(exName||'').toLowerCase();
 if(/incline.*(press|bench)|šikm.*(tlak|lavic)/.test(n))return["Hammer Strength Incline Press","Tlaky na multipressu na šikmé lavici (30°)","Tlaky s jednoručkami na šikmé lavici (30°)"];
 if(/(chest|bench|hrudník).*press|tlaky.*hrudník/.test(n))return["Hammer Strength Chest Press","Tlaky na multipressu na rovné lavici","Tlaky s jednoručkami na rovné lavici (JČ)"];
 if(/fly|pec.?deck|cross.?over|střih|rozpaž/.test(n))return["Pec-Deck (stroj na rozpažování)","Protisměrné kladky vsedě","Rozpažování s jednoručkami na šikmé lavici"];
 if(/triceps.*stahování|stahování.*triceps/.test(n))return["Dip Machine (kliky na stroji vsedě)","Stahování horní kladky s lanem / tyčí","Úzký bench-press na multipressu"];
 if(/rear.*delt|reverse.*pec|face.?pull|zadní.*ramen|upažování v předklonu/.test(n))return["Reverse Pec-Deck (zadní delty na stroji)","Protisměrné horní kladky (zadní delty)","Upažování v předklonu s oporou čela (JČ)"];
 if(/pulldown|stahování.*kladk|shyb/.test(n))return["Hammer Strength ISO-Lateral Pulldown","Stahování horní kladky širokým úchopem","Stahování horní kladky jednou rukou vkleče"];
 if(/chest.?supported.*row|oporou.*hrudník|t-bar|high row/.test(n))return["Hammer Strength ISO-Lateral Row (s oporou)","Přítahy střední kladky vsedě s oporou","Přítahy jednoruček s oporou o šikmou lavici"];
 if(/row|přítahy/.test(n))return["Matrix / Technogym Seated Row (stroj)","Spodní kladka vsedě (úzký V-adaptér)","Přítahy jednoručky v předklonu s oporou o lavici"];
 if(/pullover|svetr/.test(n))return["Stroj na pullover (Nautilus / Hammer)","Pullover na horní kladce s lanem","Pullover s jednoručkou napříč přes lavici"];
 if(/(shoulder|overhead|viking).*press|tlaky.*ramen/.test(n))return["Hammer Strength Shoulder Press","Tlaky na multipressu vsedě s oporou zad","Tlaky na ramena s jednoručkami vsedě"];
 if(/lateral.*raise|upažování/.test(n))return["Stroj na upažování vsedě (Lateral Raise)","Upažování spodní kladkou jednou rukou","Upažování s jednoručkami vsedě"];
 if(/hack|pendulum|leg.?press|squat|dřep/.test(n))return["Pendulum Squat / klasický Hacken dřep","Šikmý Legpress (45°) / Horizontální Legpress","Bulharské dřepy s jednoručkami (s oporou ruky)"];
 if(/leg.*ext|předkop/.test(n))return["Předkopávání na stroji (jednou nohou)","Předkopávání na spodní kladce s páskem","Šikmý Legpress (45°) – chodidla nízko na desce"];
 if(/lying.*leg.*curl|zakopávání.*vleže/.test(n))return["Zakopávání vsedě na stroji","Zakopávání na spodní kladce s kotníkovým páskem","Zakopávání vestoje (jednou nohou)"];
 if(/rdl|romanian|rumunsk|mrtvý tah s napnutýma/.test(n))return["Hip thrust na stroji","Cable pull-through (kladka mezi nohama)","Rumunský mrtvý tah s jednoručkami (RDL)"];
 if(/seated.*leg.*curl|leg.*curl|zakopávání/.test(n))return["Zakopávání vleže na stroji","Zakopávání na spodní kladce s kotníkovým páskem","Zakopávání vestoje (jednou nohou)"];
 if(/calf|lýtk|výpon/.test(n))return["Výpony na lýtka vsedě na stroji","Výpony na Legpressu (špičky na hraně)","Výpony na lýtka vestoje na jedné noze s JČ"];
 if(/overhead.*ext|za hlavou|nad hlavou/.test(n))return["Stroj na extenze tricepsu nad hlavou","Extenze s lanem ze spodní kladky nad hlavou","Francouzský tlak s jednoručkou za hlavou vsedě"];
 if(/tricep|pushdown|dip|kliky|triceps/.test(n))return["Dip Machine (kliky na stroji vsedě)","Stahování horní kladky s lanem / tyčí","Úzký bench-press na multipressu"];
 if(/preacher|scott/.test(n))return["Scottova lavice na stroji (Machine Preacher)","Bicepsový zdvih na spodní kladce s EZ","Koncentrovaný bicepsový zdvih s JČ o stehno"];
 if(/hammer|kladiv/.test(n))return["Kladivové zdvihy na spodní kladce s lanem","Kladivové zdvihy s JČ s oporou o šikmou lavici","Pinwheel zdvihy s jednoručkami ve stoji"];
 if(/curl|biceps/.test(n))return["Scottova lavice na stroji (Machine Preacher)","Bicepsový zdvih na spodní kladce s EZ adaptérem","Bicepsový zdvih s jednoručkami na šikmé lavici"];
 return[];
}
async function applyGymModeSwap(){
 const a=state().active;
 if(!a||!Array.isArray(a.entries))return;
 const modeRaw=window.RepApexDialog?await window.RepApexDialog.choose({title:'Vybavení tohoto fitka',text:'Podle toho vyměním cviky v rozdělaném tréninku.',options:[{label:'Původní plán',hint:'Prime / Matrix / Meadows',value:'0'},{label:'Jiný stroj',hint:'Hammer Strength / Panatta',value:'1'},{label:'Kladky a multipress',value:'2'},{label:'Jednoručky',hint:'v každém fitku',value:'3'}]}):prompt(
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
  const found=w.entries.filter(x=>x.id===entry.id).flatMap(x=>x.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup'&&core.setDone(s));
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
// UI phase 0/1: the duplicate workout HUD (#ogp-coach-hud) is disabled; the
// repapex-hud dock is the single workout HUD. Kept as no-ops so existing
// callers stay harmless and no #ogp-coach-hud element is ever created.
function injectProStyles(){}
async function exportQuickBackup(){
 try{
  const now=new Date(),pad=n=>String(n).padStart(2,'0');
  const name='repapex-backup-'+now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate())+'-'+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds())+'.json';
  const blob=new Blob([JSON.stringify(state(),null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download=name;
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
  // Balíček A: download start is not proof of saving - only confirmation
  // moves the last-backup date (shared with the coach backup).
  if(window.RepApexDialog?await window.RepApexDialog.confirm('Je záloha uložená?','Stažení zálohy '+name+' bylo spuštěno. Potvrď, až soubor uvidíš v zařízení (Stažené soubory).',{ok:'Ano, je uložená',cancel:'Ještě ne'}):confirm('Stažení zálohy '+name+' bylo spuštěno. Je soubor skutečně uložený v zařízení (Downloads)?')){
   store.getState().update(S=>{S.repapexCoach=S.repapexCoach||{};S.repapexCoach.lastBackupAt=Date.now();});
   store.getState().saveNow?.();
   say('Záloha '+name+' potvrzena jako uložená.');
  }else say('Záloha není potvrzená jako uložená — datum poslední zálohy se nemění.',true);
 }catch(err){say('Zálohu se nepodařilo uložit.',true);}
}
function renderWorkoutProHud(workoutHost){document.getElementById('ogp-coach-hud')?.remove();}
function getBackoffRatio(){const v=parseFloat(localStorage.getItem('repapex_backoff_pct'));return(Number.isFinite(v)&&v>=0.5&&v<=0.99)?v:0.87;}
function backoffPlanFor(S,e){
 // One source of truth (F1): hybrid-managed exercises keep meta.backoffWeight;
 // PDF exercises follow the prescription roles/factor; native backoff:true
 // configs fall back to the user's global %. No text/reps heuristics (P10).
 const routine=(S.routines||[]).find(r=>r.id===e.rid);
 const hybridMeta=(routine?.hybrid?.version===1?routine.hybridExercise?.[e.id]:null)||e.pdfSwapMeta||null;
 // Imported hybrid routines (LVHI/Nubret tables) keep meta.backoffWeight as
 // the source of truth. Program/PDF routines upgraded to hybrid meta still
 // live-sync back-off rows, using the meta ratio when it is meaningful.
 if(hybridMeta&&routine.hybrid.sourceKey!=='pdf-program')return null;
 const config=(routine?.ex||[]).find(x=>x.id===e.id);
 const prescription=routine?.pdf?.prescriptions?.[e.pdfOriginId||e.id];
 const work=(e.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup'&&!s.rpMini);
 const roleOfSet=(set,wi)=>{
  if(set.pdfRole==='backoff'||set.pdfRole==='top')return set.pdfRole;
  const prow=(prescription?.rows||[]).filter(r=>r.kind==='working')[wi];
  if(prow?.role)return prow.role;
  if(config?.backoff===true)return wi===0?'top':'backoff';
  return null;
 };
 const roles=work.map((set,wi)=>roleOfSet(set,wi));
 if(!roles.includes('backoff'))return null;
 const factorOfSet=(set,wi)=>{
  if(hybridMeta&&Number.isFinite(hybridMeta.backoffWeight)&&Number.isFinite(hybridMeta.topWeight)&&hybridMeta.topWeight>0&&hybridMeta.backoffWeight>0)return hybridMeta.backoffWeight/hybridMeta.topWeight;
  if(Number.isFinite(set.pdfFactor))return set.pdfFactor;
  const prow=(prescription?.rows||[]).filter(r=>r.kind==='working')[wi];
  if(Number.isFinite(prow?.weightFromTopSetFactor))return prow.weightFromTopSetFactor;
  if(Number.isFinite(prescription?.backoffFactor))return prescription.backoffFactor;
  return core.backoffFactorOf(prow||set,{notes:prescription?.notes,techniques:prescription?.techniques});
 };
 return{routine,config,prescription,work,roles,factorOfSet};
}
function syncBackoffWeights(forceRecalc=false){
 const a=state().active;
 if(!a||a.editingWorkoutId||!Array.isArray(a.entries))return;
 const S=state();
 const unit=S.unit||'kg';
 // Revize výkonu/dat: zápisy se nejdřív posbírají a pak zapíšou
 // jedním update() do draftu. Dřív se mutoval přímo aktuální stav
 // a pak volal prázdný update(()=>{}) — odběratelé viděli starou i
 // novou hodnotu zároveň a při selhání uložení (kvóta) se paměť
 // rozešla s diskem.
 const writes=[];
 for(let ei=0;ei<a.entries.length;ei++){
  const e=a.entries[ei];
  const plan=backoffPlanFor(S,e);
  if(!plan)continue;
  const {work,roles,factorOfSet}=plan;
  const topIdx=Math.max(0,roles.indexOf('top'));
  const top=work[topIdx];
  const topW=top?.sides?(top.sides.L?.w||top.sides.R?.w||0):(Number(top?.w)||0);
  if(!(topW>0))continue;
  work.forEach((bo,wi)=>{
   if(roles[wi]!=='backoff')return;
   if(core.setDone(bo))return;
   const factor=factorOfSet(bo,wi)??getBackoffRatio();
   if(!(factor>0&&factor<1))return;
   // Respect a manual back-off edit until the top weight or factor changes.
   if(!forceRecalc&&bo._lastSyncedTopW===topW&&bo._lastSyncedFactor===factor)return;
   const calcW=core.roundWeight(topW*factor,unit,topW);
   if(!(calcW>0))return;
   writes.push({ei,si:(e.sets||[]).indexOf(bo),w:calcW,topW,factor});
  });
  // RP mini-rows always follow their parent set's weight.
  const parents=(e.sets||[]).filter(s=>s&&!s.warmup&&s.phase!=='warmup'&&!s.rpMini);
  for(const mini of (e.sets||[]).filter(s=>s?.rpMini)){
   if(core.setDone(mini))continue;
   const parent=parents.find(pp=>(e.sets||[]).indexOf(pp)===mini.rpOf)||parents[parents.length-1];
   const pw=parent?.sides?(parent.sides.L?.w||parent.sides.R?.w||0):(Number(parent?.w)||0);
   // RepApex 3.8.0: drop set má vlastní sníženou váhu (dopočítává src/repapex-ramp.js).
   if(mini.dropMini)continue;
   if(pw>0&&mini.w!==pw)writes.push({ei,si:(e.sets||[]).indexOf(mini),w:pw,mini:true});
  }
 }
 if(!writes.length)return;
 const activeId=a.id;
 store.getState().update(T=>{
  if(T.active?.id!==activeId||!Array.isArray(T.active.entries))return;
  for(const wr of writes){
   const set=T.active.entries[wr.ei]?.sets?.[wr.si];
   if(!set||core.setDone(set))continue;
   if(!wr.mini){set._lastSyncedTopW=wr.topW;set._lastSyncedFactor=wr.factor;set._syncedW=wr.w;}
   if(set.sides){for(const side of['L','R'])if(set.sides[side]&&!set.sides[side].done)set.sides[side].w=wr.w;}
   set.w=wr.w;
  }
 });
}
// Psaní top váhy číslici po číslici: každá změna by jinak spustila
// přepočet back-offu + druhý zápis celého stavu. V odběrateli se
// proto synchronizace slučuje s krátkým zpožděním; přímé volání
// (tlačítko % / testy) zůstává okamžité.
let syncBackoffTimer=0;
function scheduleSyncBackoff(){
 if(syncBackoffTimer)clearTimeout(syncBackoffTimer);
 syncBackoffTimer=setTimeout(()=>{syncBackoffTimer=0;try{syncBackoffWeights();}catch{}},250);
}
function createBackoffBar(onAfterChange){
 const bar=el('div',undefined,'ogp-backoff-bar');
 /* styles in opengym-programs.css (.ogp-backoff-bar) */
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
  const customBtn=button(![80,85,87,90].includes(cur)?'Vlastní ('+cur+' %)':'Vlastní %',async()=>{
   const raw=window.RepApexDialog?await window.RepApexDialog.number({title:'Váha back-off série',text:'Kolik procent váhy top série použít (50–99 %).',value:cur,min:50,max:99,suffix:'%'}):prompt('Zadej procento váhy pro Back-off sérii (např. 84 pro 84 %):',String(cur));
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
// Přidaná rest-pause (v1.4.82): bundle „+ Minisérie“ zapíše generický
// burst do set.clusters. Hned při změně aktivního tréninku (i při
// startu nad uloženým stavem) se převede na RP mini-řádek stejného
// tvaru jako předvyplněné řádky z plánu (core.convertAddedRpClusters).
// Pojistka proti rekurzi: vlastní zápis znovu vstoupí do subscribe,
// ale po převodu už žádné clusters nejsou, takže druhý průchod je
// no-op; příznak navíc brání vnořenému běhu.
let rpConvertBusy=false;
function hasAddedClusters(a){
 return (a?.entries||[]).some(e=>(e?.sets||[]).some(set=>set&&(
  (Array.isArray(set.clusters)&&set.clusters.length)
  ||(Array.isArray(set.sides?.L?.clusters)&&set.sides.L.clusters.length)
  ||(Array.isArray(set.sides?.R?.clusters)&&set.sides.R.clusters.length))));
}
function convertAddedRp(){
 if(rpConvertBusy||!core.convertAddedRpClusters)return;
 const a=state().active;
 // v1.4.84: převod běží i při editaci uloženého tréninku a
 // backfillu — přidaná minisérie má vypadat stejně všude a nativní
 // řádek „Blok 1“ nesmí zůstat vedle RP mini-řádku. Rychlá kontrola
 // clusterů drží cenu volání z DOM observeru na minimu.
 if(!a||!Array.isArray(a.entries)||!hasAddedClusters(a))return;
 const pending=a.entries.map((e,i)=>{
  try{
   const sets=core.convertAddedRpClusters(e.sets||[]);
   return sets?{i,sets}:null;
  }catch{return null;}
 }).filter(Boolean);
 if(!pending.length)return;
 rpConvertBusy=true;
 try{
  store.getState().update(T=>{
   if(T.active?.id!==a.id)return;
   for(const x of pending){
    const e=T.active.entries[x.i];
    if(!e)continue;
    // Mezitím se mohlo změnit; převáděj jen řádky s clustery.
    try{
     const sets=core.convertAddedRpClusters(e.sets||[]);
     if(sets)e.sets=sets;
    }catch{}
   }
  });
  store.getState().saveNow?.();
 }finally{rpConvertBusy=false;}
}
function mount(){store.subscribe((a,b)=>{scheduleSyncBackoff();if(a.S.active!==b.S.active){convertAddedRp();applyRuntime();}if(overlay&&view==='plan'&&(a.S.workouts!==b.S.workouts||a.S.pdfPrograms!==b.S.pdfPrograms))drawPlan();schedule();});ui.subscribe(schedule);for(const event of['hashchange','popstate','opengym-route-change'])window.addEventListener(event,schedule);window.RepApexDomObserver?.subscribe(()=>{convertAddedRp();schedule();},{when:()=>['/plan','/workout'].includes(route())});convertAddedRp();applyRuntime();backfillPdfCardNotes().then(()=>{applyRuntime();schedule();});schedule();}
window.OpenGymPrograms={open,close,load,prepareSession,applyRuntime,getBackoffRatio,syncBackoffWeights,backoffPlanFor,newRun:async id=>{const p=await load(id);if(state().active)throw Error('Nejprve dokonči rozpracovaný trénink.');saveMetadata(core.newRun(state(),p));return core.activeRun(state(),p);},progress:plan=>core.progress(state(),plan),catalog,showPlan:id=>open(id)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
export{open,close,load,prepareSession,applyRuntime};




