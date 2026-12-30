import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Facts, MapState, Mark, Marks } from '../../types'
import { baseOf, derive, resolvePath, rootOf, scan, short } from './stages'
import type { Fs, Node, State } from './stages'

const PANE = 'ugt-map'
const EMPTY: MapState = { facts: null, marks: {}, open: '' }
const map = atom({ plugin: 'ugt-core', key: 'map' } as const, EMPTY, { shape: 'map-4' })

const COLOR: Record<State, string> = { done: '#22a06b', now: '#3b82f6', todo: '#8b929c', unknown: '#c98a1b', skip: '#8b929c' }
const GLYPH: Record<State, string> = { done: '✓', now: '●', todo: '○', unknown: '?', skip: '–' }
const NAME: Record<State, string> = { done: 'เสร็จแล้ว', now: 'ตอนนี้', todo: '', unknown: 'ยังไม่ยืนยัน', skip: 'ข้าม' }

const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${body}</svg>`
const PULSE = '<style>@media (prefers-reduced-motion:no-preference){.p{animation:p 1.8s ease-out infinite;transform-origin:20px 20px}@keyframes p{from{opacity:.7}to{transform:scale(1.3);opacity:0}}}</style><circle class="p" cx="20" cy="20" r="15" stroke="#3b82f6" stroke-width="2" opacity="0"/>'
const dot = (state: State, n: number) => {
  const c = COLOR[state]
  const isSolid = state === 'done' || state === 'now'
  const inner = state === 'done'
    ? '<path d="M14 20.5l4 4 8-9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
    : `<text x="20" y="24.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="${isSolid ? '#fff' : c}">${state === 'skip' ? '–' : state === 'unknown' ? '?' : n}</text>`
  return svg(40, 40, `${state === 'now' ? PULSE : ''}<circle cx="20" cy="20" r="14.5" stroke="${c}" stroke-width="1.6"${isSolid ? ` fill="${c}"` : ''}${state === 'skip' ? ' stroke-dasharray="3 3"' : ''}/>${inner}`)
}
const rail = (state: State) => svg(40, 24, `<path d="M20 1V23" stroke="${state === 'done' ? COLOR.done : '#8b929c'}" stroke-width="2" stroke-linecap="round" opacity="${state === 'done' ? 1 : 0.45}"/>`)
const branch = (state: State, isLast: boolean) => svg(72, 44,
  `${isLast ? '' : '<path d="M20 0V44" stroke="#8b929c" stroke-width="1.6" opacity=".45"/>'}<path d="M20 0Q20 22 42 22H52" stroke="${COLOR[state]}" stroke-width="1.6"${state === 'skip' ? ' stroke-dasharray="3 3"' : ''}/>` +
  `<circle cx="60" cy="22" r="6" stroke="${COLOR[state]}" stroke-width="1.6"${state === 'done' || state === 'now' ? ` fill="${COLOR[state]}"` : ''}/>`)
const ring = (percent: number) => {
  const size = 2 * Math.PI * 34
  return svg(84, 84, `<circle cx="42" cy="42" r="34" stroke="#8b929c" stroke-width="7" opacity=".25"/>${percent > 0 ? `<circle cx="42" cy="42" r="34" stroke="${COLOR.now}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(size * percent) / 100} ${size}" transform="rotate(-90 42 42)"/>` : ''}<text x="42" y="48" text-anchor="middle" font-family="system-ui,sans-serif" font-size="17" font-weight="600" fill="${COLOR.now}">${percent}%</text>`)
}

const title = 'แผนที่โปรเจค'
let filled = ''
const files = ($: EngineInterface): Fs => ({ exists: p => $.fs.exists(p), read: p => $.fs.read(p), list: p => $.fs.list(p) })
const markKey = (facts: Facts) => `marks:${facts.base.toLowerCase()}`

const load = async ($: EngineInterface, root: string) => {
  const cwd = resolvePath('.', await $.session.cwd())
  const isHere = `${cwd}/`.toLowerCase().startsWith(`${root}/`.toLowerCase())
  const facts = await scan(files($), root, isHere)
  const marks = ((await $.store.get(markKey(facts))) ?? {}) as Marks
  await update($, map, s => ({
    facts, marks,
    open: s.facts?.root === root ? s.open : (derive(facts, marks).stages.find(x => x.state === 'now')?.id ?? ''),
  }))
  return { facts, marks }
}
// Another session may have written since this one read: change one id on the stored value, never the whole.
const setMark = async ($: EngineInterface, id: string, mark: Mark | null) => {
  const { facts } = await read($, map)
  if (!facts) return
  for (let i = 0; i < 5; i++) {
    const held = await $.store.get(markKey(facts), { isVersioned: true })
    const { [id]: _, ...rest } = (held.value ?? {}) as Marks
    const next: Marks = mark ? { ...rest, [id]: mark } : rest
    if (!(await $.store.set(markKey(facts), next, { ifVersion: held.version })).isSet) continue
    await update($, map, s => ({ ...s, marks: next }))
    return
  }
  $.ui.toast('บันทึกไม่สำเร็จ ลองกดอีกครั้ง')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: PANE, description: 'เปิดแผงบอก stage ของโปรเจค (ใส่ path หรือชื่อโปรเจคข้างกันได้)' })
    const started = await next(e)
    const loaded = await load($, await rootOf(files($), resolvePath('.', e.cwd))).catch(() => null)
    if (loaded) {
      const { facts, marks } = loaded
      const isStarting = facts.kind === 'app' || (facts.kind === 'empty' && (facts.hasReq || facts.hasBrief))
      // Opens by itself only until the standard is installed or skipped; after that, /ugt-map.
      if (isStarting && !facts.isSetup && marks.setup !== 'skip') void $.ui.open({ id: PANE, title })
    }
    return started
  })

  on('command.run', { command: PANE }, async ($, e) => {
    const cwd = resolvePath('.', await $.session.cwd())
    const own = await rootOf(files($), cwd)
    const asked = e.args.trim()
    const beside = resolvePath(`../${asked}`, await baseOf(files($), own))
    const isName = asked !== '' && !/^\.|[/\\:]/.test(asked)
    const root = !asked ? own : isName && (await $.fs.exists(beside).catch(() => false)) ? beside : resolvePath(asked, cwd)
    const { facts } = await load($, root)
    await $.ui.open({ id: PANE, title })
    return { text: facts.kind === 'missing' ? `ไม่พบโฟลเดอร์ ${root}` : `เปิดแผนที่ของ ${facts.name} แล้ว` }
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    if (e.agentId) return done
    const { facts } = await read($, map)
    const isOpen = facts !== null && (await $.ui.panes().catch(() => [])).some(p => p.id === PANE)
    if (facts && isOpen) await load($, facts.root).catch(() => null)
    return done
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const Svg = e.surface === 'terminal' ? null : $.ui.resolve(e).Svg
    const isCard = e.surface === 'desktop' || e.surface === 'terminal'
    const { facts, marks, open } = await read($, map)
    const refresh = (
      <Button key="refresh" onPress={async () => { if (facts) await load($, facts.root) }}>อ่านใหม่</Button>
    )
    if (!facts || facts.kind === 'other' || facts.kind === 'missing') {
      return (
        <Box flexDirection="column" gap="lg" padding="md">
          <Text size="heading" weight="semibold">{!facts ? 'ยังไม่ได้อ่านโปรเจค' : facts.kind === 'missing' ? 'ไม่พบโฟลเดอร์นี้' : 'โฟลเดอร์นี้ไม่ใช่แอป Next.js'}</Text>
          {facts && <Text dimColor>{facts.root}</Text>}
          <Text>พิมพ์ /ugt-map ตามด้วยชื่อโปรเจคที่อยู่ข้างกัน เช่น /ugt-map my-app</Text>
          {facts && refresh}
        </Box>
      )
    }
    const view = derive(facts, marks)
    // Another project's command must not run in this session's folder: ask for a session there.
    const press = async (command: string) => {
      const text = facts.isHere ? command : `เปิด session ใหม่ที่ ${facts.root} แล้วสั่ง ${command}`
      const box = await $.prompt.read()
      // Only an empty box or this button's own unsent text may be replaced, never the person's draft.
      const isFree = !box.text.trim() || box.text.trim() === filled
      if (isFree) filled = text
      if (!isFree || !(await $.prompt.fill({ text })).isFilled) $.ui.toast(`พิมพ์ในแชต: ${text}`)
    }
    const actions = (n: Node) => {
      if (n.isMarked && (n.state === 'skip' || n.state === 'done')) {
        return <Button key={`undo:${n.id}`} label={n.state === 'skip' ? 'เลิกข้าม' : 'ยกเลิกติ๊ก'} dimColor onPress={() => setMark($, n.id, null)} />
      }
      if (n.state === 'done' || n.state === 'skip') return null
      return (
        <Box flexDirection="row" gap="sm" flexShrink={0}>
          {n.canMark && <Button key={`done:${n.id}`} label="ทำแล้ว" onPress={() => setMark($, n.id, 'done')} />}
          <Button key={`skip:${n.id}`} label="ข้าม" dimColor onPress={() => setMark($, n.id, 'skip')} />
        </Box>
      )
    }
    return (
      <Box flexDirection="column" gap="xl" padding="md">
        <Box flexDirection="row" justifyContent="space-between" alignItems="center">
          <Text weight="semibold">{facts.name}</Text>
          {refresh}
        </Box>

        <Box flexDirection="row" gap="lg" alignItems="center">
          {Svg ? <Svg source={ring(view.percent)} alt={`เสร็จ ${view.percent}%`} width={84} height={84} /> : <Text color="suggestion">{view.percent}%</Text>}
          <Box flexDirection="column" gap="xs" flexShrink={1}>
            <Text size="footnote" dimColor>{view.where}</Text>
            <Text size="heading" weight="semibold">{view.todo}</Text>
          </Box>
        </Box>

        {view.command !== '' && (
          <Box flexDirection="column" gap="sm" alignItems="flex-start">
            <Button key="go" variant="primary" label={`${facts.isHere ? 'ใส่คำสั่ง' : 'เปิด session แล้วสั่ง'}: ${view.command}`} onPress={() => press(view.command)} />
            <Text size="footnote" dimColor>ข้อความจะไปอยู่ในช่องแชต กด Enter เพื่อส่ง</Text>
          </Box>
        )}

        {view.backfill !== '' && (
          <Box flexDirection="column" gap="sm" alignItems="flex-start">
            <Text size="footnote" dimColor>เคย deploy แล้ว? ให้ Claude หาหลักฐานจาก handoff และผล build แล้วติ๊กให้</Text>
            <Button key="backfill" label="เติมสถานะจากงานที่ผ่านมา" onPress={() => press(view.backfill)} />
          </Box>
        )}

        {view.handoff !== '' && (
          <Box flexDirection="column" gap="xs">
            <Text size="footnote" weight="medium">ค้างอยู่ใน handoff</Text>
            <Text size="footnote" dimColor>{view.handoff}</Text>
          </Box>
        )}

        <Box flexDirection="column">
          {view.stages.map((s, i) => {
            const isOpen = open === s.id
            const note = [NAME[s.state] !== s.note && s.state !== 'skip' ? NAME[s.state] : '', s.note].filter(Boolean).join(' · ')
            const toggle = () => update($, map, m => ({ ...m, open: m.open === s.id ? '' : s.id }))
            const label = `${i + 1}. ${s.title}${note ? ` (${note})` : ''}`
            return (
              <Box flexDirection="column">
                {i > 0 && Svg && <Svg source={rail(view.stages[i - 1]!.state)} alt="" width={40} height={24} />}
                {isCard ? (
                  <Button key={`stage:${s.id}`} label={label} plain onPress={toggle}>
                    <Box flexDirection="row" gap="md" alignItems="center" width="100%">
                      {Svg ? <Svg source={dot(s.state, i + 1)} alt={NAME[s.state] || 'ยังไม่ถึง'} width={40} height={40} /> : <Text>{GLYPH[s.state]}</Text>}
                      <Box flexDirection="column" flexGrow={1} flexShrink={1}>
                        <Text weight={s.state === 'now' ? 'semibold' : 'regular'} color={s.state === 'now' ? 'suggestion' : 'text'} dimColor={s.state === 'skip'}>{s.title}</Text>
                        {note !== '' && <Text size="footnote" dimColor>{note}</Text>}
                      </Box>
                      <Text dimColor>{isOpen ? '▴' : '▾'}</Text>
                    </Box>
                  </Button>
                ) : <Button key={`stage:${s.id}`} label={`${GLYPH[s.state]} ${label}`} onPress={toggle} />}
                {isOpen && (
                  <Box flexDirection="column" paddingBottom="sm">
                    {s.kids.map((k, j) => (
                      <Box flexDirection="row" gap="sm" alignItems="center">
                        {Svg ? <Svg source={branch(k.state, j === s.kids.length - 1)} alt={NAME[k.state] || 'ยังไม่ถึง'} width={72} height={44} /> : <Text>  {GLYPH[k.state]}</Text>}
                        <Box flexDirection="column" flexGrow={1} flexShrink={1}>
                          <Text color={k.state === 'now' ? 'suggestion' : 'text'} weight={k.state === 'now' ? 'medium' : 'regular'} dimColor={k.state === 'skip'}>{short(k.title)}</Text>
                          {k.note !== '' && <Text size="caption" dimColor>{k.note}</Text>}
                        </Box>
                        {actions(k)}
                      </Box>
                    ))}
                    {s.more > 0 && <Box paddingLeft="xl"><Text dimColor>และอีก {s.more} รายการใน board.md</Text></Box>}
                    {actions(s) && (
                      <Box flexDirection="row" gap="md" alignItems="center" paddingTop="md" paddingLeft="xl">
                        <Text size="footnote" dimColor>ทั้ง stage</Text>
                        {actions(s)}
                      </Box>
                    )}
                    {!actions(s) && s.kids.length === 0 && <Box paddingLeft="xl"><Text size="footnote" dimColor>ไม่มีอะไรต้องทำใน stage นี้</Text></Box>}
                  </Box>
                )}
              </Box>
            )
          })}
        </Box>
      </Box>
    )
  })
}
