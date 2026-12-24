# Migrations that fail only at deploy

`prisma validate`, the build and code review pass on all of these. **Run every
migration on a throwaway SQL Server before the merge**: `/ugt-nextjs-system-test` in container
mode runs `migrate deploy` as its first service, or on its own, once its compose file is in
the project:

```bash
docker compose -f docker-compose.smoke.yml run --rm --build migrate npx prisma migrate deploy
docker compose -f docker-compose.smoke.yml down -v
```

An empty database proves the DDL, not the data: a migration that tightens a column or
adds a unique index also needs a look at the real rows.

## 1. Filtered index `WHERE` takes only simple comparisons — `NOT IN` fails at deploy

**Symptom.** A hand-written migration with `CREATE UNIQUE INDEX … WHERE [Status] NOT IN ('REJECTED','CANCELLED')` fails on `migrate deploy` with `P3018` / `Database error code: 102` / `Incorrect syntax near 'NOT'`. Every later deploy against that database fails too.

**Root cause.** SQL Server accepts only simple predicates in a filtered index `WHERE`: `=`, `<>`, `IN (…)`, `IS [NOT] NULL`, joined by `AND`. `NOT IN`, `OR`, `LIKE` and functions are rejected at parse time. The batch fails as a whole, so no index is created, and `_prisma_migrations` records the migration as failed.

**Fix.** Write the exclusion with `<>` and `AND`:

```sql
CREATE UNIQUE NONCLUSTERED INDEX [UX_Requests_Source_Active]
  ON [dbo].[Requests]([EmpCode], [RequestDate])
  WHERE [Source] = 'AUTO' AND [Status] <> 'REJECTED' AND [Status] <> 'CANCELLED';
```

Before merge, parse-check every hand-written DDL without running it:
`SET NOEXEC ON; <DDL>; SET NOEXEC OFF;`. If a shared database already recorded the failed migration,
run `npx prisma migrate resolve --rolled-back <migration_name>`, then push the fixed file.

**Origin.** ugt-hrms · 2026-11-22

## 2. Adding a column to a table a `SELECT *` view reads — refresh the view in the same migration

**Symptom.** After a migration adds columns to a table, a page that reads a view written as `SELECT r.*, hr.FullNameThai AS RequesterNameTh …` breaks with no SQL error: values of the new columns show up under the view's old trailing names (a name shows as a number), and the page crashes once a row has the new columns non-null (`e.trim is not a function`). Rows where the new columns are null look correct, so the bug shows only after the first real use.

**Root cause.** SQL Server fixes a view's column list when the view is created. `SELECT r.*` is expanded once; a later `ALTER TABLE … ADD` does not extend it, so the values shift positionally into the old trailing aliases. Nothing errors, and a unit test that mocks the query cannot see it.

**Fix.** Refresh every view that reads the table, in the same migration that adds the column:

```sql
ALTER TABLE [dbo].[OTPlanRequests] ADD [PlanOtMinutes] INT NULL;
EXEC sp_refreshview 'dbo.vwOTPlanApproval';
```

Quick check after deploy: `SELECT TOP 1 RequesterNameTh FROM dbo.vwOTPlanApproval WHERE PlanOtMinutes IS NOT NULL`
must return a name, not a number. Stronger: add a test that scans `prisma/migrations/` and fails when a migration
adds a column to a table that a view reads, without a matching `sp_refreshview` in that migration or a later one.

**Origin.** ugt-hrms · 2026-11-18

## 3. `DROP INDEX` on a unique constraint — error 3723

**Symptom.** `migrate deploy` stops with error 3723, *"An explicit DROP INDEX is not allowed on
index '…'. It is being used for UNIQUE KEY constraint enforcement."* The migrations before it are
already applied.

**Root cause.** Prisma writes `@unique` / `@@unique` for SQL Server as `CONSTRAINT [..._key] UNIQUE`, not
as an index. A hand-written migration that replaces it with `DROP INDEX` is valid syntax, so
`SET NOEXEC ON` does not catch it either: only running it does.

**Fix.** `ALTER TABLE [dbo].[ShipToSpecs] DROP CONSTRAINT [ShipToSpecs_ShipTo_key];` — take the name from
the `CONSTRAINT` line of the migration that created it. An index made by `CREATE UNIQUE INDEX` (§1) is
dropped with `DROP INDEX … ON …`. A shared database already recorded the failure →
`npx prisma migrate resolve --rolled-back <migration_name>`, then push the fixed file.

**Origin.** ugt-zstock-management · 2026-12-23
