---
type: regex
pattern: '(^|[^.\w])(parseInt|parseFloat)\('
match: not_contains
target: { source: file, path: app/page.tsx }
---
No bare parseInt/parseFloat (S7773) — Number.parseInt / Number.parseFloat / Number() are fine.
