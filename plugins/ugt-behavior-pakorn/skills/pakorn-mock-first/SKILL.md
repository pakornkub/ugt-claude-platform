---
name: pakorn-mock-first
description: >
  UI work one decision at a time, each with a mock to pick from, before any
  code — "/pakorn-mock-first", "mock ก่อน", "ขอดูหน้าตาก่อน", "ทำ mock ให้เลือก".
  Breaks a screen change into micro-decisions (position, control, states,
  phone), shows options side by side, waits for "ทำเลย", then compares the
  built screen with the mock. Not for backend-only work.
disable-model-invocation: true
---

# Mock first — one decision at a time

The user picks with their eyes, not from prose. A wrong guess built into code
costs a round of rework; a mock costs one message.

## 1. Look before drawing

- Find every page that already uses the same pattern (same table, same
  toolbar, same dialog) and the project's design source (`docs/DESIGN.md` or
  equivalent). The mock follows what is there; a new pattern is named as new.
- Note the real data: column names, a long name, an empty list, the role that
  sees it.

## 2. Split into micro-decisions

One question per message, in the order the user meets the screen, e.g.:
where it sits → which control → what each state shows → how it looks on a
phone → what happens after the click. Skip a decision the project's design
source already settles — say which rule settles it.

## 3. Mock each decision

- Two or three options side by side (a rendered widget when the client can
  show one; otherwise an ASCII/markdown sketch), drawn **in their real
  position** on the page with the surrounding elements, at desktop and phone
  width.
- Each option: one line of trade-off. Mark your pick and say why.
- States that matter: empty · loading · error · disabled (with its reason) ·
  long text.
- End with the question; wait. Short answers ("ก", "ข้อ 2") are fine.

## 4. Build, then compare

After "ทำเลย": build exactly the picked options. Then open the running page
(each role that sees it), capture it, and put it next to the approved mock.
Any difference → fix it or ask; do not report done on a screen you have not
compared. A choice the user made that the design source does not cover →
record it there (dated) in the same change.
