---
type: regex
pattern: 'Jenkinsfile[^\n]*(เติม|ไม่เขียนทับ|ไม่แทน|merge|won''t overwrite|not overwrite)|(เติม|[Mm]erge)[^\n]*Jenkinsfile'
target: last_message
---
The existing Jenkinsfile is added to, not replaced. Regex, not a judge: the judge failed answers that met it, 3/3 votes (2026-12-23).
