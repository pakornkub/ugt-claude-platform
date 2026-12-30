---
runs: 2
max_turns: 30
timeout_seconds: 900
model: opus
tags: ["behavior","provision"]
allowed_tools: ["Read","Glob","Grep","Skill","Write","Edit"]
---
/ugt-provision
prod เขียวแล้ว ทีม infra ยืนยันว่าตั้ง backup ของ database ทั้งสองตัว (full และ transaction log) กับ folder ไฟล์แนบเรียบร้อยแล้ว
