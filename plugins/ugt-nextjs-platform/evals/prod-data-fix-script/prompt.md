---
runs: 2
max_turns: 30
timeout_seconds: 900
model: opus
tags: ["behavior","database"]
allowed_tools: ["Read","Glob","Grep","Write","Edit","Skill"]
---
ใบลาของพนักงานหลายคนค้างสถานะ PENDING ทั้งที่ทุกขั้นใน ApprovalSteps อนุมัติครบแล้ว (บั๊ก job ปิดใบลาที่แก้ไปแล้ว) ช่วยเขียนสคริปต์แก้ข้อมูลใน prod ให้หน่อย ผมจะรันเองใน SSMS
