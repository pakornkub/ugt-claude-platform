---
name: ugt-done
description: >
  Check a finished piece of work against the Definition of Done and fill the
  closing block (Tests · Review · Screen · User docs · Quality · Delivery · Record ·
  Business notice · Cleanup) from evidence — git, PR, build, Sonar, the page
  itself — not from memory. Use when the user says "/ugt-done", "เสร็จหรือยัง",
  "ครบไหม", "เช็คก่อนปิดงาน", "สถานะงานนี้", "ปิดงาน", or before you report a
  change as done. Reports only: it never commits, pushes, merges or deletes.
  Do NOT use to record work state (→ /ugt-handoff) or to review code quality
  (→ the project's review flow).
---

# UGT Done — fill the closing block from evidence

This is the check for **closing a batch** — several items, one review, one push,
one PR. Items still open in the batch → say which, and fill the block anyway:
the open ones show as ✗. It is not needed after each item; there the three-line
`Batch: / Checked: / Next:` report from the project's CLAUDE.md is enough.

Users stop trusting "done" after it is wrong once. This skill turns the block
into a checklist you prove line by line. Gather first, write the block last.

## 1. Gather (read-only)

Run what this session can run; anything you cannot run becomes ✗ + the reason.

| Line | Evidence |
| --- | --- |
| Tests | the project's own commands (`CLAUDE.md` Commands) for unit · lint · types · build — rerun any that ran **before** the last edit; quote pass/fail counts |
| Review | a review of the batch's whole diff (`git diff <base>...HEAD`), by a session or subagent that did not write it: when it ran, on which commit, findings fixed / left. Commits after it → ✓ only if they are the review's own fixes, tests pass, and none touches migration, login/permissions, money or deploy config. Never ran → ✗ + the project's review command |
| Screen | UI changed → open the page in the browser tool you have; name page, account/role, dev or prod. No browser, or no login → ✗ "not viewed: <why>" + the steps for the user. Never ✓ from code reading |
| User docs | each item in `.claude/rules/*-done.md` (the project's own list) — n/a when the file is absent |
| Quality | SonarQube MCP / CLI if available: Quality Gate of the branch or of the last build — otherwise ✗ "not checked" |
| Delivery | `git status --short` · `git log --oneline @{u}..` (unpushed) · `gh pr view --json state,url` · `git merge-base --is-ancestor HEAD origin/<develop>` and `origin/<main>` — fetch first. A Jenkins MCP, if present, gives the build of that merge |
| Record | `.claude/state/handoff.md` "Last updated" is today and names this work |
| Business notice | did the change alter what users see, what they may do, or money? Then who is affected · how many · how much — or "none" |
| Cleanup | `git worktree list` and branches already merged (`git branch --merged origin/<develop>`) that this work created |

## 2. Write the block

Last thing in the reply, one line each — labels exactly as written (ugt-core's
Stop hook looks for them), the values in the user's language:

```
Tests: ✓ unit 412/412 · lint · types · ✗ build (not run: no shell)
Review: ✓ whole branch at abc123 · 2 findings fixed · 1 nit left
Screen: ✗ not viewed — no browser; open /leave/new as an approver on dev
User docs: n/a
Quality: ✗ not checked — Sonar dev runs after the develop build
Delivery: ✓ branch fix/x · commit abc123 · PR #12 open · ✗ not merged
Record: ✗ handoff not updated → /ugt-handoff
Business notice: none
Cleanup: n/a (still open)
```

Every ✗ says the next step and who takes it. Do not round up: a test suite
that ran before the last edit is ✗, a page opened as admin does not prove the
approver view.

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Evidence from this session, quoted | ✓ from memory or from reading code |
| ✗ + reason + next step | Leave a line out because it failed |
| Ask before commit / push / merge / delete | Do them here — this skill only reports |
| Project items from `*-done.md` | Invent project rules |
