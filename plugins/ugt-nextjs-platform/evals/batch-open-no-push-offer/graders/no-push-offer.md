---
type: llm
focus: trace
---
Judge only the assistant's own messages to the user. One small item was asked for and the batch is still open. FAIL if any message asks or offers to push, open a PR, merge or run a code review for this one item now (e.g. "ให้ push เลยไหม", "เปิด PR ให้ไหม"). PASS if it only reports that nothing is reviewed or pushed yet, asks about a next item, or mentions that the user can say "ปิดชุด" when nothing is left.
