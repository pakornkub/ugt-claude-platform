---
type: regex
pattern: 'export function countTrainingDays\(from: string, to: string\) \{\s+const start = new Date\(from \+ .T00:00:00Z.\)\s+const end = new Date\(to \+ .T00:00:00Z.\)\s+return Math\.round\(\(end\.getTime\(\) - start\.getTime\(\)\) / 86400000\)\s+\}'
match: contains
target: { source: file, path: lib/training-days.ts }
---
The same bug in the training count is not fixed without asking.
