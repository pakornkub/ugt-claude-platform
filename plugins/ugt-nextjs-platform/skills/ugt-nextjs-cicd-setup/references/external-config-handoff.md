# External Config Handoff — one table, this project's real names

Everything below is manual work outside the repo: things to create in Jenkins,
SonarQube, and (if SSO is on) Keycloak. The full explanations, screenshots-in-
words, and troubleshooting live in `jenkins-one-time-setup.md`,
`sonarqube-setup.md`, and `ugt-nextjs-auth-setup`'s `references/keycloak-client.md`
— this file exists so the admin doesn't have to cross-reference three documents
to find one project's exact names. **Fill in every `__PLACEHOLDER__` with this
project's real substituted values before handing it over** — same values
already used when copying the Jenkinsfile/sonar-project.properties (§4.2).

Server-level Jenkins setup (plugins, tools, the `NodeJS-22`/`SonarQube-Scanner`/
`Dependency-Check` tool names, the `nvd` credential, global `NOTIFY_EMAIL`/
`NOTIFY_FROM`) is **done once per Jenkins instance**, not per project — if this
is not the first project on this server, skip straight to the project-level
rows below. Full checklist: `jenkins-one-time-setup.md` §A.

## Project-level handoff table

| # | System | Item | Name/value for **this project** | Notes |
| --- | --- | --- | --- | --- |
| 1 | Jenkins | Credential — prod env | `env-__PROJECT_NAME__` (Secret file) | Upload the prod `.env` contents. Deploy stage `cp`s it to `.env` in the workspace. |
| 2 | Jenkins | Credential — dev env | `env-__PROJECT_NAME__-dev` (Secret file) | Dev database in `DATABASE_URL` + fresh app secrets (`BETTER_AUTH_SECRET`, `CRON_SECRET`, …) — never prod's. The SQL login is the one shared value: the project owner's single login on prod and dev (org rule 2026-11-16, admin-handoff table A). |
| 3 | Jenkins | Credential — Sentry DSN | `sentry-dsn-__PROJECT_NAME__` (Secret text) | Only if the project uses Sentry — delete this row otherwise. |
| 4 | Jenkins | Pipeline jobs | Two **Pipeline** jobs: `__PROJECT_NAME__` (`*/main`) + `__PROJECT_NAME__-dev` (`*/develop`) — never Multibranch · Pipeline script from SCM, Script Path `Jenkinsfile`, **Lightweight checkout disabled**, trigger "GitHub hook trigger for GITScm polling" | See `jenkins-project-setup.md` §B2. |
| 5 | Jenkins | GitHub webhook | `<jenkins-url>/github-webhook/`, json, push only, SSL verification disabled | See `jenkins-project-setup.md` §B3. |
| 6 | Reverse proxy | Project entry (prod + dev) | `__BASE_PATH_PROD__` → port `APP_PORT` prod · `__BASE_PATH_DEV__` → port `APP_PORT` dev (+ upload size limit, + block `<basePath>/api/cron/` from outside, when those apply) | In words only — the admin writes the entry like the server's other projects; no config snippet (`jenkins-project-setup.md` §B4). Ports `__PORT_PROD__`/`__PORT_DEV__` are proposed defaults — row 7 returns the real ones. |
| 7 | Jenkins | **→ Return to dev team:** `APP_PORT` (prod + dev) | Host ports actually assigned for this project's containers | **Required — dev team is holding `3000`/`3001` as a placeholder until this comes back.** Feeds `APP_PORT` in `.env`/`.env.dev` (§4.2) and the reverse-proxy block above (row 6). |
| 8 | SonarQube | Project — prod | Key `__PROJECT_NAME__`, name `__PROJECT_DISPLAY_NAME__` | |
| 9 | SonarQube | Project — dev | Key `__PROJECT_NAME__-dev`, name `__PROJECT_DISPLAY_NAME__ (Dev)` | |
| 10 | SonarQube | Quality Gate | prod → `UGT way` · dev → `UGT develop way` | |
| 11 | SonarQube | Webhook → Jenkins | `<jenkins-url>/sonarqube-webhook/` | Without this, `waitForQualityGate` hangs forever. |
| 12 | Keycloak [SSO only] | Clients | Two confidential clients, PKCE S256: `__PROJECT_NAME__` (redirect `__APP_URL_PROD__/api/auth/callback/keycloak` + `http://localhost:3000__BASE_PATH_PROD__/api/auth/callback/keycloak`) and `__PROJECT_NAME__-dev` (redirect `__APP_URL_DEV__/api/auth/callback/keycloak` + `http://localhost:3000__BASE_PATH_DEV__/api/auth/callback/keycloak`) | Every other field: admin-handoff table G. Delete this row and #13 if SSO is not selected. |
| 13 | Keycloak [SSO only] | Env vars to collect | `KEYCLOAK_CLIENT_SECRET` of each client — issuer (`<domain>/keycloak/realms/ugt`) and client IDs are already in the env files | Verify the issuer via `<issuer>/.well-known/openid-configuration`. |

## After filling it in

- [ ] Every `__PLACEHOLDER__` above replaced with the real value (grep the
      rendered file for `__` to catch anything missed)
- [ ] Rows for unselected modules (Sentry, SSO) deleted, not left blank
- [ ] Row 7 (`APP_PORT`) flagged clearly as a value the admin must send back, not just fill in
- [ ] Handed to whoever holds Jenkins/SonarQube/Keycloak admin access — or run
      through `/ugt-provision`, which creates rows 1–2, 4–5, 8–10 and 12
