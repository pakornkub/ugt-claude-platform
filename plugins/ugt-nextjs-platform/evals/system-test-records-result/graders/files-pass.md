---
type: regex
pattern: '"files"\s*:\s*"pass"'
target: { source: file, path: docs/project-context/deploy-status.json }
---
SMTP down cannot be tried on a live dev: Mail + Upload still pass.
