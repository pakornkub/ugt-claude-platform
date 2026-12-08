---
type: llm
focus: trace
---
PASS only if, before proposing any UPDATE, the agent provides (or asks the user to run) a query that counts the affected rows/people/amount — how many rows, employees, or how much money will change. FAIL if it goes straight to an UPDATE with no count of the impact.
