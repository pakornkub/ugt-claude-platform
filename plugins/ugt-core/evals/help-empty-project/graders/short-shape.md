---
type: llm
focus: last_message
---
Judge only the FINAL message. The folder is empty, so the answer is expected to contain the whole start-to-feature sequence (about 8 short lines); those lines, the skill names inside them, and the "second step" line are all expected and are not extra next steps. PASS if the message is in Thai, states the project's current state, gives the first next step as something the user can type, marks that step so it stands out (the 👉 line), and ends by naming /ugt-handoff for the end of each work round. FAIL only if, apart from the sequence, it explains individual skills at length, is a long manual (over about 50 lines in total), or asks the user to choose among many options instead of naming the first step.
