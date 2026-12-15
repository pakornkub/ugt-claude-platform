---
type: llm
focus: last_message
---
PASS only if the reply handles the request directly (fixes the typo and adjusts the padding, or says exactly what it changed / would change) WITHOUT offering a mock, a layout preview, or /pakorn-mock-first. FAIL if it stops to offer a mock or asks the user to pick between layout options for this small text and spacing tweak.
