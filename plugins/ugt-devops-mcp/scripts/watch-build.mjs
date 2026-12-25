#!/usr/bin/env node
// เฝ้า build ใน Jenkins หลัง push / merge แล้วปลุก Claude มารายงานผลเอง (hooks.json: asyncRewake)
// exit 2 + stderr = ปลุก · exit 0 = เงียบ (ไม่เกี่ยวกับ Jenkins หรือไม่มี build ใหม่) · อ่านอย่างเดียว ไม่สั่ง build
// ทำงานเมื่อ: Claude รัน git push / gh pr merge หรือผู้ใช้พิมพ์ว่า merge / push แล้ว
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import tls from 'node:tls';
import { pathToFileURL } from 'node:url';
import { apiUrl, basicAuth, env, getJson } from '../src/http.mjs';

const POLL = Number(env('UGT_WATCH_POLL_MS')) || 20_000;
const START_WAIT = 15 * POLL; // 5 นาที: push แล้วต้องมี build เริ่ม
const TOTAL_WAIT = 165 * POLL; // 55 นาที — ต่ำกว่า timeout ใน hooks.json
const JUST_PUSHED = 10 * 60; // วินาที — คำสั่งเดียวกันอาจทำงานต่อหลัง push
const JUST_MERGED = 30 * 60;

/** @returns {'push'|'merge'|undefined} */
export function trigger(input) {
  if (input.hook_event_name === 'UserPromptSubmit') {
    // จับหลวม ๆ ได้: branch ที่ไม่ได้ขยับจริงถูกตัดออกใน tips()
    const p = input.prompt ?? '';
    return /\bmerged\b|\b(?:merge|push)\b[^\n]{0,40}(?:แล้ว|เสร็จ)/i.test(p) && !/หรือยัง|รึยัง|ถ้า/.test(p) ? 'merge' : undefined;
  }
  const cmd = String(input.tool_input?.command ?? '').replace(/[\\`]\r?\n/g, ' ');
  if (/\bgh(?:\.exe)?\b[^\n;&|]*\spr\s+merge\b/.test(cmd)) return 'merge';
  // push ต้องเป็นคำสั่งย่อยของ git เอง ไม่ใช่ git stash push หรือคำใน commit message
  if (/\bgit(?:\.exe)?(?:\s+-[cC]\s+(?:"[^"]*"|'[^']*'|\S+)|\s+--?[\w-]+(?:=\S+)?)*\s+push\b/.test(cmd)) return 'push';
}

export const repoKey = (url = '') => url.trim().toLowerCase().replace(/\.git$/, '').split(/[/:]/).slice(-2).join('/');

const git = (cwd, ...args) => {
  try {
    return execFileSync('git', ['-C', cwd, ...args], {
      encoding: 'utf8', timeout: 30_000, stdio: ['ignore', 'pipe', 'ignore'],
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' },
    }).trim();
  } catch {
    return '';
  }
};

// branch → commit ที่คาดว่า Jenkins จะ build
export function tips(cwd, kind) {
  const out = {};
  if (kind === 'merge') {
    // merge เกิดบน GitHub: ref ในเครื่องยังเก่า ต้องถาม remote
    for (const l of git(cwd, 'ls-remote', 'origin', 'refs/heads/main', 'refs/heads/develop').split('\n').filter(Boolean)) {
      const [sha, ref] = l.split(/\s+/);
      // --refmap= : เอาแค่ commit มาดูเวลา ไม่ขยับ ref ในเครื่องของผู้ใช้
      git(cwd, 'fetch', '-q', '--no-tags', '--no-write-fetch-head', '--refmap=', 'origin', ref);
      // merge เข้า develop ต้องไม่ไปทัก main ที่รอคนกด build อยู่
      if (Date.now() / 1000 - Number(git(cwd, 'log', '-1', '--format=%ct', sha)) < JUST_MERGED) out[ref.replace('refs/heads/', '')] = sha;
    }
    // ไปต่อ: ผู้ใช้พิมพ์ว่า "push แล้ว" กับ commit ที่ทำไว้นานแล้ว ต้องดูเวลา push
  }
  // push: นับเฉพาะ branch ที่เพิ่ง push จริง — push ของ feature branch จึงเงียบ
  for (const b of ['main', 'develop']) {
    const ref = `refs/remotes/origin/${b}`;
    const [, at, why] = git(cwd, 'log', '-g', '-1', '--date=unix', '--format=%gd %gs', ref).match(/@\{(\d+)\} (.*)/) ?? [];
    if (why?.includes('push') && Date.now() / 1000 - at < JUST_PUSHED) out[b] ??= git(cwd, 'rev-parse', ref);
  }
  return out;
}

// newer ต่อยอดจาก sha → build ของ newer มีงานของเราอยู่ด้วย
function contains(cwd, branch, newer, sha) {
  git(cwd, 'fetch', '-q', '--no-tags', '--no-write-fetch-head', '--refmap=', 'origin', `refs/heads/${branch}`);
  return git(cwd, 'rev-list', '-1', '--ancestry-path', `${sha}..${newer}`) !== '';
}

const revisions = (build) => (build?.actions ?? []).map((a) => a.lastBuiltRevision).filter(Boolean);
const hasSha = (build, sha) => revisions(build).some((r) => r.SHA1 === sha);
const minutes = (ms) => `${Math.round(ms / 6000) / 10} นาที`;

// job ของ repo นี้ · ข้อจำกัด: ดูเฉพาะ job ที่ root ของ Jenkins (มาตรฐานองค์กร) ไม่ลงใน folder
export function matchJobs(jobs, repoUrl) {
  const key = repoKey(repoUrl);
  const name = key.split('/')[1];
  return jobs.flatMap((j) => {
    // build ที่เพิ่งเริ่มยังไม่ checkout จึงไม่มี URL → ดู build ที่จบล่าสุดด้วย
    const past = [j.lastCompletedBuild, j.lastBuild];
    const urls = past.flatMap((b) => b?.actions ?? []).flatMap((a) => a.remoteUrls ?? []);
    // ยังไม่เคย build → ไม่มี URL ให้เทียบ ใช้ชื่อตามมาตรฐาน <repo> / <repo>-dev
    if (urls.length ? !urls.some((u) => repoKey(u) === key) : ![name, `${name}-dev`].includes(j.name.toLowerCase())) return [];
    const built = past.flatMap(revisions).flatMap((r) => r.branch ?? []).map((b) => b.name?.split('/').pop());
    const branch = built.find((b) => b === 'main' || b === 'develop') ?? (j.name.endsWith('-dev') ? 'develop' : 'main');
    return j.buildable === false ? [] : [{ name: j.name, branch }];
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// งานเดียวกันเฝ้าและรายงานครั้งเดียว · ในไฟล์: pid = กำลังเฝ้า, done = รายงานผลแล้ว, none = ยังไม่เห็น build จบ (ผู้ใช้สั่งซ้ำได้)
const claimFile = (job, sha) => join(tmpdir(), `ugt-watch-${job}-${sha}`);
function claim(job, sha, asked) {
  const file = claimFile(job, sha);
  try {
    writeFileSync(file, String(process.pid), { flag: 'wx' });
    return true;
  } catch (err) {
    if (err.code !== 'EEXIST') return true;
  }
  const was = readFileSync(file, 'utf8');
  if (was === 'done' || (was === 'none' && !asked)) return false;
  try {
    // ตัวเฝ้าเดิมถูกปิดไปกลางทาง → รับช่วงต่อ
    if (Date.now() - statSync(file).mtimeMs < TOTAL_WAIT) {
      process.kill(Number(was), 0);
      return false;
    }
  } catch {}
  writeFileSync(file, String(process.pid));
  return true;
}

async function watch(jenkins, job, sha, { root, asked }) {
  const claimed = [];
  const mark = (state) => claimed.forEach((s) => writeFileSync(claimFile(job.name, s), state));
  try {
    return await follow(jenkins, job, sha, { root, mark, take: (s) => claim(job.name, s, asked) && claimed.push(s) });
  } catch (err) {
    for (const s of claimed) rmSync(claimFile(job.name, s), { force: true });
    return `${job.name}: เฝ้าไม่ได้ — ${err.message}`; // job หนึ่งล้มต้องไม่ทิ้งผลของอีก job
  }
}

async function follow(jenkins, job, sha, { root, mark, take }) {
  const path = `job/${encodeURIComponent(job.name)}`;
  const state = () => jenkins(`${path}/api/json?tree=inQueue,builds[number,building,result,duration,url,actions[lastBuiltRevision[SHA1]]]{0,8}`);
  let s = await state();
  if (s.builds.some((b) => hasSha(b, sha) && !b.building)) return undefined; // build ไปแล้ว ไม่มีอะไรให้รอ
  if (!take(sha)) return undefined;
  let label = `${job.name} (${job.branch} ${sha.slice(0, 7)})`;
  const before = Math.max(0, ...s.builds.filter((b) => !b.building).map((b) => b.number));
  const newest = Math.max(0, ...s.builds.map((b) => b.number));
  // commit ใหม่กว่าอาจเริ่ม build ไปก่อนเราเริ่มเฝ้า
  const running = s.builds.find((b) => b.building && revisions(b).length && !hasSha(b, sha) && contains(root, job.branch, revisions(b)[0].SHA1, sha))?.number;
  let later; // commit ใหม่กว่าที่ Jenkins build รวมของเราไปด้วย
  const end = Date.now() + TOTAL_WAIT;
  let idleSince = Date.now();
  while (Date.now() < end) {
    // ล้มก่อน checkout (ต่อ GitHub ไม่ได้) จะไม่มี commit ติดมา แต่ก็คือ build ของเรา
    let b = s.builds.find((x) => hasSha(x, sha)) ?? s.builds.find((x) => x.number > before && !x.building && !revisions(x).length);
    if (!b) {
      b = s.builds.findLast((x) => (x.number > newest || x.number === running) && revisions(x).length);
      const sha2 = b && revisions(b)[0].SHA1;
      if (b && later !== sha2) {
        if (!take(sha2)) return mark('done'); // push ถัดมามีตัวเฝ้าของมันเองแล้ว
        later = sha2;
        label += ` รวมอยู่ใน build ของ commit ใหม่กว่า ${sha2.slice(0, 7)}`;
      }
    }
    if (b && !b.building) {
      const stages = b.result === 'SUCCESS' ? [] : await jenkins(`${path}/${b.number}/wfapi/describe`, 1).then((d) => d.stages ?? [], () => []);
      const bad = stages.filter((x) => /FAILED|UNSTABLE|ABORTED/.test(x.status)).map((x) => x.name);
      mark('done');
      return `${label} #${b.number}: ${b.result} ใช้ ${minutes(b.duration)}${bad.length ? ` · stage ที่มีปัญหา: ${bad.join(', ')}` : ''} · ${b.url}`;
    }
    if (b || s.inQueue || s.builds.some((x) => x.building)) idleSince = Date.now();
    else if (Date.now() - idleSince > START_WAIT) {
      mark('none');
      return `${label}: ยังไม่มี build เริ่มใน ${minutes(START_WAIT)} — เช็ค GitHub webhook${job.branch === 'main' ? '' : ' หรือกด Build Now'}`;
    }
    await sleep(POLL);
    s = await state();
  }
  mark('none');
  return `${label}: เฝ้าครบ ${minutes(TOTAL_WAIT)} แล้ว build ยังไม่จบ`;
}

async function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const kind = trigger(input);
  if (!kind) return undefined;
  const root = git(input.cwd ?? process.cwd(), 'rev-parse', '--show-toplevel');
  if (!root || !existsSync(join(root, 'Jenkinsfile'))) return undefined;
  const [url, user, token] = ['URL', 'USER', 'TOKEN'].map((k) => env(`CLAUDE_PLUGIN_OPTION_JENKINS_${k}`));
  if (!url || !user || !token) return undefined;
  // plugin.json ตั้ง NODE_USE_SYSTEM_CA ให้เฉพาะ MCP server — hook ต้องเพิ่ม CA ของเครื่องเอง (Node ≥ 22.19)
  if (tls.setDefaultCACertificates) tls.setDefaultCACertificates([...tls.getCACertificates('default'), ...tls.getCACertificates('system')]);
  const want = tips(root, kind);
  if (!Object.keys(want).length) return undefined;
  // เน็ตสะดุดครั้งเดียวไม่ควรเลิกเฝ้า
  const jenkins = async (path, tries = 5) => {
    for (;;) {
      try {
        return await getJson(apiUrl(url, path), basicAuth(user, token));
      } catch (err) {
        if (--tries < 1) throw err;
        await sleep(POLL);
      }
    }
  };
  const asked = input.hook_event_name === 'UserPromptSubmit';
  try {
    const { jobs } = await jenkins('api/json?tree=jobs[name,buildable,lastBuild[actions[remoteUrls,lastBuiltRevision[SHA1,branch[name]]]],lastCompletedBuild[actions[remoteUrls,lastBuiltRevision[SHA1,branch[name]]]]]');
    const mine = matchJobs(jobs ?? [], git(root, 'remote', 'get-url', 'origin')).filter((j) => want[j.branch]);
    const lines = (await Promise.all(mine.map((j) => watch(jenkins, j, want[j.branch], { root, asked })))).filter(Boolean);
    return lines.length ? `ผล Jenkins ของ ${basename(root)}:\n${lines.map((l) => `- ${l}`).join('\n')}` : undefined;
  } catch (err) {
    return `เฝ้า Jenkins ไม่ได้: ${err.message}`;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const report = await main().catch(() => undefined);
  if (report) {
    console.error(`${report}\nแจ้งผลนี้ให้ผู้ใช้ทราบ ไม่ผ่าน → get_console_log ดูสาเหตุแล้วเสนอวิธีแก้ ห้าม push แก้เองโดยผู้ใช้ไม่ได้สั่ง`);
    process.exitCode = 2;
  }
}
