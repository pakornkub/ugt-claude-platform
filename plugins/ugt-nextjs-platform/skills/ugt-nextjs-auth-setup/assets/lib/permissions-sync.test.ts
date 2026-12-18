// kit: ugt-nextjs-platform 4.110.0 · ugt-nextjs-auth-setup/lib/permissions-sync.test.ts
// kit-hash: 0dcd05a266f2
// installed by ugt-nextjs-auth-setup alongside lib/permissions-sync.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = {
  permission: { upsert: vi.fn(), findMany: vi.fn() },
  role: { findMany: vi.fn() },
  rolePermission: { findMany: vi.fn(), createMany: vi.fn() },
  $transaction: vi.fn(),
};
vi.mock('@/lib/prisma', () => ({ prisma: db }));

const { syncPermissionsIfNeeded, ensurePermissionsSynced, resetPermissionsSyncForTests } = await import('./permissions-sync');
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

  it('attaches only the missing permissions to the Administrator role', async () => {
    db.role.findMany.mockResolvedValue([{ id: 'admin' }]);
    db.rolePermission.findMany.mockResolvedValue([{ roleId: 'admin', permissionId: 'p1' }]);
    await syncPermissionsIfNeeded();
    expect(db.role.findMany).toHaveBeenCalledWith({
      where: { isSystem: true, name: 'Administrator' },
      select: { id: true },
    });
    expect(db.rolePermission.createMany).toHaveBeenCalledWith({
      data: [
        { roleId: 'admin', permissionId: 'p2' },
      ],
    });
  });

  it('writes nothing when the Administrator already has every permission', async () => {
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

describe('ensurePermissionsSynced', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetPermissionsSyncForTests();
    db.$transaction.mockResolvedValue([]);
    db.permission.findMany.mockResolvedValue([]);
    db.role.findMany.mockResolvedValue([]);
  });

  it('runs the sync once per process however many callers', async () => {
    await Promise.all([ensurePermissionsSynced(), ensurePermissionsSynced()]);
    await ensurePermissionsSynced();
    expect(db.$transaction).toHaveBeenCalledTimes(1);
  });

  it('does not re-run a failed sync on every call, only after 30 s', async () => {
    vi.useFakeTimers();
    try {
      db.$transaction.mockRejectedValueOnce(new Error('db down'));
      await expect(ensurePermissionsSynced()).rejects.toThrow('db down');
      await expect(ensurePermissionsSynced()).rejects.toThrow('db down');
      expect(db.$transaction).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(30_000);
      await expect(ensurePermissionsSynced()).resolves.toBeUndefined();
      expect(db.$transaction).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});
