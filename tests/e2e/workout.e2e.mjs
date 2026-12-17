// RepApex · průchod celým tréninkem v prohlížeči (Playwright, bez okna)
// Čistá instalace → volný trénink → přidat cvik → vyměnit cvik → zapsat série → dokončit → historie.
// Spuštění:  npm run e2e:install   (jednou, stáhne Playwright a Chromium ~300 MB)
//            npm run e2e           (snímky obrazovek v tests/e2e/out/)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, root } from './lib.mjs';

const out = path.join(root, 'tests/e2e/out');
fs.mkdirSync(out, { recursive: true });
const srv = await serve();
const { browser, ctx } = await launch();
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('requestfailed', (r) => errors.push('nenačteno: ' + r.url()));

let n = 0, failed = false;
async function step(name, fn) {
  n++;
  try {
    await fn();
    await page.screenshot({ path: path.join(out, `${String(n).padStart(2, '0')}.png`) });
    console.log(`✔ ${n}. ${name}`);
  } catch (e) {
    failed = true;
    await page.screenshot({ path: path.join(out, `${String(n).padStart(2, '0')}-CHYBA.png`) }).catch(() => {});
    console.log(`✖ ${n}. ${name}\n   ${String(e.message).split('\n').slice(0, 6).join('\n   ')}`);
    throw e;
  }
}
const btn = (name, exact = false) => page.getByRole('button', { name, exact }).first();
const sheet = () => page.locator('.sheet').last();
const capitalized = (loc) => loc.evaluate((e) => getComputedStyle(e).textTransform);
// Zápis přes číselnou klávesnici RepApexu (#rx-keypad), jak to dělá uživatel.
async function keypad(input, value) {
  await input.click();
  const pad = page.locator('#rx-keypad');
  await pad.locator('[data-rx-key="backspace"]').waitFor();
  // u váhy je místo „C“ desetinná čárka – hodnotu smaže ⌫
  for (let k = 0; k < 6; k++) await pad.locator('[data-rx-key="backspace"]').click();
  for (const ch of value) await pad.locator(`[data-rx-key="digit:${ch}"]`).click();
  await pad.locator('[data-rx-key="confirm"]').click();
  assert.equal(await input.inputValue(), value);
}

try {
  await step('první spuštění je česky a vybere úložiště v telefonu', async () => {
    await page.goto(srv.url + '#/home');
    await page.getByText('Jak chceš používat RepAPEX?').waitFor();
    await btn('Použít na tomto zařízení').click();
    await page.getByText('Zatím žádný plán').waitFor();
  });

  await step('spustit volný trénink', async () => {
    await btn('Spustit', true).click();
    await btn(/Volný trénink/).click();
    await page.getByText('Přidej první cvik').waitFor();
  });

  await step('najít cvik česky a přidat ho', async () => {
    await btn('Přidat cvik', true).click();
    await page.locator('input[placeholder^="Prohledat"]').fill('mrtvý tah s jednoručkami');
    await btn('Přidat „Mrtvý Tah S Jednoručkami (Dumbbell Deadlift)“').click();
    await page.keyboard.press('Escape');
    await page.locator('.exhd').getByText('Mrtvý tah s jednoručkami').waitFor();
    await page.getByText('0/3 sérií').waitFor();
  });

  await step('menu cviku má nadpis s velkým jen prvním písmenem', async () => {
    await btn('Více', true).click();
    const h = sheet().locator('h3').first();
    await h.waitFor();
    assert.equal(await capitalized(h), 'none');
  });

  await step('vyměnit cvik a vidět původní', async () => {
    await sheet().getByRole('button', { name: /Vyměnit cvik/ }).first().click();
    await page.locator('input[placeholder^="Prohledat"]').last().fill('rumunský mrtvý tah s jednoručkami');
    await btn('Vyměnit cvik: Rumunský Mrtvý Tah S Jednoručkami (Dumbbell Romanian Deadlift)').click();
    await page.locator('.exhd').getByText('Rumunský mrtvý tah s jednoručkami').waitFor();
    assert.match(await page.locator('.exhd').first().innerText(), /Rumunský mrtvý tah s jednoručkami/);
    await page.locator('.rx-swap-origin, [class*="rx-swap-origin"]').first().waitFor();
    assert.match(await page.locator('[class*="rx-swap-origin"]').first().innerText(), /Mrtvý tah s jednoručkami/i);
  });

  for (const [i, kg, reps] of [[1, '20', '12'], [2, '22', '10']]) {
    await step(`zapsat sérii ${i}: ${kg} kg × ${reps}`, async () => {
      const inputs = page.locator('input.num:visible'); // váha, opakování, váha, opakování…
      await keypad(inputs.nth((i - 1) * 2), kg);
      await keypad(inputs.nth((i - 1) * 2 + 1), reps);
      await page.locator(`button.chk[aria-label="Série ${i} hotová"]:visible`).click();
      await page.getByText(`${i}/3 sérií`).waitFor();
    });
  }

  await step('dokončit trénink (třetí série nezaškrtnutá → „Skončit dřív?“)', async () => {
    await btn('Dokončit', true).click();
    await sheet().getByText('Skončit dřív?').waitFor();
    await sheet().getByRole('button', { name: /Dokončit a uložit/ }).click();
    await page.getByText('Trénink dokončen!').waitFor();
  });

  await step('souhrn: objem 460 kg, rekordy souhlasí, názvy bez Velkých Písmen', async () => {
    await page.getByText('460 kg').first().waitFor();
    const nums = await page.evaluate(() => {
      const val = (label) => { const l = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent.trim() === label);
        return l && l.parentElement.innerText.replace(label, '').trim().split(/\s/)[0]; };
      return { horni: val('Rekordy'), rekapitulace: val('Nové rekordy') };
    });
    assert.equal(nums.horni, nums.rekapitulace, 'počet rekordů v souhrnu a v rekapitulaci: ' + JSON.stringify(nums));
    // innerText v Chromiu ukazuje text i s CSS text-transform, tedy jak ho vidí uživatel
    const pr = await page.getByText(/^Nový rekord:/).first().innerText();
    assert.match(pr, /^Nový rekord: Rumunský mrtvý tah s jednoručkami/);
    await btn('Paráda!', true).click();
  });

  await step('trénink je v historii', async () => {
    await page.evaluate(() => { location.hash = '#/history'; });
    await page.getByText(/Volný trénink/).first().waitFor();
    await page.getByText(/2 série/).first().waitFor();
  });

  assert.deepEqual(errors, [], 'chyby v konzoli');
  console.log('✔ bez chyb v konzoli');
} catch (e) {
  failed = true;
  if (errors.length) console.log('Chyby v konzoli:\n  ' + errors.join('\n  '));
} finally {
  await browser.close();
  srv.close();
}
console.log(failed ? `\nPRŮCHOD SELHAL (snímky: ${out})` : `\nPrůchod prošel (${n} kroků, snímky: ${out})`);
process.exit(failed ? 1 : 0);
