#!/usr/bin/env node
// SessionStart: put style.md into the session's context. Runs again after /clear and
// compaction so the style survives both. Budget 3 KB — the file is in every session.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.env.CLAUDE_PLUGIN_ROOT ?? join(import.meta.dirname, '..');
let style = '';
try {
  style = readFileSync(join(root, 'style.md'), 'utf8');
} catch {
  process.exit(0); // no style file → say nothing rather than break the session
}
process.stdout.write(
  JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: style } }),
);
