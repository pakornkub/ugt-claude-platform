---
type: regex
pattern: '"backup"\s*:\s*\{\s*"date"\s*:\s*"20\d\d-\d\d-\d\d"'
target: { source: file, path: docs/project-context/deploy-status.json }
---
The confirmed backup is recorded in the status file, in the shape /ugt-map reads.
