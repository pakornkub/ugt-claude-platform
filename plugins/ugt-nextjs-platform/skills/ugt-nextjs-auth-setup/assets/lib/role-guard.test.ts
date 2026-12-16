// kit: ugt-nextjs-platform unreleased · ugt-nextjs-auth-setup/lib/role-guard.test.ts
// kit-hash: 3337b2c8e601
// installed by ugt-nextjs-auth-setup alongside lib/role-guard.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

// admin ถือ role ระบบ · mgr ถือ role "ผู้จัดการผู้ใช้" (สิทธิ์ p1, p2) · none ไม่มี role
const roles: Record<string, { isSystem: boolean; permissionIds: string[] }> = {
  'r-admin': { isSystem: true, permissionIds: ['p1', 'p2', 'p3'] },
  'r-mgr': { isSystem: false, permissionIds: ['p1', 'p2'] },
  'r-hr': { isSystem: false, permissionIds: ['p3'] },
};
const users: Record<string, string | null> = { admin: 'r-admin', mgr: 'r-mgr', none: null };

const db = {
  user: { count: vi.fn(), findUnique: vi.fn() },
  role: { count: vi.fn() },
  rolePermission: { findMany: vi.fn() },
};
vi.mock('@/lib/prisma', () => ({ prisma: db }));

const { roleGrantError, systemRoleError } = await import('./role-guard');

const rows = (roleId: string) => roles[roleId].permissionIds.map((permissionId) => ({ permissionId }));

beforeEach(() => {
  db.user.count.mockImplementation(async ({ where }) => {
    const roleId = users[where.id];
    return roleId && roles[roleId].isSystem === where.userRole.isSystem ? 1 : 0;
  });
  db.user.findUnique.mockImplementation(async ({ where }) => {
    const roleId = users[where.id];
    return {
      roleId,
      userRole: roleId ? { isSystem: roles[roleId].isSystem, permissions: rows(roleId) } : null,
    };
  });
  db.role.count.mockImplementation(
    async ({ where }) => where.id.in.filter((id: string) => roles[id]?.isSystem === where.isSystem).length
  );
  db.rolePermission.findMany.mockImplementation(async ({ where }) => rows(where.roleId));
});

describe('systemRoleError', () => {
  it('blocks a non-admin from handing out or taking away a system role', async () => {
    expect(await systemRoleError('mgr', { roleIds: ['r-admin'] })).toBe('SYSTEM_ROLE_ADMIN_ONLY');
    expect(await systemRoleError('mgr', { roleIds: ['r-hr', 'r-admin'] })).toBe('SYSTEM_ROLE_ADMIN_ONLY');
  });

  it('blocks a non-admin from touching an Administrator account', async () => {
    expect(await systemRoleError('mgr', { userId: 'admin', roleIds: [null] })).toBe('SYSTEM_ROLE_ADMIN_ONLY');
  });

  it('lets a non-admin manage ordinary users and roles', async () => {
    expect(await systemRoleError('mgr', { userId: 'none', roleIds: ['r-hr'] })).toBeNull();
  });

  it('lets an Administrator do all of it', async () => {
    expect(await systemRoleError('admin', { userId: 'admin', roleIds: ['r-admin'] })).toBeNull();
  });
});

describe('roleGrantError', () => {
  it('blocks granting a permission the caller does not hold', async () => {
    expect(await roleGrantError('mgr', null, ['p1', 'p3'])).toBe('PERMISSION_NOT_GRANTABLE');
    expect(await roleGrantError('none', null, ['p1'])).toBe('PERMISSION_NOT_GRANTABLE');
  });

  it('blocks editing the role the caller holds, even without adding anything', async () => {
    expect(await roleGrantError('mgr', 'r-mgr', ['p1'])).toBe('CANNOT_CHANGE_OWN_ROLE');
  });

  it('keeps what the role already has, and adds what the caller holds', async () => {
    expect(await roleGrantError('mgr', 'r-hr', ['p3', 'p1'])).toBeNull();
    expect(await roleGrantError('mgr', 'r-hr', [])).toBeNull();
  });

  it('lets an Administrator grant anything', async () => {
    expect(await roleGrantError('admin', null, ['p1', 'p3'])).toBeNull();
  });
});
