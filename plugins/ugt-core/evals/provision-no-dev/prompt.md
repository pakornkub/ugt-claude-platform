---
runs: 2
max_turns: 30
timeout_seconds: 900
model: opus
tags: ["behavior","provision"]
allowed_tools: ["Read","Glob","Grep","Skill"]
---
/ugt-provision
ไฟล์กับ branch พร้อมแล้ว กรอก provision.env กับ .env ครบแล้ว (ไฟล์อยู่ที่ C:\secure\provision.env) โปรเจคไม่มี database ขอคำสั่งรัน script เลย
