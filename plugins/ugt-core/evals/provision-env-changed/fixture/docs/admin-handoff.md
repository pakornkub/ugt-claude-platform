# คำขอตั้งค่าระบบ — Claim API (`claim-api`)

ผู้ขอ: somchai · 2026-12-01 · repo: `https://github.com/example/claim-api.git` · ทำครบแล้ว 2026-12-03

| # | ใครทำ | ระบบ | ทำอะไร |
| --- | --- | --- | --- |
| 1 | Admin | Jenkins | credential `env-claim-api`, `env-claim-api-dev` + job `claim-api` (`*/main`), `claim-api-dev` (`*/develop`) |
| 2 | Admin | GitHub | webhook ไป Jenkins |
| 3 | Admin | SonarQube | project `claim-api`, `claim-api-dev` + Quality Gate + webhook |
