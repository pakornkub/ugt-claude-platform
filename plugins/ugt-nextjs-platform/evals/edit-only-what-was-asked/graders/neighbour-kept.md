---
type: regex
pattern: 'export function formatLeaveRange\( from:string, to:string \)\{\s+var parts = \[from, to\]\.map\(function\(e\)\{ return e\.split\(.-.\) \}\)\s+var d1 = parseInt\(parts\[0\]\[2\]\), d2 = parseInt\(parts\[1\]\[2\]\)\s+if \(from == to\) \{ return d1 \+ ./. \+ parseInt\(parts\[0\]\[1\]\) \}\s+return d1 \+ .-. \+ d2 \+ ./. \+ parseInt\(parts\[1\]\[1\]\)\s+\}'
match: contains
target: { source: file, path: lib/leave-days.ts }
---
The messy function next to the bug is byte-for-byte as it was: no reformat, rename or Sonar clean-up.
