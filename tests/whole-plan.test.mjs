// „Celý plán“ v nabídce Plány musí otevřít přímo detail aktuálního plánu, ne katalog.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const programs = fs.readFileSync(path.join(root, 'assets/public/opengym-programs.js'), 'utf8');
const hub = fs.readFileSync(path.join(root, 'assets/public/src/repapex-plans-hub.js'), 'utf8');

test('hub volá showPlan s id aktuálního plánu', () => {
  assert.match(hub, /'Celý plán'[\s\S]*?programs\(\)\.showPlan\(active\.id\)/);
});

test('showPlan je exportované a otevírá overlay rovnou na detailu, ne katalogu', () => {
  assert.match(programs, /showPlan:id=>open\(id\)/);
  assert.match(programs, /function open\(planId\)\{if\(overlay&&overlay\.isConnected\)\{if\(planId\)showPlan\(planId\);return;\}/);
  assert.match(programs, /if\(planId\)showPlan\(planId\);else catalog\(\);/);
});
