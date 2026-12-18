// kit: ugt-nextjs-platform 4.110.0 · ugt-nextjs-auth-setup/lib/permissions-sync.ts
// kit-hash: 3f7746f7e3bd
import { generateId } from 'better-auth';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ALL_PERMISSIONS } from '@/lib/permissions';

// Same name admin-setup.ts gives the bootstrap role.
const ADMINISTRATOR_ROLE = 'Administrator';

/**
 * Upsert every entry in ALL_PERMISSIONS into the Permission table.
 * Safe to call on every request (see references/rbac.md "Adding permissions
 * after bootstrap") — only inserts new keys / updates label+group on existing
 * ones. Never deletes a permission that was removed from the constant; that
 * needs a manual decision (see rbac.md pitfalls — renaming a key is not the
 * same as removing one).
 *
 * Then grants every permission to the Administrator role (`isSystem = true`
 * and name "Administrator", as created by admin-setup) — per rbac.md it always
 * holds every key, so a key added after bootstrap must reach it without a
 * manual role edit. Any other system role someone adds keeps the permissions it
 * was given: it is never raised to "everything" on a restart.
 *
 * Call from the (admin) layout so new permissions apply the moment anyone
 * navigates to an admin page — no manual migration step.
 */
export async function syncPermissionsIfNeeded(): Promise<void> {
  await prisma.$transaction(
    ALL_PERMISSIONS.map((p) =>
      prisma.permission.upsert({
        where: { key: p.key },
        update: { label: p.label, group: p.group },
        create: { id: generateId(24), ...p },
      })
    )
  );
  await grantAllToAdministrator();
}

/**
 * Insert only the missing rolePermission rows of the Administrator role — `createMany({ skipDuplicates })`
 * is not supported on SQL Server. Two first requests racing can both try the
 * same row; the loser's unique violation (P2002) is harmless and swallowed.
 */
async function grantAllToAdministrator(): Promise<void> {
  const [roles, permissions] = await Promise.all([
    prisma.role.findMany({ where: { isSystem: true, name: ADMINISTRATOR_ROLE }, select: { id: true } }),
    prisma.permission.findMany({ select: { id: true } }),
  ]);
  if (roles.length === 0) return;

  const existing = await prisma.rolePermission.findMany({
    where: { roleId: { in: roles.map((r) => r.id) } },
    select: { roleId: true, permissionId: true },
  });
  const have = new Set(existing.map((rp) => `${rp.roleId}|${rp.permissionId}`));
  const missing = roles.flatMap((r) =>
    permissions
      .filter((p) => !have.has(`${r.id}|${p.id}`))
      .map((p) => ({ roleId: r.id, permissionId: p.id }))
  );
  if (missing.length === 0) return;

  try {
    await prisma.rolePermission.createMany({ data: missing });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) {
      throw error;
    }
  }
}

// A failed sync is remembered this long before the next read tries again, so a
// persistent failure (e.g. a DB login that cannot write RolePermission) does not
// re-run the whole sync on every guard and action.
const RETRY_AFTER_MS = 30_000;

let syncOnce: Promise<void> | null = null;
let failedAt = 0;

/**
 * Run `syncPermissionsIfNeeded()` once per process. Awaited by
 * `getUserPermissions`, so every permission read — page guards, Server Actions,
 * Route Handlers — sees new keys already granted to system roles. The layout's
 * own sync call cannot guarantee that: Next renders layout and page
 * concurrently, client navigation skips the layout, and actions/routes never
 * render it. A failed sync is retried after RETRY_AFTER_MS (the error still
 * propagates — `getUserPermissions` is the one that decides to carry on).
 */
export function ensurePermissionsSynced(): Promise<void> {
  if (failedAt && Date.now() - failedAt >= RETRY_AFTER_MS) {
    syncOnce = null;
    failedAt = 0;
  }
  syncOnce ??= syncPermissionsIfNeeded().catch((error: unknown) => {
    failedAt = Date.now();
    throw error;
  });
  return syncOnce;
}

/** Test hook — forget that the sync ran. */
export function resetPermissionsSyncForTests(): void {
  syncOnce = null;
  failedAt = 0;
}
