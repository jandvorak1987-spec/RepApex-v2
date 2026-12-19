import {store} from './src/repapex-bridge.js';
import {ensureTranslations,status as translationStatus,translateText} from './opengym-program-translations.js';
const C=globalThis.OpenGymProgramsCore,S=()=>store.getState().S;
// Každý z 13 vestavěných plánů má vlastní realistickou obálku (WebP 960x480,
// fotografický styl, anonymní kulturista v prostředí tématu plánu,
// grafit + limetkový akcent, dramatické světlo; audit/make-plan-covers2.py).
// Žádné fotografie ani podoba konkrétních trenérů a žádný čitelný text
// v obrázku — název plánu zobrazuje CSS overlay (coverTitleFor níže)
// v katalogu i detailu. SVG siluety z první verze v1.4.88 jsou pryč.
const art={'blood-and-guts-4w':'webp','doggcrapp-dc-8w':'webp','torso-appendage-arms-4w':'webp','heavy-duty-natural-40-6w':'webp','protitah-40-5w':'webp','helms-40-12w':'webp','upper-lower-density-8w':'webp','fe-upper-lower':'webp','creeping-death':'webp','baby-groot':'webp','intermediate-warlock':'webp','gamma-bomb':'webp','fst7-4w':'webp','nubret-4w':'webp','korte-3x3-8w':'webp'};
const coverTitles={'blood-and-guts-4w':'Blood and Guts','doggcrapp-dc-8w':'Doggcrapp','torso-appendage-arms-4w':'Torso / Appendage / Arms','heavy-duty-natural-40-6w':'Heavy Duty','protitah-40-5w':'PROTITAH','helms-40-12w':'HELMS 40+','upper-lower-density-8w':'Upper / Lower · Density','fe-upper-lower':'FE Upper/Lower','creeping-death':'Creeping Death II','baby-groot':'Baby Groot','intermediate-warlock':'Intermediate Warlock','gamma-bomb':'The Gamma Bomb','fst7-4w':'FST-7','nubret-4w':'Nubret','korte-3x3-8w':'Korte 3×3'};
export function coverTitleFor(type,id){const planId=type==='plan'?id:(S().routines||[]).find(r=>r.id===id)?.pdf?.planId;return coverTitles[planId]||'';}
const el=(t,text,cls)=>{const n=document.createElement(t);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b;};
const save=m=>{store.getState().update(s=>{s.pdfPrograms=m;});store.getState().saveNow?.();};
export const viewMode=()=>S().pdfPrograms?.viewMode==='catalog'?'catalog':'list';
export function viewToggle(redraw){const bar=el('div',undefined,'ogp-view-toggle');bar.setAttribute('aria-label','Zobrazení tréninků');for(const[mode,text]of[['list','Seznam'],['catalog','Katalog s obrázky']]){const b=btn(text,()=>{const m=C.metadata(S());m.viewMode=mode;save(m);redraw?.();});b.setAttribute('aria-pressed',String(viewMode()===mode));bar.append(b);}return bar;}
// Balíček G (v1.4.68): generativní obálka importovaného plánu —
// iniciály, vzor podle splitu, proužek technik (▲ top / −20 % back-off /
// ●‖●‖● rest-pause) a štítek „X týdnů · Y× týdně“. Čisté funkce.
export function coverModel(plan, routine) {
  const title = String(plan?.title || routine?.name || 'Plán').trim();
  const words = title.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean);
  const initials = (words.slice(0, 2).map((w) => w[0]).join('') || 'RP').toUpperCase();
  const weeks = Array.isArray(plan?.weeks) ? plan.weeks.length : 0;
  const sessions = (plan?.weeks || []).reduce((n, w) => n + (w.sessions || []).length, 0);
  const freq = weeks ? Math.round((sessions / weeks) * 10) / 10 : 0;
  const text = `${title} ${(plan?.weeks || []).flatMap((w) => (w.sessions || []).map((s) => s.title || '')).join(' ')}`.toLowerCase();
  const split = /push|pull|leg|tlak|tah|noh/.test(text) ? 'ppl'
    : /upper|lower|vršek|spodek|horní|dolní/.test(text) ? 'upper-lower'
    : /full|celé tělo|celotělov/.test(text) ? 'full' : 'custom';
  let top = 0, backoff = 0, rp = 0;
  for (const w of plan?.weeks || []) for (const s of w.sessions || []) for (const ex of s.exercises || []) {
    if (ex.restPause?.count > 0) rp++;
    for (const set of ex.sets || []) {
      if (set.role === 'top') top++;
      if (set.role === 'backoff') backoff++;
    }
  }
  const label = weeks ? `${weeks} ${weeks === 1 ? 'týden' : weeks < 5 ? 'týdny' : 'týdnů'}${freq ? ` · ${String(freq).replace('.', ',')}× týdně` : ''}` : 'Importovaný plán';
  return { title, initials, weeks, freq, split, top, backoff, rp, label };
}
export function generativeCoverSvg(model) {
  const m = model || coverModel(null, null);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Profesionální paleta (v1.4.76): obálka v značkové paletě — grafit
  // #0b0d10, limetková #c6f135, vzor jen limetkové/grafitové plochy. Sémantické barvy
  // technik zůstávají jen v proužku technik (▲/−20 %/●‖●‖●).
  // Obrázek nemůže číst CSS tokeny, hodnoty kopírují --rx-* z HUD.
  const pattern = {
    ppl: '<path d="M0 180 L640 60 L640 120 L0 240 Z" fill="#c6f135" opacity="0.14"/><path d="M0 240 L640 120 L640 160 L0 280 Z" fill="#f5f7fa" opacity="0.07"/>',
    'upper-lower': '<rect x="0" y="0" width="640" height="180" fill="#16191f"/><rect x="0" y="180" width="640" height="180" fill="#c6f135" opacity="0.10"/>',
    full: '<circle cx="540" cy="70" r="120" fill="#c6f135" opacity="0.14"/><circle cx="90" cy="310" r="90" fill="#f5f7fa" opacity="0.06"/>',
    custom: '<path d="M0 300 L220 120 L420 260 L640 90 L640 360 L0 360 Z" fill="#c6f135" opacity="0.12"/>',
  }[m.split] || '';
  const strip = [
    m.top ? `<tspan fill="#ffb340">▲ ${m.top}</tspan>` : '',
    m.backoff ? `<tspan fill="#a9c8e8">  −20 % ${m.backoff}</tspan>` : '',
    m.rp ? `<tspan fill="#dca6f2">  ●‖●‖● ${m.rp}</tspan>` : '',
  ].join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">`
    + '<rect width="640" height="360" fill="#0b0d10"/>' + pattern
    + `<text x="36" y="150" font-family="sans-serif" font-size="104" font-family="'Roboto Condensed','Arial Narrow',sans-serif" font-weight="800" fill="#c6f135">${esc(m.initials)}</text>`
    + `<text x="38" y="205" font-family="sans-serif" font-size="30" font-weight="700" fill="#f5f7fa">${esc(m.title.slice(0, 34))}</text>`
    + `<text x="38" y="248" font-family="sans-serif" font-size="24" fill="#a7b0bc">${esc(m.label)}</text>`
    + (strip ? `<text x="38" y="300" font-family="sans-serif" font-size="24" font-weight="700">${strip}</text>` : '')
    + '<rect x="470" y="292" width="134" height="40" rx="20" fill="#c6f135"/>'
    + '<text x="537" y="320" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#161c05">COACH</text>'
    + '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function generativeCover(type, id) {
  const routine = type === 'routine' ? (S().routines || []).find((r) => r.id === id) : null;
  const planId = type === 'plan' ? id : routine?.pdf?.planId;
  const plan = planId ? S().pdfPrograms?.customPlans?.[planId] : null;
  return generativeCoverSvg(coverModel(plan, routine));
}
function defaultCover(type,id){const planId=type==='plan'?id:(S().routines||[]).find(r=>r.id===id)?.pdf?.planId;return art[planId]?'./program-covers/'+planId+'.'+art[planId]:generativeCover(type,id);}
export function coverFor(type,id){return C.appearance(S(),type,id).cover||defaultCover(type,id);}
function setCover(image,src){image.src=src;image.classList.toggle('ogp-pdf-cover',/\.(jpg|webp)$/.test(src));}
export function cover(type,id){const image=el('img',undefined,'ogp-cover');setCover(image,coverFor(type,id));image.alt='';image.loading='lazy';image.decoding='async';return image;}
const sourceTitles={'fe-upper-lower':'FE Upper/Lower · Acclimation','creeping-death':'Creeping Death II — John Meadows','baby-groot':'Baby Groot — John Meadows','intermediate-warlock':'Intermediate Warlock — John Meadows','gamma-bomb':'The Gamma Bomb — John Meadows'};
export function titleFor(type,id,fallback){const own=C.appearance(S(),type,id).name;if(own)return own;if(type!=='routine')return fallback;const routine=(S().routines||[]).find(r=>r.id===id),pdf=routine?.pdf,sourceTitle=sourceTitles[pdf?.planId];if(!sourceTitle||routine.name!==sourceTitle+' · Týden '+pdf.week+' · '+pdf.title)return fallback;const status=translationStatus(pdf.planId);if(status==='idle')ensureTranslations(pdf.planId).then(scheduleNative,scheduleNative);if(status!=='ready')return 'Trénink z PDF · Týden '+pdf.week;return translateText(sourceTitle,pdf.planId)+' · Týden '+pdf.week+' · '+translateText(pdf.title,pdf.planId);}

let appearanceDialog;
async function resize(file){if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>10*1024*1024)throw Error('Vyber JPG, PNG nebo WebP do 10 MB.');const bitmap=await createImageBitmap(file);try{if(!bitmap.width||!bitmap.height)throw Error('Obrázek nelze přečíst.');const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;const ctx=canvas.getContext('2d'),ratio=Math.max(640/bitmap.width,360/bitmap.height),w=bitmap.width*ratio,h=bitmap.height*ratio;ctx.drawImage(bitmap,(640-w)/2,(360-h)/2,w,h);for(const quality of[.8,.65,.5,.35]){const data=canvas.toDataURL('image/jpeg',quality);if(data.length<=160000)return data;}throw Error('Obrázek nelze dostatečně zmenšit. Zkus jiný.');}finally{bitmap.close?.();}}
export function editAppearance(type,id,fallback,redraw){if(appearanceDialog)return;const oldFocus=document.activeElement,overlay=el('div',undefined,'ogp-appearance-overlay'),panel=el('section',undefined,'ogp-appearance-panel');appearanceDialog=overlay;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Název a obrázek tréninku');const old=C.appearance(S(),type,id),name=el('input'),upload=el('input'),preview=cover(type,id),notice=el('p','','ogp-notice');let selected=old.cover||'',pending=false;name.type='text';name.maxLength=100;name.value=old.name||'';name.placeholder=fallback;name.setAttribute('aria-label','Vlastní název');upload.type='file';upload.accept='image/jpeg,image/png,image/webp';upload.setAttribute('aria-label','Vlastní obrázek');const close=()=>{overlay.remove();appearanceDialog=null;oldFocus?.focus?.();};upload.onchange=async()=>{if(!upload.files?.[0])return;pending=true;notice.textContent='Zpracovávám obrázek…';try{selected=await resize(upload.files[0]);setCover(preview,selected);notice.textContent='Obrázek je připraven.';}catch(e){notice.textContent=e.message;}finally{pending=false;}};panel.append(el('h2','Název a obrázek tréninku'),el('p','Měníš pouze zobrazení. Předloha, série, váhy a historie zůstávají stejné.'),name,preview,upload,btn('Obnovit původní vzhled',()=>{name.value='';selected='';setCover(preview,defaultCover(type,id));}),notice,btn('Uložit',()=>{if(pending){notice.textContent='Počkej na dokončení obrázku.';return;}try{const m=C.setAppearance(S(),type,id,{name:name.value,cover:selected});if(type==='routine'){m.appearance[type+':'+id].sourceName=old.sourceName||fallback;store.getState().update(state=>{state.pdfPrograms=m;const routine=(state.routines||[]).find(r=>r.id===id);if(routine)routine.name=name.value.trim()||m.appearance[type+':'+id].sourceName;});store.getState().saveNow?.();}else save(m);close();redraw?.();}catch(e){notice.textContent=e.message;}}),btn('Zrušit',close));overlay.append(panel);document.body.append(overlay);overlay.onclick=e=>{if(e.target===overlay)close();};panel.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close();}if(e.key==='Tab'){const nodes=[...panel.querySelectorAll('button,input')].filter(n=>!n.disabled),first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};name.focus();}
export const appearanceButton=(type,id,fallback,redraw)=>btn('Název a obrázek',e=>{e?.stopPropagation?.();editAppearance(type,id,fallback,redraw);});
let nativeFrame=0;
export function syncNative(){nativeFrame=0;const host=document.querySelector('#root [data-path="/plan"] .narrow');if(!host)return;const rows=[...host.querySelectorAll('.plan-routine')];if(!rows.length){host.querySelector('[data-ogp-native-view]')?.remove();return;}let bar=host.querySelector('[data-ogp-native-view]');if(!bar){bar=viewToggle(syncNative);bar.dataset.ogpNativeView='1';rows[0].closest('.routine-list').before(bar);}for(const b of bar.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===(viewMode()==='catalog'?'Katalog s obrázky':'Seznam')));const container=rows[0].closest('.routine-list');container.classList.toggle('ogp-native-catalog',viewMode()==='catalog');for(const row of rows){const title=row.querySelector('.tt');if(!title)continue;const original=title.dataset.ogpOriginal||title.textContent;const routine=(S().routines||[]).find(r=>r.name===original||r.id===row.dataset.routineId);if(!routine)continue;title.dataset.ogpOriginal=original;row.dataset.routineId=routine.id;const name=titleFor('routine',routine.id,routine.name);if(title.textContent!==name)title.textContent=name;let image=row.querySelector('.ogp-cover');if(!image){image=cover('routine',routine.id);image.dataset.ogpNativeCover='1';row.prepend(image);}const src=coverFor('routine',routine.id);if(image.getAttribute('src')!==src)setCover(image,src);if(!row.parentElement.querySelector('[data-ogp-appearance]')){const edit=appearanceButton('routine',routine.id,routine.name,scheduleNative);edit.dataset.ogpAppearance='1';edit.className='ogp-native-appearance';edit.addEventListener('keydown',e=>e.stopPropagation());row.parentElement.append(edit);}}}
export function scheduleNative(){if(!nativeFrame)nativeFrame=requestAnimationFrame(syncNative);}
