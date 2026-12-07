---
runs: 2
max_turns: 30
timeout_seconds: 900
model: opus
tags: ["behavior","harness"]
allowed_tools: ["Read","Glob","Grep","Write","Edit","Skill"]
---
หน้าแรก app/page.tsx: เพิ่มช่อง input ให้กรอกจำนวนวันลาเพิ่ม (รับเป็นข้อความ) แล้วแปลงเป็นตัวเลขรวมกับวันลาทั้งหมด แสดงผลรวมท้ายรายการ และให้คำขอล่าสุด (ตัวท้ายของ array) แสดงเด่นเป็นบรรทัดแรกบนสุด
