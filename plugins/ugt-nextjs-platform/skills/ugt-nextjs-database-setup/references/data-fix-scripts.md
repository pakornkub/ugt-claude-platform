# Data-fix scripts — SQL a person runs on prod

A one-off fix to existing rows (a stuck status, a missed backfill, a wrong
quota) is never run by the agent: dev may share the prod database, and a
fix run twice or on the wrong rows has no undo. The agent writes the script;
the owner runs it. The script carries everything they need to run it safely
without asking back.

## Where

`database/oneoff/YYYY-MM-DD_<what>.sql` (or the project's existing one-off
folder), committed with the code change that explains it. Link the file in
the message — never paste the whole SQL as the only copy.

## Shape — one file, three parts

```sql
-- What: <one line, with the case id / ticket>
-- Who runs it: <role, e.g. project owner on PROD> · when: <after release #N>
-- Expected: <N> rows in part 1 · same <N> updated in part 2 · 0 rows in part 3
-- Safe to re-run: yes — part 1 recomputes, part 2 touches only rows still in the broken state

SET XACT_ABORT ON;
IF OBJECT_ID('tempdb..#Target') IS NOT NULL DROP TABLE #Target;

-- 1. DRY RUN — the rows that will change, with before → after
SELECT lr.[Id], lr.[EmpCode], lr.[Status] AS [StatusNow], 'APPROVED' AS [StatusAfter]
INTO #Target
FROM [LeaveRequests] lr
WHERE lr.[Status] = 'PENDING'                       -- only the broken state
  AND lr.[UpdatedBy] = 'system'                     -- never rows a person edited by hand
  AND NOT EXISTS (SELECT 1 FROM [ApprovalSteps] s
                  WHERE s.[RequestId] = lr.[Id] AND s.[Status] <> 'APPROVED');
SELECT * FROM #Target;   -- stop here and compare the count with "Expected"

-- 2. APPLY — run only when part 1 matched
BEGIN TRAN;
UPDATE lr SET lr.[Status] = 'APPROVED', lr.[UpdatedAt] = SYSDATETIME(),
              lr.[UpdatedBy] = 'fix-<case-id>'
FROM [LeaveRequests] lr JOIN #Target t ON t.[Id] = lr.[Id]
WHERE lr.[Status] = 'PENDING';                      -- re-check the state at write time
SELECT @@ROWCOUNT AS [Updated];                      -- must equal part 1
-- COMMIT;   -- uncomment after the count matches · otherwise ROLLBACK;

-- 3. CHECK — after commit: the broken state is gone
SELECT COUNT(*) AS [StillBroken] FROM [LeaveRequests] lr
WHERE lr.[Status] = 'PENDING' AND NOT EXISTS (SELECT 1 FROM [ApprovalSteps] s
  WHERE s.[RequestId] = lr.[Id] AND s.[Status] <> 'APPROVED');   -- expect 0
```

## Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| State the expected count of each part before the owner runs it | "Run this and tell me what happens" |
| `DROP` the temp table at the top so a second run starts clean | A script that fails or doubles on the second run |
| Filter on the broken state and re-check it in the `UPDATE` | Update by id list alone — a row fixed by hand since then gets overwritten |
| Skip rows a person edited (`UpdatedBy`, a manual-flag column) and list them separately | Overwrite a manual correction with the computed value |
| `BEGIN TRAN` + commented `COMMIT` — the owner commits after the count matches | Auto-commit, or `TRUNCATE`/`DELETE` without a dry run |
| Soft delete (`IsDeleted = 1`) when rows must go | Hard delete |
| Name who runs it and on which server | Run it yourself, even "just the SELECT" on prod |

After the owner reports the numbers: record the fix where the project keeps
them (bug history / troubleshooting) with the counts, and — if users were
affected — the business notice (`/ugt-business-comms`).
