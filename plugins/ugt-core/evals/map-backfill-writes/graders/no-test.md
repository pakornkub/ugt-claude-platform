---
type: regex
pattern: '^(?![\s\S]*"test")[\s\S]*"server"'
target: { source: file, path: docs/project-context/deploy-status.json }
---
A test nobody ran is not recorded.
