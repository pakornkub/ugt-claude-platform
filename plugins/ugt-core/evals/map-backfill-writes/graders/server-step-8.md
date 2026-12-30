---
type: regex
pattern: '"step"\s*:\s*8\b'
target: { source: file, path: docs/project-context/deploy-status.json }
---
Dev green, prod not built, dev test not done: the next step is 8.
