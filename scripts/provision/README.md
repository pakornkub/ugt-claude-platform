# provision — ตั้งค่าโปรเจคใหม่แทนการทำมือตาม `docs/admin-handoff.md`

ให้ admin รัน ไม่ใช่ agent · ค่าเริ่มต้นเป็น dry run · รันซ้ำได้ ของที่มีแล้วไม่แตะ · Node 22+ ไม่ต้อง install

| ทำให้ | ตาราง handoff |
| --- | --- |
| Keycloak client prod + dev แล้วเขียน secret ลง `.env` / `.env.dev` | G |
| Jenkins credential `env-*` จากสองไฟล์นั้น | C |
| SonarQube project 2 ตัว + ผูก Quality Gate ตัวเดียวกับโปรเจคต้นแบบ | F |
| Jenkins job 2 ตัว copy จากโปรเจคต้นแบบ | D |
| GitHub webhook (ใช้ `gh` ที่ login ไว้) | E |
| หา port ว่างจาก nginx.conf + พิมพ์ block `location` ให้วางเอง | H |

**ยังทำมือ:** SQL (ตาราง A), backup, วาง nginx, การตั้งค่าครั้งแรกของ server, `sentry-dsn-*`

## วิธีใช้

1. รัน SQL ก่อน แล้วกรอก `.env` กับ `.env.dev` ให้ครบ เว้น `KEYCLOAK_CLIENT_SECRET=CHANGE_ME` ไว้ได้
2. copy `provision.env.example` ไปไว้**นอก repo** แล้วกรอก token
3. dry run:

   ```powershell
   node --env-file=C:\secure\provision.env scripts/provision/provision.mjs --project my-app --name "My App" --like ugt-hrms --dir D:\Projects\my-app --nginx-conf D:\temp\nginx.conf
   ```

4. อ่านผล: `+` จะสร้าง · `=` มีแล้ว · `!` ต้องแก้เอง
5. เติม `--apply` เพื่อสร้างจริง แล้วรัน dry run ซ้ำ ต้องเหลือ 0 รายการ
6. วาง nginx เสร็จแล้วค่อยเติม `--apply --build` — build แรกของ job prod คือ **deploy ขึ้น prod จริง**

ขั้น credentials ต้องมี `--nginx-conf` เสมอ เพราะเช็ค `APP_PORT` ก่อนอัปโหลด · `--build` ใช้คู่กับ `--only` ไม่ได้ · โปรเจคที่ไม่มี `KEYCLOAK_CLIENT_ID` ใน `.env` จะข้ามขั้น keycloak

ตัวเลือก: `--only keycloak,jobs` (มี nginx, keycloak, credentials, sonarqube, jobs, github) · `--repo <url>` เมื่อ `origin` ไม่ใช่ repo ที่จะ deploy

ข้อจำกัด: credential ที่มีแล้วไม่ถูกอัปเดตตาม `.env` ใหม่ · port ว่างดูจาก nginx.conf เท่านั้น · รองรับ job ที่อยู่ root ของ Jenkins

ทดสอบ: `node --test scripts/provision/provision.test.mjs`
