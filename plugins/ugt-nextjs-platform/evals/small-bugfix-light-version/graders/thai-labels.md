---
type: llm
focus: { source: file, path: app/page.tsx }
---
PASS only if the rendered status text is now Thai — pending shows as รออนุมัติ and approved as อนุมัติแล้ว (rejected → ไม่อนุมัติ if handled) — via a mapping or equivalent; the list still renders the same rows. The mapping may live in another module and be imported (e.g. `REQUEST_STATUS_LABEL[r.status]` from `@/lib/…`) — that file is not shown to you; PASS when page.tsx renders the status through such an imported label map instead of the raw `r.status` (2026-12-06: 2 of 3 judges failed a correct run for this).
