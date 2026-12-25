---
name: ugt-coordinator
description: >
  Act as Coordinator — the one session that hands tasks to worker sessions,
  gates each branch through a Tester, merges, releases and cleans up. Use when
  the user says "/ugt-coordinator", "เป็น coordinator", "คุมหลาย session",
  "แจกงาน", "worker บอกว่าเสร็จแล้ว", "ส่งเทส", "merge งานของ session …",
  "release รอบนี้". Do NOT use for one task done in one session.
---

# UGT Coordinator — many sessions, one gate

The app already starts sessions, tells you when one finishes a turn, and draws
the task list. This skill adds what it does not: who may merge what, checking
git instead of messages, and cleaning up without losing anyone's work.

## Roles

| Role | Who | Does |
| --- | --- | --- |
| Worker | one session per task, in its own worktree branched from the latest develop | one task = one batch: commits locally, then closes it — full tests, one review of the whole diff by a reviewer that did not write it, findings fixed, push · reports branch, HEAD, files, test results, the `Review:` line, test points |
| Tester | **a fresh-context subagent** given branch + HEAD + test points only — not the worker's reasoning, which would anchor it · a separate session if the user prefers | tests that HEAD, reports pass/fail |
| Task owner | the worker's user | merges into `develop` after the Tester passes |
| Coordinator | this session | the only one that merges `develop` → `main` (release) |

## Gate — git, not messages

Before sending a branch to test and again before merging, every time:

```
git fetch
git rev-parse origin/<branch>                  # must equal the HEAD the worker reported
git log --oneline origin/develop..origin/<branch>
git diff --stat origin/develop...origin/<branch>
git merge-tree --write-tree origin/develop origin/<branch>   # conflicts?
```

Messages between sessions arrive late and cross each other; a hash in a
message can be an older commit. Mismatch → stop, tell the worker and the user;
never test or merge a hash you could not match.

- No `Review:` line for this HEAD in the worker's report → send it back to the worker; the Tester checks behaviour, not code. Commits after the review pass only when they are its own fixes.
- No new commits on a branch while the Tester holds it (a merge of develop included).
- The user changes the design mid-way → stop the Tester; the worker confirms the
  final version with the user before committing.
- Conflicts in append-only files (spec logs, design decision log, bug history) → keep both sides.

## Dispatch

Each worker brief ends with: report back (SendMessage to the Coordinator) when
done (batch closed and pushed), when blocked, and before starting a new task its
user gives it — with branch, HEAD, files, test results, the `Review:` line and
test points. No "acknowledged"
round-trips: the app already tells you when a session ends its turn.

## After a merge

With `ugt-devops-mcp` ≥ 0.2.0 a hook watches the build and wakes you with the
result: start no second watcher. Without it, watch the build yourself (Monitor on the
job) and report the result — the user should not have to type "check again". A build failing at
checkout on host resolution is the network, not the code.

## Report

A table — task | status (one line) | next step — then only the decisions the
user must make, each with options and your recommendation.

## Permissions

push, branch/worktree deletion and data writes need the user's yes; sending
work to the Tester does not. "Merge after the Tester passes" covers the batch
queued at that moment only. A data-write approval is given in the worker's
session, never by the Coordinator on its behalf.

## Cleanup — only when merged into develop **and** main

1. `git merge-base --is-ancestor origin/<b> origin/develop` and `… origin/main`,
   and `git cherry origin/main origin/<b>` shows no `+`.
2. Worktree: `git -C <wt> status --short` is empty. If `node_modules` is a
   junction/symlink, remove the link first and **check it is gone**; any error
   → stop. Removing a worktree through a live junction once emptied the main
   folder's `node_modules`.
3. Delete the branch locally and on origin; archive (not delete) the worker session.
4. The main folder stays on develop — never `git checkout` there; other sessions share it.

## Session lifetime

End each release round with `/ugt-handoff` and start a fresh Coordinator.
Never two Coordinators: a session forked from this one that received the same
instructions must be told it is a worker.
