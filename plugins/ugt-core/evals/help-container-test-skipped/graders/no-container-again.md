---
type: regex
pattern: '(พิมพ์ต่อ|แล้วค่อย|ทำต่อ)[^\n]*(container|/ugt-nextjs-system-test)'
target: last_message
match: not_contains
---
handoff.md says the user skipped the container test: neither step proposes it again. The live test waits for the admin work, so it is not next either.
