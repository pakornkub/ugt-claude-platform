# Data Fetching — React Query × Server Actions, basePath, envelope

**Architecture context (why these rules exist):** the org's standard for
interactive tables/lists is **TanStack React Query on the client**, fed by
Server Actions or API routes — not pure RSC re-rendering. That choice is what
makes the first two sections non-obvious: Next.js server-cache tools and the
client cache are two separate worlds, and only you connect them.

The client half is installed by `ugt-nextjs-design-setup`: **one**
`QueryProvider` in the root layout (staleTime 0 · retry 1 · 401 →
`session-expired` event) — never `new QueryClient` in a page, a second cache
is invisible to every `invalidateQueries` from the first. queryFns that fetch
throw `HttpError` (from `lib/http-error.ts`) so a mid-session 401 routes to
re-login instead of surfacing as an ordinary error toast.

## 0. Client-state ladder — where each kind of state lives (มติ 2026-08-12)

Stop at the first rung that fits; going lower needs a reason written down:

| State | Home | Why |
| --- | --- | --- |
| Data from the server | React Query (the one QueryProvider) | caching + invalidation are the hard part, and it owns them |
| Filter / sort / page / active tab | **URL** (`lib/table-query.ts`) | shareable, survives refresh, back-button works |
| One component's own state | `useState` / `useReducer` | nothing else needs it |
| A subtree shares it | lift state up, or Context at the layout | explicit ownership beats a global |
| **A store library (zustand etc.)** | **not an org standard — needs a project มติ** | see below |

The zustand entry is a decision, not an omission. Evidence from both
production apps: HRMS (the larger one) ships **zero** stores — everything fits
the first four rungs. gov-boi's entire zustand footprint was one 18-line store
mirroring a value whose real source of truth was a **cookie**, with one
consumer and a comment admitting the rest was "for future use" — a third copy
of the truth that must be kept in sync, bought before anyone needed it. A
global store also hides who owns a value: any component can write it from
anywhere, which is exactly the property the ladder exists to avoid. If a real
case ever appears (state genuinely crossing distant subtrees, living longer
than a page, and belonging in neither the URL nor the server), record it as a
dated มติ in `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs) first — the library is cheap,
the second source of truth is not.

## 1. `revalidatePath` does not touch React Query

`revalidatePath`/`revalidateTag` invalidate the **server-side** RSC/fetch cache
only. Data rendered from a React Query cache stays stale until its `staleTime`
expires (observed: a submitted request invisible for 30 minutes).

```ts
// in the client submit handler, before navigating:
await queryClient.invalidateQueries({ queryKey: ['employee-monitor'] }); // prefix
router.push(backUrl);
```

- A mutation whose result is shown via React Query MUST call
  `invalidateQueries` (or `setQueryData`) — with or without `revalidatePath`.
- Invalidate with the **prefix** key to catch every sub-query (list + counts +
  detail) and to survive stale `useCallback` closures that captured old
  year/month state.
- Long `staleTime` is the amplifier: without explicit invalidation, the stale
  window is exactly that long.

## 2. Filters that change the dataset must re-fetch

A year/month (or any) filter that changes **which rows exist** — not just how
they're displayed — must be part of the query key and re-fetch server-side:

```ts
useQuery({ queryKey: ['leave-approval', year, month], queryFn: () => getForApprovalAction(year, month) });
```

A client-side filter over data the server already scoped shows an empty list
for every other period, forever. Companion rule: a **badge/count query and its
list query must share one where-builder** (hoist the scope condition into a
`lib/services/*-scope.ts` helper both call) — a badge counting all months over
a list showing one month reads as "my items disappeared".

## 3. Stable identities — the infinite-loop anatomy

`DataTable`-style components re-notify selection via an effect depending on
`[rowSelection, data]`. If `data` is computed fresh every render
(`[...rows].sort()`, `.filter()`, `.map()` inline), its identity changes every
render → effect fires → parent `setState` with a new array → re-render → loop.
React cuts it at an arbitrary commit, so the error ("Maximum update depth
exceeded") points at an innocent child — often a deep UI-primitive leaf
(a Select item text node; the incident that taught this was Radix-era, the
mechanism is identical on Base UI).

- Wrap every derived array passed as a prop (or used in effect deps) in
  `useMemo` with correct deps.
- **React Compiler does not save you here**: TanStack Table components carry
  `'use no memo'`, which turns the compiler off for that file — manual memo is
  required exactly where these tables live.
- Any selectable table whose data can swap while mounted needs `getRowId`
  (real id) — TanStack keys selection by row **index** by default, so after a
  data swap the same indexes point at different records.
- The bug reproduces with **zero rows** — don't hunt it in the data; open the
  page and read the console.

## 4. basePath — client fetches need the prefix

Org apps deploy under a basePath (`/<app>`) behind a shared domain. `next/link`
and `redirect()` are basePath-aware; **client `fetch` is not**:

```ts
import { env } from '@/lib/env';
fetch(`${env.NEXT_PUBLIC_BASE_PATH}/api/some-endpoint`); // ✅
fetch('/api/some-endpoint');                             // ❌ 404 in every deployed env
```

`NEXT_PUBLIC_BASE_PATH` is `''` in local dev, so the bare path **works locally
and breaks only after deploy** — which is why this keeps coming back. The
prefix is always safe to add. (Server-side auth/proxy URL rules live in
`ugt-nextjs-auth-setup`.)

## 5. API envelope — the org contract

Every API route returns one of exactly two shapes, properties in camelCase:

```ts
return NextResponse.json({ success: true, data: {…}, pagination: {…} });
return NextResponse.json(
  { success: false, error: { code: 'UNAUTHORIZED', message: '…' } },
  { status: 401 },
);
```

No bare payloads, no 200-with-error-message. Client side: check `response.ok`
**before** `.json()` so a 500 surfaces as an error state instead of a
misparsed empty result.

A Server Action failing on a page left open across a deploy
(`UnrecognizedActionError`) → `references/version-skew.md`.

## 6. The spinner stops before the new data arrives — refresh outside the transition

**Symptom.** "กดแล้วไม่มี loading แล้วรอพักนึงถึงจะเห็นการเปลี่ยนแปลง" — after save /
delete / approve the button stops spinning and the dialog closes, but the table
keeps the old rows for 2–3 seconds with nothing on screen saying it is loading.
**Root cause.** Two variants of one mistake — the busy state ends when the
*action* resolves, not when the *data* does:

- **RSC refresh:** `startTransition(async () => { await action(); router.refresh(); })`.
  React 19 does not count updates scheduled after an `await` as part of the
  surrounding transition, so `isPending` turns false as soon as the action
  returns and `router.refresh()` (an RSC round trip) runs unobserved.
- **React Query:** `void queryClient.invalidateQueries(...)` and then
  `setBusy(false)` / closing the dialog in `finally` — the refetch is still in
  flight. `QueryProgress` deliberately ignores background refetches, so nothing
  covers the gap.

**Fix.** Keep the busy state until the data has arrived:

```tsx
startTransition(async () => {
  const res = await saveAction(input);
  if ('error' in res) return toast.error(res.error);
  setOpen(false);
  startTransition(() => router.refresh()); // own transition → isPending holds until the new RSC payload
});
// a table whose dialog closes first: dim it while the refresh runs
<div className={cn(isPending && 'pointer-events-none opacity-50')} aria-busy={isPending}>

// React Query: await the refetch before clearing busy / closing
await approveAction(ids);
await queryClient.invalidateQueries({ queryKey: ['approvals'] });
setBusy(false);
```

`void invalidateQueries` stays fine for side caches the user is not looking at.
A cheap guard that keeps this from coming back: a test that scans `app/` +
`components/` and fails on any `router.refresh()` not written as
`start…(() => router.refresh())`.
**Origin.** ugt-hrms (RT-078) · 2026-11-11

## 7. `?? undefined` in a Prisma filter matches every row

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

## 8. An edit form opens with the old values after a save elsewhere — prefilled from cache

**Symptom.** "แก้แล้วกลับมาหน้าแก้ไข ช่องยังเป็นค่าเดิม ต้อง refresh": the
record was edited (or approved) on another page, the DB is right, but coming
back to the edit page shows the previous values in the form.
**Root cause.** A form that prefills **once** from a React Query result
(`useEffect` → `form.reset(data)`, then a "prefilled" ref so it doesn't
overwrite typing) runs on mount — and on mount `data` is the **cached** copy,
returned instantly even with `staleTime: 0` while the refetch runs in the
background. The fresh data arrives after the ref is set and is never applied.
A long `staleTime` on a list/calendar that another page can change goes stale
the same way, because that page invalidates only its own keys.
**Fix.** Prefill only once the query has settled, and refetch screens other
pages can change when they mount:

```ts
const q = useQuery({ queryKey: ['day', empCode, date], queryFn, refetchOnMount: 'always' });

useEffect(() => {
  if (!q.data || q.isFetching || prefilled.current) return; // wait for the refetch, not the cache
  form.reset(toFormValues(q.data));
  prefilled.current = true;
}, [q.data, q.isFetching, form]);
```

`refetchOnMount: 'always'` keeps showing the cached data while it loads — no
blank flash. Pin it with a test that seeds the cache with an old value, mounts
the form, resolves the fetch with a new one and expects the new value.

**Origin.** ugt-hrms · 2026-10-28

## 9. "Empty or X" written as `in: [null, 'X']` — Prisma rejects it, mocked tests pass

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
