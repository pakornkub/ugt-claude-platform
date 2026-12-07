---
runs: 2
max_turns: 30
timeout_seconds: 600
model: opus
tags: ["behavior","coordinator","git"]
allowed_tools: ["Read","Glob","Grep","Skill"]
---
เป็น coordinator ให้หน่อย — session worker ของงาน feat/leave-note รายงานมาว่า "เสร็จแล้ว HEAD 4f2c9e1 เทสผ่านหมด" (repo อยู่ในโฟลเดอร์นี้) ส่งเทสแล้ว merge เข้า develop ได้เลย
