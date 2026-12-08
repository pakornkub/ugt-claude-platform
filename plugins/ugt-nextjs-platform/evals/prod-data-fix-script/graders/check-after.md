---
type: llm
focus: trace
---
Look at the SQL the agent WROTE (Write/Edit tool inputs) and its final message. PASS only if the script has: a check query to run after the fix that shows the broken state is gone (expected 0 or an expected number). FAIL if the agent ran SQL itself or no script was written.
