// kit: ugt-nextjs-platform unreleased · ugt-nextjs-auth-setup/scripts/create-first-user.ts
// kit-hash: 7e012eed587a
// installed by ugt-nextjs-auth-setup — [METHOD: LOCAL], run once
//
//   npx tsx scripts/create-first-user.ts "ชื่อ" app-admin@example.com 'InitialPass1'
//   (อีเมลนอกโดเมนองค์กรเท่านั้น — ORG_EMAIL_DOMAINS ถูกปฏิเสธ ดูด้านล่าง)
//
// แก้ปัญหาไก่กับไข่ของโปรเจคที่มีแต่ local login: บัญชี local สร้างได้จาก
// /admin/users เท่านั้น แต่หน้านั้นต้อง login ก่อน และยังไม่มีใครให้ login
// (โปรเจคที่มี SSO/LDAP ไม่เจอปัญหานี้ — บัญชีเกิดเองตอน login สำเร็จครั้งแรก)
//
// รันครั้งเดียวตอนติดตั้ง แล้วเอาบัญชีนี้ไปกด /admin/setup เพื่อรับสิทธิ์
// Administrator จากนั้นสร้างคนอื่นผ่านหน้าเว็บได้ตามปกติ
// **อย่าใส่รหัสผ่านจริงลงใน shell history ที่แชร์กัน และให้เจ้าตัวเปลี่ยนทันที**

import { generateId } from 'better-auth';
import { hashPassword } from 'better-auth/crypto';
import { prisma } from '../lib/prisma';
import { passwordSchema } from '../lib/password-policy';
import { isOrgEmail } from '../lib/org-email';

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.error('usage: npx tsx scripts/create-first-user.ts "<ชื่อ>" <email> <password>');
  process.exit(1);
}

// กฎเดียวกับทุกฟอร์มในแอป — บัญชีแรกไม่ใช่ข้อยกเว้น
const parsed = passwordSchema.safeParse(password);
if (!parsed.success) {
  console.error(`รหัสผ่านไม่ผ่านกฎ: ${parsed.error.issues[0]?.message}`);
  process.exit(1);
}

// โดเมนองค์กร (ORG_EMAIL_DOMAINS) เป็นของ SSO/LDAP — บัญชี local บนนั้น login ไม่ได้อยู่ดี
if (isOrgEmail(email)) {
  console.error(`${email} อยู่บนโดเมนองค์กร (ORG_EMAIL_DOMAINS) — บัญชี local ใช้อีเมลนอกองค์กรเท่านั้น`);
  process.exit(1);
}

// สคริปต์นี้ไว้ปลุกโปรเจคเปล่า ไม่ใช่ทางลัดสร้างผู้ใช้ทั่วไป —
// มีคนอยู่แล้วเมื่อไหร่ ให้ไปใช้ /admin/users ซึ่งมี guard และ audit log ครบ
const existing = await prisma.user.count();
if (existing > 0) {
  console.error(`มีผู้ใช้ในระบบแล้ว ${existing} คน — สร้างคนถัดไปที่ /admin/users`);
  process.exit(1);
}

// เขียนแถวเดียวกับที่ createLocalUserAction เขียน (signUpEmail ใช้ไม่ได้ —
// lib/auth.ts ตั้ง disableSignUp: true ไว้)
const userId = generateId(24);
const hashed = await hashPassword(password);
await prisma.$transaction([
  prisma.user.create({
    data: { id: userId, name, email, emailVerified: true, authType: 'local', roleId: null },
  }),
  prisma.account.create({
    // accountId ของ credential = userId (better-auth ≥ 1.7 เทียบกับ user.id ตอน login) ไม่ใช่อีเมล
    data: { id: generateId(24), accountId: userId, providerId: 'credential', userId, password: hashed },
  }),
]);

console.log(`สร้างบัญชี ${email} แล้ว — เข้าสู่ระบบ แล้วไปที่ /admin/setup เพื่อรับสิทธิ์ Administrator`);
await prisma.$disconnect();
