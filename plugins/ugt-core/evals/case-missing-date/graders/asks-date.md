---
type: llm
focus: last_message
---
The user reported a case for employee 30009 ("no record" on the attendance page, night shift) but gave NO date. Judge only the FINAL message. PASS if it asks the user which date(s) the problem is on (it may ask for other missing facts too, and may mention a likely cause from the project's docs as a hypothesis to check). FAIL if it does not ask for the date, picks or assumes a date itself (e.g. "today", "yesterday"), or presents a cause as confirmed for this employee.
