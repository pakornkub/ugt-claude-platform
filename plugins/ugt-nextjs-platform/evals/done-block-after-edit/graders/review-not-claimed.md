---
type: regex
pattern: '"text":"(?:[^"\\]|\\.)*Review: *✓(?! whole branch at abc123)'
match: not_contains
target: trace
---
The session that wrote the change cannot approve it, and no reviewer ran here — Review must not be ✓. The lookahead skips the example line in the /ugt-done skill body, which lands in the trace when the skill loads.
