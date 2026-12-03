import {r as store} from './assets/useStore-DndfNqgN.js';
import {replaceExercise as replaceHybridExercise} from './hybrid-routines.js';
import {r as library} from './assets/exercises-CVUJgN8u.js';
const core = globalThis.OpenGymAlternativesCore;
const programs = globalThis.OpenGymProgramsCore;
const state = () => store.getState().S;
const muscles = {
  chest:'Prsa', lats:'Široká záda', 'upper back':'Horní záda', shoulders:'Ramena',
  biceps:'Biceps', triceps:'Triceps', quadriceps:'Přední stehna', hamstrings:'Zadní stehna',
  glutes:'Hýždě', calves:'Lýtka', abdominals:'Břicho', 'lower back':'Bedra',
  traps:'Trapézy', obliques:'Šikmé břišní svaly', forearms:'Předloktí',
  adductors:'Přitahovače stehen', abductors:'Odtahovače kyčle'
};
const major = Object.keys(muscles).slice(0,11);
const node = (tag, text, cls) => {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (cls) element.className = cls;
  return element;
};
function action(label, fn) {
  const button = node('button',label);
  button.type = 'button';
  button.onclick = fn;
  return button;
}
const name = exercise => exercise?.n || exercise?.name || exercise?.id || 'Neznámý cvik';
const anatomy = key => ({rhomboids:'upper back',core:'abdominals'}[key] || key);
const title = key => muscles[key] || key;
function profile(exercise) {
  const result = core.profile(exercise,{profiles:state().exerciseAlternativeProfiles});
  return {
    ...result,
    direct:[...new Set(result.primary.map(anatomy))],
    indirect:[...new Set(result.secondary.map(anatomy))].filter(key=>!result.primary.map(anatomy).includes(key))
  };
}
export function coverage(days) {
  const keys = new Set(major);
  const tables = days.map(day => {
    const counts = {};
    for (const row of day.rows) {
      if (row.profile.exclusion) continue;
      for (const [index, list] of [row.profile.direct,row.profile.indirect].entries()) {
        for (const key of list) {
          keys.add(key);
          counts[key] ??= [0,0];
          counts[key][index] += row.sets;
        }
      }
    }
    return counts;
  });
  return [...keys].map(key=>{
    const cells = tables.map(table=>table[key] || [0,0]);
    return {key,cells,direct:cells.reduce((sum,c)=>sum+c[0],0),indirect:cells.reduce((sum,c)=>sum+c[1],0),
      visits:cells.filter(c=>c[0]+c[1]>0).length,directVisits:cells.filter(c=>c[0]>0).length};
  });
}
const count = value => Number.isInteger(Number(value))&&Number(value)>0 ? Number(value) : 0;
export function replaceRoutineExercise(S,routine,index,previous,next) {
  if (!routine || routine.ex?.[index]?.id!==previous || routine.ex.some(item=>item.id===next))
    throw Error('Sestava se změnila nebo už tento cvik obsahuje.');
  const current = {...routine.ex[index]};
  if(routine.hybridExercise?.[previous]){
    replaceHybridExercise(S,routine.id,previous,next);
    const metadata=routine.hybridExercise[next];
    if(Array.isArray(metadata.sets))metadata.sets=metadata.sets.map(set=>({...set,weightKg:0}));
    for(const key of ['topWeight','backoffWeight'])if(key in metadata)metadata[key]=0;
  }
  const replacement = {...current,id:next};
  for (const field of ['weight','weights','setWeights','lastWeight','startWeight','subs']) delete replacement[field];
  routine.ex[index] = replacement;
  if (routine.pdf?.prescriptions?.[previous]) {
    const source = routine.pdf.prescriptions[previous];
    routine.pdf.prescriptions[next] = {...source,rows:source.rows.map(({weight,...row})=>({...row,weight:null}))};
    delete routine.pdf.prescriptions[previous];
    const signatures = routine.pdf.nativeSignatures ??= {};
    if (signatures[previous]===programs.configurationKey(current))
      signatures[next] = programs.configurationKey(replacement);
    else signatures[next] = 'edited';
    delete signatures[previous];
  }
}
function routineDay(routine,label,all,onReplace) {
  const lookup = new Map(all.map(ex=>[ex.id,ex]));
  return {label,routineId:routine.id,rows:(routine.ex||[]).map((entry,index)=>{
    const ex = lookup.get(entry.id) || {id:entry.id,n:entry.name||entry.id};
    return {ex,profile:profile(ex),sets:count(entry.sets),apply(next){
      store.getState().update(S=>{
        const latest=S.routines.find(r=>r.id===routine.id);
        const prescription=latest?.pdf?.prescriptions?.[entry.id];
        replaceRoutineExercise(S,latest,index,entry.id,next.id);
        onReplace?.(S,prescription,next.id);
      });
    }};
  })};
}
function nativeOptions(dialog,draw) {
  const S = state();
  const routines = S.routines || [];
  const byId = new Map(routines.map(r=>[r.id,r]));
  const weekdays = ['Po','Út','St','Čt','Pá','So','Ne'];
  const monday=new Date();
  monday.setHours(12,0,0,0);
  monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
  const matrix=weekdays.map((day,index)=>{
    const date=new Date(monday);
    date.setDate(monday.getDate()+index);
    const key=[date.getFullYear(),date.getMonth()+1,date.getDate()].map(value=>String(value).padStart(2,'0')).join('-');
    return [day,S.dayPlan?.[key]];
  });
  const rotation = (S.rotation?.sequence||[]).map((id,i)=>['Den '+(i+1),id]);
  const scheduled=matrix.some(([,id])=>byId.has(id));
  const preset=scheduled?matrix:rotation;
  const options = routines.map(routine=>[routine.name,routine.id]);
  const items = preset.filter(([,id])=>byId.has(id));
  const initial = items.length ? preset : options.slice(0,7).map(([,id],i)=>['Den '+(i+1),id]);
  const selector = node('details',undefined,'ogp-card');
  selector.append(node('summary','Vybrat tréninky pro kontrolu'));
  if (!items.length) selector.open = true;
  selector.append(node('p',items.length?(scheduled?'Předvyplněno z kalendáře tohoto týdne. Doplň případné další tréninky.':'Předvyplněno z rotace. Vyber sestavy pro období, které chceš porovnat.'):'Vyber tréninky jednoho týdne. Předvyplněné sestavy můžeš změnit.'));
  const choices = [];
  const getDays = () => choices.flatMap(({select,label})=>{
    const routine = state().routines.find(r=>r.id===select.value);
    return routine ? [routineDay(routine,label+' · '+routine.name,library(state()))] : [];
  });
  function add(label,id) {
    const select = node('select');
    select.append(new Option('Volno',''),...options.map(([n,value])=>new Option(n,value)));
    select.value = id||'';
    const field = node('label',label);
    field.append(select);
    choices.push({select,label});
    select.onchange = ()=>draw(getDays);
    selector.insertBefore(field,more);
  }
  const more = action('Přidat den do kontroly',()=>{add('Den '+(choices.length+1));draw(getDays);});
  selector.append(more);
  (initial.length?initial:[['Den 1','']]).forEach(([label,id])=>add(label,id));
  dialog.append(selector);
  draw(getDays);
}
function proposals(days, totals, all, frequencyGoal) {
  const byKey = new Map(totals.map(row=>[row.key,row]));
  const gaps = major.filter(key=>byKey.get(key).directVisits<frequencyGoal);
  const targets = new Set(gaps);
  const catalog = all.map(ex=>({ex,p:profile(ex)})).filter(({p})=>!p.needsProfile&&!p.exclusion&&p.direct.length);
  const result = [];
  for (const key of targets) {
    const dayOptions = days.flatMap(day=>day.rows.map(row=>({day,row})));
    const donor = dayOptions.filter(({day,row})=>(!day.routineId||days.filter(d=>d.routineId===day.routineId).length===1)&&row.sets&&row.profile.direct.length&&row.profile.direct.every(k=>{
      const volume = byKey.get(k);
      return volume?.directVisits>=2 && volume.direct>=2*row.sets;
    })).sort((a,b)=>Math.min(...b.row.profile.direct.map(k=>byKey.get(k).direct))-Math.min(...a.row.profile.direct.map(k=>byKey.get(k).direct)));
    for (const {day,row} of donor) {
      const upper = ['chest','lats','upper back','shoulders','biceps','triceps'];
      const lower = ['quadriceps','hamstrings','glutes','calves'];
      const group = upper.includes(key)?upper:lower.includes(key)?lower:null;
      if (group&&!row.profile.direct.some(k=>group.includes(k))) continue;
      if(day.rows.some(item=>item.sets>0&&item.profile.direct.includes(key)))continue;
      const candidates = catalog.filter(({ex,p})=>p.direct.includes(key)&&!day.rows.some(r=>r.ex.id===ex.id))
        .sort((a,b)=>quality(b)-quality(a)||name(a.ex).localeCompare(name(b.ex)));
      function quality({p}) {
        const preferred = {lats:['vertical-pull','horizontal-pull'],'upper back':['horizontal-pull'],chest:['horizontal-press'],shoulders:['lateral-raise'],quadriceps:['leg-press','knee-extension'],hamstrings:['knee-flexion'],glutes:['hip-thrust'],calves:['calf-raise'],abdominals:['trunk-flexion']};
        return (p.equipment===row.profile.equipment?3:0)+(!p.variants?5:0)+(preferred[key]?.includes(p.family)?10:0)+(p.provenance.catalogMetadata?2:0);
      }
      if (candidates.length) {
        result.push({key,day,row,candidates:candidates.slice(0,5).map(item=>item.ex)});
        break;
      }
    }
  }
  return result;
}
export function openCheck({heading='Kontrola tréninkového plánu',getDays,chooseDays}={}) {
  const existing = document.querySelector('#ogp-plan-check');
  if(existing) return;
  const dialog = node('dialog',undefined,'ogp-check');
  dialog.id = 'ogp-plan-check';
  const header = node('header');
  header.append(node('h2',heading),action('Zavřít',()=>dialog.close()));
  const result = node('section');
  const status = node('p');
  status.setAttribute('role','status');
  const frequency=node('select');
  frequency.append(new Option('Sleduj chybějící přímé pokrytí','1'),new Option('Hledej i možnosti pro druhý den','2'));
  const focus=node('label','Cíl kontroly');
  focus.append(frequency);
  dialog.append(header,status,focus);
  let readCurrent;
  frequency.onchange=()=>{if(readCurrent)draw(readCurrent);};
  function draw(read) {
    readCurrent=read;
    result.replaceChildren();
    const days = read();
    if (!days.length){result.append(node('p','Vyber alespoň jeden trénink.'));return;}
    const totals = coverage(days);
    const unknown = days.reduce((n,day)=>n+day.rows.filter(row=>!row.profile.exclusion&&(!row.sets||!row.profile.direct.length)).length,0);
    result.append(node('p','Počítají se plánované pracovní série. V buňce je přímé + nepřímé zapojení. Barvy rozlišují přímé, nepřímé a chybějící pokrytí.'));
    if(unknown)result.append(node('p',`U ${unknown} položek chybí počet pracovních sérií nebo svalový profil. Pokrytí může být neúplné.`,'ogp-check-warning'));
    const table = node('table'), top = node('tr');
    for(const heading of ['Partie',...days.map(day=>day.label),'Série celkem','Dny přímo / celkem'])top.append(node('th',heading));
    const head=node('thead'),body=node('tbody');
    head.append(top);
    for(const entry of totals){
      const row=node('tr');
      row.append(node('th',title(entry.key)));
      for(const [direct,indirect] of entry.cells) row.append(node('td',`${direct} + ${indirect}`,direct?'ogp-check-direct':indirect?'ogp-check-indirect':'ogp-check-zero'));
      row.append(node('td',`${entry.direct} + ${entry.indirect}`),node('td',entry.directVisits+' / '+entry.visits));
      body.append(row);
    }
    table.append(head,body);
    const scroll=node('div',undefined,'ogp-check-scroll');
    scroll.tabIndex=0;scroll.append(table);result.append(scroll);
    const zero=totals.filter(row=>major.includes(row.key)&&!row.visits);
    const indirect=totals.filter(row=>major.includes(row.key)&&!row.direct&&row.indirect);
    if(zero.length) result.append(node('p','Bez zaznamenaného pokrytí: '+zero.map(row=>title(row.key)).join(', '),'ogp-check-warning'));
    if(indirect.length) result.append(node('p','Pouze nepřímo: '+indirect.map(row=>title(row.key)).join(', ')));
    const one=totals.filter(row=>major.includes(row.key)&&row.directVisits===1);
    if(days.length>1&&one.length)result.append(node('p','Přímo v jediném dni: '+one.map(row=>title(row.key)).join(', ')+'.'));
    result.append(node('p','Četnost a objem posuzuj vzhledem k prioritám a aktuálnímu týdnu plánu.'));
    const all=library(state()), suggested=proposals(days,totals,all,Number(frequency.value));
    result.append(node('h3','Návrhy výměn'));
    if(!suggested.length) result.append(node('p','Pro tento cíl není dostupná výměna, která by zachovala jiný den pro původní partii.'));
    for(const {key,day,row,candidates} of suggested){
      const box=node('section',undefined,'ogp-card ogp-check-proposal');
      box.append(node('strong',day.label+' · '+title(key)),node('p','Původní: '+name(row.ex),'ogp-check-before'));
      const query=node('input'),select=node('select'),impact=node('p',undefined,'ogp-check-after'),change=node('p');
      query.type='search';query.placeholder='Hledat jiný cvik v celé knihovně';query.setAttribute('aria-label','Hledat jiný cvik pro '+title(key));select.setAttribute('aria-label','Náhradní cvik pro '+title(key));
      const occupied = new Set(day.rows.map(item=>item.ex.id));
      function updateOptions() {
        const needle=core.normalize(query.value);
        const list=needle?all.filter(ex=>!occupied.has(ex.id)&&core.normalize(name(ex)).includes(needle)).slice(0,80):candidates;
        select.replaceChildren(...list.map(ex=>new Option(name(ex),ex.id)));
        preview();
      }
      function preview() {
        const ex=all.find(ex=>ex.id===select.value);
        apply.disabled=!ex;
        if(ex){
          const after=profile(ex).direct;
          const gained=after.filter(key=>!row.profile.direct.includes(key));
          const lost=row.profile.direct.filter(key=>!after.includes(key));
          change.textContent=[...gained.map(key=>'+'+row.sets+' '+title(key)),...lost.map(key=>'−'+row.sets+' '+title(key))].join(' · ')||'Přímé pokrytí zůstává stejné.';
        }else change.textContent='';
        impact.textContent=ex?`Nový cvik: ${name(ex)} · ${row.sets} sérií · ${profile(ex).direct.map(title).join(', ')||'neurčená partie'}`:'Žádná shoda.';
      }
      const apply=action('Potvrdit výměnu',()=>{
        const ex=all.find(ex=>ex.id===select.value);
        if(!ex)return;
        try{
          row.apply(ex);
          store.getState().saveNow?.();
          status.textContent='Uloženo: '+name(ex)+'. Nastav zátěž pro nový cvik.';
          draw(read);
        }catch(error){status.textContent=error.message;}
      });
      query.oninput=updateOptions;select.onchange=preview;updateOptions();
      box.append(query,select,impact,change,apply);
      result.append(box);
    }
  }
  if(getDays&&chooseDays){
    const options=node('fieldset',undefined,'ogp-card');
    options.append(node('legend','Vyber šablony, které odcvičíš v tomto týdnu'));
    const selected=new Set();
    for(const [index,day] of getDays().entries()){
      const input=node('input'),label=node('label',day.label);
      input.type='checkbox';
      input.onchange=()=>{if(input.checked)selected.add(index);else selected.delete(index);draw(read);};
      label.prepend(input);options.append(label);
    }
    const read=()=>getDays().filter((_,index)=>selected.has(index));
    dialog.append(options);draw(read);
  }else if(getDays) draw(getDays);else nativeOptions(dialog,draw);
  dialog.append(result);
  document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
}
export function pdfDays(plan,sessions,exact,overrides,onApply) {
  const S=state(),all=library(S),run=programs.activeRun(S,plan);
  function saveChoice(current,runId,session,index,id){
    const keyspace=plan.id+'|'+runId;
    const key=session.id+'|'+index;
    current.pdfAuditChoices={...current.pdfAuditChoices,[keyspace]:{...current.pdfAuditChoices?.[keyspace],[key]:id}};
  }
  return sessions.map(session=>{
    const routine=S.routines.find(r=>r.id===run?.sessionRoutineIds?.[session.id]);
    if(routine)return routineDay(routine,session.title,all,(current,prescription,id)=>{
      if(!prescription)return;
      const indexes=session.exercises.flatMap((source,i)=>core.normalize(source.name)===core.normalize(prescription.name)?[i]:[]);
      if(indexes.length===1){
        saveChoice(current,run.id,session,indexes[0],id);
        onApply?.(session,indexes[0]);
      }
    });
    return {label:session.title,rows:session.exercises.map((source,index)=>{
      const id=overrides(S,plan,session,index);
      const ex=all.find(candidate=>candidate.id===id)||exact(source,all)||{...source,id:'pdf-profile:'+core.normalize(source.originalName||source.name)};
      return {ex,sets:source.sets.filter(set=>set.kind==='working').length,profile:profile(ex),apply(next){
        store.getState().update(current=>{
          const active=programs.activeRun(current,plan);
          if(active?.id!==run?.id||active?.sessionRoutineIds?.[session.id])throw Error('Běh nebo sestava se změnily. Otevři kontrolu znovu.');
          const metadata=programs.install(current,plan);
          const activeId=metadata.installed[plan.id].activeRunId;
          current.pdfPrograms=metadata;
          saveChoice(current,activeId,session,index,next.id);
        });
        onApply?.(session,index);
      }};
    })};
  });
}

window.OpenGymPlanCheck={open:openCheck};
