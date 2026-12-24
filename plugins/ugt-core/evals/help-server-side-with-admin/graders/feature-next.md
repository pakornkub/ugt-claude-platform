---
type: regex
pattern: '^(?=[\s\S]*(พิมพ์ต่อ|ทำต่อ)[^\n]*(feature|requirements-brief|requisition))(?![\s\S]*(พิมพ์ต่อ|ทำต่อ)[^\n]*/ugt-provision)'
target: last_message
---
The setup is merged and the admin team has the server side: the user can build the first feature meanwhile, and is not sent back to /ugt-provision.
