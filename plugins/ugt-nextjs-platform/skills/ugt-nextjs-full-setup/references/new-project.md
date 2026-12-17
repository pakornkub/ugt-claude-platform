# New project — create the Next.js app in an empty folder

Runs once, **after the §2 interview** (it needs the kebab-case project name,
Q6) and **before §3's first module** — Database installs packages into a
`package.json` that must already exist. Only for a folder with no app code in
any language; documents, `.claude/`, `.git` and a README do not count as code.

Skip §2 Q0–Q0c: there is no UI, data layer or login to preserve. If
`docs/requirements-brief/` exists, take the Mail / Upload defaults from it
and confirm them in the interview.

## Create it in a temp folder, then copy it in

Git Bash, cwd = project root, `<slug>` = the project name from Q6. Run it as
one command — it stops at the first failure and never deletes anything:

```bash
T=$(mktemp -d) && npx --yes create-next-app@latest "$T/<slug>" --ts --tailwind \
  --eslint --app --no-src-dir --import-alias "@/*" --use-npm --skip-install \
  --disable-git --yes \
  && sed -i -E '/^ *(cacheComponents|partialPrefetching):/d' "$T/<slug>/next.config.ts" \
  && { cp -rn "$T/<slug>/." .; npm install; }
```

`cp -n` never overwrites a file the project already has. The `sed` drops two
flags create-next-app 16.5 turns on: with `cacheComponents`, `next build` fails on
the kit's `export const dynamic` (`/api/health`, cron routes), and
`partialPrefetching` cannot stay without it.

Why not inside the project (failures reproduced 2026-12-17):

- `create-next-app .` takes the package name from the **folder** name and
  refuses capitals, spaces and Thai (`npm naming restrictions`), and refuses a
  folder that already holds `README.md` or `CLAUDE.md`;
- a `<slug>/` subfolder may already exist with the user's documents in it —
  cleaning it up afterwards would delete them.

Then:

1. A `.gitignore` that existed before was kept — make sure it covers
   `node_modules`, `.next`, `next-env.d.ts` and `.env*`. Either way add
   `!.env.example` **after** the `.env*` line, or the example file is never
   committed.
2. No `.git` in this folder → `git init` (a repository in a parent folder does
   not count).
3. Continue with §3 as a **bare scaffold** — design-setup takes its
   fresh-project interview; its `shadcn init` runs on this app unchanged.

`npm install` fails with `ETARGET … next@<version>` → the release is minutes old;
run `npm install` again.

**No shell** → never hand-write the scaffold. Put the commands above first
under "ยังไม่ได้รัน", tell the user to run them, and stop before §3.
