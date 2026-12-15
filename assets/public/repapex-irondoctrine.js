import {r as store} from './assets/useStore-DndfNqgN.js';
import {r as exerciseLibrary,G as displayName} from './assets/exercises-CVUJgN8u.js';
import {_ as scheduledRoutineIds} from './assets/history-DWeH8PVt.js';

/* Iron balíčky 3 a 4 (v1.4.86) — UI vrstva.
 * Balíček 3: neprůhledná obrazovka Výživa (cíle pro tréninkový/volný
 * den, dnešní cíl s ručním přepnutím, protokol suplementů).
 * Balíček 4: dokončený trénink jako PNG obrázek (canvas, Web Share
 * nebo stažení), plán jako PDF (stránky vykreslené na canvas →
 * JPEG → minimální PDF z jádra) a tisknutelný HTML export.
 * Čistá logika je v repapex-irondoctrine-core.js; když se nenačte,
 * akce skončí hláškou, ne výjimkou — start aplikace nic neblokuje. */

const state=()=>store.getState().S;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(text,fn,cls)=>{const n=el('button',text,cls||'rx-iron-btn');n.type='button';n.onclick=fn;return n;};
const isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>isoOf(new Date());

let corePromise=null;
function ensureCore(){
  if(globalThis.RepApexIronCore)return Promise.resolve(globalThis.RepApexIronCore);
  if(!corePromise){
    corePromise=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='./repapex-irondoctrine-core.js';
      s.onload=()=>{if(!globalThis.RepApexIronCore){corePromise=null;reject(Error('Modul výživy/exportu se nenačetl správně.'));return;}resolve(globalThis.RepApexIronCore);};
      s.onerror=()=>{corePromise=null;reject(Error('Modul výživy/exportu nebyl nalezen.'));};
      document.head.append(s);
    });
  }
  return corePromise;
}

let toastTimer=0;
function toast(text,error=false){
  document.querySelector('.rx-iron-toast')?.remove();
  clearTimeout(toastTimer);
  const n=el('div',text,'rx-iron-toast'+(error?' is-error':''));
  n.setAttribute('role',error?'alert':'status');
  n.setAttribute('aria-live','polite');
  document.body.append(n);
  toastTimer=setTimeout(()=>n.remove(),6000);
}

function commit(mutator){
  store.getState().update(S=>{S.repapexCoach=S.repapexCoach||{};mutator(S);});
  store.getState().saveNow?.();
}
function scheduledIdsToday(){
  try{return scheduledRoutineIds(state(),today())||[];}catch{return[];}
}
async function shareOrDownload(file,title){
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title});
      return 'shared';
    }
  }catch(e){
    if(e?.name==='AbortError')return 'aborted';
  }
  const url=URL.createObjectURL(file);
  const a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  return 'downloaded';
}
const canvasBlob=(canvas,type,quality)=>new Promise(resolve=>{
  try{canvas.toBlob(b=>resolve(b),type,quality);}catch{resolve(null);}
});

/* ---------------- Balíček 3: obrazovka Výživa ---------------- */

let overlay,body,notice,previous,oldOverflow,editingId=null;
const say=(text,error=false)=>{if(notice){notice.textContent=text;notice.setAttribute('role',error?'alert':'status');}};
const section=(title,sub)=>{const n=el('section',undefined,'rx-iron-section');n.append(el('h2',title));if(sub)n.append(el('p',sub,'rx-iron-muted'));return n;};

const TARGET_LABELS={kcal:'Kalorie (kcal)',protein:'Bílkoviny (g)',carbs:'Sacharidy (g)',fat:'Tuky (g)'};
const TARGET_SHORT={kcal:'kcal',protein:'bílkovin',carbs:'sacharidů',fat:'tuků'};

function targetsGrid(core,targets){
  const grid=el('div',undefined,'rx-iron-targets');
  for(const f of core.TARGET_FIELDS){
    const cell=el('div',undefined,'rx-iron-target');
    cell.append(
      el('strong',targets[f]===null?'—':String(targets[f])),
      el('span',TARGET_SHORT[f]),
    );
    grid.append(cell);
  }
  return grid;
}

async function drawNutrition(){
  if(!overlay)return;
  let core;
  try{core=await ensureCore();}catch(e){body.replaceChildren(el('p',e.message,'rx-iron-muted'));return;}
  if(!overlay)return;
  const S=state(),iso=today();
  const nutrition=core.nutritionOf(S,iso);
  const day=core.todayKind(S,{today:iso,scheduledIds:scheduledIdsToday()});
  const targets=nutrition.targets[day.kind];
  body.replaceChildren();

  /* Dnešní cíl + ruční přepnutí jen pro dnešek. */
  const todayBox=section('Dnešní cíl',
    (day.kind==='training'?'Tréninkový den':'Volný den')+' — '+day.reason
    +' Ruční přepnutí platí jen pro dnešek, zítra se den určí znovu.');
  if(core.targetsSet(targets))todayBox.append(targetsGrid(core,targets));
  else todayBox.append(el('p','Pro '+(day.kind==='training'?'tréninkový':'volný')
    +' den zatím nemáš nastavený cíl. Vyplň ho níže v sekci Cíle — žádné hodnoty za tebe nevymýšlím.','rx-iron-muted'));
  const toggle=el('div',undefined,'rx-iron-toggle');
  toggle.setAttribute('role','group');toggle.setAttribute('aria-label','Typ dne pro dnešek');
  for(const [kind,label] of [['training','Tréninkový den'],['rest','Volný den']]){
    const b=btn(label,()=>{
      commit(S2=>core.setDayOverride(S2,kind,iso));
      drawNutrition();
      say('Dnešek je ručně přepnutý na '+(kind==='training'?'tréninkový':'volný')+' den. Platí jen pro dnešek.');
    },'rx-iron-btn rx-iron-toggle-btn'+(day.kind===kind?' is-on':''));
    b.setAttribute('aria-pressed',String(day.kind===kind));
    toggle.append(b);
  }
  todayBox.append(toggle);
  if(day.override){
    todayBox.append(btn('Zrušit ruční přepnutí (určit automaticky)',()=>{
      commit(S2=>core.setDayOverride(S2,null,iso));
      drawNutrition();say('Ruční přepnutí zrušeno, dnešek se určuje automaticky.');
    },'rx-iron-btn rx-iron-ghost'));
  }
  body.append(todayBox);

  /* Editace cílů pro oba typy dne. Ukládá se tlačítkem, prázdné
   * pole znamená nenastaveno. */
  const goalsBox=section('Cíle','Kalorie a makra zvlášť pro tréninkový a volný den. Prázdné pole = nenastaveno.');
  const inputs={training:{},rest:{}};
  const hints={};
  for(const [kind,label] of [['training','Tréninkový den'],['rest','Volný den']]){
    const group=el('div',undefined,'rx-iron-goal-group');
    group.append(el('h3',label,'rx-iron-subhead'));
    const grid=el('div',undefined,'rx-iron-goal-grid');
    for(const f of core.TARGET_FIELDS){
      const lab=el('label',TARGET_LABELS[f],'rx-iron-field');
      const input=el('input');input.type='number';input.inputMode='numeric';input.min='0';
      input.max=f==='kcal'?'20000':'2000';input.step='1';
      input.value=nutrition.targets[kind][f]===null?'':String(nutrition.targets[kind][f]);
      input.setAttribute('aria-label',label+' — '+TARGET_LABELS[f]);
      inputs[kind][f]=input;
      lab.append(input);grid.append(lab);
    }
    group.append(grid);
    const hint=el('p','','rx-iron-muted');
    hints[kind]=hint;group.append(hint);
    const updateHint=()=>{
      const t={};
      for(const f of core.TARGET_FIELDS)t[f]=inputs[kind][f].value===''?null:Number(inputs[kind][f].value);
      const mk=core.macroKcal(t);
      if(mk===null){hint.textContent='';return;}
      hint.textContent='Makra dávají dohromady cca '+mk+' kcal'
        +(t.kcal?' (cíl '+t.kcal+' kcal'+(Math.abs(mk-t.kcal)>Math.max(50,t.kcal*0.1)
          ?' — nesedí to o víc než 10 %, zkontroluj hodnoty':'')+')':'')
        +'.';
    };
    for(const f of core.TARGET_FIELDS)inputs[kind][f].oninput=updateHint;
    updateHint();
    goalsBox.append(group);
  }
  const goalActions=el('div',undefined,'rx-iron-actions');
  goalActions.append(
    btn('Uložit cíle',()=>{
      const parsed={};
      for(const kind of ['training','rest']){
        parsed[kind]={};
        for(const f of core.TARGET_FIELDS){
          const raw=inputs[kind][f].value.trim();
          if(raw===''){parsed[kind][f]=null;continue;}
          const v=Number(raw.replace(',','.'));
          const max=f==='kcal'?20000:2000;
          if(!Number.isFinite(v)||v<=0||v>max){
            say('Neplatná hodnota: '+(kind==='training'?'tréninkový':'volný')+' den, '
              +TARGET_LABELS[f]+' musí být 1–'+max+'. Nic se neuložilo.',true);
            inputs[kind][f].focus();return;
          }
          parsed[kind][f]=Math.round(v);
        }
      }
      commit(S2=>{core.setTargets(S2,'training',parsed.training,iso);core.setTargets(S2,'rest',parsed.rest,iso);});
      drawNutrition();say('Cíle uložené. Dnešní cíl nahoře už ukazuje nové hodnoty.');
    },'rx-iron-btn rx-iron-primary'),
    btn('Zkopírovat tréninkový → volný',()=>{
      for(const f of core.TARGET_FIELDS){
        inputs.rest[f].value=inputs.training[f].value;
        inputs.rest[f].dispatchEvent(new Event('input'));
      }
      say('Hodnoty zkopírované do volného dne — ulož je tlačítkem Uložit cíle.');
    }),
  );
  goalsBox.append(goalActions);
  body.append(goalsBox);

  /* Protokol suplementů: seznam, odškrtnutí na dnešek (další den
   * se samo resetuje), přidání/úprava/smazání. */
  const supBox=section('Protokol suplementů',
    'Co, kolik a kdy. Odškrtnutí platí pro dnešek a další den se samo resetuje — historie se nehromadí.');
  const takenIds=new Set(nutrition.taken.ids);
  if(!nutrition.supplements.length){
    supBox.append(el('p','Zatím žádný suplement. Přidej první níže — třeba název, dávku a čas.','rx-iron-muted'));
  }
  for(const item of nutrition.supplements){
    const row=el('div',undefined,'rx-iron-sup-row'+(takenIds.has(item.id)?' is-taken':''));
    const check=btn((takenIds.has(item.id)?'✓ ':'○ ')+item.name,()=>{
      commit(S2=>core.toggleSupplementTaken(S2,item.id,iso));
      drawNutrition();
      say(item.name+(takenIds.has(item.id)?' — odškrtnutí zrušeno.':' — odškrtnuto na dnešek.'));
    },'rx-iron-btn rx-iron-sup-check');
    check.setAttribute('aria-pressed',String(takenIds.has(item.id)));
    check.setAttribute('aria-label',(takenIds.has(item.id)?'Zrušit odškrtnutí: ':'Odškrtnout na dnešek: ')+item.name);
    const meta=[item.dose,item.when].filter(Boolean).join(' · ');
    const texts=el('div',undefined,'rx-iron-sup-texts');
    texts.append(check);
    if(meta)texts.append(el('span',meta,'rx-iron-muted'));
    row.append(texts,
      btn('Upravit',()=>{editingId=item.id;drawNutrition();},'rx-iron-btn rx-iron-small'),
      btn('Smazat',()=>{
        if(!confirm('Smazat suplement „'+item.name+'“ z protokolu?'))return;
        if(editingId===item.id)editingId=null;
        commit(S2=>core.removeSupplement(S2,item.id,iso));
        drawNutrition();say('Suplement '+item.name+' smazán.');
      },'rx-iron-btn rx-iron-small rx-iron-ghost'),
    );
    supBox.append(row);
  }
  const editing=nutrition.supplements.find(s=>s.id===editingId)||null;
  const form=el('div',undefined,'rx-iron-sup-form');
  form.append(el('h3',editing?'Upravit suplement':'Přidat suplement','rx-iron-subhead'));
  const field=(label,value,max,placeholder)=>{
    const lab=el('label',label,'rx-iron-field');
    const input=el('input');input.type='text';input.maxLength=max;input.value=value||'';
    input.placeholder=placeholder;input.setAttribute('aria-label',label);
    lab.append(input);form.append(lab);return input;
  };
  const nameInput=field('Název',editing?.name,60,'např. Kreatin');
  const doseInput=field('Kolik',editing?.dose,40,'např. 5 g');
  const whenInput=field('Kdy',editing?.when,60,'např. ráno / po tréninku');
  const formActions=el('div',undefined,'rx-iron-actions');
  formActions.append(btn(editing?'Uložit úpravu':'Přidat do protokolu',()=>{
    const item={id:editing?.id,name:nameInput.value,dose:doseInput.value,when:whenInput.value};
    let result=null;
    commit(S2=>{result=core.upsertSupplement(S2,item,iso,()=> 'sup-'+Date.now().toString(36));});
    if(!result?.ok){say(result?.error||'Suplement se nepodařilo uložit.',true);nameInput.focus();return;}
    editingId=null;drawNutrition();
    say('Suplement '+result.item.name+(editing?' upraven.':' přidán do protokolu.'));
  },'rx-iron-btn rx-iron-primary'));
  if(editing)formActions.append(btn('Zrušit úpravu',()=>{editingId=null;drawNutrition();},'rx-iron-btn rx-iron-ghost'));
  form.append(formActions);
  supBox.append(form);
  body.append(supBox);
}

function closeNutrition(){
  document.querySelectorAll('.rx-iron-overlay').forEach(n=>n.remove());
  overlay=body=notice=null;editingId=null;
  document.body.style.overflow=oldOverflow||'';
  previous?.focus?.();
}
function openNutrition(){
  if(overlay&&overlay.isConnected)return;
  document.querySelectorAll('.rx-iron-overlay').forEach(n=>n.remove());
  overlay=body=notice=null;editingId=null;
  previous=document.activeElement;oldOverflow=document.body.style.overflow;
  overlay=el('div',undefined,'rx-iron-overlay');
  const dialog=el('section',undefined,'rx-iron-panel');
  dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Výživa');
  const header=el('header',undefined,'rx-iron-header');
  const title=el('div');title.append(el('p','REPAPEX / VÝŽIVA','rx-iron-eyebrow'),el('h1','Výživa'));
  const exit=btn('Zavřít',closeNutrition);header.append(title,exit);
  notice=el('p','','rx-iron-notice');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
  body=el('div',undefined,'rx-iron-body');
  body.append(el('p','Načítám…','rx-iron-muted'));
  dialog.append(header,notice,body);overlay.append(dialog);
  overlay.onclick=e=>{if(e.target===overlay)closeNutrition();};
  overlay.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();closeNutrition();return;}
    if(e.key==='Tab'){
      const nodes=[...dialog.querySelectorAll('button,input,select,summary')].filter(n=>!n.disabled&&n.getClientRects().length);
      if(!nodes.length)return;
      const first=nodes[0],last=nodes[nodes.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  };
  document.body.append(overlay);document.body.style.overflow='hidden';
  drawNutrition();exit.focus();
}

/* ---------------- Balíček 4: obrázek tréninku ---------------- */

const CARD={bg:'#0b0d10',card:'#16191f',border:'#262c35',text:'#f5f7fa',muted:'#a7b0bc',lime:'#c6f135'};
function roundRectPath(ctx,x,y,w,h,r){
  if(typeof ctx.roundRect==='function'){ctx.beginPath();ctx.roundRect(x,y,w,h,r);return;}
  ctx.beginPath();ctx.rect(x,y,w,h);
}
async function shareWorkoutImage(workout){
  let core;
  try{core=await ensureCore();}catch(e){toast(e.message,true);return;}
  const S=state();
  const lib=exerciseLibrary(S);
  const nameOf=entry=>{
    const ex=lib.find(x=>x.id===entry.id);
    return ex?(displayName(ex)||ex.n||entry.id):(entry.target?.name||entry.id||'Cvik');
  };
  const model=core.workoutShareModel(workout,{nameOf,unit:S.unit});
  if(!model.lines.length){toast('Trénink nemá dokončené pracovní série, obrázek by byl prázdný.',true);return;}

  const W=1080,PAD=64,INNER=W-PAD*2;
  const measureCanvas=document.createElement('canvas');
  const mctx=measureCanvas.getContext('2d');
  const font=(weight,size)=>weight+' '+size+'px -apple-system,"Segoe UI",Roboto,sans-serif';
  const wrap=(text,f,maxWidth)=>{mctx.font=f;return core.wrapText(text,t=>mctx.measureText(t).width,maxWidth);};
  const titleLines=wrap(model.title,font('700',64),INNER);
  const dateLabel=model.dateIso
    ?new Date(model.dateIso+'T12:00:00').toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
    :'';
  const stats=[model.totalSets+' sérií',model.totalReps+' opakování',
    model.tonnage>0?'tonáž '+model.tonnage.toLocaleString('cs-CZ')+' '+model.unit:null,
    model.durationMin?model.durationMin+' min':null].filter(Boolean).join('  ·  ');
  const rows=model.lines.map(line=>({
    nameLines:wrap(line.name,font('700',40),INNER-48),
    setLines:wrap(line.setsText,font('400',34),INNER-48),
  }));
  const headerH=PAD+44+titleLines.length*76+52+36;
  const rowsH=rows.reduce((sum,r)=>sum+r.nameLines.length*50+r.setLines.length*46+44+18,0);
  const H=headerH+rowsH+PAD+8;

  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=CARD.bg;ctx.fillRect(0,0,W,H);
  let y=PAD;
  ctx.fillStyle=CARD.lime;ctx.font=font('700',30);
  ctx.fillText('REPAPEX COACH',PAD,y+30);y+=44;
  ctx.fillStyle=CARD.text;ctx.font=font('700',64);
  for(const line of titleLines){y+=76;ctx.fillText(line,PAD,y-12);}
  ctx.fillStyle=CARD.muted;ctx.font=font('400',34);
  y+=52;ctx.fillText([dateLabel,stats].filter(Boolean).join('  ·  '),PAD,y-8);
  y+=20;ctx.fillStyle=CARD.lime;ctx.fillRect(PAD,y,120,8);y+=36;
  for(const row of rows){
    const rowH=row.nameLines.length*50+row.setLines.length*46+44;
    roundRectPath(ctx,PAD,y,INNER,rowH,24);
    ctx.fillStyle=CARD.card;ctx.fill();
    ctx.strokeStyle=CARD.border;ctx.lineWidth=2;ctx.stroke();
    let ry=y+22;
    ctx.fillStyle=CARD.text;ctx.font=font('700',40);
    for(const line of row.nameLines){ry+=50;ctx.fillText(line,PAD+24,ry-10);}
    ctx.fillStyle=CARD.muted;ctx.font=font('400',34);
    for(const line of row.setLines){ry+=46;ctx.fillText(line,PAD+24,ry-10);}
    y+=rowH+18;
  }
  const blob=await canvasBlob(canvas,'image/png');
  if(!blob){toast('Obrázek se nepodařilo vytvořit.',true);return;}
  const file=new File([blob],model.filename,{type:'image/png'});
  const how=await shareOrDownload(file,model.title);
  toast(how==='aborted'?'Sdílení obrázku bylo zrušeno.'
    :how==='shared'?'Obrázek tréninku předán ke sdílení ('+model.filename+').'
    :'Obrázek tréninku se stahuje ('+model.filename+').');
}

/* ---------------- Balíček 4: plán jako PDF / HTML ---------------- */

function planLineOf(){
  const programs=globalThis.OpenGymProgramsCore;
  return programs?.compactLine1?(ex)=>programs.compactLine1(ex,ex.sets):null;
}
async function exportPlanHtml(plan){
  let core;
  try{core=await ensureCore();}catch(e){toast(e.message,true);return;}
  const model=core.planPrintModel(plan,{lineOf:planLineOf()});
  const html=core.planPrintHtml(plan,{lineOf:planLineOf()});
  const file=new File([html],model.filenameBase+'.html',{type:'text/html'});
  const how=await shareOrDownload(file,model.title);
  toast(how==='aborted'?'Export byl zrušen.'
    :'Tisknutelný export '+(how==='shared'?'předán ke sdílení':'se stahuje')
    +' ('+model.filenameBase+'.html) — otevři ho v prohlížeči a dej Tisk / Uložit jako PDF.');
}

/* Stránky A4 na canvas (1240×1754, cca 150 dpi), bílé pozadí,
 * grafitový text, limetkový akcent. Text není v PDF vybíratelný —
 * proto vedle toho existuje i tisknutelný HTML export. */
const PAGE={w:1240,h:1754,margin:90};
const LINE_STYLE={
  title:{size:56,weight:'700',color:'#16191f',leading:68,before:0},
  meta:{size:30,weight:'400',color:'#4b5563',leading:40,before:6},
  h1:{size:44,weight:'700',color:'#16191f',leading:56,before:44,rule:true},
  h2:{size:37,weight:'700',color:'#3f660b',leading:48,before:30},
  body:{size:32,weight:'400',color:'#16191f',leading:44,before:4},
  note:{size:30,weight:'400',color:'#4b5563',leading:42,before:10},
};
async function exportPlanPdf(plan){
  let core;
  try{core=await ensureCore();}catch(e){toast(e.message,true);return;}
  const model=core.planPrintModel(plan,{lineOf:planLineOf()});
  if(!model.weeks.length){toast('Plán nemá žádné tréninky k exportu.',true);return;}
  toast('Generuji PDF plánu…');
  const font=(weight,size)=>weight+' '+size+'px -apple-system,"Segoe UI",Roboto,sans-serif';
  const measureCanvas=document.createElement('canvas');
  const mctx=measureCanvas.getContext('2d');
  const maxWidth=PAGE.w-PAGE.margin*2;
  const wrapped=[];
  for(const line of core.planTextLines(model)){
    const style=LINE_STYLE[line.kind]||LINE_STYLE.body;
    mctx.font=font(style.weight,style.size);
    const parts=core.wrapText(line.text,t=>mctx.measureText(t).width,maxWidth);
    parts.forEach((text,i)=>wrapped.push({text,kind:line.kind,style,first:i===0}));
  }
  // Stránkování: nadpis nesmí zůstat sám na konci stránky.
  const usable=PAGE.h-PAGE.margin*2-56;
  const pages=[];let page=[],used=0;
  const heightOf=item=>(item.first?item.style.before:0)+item.style.leading+(item.style.rule&&item.first?18:0);
  wrapped.forEach((item,idx)=>{
    let need=heightOf(item);
    const next=wrapped[idx+1];
    if((item.kind==='h1'||item.kind==='h2')&&next)need+=heightOf(next);
    if(page.length&&used+need>usable){pages.push(page);page=[];used=0;}
    page.push(item);used+=heightOf(item);
  });
  if(page.length)pages.push(page);

  const jpegPages=[];
  for(let p=0;p<pages.length;p++){
    const canvas=document.createElement('canvas');canvas.width=PAGE.w;canvas.height=PAGE.h;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,PAGE.w,PAGE.h);
    let y=PAGE.margin;
    for(const item of pages[p]){
      if(item.first)y+=item.style.before;
      y+=item.style.leading;
      ctx.fillStyle=item.style.color;
      ctx.font=font(item.style.weight,item.style.size);
      ctx.fillText(item.text,PAGE.margin,y-item.style.size*0.28);
      if(item.style.rule&&item.first){
        ctx.fillStyle=CARD.lime;ctx.fillRect(PAGE.margin,y+8,140,7);y+=18;
      }
    }
    ctx.fillStyle='#4b5563';ctx.font=font('400',26);
    ctx.fillText(model.title,PAGE.margin,PAGE.h-52);
    const pageLabel='strana '+(p+1)+' / '+pages.length;
    ctx.fillText(pageLabel,PAGE.w-PAGE.margin-ctx.measureText(pageLabel).width,PAGE.h-52);
    const blob=await canvasBlob(canvas,'image/jpeg',0.85);
    if(!blob){toast('PDF se nepodařilo vygenerovat (stránka '+(p+1)+').',true);return;}
    jpegPages.push({bytes:new Uint8Array(await blob.arrayBuffer()),width:PAGE.w,height:PAGE.h});
    await new Promise(r=>requestAnimationFrame(r));
  }
  let pdfBytes;
  try{pdfBytes=core.buildPdfFromJpegs(jpegPages);}
  catch(e){toast('PDF se nepodařilo sestavit: '+e.message,true);return;}
  const file=new File([pdfBytes],model.filenameBase+'.pdf',{type:'application/pdf'});
  const how=await shareOrDownload(file,model.title);
  const sizeKb=Math.round(pdfBytes.length/1024);
  toast(how==='aborted'?'Export PDF byl zrušen.'
    :'PDF plánu '+(how==='shared'?'předáno ke sdílení':'se stahuje')
    +' ('+model.filenameBase+'.pdf, '+pages.length+' stran, '+sizeKb+' kB).');
}

try{
  window.RepApexIron={openNutrition,closeNutrition,shareWorkoutImage,exportPlanPdf,exportPlanHtml};
}catch{/* vrstva nesmí blokovat start aplikace */}
export{openNutrition,closeNutrition,shareWorkoutImage,exportPlanPdf,exportPlanHtml};
