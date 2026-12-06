# SQL Server in production — the pool, other systems' tables, SQL Agent jobs

What only shows once the app runs against the shared org SQL Server for a
while: a pool that goes cold between clicks, timestamps written by legacy
systems, and scheduled SPs that fail while reporting success. Writing the SQL
itself → `raw-sql-and-sp.md`.

## 1. First page after a pause is slow — the mssql pool went cold

**Symptom.** A menu sits on its skeleton for 1–3 s "only sometimes"
("เปิดเมนูแล้วค้างที่ skeleton นานเป็นบางครั้ง"): clicking around quickly is
fast, but stop to read a page for half a minute and the next click is slow.
**Root cause.** The `mssql` pool behind `@prisma/adapter-mssql` defaults to
`min: 0` and `idleTimeoutMillis: 30000` — every idle connection closes after
30 s, so the next navigation (layout + page ≈ 20 queries in parallel) opens
~20 new TLS connections at once. Measured in ugt-hrms: 20 queries on a fresh
pool 2,181 ms vs a warm pool 528 ms. Not the SQL — the same queries are fast
once the pool is warm.
**Fix.** Keep a few connections warm in the adapter config (the kit's
`assets/lib/prisma.ts` does this; set it once, like `requestTimeout` in `raw-sql-and-sp.md` §4):

```ts
pool: { max: 10, min: 2, idleTimeoutMillis: 10 * 60 * 1000 },
```

Raise `max` only if a page legitimately fans out more queries than that. To
measure, time the same batch of queries on a new pool and again on the warm
one — the first query of any run also pays the connection cost, so don't read
it as a slow query.

**Origin.** ugt-hrms · 2026-11-24

## 2. "Last updated" 7 hours ahead — another system's `GETDATE()` column read as UTC

**Symptom.** At 22:02 the page shows "ข้อมูลล่าสุด 28/09 04:00" — a timestamp
from another team's dump table is 7 h in the future, and any staleness check
built on it fires 7 h late.
**Root cause.** Tables written by legacy SPs / SQL Agent jobs store
`GETDATE()` in a `datetime` column: **Bangkok wall-clock with no offset**. The
driver hands it back as if it were UTC (`21:00Z`), then the app's
`formatDateTime` converts to Bangkok again — +7 h twice. Columns the app writes
itself through Prisma `DateTime` are real UTC and are fine.
**Fix.** Convert to an instant in SQL, using the server's own offset, before
the value leaves the API:

```sql
SELECT DATEADD(minute, -DATEPART(TZOFFSET, SYSDATETIMEOFFSET()), MAX(CreateDate)) AS LastUpdated
FROM dbo.SomeDumpTable;
```

`TZOFFSET` is read from the server that runs the query — correct only when
the server that wrote the column has the same offset (Thailand has no DST, so
UTC+7 on both is enough). Never apply this to the app's own Prisma columns.

**Origin.** ugt-hrms · 2026-09-27

## 3. A dump SP gets slow for no reason and the SQL Agent job still says "succeeded"

**Symptom.** A summary table stops updating for days (cards show "—" while
the raw detail is complete); the SQL Agent job history shows every run as
succeeded.
**Root cause.** Two things together. (1) A complex inline TVF (window
functions, correlated subqueries) used as a CTE inside one long
`INSERT … SELECT` gets expanded by the optimizer at **every** level that
references the CTE — the function alone ran < 1 s, inside the statement ~280 s
and ~40 M logical reads, growing each time the function got a new rule.
(2) When a query over a linked server hits `remote query timeout`, the step
logs "Query timeout expired" at severity 10 (message 01000), and
`run_status = 1` (succeeded) anyway.
**Fix.** Materialize the TVF first, index it, then build the rest of the
statement on the temp table:

```sql
SELECT DISTINCT * INTO #Base FROM dbo.fnSomething(@From, @To);
CREATE CLUSTERED INDEX IX_Base ON #Base (EmpCode, WorkDate);
WITH Base AS (SELECT * FROM #Base) -- the rest of the long statement unchanged
INSERT INTO dbo.Summary (...) SELECT ... FROM Base ...;
```

(276.6 s → 4.8 s in ugt-hrms, same checksum.) After any change to a function
a scheduled SP calls, read `msdb.dbo.sysjobhistory` for that step —
`run_duration` and the `message` text for "timeout" — not just `run_status`.
And an SP that `DELETE`s then `INSERT`s a date range should delete only rows
its `INSERT` can recreate, or rows whose source is gone (people who left) are
lost for good.

**Origin.** ugt-hrms · 2026-11-16
