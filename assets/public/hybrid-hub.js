import {r as useStore,_ as beginHistoryEdit} from './assets/useStore-DndfNqgN.js';
import {W as sheets,c as startRoutine} from './assets/sheets-DObTDx8L.js';
import {r as exerciseLibrary,G as displayName} from './assets/exercises-CVUJgN8u.js';
import {_ as scheduledRoutineIds} from './assets/history-DWeH8PVt.js';
import {renderRoutines} from './hybrid-routines.js';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(text,fn,cls)=>{const b=el('button',text,cls||'th-button');b.type='button';b.onclick=fn;return b;};
const isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>isoOf(new Date());
export function workoutsForDay(S,iso){return(S.workouts||[]).filter(w=>w.d===iso).slice().sort((a,b)=>(a.start||0)-(b.start||0));}
export function plannedForDay(S,iso){try{return scheduledRoutineIds(S,iso).map(id=>(S.routines||[]).find(r=>r.id===id)).filter(Boolean);}catch{return[];}}
export function historyForSearch(S,query){const q=String(query||'').trim().toLocaleLowerCase('cs');return(S.workouts||[]).filter(w=>!q||`${w.d} ${w.name||''} ${(w.entries||[]).map(e=>e.note||'').join(' ')}`.toLocaleLowerCase('cs').includes(q)).slice().sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||(b.start||0)-(a.start||0));}
const state=()=>useStore.getState().S;
let overlay=null,content=null,notice=null,tabs=null,currentTab='today',selected=today(),month=new Date(),unsubscribe=null,previousFocus=null;
function close(){unsubscribe?.();unsubscribe=null;document.querySelectorAll('.th-overlay').forEach(n=>n.remove());overlay=null;document.body.style.overflow='';previousFocus?.focus?.();}
function message(text,error=false){if(!notice)return;notice.textContent=text;notice.className='th-notice'+(error?' th-error':'');notice.setAttribute('role',error?'alert':'status');}
function delegate(fn){close();requestAnimationFrame(()=>{try{fn();}catch(e){console.error(e);}});}
function editWorkout(w){if(state().active){message('Nejprve dokončete nebo zavřete právě probíhající trénink. Oprava historie jej nepřepíše.',true);return;}try{useStore.getState().update(S=>beginHistoryEdit(S,w));close();location.hash='/workout';}catch(e){message(e.message,true);}}
function exerciseName(e,S){const ex=exerciseLibrary(S).find(x=>x.id===e.id);const n=String(ex?displayName(ex):e.target?.name||e.id||'Cvik');return /\p{Lu}/u.test(n)?n:n.replace(/(^|[\s(\-\/])(\p{Ll})/gu,(m,a,c)=>a+c.toUpperCase());}
/* RepApex 3.1: datum česky, série úsporně (stejné série jednou s počtem). */
function rxDate(d){const t=Date.parse(String(d||'')+'T12:00:00');if(!Number.isFinite(t))return String(d||'');const x=new Date(t);const o={weekday:'short',day:'numeric',month:'numeric'};if(x.getFullYear()!==new Date().getFullYear())o.year='numeric';return x.toLocaleDateString('cs-CZ',o);}
function rxNum(v){return String(v??0).replace('.',',');}
function rxSets(s,unit){const out=[];for(const x of s){const k=`${rxNum(x.w)} ${unit} × ${x.r??0}`;const last=out[out.length-1];if(last&&last.k===k)last.n++;else out.push({k,n:1});}return out.map(g=>g.n>1?`${g.k} (${g.n}×)`:g.k).join(' · ');}
function workoutCard(w){const S=state(),card=el('article',undefined,'th-workout');card.append(el('h3',w.name||'Trénink'));const sets=(w.entries||[]).flatMap(e=>e.sets||[]).filter(s=>s.done&&!s.warmup&&s.phase!=='warmup');card.append(el('p',`${rxDate(w.d)} · ${(w.entries||[]).length} cviků · ${sets.length} sérií`,'th-muted'));for(const entry of w.entries||[]){const s=(entry.sets||[]).filter(s=>s.done&&!s.warmup&&s.phase!=='warmup');if(!s.length)continue;{const row=el('p',undefined,'th-set-summary');row.append(el('b',exerciseName(entry,S)),el('span',rxSets(s,S.unit||'kg')));card.append(row);}}const actions=el('div',undefined,'th-actions');actions.classList.add('rx-actions-row');actions.append(btn('Detail',()=>delegate(()=>sheets.workoutDetailSheet(w))),btn('Opravit',()=>editWorkout(w)),btn('Sdílet',()=>{if(window.RepApexIron?.shareWorkoutImage)window.RepApexIron.shareWorkoutImage(w);else message('Sdílení obrázku se nenačetlo, zkus aplikaci znovu otevřít.',true);}));card.append(actions);return card;}

// v1.4.70: „Moje tréninky“ je plnohodnotná obrazovka se sekcemi.
// Záloha dat a Cíle a XP už nejsou plovoucí tlačítka vkládaná cizími
// vrstvami před obsah, ale řádné sekce tady (injekce v kouči a
// addons byly odstraněny).
function section(title,desc){const sec=el('section',undefined,'th-section');sec.append(el('h2',title));if(desc)sec.append(el('p',desc,'th-muted'));content.append(sec);return sec;}
/* Balíček L: navržený prázdný stav — znak činky v kruhu, věta, tlačítko. */
function emptyState(text,btnLabel,fn){
 const box=el('div',undefined,'th-empty-state');
 const icon=el('span',undefined,'th-empty-icon');icon.setAttribute('aria-hidden','true');
 icon.innerHTML='<svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 18v12M13 13v22M35 13v22M42 18v12M13 24h22"/></svg>';
 box.append(icon,el('p',text,'th-empty-text rx-decision'));
 if(btnLabel&&fn)box.append(btn(btnLabel,fn,'th-button th-primary'));
 return box;
}
function drawToday(){
 const S=state(),iso=today();
 const sec=section('Dnes',new Intl.DateTimeFormat('cs-CZ',{dateStyle:'full'}).format(new Date()));
 const card=el('div',undefined,'th-today-card');
 if(S.active&&Array.isArray(S.active.entries)&&S.active.entries.length){
  const done=S.active.entries.flatMap(e=>e.sets||[]).filter(x=>x.done).length;
  const total=S.active.entries.flatMap(e=>e.sets||[]).length;
  card.append(el('strong','Rozdělaný trénink'),el('p',`${done}/${total} sérií hotovo`,'th-muted'));
  card.append(btn('▶ Pokračovat v tréninku',()=>delegate(()=>{location.hash='/workout';}),'th-button th-primary th-start-btn'));
 }else{
  const planned=plannedForDay(S,iso),doneToday=workoutsForDay(S,iso);
  if(planned.length){
   card.append(el('strong',planned.map(r=>r.name).join(' + ')),el('p','Naplánováno na dnešek.','th-muted'));
   card.append(btn('▶ Spustit dnešní trénink',()=>delegate(()=>startRoutine(planned.map(r=>r.id),null)),'th-button th-primary th-start-btn'));
  }else if(doneToday.length){
   card.append(el('strong','Dnešní trénink je uložený'),el('p',doneToday.map(w=>w.name||'Trénink').join(', '),'th-muted'));
   card.append(btn('Zobrazit v kalendáři',()=>{selected=iso;currentTab='calendar';draw();}));
  }else{
   card.append(el('strong','Den odpočinku'),el('p','Na dnešek není naplánovaný trénink. Odpočinek je součást progrese — nebo si vyberte sestavu ručně.','th-muted'));
   card.append(btn('Vybrat sestavu',()=>{currentTab='routines';draw();}));
  }
 }
 sec.append(card);
 const cal=section('Kalendář a historie','Uložené tréninky podle dnů, oprava vah a opakování v historii.');
 const calActions=el('div',undefined,'th-actions');
 calActions.append(btn('Kalendář',()=>{currentTab='calendar';draw();}),btn('Historie tréninků',()=>{currentTab='history';draw();}));
 cal.append(calActions);
 const routines=section('Sestavy','Vaše tréninkové sestavy a jejich cviky, série a pravidla progrese.');
 routines.append(btn('Otevřít sestavy',()=>{currentTab='routines';draw();}));
 const coach=section('Kouč a progrese','Stagnace, připravenost a doporučení z vašich dat, analýza Gemini i pravidla progrese.');
 const coachActions=el('div',undefined,'th-actions');
 coachActions.append(btn('Otevřít kouče',()=>delegate(()=>window.OpenGymCoach.open()),'th-button th-primary'),btn('Progrese a import',()=>{currentTab='progress';draw();}));
 coach.append(coachActions);
 const nutrition=section('Výživa a suplementy','Cíle kalorií a maker pro tréninkový a volný den, dnešní cíl a protokol suplementů s odškrtnutím na dnešek.');
 nutrition.append(btn('Otevřít výživu',()=>{if(window.RepApexIron?.openNutrition)window.RepApexIron.openNutrition();else message('Výživa se nenačetla, zkus aplikaci znovu otevřít.',true);},'th-button th-primary'));
 const goals=section('Cíle a XP','Pravidelnost, vybrané výkony a kosmetické odměny. Cíle se vyhodnocují automaticky.');
 goals.append(btn('Moje cíle a odměny',()=>delegate(()=>window.RepAPEXGoals.open())));
 const last=S.repapexCoach?.lastBackupAt;
 const backup=section('Záloha dat',Number.isFinite(last)?`Poslední potvrzená záloha: ${new Intl.DateTimeFormat('cs-CZ',{dateStyle:'medium',timeStyle:'short'}).format(new Date(last))}.`:'Zatím žádná potvrzená záloha. Záloha chrání tréninky i plány při ztrátě telefonu.');
 backup.append(btn('Záloha dat (na Drive přes sdílení)',()=>delegate(()=>window.OpenGymCoach.shareBackup())));
}
function drawCalendar(){content.append(el('p','Vyberte den. Plná tečka dole: uložený trénink. Prázdný kroužek nahoře: naplánovaná sestava.','th-muted'));const nav=el('div',undefined,'th-month-nav');nav.append(btn('‹',()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);draw();}),el('strong',new Intl.DateTimeFormat('cs-CZ',{month:'long',year:'numeric'}).format(month)),btn('›',()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);draw();}));nav.firstChild.setAttribute('aria-label','Předchozí měsíc');nav.lastChild.setAttribute('aria-label','Další měsíc');content.append(nav);const grid=el('div',undefined,'th-calendar');for(const name of ['Po','Út','St','Čt','Pá','So','Ne'])grid.append(el('span',name,'th-weekday'));const y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,length=new Date(y,m+1,0).getDate(),days=new Set((state().workouts||[]).map(w=>w.d));for(let i=0;i<offset;i++)grid.append(el('span','','th-empty'));for(let d=1;d<=length;d++){const iso=isoOf(new Date(y,m,d)),b=btn(String(d),()=>{selected=iso;draw();},'th-day'+(days.has(iso)?' th-has-workout':'')+(plannedForDay(state(),iso).length?' th-has-plan':'')+(selected===iso?' th-selected':'')+(iso===today()?' th-today':''));b.dataset.date=iso;b.setAttribute('aria-pressed',String(selected===iso));b.setAttribute('aria-label',`${new Intl.DateTimeFormat('cs-CZ',{dateStyle:'full'}).format(new Date(y,m,d))}${days.has(iso)?', uložený trénink':''}`);grid.append(b);}content.append(grid);const quick=el('div',undefined,'th-actions');const date=el('input');date.type='date';date.value=selected;date.setAttribute('aria-label','Zvolený den');date.onchange=()=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(date.value))return;selected=date.value;month=new Date(selected+'T12:00:00');draw();};quick.append(date,btn('Dnes',()=>{selected=today();month=new Date();draw();}),btn('Plánování tohoto dne',()=>delegate(()=>sheets.dayOverrideSheet(selected))));content.append(quick,el('h2',new Intl.DateTimeFormat('cs-CZ',{dateStyle:'long'}).format(new Date(selected+'T12:00:00'))));const list=workoutsForDay(state(),selected);if(list.length)list.forEach(w=>content.append(workoutCard(w)));else{content.append(emptyState('V tento den zatím není uložený trénink.','Zobrazit sestavy',()=>{currentTab='routines';draw();}));}const planned=plannedForDay(state(),selected);if(planned.length){content.append(el('h2','Naplánované sestavy'));for(const routine of planned){const details=el('details',undefined,'th-workout'),summary=el('summary',`${routine.name} · ${(routine.ex||[]).length} cviků`);details.append(summary);for(const ex of routine.ex||[]){const meta=routine.hybridExercise?.[ex.id];const label=meta?.name||exerciseName(ex,state());const config=meta?.mode==='DOUBLE'?(meta.sets||[]).map((s,i)=>`S${i+1} ${s.min}–${s.max} opak. / ${s.weightKg} kg`).join(' · '):meta?.mode==='LVHI'?`${meta.scheme} · ${meta.topWeight} / ${meta.backoffWeight} kg`:`${ex.sets||1} × ${ex.repsMin&&ex.repsMin!==ex.reps?ex.repsMin+'–':''}${ex.reps||0} · ${ex.weight||0} ${state().unit||'kg'}`;details.append(el('p',`${label}: ${config}`,'th-set-summary'));}content.append(details);}}else content.append(el('p','Na tento den není přiřazená sestava.','th-muted'));content.append(btn('Otevřít původní kalendář RepAPEX',()=>delegate(()=>sheets.calendarSheet(selected))));}
function drawHistory(query=''){content.append(el('p','Oprava mění historický výkon a jeho statistiky. Váhy nastavené pro příští trénink zůstávají samostatné.','th-muted'));const search=el('input');search.type='search';search.placeholder='Hledat podle názvu nebo data';search.setAttribute('aria-label','Hledat v historii');search.value=query;const list=el('div',undefined,'th-history-list');const fill=()=>{list.replaceChildren();const found=historyForSearch(state(),search.value);if(!found.length){list.append(emptyState(search.value?'Žádný trénink neodpovídá hledání.':'Zatím tu není uložený žádný trénink. Po prvním dokončeném tréninku se historie objeví tady.',search.value?'Zrušit hledání':'Zobrazit sestavy',()=>{if(search.value){search.value='';fill();}else{currentTab='routines';draw();}}));}for(const w of found.slice(0,100))list.append(workoutCard(w));if(found.length>100)list.append(el('p','Zpřesněte hledání pro zobrazení dalších tréninků.','th-muted'));};search.oninput=fill;content.append(search,list);fill();}
function drawProgress(){
 // Balíček C: jeden vstup „Kouč“ místo tří roztroušených koučů.
 // Uvnitř rozcestník: náš kouč (stagnace/připravenost z dat), Gemini
 // analýza a původní kouč chat aplikace.
 if((state().workouts||[]).length<3){content.append(emptyState('Zatím málo dat — kouč potřebuje aspoň 3 uložené tréninky, aby poznal stagnaci.','Zobrazit sestavy',()=>{currentTab='routines';draw();}));}
 content.append(el('h2','Kouč'),el('p','Stagnace, připravenost a doporučení z vašich dat, analýza Gemini i původní kouč chat — vše z jednoho místa.','th-muted'));
 content.append(btn('Kouč: stagnace, připravenost a doporučení',()=>delegate(()=>window.OpenGymCoach.open()),'th-button th-primary'));
 const gemini=el('div',undefined,'th-coach-group');
 gemini.append(el('h3','AI trenér Gemini'));
 gemini.append(
  btn('Analýza tréninku',()=>delegate(()=>window.OpenGymGemini.open())),
  btn('Zhodnotit poslední trénink',()=>delegate(()=>window.OpenGymGemini.open({mode:'workout'}))),
  btn('Týdenní hodnocení',()=>delegate(()=>window.OpenGymGemini.openWeek('last7'))),
  btn('Zatížení svalových partií',()=>delegate(()=>window.OpenGymGemini.openMuscles()))
 );
 content.append(gemini);
 content.append(btn('Původní kouč chat aplikace',()=>delegate(()=>{location.hash='/coach';})));
 content.append(el('h2','Import a progrese'),el('p','Tabulku, pravidla progrese i vlastní rozsahy sérií najdete na jednom místě.','th-muted'));
 content.append(btn('Import tabulky a přehled progresu',()=>delegate(()=>window.OpenGymHybridImport.open()),'th-button th-primary'),btn('Vlastní cvik a double progrese',()=>delegate(()=>window.OpenGymCustomProgression.open())),btn('Původní plány RepAPEX',()=>delegate(()=>sheets.starterPlanSheet())));
 content.append(el('p','Původní plány se přidávají vedle vašich sestav. Případnou změnu obsazených dnů v rozvrhu aplikace nabídne k potvrzení.','th-muted'));
}
function draw(){if(!overlay)return;content.replaceChildren();for(const b of tabs.children)b.setAttribute('aria-selected',String(b.dataset.tab===currentTab));if(currentTab==='today')drawToday();else if(currentTab==='calendar')drawCalendar();else if(currentTab==='history')drawHistory();else if(currentTab==='routines')renderRoutines(content,{closeHub:close,openStarters:()=>sheets.starterPlanSheet()});else drawProgress();}
function open(tab='today'){if(!['today','calendar','history','routines','progress'].includes(tab))tab='today';if(overlay&&overlay.isConnected){currentTab=tab;draw();return;}document.querySelectorAll('.th-overlay').forEach(n=>n.remove());overlay=null;previousFocus=document.activeElement;currentTab=tab;selected=today();month=new Date();overlay=el('div',undefined,'th-overlay');const panel=el('section',undefined,'th-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Moje tréninky');const header=el('header',undefined,'th-header');const x=btn('×',close,'th-close');x.setAttribute('aria-label','Zavřít moje tréninky');header.append(el('h1','Moje tréninky'),x);panel.append(header);tabs=el('nav',undefined,'th-tabs');tabs.setAttribute('role','tablist');for(const [id,label]of[['today','Dnes'],['calendar','Kalendář'],['history','Historie'],['routines','Sestavy'],['progress','Progrese']]){const b=btn(label,()=>{currentTab=id;message('');draw();},'th-tab');b.dataset.tab=id;b.setAttribute('role','tab');tabs.append(b);}panel.append(tabs);notice=el('p','','th-notice');panel.append(notice);content=el('div',undefined,'th-content');panel.append(content);overlay.append(panel);overlay.onclick=e=>{if(e.target===overlay)close();};overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const focusable=[...panel.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled])')].filter(e=>e.getClientRects().length);if(!focusable.length)return;const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.body.append(overlay);document.body.style.overflow='hidden';draw();x.focus();unsubscribe=useStore.subscribe((current,previous)=>{if(!overlay||current.S.workouts===previous.S.workouts)return;if(currentTab==='today'||currentTab==='calendar'||currentTab==='history')draw();});}
// Floating navigation must never cover the coach composer or an edited field.
function syncLauncherVisibility(){const launch=document.getElementById('training-hub-launch');if(!launch)return;const route=location.hash.replace(/^#(?:!)?/, '')||location.pathname;const inCoach=/^\/coach(?:[/?#]|$)/.test(route)||/^\/coach(?:[/?#]|$)/.test(location.pathname);const field=document.activeElement;const editing=field instanceof HTMLElement&&(field.matches('textarea,select,input:not([type=button]):not([type=submit]):not([type=reset]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])')||field.isContentEditable);launch.hidden=inCoach||editing;}
function mount(){if(document.getElementById('training-hub-launch'))return;const launch=btn('Moje tréninky',()=>open(),'th-launch');launch.id='training-hub-launch';launch.setAttribute('aria-label','Moje tréninky: dnešek, kalendář, historie, sestavy, kouč, cíle a záloha dat');document.body.append(launch);document.body.classList.add('training-hub-ready');for(const event of ['popstate','hashchange','opengym-route-change'])window.addEventListener(event,syncLauncherVisibility);document.addEventListener('focusin',syncLauncherVisibility);document.addEventListener('focusout',()=>queueMicrotask(syncLauncherVisibility));for(const method of ['pushState','replaceState']){const original=history[method];history[method]=function(...args){const result=original.apply(this,args);window.dispatchEvent(new Event('opengym-route-change'));return result;};}syncLauncherVisibility();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
window.OpenGymTrainingHub={open,close,workoutsForDay,historyForSearch,plannedForDay};
export{open,close};
