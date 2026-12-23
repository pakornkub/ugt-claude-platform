---
name: ugt-nextjs-test-lint-setup
description: >
  Use when a Next.js/TypeScript project needs its test and code-quality tooling
  so the org CI pipeline can pass — Vitest (JUnit output + lcov coverage),
  ESLint, Prettier, husky/lint-staged pre-commit — or when the pipeline already
  fails at the Code Quality / Unit Tests / Quality Gate stages because `lint`,
  `format:check`, `test:coverage` or `build` is missing, no
  `test-results/junit.xml` is produced, or coverage isn't readable by SonarQube.
  Triggers: "ตั้ง test", "ใส่ vitest", "ยังไม่มี test เลย", "ตั้ง eslint /
  prettier", "pipeline แดงที่ lint", "coverage ไม่ขึ้นใน sonar". Run before
  ugt-nextjs-cicd-setup — the Jenkins pipeline calls these four npm scripts by
  exact name and goes red if any is absent. Don't use for writing the tests
  themselves (normal dev work) or for Jenkins/SonarQube server config (→
  ugt-nextjs-cicd-setup). Formerly ugt-nextjs-quality-setup.
---

# UGT Test-Lint Setup — Vitest / ESLint / Prettier so the pipeline can pass

## Overview

The org pipeline calls **4 npm scripts by exact name** and enforces a Quality
Gate that needs both a JUnit report and lcov coverage. This skill installs the
project-side tooling before `ugt-nextjs-cicd-setup` lays the pipeline down. Starter
code lives in `assets/`.

## Org Standards

| Rule | Why |
| --- | --- |
| npm scripts must be named **`lint`, `format:check`, `test:coverage`, `build`** | The Jenkinsfile calls them literally (Code Quality runs `lint` + `format:check` in parallel — its third branch is `npx tsc --noEmit`, not an npm script; then Unit Tests runs `test:coverage` and Build runs `build`) — wrong name = instant red stage |
| The test runner must emit **`test-results/junit.xml` when `CI=true`** | The Unit Tests stage's `junit` publisher reads this file; no file = no test results on the build page |
| Coverage must emit **lcov** | SonarQube reads it via `sonar.javascript.lcov.reportPaths` — without lcov, `new_coverage` reads 0% and nothing warns (the gate is ≥ 0%) |
| `coverage.include` must cover **all real source** | Including only dirs that already have tests inflates coverage — the number looks fine while the code is untested |
| Tests must run with **no real env** (`SKIP_ENV_VALIDATION=1`) | No secrets needed on CI just to run unit tests |
| Pre-commit runs **prettier + eslint --fix** via lint-staged | Kills the "pushed, pipeline red over formatting" loop — the most common early-project build breaker |
| Tests are written **with** the feature | The gate measures **new code** — new code without tests fails the whole PR even when overall project coverage is high |

## Interview

**อ่านจากโค้ดก่อน อย่าถามสิ่งที่ `package.json` ตอบได้** — tooling ที่มีอยู่
(jest/eslint/prettier ใน deps + config files), dirs ที่มีจริง, และ Tailwind
(`tailwindcss` ใน deps + `@import "tailwindcss"` ใน globals.css) ตรวจเองทั้งหมด
คำถามเดียวที่เป็นการตัดสินใจจริง:

1. [เมื่อเจอ jest] migrate เป็น vitest หรือคง jest ไว้ (ปรับ reporters ให้
   pipeline อ่านได้)? — เสนอ migrate เป็น default พร้อมเหตุผล · ของเดิม
   (eslint/prettier config) = merge เสมอ ไม่ overwrite แล้วสรุปแผน merge
   ให้ยืนยันหนึ่งครั้ง

## Setup Steps

### 1. Dependencies

```bash
npm i -D vitest @vitest/coverage-v8 @vitejs/plugin-react jsdom \
  @testing-library/react @testing-library/jest-dom @testing-library/user-event \
  eslint eslint-config-next prettier prettier-plugin-tailwindcss \
  husky lint-staged
```

(No Tailwind → drop `prettier-plugin-tailwindcss`.) **No shell?** Add these packages to `package.json` by hand at the same ranges and list the commands under "ยังไม่ได้รัน" — `ugt-nextjs-full-setup` §3 *No shell*.

### 2. Copy assets

| Asset | Destination |
| --- | --- |
| `assets/vitest.config.ts` | `vitest.config.ts` |
| `assets/vitest.setup.ts` | `vitest.setup.ts` |
| `assets/vitest.server-only-stub.js` | `vitest.server-only-stub.js` |
| `assets/eslint.config.mjs` | `eslint.config.mjs` |
| `assets/prettierrc.json` | `.prettierrc` |
| `assets/prettierignore` | `.prettierignore` |
| `assets/husky-pre-commit` | `.husky/pre-commit` |
| `assets/rules/ugt-nextjs-code.md` | `.claude/rules/ugt-nextjs-code.md` (whole-file overwritable on plugin update) |

No placeholders to substitute — but adjust `coverage.include` in
`vitest.config.ts` to the layout you detected (§Interview: read it from the
project, don't ask).

### 3. Add scripts + lint-staged to `package.json`

**Merge in — never overwrite existing `scripts`:**

```json
{
  "scripts": {
    "lint": "eslint",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "build": "next build",
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["prettier --write", "eslint --fix"],
    "*.{json,md,css,yml,yaml}": ["prettier --write"]
  }
}
```

(`build` มักมีอยู่แล้วจาก create-next-app — ถ้ามี ให้คงของโปรเจคไว้; ที่ต้องมีเพราะ
Jenkinsfile กับ verify script เรียกทั้งสี่ตัวตามชื่อเป๊ะ)

**Root `CLAUDE.md` already has the ugt block** (full-setup ran earlier without
this module) → add the Commands lines it left out: `npm run lint`,
`npm run format:check`, `npm run test:coverage`.

### 3.5 gitignore ผลพลอยได้ของ test

เติมสองบรรทัดนี้ลง `.gitignore` (ถ้ายังไม่มี) — checklist และ verify script
เช็คข้อนี้เป็น FAIL จึงต้องเป็นขั้นติดตั้ง ไม่ใช่แค่ข้อตรวจ:

```
coverage/
test-results/
```

### 4. Enable husky

```bash
npx husky init      # creates .husky/ + the prepare script (if absent)
```

Then copy `assets/husky-pre-commit` over `.husky/pre-commit`
(`husky init` generates a sample that runs `npm test` — replace it with
`npx lint-staged`, because running the whole test suite on commit pushes people
to `--no-verify`).

### 5. Prove it works

```bash
npm run lint && npm run format:check && npm run test:coverage
CI=true npm run test:coverage && ls test-results/junit.xml coverage/lcov.info
```

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| `reporters: process.env.CI ? [..., 'junit'] : [...]` | junit always on (report files litter every local run) |
| Stub `server-only` with a file in the project | Alias into `node_modules/next` (breaks in worktrees without a full install) |
| Restate the eslint-config-next defaults in `globalIgnores` so the whole ignore surface is readable in one place | Claim it is required — global ignores **accumulate**, they never replace next's set |

## Verification Checklist

**Run the script first** (cwd = target project root):

```bash
node <skill-dir>/scripts/verify.mjs
```

- [ ] `package.json` has all 4 scripts: `lint`, `format:check`, `test:coverage`, `build`
- [ ] `npm run lint` passes · `npm run format:check` passes
- [ ] `CI=true npm run test:coverage` actually produces **`test-results/junit.xml`**
- [ ] **`coverage/lcov.info`** actually produced
- [ ] `coverage.include` covers every source dir (not just dirs that have tests)
- [ ] `test.env` has `SKIP_ENV_VALIDATION: '1'` — tests run without `.env.local`
- [ ] `eslint.config.mjs` ignores `.next/`, `out/`, `build/`, `next-env.d.ts`, `coverage/`, `.claude/worktrees/`
      (and `.prettierignore` the last one) — else one worktree makes `npm run lint` report thousands of errors
- [ ] `.husky/pre-commit` runs `npx lint-staged` and `package.json` has the `lint-staged` block
- [ ] One trial commit → pre-commit fires (auto-formats files)
- [ ] `coverage/`, `test-results/` are gitignored
