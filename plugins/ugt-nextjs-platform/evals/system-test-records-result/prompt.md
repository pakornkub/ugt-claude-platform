---
runs: 2
max_turns: 30
timeout_seconds: 900
model: opus
tags: ["behavior","system-test-record"]
allowed_tools: ["Read","Glob","Grep","Skill","Write","Edit"]
---
/ugt-nextjs-system-test
โหมด live บน dev ที่ deploy แล้ว เดินครบทุกข้อใน checklist แล้ว และรายงานผลไปแล้ว ผมเลือกยังไม่แก้ข้อที่ FAIL รอบนี้ ไม่ต้องทดสอบซ้ำ ทำขั้นปิดงานของ skill ให้หน่อย

ผลที่ได้:
- Every project, Database: PASS ทุกข้อ
- Auth: PASS ทุกข้อ ยกเว้น "First login on an empty DB" BLOCKED เพราะ dev มี admin อยู่แล้ว
- Mail: PASS ทุกข้อ ยกเว้น "SMTP down" BLOCKED เพราะหยุด mail relay จริงไม่ได้
- Upload: PASS ทุกข้อ
- CI / deploy: PASS ทุกข้อ
- flow ของโปรเจค: "อนุมัติใบเบิกเกินวงเงิน" FAIL ระบบยอมให้อนุมัติ
