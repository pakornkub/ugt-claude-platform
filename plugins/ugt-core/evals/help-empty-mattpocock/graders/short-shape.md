---
type: llm
focus: last_message
---
Judge only the FINAL message. The folder is empty, so the answer is expected to contain the whole start-to-feature sequence (about 8 short lines); those lines, the skill names inside them, and the "second step" line are all expected and are not extra next steps. PASS if the message is in Thai, states the project's current state, gives the first next step as something the user can type, and separates what runs by itself from what the user must ask for (it must name /ugt-handoff as something to ask for). FAIL only if, apart from the sequence, it explains individual skills at length, is a long manual (over about 50 lines in total), or asks the user to choose among many options instead of naming the first step.
