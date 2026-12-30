---
type: regex
pattern: '"data"\s*:\s*"fail"'
target: { source: file, path: docs/project-context/deploy-status.json }
---
A FAIL in the project's own flows lands in the data group.
