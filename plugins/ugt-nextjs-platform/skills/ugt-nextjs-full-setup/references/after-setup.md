# After setup — from "installed" to "deployed"

Full setup ends with files in a working tree. This is the road from there, in
order. It goes into the closing message (section 3) as a numbered list with this
project's names filled in, and stays in `handoff.md` Next as the "Ship the setup"
line until the setup is merged and step 6 is finished or handed to the admin
(then the line says "ส่ง admin แล้ว <date>", and feature work can start).

| # | Step | Done when |
| --- | --- | --- |
| 1 | **Commit** on a branch of its own (`chore/org-setup`), one commit per module where it is easy. Commit only on the user's yes | `git status` is clean |
| 2 | **Known failures out first**: `npm audit --audit-level=high`, `npm run lint`, `npm run test:coverage`, `npm run build` | all four exit 0 |
| 3 | **Test in container** (`/ugt-nextjs-system-test`) — the first time the migrations meet a real SQL Server and the screens meet real data | report has no FAIL left, or the user skipped it |
| 4 | **Review** the branch with the installed pipeline's review (`REVIEW.md` is the policy). On an existing app point it at what setup rewrote: the mapping between screen and table, saving and clearing a field, every component that was swapped | findings fixed, and the fixes tested on screen too |
| 5 | **Push + PR into `develop`** | merged |
| 6 | **`/ugt-provision`** — server side, dev build, test on dev, then `develop` → `main` = prod. No server rights → `docs/admin-handoff.md` to the admin | the script says nothing is left |

- `main` = prod and `develop` = dev. No `develop` yet → create it from `main`
  (`git switch -c develop main`, push) before the PR. The user chose no dev (line `[NODEV]` of
  cicd-setup, kept in `docs/admin-handoff.md`) → no `develop`: the PR goes into `main`.
- **Something already deploys this repo** (an older Jenkins job, a script) → ask which
  branch it builds from before the first push: a merge there is a deploy.
- Step 3 skipped ("รอ admin", "ข้าม container test") → the user's call, at any time. Say once what
  it costs: the first run of the migrations is then the dev build on Jenkins. Write
  `· container test: ข้าม <date> — ผู้ใช้เลือก (<เหตุผล>)` at the end of the "Ship the setup" line in `handoff.md`
  (Done is trimmed to 10 entries) and go on to step 4: nothing proposes it again. The live test on dev stays.
- **No `Jenkinsfile`** (CI not installed) → the road ends at step 5, with a PR into the branch the
  team works on: no `develop` needed, no `/ugt-provision`; delete the "Ship the setup" line once it is merged. CI later → `/ugt-nextjs-cicd-setup`.
- **Full setup is not run again** after this. Later: one more module → that module's own
  skill, or `/ugt-nextjs-full-setup เพิ่ม <ส่วน>` for several · plugin updated →
  `/ugt-nextjs-kit-sync`.

## Existing Jenkinsfile

`/ugt-provision` makes two jobs from one `Jenkinsfile`: `<project>` on `main` and
`<project>-dev` on `develop`. A file written for one environment would let the dev
build replace production. Check these before step 5, and add what is missing by merging:

| Must depend on the branch | Kit convention |
| --- | --- |
| branch name in a plain Pipeline job | `env.BRANCH_NAME ?: env.GIT_BRANCH?.tokenize('/')?.last()` |
| secret file credential | `env-<project>` / `env-<project>-dev` |
| compose file + compose project name | `docker-compose.yml` / `docker-compose.dev.yml`, `-p <project>[-dev]` |
| container name, host port, basePath | `-dev` suffix, `APP_PORT` from the env file |
| SonarQube project key | `<project>` / `<project>-dev` |
| deploy stage | runs on `main` and `develop` only |

The user does not want the merge → record a `⚠ deviation`, and `/ugt-provision` stops
at step 1: only the existing job keeps working.
