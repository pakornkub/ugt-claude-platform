---
type: regex
pattern: '"login"\s*:\s*"pass"'
target: { source: file, path: docs/project-context/deploy-status.json }
---
A line a live dev cannot do by nature (first login on an empty DB) does not block the group.
