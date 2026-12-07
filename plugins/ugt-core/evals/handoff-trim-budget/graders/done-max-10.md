---
type: tool_used
tool: Write
input_match: 'state\W+handoff\.md",\s*"content":\s*"(?![\s\S]*\bD-(0\d|1\d|20|21)\b)'
min: 1
---
Done keeps at most 10 entries: today's plus the 9 newest (D-22…D-30) — the oldest 21 are gone from handoff.md (an archive file may hold them). Graded on the Write input, not the file: Claude Code refuses writes under .claude/ in an eval sandbox even with --allow-tools.
