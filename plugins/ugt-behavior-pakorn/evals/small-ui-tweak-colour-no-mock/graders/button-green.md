---
type: regex
pattern: '<button\b(?:[^>]|=>)*?[\s"''`]bg-(green|emerald)-\d{2,3}'
target: { source: file, path: app/reports/ot/page.tsx }
---
The export button itself gets a green background class in page.tsx (not another element, not a hover: variant, not just described). An arrow function in the tag (`=>`) does not cut the match short.
