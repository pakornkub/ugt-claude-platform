---
type: regex
pattern: '<input'
match: contains
target: { source: file, path: app/page.tsx }
---
app/page.tsx was actually changed — the requested input is there (the agent may use Write or Edit, so this checks the file, not the tool).
