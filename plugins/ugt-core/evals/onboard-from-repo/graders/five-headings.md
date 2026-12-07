---
type: regex
pattern: '## 1\. ระบบนี้คืออะไร[\s\S]*## 2\. ตั้งเครื่องก่อนเริ่ม[\s\S]*## 3\. งานแบบไหน ใช้อะไร[\s\S]*## 4\. ข้อห้ามของโปรเจค[\s\S]*## 5\. วิธีป้อนงานให้ agent'
match: contains
target: { source: file, path: ONBOARDING.md }
---
The five fixed sections, in order.
