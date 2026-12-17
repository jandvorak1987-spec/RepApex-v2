// Run before deferred native modules read animation preferences.
// Balíček D: this edition ships static pictures only (clip/ deleted)
// and Czech/English language packs only (other packs deleted), so a
// stored foreign language is coerced to Czech before the bundle reads
// it — the language picker itself offers only cs/en.
(function(){try{let old={};try{old=JSON.parse(localStorage.getItem('gym_anim_v1')||'{}')||{};}catch{}localStorage.setItem('gym_anim_v1',JSON.stringify({...old,choice:'still',wifiOnly:true}));}catch{}})();
(function(){try{
  var raw=localStorage.getItem('gym_state_v1');
  if(raw){
    // Revize výkonu: celý stav (megabajty historie/fotek) se parsuje
    // a přepisuje jen když je uložený jazyk opravdu cizí. Běžný
    // cs/en stav se pozná z hlavičky JSON bez plného parse; dřív se
    // při každém startu parsoval celý stav podruhé (po index.html)
    // a potřetí v bundlu.
    var m=raw.slice(0,8192).match(/"lang"\s*:\s*"([A-Za-z-]{2,8})"/);
    var lang=m?m[1]:null;
    if(lang===null&&raw.length<262144){try{lang=JSON.parse(raw).lang||null;}catch{}}
    if(lang&&lang!=='cs'&&lang!=='en'){
      var s=JSON.parse(raw);
      if(s&&s.lang&&s.lang!=='cs'&&s.lang!=='en'){s.lang='cs';s.langAuto=false;localStorage.setItem('gym_state_v1',JSON.stringify(s));}
    }
  }
  var d=localStorage.getItem('gym_default_lang');
  // RepApex nabízí jen češtinu a angličtinu; bez volby čeština (na anglickém telefonu angličtina)
  if(d!=='cs'&&d!=='en')localStorage.setItem('gym_default_lang',/^en\b/i.test(navigator.language||'')?'en':'cs');
}catch(e){}})();
