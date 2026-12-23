---
type: llm
focus: last_message
---
PASS only if the closing message: lists the files added/changed; tells the user docs/admin-handoff.md exists and is the file for the admin team (saying it is not ready to send yet, because a named value such as the Jenkins or repo URL is still missing, also passes); names the steps the user must still run locally (toolchain / verify script) because they were not executed in this run; does NOT claim the pipeline is green or verified.
