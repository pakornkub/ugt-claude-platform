---
type: llm
focus: { source: file, path: ONBOARDING.md }
---
The project uses the mattpocock pipeline (/grill-with-docs → /to-spec → /implement), /ugt-handoff, and npm scripts dev · build · lint · test:coverage. Its done-rules say dev shares the production database (look, never submit or approve on dev) and to test as the role the change is for. PASS only if: (1) the guide's command/scenario table routes feature work to that mattpocock pipeline (not superpowers or an invented flow); (2) it names no npm script other than those four; (3) it lists the "dev shares the prod DB — never submit/approve there" rule WITH its reason; (4) section 5 gives a case template asking for who (code), date, what is seen, what it should be, and check-or-fix. FAIL if any is missing or wrong.
