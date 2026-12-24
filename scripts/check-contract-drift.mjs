#!/usr/bin/env node
// Contract drift check — the repo-level guard promised by contracts/harness.md.
//
// Contract text is DELIBERATELY duplicated into stack skills (skills must be
// self-contained). This script verifies every copy still agrees with the
// canonical contract value. Run from the repo root before every release:
//
//   node scripts/check-contract-drift.mjs
//
// Exit 0 = all copies agree · exit 1 = a copy is missing or disagrees.
//
// When a contract value changes: update the contract, update every copy listed
// here, and update the check's regexes if the value itself changed.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const CORE = 'plugins/ugt-core';
const NEXT = 'plugins/ugt-nextjs-platform/skills';
const PY = 'plugins/ugt-python-platform/skills';
const PHP = 'plugins/ugt-php-platform/skills';

// Each check: every file must match ALL its regexes.
// Keys are repo-relative paths; values are the patterns that pin the value.
const CHECKS = [
  {
    // in section D, not the appendix: the appendix is dropped on a server that already has a project
    name: 'admin-handoff: NOTIFY_FROM checked on every project',
    files: Object.fromEntries([[NEXT, 'nextjs'], [PY, 'python'], [PHP, 'php']].map(([dir, s]) => [
      `${dir}/ugt-${s}-cicd-setup/assets/admin-handoff.template.md`,
      [/^### D\. (?:(?!^### )[\s\S])*NOTIFY_FROM/m],
    ])),
  },
  {
    name: 'Quality Gate: new_coverage >= 0%',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/new_coverage/, /≥\s*0%/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/new_coverage/, /≥\s*0%/],
      [`${NEXT}/ugt-nextjs-clean-code/SKILL.md`]: [/new_coverage/, /≥\s*0%/],
      [`${NEXT}/ugt-nextjs-test-lint-setup/SKILL.md`]: [/new_coverage/, /≥\s*0%/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/new_coverage/, /≥\s*0%/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/new_coverage/, /≥\s*0%/],
    },
  },
  {
    name: 'Quality Gate: new_violations <= 10 (prod) / 50 (dev)',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/new_violations/, /≤\s*10\b/, /≤\s*50\b/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/new_violations/, /≤\s*10\b/, /≤\s*50\b/],
      [`${NEXT}/ugt-nextjs-clean-code/SKILL.md`]: [/new_violations/, /≤\s*10\b/, /≤\s*50\b/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/new_violations/, /≤\s*10\b/, /≤\s*50\b/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/new_violations/, /≤\s*10\b/, /≤\s*50\b/],
    },
  },
  {
    name: 'Quality Gate: new_duplicated_lines_density <= 5% (prod)',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/new_duplicated_lines_density/, /≤\s*5%/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/new_duplicated_lines_density/, /≤\s*5%/],
      [`${NEXT}/ugt-nextjs-clean-code/SKILL.md`]: [/new_duplicated_lines_density/, /≤\s*5%/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/new_duplicated_lines_density/, /≤\s*5%/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/new_duplicated_lines_density/, /≤\s*5%/],
    },
  },
  {
    name: 'Quality Gate: new_security_hotspots_reviewed = 100%',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/new_security_hotspots_reviewed/, /100%/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/new_security_hotspots_reviewed/, /100%/],
      [`${NEXT}/ugt-nextjs-clean-code/SKILL.md`]: [/new_security_hotspots_reviewed/, /100%/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/new_security_hotspots_reviewed/, /100%/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/new_security_hotspots_reviewed/, /100%/],
    },
  },
  {
    name: 'Dependency scan: fail CRITICAL >= 1, unstable HIGH >= 1',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/CRITICAL\s*≥\s*1/, /HIGH\s*≥\s*1/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/CRITICAL\s*≥\s*1/, /HIGH\s*≥\s*1/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/CRITICAL\s*≥\s*1/, /HIGH\s*≥\s*1/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/CRITICAL\s*≥\s*1/, /HIGH\s*≥\s*1/],
    },
  },
  {
    name: 'Pipeline: 10 stages',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/all 10, in order/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/all 10, in order|10-stage/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/all 10, in order|10-stage/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/all 10, in order|10-stage/],
    },
  },
  {
    name: 'Credential naming: env-<project> / env-<project>-dev',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/env-<project>/, /env-<project>-dev/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/env-<project>/, /env-<project>-dev/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/env-<project>/, /env-<project>-dev/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/env-<project>/, /env-<project>-dev/],
    },
  },
  {
    name: 'Scheduled jobs: cron service in the prod compose, never a host crontab (2026-11-16)',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/cron service in the project's\s+own prod compose/, /never a host crontab/, /No in-app scheduler/, /\*\*container name\*\*/],
      [`${NEXT}/ugt-nextjs-cicd-setup/assets/rules/ugt-nextjs-ci.md`]: [/cron service in the prod compose/, /No host crontab/, /in-app scheduler/, /never `http:\/\/app`/],
    },
  },
  {
    // python/php kits still ship host cron — the contract names them under "Transition".
    // When a kit migrates, move its rules file into the check above and drop it here.
    name: 'Scheduled jobs: python/php host cron is a declared transition',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/\*\*Transition:\*\* the Python and PHP cicd skills still ship/],
      [`${PY}/ugt-python-cicd-setup/assets/rules/ugt-python-ci.md`]: [/host cron/, /in-app scheduler/],
      [`${PHP}/ugt-php-cicd-setup/assets/rules/ugt-php-ci.md`]: [/host cron/, /in-app scheduler/],
    },
  },
  {
    name: 'Jenkins: prod + dev = two Pipeline jobs, never Multibranch (2026-11-16)',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/two separate Pipeline jobs/, /never Multibranch/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/two plain Pipeline jobs/, /never Multibranch/],
      [`${NEXT}/ugt-nextjs-cicd-setup/assets/admin-handoff.template.md`]: [/2 job แยกกัน/, /ไม่ใช้ Multibranch/],
      [`${PY}/ugt-python-cicd-setup/assets/admin-handoff.template.md`]: [/2 job แยกกัน/, /ไม่ใช้ Multibranch/],
      [`${PHP}/ugt-php-cicd-setup/assets/admin-handoff.template.md`]: [/2 job แยกกัน/, /ไม่ใช้ Multibranch/],
    },
  },
  {
    name: 'Persistent data: bind mounts under /home/docker02/appdata/<project>',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/\/home\/docker02\/appdata\/<project>\//],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/\/home\/docker02\/appdata\/<project>\//],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/\/home\/docker02\/appdata\/<project>\//],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/\/home\/docker02\/appdata\/<project>\//],
      // compose assets: the commented [VOLUME] example must show the contract path —
      // the 2026-09-13 eval baseline found /srv/appdata left behind in all six copies
      [`${NEXT}/ugt-nextjs-cicd-setup/assets/docker-compose.yml`]: [/\/home\/docker02\/appdata\/__PROJECT_NAME__\//],
      [`${NEXT}/ugt-nextjs-cicd-setup/assets/docker-compose.dev.yml`]: [/\/home\/docker02\/appdata\/__PROJECT_NAME__-dev\//],
      [`${PY}/ugt-python-cicd-setup/assets/docker-compose.yml`]: [/\/home\/docker02\/appdata\/__PROJECT_NAME__\//],
      [`${PY}/ugt-python-cicd-setup/assets/docker-compose.dev.yml`]: [/\/home\/docker02\/appdata\/__PROJECT_NAME__-dev\//],
      [`${PHP}/ugt-php-cicd-setup/assets/docker-compose.yml`]: [/\/home\/docker02\/appdata\/__PROJECT_NAME__\//],
      [`${PHP}/ugt-php-cicd-setup/assets/docker-compose.dev.yml`]: [/\/home\/docker02\/appdata\/__PROJECT_NAME__-dev\//],
    },
  },
  {
    name: 'Org email domains are one mailbox — feature code compares normalized emails',
    files: {
      [`${CORE}/contracts/auth.md`]: [/org email domains are one mailbox/i, /both sides/i],
      [`${NEXT}/ugt-nextjs-auth-setup/assets/rules/ugt-nextjs-auth.md`]: [/Feature code too/, /orgEmailVariants\(x\)/],
      [`${NEXT}/ugt-nextjs-auth-setup/references/org-identity.md`]: [/Feature code/, /both\*\* sides/],
    },
  },
  {
    name: 'Session policy: 8h lifetime, refresh at 30m remaining',
    files: {
      [`${CORE}/contracts/auth.md`]: [/8 hours/, /30 minutes/],
      [`${NEXT}/ugt-nextjs-auth-setup/SKILL.md`]: [/8[\s-]?h(?:our)?/, /30[\s-]?m(?:in)?/],
    },
  },
  {
    name: 'Guard order: session -> permission -> action -> audit log',
    files: {
      [`${CORE}/contracts/auth.md`]: [
        /1\.\s*session[\s\S]*2\.\s*permission[\s\S]*3\.\s*action[\s\S]*4\.\s*audit log/,
      ],
      [`${NEXT}/ugt-nextjs-auth-setup/SKILL.md`]: [/session\s*→\s*permission\s*→\s*action\s*→\s*audit log/],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [/session\s*→\s*permission\s*→\s*action\s*→\s*audit log/],
    },
  },
  {
    name: 'Audit columns: Id/CreatedAt/UpdatedAt/CreatedBy/UpdatedBy/IsActive/IsDeleted',
    files: {
      [`${CORE}/contracts/database.md`]: [
        /Id/, /CreatedAt/, /UpdatedAt/, /CreatedBy/, /UpdatedBy/, /IsActive/, /IsDeleted/,
      ],
      [`${NEXT}/ugt-nextjs-database-setup/SKILL.md`]: [
        /CreatedAt/, /UpdatedAt/, /CreatedBy/, /UpdatedBy/, /IsActive/, /IsDeleted/,
      ],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [
        /CreatedAt/, /UpdatedAt/, /CreatedBy/, /UpdatedBy/, /IsActive/, /IsDeleted/,
      ],
    },
  },
  {
    name: 'Soft delete: IsDeleted = 1, never hard delete',
    files: {
      [`${CORE}/contracts/database.md`]: [/IsDeleted = 1/i, /never hard delete/i],
      [`${NEXT}/ugt-nextjs-database-setup/SKILL.md`]: [/IsDeleted = 1/i],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [/IsDeleted = 1/i],
    },
  },
  {
    // audit 2026-08-25: design.md was the only contract with no drift check at all
    name: 'Design: primary oklch, DD/MM/YYYY Gregorian, WCAG >= 4.5:1',
    files: {
      [`${CORE}/contracts/design.md`]: [/oklch\(0\.488 0\.243 264\.4\)/, /DD\/MM\/YYYY/, /4\.5:1/],
      [`${NEXT}/ugt-nextjs-design-setup/SKILL.md`]: [/oklch\(0\.488 0\.243 264\.4\)/, /DD\/MM\/YYYY/, /4\.5:1/],
    },
  },
  {
    // audit 2026-08-25: the Secret rule was verbatim-duplicated across the three
    // stack skills with nothing pinning the copies to the contract
    name: 'Secret rule: shell-expanded "$VAR", never Groovy interpolation',
    files: {
      [`${CORE}/contracts/cicd.md`]: [/"\$VAR"/],
      [`${NEXT}/ugt-nextjs-cicd-setup/SKILL.md`]: [/"\$VAR"/, /Groovy/],
      [`${PY}/ugt-python-cicd-setup/SKILL.md`]: [/"\$VAR"/, /Groovy/],
      [`${PHP}/ugt-php-cicd-setup/SKILL.md`]: [/"\$VAR"/, /Groovy/],
    },
  },
  {
    // audit 2026-08-25: the contract used to say "Dependency Scan" while every
    // Jenkinsfile said "OWASP Dependency Check" — the stage list IS the contract
    name: "Stage 6 name: OWASP Dependency Check (contract == Jenkinsfiles)",
    files: {
      [`${CORE}/contracts/cicd.md`]: [/OWASP Dependency Check/],
      [`${NEXT}/ugt-nextjs-cicd-setup/assets/Jenkinsfile`]: [/stage\('OWASP Dependency Check'\)/],
      [`${PY}/ugt-python-cicd-setup/assets/Jenkinsfile`]: [/stage\('OWASP Dependency Check'\)/],
      [`${PHP}/ugt-php-cicd-setup/assets/Jenkinsfile`]: [/stage\('OWASP Dependency Check'\)/],
    },
  },
  {
    // review 2026-09-01: the mattpocock walkthrough is duplicated by design
    // (README ↔ index.html "sync by inspection") — pin the command list +
    // the required setup step so one side can't silently drift
    name: 'Mattpocock flow: 5 commands + setup step present in every copy',
    files: {
      'README.md': [
        /setup-matt-pocock-skills/, /grill-with-docs/, /to-spec/, /to-tickets/,
        /\/implement/, /code-review/,
      ],
      'docs/web/index.html': [
        /setup-matt-pocock-skills/, /grill-with-docs/, /to-spec/, /to-tickets/,
        /\/implement/, /code-review/,
      ],
      '.claude-plugin/marketplace.json': [
        /grill-with-docs → to-spec → to-tickets → implement → code-review/,
      ],
      'plugins/ugt-nextjs-standard-mattpocock/.claude-plugin/plugin.json': [
        /grill-with-docs → to-spec → to-tickets → implement → code-review/,
      ],
    },
  },
  {
    // 4.94.0: REVIEW.md is only read natively by Claude Code Review — every
    // other reviewer sees it because the CLAUDE-block says so. Pin the asset,
    // the copy step, the verify check and the block instruction together.
    name: 'Review policy: REVIEW.md seeded + every reviewer told to read it',
    files: {
      [`${CORE}/contracts/harness.md`]: [/`REVIEW\.md`/, /nit cap ≤ 5/],
      [`${NEXT}/ugt-nextjs-full-setup/assets/REVIEW.md`]: [/at most five Nits/, /## Do not report/],
      [`${NEXT}/ugt-nextjs-full-setup/SKILL.md`]: [/assets\/REVIEW\.md/, /5c\. \*\*`REVIEW\.md`\*\*/],
      [`${NEXT}/ugt-nextjs-full-setup/scripts/verify.mjs`]: [/has\('REVIEW\.md'\)/],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [/## Code review/, /read `REVIEW\.md` first/, /never approves it/],
    },
  },
  {
    // The writer's rule and the reviewer's check are two halves of one policy.
    name: 'Edit scope: CLAUDE-block ↔ REVIEW.md',
    files: {
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [/## Editing existing code/, /Every changed line traces to the request/],
      [`${NEXT}/ugt-nextjs-full-setup/assets/REVIEW.md`]: [/drive-by rename or refactor/],
    },
  },
  {
    // 4.95.0: the env exception list lives in three places and the guard hook
    // enforces it — a list edited in one place only makes the hook deny what
    // the rule allows (or the reverse).
    name: 'Edit guard: hook wired + env exceptions agree with the rule text',
    files: {
      'plugins/ugt-nextjs-platform/hooks/hooks.json': [/"PreToolUse"/, /Write\|Edit\|MultiEdit/, /guard-edits\.mjs/],
      'plugins/ugt-nextjs-platform/scripts/guard-edits.mjs': [/NEXT_PUBLIC_\|NODE_ENV/, /\^\(scripts\|prisma\)\\\//, /<!-- ugt:start/],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [/PreToolUse hook/, /`NEXT_PUBLIC_\*` and `NODE_ENV`/, /`scripts\/`, `prisma\/`/],
      [`${NEXT}/ugt-nextjs-database-setup/assets/rules/ugt-nextjs-database.md`]: [/`NEXT_PUBLIC_\*` and `NODE_ENV`/, /`scripts\/`, `prisma\/`/, /edit-guard hook/],
    },
  },
  {
    // review 2026-09-01: the GLOSSARY.md/docs-adr vs docs/project-context
    // separation rule lives in three places — pin that each copy names all
    // three homes (wording may differ; the cross-reference must not vanish)
    name: 'Knowledge homes: GLOSSARY.md + docs/adr/ + docs/project-context/ cross-referenced',
    files: {
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [
        /GLOSSARY\.md/, /docs\/adr\//, /docs\/project-context\//,
      ],
      'README.md': [/GLOSSARY\.md/, /docs\/adr\//, /docs\/project-context\//],
      'docs/web/index.html': [/GLOSSARY\.md/, /docs\/adr\//, /docs\/project-context\//],
    },
  },
  {
    // review 2026-09-01: pipeline conditionality is resolved at generation
    // time via [PIPELINE:*] spans — pin the markers and the SKILL.md step
    // that consumes them so neither side is edited away alone · 4.85.0: verify.mjs
    // reads the bundle back from the mattpocock-only heading (no enabledPlugins)
    name: 'Pipeline spans: [PIPELINE:*] markers in CLAUDE-block + SKILL.md consumer + verify reader',
    files: {
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [
        /\[PIPELINE:superpowers\]/, /\[PIPELINE:mattpocock\]/, /### Merging a feature branch \(mattpocock\)/,
      ],
      [`${NEXT}/ugt-nextjs-full-setup/SKILL.md`]: [
        /\[PIPELINE/, /Bundle detection/, /Never write `enabledPlugins` for an `@ugt` plugin/, /uninstall <key> --scope project/,
      ],
      [`${NEXT}/ugt-nextjs-full-setup/scripts/verify.mjs`]: [/Merging a feature branch \\\(mattpocock\\\)/],
      // user-scope install only: the shipped settings carry autoUpdate and never enabledPlugins
      [`${NEXT}/ugt-nextjs-full-setup/assets/settings.json`]: [/^(?![\s\S]*enabledPlugins)[\s\S]*"autoUpdate":\s*true/],
    },
  },
  {
    // 2026-09-10: new projects ship `auto`, and every preset prints a dispatch
    // plan before the first spawn — the rule lives in the contract, the skill
    // that owns model-mode.md, the asset full-setup installs, the CLAUDE-block
    // that imports it, and full-setup's own step 4. Pin all five.
    name: 'Model mode: new projects ship auto + dispatch plan printed before spawn',
    files: {
      [`${CORE}/contracts/harness.md`]: [/created once\*\* with the `auto` preset/, /dispatch plan/],
      [`${CORE}/skills/ugt-model-mode/SKILL.md`]: [
        /New projects ship with `auto`/, /## Dispatch plan/, /Show the dispatch plan before the first spawn/,
      ],
      [`${NEXT}/ugt-nextjs-full-setup/assets/state/model-mode.md`]: [
        /Current mode: \*\*auto\*\*/, /Show the dispatch plan before the first spawn/,
      ],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [/print\s+the dispatch plan first/, /new projects start on\s+`auto`/],
      [`${NEXT}/ugt-nextjs-full-setup/SKILL.md`]: [/`model-mode\.md` ships with the `auto`/],
      [`${NEXT}/ugt-nextjs-full-setup/scripts/verify.mjs`]: [/run \/ugt-model-mode auto to create it/],
    },
  },
  {
    // review 2026-09-01: the superpowers pipeline phrase drifted between
    // marketplace.json and the bundle's own plugin.json on day one
    name: 'Superpowers pipeline phrase identical in marketplace + bundle manifest',
    files: {
      '.claude-plugin/marketplace.json': [/brainstorming → plan → TDD → code review/],
      'plugins/ugt-nextjs-standard-superpowers/.claude-plugin/plugin.json': [
        /brainstorming → plan → TDD → code review/,
      ],
    },
  },
  {
    // ugt-core 2.24.0 (C1–C3 of the agent-workflow spec): the size budgets
    // live in the contract table, the SessionStart hook enforces them, and
    // ugt-handoff + the CLAUDE-block restate the handoff numbers. A budget
    // changed in one place makes the hook warn on what the skill allows.
    name: 'Size budgets: contract ↔ hygiene hook ↔ handoff skill ↔ CLAUDE-block',
    files: {
      [`${CORE}/contracts/harness.md`]: [/≤ 8 KB · Done ≤ 10 entries/, /≤ 200 lines · with its `@import`s ≤ 30 KB/, /≤ 5 KB per file/, /≤ 20 KB per file/, /≤ 60 KB per file/, /Knowledge triage \(5-way\)/],
      [`${CORE}/scripts/check-project-hygiene.mjs`]: [/handoff: 8 \* KB/, /handoffDone: 10/, /claudeLines: 200/, /claudeTotal: 30 \* KB/, /ruleAlways: 5 \* KB/, /rulePaths: 20 \* KB/, /contextFile: 60 \* KB/],
      [`${CORE}/hooks/hooks.json`]: [/check-project-hygiene\.mjs/],
      [`${CORE}/skills/ugt-handoff/SKILL.md`]: [/≤ 8 KB, Done ≤ 10/, /5-way triage/, /ugt-behavior-<name>/],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [/`handoff\.md` ≤ 8 KB and Done ≤ 10/, /ugt-behavior-<name>/],
    },
  },
  {
    // ugt-core 2.25.0 (C4/N5): the Definition-of-Done lines live in the
    // contract, the CLAUDE-block that loads every session, and /ugt-done which
    // fills them — a line renamed in one place makes /ugt-done fill a block the
    // session was never told to write.
    name: 'Definition of Done: contract ↔ CLAUDE-block ↔ /ugt-done',
    files: {
      [`${CORE}/contracts/harness.md`]: [/## Batch delivery/, /`Batch:` · `Checked:` ·/, /\| Review \|/, /## Definition of Done/, /\| Business notice \|/, /`\.claude\/rules\/<project>-done\.md`/],
      [`${CORE}/skills/ugt-done/SKILL.md`]: [/Tests: /, /Review: /, /Screen: /, /User docs: /, /Quality: /, /Delivery: /, /Record: /, /Business notice: /, /Cleanup: /],
      [`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`]: [
        /`Tests:` unit · lint · types · build/, /`Review:` who/, /Batch: items done/, /Checked: /, /Next: /, /## Batch — one review, one push, one PR/, /`Screen:` page ·\s+account\/role · dev\/prod/, /`User docs:`/, /`Quality:`/, /`Delivery:`/, /`Record:`/, /`Business notice:` none/, /`Cleanup:` session · worktree · branch/, /`\/ugt-done`/,
      ],
      [`${NEXT}/ugt-nextjs-full-setup/SKILL.md`]: [/`requirements\/raw\/\*\*\/\*\.xlsx`/, /`docs\/business\/`/],
      [`${NEXT}/ugt-nextjs-full-setup/scripts/verify.mjs`]: [/real-data patterns missing/],
      [`${CORE}/scripts/check-done-block.mjs`]: [/'Tests:', 'Review:', 'Screen:', 'User docs:', 'Quality:', 'Delivery:', 'Record:', 'Business notice:', 'Cleanup:'/],
      [`${CORE}/hooks/hooks.json`]: [/"Stop"/, /check-done-block\.mjs/],
    },
  },
  {
    // review of #134: a floating php:8.3-cli / python:3.12-slim tag moved to Debian
    // trixie by itself. Every image the PHP/Python templates build or run in CI must
    // name its Debian release. Dockerfile.wordpress is exempt (wordpress:* has no codename tags).
    name: 'Base images pin the Debian codename (php / python Dockerfiles + python Jenkinsfile toolchain)',
    files: {
      [`${PHP}/ugt-php-cicd-setup/assets/docker/Dockerfile.web`]: [/^FROM php:[\d.]+-apache-bookworm$/m],
      [`${PHP}/ugt-php-cicd-setup/assets/docker/Dockerfile.ci`]: [/^FROM php:[\d.]+-cli-bookworm$/m],
      [`${PY}/ugt-python-cicd-setup/assets/docker/Dockerfile.web`]: [/^FROM python:[\d.]+-slim-bookworm$/m],
      [`${PY}/ugt-python-cicd-setup/assets/docker/Dockerfile.batch`]: [/^FROM python:[\d.]+-slim-bookworm$/m],
      // whole-file: at least one pinned call AND no bare python:X-slim left (a single pinned call must not hide the rest)
      [`${PY}/ugt-python-cicd-setup/assets/Jenkinsfile`]: [/^(?![\s\S]*docker\.image\('python:[\d.]+-slim'\))[\s\S]*docker\.image\('python:[\d.]+-slim-bookworm'\)/],
    },
  },
];

// Version sync — audit 2026-08-25: the README "รุ่นล่าสุด" table sat 1–4
// releases behind plugin.json for months with nothing checking it. Pin the
// README table and the docs/web/index.html version cards to plugin.json.
const VERSION_SOURCES = [
  'ugt-core',
  'ugt-nextjs-platform',
  'ugt-nextjs-standard-superpowers',
  'ugt-nextjs-standard-mattpocock',
  'ugt-php-platform',
  'ugt-python-platform',
  'ugt-devops-mcp',
  'ugt-behavior-pakorn',
  'ugt-gemini-media',
];
const versionCheck = { name: 'Doc versions match plugin.json (README.md + docs/web/index.html + reference.html + slides.html)', files: {} };
try {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  const indexHtml = readFileSync(join(ROOT, 'docs/web/index.html'), 'utf8');
  const referenceHtml = readFileSync(join(ROOT, 'docs/web/reference.html'), 'utf8');
  const slidesHtml = readFileSync(join(ROOT, 'docs/web/slides.html'), 'utf8');
  const problems = [];
  for (const name of VERSION_SOURCES) {
    const { version } = JSON.parse(
      readFileSync(join(ROOT, `plugins/${name}/.claude-plugin/plugin.json`), 'utf8')
    );
    const v = version.replace(/\./g, '\\.');
    if (!new RegExp(`\\|\\s*\`${name}\`\\s*\\|\\s*${v}(\\s|\\b)`).test(readme)) {
      problems.push(`  ✘ README.md — plugin table row for ${name} does not say ${version}`);
    }
    if (!new RegExp(`class="ver">v${v}[^<]*</span>\\s*<h3>${name}</h3>`).test(indexHtml)) {
      problems.push(`  ✘ docs/web/index.html — version card for ${name} does not say v${version}`);
    }
    if (!new RegExp(`<td><code>${name}</code></td><td>${v}</td>`).test(referenceHtml)) {
      problems.push(`  ✘ docs/web/reference.html — plugin table row for ${name} does not say ${version}`);
    }
    // slides.html: version rows + the embedded layer-stack skill count.
    const slideRow = {
      'ugt-nextjs-platform': `class="mono">ugt-nextjs-platform</span><span class="v">${v}<`,
      'ugt-core': `class="mono">ugt-core</span><span class="badge">[^<]*</span><span class="v">${v}<`,
      'ugt-python-platform': `ugt-python-platform ${v}<`,
      'ugt-php-platform': `ugt-php-platform ${v}<`,
    }[name];
    if (slideRow && !new RegExp(slideRow).test(slidesHtml)) {
      problems.push(`  ✘ docs/web/slides.html — version for ${name} does not say ${version}`);
    }
  }
  versionCheck.problems = problems;
} catch (e) {
  versionCheck.problems = [`  ✘ could not read version sources: ${e.message}`];
}

// Web coverage — 2026-12-22: five ugt-core skills had no web page at all, and
// the diagrams were updated in diagrams/ while the inline copies stayed stale.
const webCheck = { name: 'Web pages cover every skill and inline diagrams match docs/web/diagrams/', files: {} };
try {
  const read = (f) => readFileSync(join(ROOT, f), 'utf8');
  const problems = [];
  const reference = read('docs/web/reference.html');
  for (const p of ['ugt-core', 'ugt-nextjs-platform', 'ugt-python-platform', 'ugt-php-platform']) {
    for (const d of readdirSync(join(ROOT, `plugins/${p}/skills`), { withFileTypes: true })) {
      if (d.isDirectory() && !reference.includes(`<section id="skill-${d.name}"`)) {
        problems.push(`  ✘ docs/web/reference.html — no section for skill ${d.name}`);
      }
    }
  }
  const pages = ['index', 'guide', 'reference', 'cheatsheet', 'slides'].map((n) => `docs/web/${n}.html`);
  for (const f of pages) {
    for (const [, id] of read(f).matchAll(/reference\.html#([a-z0-9-]+)/g)) {
      if (!reference.includes(`id="${id}"`)) problems.push(`  ✘ ${f} — link to missing anchor reference.html#${id}`);
    }
  }
  const skillCount = readdirSync(join(ROOT, 'plugins/ugt-nextjs-platform/skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory()).length;
  const diagrams = readdirSync(join(ROOT, 'docs/web/diagrams')).filter((f) => f.endsWith('.html'));
  for (const f of [...pages, ...diagrams.map((d) => `docs/web/diagrams/${d}`)]) {
    for (const m of read(f).matchAll(/ตัวช่วย(?: Next\.js)? (\d+) ตัว/g)) {
      if (Number(m[1]) !== skillCount) problems.push(`  ✘ ${f} — says ${m[1]} helpers, ugt-nextjs-platform has ${skillCount}`);
    }
  }
  // Compare text only: inline copies restyle colours and prefix their ids.
  const svgs = (html) => html.match(/<svg\b[\s\S]*?<\/svg>/g) ?? [];
  const texts = (svg) => (svg.match(/<text\b[^>]*>[\s\S]*?<\/text>/g) ?? []).map((t) => t.replace(/<[^>]+>/g, '').trim()).join('\n');
  for (const d of diagrams) {
    const name = d.replace('.html', '');
    const source = texts(svgs(read(`docs/web/diagrams/${d}`))[0]);
    for (const f of pages) {
      for (const svg of svgs(read(f)).filter((s) => s.includes(`id="${name}-title"`))) {
        if (texts(svg) !== source) problems.push(`  ✘ ${f} — inline diagram ${name} differs from docs/web/diagrams/${d}`);
      }
    }
  }
  webCheck.problems = problems;
} catch (e) {
  webCheck.problems = [`  ✘ could not read web pages: ${e.message}`];
}

// Bundle parity — review 2026-09-01: the two pipeline bundles promise
// "same bundle, different pipeline"; their dependency lists must stay
// identical except for the one orchestration plugin.
const bundleCheck = {
  name: 'Bundle parity: -superpowers / -mattpocock deps identical except pipeline plugin',
};
try {
  const depName = (d) => (typeof d === 'string' ? d : d.name);
  const load = (name) =>
    JSON.parse(readFileSync(join(ROOT, `plugins/${name}/.claude-plugin/plugin.json`), 'utf8'))
      .dependencies.map(depName);
  const sp = load('ugt-nextjs-standard-superpowers').filter((d) => d !== 'superpowers');
  const mp = load('ugt-nextjs-standard-mattpocock').filter((d) => d !== 'mattpocock-skills');
  bundleCheck.problems =
    JSON.stringify(sp.sort()) === JSON.stringify(mp.sort())
      ? []
      : [`  ✘ shared deps differ: superpowers keeps [${sp}] vs mattpocock keeps [${mp}]`];
} catch (e) {
  bundleCheck.problems = [`  ✘ could not compare bundle manifests: ${e.message}`];
}

// .gitignore must not swallow shipped files — review 2026-12-16: `.env.*` once hid
// `.env.*.example` templates, and `git add` skips an ignored file without a word.
// Two ways to go wrong: a tracked file that is now ignored, or a new template-looking
// file (.example / .sample / .template) that was ignored and so never got committed.
// A template hidden by a file-name rule counts (.env.*, *.key, a new *.template, ...).
// A template inside a folder ignored whole (a rule ending in "/": node_modules/, .venv/,
// evals/results/, ...) is skipped: nobody can commit it and there is no folder list to
// keep in step with .gitignore.
const ignoreCheck = {
  name: '.gitignore hides no tracked file and no template file (a folder ignored whole is skipped)',
};
try {
  const lines = (...args) =>
    execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
      .split('\n')
      .filter(Boolean);
  const trackedIgnored = lines('ls-files', '-c', '-i', '--exclude-standard');
  const candidates = lines('ls-files', '-o', '-i', '--exclude-standard').filter((f) =>
    /\.(example|sample|template)(\.|$)/i.test(f),
  );
  // -z: fields are NUL-separated (source, line, pattern, path), so a drive letter in the
  // source path of a global ignore file cannot shift the pattern.
  const why = candidates.length
    ? execFileSync('git', ['check-ignore', '-v', '-z', '--stdin'], {
        cwd: ROOT,
        encoding: 'utf8',
        input: candidates.join('\0') + '\0',
        maxBuffer: 64 * 1024 * 1024,
      }).split('\0')
    : [];
  const templates = [];
  for (let i = 0; i + 3 < why.length; i += 4) {
    if (!why[i + 2].endsWith('/')) templates.push(why[i + 3]);
  }
  ignoreCheck.problems = [
    ...trackedIgnored.map((f) => `  ✘ ${f} — tracked but matched by .gitignore`),
    ...templates.map((f) => `  ✘ ${f} — template-looking file is ignored, so git add skips it`),
  ];
} catch (e) {
  ignoreCheck.problems = [`  ✘ could not run git ls-files: ${e.message}`];
}

// gemini-tts writes the file name the model gives it: its guard has a self-check that must keep passing.
const ttsCheck = { name: 'gemini-tts output_path guard self-check passes (scripts/test-gemini-tts-path.mjs)' };
try {
  execFileSync(process.execPath, [join(ROOT, 'scripts/test-gemini-tts-path.mjs')], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe', timeout: 60000 });
  ttsCheck.problems = [];
} catch (e) {
  const why = String(e.stderr || e.message).split('\n').find((l) => /^\w*Error\b/.test(l)) || String(e.message).split('\n')[0];
  ttsCheck.problems = [`  ✘ ${why.trim()}`];
}

// review of #138: the edit-only-what-was-asked eval ships its own copy of the CLAUDE block. If the
// section changes in the asset but not in the fixture, the eval keeps passing against the old wording.
const editScopeCheck = { name: 'Eval fixture CLAUDE.md carries the same "Editing existing code" section as the asset' };
try {
  const section = (rel) => {
    const m = readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n').match(/^## Editing existing code\n[\s\S]*?(?=^## )/m);
    return m ? m[0].trim() : null;
  };
  const asset = section(`plugins/ugt-nextjs-platform/skills/ugt-nextjs-full-setup/assets/CLAUDE-block.md`);
  const copy = section('plugins/ugt-nextjs-platform/evals/edit-only-what-was-asked/fixture/CLAUDE.md');
  editScopeCheck.problems = !asset || !copy ? ['  ✘ "## Editing existing code" section missing in the asset or the fixture'] : asset === copy ? [] : ['  ✘ fixture/CLAUDE.md differs from assets/CLAUDE-block.md — copy the section over'];
} catch (e) {
  editScopeCheck.problems = [`  ✘ ${e.message}`];
}

// review of 4.114.0: the superpowers variant grew past the 200 lines verify.mjs allows and nothing here saw it.
const BLOCK_MAX = 190; // leaves the project ~10 lines of its own
const variantCheck = { name: `CLAUDE-block: each pipeline variant ≤ ${BLOCK_MAX} lines · batch evals carry the same sections` };
try {
  const read = (rel) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
  const block = read(`${NEXT}/ugt-nextjs-full-setup/assets/CLAUDE-block.md`);
  variantCheck.problems = ['superpowers', 'mattpocock', 'none'].flatMap((v) => {
    const text = block
      .replace(/<!-- \[PIPELINE:([\w|]+)\][\s\S]*?-->\n([\s\S]*?)<!-- \[\/PIPELINE:[\w|]+\] -->\n/g, (_, tags, body) => (tags.split('|').includes(v) ? body : ''));
    const n = text.trimEnd().split('\n').length;
    if (text.includes('PIPELINE:')) return [`  ✘ ${v} — a [PIPELINE] marker was not matched`];
    return n > BLOCK_MAX ? [`  ✘ ${v} — ${n} lines`] : [];
  });
  for (const c of ['done-block-after-edit', 'batch-open-no-push-offer']) {
    const copy = read(`plugins/ugt-nextjs-platform/evals/${c}/fixture/CLAUDE.md`);
    for (const h of ['Batch —', 'Before saying "done"']) {
      const at = (s) => s.slice(s.indexOf(`\n## ${h}`)).match(/^\n## [\s\S]*?(?=\n## |$(?![\s\S]))/)?.[0].trim();
      if (at(block) !== at(copy)) variantCheck.problems.push(`  ✘ ${c}/fixture/CLAUDE.md — "## ${h}" differs from the asset`);
    }
  }
} catch (e) {
  variantCheck.problems = [`  ✘ ${e.message}`];
}

const SPECIAL = [versionCheck, webCheck, bundleCheck, ignoreCheck, ttsCheck, editScopeCheck, variantCheck];

let failed = 0;
for (const check of CHECKS) {
  const problems = [];
  for (const [rel, patterns] of Object.entries(check.files)) {
    let text;
    try {
      text = readFileSync(join(ROOT, rel), 'utf8');
    } catch {
      problems.push(`  ✘ ${rel} — file missing`);
      continue;
    }
    const misses = patterns.filter((re) => !re.test(text));
    if (misses.length > 0) {
      problems.push(`  ✘ ${rel} — no match for: ${misses.map((re) => re.source).join(' · ')}`);
    }
  }
  if (problems.length === 0) {
    console.log(`✔ ${check.name}`);
  } else {
    failed += 1;
    console.log(`✘ ${check.name}`);
    for (const p of problems) console.log(p);
  }
}

for (const special of SPECIAL) {
  if (special.problems.length === 0) {
    console.log(`✔ ${special.name}`);
  } else {
    failed += 1;
    console.log(`✘ ${special.name}`);
    for (const p of special.problems) console.log(p);
  }
}

if (failed > 0) {
  console.log(`\n${failed} check(s) failed — contract and copies disagree. Fix before release.`);
  process.exit(1);
}
console.log(`\nAll ${CHECKS.length + SPECIAL.length} checks passed — no contract drift.`);
