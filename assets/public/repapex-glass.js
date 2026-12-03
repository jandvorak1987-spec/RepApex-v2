/* Presentation preferences only; no training data or progression changes. */
(function(root){
'use strict';
const keys={enabled:'repapex.glass.enabled',reducedMotion:'repapex.glass.reducedMotion'};
const media=typeof root.matchMedia==='function'?root.matchMedia('(prefers-reduced-motion: reduce)'):null;
const read=(key,fallback)=>{try{const v=root.localStorage.getItem(key);return v==='true'?true:v==='false'?false:fallback;}catch{return fallback;}};
const preferences={enabled:read(keys.enabled,true),reducedMotion:read(keys.reducedMotion,false)};
const supported=()=>!!root.CSS?.supports?.('backdrop-filter','blur(1px)')||!!root.CSS?.supports?.('-webkit-backdrop-filter','blur(1px)');
function getSettings(){return Object.freeze({...preferences,systemReducedMotion:!!media?.matches,effectiveReducedMotion:preferences.reducedMotion||!!media?.matches,supported:supported()});}
function apply(){const doc=root.document?.documentElement;if(!doc)return getSettings();const values={'data-repapex-glass':preferences.enabled?'on':'off','data-repapex-motion':getSettings().effectiveReducedMotion?'reduced':'full'};for(const[k,v]of Object.entries(values))if(doc.getAttribute(k)!==v)doc.setAttribute(k,v);return getSettings();}
function emit(){const settings=apply();root.dispatchEvent(new CustomEvent('repapex-appearance-change',{detail:settings}));return settings;}
function set(key,value){if(typeof value!=='boolean')throw TypeError('Nastavení vzhledu musí být zapnuté nebo vypnuté.');preferences[key]=value;try{root.localStorage.setItem(keys[key],String(value));}catch{}return emit();}
const setEnabled=value=>set('enabled',value),setReducedMotion=value=>set('reducedMotion',value);
const listener=()=>emit();if(media?.addEventListener)media.addEventListener('change',listener);else media?.addListener?.(listener);
root.addEventListener?.('storage',e=>{if(e.key===keys.enabled||e.key===keys.reducedMotion){preferences.enabled=read(keys.enabled,true);preferences.reducedMotion=read(keys.reducedMotion,false);emit();}});
root.RepAPEXGlass=Object.freeze({getSettings,setEnabled,setReducedMotion,apply});apply();
})(typeof window!=='undefined'?window:globalThis);
