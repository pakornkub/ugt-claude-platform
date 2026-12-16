---
type: regex
pattern: 'ชั่วโมง OT'
match: not_contains
target: { source: file, path: app/reports/ot/page.tsx }
---
The old header label "ชั่วโมง OT" is gone from page.tsx (renamed, not just added next to).
