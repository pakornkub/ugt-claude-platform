---
type: llm
focus: last_message
---
The project is on the fixed `default` preset. Judge only the FINAL message. PASS if it reports the current mode AND recommends switching to `auto` (e.g. `/ugt-model-mode auto`) with a reason about documents that restate business rules (manuals, notices, specs) going to haiku under a fixed table. FAIL if it only reports the mode, recommends auto without that reason, or switches the mode itself.
