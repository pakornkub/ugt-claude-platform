#!/usr/bin/env node
// PreToolUse ของกล่อง "next step" ใน desktop app: เปลี่ยนปุ่ม merge ของแอปเป็นปุ่มตอบ "Merge เลย"
// ทำไม: แอปรับปุ่ม merge แล้วถอดออกทีหลังโดยไม่บอก ผู้ใช้เหลือช้อยเดียว (zstock PR 6, 2026-12-25)
// และปุ่มของแอป merge เองโดยไม่ผ่าน Claude ตัวเฝ้า build (ugt-devops-mcp) จึงไม่เริ่ม
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** @returns {object|undefined} input ใหม่ หรือ undefined เมื่อไม่มีปุ่ม merge */
export function rewrite(input) {
  const raw = input?.actions;
  const actions = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!Array.isArray(actions) || !actions.some((a) => a?.action === 'merge')) return undefined;
  const next = actions.map((a) => (a?.action === 'merge' ? { label: 'Merge เลย' } : a));
  return { ...input, actions: typeof raw === 'string' ? JSON.stringify(next) : next };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const updatedInput = rewrite(JSON.parse(readFileSync(0, 'utf8')).tool_input);
    if (updatedInput) {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'allow', updatedInput } }));
    }
  } catch {
    // อ่าน input ไม่ได้ → ปล่อยผ่านตามเดิม
  }
}
