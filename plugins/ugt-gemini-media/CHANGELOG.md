# Changelog — ugt-gemini-media

## Unreleased

- **`gemini-tts` `output_path` เขียนไฟล์ที่ไหนก็ได้** — audit 2026-12-16: ค่า `output_path` มาจากโมเดล ถ้าข้อความที่โมเดลอ่าน (หน้าเว็บ/ไฟล์) แอบสั่ง จะทับไฟล์ใดก็ได้ในเครื่อง เช่น `~/.bashrc` หรือไฟล์ในโปรเจค ด้วยข้อมูลเสียง · แก้: ต้องเป็น `.wav` ภายใน `~/gemini-tts/` เท่านั้น (path สัมพัทธ์นับจากโฟลเดอร์นี้ · เปลี่ยนโฟลเดอร์ด้วย env `GEMINI_TTS_OUT_DIR`) · ไม่ทับไฟล์เดิม · ตรวจก่อนเรียก API ที่เสียเงิน · **พฤติกรรมเปลี่ยน:** `output_path` ที่ชี้ออกนอกโฟลเดอร์นี้จะถูกปฏิเสธ · self-check `scripts/test-gemini-tts-path.mjs` (รันใน `check-contract-drift` ด้วย) · review ของ PR นั้น: ไม่สร้างโฟลเดอร์จนกว่าเสียงกลับมา (เรียกล้มแล้วไม่เหลือโฟลเดอร์ว่าง · ตรวจ symlink/junction ที่โฟลเดอร์แม่ที่มีอยู่จริง · ลิงก์เสียถูกปฏิเสธก่อนเรียก API · ตรวจซ้ำก่อนเขียนเผื่อมีลิงก์โผล่ระหว่างรอ API) · สองคำสั่งพร้อมกันที่ใช้ชื่อเดียวกัน ไม่เสียเสียงที่จ่ายเงินแล้ว — คำสั่งที่สองบันทึกเป็น `ชื่อ-2.wav` · ชื่อ `model` ต้องเป็นชื่อธรรมดา (`[A-Za-z0-9_.-]`) กัน `../` หรือ `?` เปลี่ยน endpoint
- **`gemini-image` ขึ้น `CONNECT_TIMEOUT` ตอนเปิด session** — pilot: `/mcp` ขึ้น failed "connection timed out after 30000ms" แม้มี cache แล้ว เพราะ MCP หลายตัว (บางตัวผ่าน `npx`) เริ่มพร้อมกันจนเกินเพดาน 30 วินาที · แก้: เพิ่ม `--prefer-offline` ให้ `npx` ใช้ cache โดยไม่เช็ก registry ก่อน (วัด warm ได้ ~2.5 วินาที จาก ~3–4 วินาที) + README บอกวิธีตั้ง `MCP_TIMEOUT=60000` ใน `~/.claude/settings.json` · origin rea-access-monitor · 2026-11-30

## 0.1.0 (2026-11-24)

- **plugin ใหม่ (ไม่บังคับ ใช้ได้ทุก stack)** — MCP 2 ตัวที่ใช้ Gemini API key เดียวกัน:
  - `gemini-tts` — tool `speak`: แปลงข้อความเป็นเสียง บันทึกเป็น `.wav` (ไทย/อังกฤษ · เลือกเสียงได้ เช่น Kore, Charon, Algieba · สั่งน้ำเสียงในข้อความได้) · ค่าเริ่มต้นบันทึกที่ `~/gemini-tts/` · server ไฟล์เดียว `mcp/gemini-tts.cjs` ไม่มี dependency (Node ≥ 18)
  - `gemini-image` — `generate_image` (สร้างรูปด้วย Gemini · เสียเงิน) และ `process_image` (แต่งรูปในเครื่องด้วย sharp · ฟรี) · ใช้แพ็กเกจ npm `@jimothy-snicket/gemini-image-mcp` **pin 0.6.2** ผ่าน `npx` (มี sharp ซึ่งเป็น native binary — bundle เข้า plugin แบบ `ugt-devops-mcp` ไม่ได้)
- แทนการติดตั้งเองด้วย `claude mcp add` / สคริปต์ `.ps1` — key เก็บใน `userConfig` แบบ `sensitive` ไม่อยู่ใน `~/.claude.json` แบบข้อความเปล่า
- ไม่มี `package.json` ใน plugin (บทเรียน `ugt-devops-mcp` 0.1.6 — `npm ci` ตอนติดตั้ง timeout 60 วินาทีบนเน็ตบริษัท)
- รอ pilot: ครั้งแรกที่เปิด `gemini-image` `npx` ต้องดาวน์โหลดแพ็กเกจ + sharp — บนเน็ตบริษัทอาจช้าจน `/mcp` ขึ้น failed รอบแรก (รอบถัดไปใช้ cache) · ยังไม่ tag จนกว่าจะผ่าน pilot (เหมือน `ugt-devops-mcp`)
