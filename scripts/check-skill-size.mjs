#!/usr/bin/env node
// Size gate (maintainer rule 2026-10-11): SKILL.md ≤ 500 lines; a reference over
// ~200 lines is a warning — split it by topic instead of appending (README
// "สำหรับทีมดูแล platform", step 1). A description over 1,024 characters fails too:
// the skill listing has a fixed budget, and Claude Code drops whole descriptions
// (trigger phrases included) once it overflows.
//
//   node scripts/check-skill-size.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SKILL_MAX = 500;
const REF_WARN = 200;
const DESC_MAX = 1024;
let failed = 0;
let warned = 0;

const lines = (f) => readFileSync(f, 'utf8').split('\n').length;

/** Folded length of the frontmatter `description` (0 when there is none). */
function descriptionLength(f) {
  const fm = readFileSync(f, 'utf8').replaceAll('\r\n', '\n').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const raw = fm.match(/^description:([^\n]*(?:\n[ \t]+[^\n]*)*)/m)?.[1] ?? '';
  return raw.trim().replace(/^[>|][+-]?\s*/, '').replace(/\s+/g, ' ').length;
}

for (const plugin of readdirSync('plugins')) {
  const skillsDir = join('plugins', plugin, 'skills');
  if (!existsSync(skillsDir)) continue;
  for (const skill of readdirSync(skillsDir)) {
    const skillMd = join(skillsDir, skill, 'SKILL.md');
    if (existsSync(skillMd) && lines(skillMd) > SKILL_MAX) {
      console.log(`✘ ${skillMd} — ${lines(skillMd)} lines (max ${SKILL_MAX}): move detail into references/`);
      failed++;
    }
    const desc = existsSync(skillMd) ? descriptionLength(skillMd) : 0;
    if (desc > DESC_MAX) {
      console.log(`✘ ${skillMd} — description ${desc} characters (max ${DESC_MAX}): keep the trigger phrases, cut the rest`);
      failed++;
    }
    const refs = join(skillsDir, skill, 'references');
    if (!existsSync(refs)) continue;
    for (const f of readdirSync(refs).filter((x) => x.endsWith('.md'))) {
      const n = lines(join(refs, f));
      if (n > REF_WARN) {
        console.log(`! ${join(refs, f)} — ${n} lines: split by topic if it covers more than one`);
        warned++;
      }
    }
  }
}
console.log(failed ? `\n${failed} SKILL.md problem(s)` : `✔ every SKILL.md ≤ ${SKILL_MAX} lines, description ≤ ${DESC_MAX} characters (${warned} long reference(s) to watch)`);
process.exit(failed ? 1 : 0);
