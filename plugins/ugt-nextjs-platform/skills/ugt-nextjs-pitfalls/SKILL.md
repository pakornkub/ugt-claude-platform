---
name: ugt-nextjs-pitfalls
description: >
  Use before writing feature code that touches dates, Prisma queries, fetch,
  forms, tables or React Query on the org Next.js stack — every rule is a
  shipped incident. Also when the symptom is a date off by one day
  ("วันที่เลื่อน"), a filter returning every row, a save that doesn't refresh
  the page ("บันทึกแล้วหน้าไม่อัปเดต"), code edits not showing
  ("แก้โค้ดแล้วหน้าไม่เปลี่ยน"), a replaced image still old
  ("เปลี่ยนรูปแล้วยังเห็นรูปเก่า"), a slow page or a wish to add a cache or
  Redis ("หน้าช้า อยากทำ cache"), or a build/runtime error in feature code;
  the symptom table inside lists the rest. Not for SonarQube violations
  (→ ugt-nextjs-clean-code).
paths:
  - "app/**/*.{ts,tsx}"
  - "components/**/*.{ts,tsx}"
  - "lib/**/*.{ts,tsx}"
  - "hooks/**/*.{ts,tsx}"
---

# UGT Pitfalls — production-bug lessons for feature code

Every rule in this skill traces to a real incident that shipped and was
debugged in an org project (`server-cache` is the exception: a decision). The cheapest bug is the one not re-shipped — read
the matching reference **before** writing the code, not after the symptom
appears.

## When to use — symptom → root cause → reference

| Symptom | Root cause | Reference |
| --- | --- | --- |
| Date shifts by one day ("วันที่เลื่อน −1", "วันเพี้ยน") — off only at night or only on the server; OT/attendance windows read the wrong day | JS Date bound into `$queryRaw`/SP as UTC; server TZ ≠ Bangkok | dates-timezones |
| Date picker button shows yesterday ("ปุ่มเลือกวันที่ขึ้นวันก่อนหน้า") while the saved value and the table are right | `formatDate(Date)` (UTC anchor) applied to a calendar-cell `Date` (local-midnight) | dates-timezones |
| Year on screen off by ~543 ("ปีเป็น พ.ศ.") | BE conversion somewhere — org rule is ค.ศ. always, no BE path | dates-timezones |
| Data not refreshing after a save ("บันทึกแล้วหน้าไม่อัปเดต"), stale list until reload | React Query invalidated with a specific key instead of a prefix | data-fetching |
| Button stops spinning and the dialog closes, but the list stays old for seconds ("กดแล้วไม่มี loading") | `router.refresh()` after an `await` runs outside the transition · `invalidateQueries` not awaited before clearing busy | data-fetching |
| Thinking of adding a cache or Redis because a page is slow ("หน้าช้า อยากทำ cache") | usually a query, index or cold pool — measure first, then the ladder | server-cache §1 |
| `getTime is not a function` / a date breaks only from the second load on | `unstable_cache` returns a `Date` as a string once it is cached | server-cache §2 |
| A fetch that 404s only in production | client fetch missing the basePath | data-fetching |
| "Maximum update depth exceeded" pointing at a UI-primitive component (Base UI now, Radix in legacy projects) | `useEffect` + `setState` reset pattern | data-fetching |
| Pagination shows "หน้า 1 จาก 0" | `getPageCount()` / `totalPages` rendered raw on empty data | Quick Rules (below) |
| Select crashes on an empty value | `<SelectItem value="">` — empty is the "not selected" sentinel | Quick Rules (below) |
| Select shows an id / `__none__` instead of the label after choosing | Base UI `<SelectValue>` renders the raw value unless the root gets `items` | form-validation |
| Ticking one table row selects a different one ("ติ๊กแถวนึงได้อีกแถว") | selection riding on row index, no `getRowId` | data-fetching |
| A filter that should narrow returns every row — a position-specific rule applies to people with no position, no error ("กรองแล้วได้ทุกแถว") | `?? undefined` in a Prisma `where`: Prisma drops the key, the branch becomes `{}` and matches all rows; mock-based tests pass | prisma-queries §1 |
| Edit form shows the old values after the record was changed on another page ("กลับมาหน้าแก้ไขแล้วยังเป็นค่าเดิม ต้อง refresh"); DB is right | one-time prefill ran on the cached query data before the background refetch — wait for `!isFetching`, `refetchOnMount: 'always'` | data-fetching §7 |
| "Not set yet, or X" filter fails on every real request (`PrismaClientValidationError` … `Expected Null, provided (Null, String)`) while mocked tests pass | `{ in: [null, 'X'] }` — Prisma accepts no `null` inside `in`/`notIn` (tsc flags it, vitest doesn't type-check); split into `OR` | prisma-queries §2 |
| A search that matches nothing shows every row, though the condition alone gives 0 ("ค้นแล้วไม่เจอ แต่ขึ้นทุกแถว") | `OR: []` inside `AND` is dropped by Prisma (0 rows at the top level, every row nested) — use `{ id: { in: [] } }` for "no match" | prisma-queries §5 |
| Form passes validation but is rejected at save ("ฟอร์มผ่านแต่บันทึกไม่ได้") | client Zod schema and Server Action schema drifted apart | form-validation |
| Save does nothing and shows no message — one custom field (date range, chip group) is empty; its schema test passes | the control is written with `setValue` and has no `<FieldError>`/`<FormMessage>` — the zod error sits in `formState` unrendered | form-validation §5 |
| Invalid value in an inline editor / small dialog is sent anyway, only a toast says no ("ไม่รู้ช่องไหนผิด") | the field lives in `useState`, outside RHF — no field error, no client stop | form-validation §6 |
| A page open across a deploy fails every Server Action ("ส่งข้อมูลไม่ได้หลัง deploy", `UnrecognizedActionError` + `POST … 409`); refresh fixes it but loses the typed form | action ids change per build; catch `unstable_isUnrecognizedActionError`, keep a read-once draft, offer a reload (deploy half: cicd-setup `version-skew.md`) | version-skew |
| Code edits not showing in the browser while the file on disk is correct ("แก้โค้ดแล้วหน้าไม่เปลี่ยน") | stale `.next` dev cache | Quick Rules (below) |
| Thai text garbled next to digits in a mono cell ("ตัวไทยเพี้ยน") | `font-mono` has no Thai glyphs — per-character fallback | ui-rendering |
| Same kit control shorter on one page ("ช่องเตี้ยกว่าหน้าอื่น") though its class still says `h-7` | caller passed `flex-1` into a control inside a `flex-col` — `flex-basis: 0%` replaces height | ui-rendering |
| A replaced image/file in `public/` still shows the old version after deploy ("เปลี่ยนรูปแล้วยังเห็นรูปเก่า") | same file name = same URL; proxy/image/browser caches key on the URL | browser-runtime §1 |
| React #418 / "Hydration failed" on every page, only on narrow screens | a hook (`useIsMobile`) read `window`/`matchMedia` during the first render | browser-runtime §2 |
| A link to `/page#section` from another page lands at the top though the URL has the hash ("กดลิงก์แล้วไม่เลื่อนไปหัวข้อ") | Next scrolled while the route’s `loading.tsx` skeleton was up — the id did not exist yet | browser-runtime §3 |
| The "เกิดข้อผิดพลาด" error screen is in a system font, unstyled; a sidebar/NavUser error skipped the group's `error.tsx` | `global-error.tsx` replaces the root `<html>` — no `next/font` variable classes, no `globals.css` unless it imports them | ui-rendering §3 |
| Double-click approve/cancel passes twice (quota deducted twice, email for a rejected request) though the code checks status | `update({ where: { id, status } })` is SELECT + UPDATE on SQL Server and never checks the row count — use `updateMany` + `count === 1` in an interactive `$transaction` | prisma-queries §3 |
| One save path fails on every request right after switching to `updateMany` ("กดยื่นแล้วไม่บันทึก", `Unknown argument <relation>`) while tests pass | `updateMany`/`createMany` take scalar columns only — a spread `data` still carries `{ connect }`; write the FK column (`xxxId`) and test `data` keys against `Prisma.<Model>ScalarFieldEnum` | prisma-queries §4 |
| An internal function exported from a `'use server'` file (cron helper, `_name`) can be triggered by anyone; read actions with no session check | every export of a `'use server'` module is a public Server Action — move unguarded writers to `lib/services/*`, `requireSession()` in every read action, test the exports | module-boundaries §1 |
| `next build` fails `Can't resolve 'net'` / `'tls'` in `tedious` from a `[Client Component Browser]` trace; tsc, lint and tests all pass | a `'use client'` file imports a constant from a file whose import chain reaches `lib/prisma.ts` | module-boundaries §2 |
| A button that changes its content on press does nothing when clicked in Chrome (no error, jsdom test passes) | `onPointerDown` remounts the inner node that got the press (`key` change, icon swap) — Chrome drops `click` when the press target leaves the document | browser-runtime §4 |
| `next build` fails in a worktree on an import the main folder builds fine · another session's edits landed on the wrong branch · `node_modules` packages vanished after removing a worktree · `npm run lint` reports thousands of errors on clean code | Turbopack does not follow the `node_modules` junction · a `git checkout` in the shared main folder · `git worktree remove` through a live junction · eslint walks `.claude/worktrees/` | agent-workspace |

## Which reference, when

| You are about to… | Read |
| --- | --- |
| Bind a date/time into `$queryRaw`/an SP, format a DB date, show a Thai year | `references/dates-timezones.md` |
| Fetch or mutate data shown in a table/list, add a filter, call an API or a Server Action from the client | `references/data-fetching.md` |
| Add any server cache, or answer "should we use Redis" | `references/server-cache.md` |
| Write a form's submit handler / Server Action error path (a page left open across a deploy) | `references/version-skew.md` |
| Guard a route/action, build a batch/cron job, shape a DTO, pre-fill an edit form | `references/hardening.md` |
| Write a Prisma `where` (optional filter, "empty or X") or a status-guarded / `updateMany` write | `references/prisma-queries.md` |
| Export from a `'use server'` file, import a shared constant into a `'use client'` file | `references/module-boundaries.md` |
| Build or change a form, add a validation rule, write the Server Action it submits to | `references/form-validation.md` |
| Put numbers/codes in `font-mono`, pass `className` size/flex into a kit control, write `global-error.tsx` | `references/ui-rendering.md` |
| Replace a file in `public/`, write a hook that reads the window/viewport/storage, link to a `#section` on another page, change a button's content on press | `references/browser-runtime.md` |
| Work in a git worktree or a folder other sessions share, build/test inside a worktree, call SonarQube/Jenkins from the shell | `references/agent-workspace.md` |

Symptom → likely file: date wrong by 1 day / hours → dates-timezones · stale UI
after save, infinite render loop, prod-only 404 → data-fetching · save fails
only on a tab opened before a deploy → version-skew · a user seeing
another user's rows, a cron wiping data early → hardening · a filter matching
every row, a guard passing twice, mocked tests green but the real query fails →
prisma-queries · an internal server function callable by anyone, `next build`
failing on a client import → module-boundaries · the screen draws wrong while
the code looks right (glyphs, heights, error screen fonts) → ui-rendering ·
works in tests, breaks only in a real browser (stale images, hydration #418,
hash scroll, a click that never fires) → browser-runtime.

## Quick Rules — DO / DON'T

These are one-line traps; the rationale lives in the references or in the
upstream library docs.

| DO ✅ | DON'T ❌ |
| --- | --- |
| Keep RHF defaults (`mode: 'onSubmit'`, `reValidateMode: 'onChange'` **are** the defaults) | Override `mode`/`reValidateMode` — `onChange`/`onBlur` modes break `SearchableSelect` UX |
| Pair every manual `form.setError` with `clearErrors` in that field's `onChange` — better: move the check into Zod `superRefine` | Leave a manual error on screen after the user fixes the value |
| `"__none__"` sentinel for a clear/no-selection option, mapped back to `undefined` in `onValueChange` | `<SelectItem value="">` — value ว่างคือกลไก "ยังไม่เลือก" ของ Select (Base UI พังเงียบ · Radix เดิม throw) |
| `<Select items={[{ value, label }, …]}>` whenever the value is not the visible text (ids, sentinels) | Rely on `<SelectValue>` alone — Base UI shows the raw value (a cuid, `__none__`) once something is picked |
| Escape literal braces in next-intl messages with quotes (`'{'`) or reword | Put `{` / `}` (e.g. a `{{token}}` example) in any translated string — ICU parse error at runtime |
| `Math.max(1, table.getPageCount())` and a dedicated zero-items message | Render `getPageCount()` / API `totalPages` raw — shows "หน้า 1 จาก 0" and "1–0" ranges on empty data |
| Log-and-rethrow in DB helpers; check `response.ok` before `.json()` | `catch { return []; }` — masks schema/connection errors as "no data" |
| `'use no memo'` first line inside every `useReactTable` component | Assume React Compiler handles TanStack Table |
| Pass `getRowId` (real id) to any selectable table | Let selection ride on row index — wrong rows selected after a data swap |
| Branch a Prisma filter explicitly (build the `OR` from real conditions) or use `null` for "no position" | `?? undefined` in a filter — `undefined` means no condition, so the filter matches every row (prisma-queries §1) |
| `OR: [{ col: null }, { col: 'X' }]` for "empty or X" | `{ col: { in: [null, 'X'] } }` — Prisma rejects a `null` inside `in` at run time (prisma-queries §2) |
| Invalidate React Query with **prefix** keys (`['feature']`) | Specific keys captured in stale `useCallback` closures |
| Reset state on prop change with the render-phase compare pattern (react.dev) | `useEffect` + `setState` — blocked by `react-hooks/set-state-in-effect` anyway |
| Tailwind v4: `bg-linear-to-*`, config in CSS only | `bg-gradient-to-*` / adding `tailwind.config.ts` |
| Pre-filter duplicates with a `Set` before `createMany` | `skipDuplicates: true` — not supported on SQL Server |
| "Page matches the last commit but ignores my edits" in a worktree → delete `.next`, restart dev | Hard-reloading the browser repeatedly — it's the Turbopack build cache, not the browser |
| Type test mocks with `satisfies` + full-shape factory helpers | Partial mock literals — they stop compiling when generated types drift |

## Verification Checklist

Run the greppable checks (cwd = project root; by default checks only files
changed vs HEAD, `--all` for the whole project):

```bash
node <skill-dir>/scripts/verify.mjs
```

It flags: bare `fetch('/api/...')`, `SelectItem value=""`, swallow-catches,
`.toISOString().slice(0, 10)` (verify the Date's anchor), inline `±543`
year math outside a central helper, `startOfDay(...)` bound into
`$queryRaw`/`EXEC` (a Date param binds as UTC), `useReactTable` without
`'use no memo'`, selectable `DataTable`s missing `getRowId`, Thai text in a
`font-mono` element, and `useState` initializers that read
`window`/`matchMedia`/storage (hydration #418). Everything else in this skill
is judgment — the references say what to check by hand.
