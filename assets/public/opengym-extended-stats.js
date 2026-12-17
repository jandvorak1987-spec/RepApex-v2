import {store} from './src/repapex-bridge.js';
import {r as library,k as secondaryNames} from './assets/exercises-CVUJgN8u.js';
/* Nativní karta Statistiky → Cviky → Svaly: hodnoty počítají stejné
 * funkce bundlu, jaké používá jeho vlastní karta (plánovaný objem,
 * dokončený objem, filtr období, únava, zachovaná síla, predikát
 * tvrdé série), takže naše postava ukazuje přesně totéž co řádky
 * sérií pod ní. Názvy exportů jsou hashované jako u ostatních vrstev;
 * bundle klonu je zmrazený. */
import {G as plannedVolume,K as doneVolume,q as filterPeriod} from './assets/sync-merge-D7arRqfl.js';
import {gt as fatigueLoad,yt as strengthLoad,fn as hardSet} from './assets/sheets-DObTDx8L.js';
import {pt as workoutDateKey,ft as workoutTs} from './assets/history-DWeH8PVt.js';
const el=(t,text,cls)=>{const n=document.createElement(t);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(text,fn,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
const fmt=(x,d=0)=>Number.isFinite(x)?x.toLocaleString('cs-CZ',{maximumFractionDigits:d}):'—';
let overlay,body,notice,previous,oldOverflow,unsubscribe,period='28';
let figureMode='volume',chartMetric='workouts',coachFigure=null,coachFigureAt=0,drawSeq=0;
/* Balíček L „Iron“: figura odpovídá na jednu otázku — přepínač
 * objem / regenerace / tvrdé série na jednom místě, vždy s legendou
 * a čísly v detailu svalu. Čistý model pro testy; data regenerace a
 * tvrdých sérií dodává kouč (OpenGymCoach.figureData), objem statistiky. */
export function figureEntries(mode,muscles,coach){
 const list=Array.isArray(muscles)?muscles:[];
 if(mode==='recovery'){
  const groups=Array.isArray(coach?.recovery)?coach.recovery:[];
  const back=groups.find(g=>g.groupId==='back');
  const entries=groups.map(g=>({key:g.groupId,value:g.lastLoadTs?g.pct:null,
    detail:g.lastLoadTs?`regenerace ${g.pct} %`:'bez záznamu zatížení'}));
  entries.push({key:'traps',value:back?.lastLoadTs?back.pct:null,
    detail:back?.lastLoadTs?`součást zad, regenerace ${back.pct} %`:'bez záznamu zatížení'});
  return {silMode:'recovery',entries,
    note:'Červená = sval ještě regeneruje, zelená = připravený. Přerušovaný obrys = bez záznamu zatížení.',
    emptyText:groups.some(g=>g.lastLoadTs)?'':'Zatím žádný záznam zatížení — regenerace se ukáže po prvním uloženém tréninku.'};
 }
 if(mode==='hard'){
  const win=coach?.hardWindows?.[7]||coach?.hardWindows?.['7'];
  const groups=Array.isArray(win?.groups)?win.groups:[];
  const back=groups.find(g=>g.groupId==='back');
  const entries=groups.map(g=>({key:g.groupId,value:g.hardSets||0,
    detail:`${fmt(g.hardSets||0)} tvrdých sérií za 7 dní`}));
  entries.push({key:'traps',value:back?.hardSets||0,
    detail:`součást zad, ${fmt(back?.hardSets||0)} tvrdých sérií za 7 dní`});
  const total=groups.reduce((n,g)=>n+(g.hardSets||0),0);
  return {silMode:'load',entries,
    note:'Červená = tvrdé série za 7 dní vůči nejzatíženějšímu svalu (RIR 0–2, selhání, rest-pause, top set), přirozený tón = žádná tvrdá série.',
    emptyText:total>0?'':'Za posledních 7 dní žádné tvrdé série. Tvrdá série potřebuje zapsané RIR 0–2, selhání, rest-pause nebo top set.'};
 }
 const byId=new Map(list.map(m=>[m.id,m]));
 const vol=(id)=>{const m=byId.get(id);return m?Math.round((m.directSets+0.5*m.indirectSets)*10)/10:0;};
 const posterior=Math.round((vol('hamstrings')+vol('glutes'))*10)/10;
 const entries=list.filter(m=>!['glutes','other','adductors','hipFlexors'].includes(m.id))
  .map(m=>m.id==='hamstrings'
    ?{key:'hamstrings',value:posterior,detail:`${fmt(posterior,1)} sérií vč. hýždí (přímé + 0,5× nepřímé)`}
    :{key:m.id,value:vol(m.id),detail:`${fmt(vol(m.id),1)} sérií (přímé ${m.directSets} + 0,5× nepřímé ${m.indirectSets})`});
 entries.push({key:'traps',value:vol('back'),detail:`součást zad, ${fmt(vol('back'),1)} sérií`});
 const total=entries.reduce((n,e)=>n+(e.value||0),0);
 return {silMode:'load',entries,
  note:'Červená = objem vůči nejzatíženějšímu svalu ve vybraném období (přímé série + 0,5× nepřímé), přirozený tón = bez sérií. Hýždě jsou v zadním řetězci.',
  emptyText:total>0?'':'Ve vybraném období nejsou pracovní série — figura se naplní po uloženém tréninku.'};
}
/* --- Nativní Statistiky → Cviky → Svaly (v1.4.80) -------------------
 * Původní karta bundlu kreslila dvě šedé figury (.bodymap) s legendou
 * Méně→Více; nahrazuje ji naše realistická postava, aby byla stejná
 * všude. Přepínače bundlu zůstávají a řídí hodnoty: Série (Dokončeno
 * podle období Týden/30/90/Vše, nebo Naplánováno z plánu), Únava
 * (regenerace %) a Síla (zachovaná síla %). Bundle počítá po jemných
 * svalech (chest, upper-back, …); naše skupiny je sčítají (série),
 * resp. berou nejunavenější / nejsilnější část (únava / síla) —
 * seskupení je totožné s GROUP_KEYS komponenty postavy (test). */
export const NATIVE_GROUP_KEYS={
 pectorals:['chest'],delts:['deltoids'],biceps:['biceps'],triceps:['triceps'],
 forearms:['forearm'],abs:['abs','obliques','serratus'],traps:['trapezius'],
 lats:['upper-back','lower-back'],hamstrings:['gluteal','hamstring'],
 quads:['quadriceps','adductors','hip-flexors'],calves:['calves','tibialis']};
/* Popisek tlačítka období bundlu -> dny (0 = vše). */
export function nativePeriodFromLabel(label){
 const t=String(label||'').trim().toLowerCase();
 if(t==='týden'||t==='week')return 7;
 if(t==='30 dní'||t==='30d')return 30;
 if(t==='90 dní'||t==='90d')return 90;
 if(t==='vše'||t==='all')return 0;
 return null;
}
const round1=x=>Math.round((Number(x)||0)*10)/10;
const csDate=key=>{const d=new Date(key+'T12:00:00');
 return Number.isFinite(+d)?d.toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric',year:'numeric'}):key;};
/* Čistý model: state {mode,source,period,week,hard}, load = jemné
 * svaly bundlu (série už vydělené počtem týdnů jako v kartě). */
/* Regenerace má jediný zdroj: kouč (repapex-coach-core recoveryByMuscle). Dřív tu „Únava“
 * brala vlastní model bundlu, takže kouč a statistiky ukazovaly u stejného svalu jiné % (3.12.0).
 * Skupina postavy -> skupina kouče; trapézy jsou u kouče součástí zad. */
export const NATIVE_COACH_GROUP={pectorals:'chest',delts:'shoulders',biceps:'biceps',triceps:'triceps',
 forearms:'forearms',abs:'abs',traps:'back',lats:'back',hamstrings:'posterior',quads:'thighs',calves:'calves'};
export function nativeRecoveryEntries(groups){
 const by=new Map((Array.isArray(groups)?groups:[]).map(g=>[g.groupId,g]));
 return Object.keys(NATIVE_GROUP_KEYS).map(id=>{const g=by.get(NATIVE_COACH_GROUP[id]);const has=!!g?.lastLoadTs;
  return {key:id,value:has?g.pct:null,
   detail:has?(id==='traps'?'součást zad, ':'')+`regenerace ${g.pct} %`+(g.statusLabel?` · ${g.statusLabel.toLowerCase()}`:''):'bez záznamu zatížení'};});
}
export function nativeMusclesModel(state,load,coachRecovery){
 const st=state||{},values=load||{};
 const groupValue=(id,agg)=>agg(NATIVE_GROUP_KEYS[id].map(k=>Number(values[k])||0));
 if(st.mode==='fatigue'&&Array.isArray(coachRecovery)){
  return {silMode:'recovery',entries:nativeRecoveryEntries(coachRecovery),listHead:'Regenerace',valueSuffix:'',
   ariaLabel:'Postava svalů podle regenerace. Červená znamená sval, který ještě regeneruje, přirozený tón připravený.',
   note:'Stejná regenerace jako u kouče: malé svaly potřebují zhruba 48 h, velké 72 h, víc sérií dobu prodlouží. Přerušovaný obrys = bez záznamu zatížení. Trapézy patří k zádům.'};
 }
 if(st.mode==='fatigue'){
  const entries=Object.keys(NATIVE_GROUP_KEYS).map(id=>{
   const fatigue=Math.min(1,Math.max(0,groupValue(id,xs=>Math.max(0,...xs))));
   const recovery=Math.round((1-fatigue)*100);
   return {key:id,value:recovery,
    detail:`únava ${Math.round(fatigue*100)} % · regenerace ${recovery} %`};});
  return {silMode:'recovery',entries,listHead:'Regenerace',valueSuffix:'',
   ariaLabel:'Postava svalů podle únavy. Červená znamená unavený sval, přirozený tón připravený.',
   note:'Červená = unavený sval, přirozený tón = připravený. Únava ukazuje, jak nedávno byl sval trénovaný; vysoká znamená odpočinek. Skupina bere nejunavenější část (např. Záda = horní a spodní záda).'};
 }
 if(st.mode==='strength'){
  const entries=Object.keys(NATIVE_GROUP_KEYS).map(id=>{
   const retained=Math.min(1,Math.max(0.5,groupValue(id,xs=>Math.max(0,...xs))));
   const pct=Math.round(retained*100);
   /* Absolutní intenzita podle prahů bundlu: podlaha 50 % = přirozený
      tón, 100 % = plná červená (relativní škála by netrénované svaly
      na podlaze rozsvítila všechny). */
   return {key:id,value:pct,intensity:Math.max(0,(retained-0.5)*2),
    detail:`zachovaná síla ${pct} %`};});
  return {silMode:'load',entries,listHead:'Síla',valueSuffix:' %',
   ariaLabel:'Postava svalů podle zachované síly. Červená znamená sílu blízko maxima.',
   note:'Červená = zachovaná síla blízko maxima, přirozený tón = síla už opadla. Další trénink svalu ji resetuje. Skupina bere nejsilnější část (např. Stehna = kvadricepsy, přitahovače a ohybače kyčlí).'};
 }
 const planned=st.source==='planned';
 const context=planned?'sérií týdně podle plánu'
  :st.week?`${st.hard?'tvrdých ':''}sérií v týdnu od ${csDate(st.week)}`
  :st.period?`průměr ${st.hard?'tvrdých ':''}sérií/týden za ${st.period} dní`
  :`průměr ${st.hard?'tvrdých ':''}sérií/týden za celou historii`;
 const entries=Object.keys(NATIVE_GROUP_KEYS).map(id=>{
  const value=round1(groupValue(id,xs=>xs.reduce((a,b)=>a+b,0)));
  return {key:id,value,detail:`${fmt(value,1)} ${context}`};});
 return {silMode:'load',entries,listHead:'Série',valueSuffix:'',
  ariaLabel:`Postava svalů podle ${planned?'naplánovaných':'dokončených'} sérií. Červená znamená více sérií.`,
  note:`Červená = ${planned?'naplánované':'dokončené'} série vůči nejzatíženějšímu svalu (${context}), přirozený tón = bez sérií. Skupiny sčítají jemné svaly bundlu (např. Záda = horní + spodní záda, Zadní řetězec vč. hýždí), proto se číslo skupiny může lišit od řádku jednotlivého svalu níže.`};
}
/* Graf = jedna metrika + čipy přepínače (ne dvě osy najednou). */
export function weeklyChartModel(weekly,metric){
 const rows=Array.isArray(weekly)?weekly:[];
 const key=metric==='workingSets'?'workingSets':'workouts';
 const max=Math.max(0,...rows.map(w=>Number(w[key])||0));
 return {metric:key,max,bars:rows.map(w=>({date:w.date,value:Number(w[key])||0,
  pct:max>0?Math.round((Number(w[key])||0)/max*100):0}))};
}
function emptyState(text,btnLabel,fn){
 const box=el('div',undefined,'ox-empty-state');
 const icon=el('span',undefined,'ox-empty-icon');icon.setAttribute('aria-hidden','true');
 icon.innerHTML='<svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 18v12M13 13v22M35 13v22M42 18v12M13 24h22"/></svg>';
 box.append(icon,el('p',text,'ox-empty-text rx-decision'));
 if(btnLabel&&fn)box.append(btn(btnLabel,fn,'ox-empty-btn'));
 return box;
}
function figureCard(data){
 const card=el('section',undefined,'ox-card ox-figure-card');
 card.append(el('h2','Figura'));
 const questions={volume:'Kolik objemu sval dostal?',recovery:'Co je zregenerované?',hard:'Kolik bylo opravdu tvrdých sérií?'};
 const question=el('p',questions[figureMode],'ox-muted ox-figure-question');
 const chips=el('div',undefined,'ox-chip-row');chips.setAttribute('role','group');chips.setAttribute('aria-label','Otázka figury');
 const bodyEl=el('div',undefined,'ox-figure-body');
 const detail=el('p','Klepnutím na sval nebo řádek zobrazíš jeho číslo.','ox-muted ox-figure-detail');
 detail.setAttribute('aria-live','polite');
 const seq=drawSeq;
 async function render(){
  question.textContent=questions[figureMode];
  chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===figureMode)));
  if(figureMode!=='volume'&&!coachFigure){
   bodyEl.replaceChildren(el('p','Načítám data kouče…','ox-muted'));
   try{coachFigure=await window.OpenGymCoach?.figureData?.();coachFigureAt=Date.now();}catch{coachFigure=null;}
   if(seq!==drawSeq||!overlay||!bodyEl.isConnected)return;
  }
  const model=figureEntries(figureMode,data.muscles,coachFigure);
  if(model.emptyText){
   bodyEl.replaceChildren(emptyState(model.emptyText,
    figureMode==='volume'&&period!=='all'?'Zobrazit vše':'Otevřít moje tréninky',
    ()=>{if(figureMode==='volume'&&period!=='all'){period='all';draw();}else{close();window.OpenGymTrainingHub?.open?.('today');}}));
   detail.textContent='';
   return;
  }
  const silApi=window.RepApexBodySilhouette;
  if(!silApi?.html){bodyEl.replaceChildren(el('p',model.note,'ox-muted'));return;}
  const wrap=el('div');
  wrap.innerHTML=silApi.html({mode:model.silMode,legend:false,entries:model.entries});
  const legend=el('div',undefined,'rx-sil-legend');
  const bar=el('div',undefined,'rx-sil-legend-bar rx-sil-legend-bar--'+(model.silMode==='recovery'?'recovery':'load'));
  bar.setAttribute('aria-hidden','true');
  const labels=el('div',undefined,'rx-sil-legend-labels');
  labels.append(el('span',model.silMode==='recovery'?'Málo zregenerováno':'Méně'),
    el('span',model.silMode==='recovery'?'Připraveno':'Více'));
  legend.append(bar,labels,el('p',model.note,'rx-sil-legend-note'));
  wrap.append(legend);
  bodyEl.replaceChildren(wrap);
  detail.textContent='Klepnutím na sval nebo řádek zobrazíš jeho číslo.';
  const detailByGroup={};
  for(const e of model.entries){const g=silApi.groupOf?.(e.key);if(g&&e.detail)detailByGroup[g.id]=e.detail;}
  silApi.bindSelection(wrap,(id,group)=>{
   detail.textContent=id&&group?`${group.label}: ${detailByGroup[id]||'bez záznamu'}.`
     :'Klepnutím na sval nebo řádek zobrazíš jeho číslo.';
  });
  silApi.activate(wrap);
 }
 for(const[mode,label]of[['volume','Objem'],['recovery','Regenerace'],['hard','Tvrdé série']]){
  const b=btn(label,()=>{figureMode=mode;render();},'ox-chip');b.dataset.mode=mode;chips.append(b);
 }
 card.append(question,chips,bodyEl,detail);
 render();
 return card;
}
function weeklyChart(data){
 const wrap=el('div',undefined,'ox-chart');
 const chips=el('div',undefined,'ox-chip-row');chips.setAttribute('role','group');chips.setAttribute('aria-label','Metrika grafu');
 const barsEl=el('div',undefined,'ox-chart-bars');
 function render(){
  chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.metric===chartMetric)));
  const model=weeklyChartModel(data.weekly,chartMetric);
  barsEl.replaceChildren();
  for(const bar of model.bars){
   const row=el('div',undefined,'ox-chart-row');
   const track=el('div',undefined,'ox-chart-track');
   const fill=el('span',undefined,'ox-chart-fill');fill.style.width=bar.pct+'%';
   track.append(fill);
   track.setAttribute('role','img');
   track.setAttribute('aria-label',`Týden od ${new Date(bar.date+'T12:00:00').toLocaleDateString('cs-CZ')}: ${bar.value} ${chartMetric==='workingSets'?'pracovních sérií':'tréninků'}`);
   row.append(el('span',new Date(bar.date+'T12:00:00').toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric'}),'ox-chart-label rx-num'),
     track,el('strong',fmt(bar.value),'ox-chart-value rx-num'));
   barsEl.append(row);
  }
 }
 for(const[metric,label]of[['workouts','Tréninky'],['workingSets','Pracovní série']]){
  const b=btn(label,()=>{chartMetric=metric;render();},'ox-chip');b.dataset.metric=metric;chips.append(b);
 }
 wrap.append(chips,barsEl);render();
 return wrap;
}
function draw(){if(!overlay)return;drawSeq++;if(Date.now()-coachFigureAt>30000)coachFigure=null;const focused=body.contains(document.activeElement);body.replaceChildren();notice.textContent='';overlay.querySelectorAll('[data-ox-period]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.oxPeriod===period)));try{
const S=store.getState().S,exercises=library(S).map(e=>{const sm=secondaryNames(e);return sm.length?{...e,sm}:e;}),data=window.OpenGymStatsCore.summarize(S,{period,library:exercises}),cards=el('div',undefined,'ox-kpis');for(const [name,value,detail]of [['Silové tréninky',fmt(data.workouts),`Tréninkové dny: ${data.activeDays}`],['Pracovní série',fmt(data.workingSets),'Každý pracovní zápis jednou'],['Frekvence',`${fmt(data.frequencyPerWeek,1)}× týdně`,`Výpočet: ${data.workouts} / ${data.period.days} dní × 7`]]){const c=el('article');c.append(el('span',name),el('strong',value),el('small',detail));cards.append(c);}body.append(cards);if(!data.workouts)body.append(emptyState('Ve vybraném období nejsou dokončené pracovní série. Ulož trénink, nebo vyber delší období.',period!=='all'?'Zobrazit vše':'Otevřít moje tréninky',()=>{if(period!=='all'){period='all';draw();}else{close();window.OpenGymTrainingHub?.open?.('today');}}));body.append(figureCard(data));
const coverage=el('section',undefined,'ox-card');coverage.append(el('h2','Přímé a nepřímé série'),el('p','Přímé = hlavní partie cviku. Nepřímé = vedlejší partie (z knihovny nebo z mapy RepAPEX). Jde o počet zapojených pracovních sérií, nikoli měření jejich účinku.','ox-muted'));const legend=el('div',undefined,'ox-legend');legend.append(el('span','Přímé','ox-direct-key'),el('span','Nepřímé','ox-indirect-key'));coverage.append(legend);const rows=el('div',undefined,'ox-muscles'),max=Math.max(1,...data.muscles.map(m=>Math.max(m.directSets,m.indirectSets)));for(const m of data.muscles){const row=el('article',undefined,'ox-muscle'),h=el('div',undefined,'ox-muscle-head');h.append(el('h3',m.name),el('span',`Přímé: ${m.directSets} · nepřímé: ${m.indirectSets}`));const bars=el('div',undefined,'ox-bars');for(const [count,type]of [[m.directSets,'direct'],[m.indirectSets,'indirect']]){const track=el('div',undefined,'ox-track'),fill=el('span');fill.className='ox-'+type;fill.style.width=count/max*100+'%';track.append(fill);track.setAttribute('aria-label',`${m.name}: ${count} ${type==='direct'?'přímých':'nepřímých'} sérií`);bars.append(track);}row.append(h,bars,el('small',`Tréninky s přímým zapojením: ${m.directWorkouts} · s vedlejším: ${m.indirectWorkouts}`));rows.append(row);}coverage.append(rows,el('p','U cviků s více hlavními partiemi se série zobrazí u každé z nich. Součet partií proto může být vyšší než počet pracovních sérií. Nepřímé série nepřičítáme k přímým.','ox-muted'));if(data.unclassifiedSets)coverage.append(el('p',`Série bez určené hlavní partie: ${data.unclassifiedSets}. Najdeš je v řádku Nezařazeno.`,'ox-note'));if(data.autoMappedExerciseCount)coverage.append(el('p',`Svaly doplněny automaticky u ${data.autoMappedExerciseCount} cviků (mapa RepAPEX podle cviku nebo názvu; hlavní partie 1 série, vedlejší 0,5). Svaly zadané přímo u cviku mají přednost.`,'ox-muted'));if(data.missingSecondaryExerciseCount)coverage.append(el('p',`Cviky jen s hlavní partií (vedlejší nejsou známé): ${data.missingSecondaryExerciseCount}. Nepřímé počty u nich mohou být nižší.`,'ox-note'));body.append(coverage);
const weekly=el('section',undefined,'ox-card');weekly.append(el('h2','Pravidelnost po týdnech'),el('p','Kalendářní týdny od pondělí. První a poslední řádek mohou pokrývat jen část vybraného období.','ox-muted'));if(!data.workouts)weekly.append(emptyState('Ve vybraném období nejsou dokončené pracovní série. Vyber delší období nebo ulož trénink.',period!=='all'?'Zobrazit vše':'Otevřít moje tréninky',()=>{if(period!=='all'){period='all';draw();}else{close();window.OpenGymTrainingHub?.open?.('today');}}));else weekly.append(weeklyChart(data));const wrap=el('div',undefined,'ox-table-wrap'),table=el('table'),thead=el('thead'),hr=el('tr');for(const t of ['Týden od','Tréninky','Pracovní série'])hr.append(el('th',t));thead.append(hr);table.append(thead);const tbody=el('tbody');for(const w of data.weekly){const row=el('tr');row.append(el('td',new Date(w.date+'T12:00:00').toLocaleDateString('cs-CZ')),el('td',fmt(w.workouts)),el('td',fmt(w.workingSets)));tbody.append(row);}table.append(tbody);wrap.append(table);const tableDetails=el('details',undefined,'ox-table-details');tableDetails.append(el('summary','Tabulka po týdnech'),wrap);weekly.append(tableDetails);body.append(weekly);
const definition=el('details',undefined,'ox-card');definition.append(el('summary','Co se započítává?'),el('p','Pouze uložené tréninky s alespoň jednou dokončenou pracovní silovou sérií s platným počtem opakování. Zahřívací, lehké/technické, časové a kardio zápisy, nedokončené série a budoucí záznamy se nepočítají. Jednostranná série je jeden pracovní zápis, i když má dvě strany. Rest-pause mini-série se počítají do své hlavní série, ne jako samostatné pracovní série — stejně jako top série v kouči. Opravy historie se promítnou automaticky.','ox-muted'),el('p','Zařazení: svaly zadané u cviku > mapa RepAPEX (vlastní a PDF cviky) > hlavní a vedlejší svaly z knihovny aplikace > odhad podle názvu cviku > cílový sval. Stejné zařazení používá AI trenér (Zatížení svalových partií). Frekvence je počet tréninků dělený počtem kalendářních dní vybraného období a přepočtený na sedm dní.','ox-muted'));body.append(definition);
}catch(e){notice.textContent=e.message||'Přehled nelze načíst.';}if(focused)overlay.querySelector('header button')?.focus();}
function close(){unsubscribe?.();unsubscribe=null;overlay?.remove();overlay=body=notice=null;document.body.style.overflow=oldOverflow||'';previous?.focus?.();}
function open(){if(overlay)return;previous=document.activeElement;oldOverflow=document.body.style.overflow;overlay=el('div',undefined,'ox-overlay');const panel=el('section',undefined,'ox-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Pracovní série a frekvence');const header=el('header');header.append(el('h1','Pracovní série a frekvence'),btn('Zavřít',close));const nav=el('nav');nav.setAttribute('aria-label','Období rozšířených statistik');for(const[k,text]of [['7','7 dní'],['28','28 dní'],['90','90 dní'],['all','Vše']]){const b=btn(text,()=>{period=k;draw();});b.dataset.oxPeriod=k;nav.append(b);}notice=el('p','','ox-notice');notice.setAttribute('role','status');body=el('div',undefined,'ox-body');panel.append(header,nav,notice,body);overlay.append(panel);overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const ns=[...panel.querySelectorAll('button,summary,a[href]')].filter(n=>!n.disabled&&n.getClientRects().length),first=ns[0],last=ns.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};document.body.append(overlay);document.body.style.overflow='hidden';draw();header.querySelector('button').focus();unsubscribe=store.subscribe((a,b)=>{if(a.S.workouts!==b.S.workouts||a.S.customEx!==b.S.customEx)draw();});}
// Add one entry beside the native statistics index; no original element is moved or replaced.
let frame=0;
let totalCache=null;
function lifetimeSets(){const S=store.getState().S,day=window.OpenGymStatsCore.dateKey(new Date());if(!totalCache||totalCache.workouts!==S.workouts||totalCache.customEx!==S.customEx||totalCache.day!==day){totalCache={workouts:S.workouts,customEx:S.customEx,day,value:window.OpenGymStatsCore.summarize(S,{period:'all',library:library(S)}).workingSets};}return totalCache.value;}
/* Stav přepínačů nativní karty čteme z jejího DOM (aktivní segment
 * Série/Únava/Síla, data-mode Dokončeno/Naplánováno, data-week
 * zvoleného týdne, popisek období, přepínač tvrdých sérií). */
function nativeMusclesState(card){
 const seg=card.querySelector('.seg-range');
 const buttons=seg?[...seg.querySelectorAll('button')]:[];
 const active=buttons.findIndex(b=>b.classList.contains('on')||b.getAttribute('aria-pressed')==='true');
 const mode=['sets','fatigue','strength'][active]||'sets';
 const box=card.querySelector('[data-weekly-volume-comparison]');
 const source=box?.dataset.mode==='planned'?'planned':'done';
 const week=box?.dataset.week||null;
 const periodBtn=card.querySelector('.mus-ctl .menu-btn');
 const period=week?7:(nativePeriodFromLabel(periodBtn?.textContent)??7);
 const hardBtn=card.querySelector('.mus-hard');
 const hard=!!hardBtn&&(hardBtn.classList.contains('on')||hardBtn.getAttribute('aria-pressed')==='true');
 return {mode,source,period,week,hard};
}
function bodyweightKg(S){
 const rows=Array.isArray(S.bodyweight)?S.bodyweight:[];
 if(!rows.length)return null;
 const last=rows.slice().sort((a,b)=>String(a.d).localeCompare(String(b.d))).at(-1);
 if(!last||!(last.w>0))return null;
 return S.unit==='lb'?last.w*0.45359237:last.w;
}
function shiftDayKey(key,n){const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
/* Hodnoty jemných svalů přesně jako karta bundlu (hn v Stats chunku):
 * plán / dokončené série dělené počtem týdnů období, únava a síla
 * z celé historie. */
function nativeMusclesLoad(S,state){
 const now=Date.now();
 if(state.mode==='fatigue')return fatigueLoad(S.workouts||[],now,{bodyweightKg:bodyweightKg(S),unit:S.unit});
 if(state.mode==='strength')return strengthLoad(S.workouts||[],now,{bodyweightKg:bodyweightKg(S),unit:S.unit});
 if(state.source==='planned')return plannedVolume(S);
 let rows;
 if(state.week){
  const end=shiftDayKey(state.week,7);
  rows=(S.workouts||[]).filter(w=>{const d=workoutDateKey(w);return d&&d>=state.week&&d<end;});
 }else{
  const today=window.OpenGymStatsCore.dateKey(new Date(now));
  rows=filterPeriod(S.workouts||[],state.period,now,today,S.weekStart===0?0:1);
 }
 const hardActive=state.hard&&!state.week;
 const load=doneVolume(rows,hardActive?hardSet:null);
 let weeks=1;
 if(!state.week){
  if(state.period)weeks=state.period/7;
  else{
   const stamps=rows.map(workoutTs).filter(Number.isFinite);
   weeks=stamps.length?Math.max(1,(now-Math.min(...stamps))/6048e5):1;
  }
 }
 if(weeks!==1)for(const k of Object.keys(load))load[k]/=weeks;
 return load;
}
/* Klepnutí na naši postavu má řídit i detail bundlu pod ní (řádek
 * sérií, detail únavy, cviky síly): výběr synchronizujeme kliknutím
 * na skrytou cestu původní figury se stejným svalem. Popisky jsou
 * české názvy svalů bundlu (aria-label cest .bm-m). */
const NATIVE_GROUP_LABEL={pectorals:['Hrudník','Chest'],delts:['Ramena','Shoulders'],
 biceps:['Bicepsy','Biceps'],triceps:['Tricepsy','Triceps'],
 forearms:['Předloktí','Forearms'],abs:['Břicho','Abs'],traps:['Trapézy','Traps'],
 lats:['Široký sval zádový a horní záda','Lats & upper back'],
 hamstrings:['Hamstringy','Hamstrings'],quads:['Kvadricepsy','Quads'],
 calves:['Lýtka','Calves']};
function syncNativeSelection(card,groupId){
 const bodymap=card.querySelector('.bodymap');if(!bodymap)return;
 const selected=bodymap.querySelector('.bm-m.sel');
 const want=groupId?(NATIVE_GROUP_LABEL[groupId]||[]):[];
 if(!groupId&&!selected)return;
 if(groupId&&selected&&want.includes(selected.getAttribute('aria-label')))return;
 let target=selected;
 if(groupId){
  target=null;
  for(const label of want){
   target=bodymap.querySelector(`.bm-m[aria-label="${label}"]`);
   if(target)break;
  }
 }
 target?.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
}
/* Regenerace kouče pro nativní kartu: null = načítá se, undefined = kouč není k dispozici (záložní model bundlu). */
let nativeRec=null,nativeRecAt=0,nativeRecBusy=false,nativeRecSig='';
function nativeCoachRecovery(){
 if(!window.OpenGymCoach?.figureData)return undefined;
 const S=store.getState().S,sig=(S.workouts||[]).length+'|'+(S.workouts||[]).at(-1)?.id;
 const stale=!nativeRec||Date.now()-nativeRecAt>60000||sig!==nativeRecSig;
 if(stale&&!nativeRecBusy){
  nativeRecBusy=true;
  Promise.resolve(window.OpenGymCoach.figureData()).then(d=>{nativeRec=d?.recovery||[];nativeRecAt=Date.now();nativeRecSig=sig;})
   .catch(()=>{nativeRec=nativeRec||[];}).finally(()=>{nativeRecBusy=false;try{replaceNativeMusclesFigure();}catch{}});
 }
 return nativeRec;
}
function replaceNativeMusclesFigure(){
 const card=document.querySelector('#root .card.muscles-card');
 const silApi=window.RepApexBodySilhouette;
 if(!card||!silApi?.html)return;
 const bodymap=card.querySelector('.bodymap');
 if(!bodymap)return;
 let model,state;
 try{
  state=nativeMusclesState(card);
  const coachRec=state.mode==='fatigue'?nativeCoachRecovery():undefined;
  if(state.mode==='fatigue'&&coachRec===null)return; // data kouče se načítají, pak se překreslí
  model=nativeMusclesModel(state,state.mode==='fatigue'&&coachRec?{}:nativeMusclesLoad(store.getState().S,state),coachRec||undefined);
 }catch{return;}
 const signature=JSON.stringify([state,model.entries.map(e=>[e.key,e.value])]);
 let wrap=card.querySelector(':scope .ox-native-figure');
 if(wrap&&wrap.dataset.oxSignature===signature){
  card.classList.add('ox-figure-replaced');
  return;
 }
 const fresh=el('div',undefined,'ox-native-figure');
 fresh.id='ox-native-figure';
 fresh.dataset.oxSignature=signature;
 fresh.innerHTML=silApi.html({mode:model.silMode,legend:false,entries:model.entries,
  listHead:model.listHead,valueSuffix:model.valueSuffix,ariaLabel:model.ariaLabel});
 const legend=el('div',undefined,'rx-sil-legend');
 const bar=el('div',undefined,'rx-sil-legend-bar rx-sil-legend-bar--'+(model.silMode==='recovery'?'recovery':'load'));
 bar.setAttribute('aria-hidden','true');
 const labels=el('div',undefined,'rx-sil-legend-labels');
 labels.append(el('span',model.silMode==='recovery'?'Málo zregenerováno':'Méně'),
  el('span',model.silMode==='recovery'?'Připraveno':'Více'));
 legend.append(bar,labels,el('p',model.note,'rx-sil-legend-note'));
 fresh.append(legend);
 if(wrap)wrap.replaceWith(fresh);else bodymap.after(fresh);
 card.classList.add('ox-figure-replaced');
 /* Nový stav přepínačů = nový výběr; starý výběr bundlu by pod
    postavou nechal jediný řádek bez viditelné příčiny. */
 syncNativeSelection(card,null);
 silApi.bindSelection(fresh,id=>syncNativeSelection(card,id));
 silApi.activate(fresh);
}
function access(){frame=0;const hash=location.hash.replace(/^#/,'').split('?')[0],index=document.querySelector('#root .stats-index'),existing=document.getElementById('opengym-extended-stats-entry'),oldTotal=document.getElementById('opengym-native-working-total');if(hash!=='/stats'||!index){existing?.remove();oldTotal?.remove();return;}if(!existing){const wrap=el('div',undefined,'ox-native-entry');wrap.id='opengym-extended-stats-entry';wrap.append(btn('Pracovní série a frekvence',open));if(window.OpenGymGemini?.openMuscles)wrap.append(btn('Zatížení svalových partií a týdenní hodnocení',()=>window.OpenGymGemini.openMuscles()));index.after(wrap);}
replaceNativeMusclesFigure();
const kpis=document.querySelector('#stats-overview [data-tour="stats-tiles"]');if(!kpis)return;let total=document.getElementById('opengym-native-working-total');if(!total){total=el('div',undefined,'tile wide ox-native-total');total.id='opengym-native-working-total';total.append(el('div','Pracovní série celkem','l'),el('div','','v'),el('div','Celá historie · dokončené pracovní zápisy bez zahřívacích sérií','small muted'));}const value=fmt(lifetimeSets());if(total.querySelector('.v').textContent!==value)total.querySelector('.v').textContent=value;const volume=kpis.querySelector('[data-lifetime-volume]'),anchor=volume||[...kpis.children].filter(n=>n!==total).at(-1);if(anchor&&anchor.nextElementSibling!==total)anchor.after(total);}

function schedule(){if(!frame)frame=requestAnimationFrame(access);}
store.subscribe((a,b)=>{if(a.S.workouts!==b.S.workouts||a.S.customEx!==b.S.customEx||a.S.routines!==b.S.routines||a.S.week!==b.S.week||a.S.queue!==b.S.queue||a.S.bodyweight!==b.S.bodyweight||a.S.unit!==b.S.unit)schedule();});window.addEventListener('hashchange',schedule);window.RepApexDomObserver?.subscribe(schedule,{when:()=>location.hash.replace(/^#/,'').split('?')[0]==='/stats'});schedule();
window.OpenGymExtendedStats={open,close,figureEntries,weeklyChartModel,nativeMusclesModel,nativePeriodFromLabel};export{open,close};
