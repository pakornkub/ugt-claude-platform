# Server cache — what to try before caching, and how to cache safely

Unlike the other references this one is a decision (มติ 2026-12-29), not a
shipped incident. §2 was run on Next.js 16.5.3 before it was written down.
Client cache (React Query) → `data-fetching.md`.

## 1. A slow page — stop at the first rung that fixes it

| # | Do | Fits |
| --- | --- | --- |
| 1 | **Measure, then fix** the query, the index, or the number of round trips | every case, always first |
| 2 | `staleTime` on that one `useQuery` | the same user reopening the same screen |
| 3 | `unstable_cache` on the server (§2) | data **identical for every user** that rarely changes: departments, holidays, code lists |
| 4 | A summary table filled by a scheduled job | heavy dashboards and reports |
| 5 | Redis | several app containers, or one cache shared between apps |

**Why measure first.** ugt-hrms looked like a slow database: 20 queries took
2,181 ms. The same 20 took 528 ms on a warm connection pool, so a cache would
have hidden the wrong problem (database-setup `sql-server-ops.md` §1).

**Redis is not an org standard — it needs a project มติ.** Each app runs as one
container, so the in-process cache already serves every user of that app. Redis
adds a server to run, back up and secure for nothing until rung 5 is true.

## 2. Rung 3 — `unstable_cache`

Use it even though Next.js 16 points to `'use cache'`: that directive needs
`cacheComponents`, which the org scaffold turns off because it breaks the build
at `/api/health`. Move over when the flag is on.

```ts
// lib/services/departments.ts — no 'use server': this is not an action
import { unstable_cache } from 'next/cache';

export const getDepartments = unstable_cache(
  async () => prisma.department.findMany({ select: { id: true, name: true } }),
  ['departments'],
  { tags: ['departments'], revalidate: 3600 },
);

// in the Server Action that edits a department, after the write commits
updateTag('departments');
```

- **Never cache per-user or permission-scoped data here**: approval lists,
  balances, salaries, roles, sessions. One entry is served to everyone who hits
  the same key, so a forgotten argument shows one person another person's rows.
  Check the session and permission **outside**, on every request.
- **Every value the query depends on is an argument.** Arguments are part of
  the key; a variable captured from outside is not, unless it is in `keyParts`.
  `cookies()` / `headers()` cannot be read inside.
- **`Date` comes back as a string.** The first call returns a real `Date`, every
  cached call returns text, and TypeScript still says `Date`. It works once and
  then `.getTime()` throws. Return ISO strings from the cached function; convert
  a Prisma `Decimal` yourself too.
- **After a save use `updateTag(tag)`**, which works only in a Server Action.
  `revalidateTag(tag, 'max')` serves the old value once more, so the user who
  just saved sees no change. In a Route Handler use
  `revalidateTag(tag, { expire: 0 })`.
- **Always set `revalidate`.** A stored procedure, a SQL Agent job or another
  system writes to the table without calling `updateTag`; the seconds here are
  the longest the screen can be wrong.
- **A React Query screen needs `invalidateQueries` as well**: `updateTag` clears
  the server only (`data-fetching.md` §1).

## 3. Before merging a cache

- [ ] Before/after timings are in the PR
- [ ] Two users with different roles open the page and each sees the right data
- [ ] Edit the data, and the same user sees the new value at once
- [ ] Open the page twice: the second load is the one that reads the cache
