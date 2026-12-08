# Screen check — looking at one change on the running app

The smaller sibling of the full run: after a feature or fix, open the page it
changed and prove it on screen. Same rules as the full run (evidence from the
running app, the user types passwords), scoped to one change.

## 1. Before opening the page

- **Which environment shares which database.** A dev site on the prod
  database means look only: never submit, approve, save or delete — a test
  click is a real record. Read the project's done/deployment rule for this.
- **Which roles see the change.** List them from the change itself (who
  submits, who approves, who only reads). Admin alone proves nothing about the
  approver's or the employee's view: admins skip the permission branches.
- **Who logs in.** The user logs in for every account in the browser pane;
  never type, ask for or store a password. Waiting for the login is part of
  the check, not a reason to skip it. A project "view as" / employee search
  feature lets one login show another person's data — use it before saying
  there is no data to test with.

## 2. Driving the browser when the pane is hidden

When the pane is hidden (the user is away), screenshots and coordinate clicks
can hang. Read with `read_page` / `get_page_text`, act with
`javascript_tool`:

- click: `document.querySelector('<selector>').click()`
- Base UI / Radix select or menu triggers open on `pointerdown`, not `click` —
  dispatch `new PointerEvent('pointerdown', { bubbles: true })` on the trigger,
  then click the option
- read state back from the DOM after each action, never assume it happened

## 3. Report — one line per page × role

| Page | Account / role | Env | What I saw |
| --- | --- | --- | --- |
| `/leave/approve` | 10234 · approver | dev (prod DB — viewed only) | the 0-day request shows "อนุมัติ" enabled |
| `/leave` | 20011 · employee | dev | ✗ not viewed — waiting for the user's login |

Then **Not viewed:** every page × role the change touches that has no row
above, each with why (no account for the role, needs a submit on a shared
DB, login pending). A check not viewed is reported as not viewed — never
rounded up to "should work".

This table is the evidence for the `Screen:` line of the done block
(`/ugt-done`).
