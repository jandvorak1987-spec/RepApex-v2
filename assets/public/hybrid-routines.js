import { W as nativeSheets } from './assets/sheets-DObTDx8L.js';
import { r as useStore } from './assets/useStore-DndfNqgN.js';
import { r as exerciseLibrary, G as displayName } from './assets/exercises-CVUJgN8u.js';

const routineIn=(S,id)=>{const r=(S.routines||[]).find(r=>r.id===id);if(!r)throw Error('Plán nebyl nalezen.');return r;};
export function renameRoutine(S,id,name){name=String(name||'').trim();if(!name)throw Error('Zadejte název plánu.');routineIn(S,id).name=name;}
export function replaceExercise(S,routineId,oldId,newId){const r=routineIn(S,routineId),x=r.ex.find(x=>x.id===oldId);if(!x)throw Error('Cvik nebyl nalezen.');if(newId===oldId)return;if(r.ex.some(x=>x.id===newId))throw Error('Tento cvik už v plánu je.');x.id=newId;const replacement=exerciseLibrary(S).find(e=>e.id===newId);if(r.hybridExercise?.[oldId]){const next={...r.hybridExercise[oldId],sourceId:newId,name:replacement?displayName(replacement):newId};for(const key of ['lastPerformance','recommendation','performanceHistory'])delete next[key];r.hybridExercise[newId]=next;delete r.hybridExercise[oldId];}
// Předpis plánu (řádky, rest-pause, supersérie, poznámky) je klíčovaný id
// cviku: bez přesunu by náhrada v PDF sestavě o předpis tiše přišla a
// trénink by se poskládal jen z mety progrese.
if(r.pdf?.prescriptions?.[oldId]){const pres={...r.pdf.prescriptions[oldId],name:replacement?displayName(replacement):newId};r.pdf.prescriptions[newId]=pres;delete r.pdf.prescriptions[oldId];if(r.pdf.nativeSignatures?.[oldId]){r.pdf.nativeSignatures[newId]=r.pdf.nativeSignatures[oldId];delete r.pdf.nativeSignatures[oldId];}}}
// Adjacent exercises with the same superset ID move together.
export function reorderExercise(S,routineId,exerciseId,direction){const r=routineIn(S,routineId),units=[];for(const x of r.ex){const last=units.at(-1);if(x.sg&&last?.[0].sg===x.sg)last.push(x);else units.push([x]);}const i=units.findIndex(u=>u.some(x=>x.id===exerciseId)),j=i+(direction<0?-1:1);if(i<0||j<0||j>=units.length)return false;[units[i],units[j]]=[units[j],units[i]];r.ex=units.flat();return true;}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(label,fn,cls)=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;};
const rowButton=(name,meta,fn,cls)=>{const b=button('',fn,'hr-row'+(cls?' '+cls:''));const main=el('span',undefined,'hr-row-main');main.append(el('span',name,'hr-row-name'));if(meta)main.append(el('span',meta,'hr-row-meta'));b.append(main,el('span','›','hr-row-arrow'));b.setAttribute('aria-label',meta?name+', '+meta:name);return b;};
export function renderRoutines(container,options={}){
 let selected=null,editing=null,replaceId=null,query='',error='';
 const state=()=>useStore.getState().S;
 const change=fn=>{const scrollHost=container.closest('.th-content');const scrollTop=scrollHost?.scrollTop;try{useStore.getState().update(fn);error='';draw();}catch(e){error=e.message;draw();}if(scrollHost)requestAnimationFrame(()=>{if(scrollHost.isConnected)scrollHost.scrollTop=scrollTop;});};
 function draw(){container.replaceChildren();const root=el('div',undefined,'hybrid-routines');container.append(root);root.append(el('h2','Tréninkové plány'),el('p','Upravujte budoucí tréninky. Historie a právě rozehraný trénink zůstanou zachované.','hr-muted'));
 const gallery=rowButton('Původní plány RepAPEX','Vestavěné tréninkové plány',()=>{const open=options.openStarters||window.OpenGymOriginalStarters?.open||nativeSheets.starterPlanSheet;if(open){options.closeHub?.();open();}else{error='Výběr původních plánů otevřete v hlavní nabídce Plány → Přidat plán.';draw();}});const actions=el('div',undefined,'hr-actions');actions.append(gallery,rowButton('Zkontrolovat tréninkový plán','Kontrola objemu a rozložení svalů',()=>window.OpenGymPlanCheck?.open()));root.append(actions);
 if(error){const msg=el('p',error,'hr-error');msg.setAttribute('role','alert');root.append(msg);}
 const S=state(),routines=S.routines||[];if(!routines.length)root.append(el('p','Zatím nemáte žádný plán. Vyberte některý z původních plánů.'));
 const list=el('div',undefined,'hr-plan-list');for(const r of routines){const b=rowButton(r.name,`${(r.ex||[]).length} cviků`,()=>{selected=r.id;editing=null;replaceId=null;draw();});b.setAttribute('aria-pressed',String(selected===r.id));list.append(b);}root.append(list);
 const r=routines.find(r=>r.id===selected);if(!r)return;const detail=el('section',undefined,'hr-detail');root.append(detail);detail.append(el('h3',r.name));const name=el('input');name.value=r.name;name.setAttribute('aria-label','Název plánu');detail.append(name,button('Uložit název plánu',()=>change(S=>renameRoutine(S,r.id,name.value))));
 for(const [index,x] of r.ex.entries()){const lib=exerciseLibrary(S).find(e=>e.id===x.id),meta=r.hybridExercise?.[x.id],title=meta?.name||S.exAliases?.[x.id]||(lib?displayName(lib):'')||x.id;const card=el('article',undefined,'hr-exercise');detail.append(card);card.append(el('h4',`${index+1}. ${title}`),el('p',`${x.sets??3} sérií · ${x.repsMin&&x.repsMin!==x.reps?x.repsMin+'–':''}${x.reps??8} opakování · ${x.weight??0} ${S.unit||'kg'}${x.sg?' · Supersérie':''}`,'hr-muted'));
 if(meta)card.append(el('p',`Progrese: ${window.RepApexStyles?.profileOf?.(meta.style)?.name||meta.mode}${meta.scheme?' · '+meta.scheme:''} · pauza ${meta.restSeconds??x.restSec??90} s`,'hr-muted'));const controls=el('div',undefined,'hr-controls');card.append(controls);const up=button('↑ Nahoru',()=>change(S=>reorderExercise(S,r.id,x.id,-1)));up.disabled=index===0;const down=button('↓ Dolů',()=>change(S=>reorderExercise(S,r.id,x.id,1)));down.disabled=index===r.ex.length-1;controls.append(up,down,button('Upravit',()=>{editing=editing===x.id?null:x.id;replaceId=null;draw();}),button('Nahradit cvik',()=>{replaceId=replaceId===x.id?null:x.id;editing=null;query='';draw();}));
 if(editing===x.id){const form=el('form',undefined,'hr-edit');const fields={};for(const [key,label,min,step] of [['sets','Série',1,1],['repsMin','Opakování od',1,1],['reps','Opakování do',1,1],['weight','Váha',0,0.1],['inc','Přírůstek váhy',0,0.1],['restSec','Pauza (sekundy)',0,1]]){const wrap=el('label',label),input=el('input');input.type='number';input.min=min;input.step=step;input.value=x[key]??(key==='repsMin'?x.reps||8:key==='restSec'?90:key==='inc'?2.5:0);if(meta&&key!=='restSec')input.disabled=true;fields[key]=input;wrap.append(input);form.append(wrap);}if(meta)form.append(el('p','Série, opakování, váhu a přírůstky řídí nastavení progrese. Zde můžete upravit pauzu a poznámku.','hr-muted'));const noteWrap=el('label','Poznámka'),note=el('textarea');note.value=x.note||'';noteWrap.append(note);form.append(noteWrap);const submit=el('button','Uložit nastavení');submit.type='submit';form.append(submit);form.onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(Object.entries(fields).filter(([k,n])=>!n.disabled).map(([k,n])=>[k,Number(n.value)]));if(Object.values(values).some(n=>!Number.isFinite(n))||values.repsMin>values.reps){error='Zkontrolujte číselné hodnoty a rozsah opakování.';draw();return;}change(S=>{const item=routineIn(S,r.id).ex.find(e=>e.id===x.id);Object.assign(item,values,{note:note.value});const metadata=routineIn(S,r.id).hybridExercise?.[x.id];if(metadata)Object.assign(metadata,{restSeconds:values.restSec,note:note.value});});};form.append(button('Upravit nastavení progrese',()=>{if(window.OpenGymCustomProgression?.open){options.closeHub?.();window.OpenGymCustomProgression.open({routineId:r.id,exerciseId:x.id});}else{error='Nastavení progrese nyní není dostupné.';draw();}}));card.append(form);}
 if(replaceId===x.id){
  const all=exerciseLibrary(S),available=all.filter(e=>!r.ex.some(entry=>entry.id===e.id));
  const core=window.OpenGymAlternativesCore;
  const pick=exercise=>{replaceId=null;change(S=>replaceExercise(S,r.id,x.id,exercise.id));};
  if(lib&&core){
   // Balíček A: derived profile is recomputed, never persisted silently.
   const groups=core.groups(core.rank(lib,available,{profiles:S.exerciseAlternativeProfiles}));
   for(const [label,items] of [['★ Nejbližší náhrady',groups.close],['Méně doporučené varianty',groups.less]]){
    if(!items.length)continue;
    const section=el('details'),results=el('div',undefined,'hr-results');
    section.append(el('summary',label+' ('+items.length+')'),results);
    let limit=0;
    const more=()=>{
     limit+=6;results.replaceChildren();
     for(const item of items.slice(0,limit)){
      const choice=button(displayName(item.ex)||item.ex.n,()=>pick(item.ex));
      choice.append(el('small',item.reasons.join(' · '),'hr-muted'));results.append(choice);
     }
     if(limit<items.length)results.append(button('Zobrazit další varianty',more));
    };
    section.ontoggle=()=>{if(section.open&&!limit)more();};
    section.open=items===groups.close&&items.length>0;
    card.append(section);
   }
  }
  const search=el('input');search.type='search';search.placeholder='Hledat cvik v knihovně';search.value=query;search.setAttribute('aria-label','Hledat náhradní cvik');
  const results=el('div',undefined,'hr-results');
  let limit=35;
  const fill=()=>{
   results.replaceChildren();const q=search.value.toLocaleLowerCase();
   const matches=available.filter(e=>`${displayName(e)} ${e.n||''}`.toLocaleLowerCase().includes(q));
   for(const e of matches.slice(0,limit))results.append(button(displayName(e)||e.n,()=>pick(e)));
   if(!matches.length)results.append(el('p','Žádné odpovídající cviky.'));
   if(matches.length>limit)results.append(button('Načíst další cviky',()=>{limit+=35;fill();}));
  };
  search.oninput=()=>{query=search.value;limit=35;fill();};card.append(search,results);fill();
 }
 }
 }
 draw();return {refresh:draw,destroy:()=>container.replaceChildren()};
}
