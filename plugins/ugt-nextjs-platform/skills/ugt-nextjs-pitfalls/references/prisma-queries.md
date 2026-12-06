# Prisma queries — a `where` / `data` that reads right and runs wrong

Every entry here passed its unit tests: a mocked Prisma accepts any argument and
returns whatever the test says. Test the `where` against fixture rows (or run the
path once against a real DB in a rolled-back transaction), not by checking that
the mock was called.

## 1. `?? undefined` in a Prisma filter matches every row

**Symptom.** A rule written for one position applies to people who have no position: the filter that should narrow returns every row, the higher-priority position-specific rule wins, and nothing errors. A unit test that mocks `findMany` with fixed rows still passes.

**Root cause.** `where: { OR: [{ positionCode: null }, { positionCode: employee.positionCode ?? undefined }] }` — when `positionCode` is missing, the second branch becomes `{ positionCode: undefined }`. Prisma drops `undefined` keys, so that branch is `{}`, and `{}` matches every row. `undefined` means "no condition", not "empty value".

**Fix.** Branch explicitly; never let `undefined` stand in for "no value" inside a filter you mean to narrow:

```ts
const positionScope: Prisma.RuleWhereInput[] = employee.positionCode
  ? [{ positionCode: null }, { positionCode: employee.positionCode }]
  : [{ positionCode: null }];

const rules = await prisma.allowanceRule.findMany({
  where: { IsActive: true, OR: positionScope },
});
```

Test the `where` itself: evaluate it against fixture rows (undefined keys dropped, as Prisma does) and assert which rows match. A mock `findMany` that returns fixed rows cannot catch this class of bug.

**Origin.** ugt-hrms (RT-058) · 2026-10-08

## 2. "Empty or X" written as `in: [null, 'X']` — Prisma rejects it, mocked tests pass

**Symptom.** "Not requested yet, or requested and rejected" written as one
`in` passes every unit test (they mock `findFirst` / `updateMany`), but the
real call fails on every request — `PrismaClientValidationError: Argument in:
Invalid value provided. Expected Null, provided (Null, String)`. If the action
catches errors into a generic result, the user only sees "not pending" /
"เกิดข้อผิดพลาด" with nothing in the field.

**Root cause.** A `null` inside `in` / `notIn` is not a value Prisma accepts:
the generated type is `in?: string[] | null` (so `tsc` flags it — vitest does
not type-check), and the client refuses it at run time before any SQL is
built (checked on Prisma 7.4.2 + `@prisma/adapter-mssql`). A mock accepts any
argument, so only `tsc`/`next build` or a real query can see it.

**Fix.** Split the null out — a bare `null` is the one form Prisma turns into
`IS NULL` (generated SQL: `WHERE (CancelStatus IS NULL OR CancelStatus = @P1)`):

```ts
await prisma.leaveRequest.updateMany({
  where: { id, OR: [{ cancelStatus: null }, { cancelStatus: 'REJECTED' }] },
  data: { cancelStatus: 'PENDING' },
});
```

Run `tsc --noEmit` before calling a Prisma change done — a mocked test proves
nothing about the `where`. In raw SQL (`$queryRaw`, an SP) the same idea fails
silently instead: `Col IN (NULL, 'X')` never matches the NULL rows (`NULL = NULL`
is UNKNOWN) and `NOT IN (NULL, …)` matches no row at all — write
`Col IS NULL OR Col = 'X'` there too.

**Origin.** ugt-hrms (RT-113) · 2026-12-05 — caught in review before merge;
Prisma behaviour re-checked against ugt-hrms's client 2026-12-06

## 3. A status check in `update({ where })` is not a guard — double-click wins twice

**Symptom.** Approve / reject / cancel flows ("อ่านสถานะ → ตรวจ → เขียน") let
two near-simultaneous requests both through: quota deducted twice, an override
written for a request that was just cancelled, a "paid" email sent for a claim
someone else rejected.
**Root cause.** `prisma.x.update({ where: { id, status: 'PENDING' } })` looks
atomic but is not on SQL Server: with a non-unique key in `where` Prisma issues
a `SELECT` then an `UPDATE` and never checks the UPDATE's own row count, so the
loser of the race proceeds as if it had written. `updateMany` without reading
`count` guards nothing either, and the array form `$transaction([...])` cannot
roll back on `count === 0`. (Found in ugt-hrms by simulating a driver adapter in
a test.)
**Fix.** Put every field the decision was based on in an `updateMany` `where`,
inside an interactive transaction, assert `count === 1`, and keep the side
effects in that same transaction (or run them only after the guarded write
succeeded). Throw a P2025-shaped error so one handler maps it to a "not
pending" message:

```ts
export function oneRow(res: { count: number }): void {
  if (res.count === 0) throw Object.assign(new Error('lost race'), { code: 'P2025' });
}

await prisma.$transaction(async (tx) => {
  oneRow(
    await tx.leaveRequest.updateMany({
      where: { id, status: 'PENDING', approvalStep: step ?? null }, // ?? null, never undefined
      data: { status: 'APPROVED' },
    })
  );
  await tx.leaveBalance.upsert(/* quota deduction — rolled back if the guard threw */);
});
// catch (e) { if (isRecordNotFound(e)) return { error: t('notPending') }; throw e; }
```

`undefined` in a Prisma `where` means "no filter" — nullable fields (`approvalStep`)
must be `?? null`. When approving many rows, write them one by one inside the
interactive transaction (raise its `timeout`): a lost row rolls the whole batch
back and no email goes out.

**Origin.** ugt-hrms · 2026-11-22

## 4. Switching `update` → `updateMany` (§3) breaks relation writes — `Unknown argument`

**Symptom.** Right after a status-guard refactor (§3) one save path fails on
every request in production ("กดยื่นแล้วไม่บันทึก", the page bounces back)
while every unit test is green. Server log: `Unknown argument workSchedule`
from `tx.x.updateMany`, and the whole interactive transaction rolls back.
**Root cause.** `update` accepts relation writes in `data`
(`workSchedule: { connect: { id } }` / `{ disconnect: true }` / nested
`create`); `updateMany` accepts **scalar columns only**. `tsc` does not catch
it when `data` is built in a helper and spread in, and a prisma mock accepts
any argument — so the old test that asserted `{ connect }` kept passing.
**Fix.** When a write moves to `updateMany` (or `createMany`), go through every
key of `data`, including spread objects: a relation write becomes its FK column
(`workScheduleId: id`, `null` for the old `disconnect`). Pin it in the test
against the real client's scalar enum, not the mock:

```ts
import { Prisma } from '@prisma/client';

const expectColumnsOnly = (data: Record<string, unknown>) =>
  expect(Object.keys(data).filter((k) => !(k in Prisma.OTPlanRequestScalarFieldEnum))).toEqual([]);

expectColumnsOnly(vi.mocked(tx.oTPlanRequest.updateMany).mock.calls[0][0].data);
```

Run a changed submit/approve path once against a real DB inside a
rolled-back transaction before release — mocks cannot see this class of error.

**Origin.** ugt-hrms · 2026-11-27
