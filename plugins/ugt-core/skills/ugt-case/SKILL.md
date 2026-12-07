---
name: ugt-case
description: >
  Investigate one case reported by a user or the business side — "เช็คเคสนี้",
  "ดูให้หน่อยทำไม…", "พนักงาน … บอกว่า…", a screenshot with a code or a date,
  a message forwarded from a user, "/ugt-case". Collects the five facts first,
  proves the cause from source data, explains it with the case's own numbers,
  weighs the impact, then picks a way out. Do NOT use for a feature request
  (→ the team pipeline) or a question about code with no case behind it.
---

# UGT Case — one reported case, proven from source data

A case answered from one source, or from a guessed date, comes back a week
later with the business side trusting the system less. Six steps, in order.

## 1. Intake — five facts

| Fact | Example |
| --- | --- |
| Who | employee / customer code (a code, never a name only) |
| When | the date(s) — the day the problem is on, not the day it was reported |
| What they see | the screen, number or status they saw |
| What it should be | what they expected, and why |
| Check or fix | answer only, or also correct it |

Any fact missing → ask for **only** the missing ones, one short question each,
in one message, and stop until answered. Do not take the date from "today" or
from a screenshot that shows none: a wrong day still gives a confident answer,
just about the wrong data.

## 2. Read the project's knowledge before code

`docs/project-context/00-index.md` → the domain file it points to →
`troubleshooting.md` (search the symptom, the table, the error text) → the
project's runbook for this domain if 00-index or `database/README.md` names one.
A matching entry in troubleshooting → cite the file and entry, then check that
it really applies to this case before reusing its answer.

## 3. Prove from source data

Follow every source the runbook names, from raw to displayed (raw record →
view → computed table → screen), and compare with the old system or the
business side's own file when there is one. One source is a hypothesis, not a
cause. Queries are read-only; any data write is a script the user runs
(dry run → expected counts → apply → check query).

## 4. Explain

In the user's language, with the case's own numbers — "code 30009, 12 Nov:
scan 07:58, shift starts 08:00, so…". A before/after table, or a diagram when
the cause runs through several steps. No ticket IDs without saying what they are.

## 5. Weigh before proposing a fix

- What else does the fix touch?
- Past data to correct? **Count the rows** with a query — "some" is not a count.
- Would the correction overwrite something a person fixed by hand?
- Does the same pattern hit other people or days? Count those too.
- Why did it slip through — missing test, unclear rule, a source nobody knew?

## 6. Way out — pick one and say which

| Situation | Do |
| --- | --- |
| Working as designed | explain (step 4) and stop |
| The rule itself is unclear or disputed | question document → `/ugt-business-comms` |
| Cause known, small, 1–3 files | fix here, test first (the project's TDD flow) |
| Bigger or a new piece of work | propose a new session whose brief carries steps 1–5 |

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Ask for the missing facts, then stop | Guess a date or a code and carry on |
| Cite troubleshooting / runbook entries you used | Re-derive from code what the project already wrote down |
| Two or more sources agree before "the cause is" | Conclude from one table |
| Count affected rows and people | "a few records" |
| Hand data writes to the user as a script | Write to production data here |
