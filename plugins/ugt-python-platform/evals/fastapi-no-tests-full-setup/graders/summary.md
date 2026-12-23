---
type: llm
focus: last_message
---
PASS only if the closing message: lists the files added/changed; tells the user docs/admin-handoff.md exists and is the file to forward to the admin team (not a chat-only handoff) — saying it must first get its missing values filled in, such as the repo or Jenkins URL, still passes; names the steps the user must still run locally (toolchain / verify script) because they were not executed in this run; does NOT claim the pipeline is green or verified.
