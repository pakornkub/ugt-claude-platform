// node --test hooks/map/stages.test.mjs   (Node 22.18+ reads .ts directly)
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { derive, parseDeploy, scan } from './stages.ts'

const ROOT = 'D:/p/my-app'
const base = {
  '.git/config': '[remote "origin"]', 'package.json': '{"dependencies":{"next":"16","vitest":"4","better-auth":"1"}}',
  'CLAUDE.md': '<!-- ugt:start -->', 'prisma/schema.prisma': '', 'docs/DESIGN.md': '', Jenkinsfile: '',
  'docs/project-context/00-index.md': '', 'docs/requirements-brief/00-overview.md': '',
  'docs/project-context/board.md': '| Feature | สถานะ |\n| --- | --- |\n| คำขอ | ✅ |\n',
}
const view = async (status, { marks = {}, files = {} } = {}) => {
  const all = { ...base, ...files, ...(status === undefined ? {} : { 'docs/project-context/deploy-status.json': typeof status === 'string' ? status : JSON.stringify(status) }) }
  const paths = Object.keys(all).map(p => `${ROOT}/${p}`)
  const fs = {
    exists: async p => p === ROOT || paths.some(x => x === p || x.startsWith(`${p}/`)),
    read: async p => { const k = p.slice(ROOT.length + 1); if (!(k in all) || !p.startsWith(ROOT)) throw new Error('ENOENT'); return all[k] },
    list: async () => [],
  }
  const v = derive(await scan(fs, ROOT, true), marks)
  const of = id => v.stages.find(s => s.id === id)
  return { ...v, of, states: id => of(id).kids.map(k => k.state).join(' '), now: v.stages.find(s => s.state === 'now')?.id }
}
const server = (step, noDev = false) => ({ server: { step, noDev, date: '2026-12-30' } })

test('no record, a broken file or wrong types → the person ticks, as before', async () => {
  for (const status of [undefined, '{', '[]', 'null', '{"server":{"step":"9"},"test":"x","backup":[]}', '{"server":{"step":99}}']) {
    const v = await view(status)
    assert.equal(v.states('server'), 'now unknown unknown unknown unknown unknown unknown', String(status))
    assert.ok(v.of('server').kids.every(k => k.canMark))
    assert.equal(v.states('test'), 'unknown unknown unknown')
  }
})

test('provision at step 6 → 1-5 done, the map points at nginx', async () => {
  const v = await view(server(6))
  assert.equal(v.states('server'), 'done done done done done now unknown')
  assert.equal(v.todo, 'วาง nginx')
  assert.equal(v.command, '/ugt-provision')
})

test('step 8 closes the server stage, step 9 proves neither the dev test nor a green prod', async () => {
  assert.equal((await view(server(8))).now, 'test')
  const v = await view(server(9))
  assert.equal(v.of('server').state, 'done')
  assert.equal(v.states('test'), 'now unknown unknown')
  assert.equal(v.states('prod'), 'unknown unknown')
})

test('system-test results: pass, fail and a module that is not installed', async () => {
  const t = (login, data, files) => ({ ...server(8), test: { login, data, files, date: '2026-12-30' } })
  const failed = await view(t('pass', 'fail', 'skip'))
  assert.equal(failed.states('test'), 'done now skip')
  assert.equal(failed.of('test').kids[1].note, 'ไม่ผ่าน 2026-12-30')
  assert.equal(failed.command, '/ugt-nextjs-system-test')
  const passed = await view(t('pass', 'pass', 'skip'))
  assert.equal(passed.of('test').state, 'done')
  assert.equal(passed.now, 'prod')
})

test('everything recorded → 100% with no tick', async () => {
  const v = await view({ ...server(10), test: { login: 'pass', data: 'pass', files: 'pass', date: '2026-12-30' }, backup: { date: '2026-12-31' } })
  assert.equal(v.percent, 100)
  assert.equal(v.where, 'เสร็จแล้ว')
})

test('no dev → Build dev and the dev test skip themselves', async () => {
  const v = await view(server(9, true))
  assert.equal(v.of('server').state, 'done')
  assert.equal(v.of('server').kids[6].state, 'skip')
  assert.equal(v.of('test').state, 'skip')
  assert.equal(v.todo, 'Build prod')
})

test('a tick still works, and offers no undo once a file proves the same thing', async () => {
  const marks = { 'server/6': 'done' }
  const ticked = (await view(server(6), { marks })).of('server').kids[5]
  assert.deepEqual([ticked.state, ticked.note, ticked.isMarked], ['done', 'ติ๊กเอง', true])
  assert.equal((await view(server(7), { marks })).of('server').kids[5].isMarked, false)
})

test('a failed test beats an old "done" tick on its row and on the stage; skip still works', async () => {
  const status = { ...server(8), test: { login: 'pass', data: 'fail', files: 'pass', date: '2026-12-30' } }
  const v = await view(status, { marks: { 'test/2': 'done', test: 'done' } })
  assert.equal(v.states('test'), 'done now done')
  assert.equal(v.now, 'test')
  assert.equal((await view(status, { marks: { 'test/2': 'skip' } })).of('test').state, 'done')
})

test('a line that could not be tried on dev → the person may tick it', async () => {
  const status = { ...server(8), test: { login: 'blocked', data: 'pass', files: 'pass', date: '2026-12-30' } }
  const row = (await view(status)).of('test').kids[0]
  assert.deepEqual([row.canMark, row.note], [true, 'มีข้อที่ทดสอบไม่ได้ 2026-12-30'])
  assert.equal((await view(status, { marks: { 'test/1': 'done' } })).of('test').state, 'done')
})

test('setup not merged yet → provision steps do not hide it; a green dev build does', async () => {
  const files = { '.claude/state/handoff.md': '## Next\n- Ship the setup: PR into develop, then /ugt-provision\n' }
  for (const s of [undefined, server(5), server(7)]) assert.match((await view(s, { files })).todo, /ส่งงานติดตั้งเข้า develop/)
  assert.match((await view(server(9, true), { files })).todo, /ส่งงานติดตั้งเข้า main/)
  assert.equal((await view(server(6), { files, marks: { 'server/1': 'done' } })).todo, 'วาง nginx')
  for (const s of [server(8), server(10, true)]) assert.equal((await view(s, { files })).of('server').state, 'done')
})

test('deployed before the file existed → offers the backfill until the file is there', async () => {
  const ask = '/ugt-handoff เติมสถานะแผนที่'
  assert.equal((await view()).backfill, ask)
  assert.equal((await view('{')).backfill, ask)
  for (const s of ['{}', server(8)]) assert.equal((await view(s)).backfill, '')
  assert.equal((await view(undefined, { marks: { server: 'skip', test: 'skip', prod: 'skip' } })).backfill, '')
  assert.equal((await view(undefined, { files: { 'CLAUDE.md': '' } })).backfill, '')
  assert.equal((await view(undefined, { files: { '.git/config': '[core]' } })).backfill, '')
  assert.equal((await view(undefined, { files: { '.claude/state/handoff.md': '## Next\n- Ship the setup: PR into develop\n' } })).backfill, '')
})

test('the example in the system-test, provision and handoff skills is what the map reads', async () => {
  const { readFileSync } = await import('node:fs')
  const block = f => readFileSync(new URL(f, import.meta.url), 'utf8').match(/```json\r?\n([\s\S]*?)```/)?.[1] ?? ''
  const d = parseDeploy(block('../../../ugt-nextjs-platform/skills/ugt-nextjs-system-test/SKILL.md'))
  assert.deepEqual(d.test, { login: 'pass', data: 'fail', files: 'skip' })
  assert.ok(d.testDate)
  assert.ok(parseDeploy(block('../../skills/ugt-provision/SKILL.md')).backupDate)
  const old = parseDeploy(block('../../skills/ugt-handoff/references/status-backfill.md'))
  assert.deepEqual([old.step, old.noDev, old.date, old.backupDate], [10, false, '2026-12-25', '2026-12-26'])
})
