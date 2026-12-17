#!/usr/bin/env node
// Project hygiene — size budgets of the files every session loads,
// untracked real-data files, and a missing ONBOARDING.md. Budgets: contracts/harness.md § Size budgets.
//
// Invoked from hooks/hooks.json (SessionStart). Pure shell command, no LLM call.
//
// Why: an always-loaded file only ever grows (one project's handoff.md reached
// 113 KB, read in full by every session), and a business Excel/Word file left
// untracked is one `git add .` away from being committed for the whole team.
// Silent on every failure: a guard must never block a session.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const KB = 1024;
export const BUDGET = {
  handoff: 8 * KB,
  handoffDone: 10,
  claudeLines: 200,
  claudeTotal: 30 * KB,
  ruleAlways: 5 * KB,
  rulePaths: 20 * KB,
  contextFile: 60 * KB,
};
const DATA_FILE = /\.(xlsx|xls|csv|docx|pdf)$/i;

const kb = (n) => `${Math.round(n / KB)} KB`;
const size = (f) => statSync(f).size;
const read = (f) => readFileSync(f, 'utf8');

function doneCount(text) {
  const part = text.split(/^## /m).find((s) => s.startsWith('Done'));
  return part ? part.split('\n').filter((l) => l.startsWith('- ')).length : 0;
}

function untrackedDataFiles(root) {
  try {
    const out = execFileSync('git', ['ls-files', '--others', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
      timeout: 3000,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out.split('\n').filter((f) => DATA_FILE.test(f));
  } catch {
    return []; // not a git repo / git missing
  }
}

/** @returns {string[]} one Thai line per problem; empty = healthy */
export function check(root) {
  const found = [];

  const handoff = join(root, '.claude/state/handoff.md');
  if (existsSync(handoff)) {
    const bytes = size(handoff);
    const done = doneCount(read(handoff));
    if (bytes > BUDGET.handoff || done > BUDGET.handoffDone)
      found.push(`.claude/state/handoff.md ${kb(bytes)} · Done ${done} รายการ (งบ 8 KB · Done 10) → รัน /ugt-handoff เพื่อตัด`);
  }

  const claude = join(root, 'CLAUDE.md');
  if (existsSync(claude)) {
    const text = read(claude);
    const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0); // a final newline is not a line
    let total = size(claude);
    for (const [, p] of text.matchAll(/^@(\S+)/gm)) {
      const f = join(root, p);
      if (existsSync(f)) total += size(f);
    }
    if (lines > BUDGET.claudeLines || total > BUDGET.claudeTotal)
      found.push(`CLAUDE.md ${lines} บรรทัด · รวมไฟล์ที่ @import ${kb(total)} (งบ 200 บรรทัด · 30 KB) → ย้ายเนื้อหาที่ผูกกับ path เข้า .claude/rules/ ที่มี paths:`);
  }

  const rules = join(root, '.claude/rules');
  if (existsSync(rules)) {
    for (const name of readdirSync(rules, { recursive: true })) {
      if (!String(name).endsWith('.md')) continue;
      const f = join(rules, String(name));
      const scoped = /^---\r?\n[\s\S]*?^paths:/m.test(read(f).slice(0, 2000));
      const bytes = size(f);
      if (!scoped && bytes > BUDGET.ruleAlways)
        found.push(`.claude/rules/${name} ${kb(bytes)} โหลดทุก session (งบ 5 KB) → ใส่ paths: หรือย้ายเข้า docs/`);
      if (scoped && bytes > BUDGET.rulePaths)
        found.push(`.claude/rules/${name} ${kb(bytes)} (งบ 20 KB) → แยกตามโดเมนให้ path แคบลง · ประวัติยาวย้ายไป docs/`);
    }
  }

  const context = join(root, 'docs/project-context');
  if (existsSync(context)) {
    for (const name of readdirSync(context)) {
      const f = join(context, name);
      if (name.endsWith('.md') && size(f) > BUDGET.contextFile)
        found.push(`docs/project-context/${name} ${kb(size(f))} (งบ 60 KB) → ย้ายรายการเก่าไป docs/project-context/archive/ หรือแยกไฟล์`);
    }
  }

  // 00-index.md, not the folder: /ugt-requirements leaves a lone board.md there before any setup.
  if (existsSync(join(context, '00-index.md')) && !existsSync(join(root, 'ONBOARDING.md')))
    found.push('ยังไม่มี ONBOARDING.md (คู่มือเริ่มงานของทีม) → รัน /ugt-onboard');

  const data = untrackedDataFiles(root);
  if (data.length) {
    const shown = data.slice(0, 5).join(', ') + (data.length > 5 ? ` และอีก ${data.length - 5} ไฟล์` : '');
    found.push(`ไฟล์ข้อมูลยังไม่อยู่ใน .gitignore: ${shown} → ย้ายออกนอก repo หรือเพิ่มใน .gitignore (ข้อมูลบุคคลจริงห้าม commit)`);
  }

  return found;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const found = check(process.env.CLAUDE_PROJECT_DIR || process.cwd());
    if (found.length) {
      const msg = 'ugt: ตรวจโปรเจค — งบขนาดไฟล์ · ข้อมูลเสี่ยงหลุด · คู่มือทีม (กติกาของ ugt-core)\n- ' + found.join('\n- ');
      process.stdout.write(
        JSON.stringify({ systemMessage: msg, hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: msg } })
      );
    }
  } catch {
    // unreadable project → nothing to report
  }
}
