// node --test plugins/ugt-core/scripts/check-done-block.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { BATCH_LABELS, LABELS, verdict } from './check-done-block.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-done-block.mjs');
const BLOCK = LABELS.map((l) => `${l} ✓`).join('\n');

const human = (text) => ({ type: 'user', message: { role: 'user', content: text } });
const toolResult = { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't', content: 'ok' }] } };
const tool = (name) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't', name, input: {} }] } });
const say = (text) => ({ type: 'assistant', message: { content: [{ type: 'text', text }] } });

function setup(entries, claude = '# P\n<!-- ugt:start 4.103.0 -->\n<!-- ugt:end -->\n') {
  const dir = mkdtempSync(join(tmpdir(), 'ugt-done-'));
  if (claude !== null) writeFileSync(join(dir, 'CLAUDE.md'), claude);
  const transcript = join(dir, 't.jsonl');
  writeFileSync(transcript, entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
  return { dir, input: { transcript_path: transcript, stop_hook_active: false } };
}

test('edited, no block → keep going, listing the old block labels', () => {
  const { dir, input } = setup([human('fix the title'), tool('Edit'), toolResult, say('Done, changed app/page.tsx:9.')]);
  const reason = verdict(input, dir);
  assert.match(reason, /Definition-of-Done/);
  for (const l of LABELS.filter((x) => x !== 'Review:')) assert.ok(reason.includes(l));
  assert.ok(!reason.includes('Review:'));
});

test('edited and ended with the block → let it end', () => {
  const { dir, input } = setup([human('fix'), tool('Write'), toolResult, say(`Changed it.\n\n${BLOCK}`)]);
  assert.equal(verdict(input, dir), null);
});

test('only read files this turn → let it end', () => {
  const { dir, input } = setup([human('explain'), tool('Read'), toolResult, say('It works like this.')]);
  assert.equal(verdict(input, dir), null);
});

test('an edit in an EARLIER turn does not count', () => {
  const { dir, input } = setup([human('fix'), tool('Edit'), toolResult, say(BLOCK), human('thanks, what is X?'), say('X is…')]);
  assert.equal(verdict(input, dir), null);
});

const NEW = '# P\n<!-- ugt:start 4.114.0 -->\n  Batch: items done\n<!-- ugt:end -->\n';
const SHORT = BATCH_LABELS.map((l) => `${l} x`).join('\n');
const bash = (command) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't', name: 'Bash', input: { command } }] } });

test('open batch: three lines are enough, nothing at all is not', () => {
  const ok = setup([human('fix'), tool('Edit'), toolResult, say(SHORT)], NEW);
  assert.equal(verdict(ok.input, ok.dir), null);
  const bad = setup([human('fix'), tool('Edit'), toolResult, bash('git commit -m "fix: push button" && git stash push'), toolResult, say('Done.')], NEW);
  const reason = verdict(bad.input, bad.dir);
  for (const l of BATCH_LABELS) assert.ok(reason.includes(l));
});

test('pushed / PR: the three lines are not enough, even with no edit this turn', () => {
  for (const c of ['git push -u origin HEAD', 'git -C ../app push', 'npm test && gh pr create --fill', 'gh pr merge 3 --merge',
    'git -C "D:/My Project/x" push', 'git -c user.name="A B" push', 'git.exe push', 'gh -R o/r pr create', 'git \\\n  push', 'cd x; git push']) {
    const { dir, input } = setup([human('push'), bash(c), toolResult, say(SHORT)], NEW);
    assert.match(verdict(input, dir), /Review:/, c);
  }
  const { dir, input } = setup([human('push'), bash('git push'), toolResult, say(BLOCK)], NEW);
  assert.equal(verdict(input, dir), null);
});

test('mentioning a push is not a push', () => {
  for (const c of ['grep -rn "git push" .', 'echo "run git push"', 'git commit -m "docs: how to git push"', 'git push --dry-run', 'git -P log push', 'git stash push']) {
    const { dir, input } = setup([human('look'), bash(c), toolResult, say('Found it.')], NEW);
    assert.equal(verdict(input, dir), null, c);
  }
});

test('a skill loaded after the push does not hide the push; bold labels count', () => {
  const skill = { type: 'user', isMeta: true, message: { role: 'user', content: [{ type: 'text', text: 'Base directory for this skill' }] } };
  const { dir, input } = setup([human('close'), tool('Edit'), toolResult, bash('git push'), toolResult, skill, tool('Edit'), toolResult, say(SHORT)], NEW);
  assert.match(verdict(input, dir), /Review:/);
  const bold = setup([human('fix'), tool('Edit'), toolResult, say(BATCH_LABELS.map((l) => `**${l.slice(0, -1)}**: x`).join('\n'))], NEW);
  assert.equal(verdict(bold.input, bold.dir), null);
});

test('closing block without the Review line → sent back; older CLAUDE.md → accepted', () => {
  const noReview = BLOCK.replace('Review: ✓\n', '');
  const entries = [human('fix'), tool('Edit'), toolResult, bash('git push'), toolResult, say(noReview)];
  const a = setup(entries, NEW);
  assert.match(verdict(a.input, a.dir), /Review:/);
  const b = setup(entries);
  assert.equal(verdict(b.input, b.dir), null);
});

test('older CLAUDE.md: a push with no edit stays silent, the short form is not known', () => {
  const a = setup([human('push'), bash('git push'), toolResult, say('Pushed.')]);
  assert.equal(verdict(a.input, a.dir), null);
  const b = setup([human('fix'), tool('Edit'), toolResult, say(SHORT)]);
  assert.match(verdict(b.input, b.dir), /Definition-of-Done/);
});

test('second stop in a row (stop_hook_active) → never loop', () => {
  const { dir, input } = setup([human('fix'), tool('Edit'), toolResult, say('Done.')]);
  assert.equal(verdict({ ...input, stop_hook_active: true }, dir), null);
});

test('project without the ugt block, or no CLAUDE.md → silent', () => {
  const entries = [human('fix'), tool('Edit'), toolResult, say('Done.')];
  const a = setup(entries, '# my side project\n');
  assert.equal(verdict(a.input, a.dir), null);
  const b = setup(entries, null);
  assert.equal(verdict(b.input, b.dir), null);
});

test('last_assistant_message from the hook input wins over the transcript', () => {
  const { dir, input } = setup([human('fix'), tool('Edit'), toolResult]);
  assert.equal(verdict({ ...input, last_assistant_message: BLOCK }, dir), null);
});

test('CLI prints {decision:"block"} only when needed; garbage input is silent', () => {
  const { dir, input } = setup([human('fix'), tool('Edit'), toolResult, say('Done.')]);
  const run = (stdin) => execFileSync('node', [SCRIPT], { input: stdin, env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, encoding: 'utf8' });
  assert.equal(JSON.parse(run(JSON.stringify(input))).decision, 'block');
  assert.equal(run('not json'), '');
});
