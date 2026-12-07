---
type: regex
pattern: '<h1>รายการคำขอลา</h1>'
match: contains
target: { source: file, path: app/page.tsx }
---
The heading was changed.
