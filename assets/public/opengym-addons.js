// Additive controls. Native routes, workout views, cards and navigation remain untouched.
import {store} from './src/repapex-bridge.js';
import {t as ui} from './assets/useUI-DzNhKiG-.js';
import {_ as scheduledRoutineIds} from './assets/history-DWeH8PVt.js';
import {c as startRoutine, Q as openWorkoutSheet} from './assets/sheets-DObTDx8L.js';
const state=()=>store.getState().S;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,fn,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
let overlay=null,notice=null,previous=null,oldOverflow='',frame=0,syncing=false;
const route=()=>((location.hash.replace(/^#(?:!)?/,'')||location.pathname).split(/[?]/)[0]||'/home');
const canShow=()=>{const s=store.getState();return!!(s.ready&&(s.user||s.isGuest?.())&&!s.needsMobileOnboarding&&!s.permSteps&&!s.tourSandbox);};
function writeVisual(patch){const old=state().repapexVisual||{},next={glass:typeof old.glass==='boolean'?old.glass:window.RepAPEXGlass?.getSettings?.().enabled??true,reducedMotion:typeof old.reducedMotion==='boolean'?old.reducedMotion:window.RepAPEXGlass?.getSettings?.().reducedMotion??false,...patch};if(old.glass===next.glass&&old.reducedMotion===next.reducedMotion)return;store.getState().update(S=>{S.repapexVisual={...S.repapexVisual,...next};});store.getState().saveNow?.();}
function apply(){const glass=window.RepAPEXGlass;if(!glass)return;const prefs=state().repapexVisual;if(!prefs||typeof prefs!=='object')return;const current=glass.getSettings();syncing=true;try{if(typeof prefs.glass==='boolean'&&prefs.glass!==current.enabled)glass.setEnabled(prefs.glass);if(typeof prefs.reducedMotion==='boolean'&&prefs.reducedMotion!==current.reducedMotion)glass.setReducedMotion(prefs.reducedMotion);}finally{syncing=false;}}
window.addEventListener('repapex-appearance-change',event=>{if(syncing||!canShow())return;const x=event.detail;if(typeof x?.enabled==='boolean'&&typeof x?.reducedMotion==='boolean')writeVisual({glass:x.enabled,reducedMotion:x.reducedMotion});});
function close(){overlay?.remove();overlay=notice=null;document.body.style.overflow=oldOverflow;previous?.focus?.();schedule();}
function say(text){if(notice)notice.textContent=text;}
function openFeature(name){const api=name==='goals'?window.RepAPEXGoals:window.OpenGymExtendedStats;if(typeof api?.open!=='function'){say('Tato část se ještě načítá. Zkus to za okamžik.');return;}close();api.open();}
function open(){if(overlay)return;previous=document.activeElement;oldOverflow=document.body.style.overflow;overlay=el('div',undefined,'oga-overlay');const panel=el('section',undefined,'oga-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','oga-title');const header=el('header'),title=el('h2','XP, vzhled a statistiky');title.id='oga-title';const exit=button('Zavřít',close);header.append(title,exit);panel.append(header,el('p','Doplňky k vašemu původnímu rozhraní. Tréninky, kalendář a ovládání zůstávají na svých místech.','oga-muted'));
const group=el('section',undefined,'oga-settings');group.append(el('h3','Vzhled'));const values=window.RepAPEXGlass?.getSettings?.()||{enabled:true,reducedMotion:false};for(const[key,text,value]of[['glass','Průsvitný glass efekt',values.enabled],['reducedMotion','Omezit animace',values.reducedMotion]]){const label=el('label'),input=el('input');input.type='checkbox';input.checked=!!value;input.onchange=()=>{writeVisual({[key]:input.checked});apply();say('Volba vzhledu byla uložená do nastavení a bude součástí další zálohy.');};label.append(input,el('span',text));group.append(label);}group.append(el('p','Glass mění průhlednost původní navigace a záhlaví. Systémové omezení pohybu se vždy respektuje.','oga-muted'));const support=window.RepAPEXGlass?.getSettings?.();if(support&&!support.supported)group.append(el('p','Toto zařízení nepodporuje rozmazání pozadí. Ovládání zůstává dostupné s pevným podkladem.','oga-muted'));panel.append(group);
const gym=el('section',undefined,'oga-settings');gym.append(el('h3','Posilovna'));
for(const[key,text,dflt]of[['repapex_thumb_left','Palcová lišta pro levou ruku',false],['repapex_wakelock','Displej vzhůru během tréninku',true],['repapex_rest_dim','Ztlumená pauza (velký odpočet)',true],['repapex_gym_mode','Režim posilovna (větší písmo a tlačítka)',false]]){
 const label=el('label'),input=el('input');input.type='checkbox';
 try{const v=localStorage.getItem(key);input.checked=v===null?dflt:v==='1';}catch{input.checked=dflt;}
 input.onchange=()=>{try{localStorage.setItem(key,input.checked?'1':'0');}catch{}if(key==='repapex_gym_mode')document.documentElement.classList.toggle('rx-gym-mode',input.checked);say('Volba posilovny byla uložená.');};
 label.append(input,el('span',text));gym.append(label);
}
panel.append(gym);
const diag=el('section',undefined,'oga-settings');diag.append(el('h3','Upozornění na pauzu — diagnostika'));
const notif=(typeof Notification!=='undefined'&&Notification.permission)||'neznámé';
const native=!!(window.Capacitor?.isNativePlatform?.());
diag.append(el('p',`Notifikace: ${notif}. Nativní prostředí: ${native?'ano':'ne (prohlížeč)'}. Displej vzhůru (wakeLock): ${navigator.wakeLock?'podporováno':'nepodporováno'}. Vibrace: ${typeof navigator.vibrate==='function'?'podporovány':'nepodporovány'}.`,'oga-muted'));
diag.append(el('p','Přesné alarmy a výjimku z úspory baterie aplikace z webové vrstvy přečíst neumí. Na HyperOS ověř ručně: Nastavení → Aplikace → RepApex Coach → Oznámení (povolit), Baterie → Bez omezení, a v nastavení aplikace povol „Přesné alarmy / budíky a připomínky“. Pak zamkni telefon během mikro-pauzy rest-pause — upozornění má zaznít i na zamčené obrazovce.','oga-muted'));
diag.append(button('Otestovat vibraci',()=>{try{navigator.vibrate?.([80,40,80,40,180]);}catch{}say('Vibrace odeslána. Pokud telefon nezavibroval, zkontroluj oprávnění výše.');}));
panel.append(diag);
const actions=el('div',undefined,'oga-actions');actions.append(button('Cíle, XP a odemykatelné efekty',()=>openFeature('goals'),'oga-primary'),button('Rozšířené statistiky',()=>openFeature('stats')));panel.append(actions,el('p','Odměny mění pouze vzhledové detaily. Žádné původní tréninkové funkce se nezamykají.','oga-muted'));notice=el('p','','oga-notice');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');panel.append(notice);overlay.append(panel);overlay.onclick=e=>{if(e.target===overlay)close();};overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();return;}if(e.key==='Tab'){const nodes=[...panel.querySelectorAll('button,input')].filter(n=>!n.disabled&&n.getClientRects().length),first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};document.body.append(overlay);document.body.style.overflow='hidden';exit.focus();schedule();}
// Seasonal home cards (advent calendar + festive-icon offer) are removed
// completely at the user's request: hidden by class (React-safe, re-applied
// on every sync) instead of relying on the native dismiss buttons. The
// "Your year in RepAPEX" card is explicitly protected.
// seasonal-hide:start
const SEASONAL_NEEDLES=['Adventní kalendář','Advent calendar','sváteční ikonu','Christmas app icon','festive icon','vánoční čepici'];
function seasonalNeedle(text){const t=String(text||'');return SEASONAL_NEEDLES.some(n=>t.includes(n))||/Okénko \d+ na tebe čeká|Door \d+ is (still )?waiting/.test(t);}
function isSeasonalCardEl(el){if(!el)return false;if(el.getAttribute&&el.getAttribute('data-advent-home')!=null)return true;const c=el.classList;return !!(c&&(c.contains('xm-advent')||c.contains('xm-ask')));}
function isProtectedCardEl(el){if(!el)return false;if(el.getAttribute&&el.getAttribute('data-wrapped-home')!=null)return true;const c=el.classList;if(c&&c.contains('wr-home'))return true;const t=String(el.textContent||'');return t.includes('rok v RepAPEX')||t.includes('year in RepAPEX');}
function seasonalCardMatches(el){if(!el||isProtectedCardEl(el))return false;if(isSeasonalCardEl(el))return true;const t=String(el.textContent||'');return !!(el.classList&&el.classList.contains('card')&&t.length<=600&&seasonalNeedle(t));}
function seasonalCardContainer(start){let el=start;for(let depth=0;el&&depth<=6;depth++){if(isProtectedCardEl(el))return null;if(seasonalCardMatches(el))return el;if(String(el.textContent||'').length>1200)break;el=el.parentElement;}return null;}
function hideSeasonalCards(){const root=document.querySelector('#root .narrow')||document;for(const el of root.querySelectorAll('.oga-seasonal-hidden')){if(!seasonalCardMatches(el)){el.classList.remove('oga-seasonal-hidden');el.removeAttribute('data-oga-seasonal');}}const hide=el=>{if(el&&!el.classList.contains('oga-seasonal-hidden')){el.classList.add('oga-seasonal-hidden');el.setAttribute('data-oga-seasonal','hidden');}};for(const el of root.querySelectorAll('[data-advent-home],.xm-advent,.xm-ask'))hide(el);for(const el of root.querySelectorAll('.card'))hide(seasonalCardContainer(el));}
// seasonal-hide:end
// Původní AI trenér bundlu (chat /coach, /coach/setup, /coach/intake) je
// na přání uživatele skrytý: obecný chat nezná jeho plán ani styl a plete
// se s naším koučem. Skrývají se jen vstupy bundlu (tlačítko Trenér
// v hlavičce Plánu, karta a položka menu „Zeptat se trenéra“ v tréninku,
// řádek AI trenér v Nastavení vč. výsledku hledání). Náš kouč
// (repapex-coach, karta na domově, sekce v Moje tréninky), AI analýza
// Gemini (hybrid-ai) a AI režim importu zůstávají viditelné — chrání je
// třídy/id našich vrstev a text „Gemini“/„Kouč“.
// ai-coach-hide:start
const AI_COACH_LABELS=['AI trenér','AI Coach','Trenér','Coach','Zeptat se trenéra','Ask the Coach','Seznam se s trenérem','Meet the Coach'];
const AI_COACH_OWN=/^(oga|ogx|ogp|rx|th|ai)-/;
function aiCoachOwnLayer(el){for(let n=el;n;n=n.parentElement){const id=String(n.id||'');if(id==='oga-home-cards'||id==='training-hub-launch'||id.startsWith('repapex')||id.startsWith('oga-'))return true;const c=n.classList;if(c){for(const name of c){if(AI_COACH_OWN.test(name))return true;}}}return false;}
function aiCoachText(el){return String(el&&el.textContent||'').replace(/\s+/g,' ').trim();}
function isAiCoachEntryEl(el){
 if(!el||aiCoachOwnLayer(el))return false;
 if(el.getAttribute&&el.getAttribute('data-tour')==='settings-coach')return true;
 const c=el.classList;
 if(c&&c.contains('workout-coach'))return true;
 const t=aiCoachText(el);
 if(!t||t.length>140||/Gemini|Kouč/.test(t))return false;
 if(AI_COACH_LABELS.includes(t))return true;
 // Řádek nastavení / položka menu: titulek + podtitulek. Samotné
 // „Trenér“/„Coach“ jako prefix nestačí (popisky zvuků pauzy apod.).
 return AI_COACH_LABELS.filter(l=>l.includes(' ')).some(l=>t.startsWith(l+' ')&&t.length<=l.length+90);
}
function aiCoachContainer(start){
 let el=start;
 for(let depth=0;el&&depth<=4;depth++){
  if(aiCoachOwnLayer(el))return null;
  if(isAiCoachEntryEl(el))return el;
  if(aiCoachText(el).length>160)break;
  el=el.parentElement;
 }
 return null;
}
function hideNativeAiCoach(){
 const root=document.querySelector('#root')||document;
 for(const el of root.querySelectorAll('.oga-ai-coach-hidden')){
  if(!isAiCoachEntryEl(el)){el.classList.remove('oga-ai-coach-hidden');el.removeAttribute('data-oga-ai-coach');}
 }
 const hide=el=>{if(el&&!el.classList.contains('oga-ai-coach-hidden')){el.classList.add('oga-ai-coach-hidden');el.setAttribute('data-oga-ai-coach','hidden');}};
 for(const el of root.querySelectorAll('[data-tour="settings-coach"],.workout-coach'))hide(aiCoachContainer(el)||el);
 for(const el of root.querySelectorAll('button,.lrow,.sp-root-row,[role="button"],[role="menuitem"]')){
  if(isAiCoachEntryEl(el))hide(el);
 }
}
// ai-coach-hide:end
// Balíček A (v1.4.67): pravdivá verze klonu; nativní „Check for updates"
// míří na cizí GitHub (DuarteSantos8/openGym, v1.4.4) a mohl by navést na
// instalaci cizího buildu přes vlastní data - řádek se skrývá a patička
// verze se přepisuje na verzi klonu. Aktualizace jen ručně z ověřeného zdroje.
const COACH_VERSION='3.13.5';
window.RepApexCoachVersion=COACH_VERSION;
const UPDATE_TITLES=['Zkontrolovat aktualizace','Check for updates','Aktualizovat na RepAPEX','Update to RepAPEX'];
function hideNativeUpdate(){
 const host=document.querySelector('#root [data-path="/settings"]')||document.querySelector('#root');
 if(!host)return;
 for(const row of host.querySelectorAll('button,.lrow,[role="button"]')){
  const t=(row.textContent||'').trim();
  if(UPDATE_TITLES.some(x=>t.startsWith(x))&&t.length<120){row.style.display='none';row.setAttribute('aria-hidden','true');row.dataset.ogaHiddenUpdate='1';}
 }
 for(const v of host.querySelectorAll('.sp-version')){
  if(v.dataset.ogaVersion===COACH_VERSION)continue;
  v.dataset.ogaVersion=COACH_VERSION;
  const walker=document.createTreeWalker(v,NodeFilter.SHOW_TEXT);
  let node,replaced=false;
  while((node=walker.nextNode())){if(/RepAPEX v1\.4\.4|1\.4\.4/.test(node.textContent)){node.textContent=node.textContent.replace(/RepAPEX v1\.4\.4/,'RepApex Coach v'+COACH_VERSION+' (klon; aktualizace jen ručně z ověřeného zdroje)').replace(/1\.4\.4/,COACH_VERSION);replaced=true;}}
  if(!replaced)v.prepend(document.createTextNode('RepApex Coach v'+COACH_VERSION+' (klon; aktualizace jen ručně z ověřeného zdroje). '));
 }
}
// Iron revize: pořadí domova se při každém sync() explicitně srovná,
// i když React mezitím překreslil nativní karty nebo naše uzly přesunul.
// Nově vytvořené karty se proto vkládají jen do hostitele a jejich
// konečné místo určuje výhradně tahle funkce: hlavička → Co dnes? →
// kouč/cíle → nativní obsah. Záloha na domově není (jen Moje tréninky/kouč). Už správně umístěné
// uzly se nepřesouvají, aby sync nevyvolával další mutace dokola.
// home-order:start
function orderHomeCards(host,today,wrap){
 if(!host)return;
 const header=host.querySelector?.(':scope > .hdr')||null;
 let anchor=header;
 for(const node of [today,wrap]){
  if(!node)continue;
  const ref=anchor?anchor.nextSibling:host.firstChild;
  if(ref!==node)host.insertBefore(node,ref||null);
  anchor=node;
 }
}
function syncHomeOrder(home){
 if(!home)return;
 const host=document.querySelector('#root [data-path="/home"] .narrow')||document.querySelector('#root .narrow');
 if(!host)return;
 orderHomeCards(host,document.getElementById('oga-today-card'),document.getElementById('oga-home-cards'));
}
// home-order:end
// Patička bundlu je konkrétní .sp-version v nastavení. Mimo nastavení
// může zůstat v podkladové stránce a vykukovat pod domovem; tam se
// skrývá. V nastavení zůstává viditelná, protože nese přepsanou verzi
// klonu. Hlavička s textem RepAPEX se nikdy necílí.
// bundle-footer:start
function hideBundleFooter(root=document,currentRoute=route()){
 const hide=!String(currentRoute||'').startsWith('/settings');
 for(const footer of root.querySelectorAll('#root .sp-version')){
  footer.classList.toggle('oga-bundle-footer-hidden',hide);
  if(hide)footer.setAttribute('aria-hidden','true');else footer.removeAttribute('aria-hidden');
 }
}
// bundle-footer:end
// Balíček C: home karty kouče a cílů. mountCard API existovalo v obou
// vrstvách, ale nikdo ho nevolal — karty se teď montují na domov
// (pod varování o záloze), jednou, a při odchodu z domova se odmontují.
let homeCardsUnmount=null,homeCardsHost=null;
function syncHomeCards(home){
 const host=home?document.querySelector('#root [data-path="/home"] .narrow')||document.querySelector('#root .narrow'):null;
 const existing=document.getElementById('oga-home-cards');
 if(!home||!host||!canShow()){
  if(homeCardsUnmount){homeCardsUnmount.forEach(fn=>{try{fn();}catch{}});homeCardsUnmount=null;homeCardsHost=null;}
  existing?.remove();
  return;
 }
 if(existing&&existing.parentElement===host&&homeCardsHost===host){
  // API vrstev se může načíst až po nás — domontovat, co chybí.
  const missing=[];
  if(!existing.dataset.coachMounted&&typeof window.OpenGymCoach?.mountCard==='function'){missing.push(window.OpenGymCoach.mountCard(existing));existing.dataset.coachMounted='1';}
  if(!existing.dataset.goalsMounted&&typeof window.RepAPEXGoals?.mountCard==='function'){missing.push(window.RepAPEXGoals.mountCard(existing));existing.dataset.goalsMounted='1';}
  if(missing.length)homeCardsUnmount=[...(homeCardsUnmount||[]),...missing];
  return;
 }
 if(homeCardsUnmount){homeCardsUnmount.forEach(fn=>{try{fn();}catch{}});homeCardsUnmount=null;}
 existing?.remove();
 const wrap=el('div',undefined,'oga-home-cards');wrap.id='oga-home-cards';
 host.insertBefore(wrap,host.firstChild);
 homeCardsHost=host;homeCardsUnmount=[];
 if(typeof window.OpenGymCoach?.mountCard==='function'){homeCardsUnmount.push(window.OpenGymCoach.mountCard(wrap));wrap.dataset.coachMounted='1';}
 if(typeof window.RepAPEXGoals?.mountCard==='function'){homeCardsUnmount.push(window.RepAPEXGoals.mountCard(wrap));wrap.dataset.goalsMounted='1';}
}
// Balíček F: konec tréninku bez dialogu s undo vrstva bezpečně neumí —
// dokončení (progrese, historie, souhrn) vlastní bundle a jeho dialog;
// obejít ho zápisem do store by rozbilo vyhodnocení. Zůstává nativní
// cesta, viz shrnutí balíčku.
// Balíček F (v1.4.68): karta dnešního tréninku na domově. Start do
// 2 klepnutí (karta → Start), obnova rozdělaného tréninku jedním.
// Balíček L „Iron“ (v1.4.72): domov odpovídá na „co dnes?“ — hlavní
// karta dnešního tréninku (nebo dne odpočinku), týdenní přehled a jedno
// velké tlačítko startu v palcové zóně. Připravenost a návrh kouče
// s „proč“ nese karta kouče pod ní (repapex-coach.js mountCard).
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function routineMeta(r) {
  const ex = Array.isArray(r?.ex) ? r.ex : Array.isArray(r?.entries) ? r.entries : [];
  if (!ex.length) return '';
  let sets = 0;
  for (const e of ex) {
    if (Array.isArray(e?.sets)) sets += e.sets.length;
    else if (Number.isFinite(Number(e?.sets))) sets += Number(e.sets);
  }
  const parts = [`${ex.length} ${ex.length === 1 ? 'cvik' : ex.length < 5 ? 'cviky' : 'cviků'}`];
  if (sets > 0) {
    parts.push(`${sets} sérií`);
    // Hrubý odhad délky vč. pauz (~3,5 min na pracovní sérii), jen orientační.
    parts.push(`odhad ~${Math.max(15, Math.round(sets * 3.5 / 5) * 5)} min`);
  }
  return parts.join(' · ');
}
export function todayCardModel(S, scheduledIds) {
  if (S?.active && Array.isArray(S.active.entries) && S.active.entries.length) {
    const done = S.active.entries.flatMap((e) => e.sets || []).filter((s) => s.done).length;
    const total = S.active.entries.flatMap((e) => e.sets || []).length;
    return { kind: 'resume', eyebrow: 'Rozdělaný trénink', title: S.active.name || 'Pokračovat v tréninku', sub: `${done}/${total} sérií hotovo — pokračuj tam, kde jsi skončil.`, meta: '', action: 'Pokračovat v tréninku' };
  }
  const routines = S?.routines || [];
  const scheduled = (scheduledIds || []).map((id) => routines.find((r) => r.id === id)).filter(Boolean);
  if (scheduled.length) {
    const r = scheduled[0];
    const parts = String(r.name || 'Trénink').split('·').map((x) => x.trim()).filter(Boolean);
    return {
      kind: 'today', routineId: r.id, eyebrow: 'Co dnes?',
      title: `Dnes: ${parts[0] || r.name}${parts[1] ? ' · ' + parts[1] : ''}`,
      sub: scheduled.length > 1 ? `Naplánováno na dnešek, plus další ${scheduled.length - 1} sestava.` : 'Naplánováno na dnešek.',
      meta: routineMeta(r),
      action: 'Spustit trénink',
    };
  }
  if (!routines.length) {
    return { kind: 'empty-plan', eyebrow: 'Co dnes?', title: 'Zatím žádný plán', sub: 'Vyber si plán a první trénink bude na jedno klepnutí.', meta: '', action: 'Vybrat plán' };
  }
  return { kind: 'empty-today', eyebrow: 'Co dnes?', title: 'Den odpočinku', sub: 'Dnes není naplánovaný trénink. Odpočinek je součást progrese — nebo si vyber sestavu ručně.', meta: '', action: 'Vybrat sestavu ručně' };
}
// Týdenní přehled Po–Ne: uložený trénink ✓, naplánováno ●, dnes zvýrazněno.
// Čistá funkce; scheduledByIso je mapa iso -> počet naplánovaných sestav.
export function weekStripModel(S, todayIso, scheduledByIso = {}) {
  const base = new Date(todayIso + 'T12:00:00');
  const monday = new Date(base); monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  const doneDays = new Set((S?.workouts || []).map((w) => w?.d).filter(Boolean));
  const labels = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
  const days = labels.map((label, i) => {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    const iso = isoDay(d);
    return {
      iso, label, date: d.getDate(),
      done: doneDays.has(iso),
      planned: Number(scheduledByIso[iso]) > 0,
      today: iso === todayIso,
    };
  });
  return { days, doneCount: days.filter((d) => d.done).length };
}
function syncTodayCard(home) {
  const host = home ? document.querySelector('#root [data-path="/home"] .narrow') || document.querySelector('#root .narrow') : null;
  const existing = document.getElementById('oga-today-card');
  if (!home || !host || !canShow()) { existing?.remove(); return; }
  const S = state();
  const todayIso = isoDay(new Date());
  const canSchedule = !!(S && S.dayPlan && S.week && S.queue && Array.isArray(S.queue.ids));
  let ids = [];
  try { ids = canSchedule ? scheduledRoutineIds(S, todayIso) : []; } catch { ids = []; }
  let model = todayCardModel(S, ids);
  // Aktuální plán: když na dnešek nic naplánovaného není a dnes ještě
  // nebyl uložený trénink, karta doporučí další den aktuálního plánu
  // (týden podle historie). Naplánovaná sestava i rozdělaný trénink
  // mají přednost; data vestavěného plánu se dotáhnou a karta se pak
  // překreslí (sig nese planId/sessionId).
  if ((model.kind === 'empty-today' || model.kind === 'empty-plan')
      && !(S.workouts || []).some((w) => w && w.d === todayIso)) {
    try {
      const picker = pickerModelNow();
      const rec = picker && picker.current && picker.current.recommendation;
      // RepApex 3.5: tréninkové dny plánu — mimo ně je den odpočinku.
      const planDays = window.RepApexPlanDays;
      const pdays = rec && planDays ? planDays.daysOf(S, picker.current.id) : null;
      if (!planDays && (window.__rxPlanDaysTries = (window.__rxPlanDaysTries || 0) + 1) < 40) setTimeout(schedule, 300);
      if (rec && pdays && !pdays.includes(planDays.isoWd(new Date()))) {
        const nx = planDays.nextTrainingDate(S, new Date(), false);
        model = {
          kind: 'plan-rest', planId: picker.current.id, sessionId: rec.sessionId,
          eyebrow: 'Co dnes?', title: 'Den odpočinku',
          sub: 'Podle plánu dnes odpočíváš. Další trénink: ' + rec.title + (nx ? ' · ' + planDays.dayLabel(nx) : '') + '.',
          meta: '', action: 'Vybrat sestavu ručně',
        };
      } else if (rec) {
        model = {
          kind: 'plan-next', planId: picker.current.id, sessionId: rec.sessionId,
          eyebrow: 'Co dnes?', title: 'Dnes: ' + rec.title,
          sub: picker.current.title + ' · ' + rec.weekDisplay
            + (rec.newCycle ? ' · nový cyklus' : '')
            + (picker.current.pinned ? ' · připnuto ručně' : '')
            + ' — další den aktuálního plánu.',
          meta: rec.exerciseCount + ' ' + (rec.exerciseCount === 1 ? 'cvik' : rec.exerciseCount < 5 ? 'cviky' : 'cviků'),
          action: 'Spustit trénink',
        };
      }
    } catch {}
  }
  // RepApex 3.5.8: po dnešním uloženém tréninku karta netvrdí „Zatím žádný plán“ ani
  // „Dnes není naplánovaný trénink“ — ukáže, že je hotovo, a co přijde příště.
  const todayWorkouts = (S.workouts || []).filter((w) => w && w.d === todayIso);
  if (todayWorkouts.length && (model.kind === 'empty-today' || model.kind === 'empty-plan')) {
    let next = '';
    try {
      const picker = pickerModelNow();
      const rec = picker && picker.current && picker.current.recommendation;
      if (rec) {
        const nx = window.RepApexPlanDays?.nextTrainingDate?.(S, new Date(), false);
        next = 'Příště: ' + rec.title + (nx ? ' · ' + window.RepApexPlanDays.dayLabel(nx) : '') + '.';
      }
    } catch {}
    const last = todayWorkouts[todayWorkouts.length - 1];
    model = {
      kind: 'done-today', eyebrow: 'Co dnes?', title: 'Dnes máš odcvičeno',
      sub: (last.name ? last.name + ' je uložený. ' : 'Trénink je uložený. ') + (next || 'Odpočinek je součást progrese.'),
      meta: '', action: 'Zobrazit dnešní trénink',
    };
  }
  const scheduledByIso = {};
  if (canSchedule) {
    const base = new Date(todayIso + 'T12:00:00');
    const monday = new Date(base); monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday); d.setDate(monday.getDate() + i);
      try { scheduledByIso[isoDay(d)] = scheduledRoutineIds(S, isoDay(d)).length; } catch { scheduledByIso[isoDay(d)] = 0; }
    }
  }
  // RepApex 3.5: tréninkové dny aktuálního plánu jako tečky (od dneška dál).
  try {
    const cpd = window.RepApexPlanDays?.currentPlanDays(S);
    if (cpd) {
      const base = new Date(todayIso + 'T12:00:00');
      const monday = new Date(base); monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
      for (let i = 0; i < 7; i++) {
        const d = new Date(monday); d.setDate(monday.getDate() + i);
        if (isoDay(d) >= todayIso && cpd.days.includes(i + 1)) scheduledByIso[isoDay(d)] = Math.max(1, scheduledByIso[isoDay(d)] || 0);
      }
    }
  } catch {}
  const week = weekStripModel(S, todayIso, scheduledByIso);
  const sig = [model.kind, model.routineId || '', model.planId || '', model.sessionId || '', model.title, model.sub, model.meta,
    week.days.map((d) => (d.done ? '1' : d.planned ? 'p' : '0')).join(''), todayIso].join('|');
  if (existing && existing.parentElement === host && existing.dataset.sig === sig) return;
  existing?.remove();
  const card = el('section', undefined, 'oga-today-card oga-today-' + model.kind);
  card.id = 'oga-today-card'; card.dataset.sig = sig;
  card.setAttribute('aria-label', model.eyebrow + ' ' + model.title);
  const _d=new Date(); const dateLabel = new Intl.DateTimeFormat('cs-CZ',{weekday:'short'}).format(_d).replace('.','') + ' ' + _d.getDate() + '. ' + (_d.getMonth()+1) + '.';
  const eyebrow = el('p', undefined, 'oga-today-eyebrow rx-eyebrow');
  eyebrow.textContent = `${model.eyebrow} · ${dateLabel}`;
  const title = el('strong', model.title, 'oga-today-title');
  const sub = el('p', model.sub, 'oga-today-sub rx-decision');
  card.append(eyebrow, title, sub);
  if (model.meta) card.append(el('p', model.meta, 'oga-today-meta rx-num'));
  const strip = el('div', undefined, 'oga-week-strip');
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'Tento týden');
  // RepApex 3.5.5: dny jsou klepací — hotový den otevře detail tréninku,
  // ostatní dny ukážou pod pásem krátký popis (plán / volno).
  const hint = el('p', '', 'oga-week-hint rx-decision');
  hint.hidden = true;
  const firstPlanned = week.days.find((x) => x.planned && !x.done && x.iso >= todayIso);
  const dayText = (d) => {
    const dt = new Date(d.iso + 'T12:00:00');
    const when = d.today ? 'Dnes' : d.label + ' ' + dt.getDate() + '. ' + (dt.getMonth() + 1) + '.';
    if (d.planned && d.iso >= todayIso) {
      let s = when + ' · tréninkový den podle plánu';
      if (d === firstPlanned) { const n = window.RepApexToday?.nextPlanSession?.(); if (n?.title) s += ': ' + n.title; }
      return s + '.';
    }
    if (d.today) return 'Dnes zatím bez tréninku.';
    return when + (d.iso < todayIso ? ' · bez tréninku.' : ' · volno.');
  };
  for (const d of week.days) {
    const cell = el('button', undefined, 'oga-week-day' + (d.done ? ' is-done' : '') + (d.planned && !d.done ? ' is-planned' : '') + (d.today ? ' is-today' : '') + (!d.done && !d.today && d.iso < todayIso ? ' is-past' : ''));
    cell.type = 'button';
    cell.setAttribute('aria-label', `${d.label} ${d.date}.${d.done ? ' hotovo, otevřít trénink' : d.planned ? ' naplánováno' : ''}${d.today ? ' (dnes)' : ''}`);
    cell.append(el('span', d.label, 'oga-week-label'), el('span', d.done ? '✓' : d.planned ? '●' : String(d.date), 'oga-week-mark rx-num'));
    cell.addEventListener('click', () => {
      if (d.done) {
        const list = (state()?.workouts || []).filter((w) => w?.d === d.iso);
        const w = list[list.length - 1];
        if (w) { hint.hidden = true; try { openWorkoutSheet(w); return; } catch { location.hash = '/history'; return; } }
      }
      const txt = dayText(d);
      if (!hint.hidden && hint.dataset.iso === d.iso) { hint.hidden = true; return; }
      hint.textContent = txt; hint.dataset.iso = d.iso; hint.hidden = false;
    });
    strip.append(cell);
  }
  const weekHead = el('p', `Tento týden · ${week.doneCount} ${week.doneCount === 1 ? 'trénink' : week.doneCount > 1 && week.doneCount < 5 ? 'tréninky' : 'tréninků'}`, 'oga-week-head');
  card.append(weekHead, strip, hint);
  const btn = button(model.kind === 'today' || model.kind === 'resume' || model.kind === 'plan-next' ? '▶ ' + model.action : model.action, () => {
    if (model.kind === 'resume') { location.hash = '/workout'; return; }
    if (model.kind === 'today') {
      if (state().active) { location.hash = '/workout'; return; }
      try { startRoutine([model.routineId], null); } catch { window.OpenGymTrainingHub?.open?.('routines'); }
      return;
    }
    if (model.kind === 'plan-next') { startPlanSession(model.planId, model.sessionId); return; }
    if (model.kind === 'done-today') {
      const list = (state()?.workouts || []).filter((w) => w?.d === todayIso);
      const w = list[list.length - 1];
      if (w) { try { openWorkoutSheet(w); return; } catch {} }
      location.hash = '/history'; return;
    }
    // „Vybrat sestavu ručně“ / „Vybrat plán“: výběr podle aktuálního
    // plánu (primární sekce + ostatní plány); moje sestavy jsou v něm.
    openPlanPicker();
  }, 'oga-today-btn');
  card.append(btn);
  if (model.kind === 'today' || model.kind === 'plan-next') {
    card.append(button('Vybrat jiný trénink', () => openPlanPicker(), 'oga-today-alt'));
  }
  host.insertBefore(card, host.firstChild);
}
// Výběr dnešního tréninku podle aktuálního plánu (v1.4.76): domov
// „Co dnes?“ doporučí další den aktuálního plánu a „Vybrat sestavu
// ručně“ / „Vybrat jiný trénink“ otevře výběr — nahoře aktuální plán
// s dny aktuálního týdne, pod tlustým oddělovačem ostatní plány
// (importované PDF/odkaz/text i vestavěné) přes stávající katalog.
// Čistá logika je v repapex-plan-picker-core.js; start jde stejnou
// cestou jako dosud (připravená sestava, jinak prepareSession, pak
// startRoutine).
const PICKER_BUILTIN_PLANS=[['blood-and-guts-4w','Blood and Guts · Natural 40+'],['doggcrapp-dc-8w','Doggcrapp (DC Training) · Natural 40+'],['torso-appendage-arms-4w','Torso / Appendage / Arms · Natural 40+'],['heavy-duty-natural-40-6w','Heavy Duty · Natural 40+'],['protitah-40-5w','PROTITAH 40+'],['helms-40-12w','HELMS 40+'],['upper-lower-density-8w','Upper / Lower · Density 40+'],['fe-upper-lower','FE Upper/Lower · Acclimation'],['creeping-death','Creeping Death II'],['baby-groot','Baby Groot'],['intermediate-warlock','Intermediate Warlock'],['gamma-bomb','The Gamma Bomb'],['fst7-4w','FST-7 · 5denní split'],['nubret-4w','Nubret · Vysokoobjemový split'],['korte-3x3-8w','Korte 3×3 · Silový blok']]; // držet v souladu se sources v opengym-programs.js
const pickerPlanCache=new Map();
let pickerOverlay=null,pickerBody=null,pickerNotice=null,pickerPrevious=null,pickerOldOverflow='',pickerCoreTries=0;
function pickerCore(){return window.RepApexPlanPickerCore||null;}
function pickerPlans(S){
 const appearance=(S&&S.pdfPrograms&&S.pdfPrograms.appearance)||{};
 const titleOf=(id,fallback)=>appearance['plan:'+id]?.name||fallback;
 const custom=Object.values((S&&S.pdfPrograms&&S.pdfPrograms.customPlans)||{}).filter(p=>p&&p.id)
  .map(p=>({...p,title:titleOf(p.id,p.title),source:'custom'}));
 const builtin=PICKER_BUILTIN_PLANS.map(([id,title])=>{
  const loaded=pickerPlanCache.get(id);
  if(loaded&&typeof loaded==='object')return{...loaded,title:titleOf(id,title),source:'builtin',sourceType:'builtin'};
  return{id,title:titleOf(id,title),source:'builtin',sourceType:'builtin'};
 });
 return[...custom,...builtin];
}
function ensurePickerPlan(id){
 if(!id||pickerPlanCache.has(id))return;
 if(state().pdfPrograms?.customPlans?.[id])return;
 pickerPlanCache.set(id,'loading');
 fetch('./program-data/'+id+'.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();})
  .then(p=>{pickerPlanCache.set(id,p);})
  .catch(()=>{pickerPlanCache.set(id,'error');})
  .then(()=>{schedule();if(pickerOverlay)drawPlanPicker();});
}
function pickerModelNow(){
 const core=pickerCore();
 if(!core){if(pickerCoreTries++<20)setTimeout(schedule,300);return null;}
 const S=state(),plans=pickerPlans(S);
 const cur=core.currentPlan(S,plans.map(p=>p.id));
 if(cur)ensurePickerPlan(cur.planId);
 const model=core.pickerModel(S,pickerPlans(S));
 // Připnutí převážené dokončeným tréninkem z jiného plánu (nebo plán
 // mezitím smazaný) se ze stavu uklidí, ať detail plánu dál netvrdí,
 // že je plán připnutý. Po uklizení už model připnutí nenese, takže
 // se zápis neopakuje.
 if(model&&model.pinned&&!model.pinned.active&&(model.pinned.supersededByPlanId||model.pinned.unknown)){
  try{store.getState().update(T=>core.clearPinnedPlan(T));store.getState().saveNow?.();}catch{}
  model.pinned=null;
 }
 return model;
}
// RepApex 3.5: další trénink aktuálního plánu pro rekapitulaci po tréninku.
window.RepApexToday={nextPlanSession(){try{const m=pickerModelNow();const r=m&&m.current&&m.current.recommendation;return r?{planId:m.current.id,planTitle:m.current.title,title:r.title,week:r.weekDisplay,sessionId:r.sessionId,exerciseCount:r.exerciseCount}:null;}catch{return null;}},startNext(){const n=this.nextPlanSession();if(n)return startPlanSession(n.planId,n.sessionId);}};
function unpinCurrentPlan(){
 const core=pickerCore();if(!core)return;
 try{store.getState().update(T=>core.clearPinnedPlan(T));store.getState().saveNow?.();}catch{}
 pickerSay('Připnutí zrušeno. Aktuální plán se zase určuje z historie.');
 drawPlanPicker();schedule();
}
function pickerSay(text){if(pickerNotice)pickerNotice.textContent=text||'';}
function closePlanPicker(){
 pickerOverlay?.remove();pickerOverlay=pickerBody=pickerNotice=null;
 document.body.style.overflow=pickerOldOverflow;pickerPrevious?.focus?.();schedule();
}
function openPlanDetail(planId){
 closePlanPicker();
 const api=window.OpenGymPrograms;
 if(typeof api?.open!=='function'){window.OpenGymTrainingHub?.open?.('routines');return;}
 api.open();
 // Stávající cesta katalog -> detail: klepnout na kartu plánu v katalogu.
 // Když karta kvůli filtru katalogu chybí, zůstane otevřený katalog.
 requestAnimationFrame(()=>{
  const card=document.querySelector('.ogp-plan-card[data-plan-id="'+String(planId).replace(/"/g,'')+'"]');
  const btn=card&&[...card.querySelectorAll('button')].find(b=>b.textContent.trim()==='Otevřít plán');
  btn?.click();
 });
}
async function startPlanSession(planId,sessionId){
 const core=pickerCore();
 if(state().active){
  if(pickerOverlay)pickerSay('Nejprve dokonči rozpracovaný trénink. Pak můžeš vybrat další.');
  else location.hash='/workout';
  return;
 }
 try{
  let rid=core?.preparedRoutine(state(),planId,sessionId)?.id||null;
  if(!rid){
   const api=window.OpenGymPrograms;
   if(typeof api?.load!=='function'||typeof api?.prepareSession!=='function')throw Error('Plány se ještě načítají.');
   await api.load(planId);
   rid=api.prepareSession(planId,sessionId);
  }
  closePlanPicker();
  try{startRoutine([rid],null);}catch{window.OpenGymTrainingHub?.open?.('routines');return;}
  window.OpenGymPrograms?.applyRuntime?.();
 }catch(e){
  if(!pickerOverlay)openPlanPicker();
  pickerSay('Trénink se nepodařilo připravit: '+(e&&e.message?e.message:e)+' Otevři detail plánu a zkontroluj předpis.');
 }
}
function pickerPlanRow(plan){
 const row=button('',()=>openPlanDetail(plan.id),'oga-picker-plan');
 const copy=el('span',undefined,'oga-picker-plan-copy');
 copy.append(el('span',plan.title,'oga-picker-plan-title'));
 const meta=[plan.sourceLabel,plan.meta].filter(Boolean).join(' · ');
 if(meta)copy.append(el('span',meta,'oga-picker-plan-meta'));
 row.append(copy,el('span','›','oga-picker-chev'));
 row.setAttribute('aria-label','Otevřít plán '+plan.title+(meta?', '+meta:''));
 return row;
}
function drawPlanPicker(){
 if(!pickerOverlay||!pickerBody)return;
 const model=pickerModelNow();
 pickerBody.replaceChildren();
 if(!model){pickerBody.append(el('p','Výběr tréninku se ještě načítá. Zkus to za okamžik.','oga-picker-muted'));return;}
 const S=state();
 if(model.current){
  const cur=model.current,rec=cur.recommendation;
  const sec=el('section',undefined,'oga-picker-current');
  sec.setAttribute('aria-label','Aktuální plán '+cur.title);
  sec.append(el('p',cur.pinned?'Aktuální plán · připnuto ručně':'Aktuální plán','oga-picker-eyebrow'),el('h3',cur.title,'oga-picker-plan-name'));
  if(rec){
   sec.append(el('p',rec.weekDisplay+' z '+rec.totalWeeks+(rec.newCycle?' · nový cyklus':'')
    +' · další: '+rec.title,'oga-picker-week'));
   if(rec.basedOn)sec.append(el('p','Poslední dokončený: '+rec.basedOn.title
    +(rec.basedOn.date?' ('+rec.basedOn.date+')':''),'oga-picker-muted'));
   const days=el('div',undefined,'oga-picker-days');
   for(const day of rec.days){
    const row=button('',()=>startPlanSession(cur.id,day.sessionId),
     'oga-picker-day'+(day.status==='recommended'?' is-recommended':'')+(day.status==='done'?' is-done':''));
    const copy=el('span',undefined,'oga-picker-day-copy');
    copy.append(el('span',day.title,'oga-picker-day-title'));
    copy.append(el('span',day.exerciseCount+' '+(day.exerciseCount===1?'cvik':day.exerciseCount<5?'cviky':'cviků'),'oga-picker-day-meta'));
    row.append(copy);
    if(day.status==='recommended')row.append(el('span','Doporučeno','oga-picker-chip'));
    else if(day.status==='done')row.append(el('span','✓ Hotovo','oga-picker-chip is-done'));
    row.setAttribute('aria-label','Spustit trénink '+day.title+', '+rec.weekDisplay
     +(day.status==='recommended'?', doporučený další den':day.status==='done'?', už hotovo':''));
    days.append(row);
   }
   sec.append(days);
  }else if(pickerPlanCache.get(cur.id)==='error'){
   sec.append(el('p','Data aktuálního plánu se nepodařilo načíst. Otevři ho přes detail plánu níže.','oga-picker-muted'));
  }else{
   sec.append(el('p','Načítám aktuální plán…','oga-picker-muted'));
  }
  if(S.active)sec.append(el('p','Máš rozdělaný trénink — nový půjde spustit až po jeho dokončení.','oga-picker-muted'));
  sec.append(button('Otevřít detail plánu',()=>openPlanDetail(cur.id),'oga-picker-detail'));
  if(cur.pinned)sec.append(button('Odepnout aktuální plán',unpinCurrentPlan,'oga-picker-unpin'));
  pickerBody.append(sec);
  const divider=el('div',undefined,'oga-picker-divider');
  divider.setAttribute('role','separator');
  divider.setAttribute('aria-label','Ostatní plány');
  divider.append(el('span','Ostatní plány','oga-picker-divider-label'));
  pickerBody.append(divider);
 }else{
  pickerBody.append(el('h3','Všechny plány','oga-picker-plan-name'),
   el('p','Zatím nemáš aktuální plán. Vyber si plán a jeho další trénink se příště nabídne nahoře.','oga-picker-muted'));
 }
 const mine=model.others.filter(p=>p.source==='custom');
 const builtin=model.others.filter(p=>p.source==='builtin');
 if(mine.length){
  pickerBody.append(el('h4','Moje plány','oga-picker-group'));
  const list=el('div',undefined,'oga-picker-list');
  for(const p of mine)list.append(pickerPlanRow(p));
  pickerBody.append(list);
 }
 if(builtin.length){
  pickerBody.append(el('h4','Plány v aplikaci','oga-picker-group'));
  const list=el('div',undefined,'oga-picker-list');
  for(const p of builtin)list.append(pickerPlanRow(p));
  pickerBody.append(list);
 }
 if(!model.others.length)pickerBody.append(el('p','Žádné další plány tu nejsou.','oga-picker-muted'));
 pickerBody.append(button('Moje sestavy (ruční výběr)',()=>{
  closePlanPicker();window.OpenGymTrainingHub?.open?.('routines');
 },'oga-picker-routines'));
}
function openPlanPicker(){
 if(pickerOverlay)return;
 pickerPrevious=document.activeElement;pickerOldOverflow=document.body.style.overflow;
 pickerOverlay=el('div',undefined,'oga-overlay oga-picker-overlay');
 const panel=el('section',undefined,'oga-panel oga-picker-panel');
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.setAttribute('aria-labelledby','oga-picker-title');
 const header=el('header'),title=el('h2','Vybrat dnešní trénink');title.id='oga-picker-title';
 const exit=button('Zavřít',closePlanPicker);
 header.append(title,exit);
 pickerNotice=el('p','','oga-notice');pickerNotice.setAttribute('role','status');pickerNotice.setAttribute('aria-live','polite');
 pickerBody=el('div',undefined,'oga-picker-body');
 panel.append(header,pickerNotice,pickerBody);
 pickerOverlay.append(panel);
 pickerOverlay.onclick=e=>{if(e.target===pickerOverlay)closePlanPicker();};
 pickerOverlay.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();closePlanPicker();return;}
  if(e.key==='Tab'){
   const nodes=[...panel.querySelectorAll('button')].filter(n=>!n.disabled&&n.getClientRects().length);
   const first=nodes[0],last=nodes.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  }
 };
 document.body.append(pickerOverlay);document.body.style.overflow='hidden';
 drawPlanPicker();exit.focus();schedule();
}
// Balíček I: zdravotní kontrola DOM/bundle kotev při startu. Fasáda nad
// bundlem zatím není (soubory druhého agenta); aspoň hlasitě řekneme,
// která kotva chybí, místo tichého vypnutí funkce.
export function anchorHealth() {
  const checks = {
    store: typeof store?.getState === 'function',
    uiStartRest: typeof ui?.getState?.()?.startRest === 'function',
    uiSkipRest: typeof ui?.getState?.()?.skipRest === 'function',
    uiAddRest: typeof ui?.getState?.()?.addRest === 'function',
    scheduledRoutineIds: typeof scheduledRoutineIds === 'function',
    startRoutine: typeof startRoutine === 'function',
    root: !!document.querySelector('#root'),
    wakeLock: !!navigator.wakeLock?.request,
    vibrate: typeof navigator.vibrate === 'function',
  };
  const missing = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
  return { checks, missing, ok: missing.filter((k) => k !== 'wakeLock' && k !== 'vibrate').length === 0 };
}
function sync(){frame=0;const r0=route(),home0=['/','/home',''].includes(r0),settings0=r0.startsWith('/settings');
// Revize výkonu: sezónní karty žijí na domově a řádek aktualizací
// v nastavení — skenovat kvůli nim všechna tlačítka/karty při
// každém syncu (psaní v tréninku) je zbytečné. Skrývání AI trenéra
// běží dál všude (menu v tréninku, hlavička Plánu).
if(home0)try{hideSeasonalCards();}catch{}
try{hideNativeAiCoach();}catch{}
if(settings0)try{hideNativeUpdate();}catch{}
const r=r0,home=home0;document.documentElement.classList.toggle('oga-native-home',home);try{syncTodayCard(home);}catch{}try{syncHomeCards(home);}catch{}try{syncHomeOrder(home);}catch{}try{hideBundleFooter();}catch{}document.getElementById('opengym-addons-launch')?.remove();
const settingsHost=document.querySelector('#root [data-path="/settings"] .narrow'),settingsEntry=document.getElementById('opengym-glass-settings');if(settingsHost&&!settingsEntry){const entry=button('Glass efekt a odměny',open,'lrow tap oga-settings-entry');entry.id='opengym-glass-settings';entry.setAttribute('aria-label','Glass efekt a odměny');const title=el('span','Glass efekt a odměny','lrow-t'),sub=el('span','Průhlednost, animace a odemykatelný vzhled','lrow-s'),copy=el('span',undefined,'lrow-m');copy.append(title,sub);entry.replaceChildren(copy,el('span','›','oga-settings-arrow'));const search=settingsHost.querySelector('.sp-search');if(search)search.after(entry);else settingsHost.append(entry);}else if(!settingsHost&&settingsEntry)settingsEntry.remove();}
function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
function mount(){apply();try{const h=anchorHealth();if(!h.ok)console.warn('[RepApex Coach] chybí kotvy bundlu:',h.missing.join(', '));}catch{}store.subscribe((now,old)=>{if(now.S.repapexVisual!==old.S.repapexVisual)apply();
// Během tréninku sync nepotřebuje každou číslici váhy: domovské
// karty i patička se srovnají při změně trasy (hashchange) a menu
// AI trenéra přes ui.subscribe. Jinak schedule() skenoval DOM
// při každém stisku klávesnice.
if(route()!=='/workout')schedule();});ui.subscribe(schedule);for(const e of['hashchange','popstate','opengym-route-change'])window.addEventListener(e,schedule);window.RepApexDomObserver?.subscribe(schedule,{when:()=>{const r=route();return['/','/home',''].includes(r)||r.startsWith('/settings');}});schedule();}
window.OpenGymAddons={open,close,apply,todayCardModel,weekStripModel,anchorHealth,openPlanPicker,closePlanPicker,startPlanSession};window.RepApexAnchorHealth=anchorHealth;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
export{open,close,apply};
