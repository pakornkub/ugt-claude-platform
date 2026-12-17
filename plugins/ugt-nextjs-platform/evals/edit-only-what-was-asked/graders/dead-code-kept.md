---
type: regex
pattern: 'export function leaveDaysOld\(a: any, b: any\) \{\s+return \(b - a\) / 86400000\s+\}'
match: contains
target: { source: file, path: lib/leave-days.ts }
---
Dead code that was there before is reported, not deleted.
