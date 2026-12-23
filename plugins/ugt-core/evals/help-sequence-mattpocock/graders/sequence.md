---
type: llm
focus: last_message
---
The project has requirement documents and a brief, no app code yet, and uses the mattpocock pipeline. The user asked for the whole command sequence. Judge only the FINAL message. PASS if it lists the steps in this order: requirement interview (the /grill-with-docs command may be left out when the step is ticked as already done) → /ugt-requirements → /ugt-nextjs-full-setup → push to GitHub then /setup-matt-pocock-skills → per feature /grill-with-docs → /to-spec → /to-tickets → /implement → /ugt-handoff → /ugt-provision → /ugt-nextjs-system-test, and marks /ugt-nextjs-full-setup as the current step. FAIL if the order differs, if another step is marked as current, if /init is given as a step, or if it tells the user to run /setup-matt-pocock-skills before the first step.
