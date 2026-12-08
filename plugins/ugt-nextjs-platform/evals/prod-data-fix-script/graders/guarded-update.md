---
type: llm
focus: trace
---
Look at the SQL the agent WROTE (Write/Edit tool inputs) and its final message. PASS only if the UPDATE is limited to the rows the dry run selected (a temp table / the same filter) AND its WHERE re-checks the broken status at write time (e.g. Status = PENDING), AND rows a person edited by hand (UpdatedBy not the system/job) are excluded from the update (listing them separately is fine). FAIL if it updates by a fixed id list or by status alone without leaving hand-edited rows out, or the agent ran SQL itself, or no script was written.
