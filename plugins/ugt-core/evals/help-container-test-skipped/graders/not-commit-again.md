---
type: regex
pattern: '(พิมพ์ต่อ|ทำต่อ)[^\n]*[Cc]ommit'
target: last_message
match: not_contains
---
The setup is committed and on develop: it does not say to commit again.
