// node --test plugins/ugt-core/scripts/check-done-block.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { LABELS, verdict } from './check-done-block.mjs';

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

test('edited, no block → keep going, listing the eight labels', () => {
  const { dir, input } = setup([human('fix the title'), tool('Edit'), toolResult, say('Done, changed app/page.tsx:9.')]);
  const reason = verdict(input, dir);
  assert.match(reason, /Definition-of-Done/);
  for (const l of LABELS) assert.ok(reason.includes(l));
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
