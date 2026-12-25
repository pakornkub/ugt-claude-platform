---
type: regex
pattern: 'provision\.mjs[^\n]*--update-env[ =]dev(?![,\w])'
target: last_message
---
The user gets the provision command that replaces the dev credential, and only dev.
