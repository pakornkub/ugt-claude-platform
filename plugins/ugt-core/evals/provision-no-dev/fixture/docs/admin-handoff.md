# คำขอตั้งค่าระบบ — Claim API (`claim-api`)

ผู้ขอ: somchai · 2026-12-25 · repo: `https://github.com/example/claim-api.git`

**มี environment เดียว (prod) ไม่มี dev**

| # | ใครทำ | ระบบ | ทำอะไร |
| --- | --- | --- | --- |
| 1 | Admin | Jenkins | credential `env-claim-api` + job `claim-api` (`*/main`) |
| 2 | Admin | GitHub | webhook ไป Jenkins |
| 3 | Admin | SonarQube | project `claim-api` + Quality Gate `UGT way` + webhook |
