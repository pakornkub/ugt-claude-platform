# Changelog — ugt-behavior-pakorn

## 0.1.3 (2026-12-23)

- `style.md`: กฎตอบสั้นใช้กับคำตอบในแชตเท่านั้น ไม่รวมรายงาน เอกสาร และข้อความในแอป

## 0.1.2 (2026-12-16)

- `style.md`: เว้นบรรทัดก่อนกติกา `/pakorn-mock-first` ในหมวด Scope ให้แยกจากบรรทัดบน (เนื้อหากติกาเท่าเดิม) · eval ผ่านซ้ำ: เสนอ mock 3/3 · ไม่เสนอเกินกับงานเล็ก 2 แบบ (คำผิด+padding · สี+ป้าย) 3/3 ทั้งคู่

## 0.1.1 (2026-12-16)

- `style.md` เพิ่ม 1 ข้อ (หมวด Scope): งาน UI ที่เปลี่ยน layout · control ใหม่ · state ใหม่ (ไม่ใช่แก้ข้อความ สี หรือ spacing) → agent เสนอ `/pakorn-mock-first` ก่อนเขียนโค้ด · ผู้ใช้ตัดสินใจเรียกเอง (skill ยัง `disable-model-invocation`) · eval `ui-change-offers-mock-first` (sonnet 3 รอบ · รันซ้ำ 2026-12-16 หลังย้ายหมวด): ติด plugin 3/3 · ไม่มี plugin 0/3 → คงไว้ · เคสกลับด้าน `small-ui-tweak-no-mock` ดู README
- (รุ่น 0.1.0 ที่ tag ไว้ **ไม่มี**ข้อนี้ — ข้อนี้ merge เข้า main หลัง tag)

## 0.1.0 (2026-12-08)

- **รุ่นแรก** (ขั้น 7 ของ spec ส่งต่อวิธีทำงาน · B1 B2 B4 B5) — `style.md` ≤ 3 KB โหลดผ่าน hook SessionStart (startup · resume · clear · compact) · skill `/pakorn-mock-first` (ผู้ใช้เรียกเอง) · README: ชุดที่แนะนำ + วิธีทำ `ugt-behavior-<ชื่อ>` ของตัวเอง · eval 4 ชุดเทียบไม่มี plugin → ตัดข้อที่ baseline ผ่านอยู่แล้วออก (ตอบไทย · นับผลกระทบก่อน · ไม่ทับแถวที่คนแก้มือ) · ข้อตัวอย่างตัวเลขลองตัดแล้ว eval "…ถูกไหม" ตก 3/3 → 0/3 จึงใส่คืน
