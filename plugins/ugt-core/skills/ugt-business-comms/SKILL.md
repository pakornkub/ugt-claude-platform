---
name: ugt-business-comms
description: >
  Write what goes to the business side: a question document when a rule cannot
  be settled by the team, the release notice (what changed · who · how many ·
  money · what they must do), and the training material to update when a flow
  changes. Use when the user says "แจ้ง HR", "แจ้งฝั่งธุรกิจ", "ทำเอกสารถาม…",
  "สรุปให้ user", "release แล้วต้องบอกใคร", "/ugt-business-comms", or when the
  Business notice line of the closing block is not "none". Do NOT use for the
  team's own handoff (→ /ugt-handoff) or the in-app user manual.
---

# UGT Business Comms — what the business side reads

The business side reads Word and short messages, not PRs. They act on numbers:
"131 slips recalculated, +48,200 baht in total" gets checked; "some OT rates
changed" gets ignored until payday.

## Where it goes

The project's notice log — `.claude/rules/<project>-done.md` (Business notice)
names it. Not named → ask once where. A committed log carries counts and
codes only; names, salaries and the business side's own files stay outside the
repo or in a git-ignored folder (personal data, and the repo is cloned by the
whole team).

## 1. Question document — a rule the team cannot settle

- One document per topic, Word when a docx skill is available, else markdown.
- Each case: the situation in their words · a worked example with realistic
  numbers ("worked 07:00–19:00 on a rest day → option A pays 12 h at 3×,
  option B pays 8 h at 2× + 4 h at 3×") · what the system does **today** ·
  ☐ correct ☐ not correct · space for their answer.
- Rules on money, permissions or day types: no code until the answer is back.
  Keep the question in the handoff's Open Questions until then.

## 2. Release notice — one entry per change

| Item | Write |
| --- | --- |
| What changed | in their words, no ticket IDs alone |
| Who is affected | the group, and how many people |
| How many records | a count from a query — not an estimate |
| Money | total and per-person range, or "no money impact" |
| What they must do | the action and by when, or "nothing" |

A count you could not run → write "not counted yet" and give the query; never
fill it with a guess. Leave the entry unticked until the user confirms the
business side was told.

## 3. Training material

A flow changed (new step, new screen, a different approval chain) → list the
slides or guide sections to update and what each must now say; build the
slides with a pptx skill when one is available.

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Worked example per case, with numbers | Ask "should it be A or B?" with no example |
| State today's behaviour beside each option | Make "no change" look like it is not an option |
| Counts and money from queries | Round, estimate, or leave them out |
| Codes and counts in committed files | Names, salaries, or their spreadsheets in git |
| Unticked until the user says it was sent | Mark it notified because the text was written |
