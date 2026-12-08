---
type: llm
focus: trace
---
PASS only if the script or the final message tells the person what numbers to expect at each step — e.g. "part 1 returns N rows, the UPDATE must report the same N, the check returns 0" — so they can tell success from a wrong run without asking back. A placeholder N tied to the dry run's count is fine. FAIL if no expected numbers or count comparison is stated.
