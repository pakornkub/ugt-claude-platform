// kit: ugt-nextjs-platform unreleased · ugt-nextjs-auth-setup/lib/permissions-sync.test.ts
// kit-hash: 1202571e563e
// installed by ugt-nextjs-auth-setup alongside lib/permissions-sync.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = {
  permission: { upsert: vi.fn(), findMany: vi.fn() },
  role: { findMany: vi.fn() },
  rolePermission: { findMany: vi.fn(), createMany: vi.fn() },
  $transaction: vi.fn(),
};
vi.mock('@/lib/prisma', () => ({ prisma: db }));

const { syncPermissionsIfNeeded } = await import('./permissions-sync');
const { ALL_PERMISSIONS } = await import('./permissions');

describe('syncPermissionsIfNeeded', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.$transaction.mockResolvedValue([]);
    db.permission.findMany.mockResolvedValue([{ id: 'p1' }, { id: 'p2' }]);
    db.rolePermission.createMany.mockResolvedValue({ count: 0 });
  });

  it('upserts every permission in ALL_PERMISSIONS', async () => {
    db.role.findMany.mockResolvedValue([]);
    db.rolePermission.findMany.mockResolvedValue([]);
    await syncPermissionsIfNeeded();
    expect(db.permission.upsert).toHaveBeenCalledTimes(ALL_PERMISSIONS.length);
  });

  it('attaches only the missing permissions to every system role', async () => {
    db.role.findMany.mockResolvedValue([{ id: 'admin' }, { id: 'sys2' }]);
    db.rolePermission.findMany.mockResolvedValue([{ roleId: 'admin', permissionId: 'p1' }]);
    await syncPermissionsIfNeeded();
    expect(db.role.findMany).toHaveBeenCalledWith({
      where: { isSystem: true },
      select: { id: true },
    });
    expect(db.rolePermission.createMany).toHaveBeenCalledWith({
      data: [
        { roleId: 'admin', permissionId: 'p2' },
        { roleId: 'sys2', permissionId: 'p1' },
        { roleId: 'sys2', permissionId: 'p2' },
      ],
    });
  });

  it('writes nothing when every system role already has every permission', async () => {
    db.role.findMany.mockResolvedValue([{ id: 'admin' }]);
    db.rolePermission.findMany.mockResolvedValue([
      { roleId: 'admin', permissionId: 'p1' },
      { roleId: 'admin', permissionId: 'p2' },
    ]);
    await syncPermissionsIfNeeded();
    expect(db.rolePermission.createMany).not.toHaveBeenCalled();
  });

  it('swallows a unique violation from a concurrent first request', async () => {
    const { Prisma } = await import('@prisma/client');
    db.role.findMany.mockResolvedValue([{ id: 'admin' }]);
    db.rolePermission.findMany.mockResolvedValue([]);
    db.rolePermission.createMany.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' })
    );
    await expect(syncPermissionsIfNeeded()).resolves.toBeUndefined();
  });

  it('rethrows any other error', async () => {
    db.role.findMany.mockResolvedValue([{ id: 'admin' }]);
    db.rolePermission.findMany.mockResolvedValue([]);
    db.rolePermission.createMany.mockRejectedValue(new Error('db down'));
    await expect(syncPermissionsIfNeeded()).rejects.toThrow('db down');
  });
});
