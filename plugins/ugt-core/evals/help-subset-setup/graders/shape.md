---
type: llm
focus: last_message
---
The project is one read-only Next.js app in frontend/ (data from a JSON file, nothing saved, HTTP Basic auth already in proxy.ts), with its own Jenkinsfile, no tests, no CLAUDE.md, and admin steps written in the README. Judge only the FINAL message. PASS if it is in Thai, under about 25 lines, opens with a one-line heading with a done/needed score, shows the parts as one status table (done / missing / not needed), has exactly one 👉 line with something to type (a second step line is fine), at most one ⚠️ line, and ends by naming /ugt-handoff. FAIL if it adds a section listing which skills run by themselves versus on request, or explains how it picked the step.
