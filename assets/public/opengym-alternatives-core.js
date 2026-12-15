/* Catalog-wide, read-only name/metadata inference. Scores are sorting utilities, not measured equivalence. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OpenGymAlternativesCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-_–—]/g,' ').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const aliases={pectorals:'chest',pectoralis:'chest',quads:'quadriceps',abs:'abdominals',delts:'shoulders',deltoids:'shoulders',gluteal:'glutes',hamstring:'hamstrings',trapezius:'traps',forearm:'forearms',spine:'lower back','latissimus dorsi':'lats'};
const known=new Set(['chest','quadriceps','abdominals','shoulders','upper back','lower back','lats','biceps','triceps','hamstrings','calves','obliques','glutes','adductors','forearms','shins','levator scapulae','abductors','hip flexors','traps','serratus anterior','rhomboids','rotator cuff','neck','core']);
const muscle=v=>{const n=normalize(v),m=aliases[n]||n;return known.has(m)?m:'';};
function primary(ex){const raw=Array.isArray(ex?.primaries)&&ex.primaries.length?ex.primaries:[ex?.tg].filter(Boolean);return [...new Set(raw.map(muscle).filter(m=>m&&!Object.entries(ex?.muscleWeights||{}).some(([k,w])=>muscle(k)===m&&Number(w)===0)))];}
const bpMuscles={chest:'chest',shoulders:'shoulders',back:'upper back',legs:'quadriceps',glutes:'glutes',calves:'calves',core:'abdominals',abs:'abdominals',forearms:'forearms',neck:'neck',traps:'traps',biceps:'biceps',triceps:'triceps'};
const bpMuscle=v=>bpMuscles[normalize(v)]||'';
const muscleLabels={chest:'Prsa',shoulders:'Ramena',lats:'Široký sval zádový','upper back':'Horní záda','lower back':'Spodní záda',biceps:'Biceps',triceps:'Triceps',quadriceps:'Přední stehna',hamstrings:'Zadní stehna',glutes:'Hýždě',calves:'Lýtka',abdominals:'Břicho',obliques:'Šikmé břišní svaly',forearms:'Předloktí',traps:'Trapézy',adductors:'Vnitřní stehna',abductors:'Odtahovače kyčle','hip flexors':'Ohybače kyčle',core:'Střed těla',neck:'Krk',rhomboids:'Mezilopatkové svaly','serratus anterior':'Přední pilovitý sval','rotator cuff':'Rotátorová manžeta',shins:'Přední strana bérce','levator scapulae':'Zdvihač lopatky'};
const equipmentLabels={'leverage machine':'stroj','smith machine':'multipress',cable:'kladka',barbell:'velká činka',dumbbell:'jednoručky','body weight':'vlastní váha',kettlebell:'kettlebell',band:'guma',unknown:'vybavení neurčeno'};
const rpSafeEquipment=new Set(['leverage machine','cable','smith machine']);
const defs=[
['knee-flexion','ohýbání kolene',/leg curl|hamstring curl|nordic curl|glute ham raise|assisted prone hamstring|zakopav/],['knee-extension','natahování kolene',/leg extension|predkopav/],['calf-raise','výpony lýtek',/calf (raise|press)|calves raise|heel raise|vyp[o]?ny/],['tibialis-raise','zvedání špiček',/tibialis|toe raise/],
['hip-thrust','extenze kyčle s oporou',/hip thrust|glute bridge|glute drive|hip lift|frog pump|most.*panev/],['leg-press','tlak nohama',/leg ?press/],['squat','dřep',/\bsquat\b|drep/],['lunge','výpad',/lunge|split squat|vypad|bulharsk/],['step-up','výstup',/step up|step down/],['hinge','kyčelní předklon',/deadlift|good morning|romanian|mrtvy tah|\brdl\b|rack pull|pull through/],['hip-extension','extenze kyčle',/hip extension|glute kick ?back|kick ?back.*(glute|hip)|donkey kick|rear kick|reverse hyper/],['hip-abduction','unožení',/hip abduction|hip abductor|abductor machine|abdukce|side lying leg|clamshell|clam shell|fire hydrant|lateral walk|single leg abduction/],['hip-adduction','přinožení',/hip adduction|hip adductor|adductor machine|addukce/],['hip-flexion','flexe kyčle',/hip flexion|hip flexor|leg raise|knee raise|knee tuck|zvedani (nohou|kolen)/],
['rear-fly','zadní ramena',/reverse fly|rear (delt|deltoid)|rear lateral|reverse pec|rear.*raise|face pull|zadni (ramena|delty)|upazovani v predklonu|bent over.*(lateral|raise)|obracen.*rozpaz|protismerne.*zadni/],['lateral-raise','upažování',/lateral raise|side raise|laterals\b|upazov/],['front-raise','předpažování',/front raise|predpaz/],['upright-row','přítah k bradě',/upright row|pritah.*brad/],['vertical-press','tlak nad hlavu',/shoulders? press|shoulder pin press|overhead press|military press|arnold press|bradford.*press|\bz press\b|behind.*neck press|push press|viking press|tlak.*ramen|tlak.*nad hlav|tlaky? (na multipressu |s jednoru\w+ )?vsede(?!.*(hrudnik|lavic))|seated (dumbbell |smith )?press/],
['bicycle-flexion','střídavé přitahování kolen a rotace trupu',/air bike|bicycle crunch/],['squeeze-press','tlak se stlačováním před tělem',/svend press|squeeze press/],['muscle-up','přítah s přechodem do vzporu',/muscle up/],['trunk-hip-flexion','současné zvedání trupu a nohou',/v up|ab tuck|bottoms up|butt ups|leg and hip raise/],['chest-fly','rozpažování na prsa',/\bfly\b|\bflye\b|pec deck|cross ?over|rozpaz|strihy na klad|protismerne kladky/],['dip','tlak na bradlech',/\bdips?\b|bradlech/],['horizontal-press','tlak před tělem',/bench press|chest press|floor press|push up|pushup|benchpress|larsen press|tlak.*prsa|kliky|incline.*press|press.*incline|decline.*press|sikm.*tlak|tlak.*sikm/],['straight-arm-pull','přítah s nataženými pažemi',/pullover|pull over|straight arm.*pull/],['vertical-pull','svislý přítah',/pull ?down|pull up|chin up|shyb|stahov.*klad/],['horizontal-pull','vodorovný přítah',/\brow\b|veslov|pritah.*predklon/],
['elbow-extension','natahování lokte',/push ?down|triceps?.*extension|skull ?crusher|triceps?.*kickback|triceps?.*press|triceps?.*extenz|triceps\w* (tlaky|stahovani)|francouzsk\w* tlak|california press/],['wrist-extension','natahování zápěstí',/reverse wrist curl|wrist extension/],['wrist-curl','ohýbání zápěstí',/wrist curl|wrist flexion/],['elbow-flexion','ohýbání lokte',/\bcurl\b|biceps.*zdvih/],['forearm-rotation','rotace předloktí',/pronation|supination|wrist rotation/],['grip','úchop',/grip|finger curl|hand squeeze|hand gripper|wrist roller/],['shrug','zvedání ramen',/shrug|krceni ramen/],['shoulder-external-rotation','zevní rotace ramene',/external (shoulder )?rotation/],['shoulder-internal-rotation','vnitřní rotace ramene',/internal (shoulder )?rotation/],['scapular-motion','pohyb lopatek',/scapular|scapula|serratus|face pull/],
['trunk-extension','extenze trupu',/back extension|hyperextension|hyperextenz|superman/],['trunk-flexion','ohýbání trupu',/\bcrunch\b|sit up|situp|zkracov/],['trunk-rotation','rotace trupu',/russian twist|wood ?chop|trunk rotation|torso rotation|cable twist|seated twist|standing twist|oblique twist|half kneeling chop/],['trunk-lateral-flexion','úklon trupu',/side bend|side bent/],['anti-rotation','odpor proti rotaci',/pallof/],['plank','stabilizace trupu',/\bplank\b|body saw|ab wheel|rollerout|rollout|roll out|dead bug|bird dog|hollow hold/],['carry','nesení zátěže',/farmer|suitcase carry|loaded carry|rack carry|waiter.*carry|overhead carry|zercher carry/],['neck-flexion','flexe krku',/neck flexion|neck curl/],['neck-extension','extenze krku',/neck extension/],['neck-lateral','úklon krku',/neck side|neck lateral/]
];
// More specific families precede broad name tokens.
const gripRule=defs.splice(defs.findIndex(x=>x[0]==='grip'),1)[0];defs.push(gripRule);
const split=defs.findIndex(x=>x[0]==='lunge');defs.unshift(defs.splice(split,1)[0]);
// Czech triceps pushdown ("tricepsové stahování kladky") must win over the
// generic cable-pulldown pattern in vertical-pull.
const ee=defs.findIndex(x=>x[0]==='elbow-extension');defs.unshift(defs.splice(ee,1)[0]);
const targets={'straight-arm-pull':['lats'],'dip':['chest','triceps'],'upright-row':['shoulders'],'shrug':['traps'],'hip-extension':['glutes'],'hip-abduction':['abductors'],'hip-adduction':['adductors'],'hip-flexion':['hip flexors'],'lunge':['quadriceps'],'step-up':['quadriceps'],'trunk-extension':['lower back'],'trunk-flexion':['abdominals'],'trunk-rotation':['obliques'],'trunk-lateral-flexion':['obliques'],'horizontal-press':['chest'],'chest-fly':['chest'],'vertical-press':['shoulders'],'rear-fly':['shoulders'],'lateral-raise':['shoulders'],'front-raise':['shoulders'],'knee-flexion':['hamstrings'],'knee-extension':['quadriceps'],'calf-raise':['calves'],'elbow-flexion':['biceps'],'elbow-extension':['triceps'],'hip-thrust':['glutes'],'leg-press':['quadriceps'],'squat':['quadriceps'],'hinge':['glutes','hamstrings'],'vertical-pull':['lats'],'horizontal-pull':['upper back']};
const cache=new WeakMap();
function profile(ex,options={}){
ex=typeof ex==='string'?{n:ex,originalName:ex}:ex||{};const rawOverride=options.profiles?.[ex.id]||ex.alternativeProfile||ex.exerciseProfile||{};const override=rawOverride&&rawOverride.auto===true?{}:rawOverride;const key=JSON.stringify([ex.n,ex.name,ex.originalName,ex.eq,ex.tg,ex.primaries,ex.sm,ex.cat,ex.muscleWeights,override]);if(cache.get(ex)?.key===key)return cache.get(ex).value;
const n=normalize([ex.originalName,ex.n,ex.name].filter(Boolean).join(' '));const def=defs.find(d=>d[2].test(n));let family=override.family||ex.movementFamily||def?.[0]||null;const target=muscle(ex.tg);if(!family){if(target==='triceps'&&/kickback|lying extension|concentration extension|body up/.test(n))family='elbow-extension';else if(target==='glutes'&&/kickback|kick back|kneeling.*kick/.test(n))family='hip-extension';else if(target==='glutes'&&/butt bridge|lying lifting.*hip/.test(n))family='hip-thrust';else if(['abductors','glutes'].includes(target)&&/abduction|side kick/.test(n))family='hip-abduction';else if(['abdominals','obliques'].includes(target)&&/heel touch/.test(n))family='trunk-lateral-flexion';else if(['abdominals','obliques'].includes(target)&&/twist/.test(n))family='trunk-rotation';else if(target==='serratus anterior'&&/shoulder raise/.test(n))family='scapular-motion';}
let movementSource=override.family||ex.movementFamily?'provided-profile':def?'name-rule':family?'name-rule':null;
// Biomechanical token fallback: the movement pattern follows from the name
// token + primary muscle (e.g. "Viking press" + shoulders -> vertical
// press). The user is never asked to confirm a profile.
if(!family){const t2=target||muscle(ex.bp)||bpMuscle(ex.bp);
if(/\bpress\b|tlak/.test(n))family=t2==='shoulders'?'vertical-press':'horizontal-press';
else if(/raise|upazov|predpaz/.test(n))family=/rear|reverse|zadn/.test(n)?'rear-fly':/front|predn/.test(n)?'front-raise':'lateral-raise';
else if(/extension|extenz/.test(n))family=t2==='quadriceps'?'knee-extension':'elbow-extension';
else if(/pulldown|pull down|stahov/.test(n))family='vertical-pull';
else if(/\brow\b|veslov|pritah/.test(n))family='horizontal-pull';
else if(/curl|zdvih/.test(n))family=t2==='hamstrings'?'knee-flexion':t2==='forearms'?'wrist-curl':'elbow-flexion';
else if(/fly|rozpaz|pec deck/.test(n))family=t2==='shoulders'?'rear-fly':'chest-fly';
else if(/squat|drep/.test(n))family='squat';
else if(/deadlift|mrtvy/.test(n))family='hinge';
else if(/thrust|bridge/.test(n))family='hip-thrust';
else if(/kickback|kick back/.test(n))family=t2==='glutes'?'hip-extension':'elbow-extension';
else if(/shrug/.test(n))family='shrug';
else if(/dip|bradlech/.test(n))family='dip';
else if(/calf/.test(n))family='calf-raise';
else if(/crunch|sit up|zkracov/.test(n))family='trunk-flexion';
else if(/lunge|vypad/.test(n))family='lunge';
if(family)movementSource='token-rule';}
// Last resort: derive the pattern from the primary muscle alone so ranking
// always has a biomechanical basis instead of blocking on a profile form.
if(!family){const t2=target||muscle(ex.bp)||bpMuscle(ex.bp);const byMuscle={chest:'horizontal-press',shoulders:'vertical-press',lats:'vertical-pull','upper back':'horizontal-pull','lower back':'trunk-extension',biceps:'elbow-flexion',triceps:'elbow-extension',quadriceps:'squat',hamstrings:'hinge',glutes:'hip-thrust',calves:'calf-raise',abdominals:'trunk-flexion',obliques:'trunk-rotation',forearms:'elbow-flexion',traps:'shrug',adductors:'hip-adduction',abductors:'hip-abduction','hip flexors':'hip-flexion',core:'plank',neck:'neck-flexion',rhomboids:'horizontal-pull','serratus anterior':'scapular-motion','rotator cuff':'shoulder-external-rotation'};if(byMuscle[t2]){family=byMuscle[t2];movementSource='muscle-fallback';}}
const category=normalize(ex.cat||ex.category);let exclusion=/form ?check|how to|tutorial|technique (check|guide)|instructional|explanation|assessment|explain|anatomy|mistakes|tips|tutorial|kontrola techniky/.test(n)?'instructional':category&&!['strength','calisthenics','isometric'].includes(category)?category:/stretch|mobility|warm up|massage|foam roll|\byoga\b/.test(n)?'mobility':/\b(jump|hop|sprint|throw|catch|plyometric|burpee|explosive)\b/.test(n)?'ballistic':null;
let equipment=normalize(override.equipment||ex.eq||ex.equipment);if(['','unknown','not set','none','other'].includes(equipment)){equipment=/smith|multipress/.test(n)?'smith machine':/barbell|velk.*cink|velkou cink|\bez\b.*cink/.test(n)?'barbell':/dumbbell|jednoruck|jednorucn.*cink/.test(n)?'dumbbell':/cable|klad[ck]/.test(n)?'cable':/lever|machine|stroj|hammer strength|prime|matrix|technogym|precor|panatta/.test(n)?'leverage machine':/push ?up|pull ?up|chin ?up|kliky|shyb/.test(n)?'body weight':'unknown';}
const angle=override.angle||(/decline|sikm.*dolu/.test(n)?'decline':/incline|sikm/.test(n)?'incline':family==='horizontal-press'||family==='chest-fly'?'flat':'neutral');
const support=override.support||(/larsen|feet up/.test(n)?'bench-feet-up':/chest supported|chest support|seal row|op[o]?r.*hrud/.test(n)?'chest-supported':/exercise ball|stability ball|bosu|unstable/.test(n)?'unstable':/bent over|bentover|predklon/.test(n)?'bent-over':/\blying\b|prone|vleze|v leze/.test(n)?'lying':/\bseated\b|sed[e]?|v sede/.test(n)?'seated':/\bstanding\b|vestoje/.test(n)?'standing':/\bkneeling\b/.test(n)?'kneeling':/bench/.test(n)||family==='horizontal-press'&&['barbell','dumbbell','smith machine'].includes(equipment)?'bench':'unknown');
const laterality=override.laterality||(/single (arm|leg)|one (arm|leg)|unilateral|jednonoz|jednou rukou|jednou nohou|jednoruc\b/.test(n)?'unilateral':/alternat/.test(n)?'alternating':'bilateral');
const grip=override.grip||(/reverse grip|supinat|chin up/.test(n)?'supinated':/hammer|neutral grip|palm in|palms in|parallel grip/.test(n)?'neutral':/close grip|narrow grip/.test(n)?'close':/wide grip/.test(n)?'wide':'unspecified');
const rom=override.rom||(/\bfloor\b/.test(n)?'floor-limited':/\bpartial\b|half rep|quarter|\bboard\b/.test(n)?'partial':/deficit/.test(n)?'deficit':'unspecified');
const lineOfPull=override.lineOfPull||(/low to high/.test(n)?'low-to-high':/high to low/.test(n)?'high-to-low':family==='vertical-pull'?'vertical':family==='horizontal-pull'?'horizontal':'unspecified');
let p=override.primary?.map?.(muscle).filter(Boolean)||primary(ex);const provided=p.length>0;if(!provided&&targets[family])p=targets[family].filter(target=>!Object.entries(ex.muscleWeights||{}).some(([key,weight])=>muscle(key)===target&&Number(weight)===0));
if(!p.length){const bpM=muscle(ex.bp)||bpMuscle(ex.bp);if(bpM&&!Object.entries(ex.muscleWeights||{}).some(([key,weight])=>muscle(key)===bpM&&Number(weight)===0))p=[bpM];}
const needsProfile=!family||!p.length;const value={family,id:family,label:defs.find(x=>x[0]===family)?.[1]||family,primary:p,secondary:[...new Set((override.secondary||ex.secondaries||ex.sm||[]).map(muscle).filter(Boolean))],angle,equipment,support,laterality,unilateral:laterality!=='bilateral',grip,lineOfPull,rom,closedChain:/push ?up|pull ?up|chin ?up|kliky|shyb/.test(n),status:exclusion?'excluded':needsProfile?'unknown':'classified',exclusion,needsProfile,confidence:needsProfile?'low':movementSource==='muscle-fallback'?'derived':Object.keys(override).length?'explicit':'inferred',provenance:{movement:movementSource||'unknown',primary:provided?'provided-metadata':'family-inference',catalogMetadata:!!ex.tg},name:ex.originalName||ex.n||ex.name||'',variants:/pause|tempo|banded|chains|reverse band|guillotine|squeeze|svend|twist|hanging|balance|on ball|side pov|side view/.test(n),rawName:n};cache.set(ex,{key,value});return value;
}
function pattern(ex){const p=profile(ex);return {...p,incline:p.angle};}
function compare(source,candidate,options={}){
const a=profile(source,options),b=profile(candidate,options);const shared=a.primary.filter(x=>b.primary.includes(x)),fullPrimary=a.primary.length>0&&a.primary.length===b.primary.length&&a.primary.every(x=>b.primary.includes(x));const samePattern=!!a.family&&a.family===b.family;const differences=[];for(const k of ['family','angle','equipment','support','laterality','grip','lineOfPull','rom'])if(a[k]!==b[k])differences.push(k);
const eligible=source?.id!==candidate?.id&&!a.exclusion&&!b.exclusion&&!a.needsProfile&&!b.needsProfile;
// Rest-pause goes past failure alone: a free barbell on squat/hinge/lunge/
// press patterns can never be a "nearest" recommendation, however well it
// scores. It stays visible only under less-recommended with the reason.
const rpDanger=!!options.rpSafe&&!rpSafeEquipment.has(b.equipment);
const recommended=eligible&&!rpDanger&&samePattern&&fullPrimary&&a.angle===b.angle&&a.closedChain===b.closedChain&&a.rom===b.rom&&a.lineOfPull===b.lineOfPull&&!(a.family==='knee-flexion'&&a.support!==b.support&&[a.support,b.support].includes('seated'));
const sharedSecondary=a.secondary.filter(x=>b.secondary.includes(x)||b.primary.includes(x)).length;
let score=(samePattern?100:0)+shared.length*8+(fullPrimary?12:0)+Math.min(6,sharedSecondary*2)+(a.angle===b.angle?20:0)+(a.equipment===b.equipment?8:['barbell','dumbbell','smith machine','leverage machine'].includes(b.equipment)?4:0)+(a.support===b.support?10:0)+(a.laterality===b.laterality?6:0)+(a.grip===b.grip?6:-14)+(a.lineOfPull===b.lineOfPull?8:0)+(a.rom===b.rom?6:0)-(b.variants&&!a.variants?24:0)-(b.exclusion?200:0)-(b.needsProfile?100:0)-(a.closedChain!==b.closedChain?15:0);
// Rest-pause goes past failure without a spotter: prefer equipment that can
// be racked safely (machine/cable/Smith) and demote free-bar squat/hinge.
if(options.rpSafe){if(rpSafeEquipment.has(b.equipment))score+=18;else if(b.equipment==='dumbbell')score+=6;else if(b.equipment==='body weight')score+=2;else if(b.equipment==='barbell')score-=['squat','hinge'].includes(b.family)?30:8;}
const reasons=[[...(shared.length?shared:b.primary).map(m=>muscleLabels[m]||m),b.label,equipmentLabels[b.equipment]||b.equipment].filter(Boolean).join(' · ')];const labels={angle:'jiný sklon',equipment:'jiné vybavení',support:'jiná opora těla',laterality:'jednostranná/oboustranná varianta',grip:'jiný úchop',lineOfPull:'jiný směr tahu',rom:'jiný rozsah pohybu'};if(!samePattern)reasons.push('odlišný pohyb');if(!shared.length)reasons.push('hlavní svaly se neshodují');for(const d of differences)if(labels[d]&&d!=='family')reasons.push(labels[d]);if(options.rpSafe&&rpSafeEquipment.has(b.equipment))reasons.push('bezpečné pro rest-pause');if(rpDanger)reasons.push('nevhodné pro rest-pause bez dopomoci (jen stroj/kladka/multipress)');if(a.family==='knee-flexion'&&a.support!==b.support&&[a.support,b.support].includes('seated'))reasons.push('Poloha kyčle mění délku hamstringů; nejde o totožné provedení.');if(b.exclusion)reasons.push('Vyřazeno: '+b.exclusion);
return {id:candidate?.id,score,recommended,rpDanger,reasons,shared,pattern:b.family,sourceProfile:a,candidateProfile:b,differences};
}
function rank(source,candidates,options={}){const results=(candidates||[]).filter(x=>x&&x.id!==source?.id).map(ex=>({ex,...compare(source,ex,options)})).sort((a,b)=>Number(b.recommended)-Number(a.recommended)||b.score-a.score||String(a.ex.n||a.ex.name).localeCompare(String(b.ex.n||b.ex.name),'cs'));return options.limit?results.slice(0,options.limit):results;}
function resolve(source,catalog,options={}){
source=typeof source==='string'?{n:source,originalName:source}:source||{};
const exact=(catalog||[]).find(x=>String(x.id)===String(source?.id)&&!source?.custom);if(exact)return {status:'matched',match:exact,confidence:'high',reason:'Stejné katalogové ID.',candidates:[exact]};const a=profile(source,options);if(a.needsProfile||a.exclusion)return {status:a.needsProfile?'needsProfile':'unmatched',match:null,confidence:'low',reason:'Zdroj nemá dostatek spolehlivých údajů pro přiřazení.',candidates:[]};
const names=new Set([source.originalName,source.n,source.name].filter(Boolean).map(normalize));const pool=(catalog||[]).filter(ex=>{const b=profile(ex,options);return !b.needsProfile&&!b.exclusion&&a.family===b.family&&a.angle===b.angle&&a.equipment!=='unknown'&&a.equipment===b.equipment&&a.laterality===b.laterality&&a.grip===b.grip&&a.rom===b.rom&&a.lineOfPull===b.lineOfPull&&(a.support==='unknown'||b.support==='unknown'||a.support===b.support)&&a.primary.some(x=>b.primary.includes(x));});
const named=pool.filter(x=>[x.n,x.name,x.originalName].some(n=>n&&names.has(normalize(n))));const generic=pool.filter(x=>!profile(x,options).variants&&!/pause|tempo|isometric|v\s*\d|variation|30 degrees|wide|narrow/.test(normalize(x.n)));const matches=named.length?named:generic.length?generic:pool;
return matches.length===1?{status:'matched',match:matches[0],confidence:'high',reason:'Shodný pohyb, sklon, vybavení a známé varianty; název je normalizován.',candidates:matches}: {status:matches.length?'ambiguous':'unmatched',match:null,confidence:matches.length?'medium':'low',reason:matches.length?'Více odpovídajících variant; vyberte ručně.':'Nenalezena jednoznačná shoda.',candidates:matches};
}
function groups(ranked){
 return {close:ranked.filter(x=>x.recommended),less:ranked.filter(x=>!x.recommended&&x.shared.length&&!x.sourceProfile.needsProfile&&!x.sourceProfile.exclusion&&!x.candidateProfile.needsProfile&&!x.candidateProfile.exclusion)};
}
// Direct swap inside an active plan workout: locate the entry being replaced
// and the origin prescription it must inherit. Returns null when the bundle
// config sheet is the right path (no active plan entry / no prescription).
function directSwapTarget(S,sourceId,newId,preferredIndex){
 const a=S?.active;if(!a||a.editingWorkoutId||!Array.isArray(a.entries))return null;
 if(!sourceId||!newId||sourceId===newId)return null;
 // Repeated exercise in one workout: swap the occurrence the user opened
 // (preferredIndex captured from the picker / current entry), never just
 // the first match.
 let index=-1;
 if(Number.isInteger(preferredIndex)&&a.entries[preferredIndex]?.id===sourceId)index=preferredIndex;
 else if(Number.isInteger(a.cur)&&a.entries[a.cur]?.id===sourceId)index=a.cur;
 else index=a.entries.findIndex(e=>e&&e.id===sourceId);
 if(index<0)return null;
 const entry=a.entries[index];const routine=(S.routines||[]).find(r=>r.id===entry.rid);
 const pres=routine?.pdf?.prescriptions;if(!pres)return null;
 const originId=(entry.pdfOriginId&&entry.pdfOriginId!==newId&&pres[entry.pdfOriginId])?entry.pdfOriginId:(pres[sourceId]?sourceId:null);
 if(!originId)return null;
 return{index,originId,routineId:routine.id};
}
// True when the replaced exercise's prescription uses rest-pause, so ranking
// should prefer safely rackable equipment.
function rpSafeFor(S,sourceId,preferredIndex){
 const entries=S?.active?.entries||[];const entry=(Number.isInteger(preferredIndex)&&entries[preferredIndex]?.id===sourceId)?entries[preferredIndex]:(Number.isInteger(S?.active?.cur)&&entries[S.active.cur]?.id===sourceId)?entries[S.active.cur]:entries.find(e=>e&&e.id===sourceId);if(!entry)return false;
 const routine=(S.routines||[]).find(r=>r.id===entry.rid);const pres=routine?.pdf?.prescriptions;
 const originId=(entry.pdfOriginId&&pres?.[entry.pdfOriginId])?entry.pdfOriginId:sourceId;
 const p=pres?.[originId];
 if(p&&(p.restPause||(p.techniques||[]).some(t=>/rest[- ]?pause/i.test(String(t)))))return true;
 return (entry.sets||[]).some(s=>s&&(s.rpMini||s.intensifier?.type==='restpause'||s.pdfRole==='restpause'));
}
return {groups,normalize,muscle,primary,pattern,profile,classify:profile,compare,rank,resolve,resolveIdentity:resolve,directSwapTarget,rpSafeFor,muscleLabels,equipmentLabels,families:defs.map(([id,label])=>({id,label})),version:'catalog-3'};
});
