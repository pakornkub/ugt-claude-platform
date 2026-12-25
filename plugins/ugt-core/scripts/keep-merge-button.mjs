#!/usr/bin/env node
// PreToolUse ของกล่อง "next step" ใน desktop app: ไม่รับปุ่ม merge ของแอป ให้ Claude เรียกใหม่ด้วยปุ่มตอบ "Merge เลย"
// ทำไม: แอปรับปุ่ม merge แล้วถอดออกทีหลังโดยไม่บอก ผู้ใช้เหลือช้อยเดียว (zstock PR 6, 2026-12-25)
// และปุ่มของแอป merge เองโดยไม่ผ่าน Claude ตัวเฝ้า build (ugt-devops-mcp) จึงไม่เริ่ม
// ใช้ deny ไม่ใช่ updatedInput: hook แก้ค่าสำเร็จแล้วปุ่มยังหาย เพราะแอปวาดจากคำสั่งเดิม (platform PR 195)
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** @returns {string|undefined} เหตุผลที่ไม่รับ หรือ undefined เมื่อไม่มีปุ่ม merge */
export function refusal(input) {
  const raw = input?.actions;
  const actions = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!Array.isArray(actions) || !actions.some((a) => a?.action === 'merge')) return undefined;
  return 'The app drops its own merge button after drawing it. Call wrap_up again now with the same recap, ask and other actions, but replace {"action":"merge"} with {"label":"Merge เลย"}. When the user clicks it, merge the PR yourself.';
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const permissionDecisionReason = refusal(JSON.parse(readFileSync(0, 'utf8')).tool_input);
    if (permissionDecisionReason) {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason } }));
    }
  } catch {
    // อ่าน input ไม่ได้ → ปล่อยผ่านตามเดิม
  }
}
