/*
 * RepApex v2 · Průvodce rest-pause
 * Aplikace u série typu „restpause“ odškrtne celou sérii najednou a spustí běžnou pauzu cviku.
 * Mezi bloky (bursty) ale žádný odpočet nespustí. Tenhle modul to doplňuje:
 *   hlavní série hotová → odpočet pauzy bloku (např. 15 s, nativní časovač i se zvukem/vibrací)
 *   → „Blok 1 ze 3 · 3 opak.“ → Blok hotový → další odpočet … → po posledním bloku běžná pauza cviku.
 * Opakování bloků se dají upravit přímo v kartě série (nativní řádky Blok 1–n).
 */
import { r as store } from '../assets/useStore-DndfNqgN.js';
import { t as ui } from '../assets/useUI-DzNhKiG-.js';

const seen = new Map(); // klíč série → byla hotová
let guide = null;
let el = null;
let tick = 0;

const keyOf = (aid, ei, si) => `${aid}|${ei}|${si}`;
const isRp = (s) => s && s.type === 'restpause' && Array.isArray(s.clusters) && s.clusters.length > 0;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function scan(S, initial) {
  const a = S?.active;
  if (!a || !Array.isArray(a.entries)) {
    if (guide) close();
    return;
  }
  a.entries.forEach((e, ei) => (e?.sets || []).forEach((s, si) => {
    if (!isRp(s)) return;
    const k = keyOf(a.id, ei, si);
    const was = seen.get(k);
    const now = s.done === true;
    seen.set(k, now);
    if (initial || was === undefined) return;
    if (!was && now) begin(a.id, ei, si, s);
    if (was && !now && guide && guide.key === k) close();
  }));
}

function begin(aid, ei, si, set) {
  const clusters = set.clusters.map((c) => ({ r: Number(c?.r) || 0, rest: Math.max(5, Number(c?.restSec) || 15) }));
  guide = { key: keyOf(aid, ei, si), ei, si, clusters, block: 0, phase: 'rest', normalRest: 0 };
  // Nativní pauza cviku se spouští ve stejném kroku – přečteme ji a nahradíme pauzou bloku.
  setTimeout(() => {
    if (!guide) return;
    const t = ui.getState().timer;
    guide.normalRest = Number(t?.total) || Number(store.getState().S.active?.entries?.[ei]?.target?.restSec) || 0;
    startBlockRest();
  }, 0);
}

function startBlockRest() {
  guide.phase = 'rest';
  ui.getState().startRest(guide.clusters[guide.block].rest, guide.ei, { forSet: guide.si });
  render();
}

function blockDone() {
  if (!guide) return;
  guide.block += 1;
  if (guide.block < guide.clusters.length) startBlockRest();
  else finish();
}

function finish() {
  const { normalRest, ei, si } = guide;
  close();
  if (normalRest > 0) ui.getState().startRest(normalRest, ei, { forSet: si });
}

function close() {
  guide = null;
  clearInterval(tick);
  tick = 0;
  el?.remove();
  el = null;
}

function secondsLeft() {
  const t = ui.getState().timer;
  if (!t || t.ready) return 0;
  if (t.paused) return Number(t.left) || 0;
  return Math.max(0, Math.round((Number(t.endsAt) - Date.now()) / 1000));
}

function render() {
  if (!guide) return;
  if (!el) {
    el = document.createElement('div');
    el.className = 'repapex-rp';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-rp]');
      if (!b) return;
      if (b.dataset.rp === 'done') blockDone();
      if (b.dataset.rp === 'stop') finish();
    });
    document.body.appendChild(el);
  }
  if (!tick) tick = setInterval(update, 250);
  update();
}

function update() {
  if (!guide || !el) return;
  if (guide.phase === 'rest' && secondsLeft() <= 0) guide.phase = 'go';
  const n = guide.clusters.length;
  const c = guide.clusters[guide.block];
  const name = store.getState().S.active?.entries?.[guide.ei]?.name || '';
  const html = guide.phase === 'rest'
    ? `<div class="repapex-rp-main">
         <span class="repapex-rp-big">${secondsLeft()} s</span>
         <span class="repapex-rp-txt">Rest-pause · pauza před blokem ${guide.block + 1} ze ${n}<br><b>pak ${c.r} opak. se stejnou váhou</b></span>
       </div>
       <div class="repapex-rp-actions"><button data-rp="stop" class="repapex-rp-ghost">Ukončit RP</button></div>`
    : `<div class="repapex-rp-main">
         <span class="repapex-rp-big">${c.r}×</span>
         <span class="repapex-rp-txt">Blok ${guide.block + 1} ze ${n}${name ? ' · ' + esc(name) : ''}<br><b>Teď ${c.r} opak. se stejnou váhou</b></span>
       </div>
       <div class="repapex-rp-actions">
         <button data-rp="stop" class="repapex-rp-ghost">Ukončit RP</button>
         <button data-rp="done" class="repapex-rp-go">${guide.block + 1 < n ? 'Blok hotový' : 'Hotovo – pauza'}</button>
       </div>`;
  if (el.dataset.h !== html) {
    el.innerHTML = html;
    el.dataset.h = html;
    el.dataset.phase = guide.phase;
  }
}

scan(store.getState().S, true);
store.subscribe((st) => scan(st.S, false));
