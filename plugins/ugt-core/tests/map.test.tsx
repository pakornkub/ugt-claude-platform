import { expect, mock, test } from 'claude-code/testing'

import { derive, parseBoard, resolvePath, rootOf, scan } from '../hooks/map/stages'

const files = (all: { [path: string]: string }) => ({
  exists: async (p: string) => p === '/p/app' || Object.keys(all).some(k => `/p/app/${k}` === p || `/p/app/${k}`.startsWith(`${p}/`)),
  read: async (p: string) => { const t = all[p.replace('/p/app/', '')]; if (t === undefined) throw new Error('ENOENT'); return t },
  list: async (p: string) => { const got = Object.keys(all).filter(k => `/p/app/${k}`.startsWith(`${p}/`)); if (!got.length) throw new Error('ENOENT'); return got.map(name => ({ name: name.split('/').pop()! })) },
})
const APP = {
  'package.json': '{"dependencies":{"next":"16","better-auth":"1"},"devDependencies":{"vitest":"4"}}',
  'CLAUDE.md': '<!-- ugt:start -->', 'prisma/schema.prisma': '', 'docs/DESIGN.md': '', Jenkinsfile: '',
  'docs/project-context/00-index.md': '', 'docs/admin-handoff.md': '', '.git/config': '[remote "origin"]',
}
const now = (v: ReturnType<typeof derive>) => v.stages.find(s => s.state === 'now')?.id

test('requirement only starts at the brief', async () => {
  const v = derive(await scan(files({ 'docs/requirements/a.md': 'x' }), '/p/app', true), {})
  expect(now(v)).toBe('brief')
  expect(v.command).toBe('/ugt-requirements')
})

test('existing code without the harness starts at setup', async () => {
  const v = derive(await scan(files({ 'package.json': '{"dependencies":{"next":"16"}}' }), '/p/app', true), {})
  expect(now(v)).toBe('setup')
  expect(v.stages[0]?.state).toBe('skip')
})

test('server steps are never green without proof, and a tick or a skip moves on', async () => {
  const f = await scan(files(APP), '/p/app', true)
  const v = derive(f, { features: 'skip' })
  expect(now(v)).toBe('server')
  expect(v.stages[5]?.kids.filter(k => k.state === 'done').length).toBe(0)
  expect(now(derive(f, { features: 'skip', server: 'skip' }))).toBe('test')
  expect(derive(f, { features: 'skip', 'server/1': 'done', 'server/2': 'skip' }).stages[5]?.kids[2]?.state).toBe('now')
  expect(v.stages[2]?.note).toBe('')
  const all = derive(f, { features: 'skip', server: 'done', test: 'done', prod: 'done' })
  expect(now(all)).toBe(undefined)
  expect(all.percent).toBe(100)
})

test('board: placeholder row is no feature, status is read by its column', () => {
  expect(parseBoard('| Feature | สถานะ |\n| --- | --- |\n| _(ยังไม่มี — รัน x)_ | |').length).toBe(0)
  const got = parseBoard('| Feature | Brief | สถานะ |\n| --- | --- | --- |\n| A | ✅ | ☐ todo |\n| B | x | ✅ done |')
  expect(got.map(g => g.state).join()).toBe('todo,done')
})

// The engine hands fs hooks a resolved path (D:\\p\\app on Windows).
const posix = (p: string) => p.replace(/\\/g, '/').replace(/^[A-Za-z]:/, '')
test('a blocked feature is never the next thing to build', async () => {
  const board = '| Feature | สถานะ |\n| --- | --- |\n| A | ⏳ blocked — x |\n| B | ☐ todo |'
  const f = await scan(files({ ...APP, 'docs/project-context/board.md': board }), '/p/app', true)
  expect(derive(f, {}).todo).toBe('สร้าง feature: B')
  expect(derive(f, { 'features/B': 'skip' }).todo).toBe('รออยู่: A')
  expect(derive(f, { 'features/A': 'skip', 'features/B': 'skip' }).stages[4]?.state).toBe('skip')
})

test('a skipped feature past the limit keeps its row', async () => {
  const board = ['| Feature | สถานะ |', '| --- | --- |', ...Array.from({ length: 12 }, (_, i) => `| F${i} | ☐ todo |`)].join('\n')
  const f = await scan(files({ ...APP, 'docs/project-context/board.md': board }), '/p/app', true)
  const s = derive(f, { 'features/F3': 'skip' }).stages[4]!
  expect(s.kids.some(k => k.id === 'features/F3')).toBe(true)
  expect(s.kids.length + s.more).toBe(12)
})

test('a worktree reads the main repo, and a sub-folder finds its project', async () => {
  const all: { [path: string]: string } = { '/p/app/.git/config': '[remote "origin"]', '/p/app/.claude/worktrees/x/.git': 'gitdir: /p/app/.git/worktrees/x', '/p/app/.claude/worktrees/x/package.json': APP['package.json'] }
  const fs = {
    exists: async (p: string) => Object.keys(all).some(k => k === p || k.startsWith(`${p}/`)),
    read: async (p: string) => { const text = all[p]; if (text === undefined) throw new Error('ENOENT'); return text },
    list: async () => [],
  }
  const f = await scan(fs, '/p/app/.claude/worktrees/x', true)
  expect([f.remote, f.base, f.name].join()).toBe('yes,/p/app,app')
  expect(await rootOf(fs, '/p/app/frontend')).toBe('/p/app')
  expect((await scan(fs, '/p/app/.claude/worktrees/x/apps/a', true)).base).toBe('/p/app/apps/a')
  expect(resolvePath('..\\x\\.', 'D:/p/app')).toBe('D:/p/x')
  expect(resolvePath('.', '/p/app')).toBe('/p/app')
  expect(resolvePath('.', 'D:\\p\\app')).toBe('D:/p/app')
  expect(resolvePath('../other', 'D:\\p\\app')).toBe('D:/p/other')
  const mono = files({ '../.git/config': '[remote "origin"]' })
  const inMono = { ...mono, exists: async (p: string) => p === '/r/.git' || p === '/r/apps/web', read: async (p: string) => { if (p === '/r/.git/config') return '[remote "origin"]'; if (p === '/r/apps/web/package.json') return APP['package.json']!; throw new Error('ENOENT') } }
  expect(await rootOf(inMono, '/r/apps/web')).toBe('/r/apps/web')
  const w = await scan(inMono, '/r/apps/web', true)
  expect([w.kind, w.remote, w.base].join()).toBe('app,yes,/r/apps/web')
})

const MATT = '<!-- ugt:start -->\n### Merging a feature branch (mattpocock)'
test('next step follows the pipeline, the board and the handoff', async () => {
  const long = 'ก'.repeat(80)
  const board = `| Feature | Brief | สถานะ |\n| --- | --- | --- |\n| ${long} | docs/requirements-brief/01-a.md | ☐ todo |\n| ${long} | | ☐ todo |`
  const get = async (extra: { [path: string]: string }) => derive(await scan(files({ ...APP, 'docs/project-context/board.md': board, ...extra }), '/p/app', true), {})
  const v = await get({})
  expect(v.command).toBe(`สร้าง feature ${long} ตาม docs/requirements-brief/01-a.md`)
  expect(new Set(v.stages[4]?.kids.map(k => k.id)).size).toBe(2)
  expect((await get({ 'CLAUDE.md': MATT, 'docs/agents/issue-tracker.md': 'x' })).command).toBe(`/grill-with-docs ${long}`)
  expect((await get({ 'CLAUDE.md': MATT })).command).toBe('/setup-matt-pocock-skills')
  const next = (line: string) => get({ '.claude/state/handoff.md': `## Next\n- ${line}` })
  expect(now(await next('Ship the setup: commit แล้ว /ugt-provision'))).toBe('server')
  expect((await next('Ship the setup: commit แล้ว /ugt-provision')).command).toBe('/ugt-help')
  for (const sent of ['admin แล้ว', 'admin/DBA แล้ว', 'admin 2026-12-21']) expect(now(await next(`Ship the setup: ส่ง docs/admin-handoff.md ให้ ${sent}`))).toBe('features')
  const sent = await scan(files({ ...APP, '.claude/state/handoff.md': '## Next\n- Ship the setup: ส่ง admin แล้ว' }), '/p/app', true)
  expect(derive(sent, { features: 'done' }).command).toBe('/ugt-provision')
  const { 'docs/project-context/00-index.md': _, ...noContext } = APP
  const c = derive(await scan(files({ ...noContext, 'docs/project-context/board.md': board }), '/p/app', true), {})
  expect(c.command).toBe('/ugt-context')
})

const PROPS = { title: 'x', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} } as const

test('the pane draws, expands, and skip is stored and undone, on every surface', async ($, on) => {
  const fs = files(APP)
  const held: { [key: string]: { value: unknown; version: number } } = {}
  on('store.get', (_, e) => { const h = held[e.key] ?? { value: undefined, version: 0 }; return e.isVersioned ? { value: h.value, version: h.version } : { value: h.value } })
  on('store.set', (_, e) => {
    const version = held[e.key]?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    held[e.key] = { value: e.value, version: version + 1 }
    return { value: e.ifVersion === undefined ? undefined : { isSet: true, version: version + 1 } }
  })
  on('command.register', () => ({ value: { command: 'ugt-map' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: '/p/app' }))
  on('fs.exists', async (_, e) => ({ value: await fs.exists(posix(e.path)) }))
  on('fs.read', async (_, e) => { try { return { value: await fs.read(posix(e.path)) } } catch { return { deny: 'ENOENT' } } })
  on('fs.list', () => ({ deny: 'ENOENT' }))
  await $.session.start({ cwd: '/p/app', surface: 'desktop', isInteractive: true })
  // A tick from another session after this one loaded must survive the presses below.
  held['marks:/p/app'] = { value: { 'server/6': 'done' }, version: 1 }
  for (const surface of ['desktop', 'terminal', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ plugin: 'ugt-core', component: 'Pane', requestId: 'ugt-map', props: PROPS, surface })
    if (!(await ui.find({ key: 'skip:server/2' }))) await ui.press({ key: 'stage:server' })
    await ui.press({ key: 'skip:server/2' })
    expect(await ui.find({ key: 'undo:server/2' })).toBeDefined()
    expect(await ui.find({ key: 'undo:server/6' })).toBeDefined()
    await ui.press({ key: 'undo:server/2' })
    expect(await ui.find({ key: 'skip:server/2' })).toBeDefined()
    await ui.unmount()
  }
})

test('for another project the button asks for a session there', async ($, on) => {
  const fs = files(APP)
  const filled: string[] = []
  const toasts: string[] = []
  on('ui.toast', (_, e) => { toasts.push(e.text); return { value: undefined } })
  mock.store(on)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.cwd', () => ({ value: 'D:\\p\\other' }))
  on('fs.exists', async (_, e) => ({ value: await fs.exists(posix(e.path)) }))
  on('fs.read', async (_, e) => { try { return { value: await fs.read(posix(e.path)) } } catch { return { deny: 'ENOENT' } } })
  on('fs.list', () => ({ deny: 'ENOENT' }))
  let box = ''
  on('prompt.read', () => ({ value: { text: box, cursor: 0 } }))
  on('prompt.fill', (_, e) => { filled.push(e.text); box = e.text; return { isFilled: true, text: e.text, cursor: e.text.length } })
  await $.command.run({ command: 'ugt-map', args: 'app', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  const ui = await $.ui.mount({ plugin: 'ugt-core', component: 'Pane', requestId: 'ugt-map', props: PROPS, surface: 'desktop' })
  await ui.press({ key: 'go' })
  const ask = 'เปิด session ใหม่ที่ D:/p/app แล้วสั่ง /ugt-help'
  await ui.press({ key: 'go' })
  expect(filled).toEqual([ask, ask])
  // The person's own draft is never touched.
  box = 'ร่างของฉัน'
  await ui.press({ key: 'go' })
  expect(filled.length).toBe(2)
  expect(toasts.join()).toContain(ask)
  await ui.unmount()
})
