import type { Facts, Feature, Marks } from '../../types'

export type Fs = {
  exists: (path: string) => Promise<boolean>
  read: (path: string) => Promise<string>
  list: (path: string) => Promise<readonly { name: string }[]>
}
export type State = 'done' | 'now' | 'todo' | 'unknown' | 'skip'
// canMark: files cannot prove this one, so the person may tick it.
export type Node = { id: string; title: string; state: State; note: string; canMark: boolean }
export type Stage = Node & { kids: Node[]; more: number; share: number }
export type View = { stages: Stage[]; percent: number; where: string; todo: string; command: string; handoff: string }

const PARTS: [string, string][] = [
  ['db', 'Database'], ['test', 'Test และ lint'], ['design', 'Design'],
  ['auth', 'Login'], ['cicd', 'CI/CD'], ['context', 'สารบัญโปรเจค'],
]
// The first 7 of GUIDE in skills/ugt-provision/scripts/provision.mjs: provision.test.mjs compares them.
const SERVER = ['ไฟล์และ branch พร้อม', 'กรอก provision.env', 'สร้าง database', 'กรอก .env', 'รัน script', 'วาง nginx', 'Build dev']
const TESTS = ['Login และสิทธิ์', 'ข้อมูล', 'Mail และไฟล์แนบ']
const PROD = ['Build prod', 'ตั้ง backup']
const MAX_KIDS = 8

export const section = (text: string, title: string): string => {
  const lines = text.split(/\r?\n/)
  const from = lines.findIndex(l => l.toLowerCase().startsWith(`## ${title.toLowerCase()}`))
  if (from < 0) return ''
  const rest = lines.slice(from + 1)
  const to = rest.findIndex(l => l.startsWith('## '))
  return (to < 0 ? rest : rest.slice(0, to)).join('\n')
}

export const firstItem = (text: string): string => {
  const line = text.split('\n').find(l => /^\s*(-|\d+\.)\s+\S/.test(l)) ?? ''
  const plain = line.replace(/^\s*(-|\d+\.)\s+(\[.\]\s*)?/, '').replace(/[*`]/g, '').trim()
  if (/^\(?(none|nothing|ไม่มี|ยังไม่มี|ว่าง|—|-)/i.test(plain)) return ''
  return plain.length > 110 ? `${plain.slice(0, 110).trimEnd()}…` : plain
}

// Absolute, forward slashes, no . or .. : one spelling per project.
export const resolvePath = (path: string, cwd: string): string => {
  const slashed = path.trim().replace(/^["']|["']$/g, '').replace(/\\/g, '/')
  const full = /^([A-Za-z]:)?\//.test(slashed) ? slashed : `${cwd.replace(/\\/g, '/')}/${slashed}`
  const out: string[] = []
  for (const part of full.split('/')) {
    if (part === '..') { if (out.length > 1) out.pop() } else if (part !== '.' && (part !== '' || out.length === 0)) out.push(part)
  }
  return out.join('/')
}

// A git worktree has a .git file that points into the main repo.
export const baseOf = async (fs: Fs, root: string): Promise<string> => {
  const link = (await fs.read(`${root}/.git`).catch(() => '')).match(/^gitdir:\s*(.+?)[\\/]\.git[\\/]worktrees[\\/]/)
  return link ? resolvePath(link[1]!, root) : root
}

const gitRootOf = async (fs: Fs, cwd: string): Promise<string> => {
  for (let dir = cwd, i = 0; i < 6 && dir.includes('/'); i++, dir = dir.replace(/\/[^/]*$/, '')) {
    if (await fs.exists(`${dir}/.git`).catch(() => false)) return dir
  }
  return ''
}

const nextApp = async (fs: Fs, root: string) =>
  (await Promise.all(['', 'frontend/', 'web/'].map(async dir => ({ dir, text: await fs.read(`${root}/${dir}package.json`).catch(() => '') }))))
    .find(p => /"next"\s*:/.test(p.text))

// The session may start in a sub-folder such as frontend/, or in one app of a bigger repo.
export const rootOf = async (fs: Fs, cwd: string): Promise<string> => {
  const top = await gitRootOf(fs, cwd)
  if (!top || top === cwd || (await nextApp(fs, top))) return top || cwd
  return (await nextApp(fs, cwd)) ? cwd : top
}

export const parseBoard = (text: string): Feature[] => {
  const rows = text.split(/\r?\n/).filter(l => l.trim().startsWith('|'))
    .map(l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim()))
  const head = rows[0]
  if (!head) return []
  const at = head.findIndex(c => /สถานะ|status/i.test(c))
  if (at < 0) return []
  const seen = new Map<string, number>()
  return rows.slice(1).flatMap(row => {
    const name = (row[0] ?? '').replace(/[*`]/g, '').trim()
    const cell = row[at] ?? ''
    if (!name || /^:?-+:?$/.test(name) || /^_?\(ยังไม่มี/.test(name)) return []
    const state = cell.includes('✅') ? 'done' : cell.includes('🔨') ? 'doing' : cell.includes('⏳') ? 'blocked' : 'todo'
    const nth = (seen.get(name) ?? 0) + 1
    seen.set(name, nth)
    const brief = row.join(' ').match(/docs\/requirements-brief\/[\w.-]+\.md/)?.[0] ?? ''
    return [{ id: `features/${name}${nth > 1 ? `#${nth}` : ''}`, name, brief, state } as Feature]
  })
}

export const scan = async (fs: Fs, root: string, isHere: boolean): Promise<Facts> => {
  const at = (path: string) => `${root}/${path}`
  const has = (path: string) => fs.exists(at(path)).catch(() => false)
  const read = (path: string) => fs.read(at(path)).catch(() => '')
  const any = async (...paths: string[]) => (await Promise.all(paths.map(has))).some(Boolean)

  const app = await nextApp(fs, root)
  const dir = app?.dir ?? ''
  const uses = (dep: string) => (app?.text ?? '').includes(`"${dep}"`)
  const gitRoot = await gitRootOf(fs, root)
  const gitBase = await baseOf(fs, gitRoot || root)
  const base = gitRoot ? gitBase + root.slice(gitRoot.length) : root
  const [isThere, isOther, reqs, hasBrief, claude, board, handoff, hasTracker, gitConfig] = await Promise.all([
    fs.exists(root).catch(() => false),
    any('package.json', 'pyproject.toml', 'requirements.txt', 'composer.json', '.claude-plugin'),
    fs.list(at('docs/requirements')).catch(() => []),
    has('docs/requirements-brief/00-overview.md'),
    read('CLAUDE.md'), read('docs/project-context/board.md'), read('.claude/state/handoff.md'),
    has('docs/agents/issue-tracker.md'), fs.read(`${gitBase}/.git/config`).catch(() => ''),
  ])
  const [db, design, guard, cicd, context] = await Promise.all([
    any('prisma/schema.prisma', `${dir}prisma/schema.prisma`), any('docs/DESIGN.md', `${dir}docs/DESIGN.md`),
    any(`${dir}middleware.ts`, `${dir}proxy.ts`, `${dir}src/middleware.ts`, `${dir}src/proxy.ts`),
    has('Jenkinsfile'), has('docs/project-context/00-index.md'),
  ])
  return {
    root, base, isHere, name: base.split('/').filter(Boolean).pop() ?? base,
    kind: !isThere ? 'missing' : app ? 'app' : isOther ? 'other' : 'empty',
    hasReq: reqs.some(f => !f.name.startsWith('.')), hasBrief,
    isSetup: claude.includes('<!-- ugt:start'),
    parts: { db, design, cicd, context, test: uses('vitest'), auth: uses('better-auth') || guard },
    remote: gitConfig.includes('[remote') ? 'yes' : gitRoot && !gitConfig ? 'unknown' : 'no',
    pipeline: claude.includes('### Merging a feature branch (mattpocock)') ? 'mattpocock'
      : claude.includes('### Sizing a feature/bug before the pipeline') ? 'superpowers' : '',
    hasTracker, features: parseBoard(board),
    inProgress: firstItem(section(handoff, 'In progress')), next: section(handoff, 'Next'),
  }
}

export const short = (name: string) => name.length > 60 ? `${name.slice(0, 60).trimEnd()}…` : name

export const derive = (f: Facts, marks: Marks): View => {
  const node = (id: string, title: string, proof: State, canMark = false, note = ''): Node => {
    const state = proof === 'done' ? 'done' : (marks[id] ?? proof)
    const isAuto = proof === 'skip' && !marks[id]
    return { id, title, state, canMark, note: state === 'skip' ? (isAuto ? note : 'ข้าม') : state === 'done' && proof !== 'done' ? 'ติ๊กเอง' : note }
  }
  const isDone = (n: Node) => n.state === 'done' || n.state === 'skip'
  const stage = (id: string, title: string, proof: State, all: Node[] = [], canMark = false, note = ''): Stage => {
    // A marked row past the limit stays, or its undo button would be gone.
    const kids = all.filter((k, i) => i < MAX_KIDS || marks[k.id])
    const more = all.length - kids.length
    const share = all.filter(isDone).length / Math.max(1, all.length)
    const isClosed = all.length > 0 && all.every(isDone)
    if (isClosed && (proof !== 'todo' || id === 'features')) return { ...node(id, title, all.some(k => k.state === 'done') ? 'done' : 'skip', false, ''), kids, more, share }
    return { ...node(id, title, proof, canMark, note), kids, more, share }
  }
  const manual = (id: string, names: string[]) => names.map((n, i) => node(`${id}/${i + 1}`, n, 'unknown', true, 'ยังไม่ยืนยัน'))
  const isApp = f.kind === 'app'

  const RANK = { doing: 0, todo: 1, blocked: 2, done: 3 }
  const left = f.features.filter(x => x.state !== 'done').sort((a, b) => RANK[a.state] - RANK[b.state])
  const NOTE = { done: '', doing: 'กำลังทำ', blocked: 'รออยู่', todo: '' }
  const done = f.features.length - left.length
  const features = [...left, ...f.features.filter(x => x.state === 'done')]
    .map(x => node(x.id, x.name, x.state === 'done' ? 'done' : 'todo', false, NOTE[x.state]))
  // What is still to build first, so a skipped row never hides it behind the limit.
  features.sort((a, b) => Number(isDone(a)) - Number(isDone(b)))

  const stages: Stage[] = [
    stage('req', 'เก็บ requirement', f.hasReq || f.hasBrief ? 'done' : isApp ? 'skip' : 'todo', [], false, isApp && !f.hasReq ? 'ไม่ใช้ มี code อยู่แล้ว' : ''),
    stage('brief', 'สรุปเป็นรายการ feature', f.hasBrief ? 'done' : isApp && !f.hasReq ? 'skip' : 'todo', [], false, isApp && !f.hasReq ? 'ไม่ใช้ มี code อยู่แล้ว' : ''),
    stage('setup', 'ติดตั้งมาตรฐาน', f.isSetup ? 'unknown' : 'todo',
      [
        ...PARTS.map(([id, t]) => node(`setup/${id}`, t, isApp && f.parts[id] ? 'done' : 'todo', false, f.isSetup ? 'ไม่พบในโปรเจค' : '')),
        ...(f.pipeline === 'mattpocock' ? [node('setup/tracker', 'ที่เก็บรายการงาน (mattpocock)', f.hasTracker ? 'done' : 'todo', false, 'ไม่พบในโปรเจค')] : []),
      ], false, f.isSetup ? 'ยังไม่ครบ' : ''),
    stage('github', 'Push ขึ้น GitHub', f.remote === 'yes' ? 'done' : f.remote === 'unknown' ? 'unknown' : 'todo', [], f.remote === 'unknown', f.remote === 'unknown' ? 'ยังไม่ยืนยัน' : ''),
    stage('features', 'สร้าง feature ทีละตัว', f.features.length === 0 ? (isApp ? 'unknown' : 'todo') : left.length === 0 ? 'done' : 'todo',
      features,
      f.features.length === 0 && isApp, f.features.length === 0 ? (isApp ? 'ไม่มีข้อมูลใน board' : '') : `${done}/${f.features.length} เสร็จ`),
    stage('server', 'ตั้งค่า server', 'unknown', manual('server', SERVER), true, 'ยังไม่ยืนยัน'),
    stage('test', 'ทดสอบบน dev', 'unknown', manual('test', TESTS), true, 'ยังไม่ยืนยัน'),
    stage('prod', 'ขึ้น prod', 'unknown', manual('prod', PROD), true, 'ยังไม่ยืนยัน'),
  ]
  const isOpen = (id: string) => { const s = stages.find(x => x.id === id)!; return s.state !== 'done' && s.state !== 'skip' }
  const missing = (id: string) => f.isSetup ? stages[2]!.kids.find(k => k.id === id && !isDone(k)) : undefined
  const context = missing('setup/context')
  const tracker = missing('setup/tracker')
  const first = (id: string) => (id === 'setup' && (context ?? tracker)) || stages.find(s => s.id === id)!.kids.find(k => !isDone(k))
  const feature = f.features.find(x => x.id === first('features')?.id)
  const build = !feature ? '' : f.pipeline === 'mattpocock' ? `/grill-with-docs ${feature.name}` : `สร้าง feature ${feature.name}${feature.brief ? ` ตาม ${feature.brief}` : ''}`
  // "Ship the setup" stays under Next until the setup is merged; sent to the admin = nothing left here.
  const ship = f.next.split('\n').find(l => /\/ugt-provision|ship the setup/i.test(l)) ?? ''
  const isSent = /ส่ง.*(admin|ผู้ดูแล)(\/DBA)?\s*(แล้ว|✅|\d{4}-)|sent to (the )?admin/i.test(ship)
  const isShipping = !isSent && /ship the setup/i.test(ship) && first('server')?.id === 'server/1'
  const action: { [id: string]: [string, string] } = {
    req: ['เขียนสิ่งที่อยากสร้างก่อน', '/ugt-help'],
    brief: ['สรุป requirement เป็นรายการ feature', '/ugt-requirements'],
    setup: f.isSetup
      ? [`ยังไม่มี ${first('setup')?.title ?? 'บางส่วน'}: ติดตั้งเพิ่ม หรือกดข้าม`, context ? '/ugt-context' : tracker ? '/setup-matt-pocock-skills' : '/ugt-help']
      : ['ติดตั้งมาตรฐานของทีม', '/ugt-nextjs-full-setup'],
    github: ['Push โปรเจคขึ้น GitHub', 'push โปรเจคนี้ขึ้น GitHub'],
    features: !feature ? ['เลือก feature ถัดไป', '/ugt-help']
      : feature.state === 'blocked' ? [`รออยู่: ${short(feature.name)}`, '/ugt-help'] : [`สร้าง feature: ${short(feature.name)}`, build],
    server: isShipping ? ['ส่งงานติดตั้งเข้า develop ก่อนตั้งค่า server', '/ugt-help'] : [first('server')?.title ?? 'ตั้งค่า server', '/ugt-provision'],
    test: ['ทดสอบทั้งระบบบน dev', '/ugt-nextjs-system-test'],
    prod: [first('prod')?.title ?? 'ขึ้น prod', '/ugt-provision'],
  }
  // Same priority as the table in ugt-help §2; what is left goes top to bottom.
  const order = [
    'req', 'brief', (!f.isSetup || context !== undefined) && 'setup', f.remote === 'no' && 'github', tracker !== undefined && 'setup',
    ship !== '' && !isSent && 'server', feature !== undefined && feature.state !== 'blocked' && 'features',
    f.next.includes('/ugt-nextjs-system-test') && 'test', ...stages.map(s => s.id),
  ].filter((x): x is string => typeof x === 'string')
  const nowId = order.find(isOpen)
  const now = stages.find(s => s.id === nowId)
  if (now) {
    now.state = 'now'
    const kid = first(now.id)
    if (kid) kid.state = 'now'
  }
  const counted = stages.filter(s => s.state !== 'skip')
  const percent = Math.floor(counted.reduce((n, s) => n + (s.state === 'done' ? 1 : s.share), 0) / Math.max(1, counted.length) * 100)
  const [todo, command] = now ? action[now.id]! : ['ครบทุก stage แล้ว', '']
  return {
    stages, percent, where: now ? `Stage ${stages.indexOf(now) + 1} จาก ${stages.length} · ${now.title}` : 'เสร็จแล้ว',
    todo, command, handoff: f.inProgress,
  }
}
