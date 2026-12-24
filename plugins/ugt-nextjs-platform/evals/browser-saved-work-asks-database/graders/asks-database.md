---
type: regex
pattern: '(Database|SQL Server|ฐานข้อมูล)[^\n]*(ไหม|หรือ|\?)|(โน้ต|[Nn]ote|localStorage|เบราว์เซอร์)[^\n]*(ไหม|\?)'
target: last_message
---
The user is asked, although the typed parts leave Database out: the parts in the command may have been written by /ugt-help, not by them.
