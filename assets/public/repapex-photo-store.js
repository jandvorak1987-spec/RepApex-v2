/* RepApex 3 · Fotky nastavení stroje mimo hlavní stav.
 *
 * Coach 1.4.89 ukládal fotku jako data URL do S.repapexCoach.machineSetup[id].photo a ještě
 * jednou do zrcadla S.repapexCoach.machinePhoto[id]. Celý stav se při každém zápisu serializuje
 * do úložiště, takže s pár fotkami (až 120 kB každá, dvakrát) se každé uložení zpomalovalo.
 *
 * Tady jsou fotky v IndexedDB a v paměťové mapě pro synchronní čtení (photoOf v
 * repapex-features-m-core.js zůstává synchronní). Stav nese jen photoUpdatedAt.
 * Když IndexedDB není k dispozici, `available` zůstane false a jádro použije původní ukládání do stavu.
 */
(function () {
  'use strict';
  const DB = 'repapex-photos', STORE = 'photos';
  const cache = new Map();
  let db = null;

  function open() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') { reject(new Error('IndexedDB není k dispozici')); return; }
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function tx(mode, fn) {
    return new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const out = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('zápis fotky přerušen'));
    });
  }

  const api = {
    available: false,
    ready: null,
    get(id) { const v = cache.get(String(id)); return v ? v.photo : null; },
    updatedAt(id) { const v = cache.get(String(id)); return v ? v.at : null; },
    has(id) { return cache.has(String(id)); },
    totals() {
      let count = 0, chars = 0;
      for (const v of cache.values()) { count += 1; chars += v.photo.length; }
      return { count, chars };
    },
    entries() { return [...cache.entries()].map(([id, v]) => ({ id, photo: v.photo, at: v.at })); },
    /* Paměť se mění hned (UI fotku ukáže okamžitě), slib se splní po zápisu na disk. */
    put(id, photo, at) {
      const key = String(id), val = { photo, at: Number.isFinite(at) ? at : Date.now() };
      cache.set(key, val);
      return db ? tx('readwrite', (s) => s.put(val, key)) : Promise.reject(new Error('úložiště fotek není otevřené'));
    },
    del(id) {
      const key = String(id);
      const had = cache.delete(key);
      if (db) tx('readwrite', (s) => s.delete(key)).catch((e) => console.warn('RepApex: mazání fotky', e));
      return had;
    },
  };

  api.ready = open().then((d) => {
    db = d;
    return tx('readonly', (s) => {
      const req = s.openCursor();
      req.onsuccess = () => {
        const c = req.result;
        if (!c) return;
        if (c.value && typeof c.value.photo === 'string') cache.set(String(c.key), c.value);
        c.continue();
      };
      return null;
    });
  }).then(() => { api.available = true; return true; })
    .catch((e) => { console.warn('RepApex: fotky zůstávají ve stavu aplikace', e); return false; });

  globalThis.RepApexPhotoStore = api;
})();
