// Run before deferred native modules read animation preferences.
(function(){try{let old={};try{old=JSON.parse(localStorage.getItem('gym_anim_v1')||'{}')||{};}catch{}localStorage.setItem('gym_anim_v1',JSON.stringify({...old,choice:'still',wifiOnly:true}));}catch{}})();
