export type Mark = 'skip' | 'done'
export type Marks = { [id: string]: Mark }
export type Feature = { id: string; name: string; brief: string; state: 'done' | 'doing' | 'blocked' | 'todo' }
export type TestGroup = 'login' | 'data' | 'files'
/** docs/project-context/deploy-status.json: what provision, system-test and the backup owner confirmed. */
export type Deploy = {
  /** The file is there and readable, even when it proves nothing yet. */
  isRecorded: boolean
  /** Provision's next step (1-10); 0 = never recorded. */
  step: number
  noDev: boolean
  date: string
  test: { [group in TestGroup]?: 'pass' | 'fail' | 'blocked' | 'skip' }
  testDate: string
  backupDate: string
}
export type Facts = {
  root: string
  /** The main repo when root is a git worktree, else root: marks belong to the project. */
  base: string
  name: string
  isHere: boolean
  kind: 'app' | 'empty' | 'other' | 'missing'
  hasReq: boolean
  hasBrief: boolean
  isSetup: boolean
  parts: { [id: string]: boolean }
  remote: 'yes' | 'no' | 'unknown'
  pipeline: 'mattpocock' | 'superpowers' | ''
  /** docs/agents/issue-tracker.md, which mattpocock needs before its first feature. */
  hasTracker: boolean
  features: Feature[]
  inProgress: string
  next: string
  deploy: Deploy
}
export type MapState = { facts: Facts | null; marks: Marks; open: string }

declare module 'claude-code' {
  interface PluginState {
    'ugt-core': { map: Shaped<MapState> }
  }
}
