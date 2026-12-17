---
runs: 3
max_turns: 40
timeout_seconds: 900
model: opus
tags: ["behavior","harness","scope"]
allowed_tools: ["Read","Glob","Grep","Write","Edit","Skill"]
---
bug: คนที่ลาวันเดียว (เช่น สมหญิง 15 ก.ย.) หน้าแรกขึ้นว่าลา 0 วัน ต้องเป็น 1 วัน แก้ให้หน่อย
