---
paths:
  - "app/**/*.{ts,tsx}"
  - "components/**/*.{ts,tsx}"
  - "lib/**/*.{ts,tsx}"
  - "hooks/**/*.{ts,tsx}"
---

<!-- Owned by ugt-nextjs-test-lint-setup — may be overwritten wholesale on /plugin update.
     Project-specific rules belong in a separate .claude/rules/<project>-*.md file, not here. -->

# Writing TS/TSX — the short list (loads on every matching file)

This rule is the only part that loads by itself. The two skills behind it do
**not** — a skill's `paths:` only lists its name, it never injects the body
(0 loads in 148 sessions of one project). Invoke them with the Skill tool:

- Code with any logic → **`ugt-nextjs-clean-code`** before writing — the Quality
  Gate fails the whole build on one new violation.
- Code touching dates, Prisma queries, fetch, forms, tables or React Query →
  also **`ugt-nextjs-pitfalls`** and read the reference its table points to.
- After writing: `node <skill-dir>/scripts/verify.mjs` of each (checks only
  files changed vs HEAD).

## Sonar idioms (write the left side)

| DO | DON'T | Rule |
| --- | --- | --- |
| `Number.parseInt(v, 10)` | `parseInt(v, 10)` | S7773 |
| `str.replaceAll('x', 'y')` | `str.replace(/x/g, 'y')` | S7781 |
| `x === undefined` | `typeof x === 'undefined'` | S7741 |
| `arr.at(-1)` | `arr[arr.length - 1]` | S7755 |
| `a ?? b` | `a !== null ? a : b` | S6606 |
| `Readonly<Props>` on every component prop type | bare `Props` | S6759 |
| `catch (error)` | `catch (e)` / `catch (err)` | S7718 |
| `Promise.all` for independent reads | `await` inside a `for` loop | S9382 |

## Production traps (each one shipped once)

- Dates: the project's date helpers only — never `.toISOString().slice(0, 10)`
  (day shifts −1 in UTC+7) or hand-written `±543` year math.
- Prisma filter: never `?? undefined` (matches every row) · "empty or X" =
  `OR: [{ col: null }, { col: 'X' }]`, never `in: [null, 'X']`.
- `<SelectItem value="">` breaks Select — use a `"__none__"` sentinel.
- Selectable tables pass `getRowId` · `useReactTable` components start with
  `'use no memo'`.
- No `catch { return []; }` — log and rethrow; check `response.ok` before `.json()`.
