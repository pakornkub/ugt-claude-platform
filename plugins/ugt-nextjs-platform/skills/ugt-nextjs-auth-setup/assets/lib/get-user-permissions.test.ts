// kit: ugt-nextjs-platform unreleased · ugt-nextjs-auth-setup/lib/get-user-permissions.test.ts
// kit-hash: c820b6462efe
// installed by ugt-nextjs-auth-setup alongside lib/get-user-permissions.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = { user: { findUnique: vi.fn() } };
const sync = vi.fn();
vi.mock('@/lib/prisma', () => ({ prisma: db }));
vi.mock('@/lib/permissions-sync', () => ({ ensurePermissionsSynced: sync }));

const { getUserPermissions } = await import('./get-user-permissions');

const stored = { userRole: { permissions: [{ permission: { key: 'user.read' } }] } };

describe('getUserPermissions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.user.findUnique.mockResolvedValue(stored);
  });

  it('waits for the sync before it reads the user', async () => {
    let finishSync: () => void = () => undefined;
    sync.mockReturnValue(new Promise<void>((resolve) => { finishSync = resolve; }));
    const pending = getUserPermissions('u1');
    await Promise.resolve();
    expect(db.user.findUnique).not.toHaveBeenCalled();
    finishSync();
    await expect(pending).resolves.toEqual(['user.read']);
  });

  it('still returns the stored permissions when the sync fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    sync.mockRejectedValue(new Error('db down'));
    await expect(getUserPermissions('u1')).resolves.toEqual(['user.read']);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('returns an empty list for a user with no role', async () => {
    sync.mockResolvedValue(undefined);
    db.user.findUnique.mockResolvedValue({ userRole: null });
    await expect(getUserPermissions('u1')).resolves.toEqual([]);
  });
});
