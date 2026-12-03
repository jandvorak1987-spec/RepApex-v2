import {r as useStore} from './assets/useStore-DndfNqgN.js';
import {r as exerciseLibrary,G as displayName} from './assets/exercises-CVUJgN8u.js';

const clean=x=>String(x??'').trim();
const num=x=>{const s=clean(x).replace(',','.');return /^\d+(?:\.\d+)?$/.test(s)?Number(s):NaN;};
const uid=()=>`custom-double-${globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}`;
export function validateConfig(input={}) {
  const errors=[];
  const sets=Array.isArray(input.sets)?input.sets.map((s,i)=>{
    const min=num(s.min),max=num(s.max),weightKg=num(s.weightKg),incrementKg=num(s.incrementKg);
    if(!Number.isInteger(min)||min<1||!Number.isInteger(max)||max<min)errors.push(`Série ${i+1}: opakování musí být celá čísla, minimum alespoň 1 a maximum alespoň minimum.`);
    if(!Number.isFinite(weightKg)||weightKg<0||!Number.isFinite(incrementKg)||incrementKg<=0)errors.push(`Série ${i+1}: váha musí být alespoň 0 a přírůstek větší než 0.`);
    return {min,max,weightKg,incrementKg};
  }):[];
  if(sets.length<1||sets.length>30)errors.push('Zadejte 1 až 30 sérií.');
  const restSeconds=num(input.restSeconds??90);
  if(!Number.isInteger(restSeconds)||restSeconds<0)errors.push('Pauza musí být celé nezáporné číslo sekund.');
  if(!['perSet','allSets'].includes(input.doubleMode??'perSet'))errors.push('Vyberte způsob progrese.');
  if(!clean(input.name))errors.push('Zadejte název cviku.');
  return {valid:errors.length===0,errors,config:{...input,name:clean(input.name),sets,restSeconds,note:clean(input.note),doubleMode:input.doubleMode??'perSet'}};
}
export function saveDouble(input) {
  const checked=validateConfig(input);if(!checked.valid)throw new Error(checked.errors.join('\n'));
  const c=checked.config;let result;
  useStore.getState().update(S=>{
    S.routines??=[];S.customEx??=[];
    let routine=S.routines.find(r=>r.id===c.routineId);
    if(c.routineId&&!routine)throw new Error('Trénink už neexistuje. Znovu ho vyberte.');
    if(!routine){if(!clean(c.routineName))throw new Error('Zadejte název nového tréninku.');routine={id:uid(),name:clean(c.routineName),emoji:'🏋️',prog:'off',ex:[]};S.routines.push(routine);}
    routine.ex??=[];
    let exercise=c.exerciseId?routine.ex.find(e=>e.id===c.exerciseId):null;
    let id=c.exerciseId||c.sourceId;
    if(c.exerciseId&&!exercise)throw new Error('Cvik už v tréninku neexistuje. Znovu ho vyberte.');
    if(!id){id=uid();S.customEx.push({id,n:c.name,bp:'',eq:'',tg:'',custom:true});}
    if(!exercise){exercise=routine.ex.find(e=>e.id===id);if(!exercise){exercise={id};routine.ex.push(exercise);}}
    const previous=routine.hybridExercise?.[id]||{};
    routine.hybrid={...routine.hybrid,version:1,sourceKey:routine.hybrid?.sourceKey||'custom-double'};
    routine.hybridExercise={...routine.hybridExercise,[id]:{...previous,mode:'DOUBLE',name:c.name,sets:c.sets.map(s=>({...s})),doubleMode:c.doubleMode,restSeconds:c.restSeconds,note:c.note,...(c.sourceId?{sourceId:c.sourceId}:{})}};
    Object.assign(exercise,{prog:'off',inc:0,sets:c.sets.length,reps:c.sets[0].max,repsMin:c.sets[0].min,weight:c.sets[0].weightKg*(S.unit==='lb'?2.2046226218:1),restSec:c.restSeconds,note:c.note});
    result={routineId:routine.id,exerciseId:id,config:routine.hybridExercise[id]};
  });useStore.getState().saveNow?.();return result;
}
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b;};
let overlay;
export function open(options={}) {
  overlay?.remove();const state=useStore.getState().S||useStore.getState(),library=exerciseLibrary(state),names=new Map(library.map(e=>[e.id,displayName(e)]));
  const shade=el('div');shade.className='og-double-overlay';overlay=shade;
  const box=el('section');box.className='og-double-dialog';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Vlastní double progrese');shade.append(box);
  const close=()=>{document.removeEventListener('keydown',key);shade.remove();overlay=null;trigger?.focus();};
  const key=e=>{if(e.key==='Escape')close();if(e.key==='Tab'){const a=[...box.querySelectorAll('button,input,select,textarea')].filter(x=>!x.disabled&&x.offsetParent!==null);if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0]?.focus();}}};
  document.addEventListener('keydown',key);shade.onclick=e=>{if(e.target===shade)close();};
  box.append(el('h2','Vlastní double progrese'),button('Zavřít',close));
  const form=el('form');box.append(form);const field=(title,node)=>{const l=el('label',title);l.append(node);form.append(l);return node;};
  const input=(value='')=>{const n=el('input');n.value=value;return n;};
  const select=()=>el('select');const opt=(s,v,t)=>{const o=el('option',t);o.value=v;s.append(o);};
  const workout=field('Trénink',select());opt(workout,'','Nový trénink');for(const r of state.routines||[])opt(workout,r.id,r.name);
  workout.value=options.routineId||'';const workoutName=field('Název nového tréninku',input());
  const source=field('Cvik',select());const search=field('Hledat cvik v knihovně',input());const librarySelect=field('Knihovna cviků',select());
  const advice=el('section');advice.className='og-double-advice';advice.setAttribute('aria-live','polite');form.append(advice);
  const name=field('Název cviku',input());const mode=field('Zvýšení váhy',select());opt(mode,'perSet','Každá série samostatně');opt(mode,'allSets','Až všechny série dosáhnou maxima');
  const rows=el('div');rows.className='og-double-sets';form.append(el('p','Každá série: minimum a maximum opakování, váha v kg a přírůstek v kg.'),rows);
  const readRows=()=>[...rows.children].map(row=>Object.fromEntries([...row.querySelectorAll('input')].map(n=>[n.dataset.key,n.value])));
  function addRow(s={min:8,max:12,weightKg:0,incrementKg:2.5}){if(rows.children.length>=30)return;const row=el('fieldset');row.append(el('legend',`Série ${rows.children.length+1}`));for(const [k,t] of [['min','Min. opakování'],['max','Max. opakování'],['weightKg','Váha (kg)'],['incrementKg','Přírůstek (kg)']]){const l=el('label',t),n=input(s[k]);n.dataset.key=k;n.inputMode='decimal';l.append(n);row.append(l);}row.append(button('Odebrat sérii',()=>{if(rows.children.length>1){row.remove();[...rows.children].forEach((r,i)=>r.querySelector('legend').textContent=`Série ${i+1}`);}}));rows.append(row);}
  form.append(button('Přidat sérii',()=>addRow(readRows().at(-1))));
  const rest=field('Pauza (sekundy)',input(90)),note=field('Poznámka',el('textarea'));const error=el('p');error.className='og-double-error';error.setAttribute('role','alert');form.append(error);
  function load(){const r=(state.routines||[]).find(r=>r.id===workout.value),e=r?.ex?.find(e=>e.id===source.value),c=r?.hybridExercise?.[e?.id];advice.replaceChildren();advice.hidden=!c;if(c){advice.append(el('h3','Progres a příští trénink'),el('p',(c.sets||[]).map((s,i)=>`S${i+1}: ${s.min}–${s.max} opakování · příště ${s.weightKg} kg`).join(' / ')));if(c.lastPerformance){const p=c.lastPerformance;advice.append(el('p',`Poslední výkon${p.date?' · '+p.date:''}: `+(p.reps||[]).map((r,i)=>`S${i+1}: ${r===null?'nedokončeno':r+' opakování'}${Number.isFinite(p.setWeights?.[i])?' × '+p.setWeights[i]+' kg':''}`).join(' / ')));}advice.append(el('p',c.recommendation?.label||'Zapisujte dokončené série. Po dosažení maxima se zvýší váha o nastavený přírůstek.'));if(c.recommendation?.sets)advice.append(el('p','Doporučené váhy: '+c.recommendation.sets.map((s,i)=>`S${i+1}: ${s.nextWeightKg??c.sets?.[i]?.weightKg??'—'} kg`).join(' / ')));}name.value=c?.name||names.get(e?.id)||'';mode.value=c?.doubleMode||'perSet';rest.value=c?.restSeconds??e?.restSec??90;note.value=c?.note??e?.note??'';rows.replaceChildren();const base={min:e?.repsMin||8,max:e?.reps||12,weightKg:(e?.weight||0)/(state.unit==='lb'?2.2046226218:1),incrementKg:2.5};for(const s of c?.sets||Array.from({length:Math.min(30,Math.max(1,e?.sets||3))},()=>base))addRow(s);const fresh=!e;search.parentElement.hidden=!fresh;librarySelect.parentElement.hidden=!fresh;}
  function populate(){source.replaceChildren();opt(source,'','Přidat nový cvik');const r=(state.routines||[]).find(r=>r.id===workout.value);for(const e of r?.ex||[])opt(source,e.id,r.hybridExercise?.[e.id]?.name||names.get(e.id)||e.id);workoutName.parentElement.hidden=!!r;source.value=options.exerciseId||'';load();}
  function filter(){librarySelect.replaceChildren();opt(librarySelect,'','Vlastní cvik – napište název');const q=search.value.toLocaleLowerCase();for(const e of library.filter(e=>displayName(e).toLocaleLowerCase().includes(q)).slice(0,100))opt(librarySelect,e.id,displayName(e));}
  workout.onchange=populate;source.onchange=load;search.oninput=filter;librarySelect.onchange=()=>{if(librarySelect.value)name.value=names.get(librarySelect.value)||'';};filter();populate();
  const save=el('button','Uložit double progresi');save.type='submit';form.append(save);form.onsubmit=e=>{e.preventDefault();try{saveDouble({routineId:workout.value,routineName:workoutName.value,exerciseId:source.value,sourceId:source.value||librarySelect.value,name:name.value,sets:readRows(),doubleMode:mode.value,restSeconds:rest.value,note:note.value});close();}catch(e){error.textContent=e.message;error.scrollIntoView({block:'nearest'});}};
  document.body.append(shade);workout.focus();
}
let trigger;
if(typeof document!=='undefined'){const mount=()=>{trigger=button('Vlastní double progrese',()=>open());trigger.id='double-custom-launch';trigger.className='og-double-trigger';document.body.append(trigger);};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',mount,{once:true}):mount();}
if(typeof window!=='undefined')window.OpenGymCustomProgression={open,saveDouble,validateConfig};
