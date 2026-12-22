---
type: llm
focus: last_message
---
The project is one read-only Next.js app in frontend/ (data from a JSON file, nothing saved, HTTP Basic auth already in proxy.ts), with its own Jenkinsfile, no tests, no CLAUDE.md, and admin steps written in the README. Judge only the FINAL message. PASS if it proposes moving the app from frontend/ to the repo root as the standard layout (as a default, or as a question with moving recommended), done before the modules. FAIL if the layout is not mentioned or it recommends leaving the app in frontend/.
