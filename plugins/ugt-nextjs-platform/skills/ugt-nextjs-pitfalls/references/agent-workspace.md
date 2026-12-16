# Agent workspace — several sessions, one repo

Traps of the working copy itself, not of the code: they hit when more than one
Claude session works in the same repo, or one works in a git worktree. Each
one cost a real project a broken develop build or a half-deleted
`node_modules`.

## 1. The main folder is shared — never switch its branch

Other sessions read and edit files in the main folder while you work. A
`git checkout` / `git switch` there swaps the files under them: their next
edit lands on the wrong branch, or their build runs code they never saw.

| Need | Do |
| --- | --- |
| Read a file as it is on another branch | `git show <ref>:<path>` |
| Diff against another branch | `git diff <ref> -- <path>` |
| Build or run another branch | `git worktree add .claude/worktrees/<name> <ref>` |
| Bring the main folder's `develop` up to date | `git pull --ff-only` (no checkout) — only when its status is clean |

## 2. `cd` does not carry between shell calls

Each tool call starts again in the session's folder, so a `cd` in one call is
gone in the next — the following `git commit` runs in the main folder, on
the main folder's branch. Use absolute paths, `git -C <dir> …`, or `cd <dir> &&`
inside the same call.

## 3. A worktree has no `.env.local` and no `node_modules`

Both are git-ignored, so `git worktree add` leaves them behind.

- `node_modules`: link the main folder's copy (Windows:
  `cmd //c mklink /J <wt>\node_modules <main>\node_modules`) instead of a
  fresh install. Turbopack does not follow that junction, so `next build`
  fails in the worktree on imports that build fine in the main folder → build
  check with **`npx next build --webpack`**. Skipping the build because "it
  can't run in a worktree" is how a client import that reached Prisma
  merged and broke develop (module-boundaries §2).
- `.env.local`: `tsc`, `vitest` and `prisma generate` need none. Migrate, seed
  or a full build need it — copy it in for that run, delete it right after,
  never `git add` it.
- Tools run from the main folder walk into it: `npm run lint` (bare `eslint`)
  reports thousands of errors on clean code, `prettier --check .` fails on
  another branch's files. Ignore `.claude/worktrees/**` in `eslint.config.mjs`
  and `.claude/worktrees/` in `.prettierignore` (in the kit since `unreleased`;
  vitest already ignored it). Origin: ugt-hrms 2026-08-24, ugt-customer-portal 2026-08-25.
- Removing the worktree: unlink the junction first (`cmd //c rmdir
  <wt>\node_modules`), check `<wt>\node_modules` is gone, **then** `git worktree
  remove`. Through a live junction the remove deletes the main folder's
  packages (`@prisma/client`, `tedious`, … vanish) → `npm install`,
  `git restore package-lock.json`, `npx prisma generate`.
- Edits ignored by the dev server in a worktree → delete `.next` and restart
  (Quick Rules).

## 4. Auto mode blocks some DevOps calls — route around, don't fight

| Blocked | Instead |
| --- | --- |
| A token typed into a command (`curl -u <token>: …`) | Read it from the user's environment inside the call (`$SONAR_TOKEN`, `process.env.SONAR_TOKEN`) — never echo it |
| Marking a SonarQube hotspot Safe / Fixed through the API | Name the hotspot and its reason; the user marks it in the SonarQube UI |
| A vulnerable dependency answered by editing the OWASP suppression file | `overrides` in `package.json` to a fixed version; suppression only after the user reviews it |

A blocked call is the user's decision point, not an error to retry in another
form.
