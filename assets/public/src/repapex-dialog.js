import { r as store } from '../assets/useStore-DndfNqgN.js';
import { t as ui } from '../assets/useUI-DzNhKiG-.js';

/* RepApex 3.5.8 – vlastní dialogy místo systémových confirm()/prompt().
 *
 * Systémové okno vypadá jinak než zbytek aplikace, prompt nehlídá číslo a na Androidu
 * přeruší celou obrazovku. Tady je jeden list (sheet) ve stylu aplikace:
 *   RepApexDialog.confirm(title, text, { ok, cancel, danger }) → Promise<boolean>
 *   RepApexDialog.number({ title, text, value, min, max, suffix, ok }) → Promise<number|null>
 *   RepApexDialog.choose({ title, text, options: [{ label, value, hint }] }) → Promise<value|null>
 *
 * Navíc:
 *  - „Dokončit“ u tréninku bez jediné pracovní série nabídne nejdřív zahodit (jinak by se
 *    rozcvička uložila jako trénink a započítala do statistik),
 *  - do listu „Skončit dřív?“ přidá „Pokračovat v tréninku“.
 */

const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };

function open({ title, text, body, actions, initialFocus }) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    const back = el('div', undefined, 'rx-dlg-backdrop');
    const box = el('div', undefined, 'rx-dlg');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    const h = el('h2', title, 'rx-dlg-title');
    h.id = 'rx-dlg-title-' + Date.now();
    box.setAttribute('aria-labelledby', h.id);
    box.append(h);
    if (text) box.append(el('p', text, 'rx-dlg-text'));
    if (body) box.append(body);
    const row = el('div', undefined, 'rx-dlg-actions');
    let done = false;
    const finish = (v) => {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', onKey, true);
      back.remove();
      try { prevFocus?.focus?.(); } catch {}
      resolve(v);
    };
    const onKey = (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); finish(null); return; }
      if (ev.key === 'Tab') {
        const f = [...box.querySelectorAll('button, input, select')].filter((x) => !x.disabled);
        if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
      }
    };
    for (const a of actions) {
      const b = el('button', a.label, 'rx-dlg-btn' + (a.tone ? ' is-' + a.tone : ''));
      b.type = 'button';
      b.onclick = () => finish(typeof a.value === 'function' ? a.value() : a.value);
      row.append(b);
    }
    box.append(row);
    back.append(box);
    back.addEventListener('click', (ev) => { if (ev.target === back) finish(null); });
    document.addEventListener('keydown', onKey, true);
    document.body.append(back);
    setTimeout(() => { (initialFocus?.(box) || row.querySelector('button'))?.focus?.(); }, 30);
  });
}

async function confirm(title, text, opts = {}) {
  const v = await open({
    title, text,
    actions: [
      { label: opts.cancel || 'Zrušit', value: false, tone: 'plain' },
      { label: opts.ok || 'Potvrdit', value: true, tone: opts.danger ? 'danger' : 'primary' },
    ],
  });
  return v === true;
}

async function number({ title, text, value, min = -Infinity, max = Infinity, suffix = '', ok = 'Uložit' }) {
  const wrap = el('label', undefined, 'rx-dlg-field');
  const input = el('input');
  input.type = 'number'; input.inputMode = 'numeric';
  if (Number.isFinite(min)) input.min = String(min);
  if (Number.isFinite(max)) input.max = String(max);
  input.value = value == null ? '' : String(value);
  const err = el('p', '', 'rx-dlg-error');
  err.hidden = true;
  wrap.append(input);
  if (suffix) wrap.append(el('span', suffix, 'rx-dlg-suffix'));
  const body = el('div');
  body.append(wrap, err);
  input.setAttribute('aria-label', title);
  const read = () => {
    const n = Number(String(input.value).replace(',', '.'));
    if (!Number.isFinite(n) || n < min || n > max) return undefined;
    return n;
  };
  input.addEventListener('input', () => { err.hidden = true; });
  input.addEventListener('blur', () => {
    if (input.value !== '' && read() === undefined) { err.textContent = `Zadej číslo od ${min} do ${max}.`; err.hidden = false; }
  });
  for (;;) {
    const v = await open({
      title, text, body,
      actions: [{ label: 'Zrušit', value: null, tone: 'plain' }, { label: ok, value: () => read(), tone: 'primary' }],
      initialFocus: () => input,
    });
    if (v === null) return null;
    if (v !== undefined) return v;
    err.textContent = `Zadej číslo od ${min} do ${max}.`;
    err.hidden = false;
  }
}

async function choose({ title, text, options }) {
  const v = await open({
    title, text,
    actions: [
      ...options.map((o) => ({ label: o.hint ? o.label + ' · ' + o.hint : o.label, value: o.value, tone: 'option' })),
      { label: 'Zrušit', value: null, tone: 'plain' },
    ],
  });
  return v;
}

window.RepApexDialog = { confirm, number, choose, open };

/* ---------- Dokončit bez pracovních sérií ---------- */
const isWarm = (s) => !!s && (s.warmup === true || s.phase === 'warmup');
const isDone = (s) => !!s && (s.done || s.sides?.L?.done || s.sides?.R?.done);
let bypass = false;
function finishButton(t) {
  const b = t?.closest?.('button');
  if (!b || b.closest('.sheet, .rx-dlg')) return null;
  return b.textContent.trim() === 'Dokončit' && String(location.hash).includes('workout') ? b : null;
}
document.addEventListener('click', async (ev) => {
  if (bypass) return;
  const b = finishButton(ev.target);
  if (!b) return;
  const A = store.getState().S?.active;
  if (!A || !Array.isArray(A.entries)) return;
  const all = A.entries.flatMap((e) => e?.sets || []);
  const workDone = all.filter((s) => !isWarm(s) && isDone(s)).length;
  if (workDone > 0) return;
  const warmDone = all.filter((s) => isWarm(s) && isDone(s)).length;
  // Bez jediné zapsané série má aplikace vlastní dotaz („Zatím žádné záznamy“) — neptat se dvakrát.
  if (!warmDone) return;
  ev.preventDefault(); ev.stopPropagation();
  const v = await open({
    title: 'Trénink bez pracovních sérií',
    text: warmDone
      ? `Máš zapsanou jen rozcvičku (${warmDone} ${warmDone === 1 ? 'série' : warmDone < 5 ? 'série' : 'sérií'}). Uložený trénink by se započítal do statistik i do série týdnů.`
      : 'Zatím nemáš zapsanou žádnou sérii. Uložený trénink by se započítal do statistik i do série týdnů.',
    actions: [
      { label: 'Pokračovat v tréninku', value: 'continue', tone: 'plain' },
      { label: 'Přesto uložit', value: 'save', tone: 'plain' },
      { label: 'Zahodit trénink', value: 'discard', tone: 'danger' },
    ],
  });
  if (v !== 'save' && v !== 'discard') return;
  bypass = true;
  try { b.click(); } finally { bypass = false; }
  if (v === 'discard') {
    // 1) v listu „Skončit dřív?“ položka „Zahodit trénink“, 2) potvrzení aplikace „Zahodit trénink?“ → „Zahodit“.
    // Uživatel zahození už potvrdil v našem dialogu, takže druhý dotaz dokončíme za něj.
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let step = 0;
    for (let i = 0; i < 40 && step < 2; i++) {
      await wait(100);
      if (step === 0) {
        const it = [...document.querySelectorAll('.sheet .item, .sheet button')].find((x) => x.textContent.trim() === 'Zahodit trénink');
        if (it) { it.click(); step = 1; }
      } else {
        const ok = [...document.querySelectorAll('button.btn.danger')].find((x) => x.textContent.trim() === 'Zahodit' && x.getClientRects().length);
        if (ok) { ok.click(); step = 2; }
      }
    }
  }
}, true);

/* ---------- „Skončit dřív?“ — cesta zpět ---------- */
function addContinue() {
  for (const sh of document.querySelectorAll('.sheet')) {
    if (sh.querySelector('.rx-dlg-continue')) continue;
    if (!/^\s*Skončit dřív\?/.test(sh.textContent || '')) continue;
    const b = el('button', 'Pokračovat v tréninku', 'rx-dlg-continue');
    b.type = 'button';
    b.onclick = () => {
      // zavřít právě tenhle list (ne horní) — pořadí .sheet v DOM odpovídá ui.sheets
      try {
        const st = ui.getState();
        const idx = [...document.querySelectorAll('.sheet')].indexOf(sh);
        const list = st.sheets || [];
        const own = list.length === document.querySelectorAll('.sheet').length ? list[idx] : null;
        if (own) st.closeSheet(own.id);
      } catch {}
    };
    sh.append(b);
  }
}
let frame = 0;
new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; addContinue(); }); })
  .observe(document.body, { childList: true, subtree: true });
