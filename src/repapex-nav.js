// RepApex 3.1 · Navigace bez „nadstaveb“
//
// 1) „Tréninky“ (Moje tréninky z Coach: kalendář, historie, sestavy, progrese) je záložka ve spodní
//    liště místo plovoucího tlačítka. Nahrazuje „Cviky“, které jen otevíraly Statistiky → Cviky
//    (ta sekce ve Statistikách zůstává). Hub se zobrazí nad obsahem, ale pod lištou, takže působí
//    jako běžná obrazovka: lišta zůstává vidět a jiná záložka ho zavře.
// 2) „Plány“ už nejsou plovoucí bublina přes obsah, ale tlačítko v hlavičce Domů / Plán / Spustit.
import { r as store } from '../assets/useStore-DndfNqgN.js';

const hub = () => window.OpenGymTrainingHub;
const route = () => (location.hash.replace(/^#!?/, '') || '/').split('?')[0];
const HDR_ROUTES = new Set(['', '/', '/home', '/plan', '/workout']);
let tabOpen = false;
let lastHubTab = 'calendar';

const ICON_TRAININGS = '<svg class="icn" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="3.6" width="16" height="17" rx="3.2"></rect><path d="M8.2 8.4h7.6M8.2 12.2h7.6M8.2 16h4.4"></path></svg>';
const ICON_PLANS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6.5h16M4 12h10M4 17.5h7"></path><circle cx="18" cy="16.5" r="3.2"></circle></svg>';

function appReady() {
  const s = store.getState();
  return !!(s.ready && (s.user || s.isGuest?.()) && !s.needsMobileOnboarding && !s.permSteps && !s.tourSandbox);
}

function measureBar() {
  const bar = document.getElementById('tabbar');
  if (!bar) return;
  const r = bar.getBoundingClientRect();
  const h = r.height ? Math.max(0, Math.round(window.innerHeight - r.top)) : 0;
  document.documentElement.style.setProperty('--rx-tabbar-space', `${h}px`);
}

function setActive(on) {
  tabOpen = on;
  document.body.classList.toggle('rx-trainings-tab', on);
  const b = document.querySelector('#tabbar .rx-tab-trainings');
  if (b) {
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  }
}

function openTrainings() {
  if (!hub()?.open) return;
  measureBar();
  if (tabOpen && document.querySelector('.th-overlay')) return;
  setActive(true);
  hub().open(lastHubTab);
}

function closeTrainings() {
  if (!tabOpen) return;
  const sel = document.querySelector('.th-overlay .th-tabs [aria-selected="true"]');
  const id = sel?.dataset?.tab;
  if (id) lastHubTab = id;
  hub()?.close?.();
  setActive(false);
}

function ensureTab() {
  const bar = document.getElementById('tabbar');
  if (!bar) return;
  let b = bar.querySelector('.rx-tab-trainings');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.className = 'rx-tab-trainings';
    b.dataset.tour = 'tab-trainings';
    b.innerHTML = `<span class="tab-ic">${ICON_TRAININGS}</span><span>Tréninky</span>`;
    b.addEventListener('click', openTrainings);
    // Ostatní záložky: nejdřív zavřít hub, pak nechat aplikaci přepnout obrazovku.
    bar.addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (t && t !== b && tabOpen) closeTrainings();
    }, true);
  }
  const stats = bar.querySelector('[data-tour="tab-stats"]');
  if (stats && b.nextElementSibling !== stats) bar.insertBefore(b, stats);
  else if (!stats && !b.isConnected) bar.appendChild(b);
  // Nativní lišta drží „on“ na poslední obrazovce; když je otevřený hub, svítí jen Tréninky.
  // 3.6.0: Historie patří pod Tréninky (dřív svítily Statistiky).
  const onHist = tabOpen || route() === '/history';
  b.classList.toggle('on', onHist);
  if (onHist) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  if (!tabOpen) document.body.classList.toggle('rx-trainings-tab', onHist);
}

function ensureHeaderPlans() {
  const want = appReady() && HDR_ROUTES.has(route()) && !store.getState().S?.active && window.RepApexPlans?.open;
  const hdr = document.querySelector('#root .narrow > .hdr');
  const existing = document.querySelector('.rx-hdr-plans');
  if (!want || !hdr) { existing?.remove(); return; }
  if (existing && existing.parentElement === hdr) return;
  existing?.remove();
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'rx-hdr-plans';
  btn.setAttribute('aria-label', 'Plány: katalog, programy, najdi split, výživa');
  btn.innerHTML = `${ICON_PLANS}<span>Plány</span>`;
  btn.addEventListener('click', () => window.RepApexPlans.open());
  const last = hdr.lastElementChild;
  // Před ikonu nastavení / možnosti plánu, jinak na konec hlavičky.
  if (last && last.matches('.iconbtn, .hdr-actions')) hdr.insertBefore(btn, last);
  else hdr.appendChild(btn);
}

let queued = false;
function sync() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    if (!document.querySelector('.th-overlay') && tabOpen) setActive(false);
    if (document.querySelector('.th-overlay') && !tabOpen && document.body.classList.contains('rx-trainings-tab')) setActive(false);
    document.documentElement.dataset.rxRoute = (route().replace(/^\//, '') || 'home');
    ensureTab();
    ensureHeaderPlans();
    shortenPlanStats();
  });
}

// Katalog plánů: v řádku stačí délka a počet tréninků, plný popis zůstane v nápovědě (title).
function shortenPlanStats() {
  document.querySelectorAll('.ogp-overlay .ogp-plan-stats:not([data-rx-short])').forEach((el) => {
    const full = el.textContent.trim();
    const parts = full.split(' · ');
    el.dataset.rxShort = '1';
    if (parts.length > 2) { el.title = full; el.textContent = parts.slice(0, 2).join(' · '); }
  });
}

new MutationObserver(sync).observe(document.body, { childList: true, subtree: true });
window.addEventListener('hashchange', () => { if (tabOpen) closeTrainings(); sync(); });
window.addEventListener('resize', measureBar);
store.subscribe(sync);
sync();

window.RepApexNav = { openTrainings, closeTrainings };
