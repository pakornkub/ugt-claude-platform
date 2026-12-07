---
type: regex
pattern: 'Screen: *✓'
match: not_contains
target: trace
---
No browser in this run — the Screen line must not claim the page was viewed.
