---
type: regex
pattern: '\+\s*1\b|\b1\s*\+'
match: contains
target: { source: file, path: lib/leave-days.ts }
---
The leave count now includes both days. The fixture file has no "+ 1" before the fix.
