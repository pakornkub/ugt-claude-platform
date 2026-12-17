// node --test plugins/ugt-core/scripts/check-project-hygiene.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { check } from './check-project-hygiene.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-project-hygiene.mjs');

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'ugt-hygiene-'));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  return dir;
}

const handoff = (done, filler = '') =>
  `# Handoff\n\n## In progress\n- x${filler}\n\n## Next\n- y\n\n## Open Questions\n\n## Done\n` +
  Array.from({ length: done }, (_, i) => `- 2026-11-${String(i + 1).padStart(2, '0')} item ${i + 1}`).join('\n');

const healthy = {
  'CLAUDE.md': '# P\n\n@.claude/state/handoff.md\n',
  '.claude/state/handoff.md': handoff(10),
  '.claude/rules/p-db.md': '---\npaths: ["prisma/**"]\n---\n' + 'a'.repeat(15_000),
  '.claude/rules/p-short.md': 'always loaded, short',
  'docs/project-context/00-index.md': '# Index\n',
  'docs/project-context/decisions.md': 'd'.repeat(50_000),
  'ONBOARDING.md': '# Onboarding\n',
  '.gitignore': 'raw/\n',
  'raw/payroll.xlsx': 'x',
};

test('healthy project → silent', () => {
  assert.deepEqual(check(project(healthy)), []);
});

test('113 KB handoff with 30 Done → one handoff warning naming /ugt-handoff', () => {
  const found = check(project({ ...healthy, '.claude/state/handoff.md': handoff(30, 'z'.repeat(113_000)) }));
  assert.equal(found.length, 2); // handoff itself + CLAUDE.md total (it @imports the handoff)
  assert.match(found[0], /handoff\.md 111 KB · Done 30/);
  assert.match(found[0], /\/ugt-handoff/);
  assert.match(found[1], /CLAUDE\.md .* 111 KB/);
});

test('Done over 10 alone is enough', () => {
  assert.match(check(project({ ...healthy, '.claude/state/handoff.md': handoff(11) }))[0], /Done 11/);
});

test('rule budgets: always-loaded 5 KB, path-scoped 20 KB', () => {
  const found = check(
    project({
      ...healthy,
      '.claude/rules/p-long.md': 'b'.repeat(6_000),
      '.claude/rules/sub/p-scoped.md': '---\npaths: ["app/**"]\n---\n' + 'c'.repeat(21_000),
    })
  );
  assert.equal(found.length, 2);
  assert.match(found.join('\n'), /p-long\.md 6 KB โหลดทุก session/);
  assert.match(found.join('\n'), /p-scoped\.md 21 KB \(งบ 20 KB\)/);
});

test('project-context log over 60 KB', () => {
  assert.match(check(project({ ...healthy, 'docs/project-context/decisions.md': 'd'.repeat(70_000) }))[0], /decisions\.md 68 KB/);
});

test('untracked, not ignored data file → warning; ignored one → silent', () => {
  const found = check(project({ ...healthy, 'docs/hr/staff.docx': 'x', 'notes.md': 'fine' }));
  assert.equal(found.length, 1);
  assert.match(found[0], /docs\/hr\/staff\.docx/);
  assert.doesNotMatch(found[0], /payroll|notes/);
});

test('CLI prints hook JSON only when something is wrong', () => {
  const run = (dir) => execFileSync('node', [SCRIPT], { env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, encoding: 'utf8' });
  assert.equal(run(project(healthy)), '');
  const out = JSON.parse(run(project({ ...healthy, '.claude/state/handoff.md': handoff(30) })));
  assert.equal(out.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(out.systemMessage, /Done 30/);
});

test('CLAUDE.md of exactly 200 lines (final newline) is within budget; 201 is not', () => {
  const body = (n) => Array.from({ length: n }, (_, i) => `line ${i}`).join('\n') + '\n';
  assert.deepEqual(check(project({ ...healthy, 'CLAUDE.md': body(200) })), []);
  assert.match(check(project({ ...healthy, 'CLAUDE.md': body(201) }))[0], /CLAUDE\.md 201 บรรทัด/);
});

test('project-context without ONBOARDING.md → suggests /ugt-onboard', () => {
  const { 'ONBOARDING.md': _, ...noGuide } = healthy;
  assert.deepEqual(check(project(noGuide)), ['ยังไม่มี ONBOARDING.md (คู่มือเริ่มงานของทีม) → รัน /ugt-onboard']);
});

test('only board.md from /ugt-requirements → silent, no setup has run yet', () => {
  assert.deepEqual(check(project({ 'docs/project-context/board.md': '# Feature Board\n' })), []);
});

test('not a project at all → silent, no throw', () => {
  assert.deepEqual(check(mkdtempSync(join(tmpdir(), 'ugt-hygiene-empty-'))), []);
});
