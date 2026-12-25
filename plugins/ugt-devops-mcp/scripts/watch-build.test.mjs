import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { matchJobs, repoKey, trigger } from './watch-build.mjs';

const bash = (command) => ({ hook_event_name: 'PostToolUse', tool_input: { command } });
const said = (prompt) => ({ hook_event_name: 'UserPromptSubmit', prompt });

test('trigger: push / merge จากคำสั่ง และจากคำพูดของผู้ใช้', () => {
  for (const c of ['git push', 'npm test && git -C ../x push -u origin HEAD', 'git \\\n push']) assert.equal(trigger(bash(c)), 'push', c);
  for (const c of ['gh pr merge 3 --merge', 'gh -R o/r pr merge']) assert.equal(trigger(bash(c)), 'merge', c);
  for (const c of ['git status', 'gh pr create', 'git log; echo push']) assert.equal(trigger(bash(c)), undefined, c);
  for (const p of ['merge แล้ว', 'merge ให้แล้วนะ', 'PR merged', 'push ไปแล้ว', 'merge PR แล้ว', 'merge #12 แล้ว', 'merge เข้า develop แล้ว']) assert.equal(trigger(said(p)), 'merge', p);
  for (const p of ['merge เลย', 'ก่อน merge ต้องทำอะไร', 'merge แล้วหรือยัง', 'ถ้า merge แล้วต้องทำอะไร']) assert.equal(trigger(said(p)), undefined, p);
});

test('matchJobs: เทียบ repo จาก build ล่าสุด · ไม่เคย build ใช้ชื่อ · ข้าม job ที่ปิด', () => {
  const ran = (url, branch) => ({ actions: [{}, { remoteUrls: [url], lastBuiltRevision: { SHA1: 'a', branch: [{ name: `refs/remotes/origin/${branch}` }] } }] });
  assert.equal(repoKey('git@github.com:O/App.git'), repoKey('https://github.com/o/app'));
  assert.deepEqual(matchJobs([
    { name: 'other-name', buildable: true, lastBuild: ran('https://github.com/o/app.git', 'develop') },
    { name: 'started', buildable: true, lastBuild: { actions: [] }, lastCompletedBuild: ran('https://github.com/o/app.git', 'main') },
    { name: 'app', buildable: false, lastBuild: null },
    { name: 'app-dev', buildable: true, lastBuild: null },
    { name: 'x', buildable: true, lastBuild: ran('https://github.com/o/x', 'main') },
  ], 'https://github.com/O/app'), [{ name: 'other-name', branch: 'develop' }, { name: 'started', branch: 'main' }, { name: 'app-dev', branch: 'develop' }]);
});

// ---------- repo จริง + Jenkins จำลอง ----------
// builds(sha, n) = สิ่งที่ Jenkins ตอบในการถามครั้งที่ n
async function scenario({ builds, branch = 'develop', input, jenkinsfile = true, twice = false, killFirst = false, staleMain = false, mainFails = false, oldCommit = false, blip = false }) {
  const root = mkdtempSync(join(tmpdir(), 'watch-'));
  const [remote, work] = [join(root, 'o', 'app.git'), join(root, 'work')];
  const g = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  g('init', '-q', '--bare', remote);
  g('init', '-q', '-b', branch, work);
  g('-C', work, 'remote', 'add', 'origin', remote.replaceAll('\\', '/'));
  writeFileSync(join(work, jenkinsfile ? 'Jenkinsfile' : 'x'), root);
  g('-C', work, 'add', '.');
  const at = (date, ...a) => execFileSync('git', ['-C', work, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8', env: { ...process.env, GIT_COMMITTER_DATE: date } }).trim();
  const now = new Date().toISOString();
  at(oldCommit ? '2020-01-01T00:00:00Z' : now, 'commit', '-qm', 'x');
  g('-C', work, 'push', '-q', 'origin', branch);
  const sha = g('-C', work, 'rev-parse', 'HEAD');
  if (staleMain || mainFails) {
    const c = at(staleMain ? '2020-01-01T00:00:00Z' : now, 'commit-tree', 'HEAD^{tree}', '-m', 'main');
    g('-C', work, 'push', '-q', remote, `${c}:refs/heads/main`);
  }
  const newer = at(now, 'commit-tree', 'HEAD^{tree}', '-p', 'HEAD', '-m', 'newer');
  let n = 0;
  const server = createServer((req, res) => {
    const url = decodeURIComponent(req.url);
    if (blip) { blip = false; res.writeHead(503); return res.end(); }
    if (url.includes('/job/app/') && mainFails) { res.writeHead(500); return res.end(); }
    let body = { jobs: ['app', 'app-dev'].map((name) => ({ name, buildable: true, lastBuild: null })) };
    if (url.includes('wfapi')) body = { stages: [{ name: 'Build', status: 'SUCCESS' }, { name: 'Quality Gate', status: 'FAILED' }] };
    else if (url.includes('/job/')) body = { inQueue: false, builds: builds(sha, n++, newer) };
    res.end(JSON.stringify(body));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const go = (kill) => new Promise((resolve) => {
    const child = spawn(process.execPath, [fileURLToPath(new URL('./watch-build.mjs', import.meta.url))], {
      env: { ...process.env, UGT_WATCH_POLL_MS: '30', CLAUDE_PLUGIN_OPTION_JENKINS_URL: `http://127.0.0.1:${server.address().port}/jenkins`, CLAUDE_PLUGIN_OPTION_JENKINS_USER: 'u', CLAUDE_PLUGIN_OPTION_JENKINS_TOKEN: 's3cret' },
    });
    let err = '';
    if (kill) { const at = setInterval(() => { if (n > 1) { clearInterval(at); child.kill('SIGKILL'); } }, 5); }
    child.stderr.on('data', (d) => { err += d; });
    child.on('close', (code) => resolve({ code, err }));
    child.stdin.end(JSON.stringify({ cwd: work, ...(input ?? bash('git push')) }));
  });
  try {
    if (twice === 'together') return await Promise.all([go(), go()]);
    const first = await go(killFirst);
    return twice ? [first, await go()] : first;
  } finally {
    server.close();
    rmSync(root, { recursive: true, force: true });
    for (const f of readdirSync(tmpdir()).filter((x) => x.startsWith('ugt-watch-') && [sha, newer].some((s) => x.endsWith(s)))) rmSync(join(tmpdir(), f));
  }
}
const build = (number, sha, more = {}) => ({ number, building: false, result: 'SUCCESS', duration: 180000, url: `http://j/${number}/`, actions: sha ? [{ lastBuiltRevision: { SHA1: sha } }] : [], ...more });
const old = build(6, 'old');

test('push develop → รอจน build จบแล้วรายงาน · เฝ้างานเดิมครั้งเดียว', async () => {
  const [r, again] = await scenario({ twice: true, builds: (sha, n) => (n < 2 ? [old] : n < 4 ? [build(7, null, { building: true, result: null }), old] : n < 6 ? [build(7, sha, { building: true, result: null }), old] : [build(7, sha), old]) });
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /app-dev \(develop \w{7}\) #7: SUCCESS ใช้ 3 นาที/);
  assert.doesNotMatch(r.err, /s3cret/);
  assert.equal(again.code, 0, again.err);
});

test('build แดง → บอก stage · ล้มก่อน checkout ก็นับ', async () => {
  const [red, early] = await Promise.all([
    scenario({ builds: (sha, n) => (n ? [build(7, sha, { result: 'FAILURE' }), old] : [old]) }),
    scenario({ builds: (sha, n) => (n ? [build(7, null, { result: 'FAILURE' }), old] : [old]), input: said('merge แล้ว') }),
  ]);
  assert.match(red.err, /#7: FAILURE .*Quality Gate/);
  assert.match(early.err, /#7: FAILURE/);
});

test('commit ใหม่กว่าแซง → รายงาน build นั้น ไม่ใช่ "ไม่มี build"', async () => {
  const r = await scenario({ builds: (sha, n, newer) => (n ? [build(7, newer), old] : [old]) });
  assert.match(r.err, /รวมอยู่ใน build ของ commit ใหม่กว่า \w{7} #7: SUCCESS/);
  // เริ่ม build ไปก่อนเราเริ่มเฝ้า · build ของ commit อื่นที่ไม่ได้ต่อยอดจากเราไม่นับ
  const [running, other] = await Promise.all([
    scenario({ builds: (sha, n, newer) => [build(7, newer, n < 3 ? { building: true, result: null } : {}), old] }),
    scenario({ builds: (sha, n) => [build(7, 'e'.repeat(40), n < 3 ? { building: true, result: null } : {}), old] }),
  ]);
  assert.match(running.err, /ใหม่กว่า \w{7} #7: SUCCESS/);
  assert.match(other.err, /ยังไม่มี build เริ่ม/);
});

test('รายงานแล้วไม่ปลุกซ้ำ · ยังไม่มี build แล้วผู้ใช้สั่งเองเฝ้าใหม่ได้', async () => {
  const [early, none, asked] = await Promise.all([
    scenario({ twice: true, builds: (sha, n) => (n ? [build(7, null, { result: 'FAILURE' }), old] : [old]) }),
    scenario({ twice: true, builds: () => [old] }),
    scenario({ twice: true, builds: () => [old], input: said('push แล้ว') }),
  ]);
  assert.deepEqual([early, none, asked].map((r) => r.map((x) => x.code)), [[2, 0], [2, 0], [2, 2]]);
});

test('commit เก่าที่ผู้ใช้เพิ่ง push เอง · Jenkins สะดุดครั้งแรก → ยังเฝ้า', async () => {
  const r = await scenario({ oldCommit: true, blip: true, input: said('push แล้ว'), builds: (sha, n) => (n ? [build(7, sha), old] : [old]) });
  assert.match(r.err, /#7: SUCCESS/);
});

test('ตัวเฝ้าถูกปิดกลางทาง → รอบหลังรับช่วงต่อ', async () => {
  const [, again] = await scenario({ twice: true, killFirst: true, builds: (sha, n) => [build(7, sha, n < 6 ? { building: true, result: null } : {}), old] });
  assert.match(again.err, /#7: SUCCESS/);
});

test('merge เข้า develop: ไม่ทัก main ที่ค้างอยู่ · job หนึ่งล้มไม่ทิ้งผลอีก job', async () => {
  const builds = (sha, n) => (n ? [build(7, sha), old] : [old]);
  const [stale, fails] = await Promise.all([
    scenario({ builds, input: bash('gh pr merge 3'), staleMain: true }),
    scenario({ builds, input: bash('gh pr merge 3'), mainFails: true }),
  ]);
  assert.match(stale.err, /app-dev .*SUCCESS/);
  assert.doesNotMatch(stale.err, /main/);
  assert.match(fails.err, /app-dev .*SUCCESS/);
  assert.match(fails.err, /app: เฝ้าไม่ได้ — 500/);
});

test('ไม่มี build เริ่ม → บอก · ไม่เกี่ยวข้อง → เงียบ', async () => {
  const [none, feature, done, noJenkins] = await Promise.all([
    scenario({ builds: () => [old] }),
    scenario({ builds: () => [old], branch: 'feat-x' }),
    scenario({ builds: (sha) => [build(7, sha)], input: said('merge แล้ว') }),
    scenario({ builds: () => [old], jenkinsfile: false }),
  ]);
  assert.equal(none.code, 2);
  assert.match(none.err, /ยังไม่มี build เริ่ม/);
  for (const r of [feature, done, noJenkins]) assert.deepEqual([r.code, r.err], [0, '']);
});

test('สองตัวเริ่มพร้อมกัน → รายงานครั้งเดียว', async () => {
  const both = await scenario({ twice: 'together', builds: (sha, n) => [build(7, sha, n < 12 ? { building: true, result: null } : {}), old] });
  assert.deepEqual(both.map((r) => r.code).sort(), [0, 2]);
});
