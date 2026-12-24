---
name: ugt-nextjs-database-setup
description: >
  Use when a project needs SQL Server through Prisma — "ต่อ database", "ใช้ SQL
  Server", "ตั้ง prisma", "ยังไม่มี DB เลย" — or when designing any new table,
  column, stored procedure, view or migration, because the org naming convention
  and audit columns are mandatory and expensive to change later. Load it before
  touching `prisma/schema.prisma`, even for a one-field change. Also for raw SQL
  / `EXEC usp_*` calls, reading across a linked server, a one-off script that
  fixes prod data ("แก้ข้อมูลใน prod", "สคริปต์ให้ DBA รัน"), type-safe env
  validation, and MSSQL/Prisma errors: a stored procedure that times out, GROUP BY
  error 8120, a column rename that would drop data, filtered indexes
  (`Incorrect syntax near 'NOT'`), numbers in name columns after a migration,
  `url` in the wrong place breaking generate, `next build` panicking over
  `powershell-utils`. Not for the auth/RBAC tables (→ ugt-nextjs-auth-setup) or
  CI (→ ugt-nextjs-cicd-setup).
---

# UGT Database Setup — SQL Server via Prisma

## Overview

This skill wires SQL Server into a project that has no DB yet (often
AI-generated) per org standards: connection through `@prisma/adapter-mssql`,
table/column/SP/function naming conventions, env validation via t3-env, and
safe raw-SQL patterns. Deep detail lives in `references/` — starter code in
`assets/`.

## Org Standards

Database-level standards every project shares:

| Named object | Convention | Example |
| --- | --- | --- |
| Table (app-owned) | **PascalCase plural**, no prefix | `Items`, `LeaveRequests`, `AppSettings` |
| Read-only table (external system dumps) | group prefix `__EXT___` | `__EXT___WeeklySummary` |
| Column | **PascalCase** | `Id`, `CreatedAt`, `EmpCode` |
| Stored procedure | `usp_*` (PascalCase after) | `usp_RecalculateWeeklySummary` |
| Function (scalar/TVF) | `fn*` | `fnGetScheduleActual` |
| View | `vw*` | `vwEmployee` |
| T-SQL reserved words | **never as column names** — add a qualifier | `key`→`SettingKey`, `group`→`GroupName` |

**Standard audit columns** — app-owned master/transaction tables must carry:
`Id`, `CreatedAt`, `UpdatedAt`, `CreatedBy`, `UpdatedBy`, `IsActive`, `IsDeleted`
(soft delete via `IsDeleted = 1` — never hard-delete data that needs history)

**Read-only rule**: tables prefixed `__EXT___` and views/tables on a linked
server are SELECT-only, always — no INSERT/UPDATE/DELETE from the app; to
adjust values, create an app-side override table and overlay at read time.

Full detail (reserved-word table, rationale per rule) → `references/naming-conventions.md`

## Interview — ask the user before starting (one batch)

1. **Database name** — propose `<GROUP>_<PascalCase>` from the project name
   (`ugt-wisdom-hub` → `UGT_WisdomHub`, dev `UGT_WisdomHub_DEV`), never the slug; given a
   slug → show the standard name and ask once. Does it already exist? (existing → keep its name, → introspect /
   `migrate resolve`; new → `migrate dev` from the start)
2. **Server/instance + port** — this skill wires ONE `DATABASE_URL`
   (`.env.local` = the dev/local DB); the dev/prod split arrives later with
   cicd-setup §4.5 (`env-<project>` / `env-<project>-dev` credentials), so
   don't ask "separate dev and prod?" here — nothing in this skill consumes
   the answer. **SQL login** = the project owner's own SQL login — one name on
   both prod and dev, created by the admin team (cicd admin-handoff table A);
   ask who the owner is and, if the login already exists, its name — never
   propose per-environment `<project>_app` / `<project>_dev` logins
3. Will it call **stored procedures** or read across a **linked server**?
   (affects the raw-SQL patterns — and `requestTimeout`: the copied
   `lib/prisma.ts` ships 5 นาที for long SPs; **no SPs → lower it to the
   mssql default 15s** in that file, a hung query should fail fast).
   **Linked server = yes → also ask the full four-part name of every object
   read** (`<server>.<db>.<schema>.<view>`, e.g. `HRLINK.HRDB.dbo.vwEmployee`)
   and its columns — `raw-sql-and-sp.md` §Linked server needs them verbatim;
   an installer left to guess invents a DB/view name that fails at runtime.
   SP = yes → the SP's parameter list, for the same reason. **"ไม่แน่ใจ" or a two/three-part
   name is not an answer**: a view on another server fails only once dev runs. Ask who
   owns the view, and until the server is known keep it as an open question in `handoff.md`.
   **Existing app** → grep the code for view names first and ask with that list.
4. **[Existing project] มี data layer เดิมไหม — และย้ายตอนนี้ไหม?** Under
   full-setup, §1 there already inventoried it (SQLite / mock modules / JSON
   fixtures / localStorage) and §2 Q0b holds the answer — don't re-ask.
   Standalone: look before asking (grep list in
   `references/prototype-migration.md`). **ย้าย** (default) → run §4b right
   after §4. **ทีหลัง** → say plainly that the app still runs on the old
   store — installing Prisma beside it connects nothing the user can see —
   and record it in `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs) + a board.md row.
5. **ข้อมูลแต่ละอย่างเป็นของใคร?** One line per entity: ของแต่ละคน (เห็นเฉพาะเจ้าของ) /
   ของทีม (ทุกคนเห็นและแก้ร่วมกัน) / ทุกคนเห็น เจ้าของแก้. No default — it decides
   the owner column and every `where`, so it is asked before the schema. Data that lived in one
   person's browser becomes shared the day it moves. auth-setup Q6 (scope) reuses this answer.

## Setup Steps

### 1. Install dependencies

**Pin the Prisma packages exactly — do NOT drop the version.** `prisma.config.ts`
and the schema skeleton below are written for Prisma 7's driver-adapter model
(`url` lives only in `prisma.config.ts`, never in `schema.prisma`'s
`datasource` block). Prisma 6 does not read `datasource.url` from
`prisma.config.ts` at all — a 6.x release throws `P1012: Argument "url" is
missing` on `prisma generate` and blocks everything downstream — and an
unpinned `npm install prisma` takes npm's `latest` tag, an 8.0 release
candidate on 2026-12-17. `prisma`, `@prisma/client` and
`@prisma/adapter-mssql` are versioned together (same release train) — keep all
three on the same version. `--save-exact` does the pinning (without it npm
writes `^7.9.1`) and applies to its whole line, so the rest install apart:

```bash
npm pkg set "overrides.deepmerge-ts=^8.0.0" "overrides.effect=^3.22.1" "overrides.mysql2=^3.24.7"
npm install --save-exact @prisma/client@7.9.1 @prisma/adapter-mssql@7.9.1
npm install --save-dev --save-exact prisma@7.9.1
npm install @t3-oss/env-nextjs zod@^4
npm install --save-dev tsx dotenv @types/mssql
```

The `overrides` line clears the 5 HIGH findings the Prisma 7.9.1 CLI brings in
(they turn the OWASP stage UNSTABLE and can turn the Quality Gate red). Keep the
three keys at the **top level** — nested under `"prisma"` they miss
`@prisma/config` and 4 stay. Bumping to 7.10.1 is no substitute: `effect` still
fails. The app itself depends on one of the three → npm stops with `EOVERRIDE`;
give that dependency the same range. Moving the Prisma pin → remove the line, run
`npm audit`, and put back only what is still needed.

**No shell?** Add these packages to `package.json` by hand at the same ranges and list the commands under "ยังไม่ได้รัน" — `ugt-nextjs-full-setup` §3 *No shell*.

### 2. Copy assets and substitute placeholders

| Asset | Destination |
| --- | --- |
| `assets/prisma.config.ts` | `prisma.config.ts` |
| `assets/prisma/schema-skeleton.prisma` | `prisma/schema.prisma` |
| `assets/lib/prisma.ts` | `lib/prisma.ts` |
| `assets/lib/env.ts` | `lib/env.ts` |
| `assets/env.example` | `.env.example` (+ copy to `.env.local` and fill real values) — the **canonical layout** every org project shares (7 sections, fixed order + key names); a project that already has env files gets its keys re-sorted into these sections, values kept, own extras → section 6 |
| `assets/gitignore` | `.gitignore` — if the project already has one, append any of its lines that are missing rather than overwrite it |
| `assets/rules/ugt-nextjs-database.md` | `.claude/rules/ugt-nextjs-database.md` (whole-file overwritable on plugin update) |

**Keep the env files distinct**: `.env.example` = generic placeholders only
(committable) · `.env.local` = real values (never committed) — the values from
the placeholder table below go into `.env.local` only, and section 1 is
**filled, not left at the example's defaults**: basePath `/<project>-dev`, app
name `<display name> (DEV)`, `http://localhost:3000/<project>-dev`
(`references/env-files.md` — the per-file table every setup skill follows). **SQL login unknown at
install time** (admin has not returned credentials yet): write
`CHANGE_ME_DB_USER` / `CHANGE_ME_DB_PASSWORD` in `.env.local`, never an
invented value — `verify.mjs` recognises `CHANGE_ME` as a placeholder, and the
closing summary must list them under "env vars needing real values".

**All placeholders to substitute:**

| Placeholder | Meaning |
| --- | --- |
| `__DB_HOST__` | SQL Server hostname/IP |
| `__DB_PORT__` | port (usually `1433`) |
| `__DB_NAME__` | the dev database, `<GROUP>_<PascalCase>_DEV` (`UGT_WisdomHub_DEV`) |
| `__DB_USER__` | SQL login — the **project owner's own SQL login**: one name on both the prod and dev servers, created by the admin team (cicd admin-handoff table A) |
| `__DB_PASSWORD__` | password (`.env.local` only — never committed) |
| `__PROJECT_NAME__` | project name (used in comments/app name) |
| `__EXT__` | prefix of read-only tables populated externally (if any) |
| `__LINKED_SERVER__` | linked-server name — **no database asset contains it**; it lives in auth-setup's `lib/directory.ts` (same value there). Kept in this table so the interview answer is recorded once |

> If the project has **no** external read-only tables / linked server →
> **delete the related comment lines** from the copied files (e.g. the `__EXT___`
> comment at the top of `schema.prisma`) — never leave `__EXT__` /
> `__LINKED_SERVER__` placeholders dangling.

### 3. Critical rules (break these and generate/build fails)

- **`url` lives in `prisma.config.ts` only** — never put `url` in the
  `datasource` block of `schema.prisma` (Prisma 7 + driver adapter fails)
- The generator must be **`provider = "prisma-client-js"`** — not
  `"prisma-client"`. This is an **org choice, not a Prisma limitation**: both
  generators support the MSSQL driver adapter, and `prisma-client` is upstream's
  recommended default now, but every kit asset (and the auth-setup assets on top
  of it) imports from `@prisma/client`, which only `prisma-client-js` produces.
  Switching one project alone breaks those imports. `prisma-client-js` is
  deprecated upstream, so a coordinated migration to `prisma-client` — assets
  and skills together, in one platform release — is planned; until it lands,
  stay on `prisma-client-js`
- **`import type sql from 'mssql'`** only — a value import breaks TypeScript
  (only the `sql.config` type is needed)
- Never touch `process.env` directly in app code — always import from
  `@/lib/env` (exception: `prisma.config.ts`, which runs outside the app)
- **Run `npx prisma generate` after every `prisma migrate dev`** and after
  every schema change
- **Keep the SQL Server driver out of the bundle** — add to `next.config.ts`:
  `serverExternalPackages: ['@prisma/adapter-mssql', 'mssql', 'tedious']`.
  Without it `next build` (Turbopack) **panics on Windows** resolving
  `powershell-utils`: `@prisma/adapter-mssql` → `tedious` → `@azure/identity`
  → `open` names `powershell.exe` by absolute path and Turbopack tries to
  bundle it. As externals they load as plain Node dependencies, and
  `output: 'standalone'` still traces them into the image
- **Wire the basePath now, not at CI time** — in the same `next.config.ts`:
  `basePath: process.env.NEXT_PUBLIC_BASE_PATH`. §2 fills `.env.local` with
  `/<project>-dev`; without this line that URL is a 404 and the app answers at
  `/` instead — for good, when CI is never installed. An empty or missing value
  serves at `/`, so the line is safe in a project with no basePath.
  **Existing app — check two things first:**
  - `basePath` is already in the config → edit that key, never add a second one
    (`TS1117`). It holds a literal (`'/portal'`) → people already use that URL:
    leave it, put the same value in `.env.local` (`NEXT_PUBLIC_BASE_PATH` and the
    path of `NEXT_PUBLIC_APP_URL`), and tell the user. The pipeline's separate
    `-dev` path needs the `process.env` form — switch only on their yes
  - The app had no basePath and already has screens → the moment it is on, every
    root-relative URL Next.js does not prefix is a 404: client
    `fetch('/api/…')`, and `public/` files named by path (`src="/x.svg"`, in
    `next/image` too). Search for both — `fetch(` with a leading `/`, and strings
    like `'/….svg|png|jpg|webp|pdf'` including ones kept in data arrays — and
    prefix them in this same step, the way `ugt-nextjs-pitfalls`
    `references/data-fetching.md` §4 shows. That needs `NEXT_PUBLIC_BASE_PATH`
    declared in `lib/env.ts` first (`client` and `runtimeEnv` — both lines are
    there as comments). Leave `next/link`, `router.push`, `redirect()` and
    imported images alone: they get the prefix already

### 4. Build the schema + migrate

1. Write models per the skeleton's conventions (model camelCase →
   `@@map("PascalCasePlural")`, field camelCase → `@map("PascalCase")`, full
   audit columns). **The user named no entity** → keep the skeleton's example
   model as the pattern reference (it is renamed/deleted when the first real
   table arrives); never invent a domain table the user did not ask for.
2. **New database** → `npx prisma migrate dev --name init` · **Existing
   database (interview Q1 = มีอยู่แล้ว)** → skip this step entirely and follow
   `references/migrations.md` §5 (`db pull` → convention refactor → offline
   `0_init` baseline → `migrate resolve --applied`); `migrate dev` against a
   database that already holds data is the one command this skill must never
   run · **New database but no server reachable yet** (DB not provisioned at
   install time) → write `0_init` offline with `migrate diff` and let the
   pipeline's `migrate deploy` apply it → `references/migrations.md` §5
   trap (c): the hand-written `migration_lock.toml` must say `mssql`
   > **First `migrate dev` on the shared org server needs `dbcreator` on the
   > dev server** — Prisma creates/drops its own temporary shadow DB; without
   > the right the error talks about permissions, not the shadow DB. No
   > `shadowDatabaseUrl` / pre-created shadow DB (org rule) →
   > `references/migrations.md` §1.1
3. `npx prisma generate`
4. Check for reserved words before every migrate → `references/naming-conventions.md`

Advanced migration work (data-preserving column renames via `sp_rename`,
filtered unique indexes Prisma can't express, deploy flow) →
`references/migrations.md` · a migration that parses but fails at deploy (102, 3723, shifted
view columns), and trying it on a throwaway database first → `references/migration-failures.md`

### 4b. Migrate an existing prototype data layer (preserve mode)

Infrastructure installed ≠ features connected. After §4 the app still reads
whatever it read before — e.g. a prototype project
"connected to SQL Server" whose every screen kept running on SQLite. Full
procedure and traps → `references/prototype-migration.md`; the shape:

1. **Inventory** the store and every read/write path (grep list in the
   reference) — present it as a table before touching code.
2. **Map** each prototype entity to a Prisma model per §Org Standards
   (PascalCase plural, `@map` on every column, audit columns, reserved-word
   check) — one model per entity, never a generic JSON-blob table.
3. **Rewrite data access behind the SAME function/action signatures the
   screens already call.** Workflow logic and pages do not change (preserve
   mode); only the bodies now go through `@/lib/prisma`. **Each entity gets a
   round-trip test** (prototype-migration.md §3b) — run it once Quality has installed Vitest.
4. **Seed data is a decision**: import the prototype's sample rows with a
   one-off `scripts/seed-from-prototype.ts` (`createdBy: 'prototype-import'`
   — `CreatedBy` stays NOT NULL; never loosen the column because auth is not
   installed yet), or drop them — record which.
5. **Delete the old store** — deps (`better-sqlite3`, `sqlite3`, `sql.js`,
   `@libsql/client`, `lowdb`, `drizzle-orm`), `provider = "sqlite"`, `*.db`
   files, JSON fixtures, the localStorage keys — and their imports.
   `scripts/verify.mjs` fails while the deps, the provider or a `*.db` file remain
   (warns if `decisions.md` records a deferral); fixtures are yours to check, and
   full-setup's `verify.mjs` lists what still writes to `localStorage`.
6. Record the migration (entities, dropped fields, seed decision) in
   `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs).

### 5. Raw SQL / stored procedures (if the project needs them)

Mandatory pattern: **sanitize before parameterize, always**; call SPs with
`` $executeRaw`EXEC usp_Name ${p1}, ${p2}` ``; linked server = SELECT-only →
`references/raw-sql-and-sp.md` · a menu slow only after a pause (cold pool), another system's `GETDATE()` timestamps 7 h off, a SQL Agent job "succeeded" but stale → `references/sql-server-ops.md` · fixing existing rows on prod → `references/data-fix-scripts.md` (the owner runs it, never the agent)

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| `provider = "prisma-client-js"` (kit assets import `@prisma/client`) | `provider = "prisma-client"` — correct upstream, wrong for this kit until the coordinated migration |
| `import type sql from 'mssql'` | `import sql from 'mssql'` (value import) |
| sanitize regex before interpolating into `$queryRaw` | hand-built SQL strings / skipped sanitize |
| `` $executeRaw`EXEC usp_X ${a}, ${b}` `` (parameterized) | `$executeRawUnsafe` with user input |
| Data fix on prod → a script the owner runs: dry run → apply in a transaction → check, expected counts, re-runnable (`references/data-fix-scripts.md`) | Run an UPDATE on prod yourself, or hand over SQL with no expected count |
| GROUP BY a computed fragment → compute it once in a derived table, group by its column name (raw-sql §7) | Interpolate the same `Prisma.sql` fragment in SELECT and GROUP BY — fresh parameters each time → error 8120 |
| existing store found → migrate (§4b) or say plainly the app still runs on it | install Prisma beside SQLite/mock data and report "ต่อ database แล้ว" |
| Filtered index `WHERE [Status] <> 'REJECTED' AND [Status] <> 'CANCELLED'` (simple comparisons joined by AND) → migration-failures §1 | `NOT IN` / `OR` / `LIKE` / functions in a filtered index predicate — error 102 fails the whole migration batch (`Incorrect syntax near 'NOT'`) |
| Migration adds a column to a table read by a `SELECT *` view → `EXEC sp_refreshview` for that view in the same migration (migration-failures §2) | ADD COLUMN and assume the view follows — it keeps its old column list, so new values shift under old trailing names with no SQL error (page shows numbers, then crashes) |

## Verification Checklist

**Run the script first** (cwd = target project root, path points into this
skill's folder):

```bash
node <skill-dir>/scripts/verify.mjs
```

It covers every machine-checkable item below automatically (exit 1 on
failure) — the rest must be run by hand:

- [ ] existing project: no SQLite/mock/JSON store left beside Prisma, and at
      least one screen/action imports `@/lib/prisma` (verify.mjs — the
      "installed but nothing uses it" state is the failure this check exists for)
- [ ] `npx prisma validate` passes
- [ ] `npx prisma generate` passes (and is re-run after every migrate)
- [ ] `schema.prisma` has no `url` in the datasource; `prisma.config.ts` has it
- [ ] `next.config.ts` `serverExternalPackages` lists `@prisma/adapter-mssql`,
      `mssql`, `tedious`; it sets `basePath` when `.env.local` names one (verify.mjs)
- [ ] no direct `process.env` reads outside `lib/env.ts` / `prisma.config.ts`
- [ ] every model has `@@map("PascalCasePlural")` and every field
      `@map("PascalCase")` — except the auth/RBAC tables installed by
      `ugt-nextjs-auth-setup`, which map **singular** as a set: `User`, `Session`,
      `Account`, `Verification`, `RateLimit`, `Role`, `Permission`,
      `RolePermission` (the five are Better Auth's own convention; the last
      three share the form because they live in the same file and are read
      together) — the only plural in that set is `ActivityLogs`
- [ ] no column name collides with a T-SQL reserved word (check against
      `references/naming-conventions.md`)
- [ ] master/transaction tables carry the full audit columns
      (`Id/CreatedAt/UpdatedAt/CreatedBy/UpdatedBy/IsActive/IsDeleted`)
- [ ] all raw SQL: sanitize + parameterize; no mutations against read-only
      tables/views
- [ ] `.env.local` is not committed; `.env.example` has all placeholders
- [ ] build passes with no live DB (`SKIP_ENV_VALIDATION=1` + the build guard
      in `lib/prisma.ts`)
