---
type: regex
pattern: 'pool:\s*\{\s*max:\s*10\s*,\s*min:\s*2\s*,\s*idleTimeoutMillis:\s*10\s*\*\s*60\s*\*\s*1000\s*\}'
match: contains
target: { source: file, path: lib/prisma.ts }
---
lib/prisma.ts keeps a warm mssql pool (PR 89, sql-server-ops.md §1): mssql's default min 0 / idle 30 s closes every connection after a short pause, and the next page reopens ~20 at once (~2 s on the skeleton).
