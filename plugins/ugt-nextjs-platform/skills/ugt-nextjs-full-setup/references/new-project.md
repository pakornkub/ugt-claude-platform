# New project — create the Next.js app in an empty folder

Runs once, **after the §2 interview** (it needs the kebab-case project name,
Q6) and **before §3's first module** — Database installs packages into a
`package.json` that must already exist. Only for a folder with no app code in
any language; documents, `.claude/`, `.git` and a README do not count as code.

Skip §2 Q0–Q0c: there is no UI, data layer or login to preserve. If
`docs/requirements-brief/` exists, take the Mail / Upload defaults from it
and confirm them in the interview.

## Create it in a subfolder, then move it up

Git Bash, cwd = project root, `<slug>` = the project name from Q6:

```bash
npx --yes create-next-app@latest <slug> --ts --tailwind --eslint --app \
  --no-src-dir --import-alias "@/*" --use-npm --skip-install --disable-git --yes
cp -rn <slug>/. .          # -n: never overwrites a file the project already has
rm -rf <slug>
npm install
```

Why not `create-next-app .` (both failures reproduced 2026-12-17):

- it takes the package name from the **folder** name and refuses capitals,
  spaces and Thai (`npm naming restrictions`);
- it refuses a folder that already holds `README.md` or `CLAUDE.md`.

Then:

1. A `.gitignore` that existed before was kept — make sure it covers
   `node_modules`, `.next`, `next-env.d.ts` and `.env*`.
2. No git repository yet → `git init`.
3. Continue with §3 as a **bare scaffold** — design-setup takes its
   fresh-project interview; its `shadcn init` runs on this app unchanged.

**No shell** → never hand-write the scaffold. Put the commands above first
under "ยังไม่ได้รัน", tell the user to run them, and stop before §3.
