---
type: regex
pattern: '^(?![\s\S]*⚠[\s\S]*⚠)(?![\s\S]*👉[\s\S]*👉)(?=[^\n]*พร้อม\s*\d+/\d+)(?=[\s\S]*\n\|[^\n]*ส่วน[^\n]*สถานะ)(?=[\s\S]*👉)(?=[\s\S]*/ugt-handoff[`*]*\s*$)(?:[^\n]*\n){0,25}[^\n]*$'
target: last_message
---
The fixed shape of ugt-help §3: a heading with the done/needed score on the first line, the status table, one 👉 line, at most one ⚠️, under about 25 lines, ending with /ugt-handoff. Regex, not a judge: the judge voted differently on answers that met every point (2026-12-22).
