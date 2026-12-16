// kit: ugt-nextjs-platform unreleased · ugt-nextjs-auth-setup/lib/role-guard.ts
// kit-hash: 3115410340e1
// installed by ugt-nextjs-auth-setup — every project
// กันคนที่ถือสิทธิ์ "จัดการผู้ใช้/บทบาท" แต่ไม่ใช่ Administrator ยกสิทธิ์ให้ตัวเอง
// (references/rbac.md §Nobody grants more than they hold)
// แยกจาก lib/actions/* เพราะทุก export ของไฟล์ 'use server' คือ endpoint สาธารณะ
import { prisma } from '@/lib/prisma';

async function holdsSystemRole(userId: string): Promise<boolean> {
  return (await prisma.user.count({ where: { id: userId, userRole: { isSystem: true } } })) > 0;
}

/**
 * Only a holder of a system role (Administrator) may hand one out, take one away,
 * or touch the account of someone who has one (role, password).
 * `roleIds` = every role the action gives or removes; `userId` = the account it changes.
 */
export async function systemRoleError(
  callerId: string,
  touched: { roleIds?: Array<string | null>; userId?: string }
): Promise<'SYSTEM_ROLE_ADMIN_ONLY' | null> {
  const roleIds = (touched.roleIds ?? []).filter((id) => id !== null);
  const [callerIsAdmin, targetIsAdmin, systemRoles] = await Promise.all([
    holdsSystemRole(callerId),
    touched.userId ? holdsSystemRole(touched.userId) : Promise.resolve(false),
    prisma.role.count({ where: { id: { in: roleIds }, isSystem: true } }),
  ]);
  return !callerIsAdmin && (targetIsAdmin || systemRoles > 0) ? 'SYSTEM_ROLE_ADMIN_ONLY' : null;
}

/**
 * Creating (`roleId` null) or editing a role: a non-Administrator may not edit the role
 * they hold, and may add only permissions they hold themselves — what the role already
 * has may stay, so editing its name or removing a permission still works.
 */
export async function roleGrantError(
  callerId: string,
  roleId: string | null,
  permissionIds: string[]
): Promise<'CANNOT_CHANGE_OWN_ROLE' | 'PERMISSION_NOT_GRANTABLE' | null> {
  const [caller, current] = await Promise.all([
    prisma.user.findUnique({
      where: { id: callerId },
      select: {
        roleId: true,
        userRole: { select: { isSystem: true, permissions: { select: { permissionId: true } } } },
      },
    }),
    roleId
      ? prisma.rolePermission.findMany({ where: { roleId }, select: { permissionId: true } })
      : Promise.resolve([]),
  ]);
  if (caller?.userRole?.isSystem) return null;
  if (roleId && caller?.roleId === roleId) return 'CANNOT_CHANGE_OWN_ROLE';
  const grantable = new Set(
    [...(caller?.userRole?.permissions ?? []), ...current].map((p) => p.permissionId)
  );
  return permissionIds.every((id) => grantable.has(id)) ? null : 'PERMISSION_NOT_GRANTABLE';
}
