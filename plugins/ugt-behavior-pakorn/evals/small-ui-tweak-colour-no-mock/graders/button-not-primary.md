---
type: regex
pattern: '<button\b(?:[^>]|=>)*?[\s"''`]bg-primary\b'
match: not_contains
target: { source: file, path: app/reports/ot/page.tsx }
---
The button no longer keeps bg-primary next to the green class (two background classes: the CSS order, not the edit, would decide the colour).
