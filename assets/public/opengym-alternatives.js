// Additive catalog recommendations; the native callback owns exercise configuration.
import {r as store} from './assets/useStore-DndfNqgN.js';
import {r as library,G as displayName} from './assets/exercises-CVUJgN8u.js';
import {t as ui} from './assets/useUI-DzNhKiG-.js';
const core=window.OpenGymAlternativesCore;
let frame=0,cache=null,view=null;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function pickerProps(node,depth=0){
  if(!node||typeof node!=='object'||depth>5)return null;
  if(node.props&&typeof node.props.like==='string'&&typeof node.props.onPick==='function')return node.props;
  for(const child of Array.isArray(node.props?.children)?node.props.children:[node.props?.children]){const result=pickerProps(child,depth+1);if(result)return result;}
  return null;
}
function context(){
  const sheets=ui.getState().sheets||[],top=sheets[sheets.length-1];if(!top||typeof top.render!=='function'||top.kind!=='sheet')return null;
  try{const props=pickerProps(top.render(()=>{}));return props?{sheetId:top.id,props}:null;}catch{return null;}
}
function cleanup(except){for(const n of document.querySelectorAll('.oga-alternatives'))if(n!==except)n.remove();}
function ranking(source,all,profiles){
  // Search, filter and DOM updates never re-score the catalog. Metadata changes do.
  if(!cache||cache.source!==source||cache.profiles!==profiles||cache.all.length!==all.length||all.some((ex,i)=>ex!==cache.all[i])){
    cache={source,all,profiles,ranked:core.rank(source,all,{profiles}),profile:core.profile?.(source,{profiles})};
  }
  return cache;
}
const fallbackFamilies=[['horizontal-press','Tlak před tělem'],['vertical-press','Tlak nad hlavu'],['horizontal-pull','Vodorovný přítah'],['vertical-pull','Svislý přítah'],['chest-fly','Rozpažování na prsa'],['squat','Dřep'],['hinge','Kyčelní předklon'],['hip-thrust','Extenze kyčle s oporou'],['leg-press','Tlak nohama'],['knee-flexion','Ohýbání kolene'],['knee-extension','Natahování kolene'],['elbow-flexion','Ohýbání lokte'],['elbow-extension','Natahování lokte'],['lateral-raise','Upažování'],['front-raise','Předpažování'],['rear-fly','Zadní rozpažování'],['calf-raise','Výpony'],['trunk-flexion','Ohýbání trupu']];
const families=core.families?.map(x=>[x.id,x.label])||fallbackFamilies;
const muscles=[['obliques','Šikmé břišní svaly'],['adductors','Vnitřní stehna'],['abductors','Odtahovače kyčle'],['forearms','Předloktí'],['shins','Přední strana bérce'],['traps','Trapézy'],['serratus anterior','Přední pilovitý sval'],['rhomboids','Mezilopatkové svaly'],['rotator cuff','Rotátorová manžeta'],['neck','Krk'],['hip flexors','Ohybače kyčle'],['core','Střed těla'],['levator scapulae','Zdvihač lopatky'],['chest','Prsa'],['shoulders','Ramena'],['lats','Široký sval zádový'],['upper back','Horní záda'],['lower back','Spodní záda'],['quadriceps','Přední stehna'],['hamstrings','Zadní stehna'],['glutes','Hýždě'],['biceps','Biceps'],['triceps','Triceps'],['calves','Lýtka'],['abdominals','Břicho']];
function selector(label,options,value){const wrap=el('label',label,'oga-alt-field'),select=el('select');select.append(new Option('Vyberte…',''));for(const [id,text]of options)select.append(new Option(text,id));select.value=value||'';wrap.append(select);return {wrap,select};}
export function profileForm(panel,source,ctx,S,profile,onSave){
  panel.append(el('p','Pohyb nebo hlavní svaly nejsou spolehlivě určené. Potvrďte profil tohoto cviku; název ani trénink se nezmění.','oga-alt-help'));
  const form=el('form',undefined,'oga-alt-profile'),saved=S.exerciseAlternativeProfiles?.[source.id]||{};
  const movement=selector('Pohyb',families,saved.family||profile?.family),muscle=selector('Hlavní sval',muscles,saved.primary?.[0]||profile?.primary?.[0]),angle=selector('Sklon',[[ 'flat','Rovná lavice'],['neutral','Neutrální / bez lavice'],['incline','Šikmo nahoru'],['decline','Šikmo dolů']],saved.angle||profile?.angle);
  form.append(movement.wrap,muscle.wrap,angle.wrap);const button=el('button','Uložit profil a najít náhrady','oga-alt-more');button.type='submit';form.append(button);
  form.addEventListener('submit',event=>{event.preventDefault();if(!movement.select.value||!muscle.select.value||!angle.select.value){for(const input of[movement.select,muscle.select,angle.select])input.required=true;form.reportValidity();return;}if(ctx&&context()?.sheetId!==ctx.sheetId)return;store.getState().update(state=>{state.exerciseAlternativeProfiles={...state.exerciseAlternativeProfiles,[source.id]:{...saved,family:movement.select.value,primary:[muscle.select.value],angle:angle.select.value}};});store.getState().saveNow?.();onSave?.();});panel.append(form);
}
function paint(panel,ctx,source,S,data){
  const {ranked,profile}=data;panel.replaceChildren();
  panel.append(el('h4','★ Nejbližší náhrady'));
  panel.append(el('p',`Pro ${displayName(source)} · prohledán celý katalog (${data.all.length} cviků). Doporučení jsou nezávislá na hledání a filtrech původního seznamu níže; zahrnují všechno vybavení.`,'oga-alt-help'));
  if(profile?.needsProfile){profileForm(panel,source,ctx,S,profile);return;}
  const {close:recommended,less}=core.groups(ranked);
  if(!recommended.length)panel.append(el('p','Z dostupných údajů není spolehlivá blízká náhrada. Další cviky můžete vyhledat v původním seznamu.','oga-alt-help'));
  const list=el('div',undefined,'oga-alt-results');panel.append(list);
  const buildChoice=item=>{
    const button=el('button',undefined,'oga-alt-choice');button.type='button';button.dataset.exerciseId=item.ex.id;
    button.append(el('strong',displayName(item.ex)),el('span',item.reasons.join(' · '),'oga-alt-reason'));
    button.onclick=()=>{const current=context();if(current?.sheetId===ctx.sheetId&&current.props.like===source.id)current.props.onPick(item.ex);};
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
  panel.append(el('p','Shoda je odhad z pohybu a svalových metadat. Výběr otevře původní nastavení cviku; zkontrolujte techniku a nastavte zátěž pro nový cvik.','oga-alt-help'));
}
function render(){
  frame=0;if(!core)return;const ctx=context(),sheets=[...document.querySelectorAll('.sheet')],sheet=sheets[sheets.length-1];
  if(!ctx||!sheet||!sheet.querySelector('.picker-search')){cleanup(null);view=null;return;}
  const S=store.getState().S,all=library(S),source=all.find(ex=>ex.id===ctx.props.like);if(!source){cleanup(null);view=null;return;}
  const data=ranking(source,all,S.exerciseAlternativeProfiles);
  let panel=sheet.querySelector('.oga-alternatives');if(!panel){panel=el('section',undefined,'oga-alternatives');panel.setAttribute('aria-label','Doporučené alternativy cviku');sheet.querySelector('.picker-search').before(panel);}
  cleanup(panel);if(!view||view.sheetId!==ctx.sheetId||view.source!==source.id)view={sheetId:ctx.sheetId,source:source.id,limit:3};
  if(view.panel===panel&&view.data===data&&view.locale===S.lang)return;
  view.panel=panel;view.data=data;view.locale=S.lang;paint(panel,ctx,source,S,data);
}
function schedule(){if(!frame)frame=requestAnimationFrame(render);}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
store.subscribe(schedule);ui.subscribe(schedule);schedule();
window.OpenGymAlternatives={refresh:schedule,rank:core?.rank};
