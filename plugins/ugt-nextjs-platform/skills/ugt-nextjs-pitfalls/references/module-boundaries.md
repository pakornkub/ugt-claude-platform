# Module boundaries — `'use server'` and `'use client'`

What a directive at the top of a file really does to its exports and imports —
the checks that `tsc`, `eslint` and `vitest` never run.

## 1. Every export of a `'use server'` file is a public endpoint — `_name` is not "internal"

**Symptom.** An internal batch writer (`_runAnnualQuotaBatch`,
`_runCarryForwardCutoff`) exported from a `'use server'` file so a cron route
could import it — anyone with a session cookie (or none) could trigger it,
because it had no permission check. Found in an audit, not by a user. The same
audit found 14 exported read actions with no session check at all.
**Root cause.** Next.js turns **every** export of a `'use server'` module into a
Server Action reachable by a client POST. A leading underscore, a "private"
JSDoc or the fact that only a route imports it changes nothing. (Auth-setup
`auth-flows.md` already covers the sibling rule that such files may only export
async functions, and `form-validation.md` says an action is a public endpoint —
this is the consequence for functions that were never meant to be actions.)
**Fix.**

- A writer that has no guard of its own lives in `lib/services/*` (no
  `'use server'`). The cron route and the guarded action both import from
  there; the action adds session → permission → audit around it.
- Every exported **read** action calls `requireSession()` (at least) before
  touching the DB — reads leak data too.
- Pin it with tests: one that reads the actions file and asserts the internal
  names are not exported, one that runs every read action with a null session
  and a prisma mock that throws on any access.

```ts
// lib/actions/leave-balance.ts  ('use server')  → only guarded exports
// lib/services/leave-quota-batch.ts (no directive) → runAnnualQuotaBatchUnchecked
it('lib/actions/leave-balance.ts exports no unchecked batch writer', () => {
  const src = readFileSync('lib/actions/leave-balance.ts', 'utf8');
  expect(src).toMatch(/^'use server'/);
  expect(src).not.toMatch(/export\s+(async\s+)?function\s+(_run|\w+Unchecked)/);
});
```

**Origin.** ugt-hrms · 2026-11-22

## 2. A client file imports a "pure" constant whose imports reach Prisma — only `next build` fails

**Symptom.** `next build` (Jenkins) fails with `Module not found: Can't resolve
'net'` / `'tls'` inside `tedious`, trace `some-history.tsx [Client Component
Browser] → lib/services/report-rows.ts → … → lib/prisma.ts`. `tsc`, `eslint`
and `vitest` all pass, so nobody sees it before the merge — and in a git
worktree `next build` often can't run at all (Turbopack won't follow a
junctioned `node_modules`), so the first build that tries is the shared one.
**Root cause.** A `'use client'` component imported a constant from a file whose
header said "pure", but whose own imports led — three files down — to
`lib/prisma.ts`. The bundler follows every value import of a client file into
the browser bundle; Prisma's MSSQL driver needs Node's `net`/`tls`. Type checks
and unit tests never bundle for the browser.
**Fix.**

- Constants/types shared by client and server live in a `lib/<name>.ts` with
  **no** server imports; the service re-exports them for its old callers.
- `'use client'` files (and any `lib/*` a client file imports) never import from
  `lib/services/*` — "pure" in a header comment proves nothing about the chain.
- Pin it with a test that walks value imports from every client file (skipping
  `import type`, stopping at `'use server'` files — the client gets an RPC
  reference, not the module) and fails with the chain. This is what replaces the
  build check where `next build` can't run:

```ts
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// A 'use client' file whose imports reach lib/prisma.ts breaks `next build` only
// (tsc / eslint / vitest pass). Walks value imports from every client file; a 'use server'
// file is a boundary (the client gets an RPC reference, not the module).
const root = process.cwd();
const prismaFile = path.join(root, 'lib', 'prisma.ts');
const read = (f: string) => fs.readFileSync(f, 'utf8');

function resolveImport(spec: string, from: string): string | null {
  let base: string;
  if (spec.startsWith('@/')) base = path.join(root, spec.slice(2));
  else if (spec.startsWith('.')) base = path.resolve(path.dirname(from), spec);
  else return null;
  for (const ext of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
    const p = base + ext;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  return null;
}

function valueImports(file: string): string[] {
  const src = read(file);
  const specs = [
    ...[...src.matchAll(/^\s*(?:import|export)\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]/gm)]
      .filter((m) => !m[1])
      .map((m) => m[2]),
    ...[...src.matchAll(/^\s*import\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]),
  ];
  return specs.flatMap((s) => resolveImport(s, file) ?? []);
}

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : sourceFiles(p);
    return /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [p] : [];
  });
}

// the directive may sit below comments — kit files start with a `// kit:` stamp
const directive = (f: string) =>
  /^(?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/))*\s*['"](use client|use server)['"]/.exec(read(f))?.[1];
const isClient = (f: string) => directive(f) === 'use client';
const isServerActions = (f: string) => directive(f) === 'use server';

function chainToPrisma(start: string): string[] | null {
  const prev = new Map<string, string | null>([[start, null]]);
  const queue = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === prismaFile) {
      const chain: string[] = [];
      for (let c: string | null | undefined = cur; c; c = prev.get(c))
        chain.unshift(path.relative(root, c));
      return chain;
    }
    if (cur !== start && isServerActions(cur)) continue;
    for (const next of valueImports(cur)) {
      if (!prev.has(next)) {
        prev.set(next, cur);
        queue.push(next);
      }
    }
  }
  return null;
}

describe('client bundle never imports Prisma', () => {
  it('no client file reaches lib/prisma.ts', () => {
    const files = ['app', 'components', 'hooks', 'lib'].flatMap((d) =>
      sourceFiles(path.join(root, d))
    );
    const chains = files.filter(isClient).flatMap((f) => chainToPrisma(f)?.join(' -> ') ?? []);
    expect(chains).toEqual([]);
  });
});
```

**Origin.** ugt-hrms · 2026-12-03
