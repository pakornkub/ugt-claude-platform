// kit: ugt-nextjs-platform unreleased · ugt-nextjs-design-setup/components/destructive-actions-confirm.test.ts
// kit-hash: 70932f3d13e7
// source: ugt-hrms components/__tests__/destructive-actions-confirm.test.ts (hrms DESIGN §10 2026-12-05)
// installed by ugt-nextjs-design-setup alongside ui/confirm-action-dialog.tsx
//
// Every delete / withdraw / cancel — including approving someone's cancellation request — can't
// be undone, so it goes through `ConfirmActionDialog` before it reaches the server.
// ponytail: file-level source scan — a component that imports a destructive Server Action (or
// fires a DELETE request) must render `ConfirmActionDialog`. It cannot prove every path inside the
// file is gated; it stops a new screen shipping without one.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOTS = ['app', 'components', 'hooks'];
/** Action names that read as destructive — add the project's own verbs. `resetPassword*` (the auth kit's reset form) is not. */
const DESTRUCTIVE = /^(delete|cancel|remove|withdraw|reset(?!Password)|revoke|purge)\w*|^approve\w*Cancel\w*/;
/**
 * Files confirmed by another dialog that already says what happens and needs a click to go —
 * path → why. A `ReasonDialog` (required reason) counts; a plain toast does not.
 * A hook in `hooks/` that wraps the action renders no JSX, so it always shows up here — list it
 * with the component that confirms ('hooks/use-delete-x.ts': 'confirmed in components/x-table.tsx').
 */
const ALLOWED: Record<string, string> = {};

function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sourceFiles(path);
    return /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path) ? [path] : [];
  });
}

/** Names imported from `@/lib/actions/*` that read as destructive. */
function destructiveImports(src: string): string[] {
  const names: string[] = [];
  for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*'@\/lib\/actions\/[^']+'/g)) {
    for (const raw of m[1].split(',')) {
      const name = raw
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)[0];
      if (DESTRUCTIVE.test(name)) names.push(name);
    }
  }
  return names;
}

describe('destructive actions go through ConfirmActionDialog', () => {
  it('every component that can delete/cancel renders ConfirmActionDialog', () => {
    const offenders = ROOTS.flatMap(sourceFiles)
      .map((path) => relative(process.cwd(), path).replaceAll('\\', '/'))
      .filter((path) => !(path in ALLOWED))
      .flatMap((path) => {
        const src = readFileSync(path, 'utf8');
        const hits = destructiveImports(src);
        if (/method:\s*'DELETE'/.test(src)) hits.push('fetch DELETE');
        return hits.length > 0 && !src.includes('<ConfirmActionDialog')
          ? [`${path}: ${hits.join(', ')}`]
          : [];
      });
    expect(offenders).toEqual([]);
  });
});
