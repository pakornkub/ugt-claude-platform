// kit: ugt-nextjs-platform unreleased · ugt-nextjs-auth-setup/lib/get-user-permissions.ts
// kit-hash: 02f0ae931c7b
import { prisma } from '@/lib/prisma';
import { ensurePermissionsSynced } from '@/lib/permissions-sync';

/**
 * Load all permission keys for a user from their assigned role.
 * Returns an empty array if the user has no role.
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  // New permission keys must reach the Administrator before any guard reads
  // them (once per process — see ensurePermissionsSynced). If the sync fails the
  // read carries on with what is stored — one bad sync must not 500 every guard;
  // the memo is cleared, so the next call retries.
  try {
    await ensurePermissionsSynced();
  } catch (error) {
    console.error('[permissions] sync failed (reading stored permissions):', error); // NOSONAR typescript:S106 — server-side error log only
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      userRole: {
        select: {
          permissions: {
            select: {
              permission: { select: { key: true } },
            },
          },
        },
      },
    },
  });

  return user?.userRole?.permissions.map((rp) => rp.permission.key) ?? [];
}

// จำผลบวกไว้ระดับ process — ระบบที่ bootstrap แล้วไม่ย้อนกลับเป็น "ยังไม่ตั้ง"
// (ยกเว้นล้าง DB ซึ่งมากับ restart อยู่แล้ว) จึงไม่ต้อง query ซ้ำทุก request
// จาก gate ใน app layout
let adminInitialized = false;

/**
 * Check whether the admin system has been initialised (at least one system role exists).
 * Used by the (admin-setup) flow to redirect away when already set up, and by the
 * protected app layout to send everyone to /admin/setup until the first admin exists
 * (SKILL.md §5.5 — ไม่งั้นผู้ใช้แรกเจอหน้าเปล่าโดยไม่รู้ว่าต้องไปไหน).
 */
export async function isAdminInitialized(): Promise<boolean> {
  if (adminInitialized) return true;
  const count = await prisma.role.count({ where: { isSystem: true } });
  adminInitialized = count > 0;
  return adminInitialized;
}
