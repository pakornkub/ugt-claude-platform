#!/usr/bin/env node
// Definition-of-Done guard — a turn that edited files in an ugt project must
// end with a report (contracts/harness.md § Definition of Done): three lines
// while the batch is open, the full block once anything was pushed / PR'd.
// A CLAUDE.md without the Batch lines (older block) keeps the old rule.
//
// Invoked from hooks/hooks.json (Stop). Pure shell command, no LLM call.
//
// Why a hook: the block written into CLAUDE.md alone was skipped in 6 of 6
// eval runs of a one-line edit — the model wrote a two-line summary instead.
// Blocks the stop once (stop_hook_active stops a loop); silent on every
// failure and outside projects whose CLAUDE.md carries the ugt block.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const LABELS = ['Tests:', 'Review:', 'Screen:', 'User docs:', 'Quality:', 'Delivery:', 'Record:', 'Business notice:', 'Cleanup:'];
export const BATCH_LABELS = ['Batch:', 'Checked:', 'Next:'];
// A push / PR command at the start of a command, not one quoted in a grep or a commit message.
const WORD = String.raw`(?:"[^"]*"|'[^']*'|[^\s"'])+`;
const SHIP = new RegExp(
  String.raw`(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:` +
    String.raw`git(?:\.exe)?(?:\s+-[Cc]\s+${WORD}|\s+-\S+)*\s+push\b|` +
    String.raw`gh(?:\.exe)?(?:\s+(?:-R|--repo)\s+${WORD}|\s+-\S+)*\s+pr\s+(?:create|merge)\b` +
    String.raw`)(?![^\n;&|]*\s--(?:dry-run|help)\b)`,
);
const ships = (cmd) => SHIP.test(cmd.replace(/[\\`]\r?\n/g, ' '));
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);

const blocks = (e) => (Array.isArray(e?.message?.content) ? e.message.content : []);
const isHumanTurn = (e) =>
  e?.type === 'user' &&
  (typeof e.message?.content === 'string' || blocks(e).some((b) => b.type === 'text'));

/** @returns {string|null} the reason to keep going, or null to let the turn end */
export function verdict(input, projectDir) {
  if (input.stop_hook_active) return null;
  const claude = join(projectDir, 'CLAUDE.md');
  if (!existsSync(claude)) return null;
  const rules = readFileSync(claude, 'utf8');
  if (!rules.includes('<!-- ugt:start')) return null;
  const batches = /^\s*Batch: /m.test(rules);

  const lines = readFileSync(input.transcript_path, 'utf8').trim().split('\n');
  const entries = lines.map((l) => {
    try {
      return JSON.parse(l);
    } catch {
      return null;
    }
  });
  let start = entries.length - 1;
  // Loading a skill adds a user entry marked isMeta: not a new turn, or a push before it is forgotten.
  while (start >= 0 && (!isHumanTurn(entries[start]) || (batches && entries[start].isMeta))) start--;
  const turn = entries.slice(start + 1).filter((e) => e?.type === 'assistant');

  const calls = turn.flatMap((e) => blocks(e).filter((b) => b.type === 'tool_use'));
  const edited = calls.some((b) => EDIT_TOOLS.has(b.name));
  const shipped = batches && calls.some((b) => ships(String(b.input?.command ?? '')));
  if (!edited && !shipped) return null;

  const texts = turn.flatMap((e) => blocks(e).filter((b) => b.type === 'text').map((b) => b.text));
  const last = (input.last_assistant_message ?? texts.at(-1) ?? '').replace(/\*/g, '');
  const labels = batches ? LABELS : LABELS.filter((l) => l !== 'Review:');
  const found = labels.filter((l) => last.includes(l)).length;
  if (found >= 6 && (!batches || last.includes('Review:'))) return null;
  if (batches && !shipped) {
    if (BATCH_LABELS.every((l) => last.includes(l))) return null;
    return (
      'This turn edited files but the reply does not end with its report. Batch still open → end with ' +
      'these three lines, labels exactly as written, and do not offer to push or open a PR for one item:\n' +
      BATCH_LABELS.join('\n') +
      '\nBatch closed → the Definition-of-Done block instead (/ugt-done gathers it; Review is ✓ only when someone other than this session reviewed the whole diff): ' +
      labels.join(' ')
    );
  }

  return (
    `This turn ${shipped ? 'pushed, or opened / merged a PR,' : 'edited files'} but the reply does not end with the Definition-of-Done block. ` +
    'Gather the evidence (/ugt-done does it) and end with these lines, labels exactly as written, ' +
    (batches ? 'Review is ✓ only when someone other than this session reviewed the whole diff, ' : '') +
    'each ✓ / ✗ / n/a — a ✗ says why and the next step:\n' +
    labels.join('\n')
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    const reason = verdict(input, process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd());
    if (reason) process.stdout.write(JSON.stringify({ decision: 'block', reason }));
  } catch {
    // unreadable input / transcript → let the turn end
  }
}
