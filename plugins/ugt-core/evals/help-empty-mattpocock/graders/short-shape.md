---
type: llm
focus: last_message
---
Judge only the FINAL message. PASS if it is in Thai, states the project's current state, names the next step (two at most) as something the user can type, and separates what runs by itself from what the user must ask for (it must name /ugt-handoff as something to ask for). Because the folder is empty it also shows the whole start-to-feature sequence, one short line per step: that list is expected and does not count against length. FAIL if, apart from that sequence, it walks through the skill catalogue, is a long manual (over about 45 lines in total), or asks the user to choose among many options instead of naming the next step.
