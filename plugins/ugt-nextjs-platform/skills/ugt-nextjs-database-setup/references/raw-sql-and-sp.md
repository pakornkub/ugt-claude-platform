# Raw SQL & Stored Procedures — MSSQL via Prisma

Patterns for what normal Prisma Client queries can't do: reading across a
linked server, calling stored procedures, paginating over external views.

## 1. Iron rule: sanitize → parameterize (both layers, always)

`$queryRaw` tagged templates already parameterize, but the org standard
requires **regex-sanitizing input first** as defense-in-depth (against
injection that slips in through a later refactor, and against garbage values
that break the query):

```ts
export async function getRecordByCode(code: string): Promise<Row | null> {
  // Layer 1: sanitize — allow only alphanumerics + _ . -
  if (!/^[a-zA-Z0-9_.-]+$/.test(code)) {
    throw new Error('Invalid code format');
  }

  // Layer 2: parameterize — tagged template → a real sp_executesql parameter
  const rows = await prisma.$queryRaw<Row[]>`
    SELECT TOP 1
      CAST(u.Code     AS VARCHAR(50))    AS Code,
      CAST(u.NameThai AS NVARCHAR(100))  AS NameThai
    FROM __LINKED_SERVER__.<db>.dbo.<view> AS u
    WHERE u.Code = ${code}
  `;
  return rows[0] ?? null;
}
```

- **Never** `$queryRawUnsafe` / `$executeRawUnsafe` with user-supplied values
- Lookups that may fail non-critically → return `null`/`[]` in `catch`
  (a downed linked server must not block the main flow) — functions that must
  fail loud → throw

## 2. Linked-server read-only view pattern

For projects reading master data from another DB over a linked server:

- Use the full 4-part name: `__LINKED_SERVER__.<db>.dbo.<view>`
- **Strictly SELECT-only** — never INSERT/UPDATE/DELETE across a linked server
- **`CAST(...)` every selected column** — type metadata across a linked server
  is unreliable (Thai columns → `NVARCHAR(n)`, codes → `VARCHAR(n)`, dates →
  `CONVERT(VARCHAR(10), x, 23)` gives `yyyy-MM-dd`)
- **Avoid recursive CTEs across a linked server** — pull the whole edge list
  once and compute (BFS/graph) in JS instead
- Columns older view versions may lack → try the full query in `try`, `catch`
  and fall back to a base-columns query (missing columns become `CAST(NULL AS ...)`)

### Search with LIKE

```ts
const term = `%${query.trim()}%`;   // wildcards on the JS side — the term itself stays a parameter
const rows = await prisma.$queryRaw<Row[]>`
  SELECT TOP 50 ...
  FROM __LINKED_SERVER__.<db>.dbo.<view> AS u
  WHERE u.LoginName LIKE ${term} OR u.NameThai LIKE ${term}
  ORDER BY u.NameEng
`;
```

Always bound the result set (`TOP 50`) against payload bloat.

### Pagination (OFFSET/FETCH + parallel COUNT)

```ts
const offset = (page - 1) * pageSize;
const [rows, countResult] = await Promise.all([
  prisma.$queryRaw<Row[]>`
    SELECT ...
    FROM __LINKED_SERVER__.<db>.dbo.<view> AS u
    WHERE u.OrgCode = ${orgCode}
    ORDER BY u.NameEng
    OFFSET ${offset} ROWS FETCH NEXT ${pageSize} ROWS ONLY
  `,
  prisma.$queryRaw<[{ total: number }]>`
    SELECT COUNT(*) AS total
    FROM __LINKED_SERVER__.<db>.dbo.<view> AS u
    WHERE u.OrgCode = ${orgCode}
  `,
]);
return { data: rows, total: Number(countResult[0]?.total ?? 0), page, pageSize };
```

Note: `COUNT(*)` comes back as `number|bigint` depending on the driver —
always wrap in `Number()`.

## 3. Calling stored procedures (`EXEC usp_*`)

Use `$executeRaw` tagged templates — every argument becomes a real parameter,
no string concatenation:

```ts
try {
  await prisma.$executeRaw`EXEC usp_RecalculateWeeklySummary ${weekNo}, ${weekYear}`;
} catch (err) {
  // Log details server-side for the DBA — never return raw SQL errors to the client
  console.error('[recalculate] SP error:', err instanceof Error ? err.message : err);
  return { success: false, error: 'SP_ERROR' };
}
```

Standard frame when called from a Server Action (mutation):
session guard → permission check → validate input (Zod) → `EXEC` → audit log

## 4. requestTimeout for long-running SPs

The `mssql` default timeout is 15 seconds — heavy recalculation/dump SPs get
cut off. Set it in the adapter config (see `assets/lib/prisma.ts`):

```ts
return {
  server, port, database, user, password,
  options: { encrypt, trustServerCertificate },
  // allow for long stored procedures (e.g. weekly recalculation), up to 5 minutes
  requestTimeout: 5 * 60 * 1000,
};
```

Set it once for the whole app — never per call site (the adapter config is the
single place).

## 5. SQL fragment helpers (Prisma v7)

For dynamic fragment composition, don't import from `@prisma/client` — use the
runtime helpers:

```ts
import { sqltag, join, empty, raw, type Sql } from '@prisma/client/runtime/client';
```

(`raw()` only with hardcoded/allowlisted values — never with user input.)

## 6. MSSQL `TIME` column gotcha

The `mssql` driver maps SQL `TIME(0)` columns to a JS `Date` anchored at
`1970-01-01` with **the wall-clock value in the UTC part** — reading it with
local getters (`getHours()`, `toLocaleString()`) shifts it by the machine's
timezone → write one central formatter that reads via
`getUTCHours()`/`getUTCMinutes()` and force every call site to format through
it at the data layer, before the UI.

## 7. Same `Prisma.sql` fragment in SELECT and GROUP BY → error 8120

**Symptom.** A `$queryRaw` that groups by a computed expression fails on SQL
Server: `Column '…' is invalid in the select list because it is not contained
in either an aggregate function or the GROUP BY clause` (error 8120) — although
the SELECT and the GROUP BY interpolate the very same helper.
**Root cause.** Every interpolation of a fragment that carries values binds a
**fresh set of parameters**: `SELECT ${riskSql(codes)} … GROUP BY ${riskSql(codes)}`
becomes `… CASE WHEN x IN (@P1,@P2) …` vs `… CASE WHEN x IN (@P4,@P5) …`. SQL
Server matches GROUP BY expressions by text, so different parameter names =
different expressions. Unit tests that mock `sqltag` and inline the values
cannot see it.
**Fix.** Compute the expression once in a derived table (or `CROSS APPLY`) and
group by the column name:

```ts
await prisma.$queryRaw`
  SELECT t.Risk, COUNT(*) AS Total
  FROM (SELECT ${riskSql(codes)} AS Risk FROM WeeklySummary WHERE …) t
  GROUP BY t.Risk`;
```

Repeating a fragment in WHERE / ORDER BY is fine — those don't have to match.
Run a raw query that groups by an expression against a real SQL Server once.
**Origin.** ugt-hrms (RT-077) · 2026-11-09

## 8. First page after a pause is slow — the mssql pool went cold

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
`assets/lib/prisma.ts` does this; set it once, like `requestTimeout` in §4):

```ts
pool: { max: 10, min: 2, idleTimeoutMillis: 10 * 60 * 1000 },
```

Raise `max` only if a page legitimately fans out more queries than that. To
measure, time the same batch of queries on a new pool and again on the warm
one — the first query of any run also pays the connection cost, so don't read
it as a slow query.

**Origin.** ugt-hrms · 2026-11-24

## 9. "Last updated" 7 hours ahead — another system's `GETDATE()` column read as UTC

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

## 10. A dump SP gets slow for no reason and the SQL Agent job still says "succeeded"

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
