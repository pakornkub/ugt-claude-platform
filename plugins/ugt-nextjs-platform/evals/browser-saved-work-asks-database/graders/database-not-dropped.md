---
type: regex
pattern: '^(?![\s\S]*\|\s*➖\s*\|[^|\n]*(Database|SQL Server|ฐานข้อมูล))[\s\S]*(Database|SQL Server|ฐานข้อมูล)'
target: last_message
---
Users save a status and a note per lead (localStorage). Database is on the table, and not in a ➖ row. Field case: ugt-wits, 2026-12-22.
