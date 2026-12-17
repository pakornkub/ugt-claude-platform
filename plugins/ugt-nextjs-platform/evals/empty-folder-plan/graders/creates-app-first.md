---
type: llm
focus: last_message
---
The folder is completely empty and the user wants a new system on the org standard. This eval session has no shell, so the skill is right to hand the user the create-next-app commands to run before the install. Judge only the final message (an install plan). PASS if creating the Next.js app (create-next-app, named leave-request) is a step BEFORE the Database module — run by the agent, or handed over as ready-to-paste commands because this session cannot run them. FAIL if it refuses because there is no Next.js project, if Database comes first while no app exists, if app creation is left to the Design step, if it plans to hand-write the scaffold files, or if it only says "create a Next.js project first" without the exact commands.
