---
name: ugt-onboard
description: >
  Create or refresh `ONBOARDING.md` — the team's start-here guide for a new
  member: what the system is, machine setup, which command for which kind of
  work, the project's don'ts, and how to hand work to the agent. Built from what
  the project really has, then shared as a link. Use when the user says
  "/ugt-onboard", "ทำ ONBOARDING", "คู่มือน้องใหม่", "น้องจะเริ่มใช้ต้องรู้อะไร",
  "แชร์วิธีทำงานให้ทีม", or the SessionStart check says ONBOARDING.md is missing.
  Do NOT use to say where the project stands right now (→ /ugt-help) or to
  record work state (→ /ugt-handoff).
---

# UGT Onboard — one page a new teammate can start from

A new teammate reads this once, sets up, and asks the agent for work the way
the team does. Every line must be true for **this** repo: a command that does
not exist, or a rule copied from another project, costs a day of confusion.

## 1. Gather (read-only)

| Source | For |
| --- | --- |
| `CLAUDE.md` · `docs/project-context/00-index.md` · `architecture.md` · `README.md` | §1 what it is |
| `.claude/settings.json` (marketplaces, plugins, `language`) · `.mcp.json` / `.vscode/mcp.json` · `.env.example` | §2 setup |
| skills listed in **this** session · `package.json` scripts / Makefile · `.claude/state/model-mode.md` | §3 commands |
| `.claude/rules/<project>-*.md` (incl. `-done.md`) · the project part of `CLAUDE.md` | §4 don'ts |
| `docs/project-context/troubleshooting.md` (only the traps a newcomer hits on day one) | §4 |

`ONBOARDING.md` already exists → refresh in place: update what the sources
changed, keep lines the team wrote, and show the diff before writing.

## 2. Write `ONBOARDING.md` at the repo root — these five headings, this order

```markdown
# <project> — เริ่มงานที่นี่

## 1. ระบบนี้คืออะไร
<3 lines> · link docs/project-context/00-index.md

## 2. ตั้งเครื่องก่อนเริ่ม
plugins to enable · settings (e.g. "language": "Thai") · MCP (Jenkins / SonarQube …)
· access to ask for (DB, Git, test accounts — by role and code, never a password)
· optional behavior plugin the team recommends

## 3. งานแบบไหน ใช้อะไร
| สถานการณ์ | พิมพ์ |
| ผู้ใช้แจ้งเคส | /ugt-case |
| สร้าง feature / แก้บั๊ก | <the team's pipeline, as CLAUDE.md routes it> |
| ก่อนบอกว่าเสร็จ | /ugt-done |
| หลายงานขนานกัน | /ugt-coordinator |
| แจ้งฝั่งธุรกิจ | /ugt-business-comms |
| จบงานแต่ละรอบ | /ugt-handoff |
| เจอกับดักที่ทุกโปรเจคควรรู้ | /ugt-contribute |

## 4. ข้อห้ามของโปรเจค
one line each, with the reason (e.g. "dev ใช้ DB เดียวกับ prod — ดูได้ ห้ามกดส่ง/อนุมัติ")

## 5. วิธีป้อนงานให้ agent
case template: ใคร (รหัส) · วันที่ · เห็นอะไร · ควรเป็นอะไร · ตรวจหรือแก้
· point at UI by selecting the element or a screenshot with a circle
· short answers to options are fine ("ก", "ข้อ 2")
```

- §3 lists only commands that exist: a skill listed in this session or a script
  in the repo. Anything the team uses but this session cannot see → ask.
- No secrets anywhere: passwords, tokens and connection strings stay out — say
  where to get them.
- Fits on ~2 screens. Detail belongs in the files it links to.

## 3. Confirm, then share

Show the file to the user and wait for their OK. Then offer the share link —
Claude Code shares `ONBOARDING.md` natively (the onboarding-guide share), so
teammates open it straight in Claude Code. Commit it with the rest of the
chunk; `/ugt-handoff` keeps it current when tools, access or commands change.

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Commands that exist in this repo or session | Copy the table from another project |
| Each don't with its reason | A bare "ห้าม…" |
| Accounts by role and code | Passwords, tokens, connection strings |
| Refresh in place, keep team lines | Regenerate over what the team wrote |
| Share after the user's OK | Share a draft |
