// Additive catalog recommendations; the native callback owns exercise configuration.
// Swap flow: the movement profile is derived automatically (never asked),
// and picking an alternative inside a plan workout swaps the exercise
// directly with the origin prescription - no bundle config sheet with
// 3x10 / 90 s defaults. The config sheet is intercepted for bundle-list
// picks as well; outside plan workouts the native flow stays untouched.
import {r as store} from './assets/useStore-DndfNqgN.js';
import {r as library,G as displayName} from './assets/exercises-CVUJgN8u.js';
import {t as ui} from './assets/useUI-DzNhKiG-.js';
const core=window.OpenGymAlternativesCore;
let frame=0,cache=null,view=null,lastPicker=null;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function pickerProps(node,depth=0){
  if(!node||typeof node!=='object'||depth>5)return null;
  if(node.props&&typeof node.props.like==='string'&&typeof node.props.onPick==='function')return node.props;
  for(const child of Array.isArray(node.props?.children)?node.props.children:[node.props?.children]){const result=pickerProps(child,depth+1);if(result)return result;}
  return null;
}
function configProps(node,depth=0){
  if(!node||typeof node!=='object'||depth>6)return null;
  const p=node.props;
  if(p&&p.ex&&typeof p.ex==='object'&&typeof p.ex.id==='string'&&typeof p.onSave==='function'&&'existing' in p)return p;
  for(const child of Array.isArray(p?.children)?p.children:[p?.children]){const result=configProps(child,depth+1);if(result)return result;}
  return null;
}
function context(){
  const sheets=ui.getState().sheets||[],top=sheets[sheets.length-1];if(!top||typeof top.render!=='function'||top.kind!=='sheet')return null;
  try{const props=pickerProps(top.render(()=>{}));return props?{sheetId:top.id,props}:null;}catch{return null;}
}
function cleanup(except){for(const n of document.querySelectorAll('.oga-alternatives'))if(n!==except)n.remove();}
function ranking(source,all,profiles,rpSafe){
  // Search, filter and DOM updates never re-score the catalog. Metadata changes do.
  if(!cache||cache.source!==source||cache.profiles!==profiles||cache.rpSafe!==rpSafe||cache.all.length!==all.length||all.some((ex,i)=>ex!==cache.all[i])){
    cache={source,all,profiles,rpSafe,ranked:core.rank(source,all,{profiles,rpSafe}),profile:core.profile?.(source,{profiles})};
  }
  return cache;
}
// Balíček A: the derived movement profile is NOT persisted on picker open.
// It is recomputed from catalog metadata every time (core.profile ignores
// stored auto:true guesses), so a wrong derivation can never stick forever.

// Replace the exercise in the active plan workout directly: the entry keeps
// its position, done/entered sets and superset group; rows, rests, RP
// mini-rows, target and progression are regenerated from the origin
// prescription by applyRuntime (pdfOriginId + cleared stamp).
let undoSwap=null,undoTimer=0;
function showSwapUndo(newName){
 document.querySelector('.oga-swap-undo')?.remove();
 if(!undoSwap)return;
 const bar=el('div',undefined,'oga-swap-undo');bar.setAttribute('role','status');
 bar.append(el('span',`Cvik nahrazen: ${newName}. Hotové série zůstaly, váhy jsou z historie náhrady (bez historie prázdné).`));
 const btn=el('button','Vrátit náhradu','oga-swap-undo-btn');btn.type='button';
 btn.onclick=()=>{
  const snap=undoSwap;undoSwap=null;clearTimeout(undoTimer);bar.remove();
  if(!snap)return;
  let restored=false;
  store.getState().update(T=>{
   if(T.active?.id!==snap.activeId)return;
   const e=T.active.entries?.[snap.index];
   if(!e||e.id!==snap.newId)return;
   T.active.entries[snap.index]=JSON.parse(JSON.stringify(snap.entry));
   restored=true;
  });
  if(restored){store.getState().saveNow?.();window.OpenGymPrograms?.applyRuntime?.();}
 };
 const close=el('button','Zavřít','oga-swap-undo-btn');close.type='button';
 close.onclick=()=>{undoSwap=null;clearTimeout(undoTimer);bar.remove();};
 bar.append(btn,close);
 document.body.append(bar);
 clearTimeout(undoTimer);
 undoTimer=setTimeout(()=>{undoSwap=null;bar.remove();},20000);
}
function directSwap(sourceId,newEx){
  const S=store.getState().S;
  const target=core.directSwapTarget?.(S,sourceId,newEx?.id,lastPicker?.entryIdx);
  if(!target)return false;
  const before=S.active?.entries?.[target.index];
  const snapshot=before?{activeId:S.active.id,index:target.index,newId:newEx.id,entry:JSON.parse(JSON.stringify(before))}:null;
  let applied=false;
  store.getState().update(T=>{
    const e=T.active?.entries?.[target.index];
    if(!e||e.id!==sourceId)return;
    e.id=newEx.id;
    e.pdfOriginId=target.originId;
    e.pdfSwapDirect=true;
    delete e.pdfPrepared;
    delete e.pdfRowsStamp;
    delete e.pdfSwapMeta;
    if(e.target){delete e.target.sets;delete e.target.reps;delete e.target.weight;}
    applied=true;
  });
  if(!applied)return false;
  store.getState().saveNow?.();
  window.OpenGymPrograms?.applyRuntime?.();
  undoSwap=snapshot;
  showSwapUndo(displayName(newEx));
  return true;
}
// Bundle-list picks open the exercise config sheet (defaults 3x10, rest
// 90 s). When it appears above a swap picker for a plan exercise, apply the
// direct swap instead and close both sheets. Runs synchronously on the UI
// store change, before the next paint in practice.
function interceptConfigSheet(){
  if(!lastPicker)return;
  const sheets=ui.getState().sheets||[];
  if(!sheets.some(s=>s.id===lastPicker.sheetId)){lastPicker=null;return;}
  const top=sheets[sheets.length-1];
  if(!top||top.id===lastPicker.sheetId||top.kind!=='sheet'||typeof top.render!=='function')return;
  let props=null;
  try{props=configProps(top.render(()=>{}));}catch{return;}
  if(!props||props.ex.id===lastPicker.like||props.existing)return;
  const like=lastPicker.like;
  if(directSwap(like,props.ex)){
    ui.getState().closeSheet(top.id);
    ui.getState().closeSheet(lastPicker.sheetId);
    lastPicker=null;
  }
}
// Fallback if the config sheet could not be intercepted: tell the user the
// prescription wins over the defaults shown.
function noteConfigSheet(){
  if(!lastPicker)return;
  const S=store.getState().S;
  if(!core.directSwapTarget?.(S,lastPicker.like,'__probe__',lastPicker.entryIdx))return;
  const sheets=[...document.querySelectorAll('.sheet')];
  const sheet=sheets[sheets.length-1];
  if(!sheet||sheet.querySelector('.oga-swap-note'))return;
  if(!sheet.textContent?.includes('Zahřívací série')&&!sheet.textContent?.includes('Warm-up sets'))return;
  const note=el('p','Náhrada převezme předpis původního cviku včetně rest-pause — série, pauzy i váhy se po potvrzení nastaví podle plánu, ne podle výchozích hodnot níže.','oga-swap-note');
  sheet.prepend(note);
}
function paint(panel,ctx,source,S,data){
  const {ranked,profile}=data;panel.replaceChildren();
  const direct=!!core.directSwapTarget?.(S,source.id,'__probe__',lastPicker?.entryIdx);
  panel.append(el('h4','★ Nejbližší náhrady'));
  panel.append(el('p',`Pro ${displayName(source)} · prohledán celý katalog (${data.all.length} cviků). Pořadí určuje pohybový vzor a zatížení svalů${data.rpSafe?' a bezpečné vybavení pro rest-pause':''}.`,'oga-alt-help'));
  const {close:recommended,less}=core.groups(ranked);
  if(!recommended.length)panel.append(el('p','Z dostupných údajů není spolehlivá blízká náhrada. Další cviky můžete vyhledat v původním seznamu.','oga-alt-help'));
  const list=el('div',undefined,'oga-alt-results');panel.append(list);
  const buildChoice=item=>{
    const button=el('button',undefined,'oga-alt-choice');button.type='button';button.dataset.exerciseId=item.ex.id;
    button.append(el('strong',displayName(item.ex)),el('span',item.reasons.join(' · '),'oga-alt-reason'));
    button.onclick=()=>{
      if(directSwap(source.id,item.ex)){ui.getState().closeSheet(ctx.sheetId);lastPicker=null;return;}
      const current=context();if(current?.sheetId===ctx.sheetId&&current.props.like===source.id)current.props.onPick(item.ex);
    };
    return button;
  };
  const draw=()=>{
    list.replaceChildren(...recommended.slice(0,view.limit).map(buildChoice));
    if(recommended.length>view.limit){
      const more=el('button','Zobrazit další blízké náhrady','oga-alt-more');more.type='button';
      more.onclick=()=>{view.limit+=6;draw();};list.append(more);
    }
  };
  draw();
  if(less.length){
    const other=el('details',undefined,'oga-alt-less'),results=el('div',undefined,'oga-alt-results');
    other.append(el('summary',`Méně doporučené varianty (${less.length})`),results);
    let limit=0;
    const show=()=>{limit+=6;results.replaceChildren(...less.slice(0,limit).map(buildChoice));if(limit<less.length){
      const more=el('button','Zobrazit další varianty','oga-alt-more');more.type='button';more.onclick=show;results.append(more);
    }};
    other.ontoggle=()=>{if(other.open&&!limit)show();};
    panel.append(other);
  }
  panel.append(el('p',direct?'Klepnutí cvik rovnou vymění: série, pauzy, rest-pause i progrese zůstanou podle původního plánu, váhy se vezmou z historie náhrady. Hotové série zůstanou zachované.':'Shoda je odhad z pohybu a svalových metadat. Výběr otevře nastavení cviku; zkontrolujte techniku a nastavte zátěž pro nový cvik.','oga-alt-help'));
}
function render(){
  frame=0;if(!core)return;const S0=store.getState().S;const ctx=context(),sheets=[...document.querySelectorAll('.sheet')],sheet=sheets[sheets.length-1];
  if(!ctx||!sheet||!sheet.querySelector('.picker-search')){cleanup(null);view=null;noteConfigSheet();return;}
  const curIdx=Number.isInteger(S0.active?.cur)&&S0.active.entries?.[S0.active.cur]?.id===ctx.props.like?S0.active.cur:null;
  lastPicker={sheetId:ctx.sheetId,like:ctx.props.like,entryIdx:curIdx};
  const S=store.getState().S,all=library(S),source=all.find(ex=>ex.id===ctx.props.like);if(!source){cleanup(null);view=null;return;}
  const data=ranking(source,all,S.exerciseAlternativeProfiles,!!core.rpSafeFor?.(S,source.id,lastPicker.entryIdx));
  let panel=sheet.querySelector('.oga-alternatives');if(!panel){panel=el('section',undefined,'oga-alternatives');panel.setAttribute('aria-label','Doporučené alternativy cviku');sheet.querySelector('.picker-search').before(panel);}
  cleanup(panel);if(!view||view.sheetId!==ctx.sheetId||view.source!==source.id)view={sheetId:ctx.sheetId,source:source.id,limit:3};
  if(view.panel===panel&&view.data===data&&view.locale===S.lang)return;
  view.panel=panel;view.data=data;view.locale=S.lang;paint(panel,ctx,source,S,data);
}
function schedule(){if(!frame)frame=requestAnimationFrame(render);}
window.RepApexDomObserver?.subscribe(schedule,{when:()=>!!document.querySelector('.sheet .picker-search,.oga-alternatives')});
store.subscribe(schedule);ui.subscribe(()=>{interceptConfigSheet();schedule();});schedule();
window.OpenGymAlternatives={refresh:schedule,rank:core?.rank};
