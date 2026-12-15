// This edition ships static exercise pictures only. Personal recordings are untouched.
import {g as setPrefs,l as mediaState,m as subscribe} from './assets/exercise-history-WLCKrkIy.js';
import {X as translate} from './assets/exercises-CVUJgN8u.js';
let enforcing=false,frame=0;
function enforce(){if(enforcing)return;const p=mediaState().prefs;if(p.choice==='still'&&p.wifiOnly===true)return;enforcing=true;try{setPrefs({choice:'still',wifiOnly:true});}finally{enforcing=false;}}
function sync(){frame=0;enforce();const title=translate('Animation quality');for(const text of document.querySelectorAll('#root .lrow-t')){if(text.textContent!==title)continue;const row=text.closest('.lrow');if(!row)continue;row.hidden=true;row.style.setProperty('display','none','important');let note=row.nextElementSibling;if(!note?.matches('[data-og-static-media]')){note=document.createElement('div');note.className='lrow';note.dataset.ogStaticMedia='1';const copy=document.createElement('span');copy.className='lrow-m';const label=document.createElement('span');label.className='lrow-t';label.textContent='Ukázky cviků';const value=document.createElement('span');value.className='lrow-s';value.textContent='Pouze statické obrázky · bez videí a stahování animací';copy.append(label,value);note.append(copy);row.after(note);}}}
function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
enforce();subscribe(()=>{enforce();schedule();});window.RepApexDomObserver?.subscribe(schedule,{when:()=>!!document.querySelector('#root [data-path="/settings"]')});window.addEventListener('hashchange',schedule);schedule();
window.OpenGymStaticMedia={enforce,mode:'still'};
