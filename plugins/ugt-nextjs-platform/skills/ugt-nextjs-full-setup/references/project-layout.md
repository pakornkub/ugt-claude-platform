# Folder layout and document homes

Two things every project ends full setup with, whichever modules it takes: the
standard folder layout, and each document in its standard file.

## 1. Which layout

Next.js itself prescribes none: `app/` sits at the project root or under
`src/`, config files at the root. The org kit, its pipeline and its scripts
expect the app at the **repo root**. So:

| What the repo holds | Layout | Do |
| --- | --- | --- |
| One Next.js app at the root (`app/` or `src/app/`) | standard | nothing — never move `src/app` to `app` or back |
| One Next.js app in a subfolder, no other running service | app at the repo root | **propose the move** (default: ย้าย) |
| Next.js + a Python or Rust service that runs in production | `frontend/` + `backend/`, each with its own manifest and Dockerfile; compose, `Jenkinsfile`, `docs/`, `CLAUDE.md` at the root | keep it split; propose a rename only when the names say nothing (`app1/`, `new/`) |
| Several apps, or JS packages shared between apps | `apps/*` + `packages/*` (Turborepo / npm workspaces) | keep it if it is there; never introduce it for one app |

- Python or Rust that only prepares data or runs by hand is not a service: it
  goes in `scripts/`, and the app still moves to the root.
- Python backend: `backend/pyproject.toml` (or `requirements.txt`), code in
  `backend/app/`. Rust backend: `backend/Cargo.toml`, code in `backend/src/`;
  more than one crate → a Cargo workspace whose crates sit in `crates/*`.
- Mixed repo, delivery: this kit covers the Next.js half only, and
  `ugt-python-cicd-setup` the Python half; there is no Rust module and no kit
  Jenkinsfile that builds both. Say so before installing CI.

## 2. The question (Q0d, same interview batch)

"แอปอยู่ใน `<folder>/` ย้ายขึ้นมาที่ root ตามมาตรฐานไหม (ค่าเริ่มต้น: ย้าย)" —
with the files that will change. Ask first what else writes this folder: a
README or script that says the code is **copied from another repo** means the
next copy brings the old layout back. Then the user picks the master repo
before anything moves. Answer "ไม่ย้าย" → `module-fit.md` §App in a subfolder,
plus a `⚠ deviation` line (§3 of the SKILL).

## 3. The move — before any module, in its own commit

1. Clean working tree and a branch. Uncommitted work → stop and ask.
2. Files present in both places (`.gitignore`, `.dockerignore`, `README.md`,
   `.env.example`, `package.json`): merge by hand, list them. Never let one
   overwrite the other.
3. `git mv` every tracked item of the folder, dotfiles included. Untracked
   `.env*` files move too; `node_modules/`, `.next/` do not — reinstall.
4. Search the whole repo for the old folder name and fix each hit:
   `Jenkinsfile` (`dir('…')`, `cd …`), compose `build.context` / `dockerfile`,
   `COPY` lines, `sonar.sources` / `sonar.tests` / lcov path, `tsconfig` paths,
   README commands, scripts.
5. `npm ci`, then build, lint and whatever tests exist — same result as before
   the move. Then commit the move alone: git keeps the history, and it can be
   reverted without losing the modules.

No shell → a move cannot be done by rewriting files. Give the exact commands
under "ยังไม่ได้รัน", ask the user to run them, and continue once they have.

## 4. Document homes — required, not a module

| Content | Home |
| --- | --- |
| Anything an admin has to do: Jenkins job, credentials, SonarQube, Keycloak, DB, reverse proxy, server folders | `docs/admin-handoff.md` |
| Architecture, business rules, API, known problems, feature status | `docs/project-context/*` |
| Design agreement | `docs/DESIGN.md` |
| Work in flight | `.claude/state/handoff.md` |
| What the app is, how to run it on a laptop, links to the files above | `README.md` |

- A project that already wrote this down elsewhere ("One-time setup" in the
  README, `DEPLOY.md`, `NOTES.md`) → **move the content into the home** and
  leave a link in its place. Never leave both, never drop a line: what fits no
  row of the template goes in the closing summary. "มีใน README แล้ว" is not a
  reason to skip the file.
- `docs/admin-handoff.md` is required whenever the repo deploys: a
  `Jenkinsfile` is there, whether this run wrote it or the project did. For a
  project's own `Jenkinsfile`, take job names, credential IDs and ports from
  **that file and its compose**, not from the kit's defaults.
- Tell the user the list of moves in the plan; it needs no separate yes.
