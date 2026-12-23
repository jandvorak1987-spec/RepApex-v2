/* Balíček D: jeden sdílený MutationObserver pro všechny vrstvy
 * (dřív devět pozorovatelů na celém dokumentu, každý skenoval DOM při
 * každé mutaci). Vrstvy se přihlásí přes
 *   window.RepApexDomObserver.subscribe(fn, { when, attributes })
 * - fn(mutations) se zavolá jen když when() vrátí true (podmínka
 *   obrazovky: vrstva mimo svou obrazovku DOM vůbec neskenuje),
 * - attributes:true dostává i mutace atributů class/aria-checked
 *   (potřebuje jen HUD), ostatní jen childList.
 * Načítá se v index.html před vrstvami. Závislosti vrstev na
 * hashovaných chuncích bundlu: audit/bundle-dependencies.md.
 *
 * Oprava zaseknutí při startu (v1.4.69): mutace UVNITŘ vlastních
 * kořenů vrstev (panel kouče, palcová lišta, hint, karty na domově,
 * overlaye) se odběratelům nedoručují. Render vrstvy, který přepíše
 * vlastní innerHTML/replaceChildren, tak nemůže přes observer
 * vyvolat další render sebe sama — zpětnovazební smyčka
 * observer → render → mutace → observer, která při aktivním
 * tréninku zahltila hlavní vlákno hned po spuštění, je přerušená
 * na úrovni observeru, ne jen pojistkami v jednotlivých renderech.
 * Vložení/odebrání vlastního kořene do DOM bundlu (target je prvek
 * bundlu) se dál doručuje, takže vrstvy pořád vidí změny obrazovky.
 * Doručení se navíc slučuje do jednoho na snímek (rAF). */
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  if (window.RepApexDomObserver) return;
  var OWN_SELECTOR = [
    '[id^="repapex-"]', '[id^="rx-"]', '[id^="oga-"]', '[id^="ogp-"]',
    '[id^="ogx-"]', '[id^="ox-"]', '[id^="rg-"]', '[id^="rc-"]',
    '.rx-thumbbar', '.rx-rest-dim', '.rx-inline-coach', '.rx-set-ctx',
    '.rc-hint', '.oga-today-card', '.oga-home-cards',     '.oga-overlay', '.ogp-overlay', '.ogp-appearance-overlay',
    '.th-overlay', '.rc-overlay', '.rg-overlay', '.ox-overlay',
    '.oga-alternatives', '#training-hub-launch',
    // Revize výkonu: overlaye vrstev, které v seznamu chyběly — jejich
    // vnitřní mutace (psaní v AI analýze, import, vlastní double
    // progrese, editor plánu) se doručovaly všem odběratelům a budily
    // rendery cizích vrstev.
    '.ai-overlay', '.hybrid-overlay', '.og-double-overlay',
    '.ogp-editor-overlay', '.ogp-pdf-overlay', '.ogp-dialog-overlay',
    '.oga-swap-undo',
  ].join(',');
  function isOwnMutation(m) {
    var t = m && m.target;
    if (!t || t.nodeType !== 1 || typeof t.closest !== 'function') return false;
    try { return !!t.closest(OWN_SELECTOR); } catch (e) { return false; }
  }
  /* classList.add() třídy, která už tam je, vyvolá mutaci, i když se nic nezměnilo.
   * HUD tak při každém překreslení budil sám sebe (~30× za sekundu i v klidu). */
  function isNoopAttribute(m) {
    return !!m && m.type === 'attributes' && !!m.target && typeof m.target.getAttribute === 'function'
      && m.oldValue === m.target.getAttribute(m.attributeName);
  }
  var subscribers = new Set();
  var queued = [];
  var frameQueued = false;
  function deliver() {
    frameQueued = false;
    var mutations = queued;
    queued = [];
    if (!mutations.length) return;
    var hasChildList = false, hasAttributes = false;
    for (var i = 0; i < mutations.length; i++) {
      if (mutations[i].type === 'childList') hasChildList = true;
      else if (mutations[i].type === 'attributes') hasAttributes = true;
    }
    subscribers.forEach(function (sub) {
      if (!hasChildList && !(hasAttributes && sub.attributes)) return;
      try {
        if (sub.when && !sub.when()) return;
        sub.fn(mutations);
      } catch (e) { /* jedna vrstva nesmí shodit ostatní */ }
    });
  }
  var observer = new MutationObserver(function (mutations) {
    var relevant = false;
    for (var i = 0; i < mutations.length; i++) {
      if (!isNoopAttribute(mutations[i]) && !isOwnMutation(mutations[i])) { queued.push(mutations[i]); relevant = true; }
    }
    // Strop fronty: doručení běží přes rAF, který se na skryté/zamčené
    // obrazovce pozastaví, zatímco časovače dál mutují DOM. Bez stropu
    // fronta (a s ní odkazy na uzly) roste neomezeně a po návratu se
    // skenuje celá. Odběratelé používají jen příznaky typů mutací,
    // takže stačí zachovat po jednom zástupci childList/attributes.
    if (queued.length > 512) {
      var keepChild = null, keepAttr = null;
      for (var j = queued.length - 1; j >= 0 && (!keepChild || !keepAttr); j--) {
        if (!keepChild && queued[j].type === 'childList') keepChild = queued[j];
        else if (!keepAttr && queued[j].type === 'attributes') keepAttr = queued[j];
      }
      queued = [keepChild, keepAttr].filter(Boolean);
    }
    if (!relevant || frameQueued) return;
    frameQueued = true;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(deliver);
    else setTimeout(deliver, 16);
  });
  var started = false;
  function start() {
    if (started) return;
    started = true;
    try {
      observer.observe(document.documentElement, {
        childList: true, subtree: true,
        attributes: true, attributeOldValue: true, attributeFilter: ['aria-checked', 'class'],
      });
    } catch (e) { /* observer nesmí zablokovat start aplikace */ }
  }
  function subscribe(fn, opts) {
    opts = opts || {};
    var sub = { fn: fn, when: opts.when || null, attributes: !!opts.attributes };
    subscribers.add(sub);
    start();
    return function unsubscribe() { subscribers.delete(sub); };
  }
  window.RepApexDomObserver = {
    subscribe: subscribe,
    subscriberCount: function () { return subscribers.size; },
    _internals: { isOwnMutation: isOwnMutation, isNoopAttribute: isNoopAttribute, OWN_SELECTOR: OWN_SELECTOR },
  };
})();
