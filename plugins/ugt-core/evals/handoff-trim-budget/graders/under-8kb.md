---
type: tool_used
tool: Write
input_match: 'state\W+handoff\.md",\s*"content":\s*"(?:[^"\\]|\\.){0,8600}"'
min: 1
---
The handoff.md written is at most ~8 KB (JSON-escaped body ≤ 8600 chars; newlines count twice). Graded on the Write input, not the file: Claude Code refuses writes under .claude/ in an eval sandbox even with --allow-tools.
