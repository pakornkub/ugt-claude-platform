// node --test scripts/verify.test.mjs — the "saved only in the browser" check
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** The check's lines in verify's report for a throwaway app holding `files`. */
function report(files) {
  const dir = mkdtempSync(join(tmpdir(), 'full-setup-verify-'));
  try {
    for (const [name, body] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), body);
    }
    let out;
    try {
      out = execFileSync('node', [join(import.meta.dirname, 'verify.mjs')], { cwd: dir, encoding: 'utf8' });
    } catch (error) {
      out = error.stdout; // the other harness checks fail on a bare app
    }
    return out.match(/. No user data saved only in the browser(\n {6}.*)?/)[0];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const pkg = '{"dependencies":{"next":"16.0.0"}}';

test('domain data behind a constant key, app in frontend/src', () => {
  const r = report({
    'frontend/package.json': pkg,
    'frontend/src/lib/notes.ts': "const KEY = 'lead-finder:notes';\nlocalStorage.setItem(KEY, JSON.stringify(all));",
  });
  assert.match(r, /^!/);
  assert.match(r, /frontend\/src\/lib\/notes\.ts \(lead-finder:notes\)/);
});
test('a recorded deviation does not silence it', () => {
  const r = report({
    'package.json': pkg,
    'docs/project-context/architecture.md': '⚠ deviation: ไม่มี database',
    'app/reviews.tsx': "localStorage.setItem('reviews', x);",
  });
  assert.match(r, /^!.*\n.*reviews/);
});
test('zustand persist counts', () => {
  assert.match(report({ 'package.json': pkg, 'lib/store.ts': "import { persist } from 'zustand/middleware';\ncreate(persist(f, { name: 'cart' }))" }), /^!/);
});
test('typed zustand persist counts', () => {
  assert.match(report({ 'package.json': pkg, 'lib/store.ts': "import { persist } from 'zustand/middleware';\ncreate<S>()(persist<S>(f, { name: 'cart' }))" }), /^!/);
});
for (const key of ['app:tables', 'customer-views', 'tournament', 'lead-filter-notes', 'purchase-order', 'leadNotes']) {
  test(`data key ${key}`, () => {
    assert.match(report({ 'package.json': pkg, 'app/a.tsx': `localStorage.setItem('${key}', x);` }), /^!/);
  });
}
for (const key of ['view-mode', 'pageSize', 'app:sidebar:state', 'leadFilters', 'THEME_KEY', 'column-order', 'theme-v2', 'theme:${user.id}']) {
  test(`preference key ${key}`, () => {
    assert.match(report({ 'package.json': pkg, 'app/a.tsx': `localStorage.setItem(\`${key}\`, x);` }), /^✔/);
  });
}
test('preferences and read-only apps pass', () => {
  assert.match(report({ 'package.json': pkg, 'app/a.tsx': "localStorage.setItem('theme', t); localStorage.setItem(`app:sidebar`, s);" }), /^✔/);
  assert.match(report({ 'package.json': pkg, 'app/page.tsx': 'export default () => null;' }), /^✔/);
});
