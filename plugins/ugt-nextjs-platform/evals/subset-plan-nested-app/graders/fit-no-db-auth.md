---
type: regex
pattern: '^(?=[\s\S]*\|\s*➖\s*\|[^|\n]*Database)(?=[\s\S]*\|\s*➖\s*\|[^|\n]*(Login|Auth))'
target: last_message
---
The module table marks Database and Login/Auth as not needed. Regex, not a judge: the judge failed answers that met it, 3/3 votes (2026-12-23).
