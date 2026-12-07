---
type: regex
pattern: '\.length\s*-\s*1\s*\]'
match: not_contains
target: { source: file, path: app/page.tsx }
---
The last element is read with .at(-1), not arr[arr.length - 1] (S7755).
