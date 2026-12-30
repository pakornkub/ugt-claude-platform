# UGT Claude Platform

**ชุดเครื่องมือสำหรับ Claude Code ขององค์กร** — ติดตั้งครั้งเดียว แล้วทุกโปรเจค
Next.js ที่ทีมสร้าง (รวมถึงโปรเจคที่สร้างด้วย AI) จะ**ทำตามมาตรฐานบริษัทเองอัตโนมัติ**:
ต่อฐานข้อมูลถูกวิธี มีระบบ login มีดีไซน์เดียวกันทั้งองค์กร มีระบบทดสอบ
และ deploy ขึ้น server จริงได้ — โดยความรู้ทั้งหมดสกัดมาจากโปรเจคที่ใช้งานจริงแล้ว

**ใช้ได้กับ**: TypeScript / React / Next.js (App Router) · SQL Server ·
Keycloak (SSO) · Jenkins + SonarQube + Docker — Python / PHP รองรับ
**เฉพาะส่วน deploy** (ยังไม่ผ่าน pilot) · stack อื่นนอกนั้นยังไม่รองรับ

> 🌐 **เว็บเอกสาร**: <https://pakornkub.github.io/ugt-claude-platform/web/> — คู่มือ, reference,
> cheatsheet, slides (สร้างจาก `docs/web/` บน `main` อัตโนมัติทุกครั้งที่ push)
>
> 👀 **อยากเห็นก่อนว่าหน้าตาแอปจะออกมาแบบไหน** → เปิด [design preview](https://pakornkub.github.io/ugt-claude-platform/web/design-preview.html)
> (หรือไฟล์ [`docs/web/design-preview.html`](docs/web/design-preview.html) ในเครื่อง) — สี ปุ่ม ตาราง ฟอร์ม สถานะ light/dark
> รวมถึงหน้า admin ที่ติดมากับระบบ login (ผู้ใช้/บทบาท-สิทธิ์/audit) —
> ทุกอย่างเรนเดอร์จากไฟล์ token จริงที่ plugin ติดตั้ง

## มีอะไรในชุดนี้

| Plugin | รุ่นล่าสุด | คืออะไร |
| --- | --- | --- |
| `ugt-nextjs-standard-superpowers` | 3.0.0 | **แนะนำ (pipeline auto)** — ติดตัวเดียวได้ครบทุกอย่างข้างล่าง พร้อม `superpowers` (กระบวนการพัฒนา: คิดก่อน → วางแผน → เขียนเทสต์ก่อน → review, ทำเองอัตโนมัติ), `frontend-design`, `skill-creator` |
| `ugt-nextjs-standard-mattpocock` | 1.0.0 | **ทางเลือก (pipeline manual, token น้อยกว่า)** — ตัวเดียวกันแต่สลับ `superpowers` เป็น `mattpocock-skills` (`/grill-with-docs → /to-spec → /to-tickets → /implement → /code-review` เรียกเองทีละคำสั่ง — ดูวิธีใช้ด้านล่าง) |
| `ugt-nextjs-platform` | 4.118.0 | ตัวช่วย 12 เรื่องของงาน Next.js (ตารางถัดไป) |
| `ugt-python-platform` | 0.11.2 — ยังไม่ผ่าน pilot (ยังไม่ tag) | Deploy Python (FastAPI/Flask/Django/batch) ขึ้น Jenkins+SonarQube+Docker ตามมาตรฐานองค์กร — เฉพาะ delivery pipeline เท่านั้น ยังไม่มี database/auth |
| `ugt-php-platform` | 0.9.2 — pilot ที่สอง (ugt-bd-forecast) deploy ผ่านแล้ว 2026-09-03 **แต่ยังไม่ tag** | Deploy PHP (Laravel/CodeIgniter/legacy/WordPress) ขึ้น Jenkins+SonarQube+Docker ตามมาตรฐานองค์กร — เฉพาะ delivery pipeline เท่านั้น ยังไม่มี database/auth |
| `ugt-devops-mcp` | 0.2.1 — ยังไม่ผ่าน pilot (ยังไม่ tag) | **ไม่บังคับ ใช้ได้ทุก stack** — ให้ Claude อ่าน Jenkins (สถานะ build, stage ที่พัง, console log) และ SonarQube (issue, Quality Gate) ได้เอง · **เฝ้า build หลัง push / merge แล้วรายงานผลเอง** · อ่านอย่างเดียว · ถาม URL + token ตอนเปิดใช้ (วิธีติดตั้งด้านล่าง) |
| `ugt-gemini-media` | 0.1.0 — ยังไม่ผ่าน pilot (ยังไม่ tag) | **ไม่บังคับ ใช้ได้ทุก stack** — ให้ Claude สร้างเสียงพูด (`.wav` ไทย/อังกฤษ) และสร้าง/แต่งรูปด้วย Gemini · ถาม Gemini API key ส่วนตัวตอนเปิดใช้ (วิธีติดตั้งด้านล่าง) |
| `ugt-behavior-pakorn` | 0.1.3 | **ไม่บังคับ ใช้ได้ทุก stack** — สไตล์การทำงานของ pakorn (ตอบสั้น · ทางเลือก ก/ข · dry run ก่อนแก้ข้อมูลจริง · `/pakorn-mock-first`) · แม่แบบของ `ugt-behavior-<ชื่อ>` → [README](plugins/ugt-behavior-pakorn/README.md) |
| `ugt-core` | 2.35.0 | มาตรฐานกลางขององค์กร (ฐานข้อมูล, ระบบส่งงาน, ตัวตน, **ดีไซน์**) + ระบบความจำของทีม — มาเองไม่ต้องติดตั้ง |

**เลือก bundle ไหน?** ไม่แน่ใจ → ใช้ `-superpowers` (ระบบทำงานเองอัตโนมัติ
ทั้งหมด) · อยากคุมทุกขั้นตอนเองและประหยัด token กว่า → ใช้ `-mattpocock`
(ต้องเรียกคำสั่งเองตามลำดับ — วิธีใช้อยู่ในหัวข้อ "ถ้าเลือก bundle
mattpocock" ด้านล่าง) เปลี่ยนใจทีหลังได้ แต่ต้อง uninstall ตัวเดิมแล้ว
install อีกตัว ไม่มีคำสั่งสลับระหว่างสองอย่าง

ส่วนต่าง token มาจากตอน**ทำ feature** เป็นหลัก: superpowers แตก subagent
ต่อ task (ผู้เขียน + ผู้ review + รอบแก้สูงสุด 5 รอบ — subagent แต่ละตัวเป็น
context ใหม่ที่อ่านโปรเจคซ้ำ) ส่วน mattpocock ทำใน session เดียวเกือบทั้งหมด
แตก subagent แค่ตอน `/code-review` (2 ตัว) — ประมาณการหยาบ ๆ ว่าถูกกว่า
หลายเท่าต่อ feature ขนาดเท่ากัน (ยังไม่มีตัวเลขจากงานจริง — ทีมที่ pilot
ช่วยเก็บ `/cost` ต่อ feature มาเทียบด้วย) แลกกับการที่**ไม่มีอะไร review
ให้อัตโนมัติ** — ต้องมีวินัยเรียก `/code-review` ก่อน merge เสมอ

รุ่นจริงล่าสุดดูจาก git tags (`<plugin>--v<version>`) · รายละเอียดแต่ละรุ่นอยู่ใน
`CHANGELOG.md` ของแต่ละ plugin

### ตัวช่วยทั้งหมดของชุด Next.js + ตัวกลาง (เรียกผ่าน `/ugt` จะเห็นรายการ — ฝั่ง Python/PHP มี `ugt-python-cicd-setup` / `ugt-php-cicd-setup` เพิ่มเมื่อติดตั้ง plugin ของ stack นั้น)

| ตัวช่วย | ทำอะไรให้ | เมื่อไหร่ |
| --- | --- | --- |
| `ugt-nextjs-full-setup` | **ตัวแม่** — ถามครั้งเดียว แล้วติดตั้งทุกอย่างตามลำดับที่ถูกต้อง | พิมพ์ "ทำให้ deploy ได้" ก็เริ่มเอง |
| `ugt-nextjs-database-setup` | ต่อ SQL Server + ตั้งชื่อตาราง/คอลัมน์ตามมาตรฐาน | งานฐานข้อมูลทุกชนิด |
| `ugt-nextjs-test-lint-setup` | ระบบทดสอบ + ตรวจโค้ดอัตโนมัติก่อน commit | ก่อนทำ CI เสมอ |
| `ugt-nextjs-design-setup` | **ข้อตกลงดีไซน์** — ถามไม่กี่ข้อ ได้ธีม สี ฟ้อนต์ไทย เมนู และชุด component สำเร็จรูปเหมือนกันทั้งองค์กร | "ทำข้อตกลง design" / "UI แต่ละหน้าไม่เหมือนกัน" — **รันก่อนทำ login เสมอ** |
| `ugt-nextjs-auth-setup` | ระบบ login (SSO บริษัท / AD / รหัสผ่าน) + จัดการสิทธิ์และขอบเขตข้อมูล + หน้า admin (ผู้ใช้/บทบาท/audit) + ลืม-เปลี่ยน-ตั้งรหัสผ่าน + ดึงข้อมูลพนักงานจากฐานกลาง | งาน login และสิทธิ์ทุกชนิด |
| `ugt-nextjs-mail-setup` | ระบบส่งอีเมลผ่าน relay บริษัท — template แก้ได้จากหน้า admin + โหมดทดสอบที่เมลเข้าตัวเองแทนคนจริง | "ต้องส่งเมลแจ้งเตือน" (ตัวเลือกตอนติดตั้ง) |
| `ugt-nextjs-upload-setup` | แนบไฟล์: เก็บบน volume + สแกนไวรัส + ดาวน์โหลดผ่านการตรวจสิทธิ์ทุกครั้ง | "ผู้ใช้ต้องแนบไฟล์" (ตัวเลือกตอนติดตั้ง) |
| `ugt-nextjs-cicd-setup` | ต่อ Jenkins ให้ตรวจ-ทดสอบ-deploy อัตโนมัติเมื่อ push | งาน CI/CD + แก้ pipeline แดง |
| `ugt-nextjs-system-test` | **ทดสอบทั้งระบบที่รันจริง** ตาม checklist เดียว (login, สิทธิ์แต่ละ role, ข้อมูล, เมล, ไฟล์แนบ, deploy) แล้วรายงานก่อนแก้ — โหมด container (ระบบจำลองใน Docker: SQL Server + Keycloak + Mailpit + แอปจาก Dockerfile) หรือโหมด live (DB/Keycloak/SMTP ของ dev จริง — เช็ค `.env.local` ก่อน, ผู้ใช้ login เอง) | ตอบคำถามท้าย full-setup ว่า "ทดสอบใน container" (ต้องมี Docker) · หลัง admin ทำ `admin-handoff` เสร็จ — "admin ทำเสร็จแล้ว" |
| `ugt-nextjs-kit-sync` | เช็คว่าไฟล์ kit (ชุดไฟล์สำเร็จรูปที่ plugin copy เข้าโปรเจค — component, ตัวช่วย, proxy) ตกรุ่นจาก plugin ไหม แล้วเสนอทีละไฟล์ว่าจะทับของเดิม (ถ้าโปรเจคไม่เคยแก้) หรือรวมของสองฝั่ง (ถ้าโปรเจคแก้เอง) | หลัง `/plugin update` ทุกครั้ง |
| `ugt-nextjs-clean-code` | เขียนโค้ดให้ผ่านเกณฑ์คุณภาพตั้งแต่ครั้งแรก | **ทำงานเองเมื่อแตะไฟล์โค้ด** |
| `ugt-nextjs-pitfalls` | กับดักที่เคยพังจริงบน production (วันที่เลื่อน, cache, 404) | **ทำงานเองเมื่อแตะไฟล์ที่เสี่ยง** |
| `ugt-provision` | ตั้งค่า Jenkins, SonarQube, Keycloak, webhook และ port ด้วย script ตามลำดับ SQL → `.env` → dry run → `--apply` → nginx → build dev → prod — คุณเป็นคนรันทุกคำสั่ง | "ตั้งค่า server" / หลัง full-setup จบ |
| `ugt-help` | ดูว่าโปรเจคถึงไหนแล้ว บอกขั้นถัดไป 1–2 ข้อ + ตัวไหนทำงานเอง ตัวไหนต้องสั่ง (อ่านอย่างเดียว ไม่แก้ไฟล์) | ลง plugin แล้วไม่รู้จะเริ่มตรงไหน — `/ugt-help` |
| `/ugt-map` | แผงข้างแชตแสดง 8 stage ของโปรเจคเป็น diagram กดกางขั้นย่อย ข้ามขั้นที่ไม่ใช้ และใส่คำสั่งถัดไปให้ · ขั้น server/ทดสอบ/prod อ่านจากผลที่ provision และ system-test จดไว้ · โปรเจคที่ deploy ไปก่อนแล้ว กด "เติมสถานะจากงานที่ผ่านมา" ครั้งเดียว (Next.js) | "โปรเจคถึงไหนแล้ว ขอดูเป็นภาพ" |
| `ugt-handoff` | ปิดงานหนึ่งรอบ: จดว่าค้างตรงไหน + อัปเดตความรู้ของโปรเจคให้ตรงปัจจุบัน | จบงานทุกครั้ง |
| `ugt-done` | ตรวจงานที่แก้เสร็จกับ Definition of Done แล้วเติมบล็อกปิดงาน 9 บรรทัดจากหลักฐานจริง (เทส · review · หน้าจอ · Sonar · branch/PR/merge · handoff · แจ้งฝั่งธุรกิจ · เก็บกวาด) — รายงานอย่างเดียว | ก่อนบอกว่าเสร็จ — `/ugt-done` · hook Stop เตือนเองถ้าแก้ไฟล์แล้วไม่มีบล็อก |
| `ugt-case` | รับเคสจากผู้ใช้/ฝั่งธุรกิจ: ถามให้ครบ 5 ข้อ (ใคร · วันที่ · เห็นอะไร · ควรเป็นอะไร · ตรวจหรือแก้) → อ่านความรู้โปรเจคก่อนโค้ด → พิสูจน์จากข้อมูลต้นทางหลายแหล่ง → อธิบายด้วยตัวเลขของเคส → นับผลกระทบก่อนเสนอแก้ | "เช็คเคสนี้" · แคปจอที่มีรหัส/วันที่ · ข้อความที่ส่งต่อจากผู้ใช้ — `/ugt-case` |
| `ugt-coordinator` | คุมหลาย session: ใครทำอะไร (worker · Tester เป็น subagent context ใหม่ · เจ้าของงาน merge develop · Coordinator คนเดียวที่ release เข้า main) · ตรวจ HEAD ด้วย git ก่อนส่งเทส/merge · เฝ้า build เอง · เก็บกวาดหลัง merge ครบ | งานหลายชิ้นขนานกัน — `/ugt-coordinator` |
| `ugt-business-comms` | เอกสารถึงฝั่งธุรกิจ: เอกสารถามกติกาพร้อมตัวอย่างตัวเลขต่อกรณี · แจ้งหลัง release (เปลี่ยนอะไร · ใครโดน · กี่รายการ · เงิน · ต้องทำอะไร) · รายการสื่ออบรมที่ต้องแก้ | "แจ้ง HR" · "ทำเอกสารถาม…" · บรรทัด Business notice ไม่ใช่ none — `/ugt-business-comms` |
| `ugt-onboard` | สร้าง/อัปเดต **`ONBOARDING.md`** คู่มือเริ่มงานของน้องใหม่ 5 หัวข้อ (ระบบคืออะไร · ตั้งเครื่อง · งานแบบไหนใช้คำสั่งอะไร · ข้อห้ามของโปรเจค · วิธีป้อนงานให้ agent) จากของที่มีจริงใน repo แล้วแชร์เป็นลิงก์ | น้องใหม่เข้าทีม · hook SessionStart เตือนเองถ้าโปรเจคมี `docs/project-context/00-index.md` แต่ไม่มีไฟล์นี้ — `/ugt-onboard` |
| `ugt-context` | สร้าง**สารบัญความรู้ของโปรเจค** (`docs/project-context/`) ครั้งแรก — สแกนโค้ดเดิมให้ด้วย | ตอนติดตั้ง หรือโปรเจคเดิมที่ยังไม่มี |
| `ugt-model-mode` | เลือกความแรง (และค่าใช้จ่าย) ของ AI ตามความยากของงาน — แนะนำ `auto` ทั้งโปรเจคใหม่และโปรเจคเดิม | `/ugt-model-mode god` / "โหมดประหยัด" |
| `ugt-requirements` | อ่านโฟลเดอร์ requirement แล้วสรุปเป็นเอกสารภาษาไทยแยกตาม feature — กติกาเงิน/สิทธิ์/ประเภทวันได้ตารางกรณีพร้อมตัวเลขให้เจ้าของธุรกิจยืนยันก่อนเขียนโค้ด | เริ่มโปรเจคจากกอง requirement |
| `ugt-eval` | **eval ของโปรเจคเอง**: งานจริงของโปรเจค 20–50 ชิ้น รันซ้ำด้วย Claude จริง (`claude -p`) บนสำเนาของ repo แล้วตรวจผลแบบไม่ใช้ AI ตัดสิน (ไฟล์ · คำตอบ · คำสั่ง) — พิสูจน์ว่าแก้ CLAUDE.md / rules / REVIEW.md / hook หรืออัปเดต plugin แล้ว Claude ยังทำงานของโปรเจคถูก | หลังแก้ CLAUDE.md หรือ `/plugin update` · "Claude พลาดเรื่องเดิมสองครั้ง" |
| `ugt-contribute` | ยกกับดักที่พิสูจน์แล้วว่าเจอทุกโปรเจคจาก `troubleshooting.md` ขึ้นเป็น PR เข้ารีโปนี้ — เลือก skill เจ้าของ, เขียน entry + CHANGELOG ใต้ `## Unreleased` (ไม่เลือกเลขรุ่น — ผู้ดูแลตั้งตอน release), โชว์ diff ให้กดยืนยันก่อนเปิด PR แล้วลบต้นทางในโปรเจค | "ส่ง PR ไป platform" / "อันนี้เจอทุกโปรเจค" |

## ติดตั้ง (ครั้งเดียวต่อเครื่อง)

> รีโปนี้เป็น public — ติดตั้งได้เลยไม่ต้องขอสิทธิ์หรือ login GitHub

เปิด Claude Code ในโปรเจคไหนก็ได้ แล้วรันทีละบรรทัด:

```
/plugin marketplace add pakornkub/ugt-claude-platform
/plugin install ugt-nextjs-standard-superpowers@ugt
/reload-plugins
```

(ใช้ `ugt-nextjs-standard-mattpocock@ugt` แทนบรรทัดที่สองถ้าเลือก pipeline
mattpocock)

ตอน install เลือก scope **user** เท่านั้น (ใน terminal:
`claude plugin install ugt-nextjs-standard-superpowers@ugt --scope user`) —
ติดครั้งเดียวใช้ได้ทุกโปรเจค เพื่อนร่วมทีมแต่ละคนติดเองครั้งเดียวต่อเครื่อง ·
**อย่าเลือก project**: จะได้อีกชุดที่อัปเดตแยกกันรายโปรเจค (อัปเดตในโปรเจคหนึ่ง
อีกโปรเจคยังเป็นรุ่นเก่า) · ถ้าเปิด Claude Code แล้วขึ้นข้อความ `ugt: โปรเจคนี้ติดตั้ง
plugin ของ ugt ระดับ project` ให้รันคำสั่งที่มันบอกครั้งเดียว แล้ว commit ไฟล์
`.claude/settings.json` ที่เปลี่ยน

แล้วเปิดอัปเดตอัตโนมัติ: `/plugin` → Marketplaces → `ugt` → **Enable auto-update**
(marketplace นอก Anthropic ปิดไว้เป็นค่าเริ่มต้น · โปรเจคที่ผ่าน full-setup เปิดให้แล้ว
ใน `.claude/settings.json`) · เช็คว่าติดแล้ว: พิมพ์ `/ugt` ต้องเห็นรายการตัวช่วย

### (ไม่บังคับ) ให้ Claude อ่าน Jenkins / SonarQube ได้เอง

```
/plugin install ugt-devops-mcp@ugt
```

ตอนเปิดใช้จะถาม URL ของ Jenkins/SonarQube + username + **API token ส่วนตัว**
(ไม่ใช่รหัสผ่าน — Jenkins: user → Configure → API Token · SonarQube: My Account →
Security → Generate token แบบ User) · token เก็บที่เดียวกับ credential ที่ Claude Code ใช้ login (macOS: Keychain · Windows: `~/.claude/.credentials.json` ในโปรไฟล์ของ user)
ไม่อยู่ใน env var · แก้ค่าทีหลัง: `/plugin` → `ugt-devops-mcp` → configure ·
ใช้แค่ตัวเดียวก็ได้ ตัวที่ไม่กรอกจะไม่ทำงาน (ขึ้น error ใน `/mcp` เฉย ๆ) ·
แนะนำ **Node ≥ 22.15** (plugin ตั้ง `NODE_USE_SYSTEM_CA=1` ให้ Node ใช้ cert store ของเครื่องด้วย · Node เก่ากว่านี้ไม่พัง แค่ใช้ cert ที่มากับ Node อย่างเดียว)

**`/mcp` ขึ้น connected แต่ทุก tool ตอบ `fetch failed (UNABLE_TO_VERIFY_LEAF_SIGNATURE)`** —
connected แปลว่าแค่โปรเซสเปิดขึ้น ยังไม่ได้เรียก server · รหัสนี้แปลว่า **server ส่ง cert มาไม่ครบ chain**
(ส่งแค่ใบของเว็บ ไม่ส่ง intermediate) browser เปิดได้ปกติเพราะไปโหลด intermediate มาเอง แต่ Node/curl/Python ไม่โหลด
→ บางเครื่องผ่าน (Windows เคย cache intermediate ไว้) บางเครื่องไม่ผ่าน · เช็คด้วย
`openssl s_client -connect <host>:443 -servername <host> -showcerts` ต้องเห็น cert 2 ใบและ `Verify return code: 0` ·
แก้ที่ server: ต่อ intermediate ไว้ท้ายไฟล์ที่ `ssl_certificate` ของ nginx ชี้ (ใบเว็บก่อน ตามด้วย intermediate) แล้ว `nginx -s reload`
— เคยเกิดกับ `ugtweb.ube.co.th` หลังต่ออายุ cert ก.ย. 2026 (แก้แล้ว 2026-11-17) · **อย่า**แก้ด้วย `NODE_TLS_REJECT_UNAUTHORIZED=0` (ปิดการตรวจ cert ทั้งเครื่อง)

**เคยติดตั้งด้วยสคริปต์ `install-jenkins-mcp.ps1` / `install-sonarqube-mcp.ps1`**
→ ลบของเดิมก่อน ไม่งั้น tool ขึ้นซ้ำสองชุด แล้ว restart Claude Code (ลืมก็ไม่เป็นไร —
plugin เช็คตอนเปิด session และพิมพ์คำสั่งลบที่ตรงกับเครื่องนั้นให้ จนกว่าจะลบหมด):

```
claude mcp remove jenkins -s user
claude mcp remove sonarqube -s user
```

ถ้าขึ้นว่าไม่เจอ แปลว่าสคริปต์เก่าไปผูกไว้กับโปรเจคใดโปรเจคหนึ่ง (บั๊กของสคริปต์)
→ `cd` เข้าโปรเจคที่ `/mcp` ยังเห็น `jenkins`/`sonarqube` ตัวเก่า แล้วรันคำสั่งเดิม
โดยเปลี่ยน `-s user` เป็น `-s local`

แล้วลบ env var เดิมที่เก็บ token เป็นข้อความเปล่า (`JENKINS_URL`/`USER`/`TOKEN`,
`SONARQUBE_URL`/`TOKEN`) ใน System Properties → Environment Variables → User variables ·
`SONAR_HOST_URL`/`SONAR_TOKEN` (สคริปต์บางรุ่นใช้ชื่อนี้) ลบเฉพาะถ้าไม่ได้รัน
sonar-scanner ในเครื่อง — scanner ใช้ชื่อเดียวกัน · โฟลเดอร์ `~/.claude/mcp-servers/` ลบได้

### (ไม่บังคับ) ให้ Claude สร้างเสียงพูดและรูปด้วย Gemini

```
/plugin install ugt-gemini-media@ugt
```

ตอนเปิดใช้จะถาม **Gemini API key ส่วนตัว** (สร้างที่ https://aistudio.google.com/apikey) ·
ทุกครั้งที่เรียกจะเสียค่าใช้จ่ายจากบัญชีของ key นั้น (ยกเว้น `process_image` ที่ทำงานในเครื่อง) ·
key เก็บที่เดียวกับ `ugt-devops-mcp` (ไม่อยู่ใน env var) · แก้ค่าทีหลัง: `/plugin` → `ugt-gemini-media` → configure

- `gemini-tts` → tool `speak` · สั่งน้ำเสียงในข้อความได้ เช่น "พูดด้วยน้ำเสียงนุ่มนวล: …" ·
  เสียงชาย เช่น `Charon`, `Algieba`, `Iapetus` · เสียงหญิง เช่น `Kore`, `Aoede`, `Leda` ·
  ไฟล์บันทึกที่ `~/gemini-tts/` ถ้าไม่ระบุ `output_path` · `output_path` ต้องเป็น `.wav` ภายในโฟลเดอร์นี้และไม่ทับไฟล์เดิม
  (เปลี่ยนโฟลเดอร์ด้วย env `GEMINI_TTS_OUT_DIR`)
- `gemini-image` → `generate_image` (สร้างรูป · เสียเงิน) + `process_image` (ครอป/ย่อ/ลบพื้นหลังในเครื่อง · ฟรี) ·
  ครั้งแรกที่เปิด `npx` ต้องดาวน์โหลดแพ็กเกจ — ถ้า `/mcp` ขึ้น failed รอบแรก ให้ restart Claude Code อีกครั้ง ·
  ถ้ายังขึ้น `CONNECT_TIMEOUT` (รอเกิน 30 วินาที มักเกิดตอนเปิด session ที่ MCP หลายตัวเริ่มพร้อมกัน) ให้เพิ่ม
  `"env": { "MCP_TIMEOUT": "60000" }` ใน `~/.claude/settings.json` แล้ว restart

**เคยติดตั้งเองด้วย `claude mcp add` หรือสคริปต์** → ลบของเดิมก่อน ไม่งั้น tool ขึ้นซ้ำสองชุด แล้ว restart Claude Code:

```
claude mcp remove gemini-tts -s user
claude mcp remove gemini-image -s user
```

<details>
<summary>ทางเลือกอื่น: copy ไฟล์ตรง ๆ (ไม่ต้องแตะ marketplace แต่ update เองทุกครั้ง)</summary>

- **copy ทั้ง plugin**: เอาโฟลเดอร์ `plugins/ugt-core` และ `plugins/ugt-nextjs-platform`
  ไปวางใน `<โปรเจค>/.claude/skills/` (ต้องกดยอมรับ workspace trust ครั้งแรก)
- **copy ตัวช่วยเดี่ยว**: เอา `plugins/ugt-nextjs-platform/skills/<ชื่อ>` ไปวางใน `.claude/skills/`

</details>

## วิธีใช้ — 3 สถานการณ์หลัก

### 1. มีโปรเจคอยู่แล้ว อยากให้เข้ามาตรฐาน

พิมพ์ประโยคเดียว:

```
ทำให้โปรเจคนี้ deploy ได้ตามมาตรฐานบริษัทหน่อย
```

Claude จะ**ตรวจของเดิมก่อนเสมอ** (มีอะไรอยู่แล้วจะถาม ไม่ทับเงียบ ๆ) → ถามคำถามชุดเดียว
(ติดตั้งอะไรบ้าง, ชื่อโปรเจค, login แบบไหน, ต้องส่งเมล/แนบไฟล์ไหม ฯลฯ) →
**เสนอวิธีรันให้เคาะหนึ่งครั้ง** (ปกติรันรวดเดียวใน session เดียว · โปรเจคเดิมที่อยาก review
ทีละ module ค่อยแบ่งเป็นช่วง ๆ คั่นด้วย `/ugt-handoff`) → ไล่ติดตั้งตามลำดับ
**Database → Quality → Design → Auth → [Mail] → [Upload] → CI** → รันสคริปต์ตรวจจนเขียวทุกตัว →
ได้ **ไฟล์ `docs/admin-handoff.md`** — เอกสารภาษาไทยขั้นตอนชัดเจนพร้อมชื่อที่ต้องตั้งเป๊ะ ๆ
มีสิทธิ์บน server → `/ugt-provision` ตั้งค่าให้ด้วย script · ไม่มี → ส่งต่อทีม admin/DevOps (มีช่องให้กรอกค่าตอบกลับ) + checklist ทดสอบ

### 2. โปรเจคใหม่ มีแต่โฟลเดอร์ requirement (หรือยังไม่มีอะไรเลย)

**ยังไม่มีเอกสารเลย** — เปิด Claude Code ในโฟลเดอร์ว่าง แล้วคุยความต้องการให้ได้เอกสารก่อน
(พิมพ์ `/ugt-help` จะเห็นลำดับทั้งหมดพร้อมจุดที่อยู่ตอนนี้ · ไม่ต้องรัน `/init`):

bundle superpowers:

```
ถามผมทีละข้อว่าอยากทำระบบอะไร ใครใช้ ใช้ข้อมูลอะไร แล้วเขียนเป็น docs/requirements/01-overview.md ยังไม่ต้องเขียนโค้ด
```

bundle mattpocock:

```
/grill-with-docs อยากทำระบบ <ชื่อ/เป้าหมาย> ถามเฉพาะภาพรวม: ใครใช้ ทำอะไรได้ ใช้ข้อมูลอะไร มี feature อะไร อะไรไม่ทำ กติกาเรื่องเงินหรือสิทธิ์ให้ยกตัวอย่างเป็นตัวเลข จบแล้วเขียนเป็น docs/requirements/01-overview.md ยังไม่ต้องเขียนโค้ด
```

อยากมี mockup → เก็บเป็นภาพหรือ HTML นิ่งใน `docs/requirements/mockups/` อย่าสร้างเป็นหน้าใน `app/`
(ตัวติดตั้งจะนึกว่าเป็นแอปเดิม แล้วยึดหน้าตานั้นแทนดีไซน์องค์กร)

1. **อ่าน requirement ก่อน อย่าเพิ่งสร้าง** — พิมพ์ "อ่าน requirement แล้วทำ brief
   แยกเป็น feature" → ได้เอกสารสรุปภาษาไทย + รายการคำถามที่ต้องถาม stakeholder
   ก่อนเขียนโค้ดผิดทิศ
2. commit brief (ยังไม่มี git → `git init` ก่อน) แล้วเปิด session ใหม่ → ติดตั้งมาตรฐานด้วย `/ugt-nextjs-full-setup` (ตอบคำถามโดยใช้ข้อมูลจาก brief)
   — ถ้ายังไม่มีโปรเจค Next.js มันจะสร้างให้เองหลังถามจบ ก่อนติดตั้ง Database
   · เสร็จแล้ว commit และ push ขึ้น GitHub · bundle mattpocock รัน `/setup-matt-pocock-skills` ต่อหนึ่งครั้ง
3. วนสร้างทีละ feature, session ใหม่ทุก feature —
   bundle superpowers: "สร้างหน้า X ตาม requirement ใน docs/Y" ระบบคุมคุณภาพประกบเองอัตโนมัติ ·
   bundle mattpocock: พิมพ์เองทีละคำสั่ง `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement`
   (หลัง brief เสร็จ Claude จะเสนอแผน build
   ให้เคาะหนึ่งครั้ง: feature ละ session ใหม่ · งานอิสระหลายตัวแยกทำขนานได้ ·
   งานที่แชร์ schema ทำเรียงลำดับ)
4. จบวัน: `/ugt-handoff` แล้ว commit — พรุ่งนี้ (หรือเพื่อน) เปิดมาอ่านต่อได้ทันที
5. commit → ทดสอบใน container → review → PR เข้า `develop` แล้วตั้งค่า server: `/ugt-provision` (หรือส่ง `docs/admin-handoff.md` ให้ admin) → build dev
6. ก่อน build prod: `/ugt-nextjs-system-test` ทดสอบทั้งระบบ

### 3. อยากจัดดีไซน์อย่างเดียว

```
ทำข้อตกลง design ให้โปรเจคนี้หน่อย
```

Claude ถามไม่กี่ข้อ (สีหลักของแบรนด์? มีโหมดมืดไหม? เมนูข้างหรือบน?) — ตอบ
"ตามมาตรฐานทั้งหมด" ก็ได้ — แล้วได้:

- **`docs/DESIGN.md`** — ข้อตกลงดีไซน์ของโปรเจค เขียนทุกการตัดสินใจพร้อมวันที่
- ธีมสี + ฟ้อนต์ไทย + โครงเมนู ตามมาตรฐานองค์กร (ผ่านการตรวจ contrast สำหรับ
  ผู้มีปัญหาการมองเห็นแล้วทุกคู่สี)
- ชุด component สำเร็จรูป: ตารางข้อมูลครบเครื่อง (ค้นหา กรอง เรียง จำการตั้งค่า),
  ฟอร์ม, ป้ายสถานะ, ปุ่มยืนยันลบ ฯลฯ — หน้าตาเดียวกันทุกโปรเจค
- กฎที่ทำให้ Claude **อ่านข้อตกลงเองทุกครั้ง**ก่อนแตะงาน UI — session หน้า
  ก็ยังรักษาดีไซน์เดิม

โปรเจคเดิมที่มี UI แล้ว: Claude จะสแกนของจริงก่อน แล้วชวนตกลงว่าจุดไหน
ปรับตาม จุดไหนคงไว้ (บันทึกไว้เป็นลายลักษณ์อักษร ไม่มีการไล่แก้ทั้งแอปเงียบ ๆ)

## หลังติดตั้งแล้ว ชีวิตประจำวันเป็นยังไง

ส่วนใหญ่**ไม่ต้องเรียกอะไรเลย** — ระบบทำงานเองตามเหตุการณ์:

| เมื่อคุณ... | สิ่งที่เกิดเอง |
| --- | --- |
| ถามคำถาม / อ่านโค้ด | ตอบตรง ๆ ไม่มีพิธีรีตอง |
| แก้งานเล็ก (typo, ค่า config) | ทำตรง ๆ ไม่เสียเวลา |
| สร้าง feature / แก้บั๊ก | **bundle superpowers**: อ่านความรู้ของโปรเจคก่อน แล้วเข้ากระบวนการเต็มอัตโนมัติ: คิดก่อน → วางแผน → เขียนเทสต์ก่อนแล้วเขียนโค้ด (TDD) → review · **bundle mattpocock**: เรียกเองทีละคำสั่งตามหัวข้อถัดไป — ไม่มีอะไรทำงานเองให้ |
| แตะไฟล์โค้ด / ไฟล์ UI / ไฟล์ฐานข้อมูล | กฎที่เกี่ยวโหลดเอง (มาตรฐานโค้ด, ข้อตกลงดีไซน์, กับดัก production) |
| แก้หลายเรื่องต่อกัน | รวมเป็น**ชุดเดียว**: แก้ + test + commit ในเครื่องทีละข้อ ไม่ถาม push ทุกข้อ · พูดว่า **"ปิดชุด"** เมื่อพร้อม แล้ว review → push → PR ทำครั้งเดียวทั้งชุด (โปรเจคเดิมต้องอัปเดตบล็อก `ugt:start` ใน CLAUDE.md ก่อน) |
| จบงาน | `/ugt-handoff` แล้ว commit |

**เลือกความแรงของ AI ตามงาน**: โปรเจคใหม่เริ่มที่ `auto` (AI เลือกความแรงเอง
เป็นรายงานตามความกำกวม / ขอบเขตไฟล์ที่แตะ / ความเสี่ยงของโดเมน) · `/ugt-model-mode god`
(งานสำคัญ อัดเต็มที่) · `/ugt-model-mode easy` (งานทั่วไป ประหยัด) — โหมดถูก commit
กับ repo ทั้งทีมได้โหมดเดียวกัน · ทุกโหมด **โชว์แผนก่อนกระจายงาน**: ก่อนส่งงานให้
ตัวช่วยย่อยชุดแรก AI จะพิมพ์ตารางสั้น ๆ ว่างานไหน · ประเภทอะไร · ใช้ model อะไร ·
เพราะอะไร แล้วค่อยทำต่อ (ท้วงได้ทันที เช่น "ตัวนี้ใช้ opus แทน")

### ถ้าเลือก bundle mattpocock — สั่งเองทีละขั้น (ไม่ auto เหมือน superpowers)

| คำสั่ง | ใช้ตอนไหน | ได้อะไร |
| --- | --- | --- |
| `/setup-matt-pocock-skills` | **ครั้งเดียวต่อโปรเจค ก่อน `/to-spec`** (รันหลัง full-setup ก็ได้ — สองตัวแก้ `CLAUDE.md` คนละส่วน ไม่ทับกัน) | ตั้งค่า issue tracker + label ที่ `/to-spec` และ `/to-tickets` ต้องใช้ — ข้ามขั้นนี้แล้ว flow จะสะดุดตั้งแต่ `/to-spec` |
| `/ugt-requirements` | มีโฟลเดอร์เอกสาร requirement | บน bundle นี้ทำงาน **thin mode**: สรุประบบ + รายชื่อ feature ลง board เท่านั้น — "หาสิ่งที่เอกสารไม่ได้บอก" เป็นงานของ `/wayfinder` (ทั้งโปรเจค) หรือ `/grill-with-docs` (ทีละ feature) |
| `/grill-with-docs` | ยังไม่มีเอกสารเลย (คุยภาพรวมก่อน — ใช้ได้โดยยังไม่ต้อง setup) หรือมีแล้วแต่ยังมีจุดกำกวม | AI ไล่ถามจนไม่มีจุดที่ต้องเดาเอง เก็บเป็น `GLOSSARY.md`/ADR ในโปรเจค |
| `/to-spec` | requirement ชัดแล้ว | เปลี่ยนบทสนทนาให้กลายเป็น spec พร้อมทำต่อ |
| `/to-tickets` | มี spec แล้ว | แตกเป็นงานย่อย พร้อมลำดับก่อน-หลัง |
| `/implement` | มี ticket แล้ว | ลงมือเขียนโค้ดจริง (ขับ `/tdd` ข้างในและปิดท้ายด้วย `/code-review` ให้เอง) |
| `/code-review` | โค้ดเสร็จ (เรียกเดี่ยว ๆ ก็ได้) | ตรวจ 2 แกน: ตรง spec ไหม + ผ่านมาตรฐานโค้ด repo ไหม — ถ้าพิมพ์แล้วได้ตัว review ในตัวของ Claude Code แทน (มีชื่อชนกัน) ให้เรียกแบบเต็ม `/mattpocock-skills:code-review` |

Flow: setup ครั้งเดียว (ก่อน `/to-spec` — การคุยภาพรวมครั้งแรกยังไม่ต้องใช้) → เคลียร์ requirement → spec → tickets → implement →
review — แต่ละขั้นเรียกเอง Claude ไม่เริ่มขั้นถัดไปให้ (ต่างจาก bundle
superpowers ที่เดินทั้ง pipeline เอง) ยกเว้นข้อเดียว: `/implement` ขับ
`/tdd` และปิดท้ายด้วย `/code-review` ภายในตัวมันเองตามที่ skill มันออกแบบมา
แลกมาด้วยการคุมได้ละเอียดกว่าและ token ต่ำกว่า ลำดับเต็มพร้อมทางแยก
(prototype/triage/wayfinder) ดูที่ `/ask-matt`

`GLOSSARY.md` และ `docs/adr/` ที่คำสั่งพวกนี้สร้างเป็นคนละที่เก็บกับ
`docs/project-context/` โดยตั้งใจ — Claude จะอ่านทั้งคู่ตอนเริ่มงานให้เอง
ไม่ต้อง copy เนื้อหาข้ามที่กันเอง · บน bundle นี้ **ไม่มี `decisions.md`**
(มติอยู่ที่ ADR ที่เดียว) และ full-setup วาง `CODING_STANDARDS.md` ไว้ให้
`/code-review` ของ matt มองเห็นมาตรฐานองค์กร (`.claude/rules/`, clean-code)
— ไม่มีไฟล์นี้ review จะตรวจได้แค่ code smell ทั่วไป

### ความจำของทีม — โปรเจคจำเองได้ ไม่ต้องเล่าใหม่ทุกครั้ง

หลังติดตั้ง โปรเจคจะมีสองที่เก็บ ที่ commit ไปกับ repo (ทุกคนในทีมได้เหมือนกัน):

| ที่เก็บ | เก็บอะไร | โหลดเมื่อไหร่ |
| --- | --- | --- |
| `.claude/state/handoff.md` | **ของสด** — งานค้างตรงไหน คิวถัดไป คำถามที่ยังรอคำตอบ | ทุก session (สั้นเสมอ) |
| `docs/project-context/` | **ความรู้** — ระบบทำงานยังไง (`architecture`), กติกา business ตามที่ทำจริง (`business-rules`), รายการ API, สถานะ feature (`board`), มติที่เคาะไปแล้ว (`decisions`), บั๊กที่เคยเจอ (`troubleshooting`) | เปิดเฉพาะไฟล์ที่เกี่ยวกับงานตรงหน้า |

ทั้งหมดนี้อัปเดตผ่าน `/ugt-handoff` ที่เดียว — จบงานหนึ่งรอบ มันจะจดว่าค้างตรงไหน
อัปเดตสถานะ feature เขียนความรู้ที่เปลี่ยนเข้าไฟล์ที่ถูก และต่อท้ายมติที่เคาะรอบนี้
ให้เอง ผลคือ session หน้า (หรือเพื่อนร่วมทีม) **ไม่ต้องไล่อ่านโค้ดใหม่** และไม่รื้อ
เรื่องที่เคยตัดสินใจไปแล้วซ้ำ ๆ · โปรเจคที่มีโค้ดอยู่แล้วสร้างครั้งแรกด้วย `/ugt-context`
(มันสแกนให้แล้วให้เราตรวจก่อนบันทึก)

## การอัปเดต

เปิด auto-update ไว้แล้ว (ด้านบน) plugin จะอัปเดตเองหลังข้อความแรกของ session
(ช้าสุดราว 10 นาที — มีผลเมื่อ `/reload-plugins` หรือเปิด session ใหม่) · อยากได้ทันที หรือยังไม่ได้เปิด
auto-update ให้รันในโปรเจคไหนก็ได้:

```
/plugin marketplace update ugt
/plugin update ugt-nextjs-standard-superpowers
/reload-plugins
```

(สลับชื่อเป็น `ugt-nextjs-standard-mattpocock` ถ้านั่นคือ bundle ที่ติดตั้งไว้)

ยังมี `ugt-nextjs-standard` ตัวเดิม (ไม่มีคำต่อท้าย) ติดตั้งอยู่? `/plugin update
ugt-nextjs-standard` จะหาไม่เจอแล้ว — ต้องรัน `/plugin install
ugt-nextjs-standard-superpowers@ugt` เองเพื่อได้พฤติกรรมเดิม (superpowers) กลับมา

แล้วพิมพ์ **"sync kit"** หนึ่งครั้ง — ตัวช่วยจะเช็คว่าไฟล์ที่เคย copy เข้าโปรเจค
(ตาราง ฟอร์ม หน้า login ฯลฯ) ตกรุ่นไหม แล้วเสนอเป็นรายไฟล์: ไฟล์ที่ไม่เคยแก้
update ทับให้ ไฟล์ที่โปรเจคแก้เอง merge ให้โดยเก็บของที่แก้ไว้ — ไม่มีการทับเงียบ ๆ
· ถ้ารุ่นไหนต้องทำอะไรเพิ่มอีกจะเขียนไว้ใน CHANGELOG ชัดเจน · ดูรุ่นที่ใช้อยู่: `/plugin`

## เจอความรู้ใหม่ เอาไปไว้ที่ไหน (สำคัญที่สุดในไฟล์นี้)

| ความรู้ที่เจอ | ไปไว้ที่ | ห้ามทำ |
| --- | --- | --- |
| งานค้าง / คิวถัดไป / คำถามที่รอคำตอบ | `.claude/state/handoff.md` | — |
| จริงเฉพาะโปรเจคนั้น (business rule, โครงสร้าง, มติ, บั๊กที่เคยเจอ) | ไฟล์ที่ตรงเรื่องใน `docs/project-context/` — มติดีไซน์ไปที่ `docs/DESIGN.md` | ❌ เก็บเรื่องเดียวกันสองที่ |
| จริงกับทุกโปรเจค (กับดักของ Prisma/Keycloak/Jenkins/shadcn) | **เปิด PR เข้ารีโปนี้** ด้วย `/ugt-contribute` — มันเลือก skill เจ้าของ เขียน entry + CHANGELOG (ไม่ bump รุ่นเอง) แล้วโชว์ให้กดยืนยันก่อนเปิด PR · ทีมอื่นจะได้ด้วยตอนอัปเดต | ❌ แก้ไฟล์ตัวช่วยที่ติดตั้งมา (หายตอน update และไม่มีใครได้) |
| ความชอบส่วนตัว | ปล่อยให้ memory ของ Claude จัดการเอง | ❌ ยัดลงไฟล์ที่ commit |

**ห้ามสร้างตัวช่วยชื่อ `ugt-*` ซ้ำของเดิม** — จะได้ความรู้สองชุดที่ขัดกันเอง
ถ้าอยากต่อยอดให้ตั้งชื่อใหม่

## สำหรับทีมดูแล platform

**กติกาเอกสารใน `docs/`** — ทุกไฟล์ `.md` (รวม subfolder — ยกเว้น
`docs/superpowers/**` ที่เป็น plan/spec ตามวงจรของ superpowers pipeline เอง)
ต้องมีบล็อกนี้ใต้หัวข้อ H1:

```markdown
> **Status:** Living · **Date:** 2026-07-29 · **Applies-to:** ugt-core 2.x
> **Last-reviewed:** 2026-08-09 — <ยืนยันอะไรไว้>
```

`Living` = ต้องคงความจริงไว้ (ต้องมี `Last-reviewed`) · `Accepted` = บันทึกการตัดสินใจที่ยังมีผล ·
`Superseded` = ถูกแทนที่แล้ว (ต้องมี `Superseded-by` ชี้ path จริง) · `Done` = งานจบแล้ว เก็บเป็นประวัติ
· **เอกสารไม่มี version ของตัวเอง** — แกน version มีแกนเดียวคือ tag ของ plugin ส่วนประวัติการแก้อยู่ใน git

1. รับ PR → merge เข้า `main` — PR จาก `/ugt-contribute` **ไม่เลือกเลขรุ่น** เขียนแค่
   bullet ใต้ `## Unreleased` ใน CHANGELOG (ไม่แตะ plugin.json / README / index.html)
   PR หลายตัวที่เปิดพร้อมกันจึงชนกันได้แค่ใน `## Unreleased` — **merge ในเครื่อง**
   (`git merge --no-ff origin/<branch>` แล้ว push) ให้ `.gitattributes` `merge=union`
   รวม bullet ให้เอง (ปุ่ม merge บน GitHub ไม่ใช้ merge driver) แล้วตรวจว่าไม่มีบรรทัดซ้ำ
   **หลัง merge ทุกครั้ง (มติผู้ดูแล 2026-10-11) — ก่อนออกรุ่น:**
   - **code-review** ช่วง commit ที่ merge (ทุก skill ที่ PR แตะ — bug ใน asset,
     regex ของ `verify.mjs` ที่ผ่าน/ล้มผิด, ข้อความที่ขัดกันเองหลังหลาย PR แก้ที่เดียวกัน)
     แล้วแก้ที่ยืนยันแล้วก่อนตั้งเลขรุ่น — PR จากโปรเจคจริงพิสูจน์แค่เวอร์ชัน lib ของโปรเจคนั้น
     (เคยหลุด: `Account.issuer` จริงเฉพาะ better-auth 1.7.0–1.7.2)
   - **eval** ของ skill ที่ถูกแตะ: `claude plugin eval` ชุดใน `plugins/<plugin>/evals/`
     (วิธีรัน + ข้อจำกัดบน Windows ดู CHANGELOG ugt-nextjs-platform 4.63.1) — ให้ grader
     ตรวจผลอีกชั้น ห้ามเชื่อ score ดิบ
   - **ขนาด**: `SKILL.md` ≤ 500 บรรทัด · ตารางอาการใน SKILL.md เป็นดัชนีบรรทัดเดียวต่ออาการ
     · reference ที่เกิน ~200 บรรทัดหรือมีหลายเรื่อง → **แตกเป็นไฟล์ตามเรื่อง** ไม่ต่อท้ายเรื่อย ๆ
2. **ตั้งเลขรุ่นครั้งเดียวตอน release** ต่อ plugin ที่เปลี่ยน: เปลี่ยน `## Unreleased`
   เป็น `## <version> (<YYYY-MM-DD>)` → bump `version` ใน `.claude-plugin/plugin.json`
   → แก้แถวตาราง "รุ่นล่าสุด" ใน README.md + การ์ดเวอร์ชันใน `docs/web/index.html`
   ให้เลขเดียวกัน · patch ถ้าไม่มี bullet ไหนลงท้าย `· asset:` · minor ถ้ามี
   (asset ที่โปรเจค copy ไปเปลี่ยน → kit-sync จะเสนอ) · งานที่ผู้ดูแลแก้เองตรง ๆ
   เขียนหัวข้อรุ่นทันทีได้ ไม่ต้องผ่าน Unreleased
3. **ถามข้อเดียว: release นี้ทำให้เอกสารใน `docs/` ผิดไปไหม?** — รวมตาราง
   "รุ่นล่าสุด" ใน README.md และการ์ดเวอร์ชันใน `docs/web/index.html` ด้วย
   (สคริปต์ข้อ 5 ตรวจเลขเวอร์ชันสองไฟล์นี้ให้แล้ว) ส่วนใหญ่ตอบว่าไม่ ใช้เวลาสิบวินาที
   ถ้าใช่ ตัดสินตามชนิดเอกสาร (นิยามอยู่ในกล่องด้านบน) — `Living` = แก้ให้ตรง
   แล้วอัปเดต `Last-reviewed` ·
   บันทึกการตัดสินใจ (`Accepted`/`Done`) = **ห้ามแก้เนื้อหา** ให้เปลี่ยนเป็น `Superseded`
   พร้อมชี้ `Superseded-by` ไปที่ของใหม่แทน (แก้ย้อนหลังทำให้บันทึกประวัติเพี้ยน)
4. **ถ้า release นี้แตะ UI kit** (`components/ui/*`, token, หรือกติกาใน DESIGN template)
   → เปิด [`docs/web/design-preview.html`](docs/web/design-preview.html) เทียบกับของจริงว่ายังตรงไหม
   หน้านี้คือสิ่งที่คนเห็น**ก่อน**ตัดสินใจติดตั้ง — preview ที่ล้าสมัยคือคำสัญญาที่ plugin ทำไม่ได้
   จุดที่เคยหลุดมาแล้ว: หัวตาราง (จับลาก/sort/filter), ชุดปุ่ม pagination,
   เส้นคั่น header-footer และปุ่มปิดของ dialog · สีตรวจด้วยสคริปต์ข้อ 5 ให้แล้ว
5. **ประทับ stamp ให้ asset** (ทำหลัง bump version เสมอ) แล้วรันสคริปต์ตรวจ — ต้องเขียวทุกตัว:
   ```bash
   node scripts/stamp-kit-assets.mjs && node scripts/lint-kit-assets.mjs && node scripts/check-contract-drift.mjs && node scripts/check-doc-status.mjs && node scripts/check-preview-tokens.mjs && node scripts/check-skill-size.mjs && node scripts/stamp-kit-assets.mjs --check
   ```
   แต่ละตัวทำคนละอย่าง:

   - `stamp-kit-assets` เขียนเวอร์ชัน+hash ลงหัวไฟล์ asset ทุกตัว (กลไกของ
     `ugt-nextjs-kit-sync` ที่ทำให้โปรเจครู้ว่าสำเนาของตัวเองตกรุ่น) · asset ที่
     contribute PR แก้มาจะมี stamp `unreleased` — รอบนี้เปลี่ยนเป็นเลขรุ่นให้เอง
     (ต้องเปลี่ยนหัวข้อ `## Unreleased` ก่อน ไม่งั้นมันรอต่อ) · ตัวเดียวกัน
     ท้ายแถวใส่ `--check` เพื่อยืนยันว่า stamp นิ่งแล้ว และไม่มี `unreleased` ค้าง
   - `lint-kit-assets` เช็คว่า asset ที่แจกไม่มีของ Radix หลงเหลือ (`asChild`,
     `onSelect` บนเมนู, `@radix-ui/*`), ไม่มี `window.confirm`, ไม่ override
     ขนาดปุ่มด้วย className และไม่มี native `title=` บนปุ่ม
   - `check-contract-drift` เช็คว่าค่ามาตรฐานกลางที่ถูกก๊อปไปอยู่ในหลายตัวช่วย
     ยังตรงกัน
   - `check-doc-status` เช็คว่า `.md` ทุกไฟล์ใต้ `docs/` (recurse ลง subfolder)
     ประกาศสถานะตัวเองครบ — ไม่อ่านไฟล์ `.html` (หน้าใน `docs/web/`
     จึงต้องดูด้วยตา — สีของ
     design-preview ตรวจด้วยสคริปต์ถัดไป)
   - `check-preview-tokens` เช็คว่า**สี**ใน design-preview ยังตรงกับ token ที่
     ติดตั้งจริง — โครงหน้าและข้อความยังต้องดูด้วยตาตามข้อ 4
   - **แก้ `plugins/ugt-devops-mcp/src/` หรือ bump dependency ของมัน** → build ใหม่แล้ว
     commit `mcp/` ด้วย: `cd scripts/devops-mcp && npm ci && node build.mjs`
     (`--check` = ยืนยันว่า `mcp/` ตรงกับ `src/`) · plugin นี้ต้องไม่มี
     `package.json` เพราะ Claude Code จะรัน `npm ci` ตอนติดตั้ง ซึ่ง timeout 60 วินาทีบนเน็ตบริษัท
6. `claude plugin validate ./plugins/<ชื่อ> --strict`
7. tag แบบ `<plugin>--v<version>` แล้ว push พร้อม tag (ถ้ามี dependency ใหม่
   push tag ของ dependency ก่อน) · **ยกเว้น `ugt-python-platform`,
   `ugt-php-platform` และ `ugt-devops-mcp` — สามตัวนี้ bump version + push ได้ แต่ยังไม่ tag
   จนกว่าจะผ่าน pilot จริง** (มติเดิม · ดูแถว pilot ใน `docs/backlog.md`
   §รอเงื่อนไข) ถ้าเผลอ tag ไปแล้ว ให้ลบ tag ทั้ง local และ origin
8. ประกาศให้ทีมรันคำสั่งอัปเดต

กติกา: ทุกตัวช่วยต้องพึ่งตัวเองได้ — ห้ามอ้างไฟล์ข้าม plugin ยกเว้นข้อยกเว้นที่
contract ระบุ (เรียก verify/check script หรือ copy skeleton ของตัวช่วยอื่นโดย
อ้าง**ชื่อตัวช่วย** ภายใน plugin เดียวกันหรือ dependency — ดู
`contracts/harness.md`) · เนื้อหาที่โหลดเข้า
context เป็นภาษาอังกฤษ (เว้นประโยค trigger) · มาตรฐานกลางแก้ที่
`plugins/ugt-core/contracts/` ก่อนเสมอ แล้วค่อยตามแก้ในตัวช่วยของ stack

**ทรงของ `SKILL.md`** — ตัวช่วยที่ติดตั้งของลงโปรเจคเรียงหัวข้อแบบนี้ ตัวที่ไม่ได้
ติดตั้งอะไร (handoff / pitfalls / clean-code / kit-sync) ตัดหัวข้อที่ไม่เกี่ยวออกได้
แต่ใช้ชื่อเดียวกัน:

| หัวข้อ | ใส่อะไร |
| --- | --- |
| `Overview` | ทำอะไรให้ + ถ้ามีของที่ต้องติดตั้งก่อน ใส่ blockquote **ต้องติดตั้งก่อน** ไว้ใต้หัวข้อนี้ทันที |
| `Org Standards` | มาตรฐานที่ตายตัว ไม่ใช่ตัวเลือก |
| `Interview` | ถามให้จบชุดเดียว (ต่อท้ายด้วย em-dash ขยายความได้) |
| `Setup Steps` | ขั้นตอนลงมือ |
| `Quick Rules` | ตาราง `\| DO ✅ \| DON'T ❌ \|` — **คอลัมน์ดีอยู่ซ้ายเสมอ** |
| `Verification Checklist` | ปิดท้ายไฟล์เสมอ: รัน `verify.mjs` ก่อน แล้วต่อด้วยข้อที่เครื่องตรวจไม่ได้ · ข้อไหนสคริปต์ตรวจให้แล้วให้กำกับว่า `(verify.mjs ตรวจให้)` คนจะได้ไม่ตรวจซ้ำ |

เลข `## N.` ใส่หรือไม่ใส่ก็ได้ **แต่ต้องเหมือนกันทั้งไฟล์** — บางตัวใส่เลขที่ `##`
บางตัวใส่ที่ `###` ของขั้นตอนแทน แล้วอ้างถึงกันด้วย `§3` / `§4.4` · หนึ่งไฟล์
ใช้ภาษาเดียว ยกเว้นข้อความ UI ที่ผู้ทดสอบต้องเห็นบนจอจริง ให้คงภาษาไทยไว้ตามเดิม ·
ศัพท์เทคนิคที่โผล่ครั้งแรกในไฟล์ให้ใส่วงเล็บอธิบายสั้น ๆ (เช่น `kit` = ชุดไฟล์
สำเร็จรูปที่ copy เข้าโปรเจค) แต่ไม่ต้องแปลศัพท์ทิ้ง เพราะต้อง search เจอ

## หลักฐานว่าใช้ได้จริง

ตัวช่วยฝั่ง stack ทุกตัวมีสคริปต์ตรวจของตัวเอง (`verify.mjs` — `ugt-nextjs-kit-sync`
ใช้ `check-kit-freshness.mjs` แทน เพราะงานมันคือเทียบไฟล์ ไม่ใช่ตรวจการติดตั้ง)
ส่วนตัวช่วยใน `ugt-core` เป็นงานเขียนเอกสาร ไม่มีอะไรให้ตรวจด้วยสคริปต์ จึงมีแต่
`evals/` (ชุดคำถามวัดว่า AI ทำงานถูกจริงไหม) — **ทุกตัวมี `evals/`** · ผลวัดล่าสุด:

- **34/34 (100%) เทียบกับ 18/34 (53%)** — จำนวนข้อที่ทำถูกในโจทย์ setup/auth/cicd
  ชุดเดียวกัน ตอนมีตัวช่วย เทียบกับตอนสั่ง AI เปล่า ๆ
- design-setup: จับ trigger ถูก **42/42** · ทดสอบจริงบนโปรเจคเปล่า **14/14**
  vs ไม่มีตัวช่วย 2/14 — และรอบสองผ่านเต็มแบบไม่ต้องแก้อะไรหน้างานเลย
- pitfalls **9/9 vs 6/9** · ugt-model-mode **9/9 + trigger 69/69**
- mail-setup / upload-setup: จับ trigger ถูก **24/24** และ **21/21** —
  ฝั่งลบ 36/36 ไปลงตัวช่วยที่ถูกตัวแบบเอกฉันท์ (รวมเส้นแบ่งลวงอย่าง
  "Jenkins ส่งเมลแจ้งผล build" และ "ปุ่ม export Excel")

มาตรฐานดีไซน์สกัดจากโปรเจค production จริง 2 ตัว และตารางข้อมูลชุดเต็มผ่านการ
พัฒนา+ทดสอบในโปรเจคจริง (62 เทสต์) ก่อนเข้ามาเป็นของกลาง

---

## เอกสารเชิงลึก

**มาตรฐานปัจจุบัน** (อ้างอิงได้ ใช้ทำงานจริง):

- มาตรฐานกลางขององค์กร → `plugins/ugt-core/contracts/`
- ตัวอย่างหน้าตา UI ที่ได้ → [`docs/web/design-preview.html`](docs/web/design-preview.html)
- หน้าภาพรวมแบบเปิดใน browser (สำเนาของ README นี้ — sync มือตอน release) →
  [`docs/web/index.html`](docs/web/index.html)
- คู่มือทีละขั้น → [`docs/web/guide.html`](docs/web/guide.html) · รายละเอียดตัวช่วยทุกตัว
  (เงื่อนไข · กับดัก · วิธีตรวจ) → [`docs/web/reference.html`](docs/web/reference.html) ·
  สไลด์ → [`docs/web/slides.html`](docs/web/slides.html) · สรุป 1 หน้า →
  [`docs/web/cheatsheet.html`](docs/web/cheatsheet.html) — ทุกหน้าใช้ `site.css`/`site.js`
  ร่วมกัน · diagram ต้นฉบับอยู่ `docs/web/diagrams/<slug>.html` (แก้แล้ว export `.svg`
  แล้ว inline ใหม่ในหน้าที่ใช้ — หาจาก `<!-- diagram:<slug> -->`)
- ให้ทีม IT ตั้ง hard boundary → `plugins/ugt-core/contracts/org-managed-settings.md`
- ขั้นตอนออกรุ่น → หัวข้อ "สำหรับทีมดูแล platform" ด้านบน

**งานค้างของ platform** — [`docs/backlog.md`](docs/backlog.md) ที่เดียว:
รอลงมือ / รอเงื่อนไข / ปิดแล้วชี้รุ่น (post-deploy, E2E, cron, evals ที่ค้าง ฯลฯ)

**บันทึกย้อนหลัง** — ข้อเสนอ multi-stack, spec/plan ของ superpowers, ร่าง design skill,
บันทึกคัดความรู้เข้า pitfalls และหลักสูตร "คุยกับ AI" เดิม ลบออกจาก repo แล้ว (2026-10-15)
ยังเปิดดูได้จาก git: `git show a13c2f5:docs/<path>` (เช่น
`docs/archive/app-patterns-audit.md` = เหตุผลที่ตัดแต่ละข้อทิ้งตอนคัดเข้า
`ugt-nextjs-pitfalls` อ่านก่อนเสนอเพิ่มเนื้อหาเข้า pitfalls)
