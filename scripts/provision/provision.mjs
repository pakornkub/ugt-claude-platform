#!/usr/bin/env node
// ตั้งค่า Jenkins / SonarQube / Keycloak / GitHub ให้โปรเจคใหม่ แทนการทำมือตาม docs/admin-handoff.md
// ค่าเริ่มต้นเป็น dry run · รันซ้ำได้ (ของที่มีแล้วไม่แตะ) · ไม่พิมพ์ token/secret ออกจอ · วิธีใช้: README.md
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { apiUrl, basicAuth, env, fetchError } from '../../plugins/ugt-devops-mcp/src/http.mjs';

const STEPS = ['nginx', 'keycloak', 'credentials', 'sonarqube', 'jobs', 'github'];

// ---------- pure helpers (provision.test.mjs) ----------
const xml = (s) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
const activeLines = (text) => text.split(/\r?\n/).filter((l) => /^\s*[A-Za-z_]\w*=/.test(l));

export function getEnv(text, key) {
  return text.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1].trim().replace(/^(["'])(.*)\1$/, '$2');
}

export function setEnv(text, key, value) {
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, 'm');
  return re.test(text) ? text.replace(re, () => line) : `${text}${text && !text.endsWith('\n') ? '\n' : ''}${line}\n`;
}

// ชื่อตัวแปรที่ยังเป็น placeholder หรือค่าจำเป็นที่ยังว่าง (คืนแค่ชื่อ ไม่คืนค่า)
const EMPTY_REQUIRED = /^\s*(DATABASE_URL|APP_PORT|BETTER_AUTH_SECRET|KEYCLOAK_CLIENT_ID|KEYCLOAK_CLIENT_SECRET)=\s*(""|'')?\s*$/;
export const unfilled = (text) =>
  activeLines(text).filter((l) => /CHANGE_ME|__[A-Z][A-Z_]*__/.test(l) || EMPTY_REQUIRED.test(l)).map((l) => l.slice(0, l.indexOf('=')).trim());

export function jobXml(source, { repo, branch }) {
  let out = source.replace(/<actions>[\s\S]*?<\/actions>/, '<actions/>').replace(/<authToken>[\s\S]*?<\/authToken>/, '');
  const swap = (re, to, what) => {
    if ((out.match(new RegExp(re, 'g')) ?? []).length !== 1) throw new Error(`job ต้นแบบต้องมี ${what} 1 ค่าพอดี`);
    out = out.replace(re, () => to);
  };
  swap(/<url>[^<]*<\/url>/, `<url>${xml(repo)}</url>`, 'repo URL');
  swap(/(?<=<hudson\.plugins\.git\.BranchSpec>\s*)<name>[^<]*<\/name>/, `<name>*/${xml(branch)}</name>`, 'branch');
  if (!/<lightweight>false<\/lightweight>/.test(out)) throw new Error('job ต้นแบบเปิด Lightweight checkout อยู่');
  return out;
}

function locationBlock(conf, path) {
  const start = conf.search(new RegExp(`^[ \\t]*location ${path} \\{`, 'm'));
  if (start < 0) return undefined;
  let depth = 0;
  for (let i = conf.indexOf('{', start); i < conf.length; i++) {
    if (conf[i] === '{') depth++;
    else if (conf[i] === '}' && --depth === 0) return conf.slice(start, i + 1);
  }
}
const blockPort = (block) => Number(block?.match(/proxy_pass http:\/\/[^:/;]+:(\d+)/)?.[1]) || undefined;

// port เดิมถ้ามี location แล้ว ไม่งั้นคู่ถัดไปที่ว่าง
// ponytail: เห็นเฉพาะ port ที่อยู่ใน nginx.conf — container ที่ไม่ผ่าน nginx ต้องเช็คด้วย `docker ps` เอง
export function nginxPlan(raw, { slug, like }) {
  const conf = raw.replace(/#.*$/gm, '');
  const used = [...conf.matchAll(/(?:proxy_pass http:\/\/|server )[\d.]+:(3\d{3})\b/g)].map((m) => Number(m[1]));
  const next = Math.max(3001, ...used) + 1;
  const model = locationBlock(conf, `/${like}`);
  if (!blockPort(model)) throw new Error(`ไม่พบ location /${like} ที่ชี้ไป host:port ใน nginx.conf`);
  return [slug, `${slug}-dev`].map((app, i) => {
    const port = blockPort(locationBlock(conf, `/${app}`));
    if (port) return { app, port, exists: true };
    const block = model.replaceAll(like, app).replace(`:${blockPort(model)}`, `:${next + i}`).replace(/^\s*\n/gm, '');
    return { app, port: next + i, exists: false, block: `${block}\n        location /${app}/api/cron/ { return 404; }` };
  });
}

// ---------- main ----------
async function main() {
  const { values: o } = parseArgs({
    options: {
      project: { type: 'string' }, dir: { type: 'string' }, name: { type: 'string' }, like: { type: 'string' },
      repo: { type: 'string' }, 'nginx-conf': { type: 'string' }, only: { type: 'string' },
      apply: { type: 'boolean', default: false }, build: { type: 'boolean', default: false },
    },
  });
  const slugOk = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s ?? '') && !s.endsWith('-dev');
  if (!slugOk(o.project) || !slugOk(o.like) || !o.dir) {
    throw new Error('ต้องมี --project <slug> --like <โปรเจคต้นแบบ> --dir <โฟลเดอร์โปรเจค> (slug ไม่ต้องใส่ -dev)');
  }
  const only = o.only?.split(',') ?? STEPS;
  const bad = only.filter((s) => !STEPS.includes(s));
  if (bad.length) throw new Error(`--only ไม่รู้จัก: ${bad} (มี ${STEPS})`);
  if (o.build && o.only) throw new Error('--build ใช้คู่กับ --only ไม่ได้ — ต้องตรวจครบทุกขั้นก่อนสั่ง build');
  const slug = o.project;
  const name = o.name ?? slug;
  const repo = (o.repo ?? execFileSync('git', ['-C', o.dir, 'remote', 'get-url', 'origin'], { encoding: 'utf8' })).trim();
  const ghRepo = repo.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1];
  if (!ghRepo) throw new Error('repo ต้องเป็น https://github.com/<owner>/<name>.git (ใส่ --repo ถ้า remote เป็นแบบอื่น)');
  const apps = [
    { app: slug, branch: 'main', label: name, file: join(o.dir, '.env') },
    { app: `${slug}-dev`, branch: 'develop', label: `${name} (Dev)`, file: join(o.dir, '.env.dev') },
  ];
  const read = (a) => (existsSync(a.file) ? readFileSync(a.file, 'utf8') : undefined);

  let changes = 0;
  let blocked = 0;
  const ok = (msg) => console.log(`  =  ${msg}`);
  const block = (msg) => { blocked++; console.log(`  !  ${msg}`); };
  const change = async (msg, run) => {
    if (o.apply) await run();
    changes++; // หลัง run — รายการที่ล้มเหลวไม่นับว่าทำแล้ว
    console.log(`  ${o.apply ? '✓ ' : '+ '} ${msg}`);
  };
  const need = (...names) => {
    const missing = names.filter((n) => !env(n));
    if (missing.length) block(`ข้าม — ไม่มี ${missing.join(', ')}`);
    return !missing.length;
  };
  // allow: status ที่ผู้เรียกจัดการเอง · ข้อความ error ไม่ใส่ body เพราะอาจสะท้อน secret กลับมา
  const http = async (url, init = {}, allow = []) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000), ...init }).catch((e) => { throw fetchError(e, url); });
    if (!res.ok && !allow.includes(res.status)) throw new Error(`${res.status} ${res.statusText} — ${init.method ?? 'GET'} ${url.pathname}`);
    return res;
  };
  const jenkins = (path, init = {}, allow) =>
    http(apiUrl(env('JENKINS_URL'), path), { ...init, headers: { ...init.headers, Authorization: basicAuth(env('JENKINS_USER'), env('JENKINS_TOKEN')) } }, allow);
  const sonar = (path, params, method = 'GET', allow) => {
    const url = apiUrl(env('SONARQUBE_URL'), path);
    const body = new URLSearchParams(params);
    if (method === 'GET') url.search = body;
    return http(url, { method, body: method === 'POST' ? body : undefined, headers: { Authorization: basicAuth(env('SONARQUBE_TOKEN'), '') } }, allow);
  };
  const JENKINS = ['JENKINS_URL', 'JENKINS_USER', 'JENKINS_TOKEN'];
  const created = new Set(); // client ที่ (จะ) สร้างรอบนี้ → secret จะถูกเติมให้
  const portPlan = () => nginxPlan(readFileSync(o['nginx-conf'], 'utf8'), { slug, like: o.like });

  const steps = {
    nginx() {
      if (!o['nginx-conf']) return ok('ข้าม — ไม่ได้ใส่ --nginx-conf');
      const plan = portPlan();
      for (const [i, p] of plan.entries()) {
        ok(`${p.app} → port ${p.port}${p.exists ? ' (มี location แล้ว)' : ' (ว่าง)'}`);
        const text = read(apps[i]);
        if (text !== undefined && getEnv(text, 'APP_PORT') !== String(p.port)) block(`${apps[i].file}: APP_PORT ต้องเป็น ${p.port}`);
      }
      const blocks = plan.filter((p) => !p.exists).map((p) => p.block);
      if (blocks.length) console.log(`\n     วางใน server { } ของ nginx.conf แล้ว nginx -t ก่อน reload (script นี้ไม่แก้ nginx ให้):\n\n${blocks.join('\n\n')}\n`);
    },

    async keycloak() {
      const envs = apps.map(read).filter((t) => t !== undefined);
      if (envs.length && envs.every((t) => getEnv(t, 'KEYCLOAK_CLIENT_ID') === undefined)) return ok('ข้าม — โปรเจคไม่ได้ใช้ Keycloak (ไม่มี KEYCLOAK_CLIENT_ID ใน .env)');
      if (!need('KEYCLOAK_ISSUER', 'APP_ORIGIN')) return;
      const issuer = env('KEYCLOAK_ISSUER');
      const callback = (origin, app) => `${origin.replace(/\/$/, '')}/${app}/api/auth/callback/keycloak`;
      for (const a of apps) {
        const redirectUris = [callback(env('APP_ORIGIN'), a.app)];
        if (a.app !== slug) redirectUris.push(callback('http://localhost:3000', a.app));
        // หน้า login สาธารณะบอกได้ว่า client / redirect URI / PKCE ถูกไหม โดยไม่ต้องมีสิทธิ์อ่าน client
        const url = apiUrl(issuer, 'protocol/openid-connect/auth');
        url.search = new URLSearchParams({ client_id: a.app, redirect_uri: redirectUris[0], response_type: 'code', scope: 'openid' });
        const res = await http(url, { redirect: 'manual', headers: { 'Accept-Language': 'en' } }, [302, 303, 400]);
        const page = await res.text();
        if (res.status < 400) {
          if ((res.headers.get('location') ?? '').includes('code_challenge_method')) ok(`client ${a.app} มีแล้ว · redirect URI และ PKCE ถูก`);
          else block(`client ${a.app} มีแล้ว แต่ไม่ได้บังคับ PKCE S256`);
          const text = read(a);
          if (text && unfilled(text).includes('KEYCLOAK_CLIENT_SECRET')) block(`${a.file}: copy secret จาก Keycloak → Clients → ${a.app} → Credentials`);
          continue;
        }
        if (!/client not found/i.test(page)) { block(`client ${a.app} มีแล้ว แต่ redirect URI ไม่ตรงกับ ${redirectUris[0]}`); continue; }
        if (read(a) === undefined) { block(`ไม่พบ ${a.file} — ต้องมีก่อน จะได้มีที่เก็บ secret`); continue; }
        if (o.apply && !need('KEYCLOAK_INITIAL_TOKEN')) return;
        created.add(a.app);
        await change(`สร้าง client ${a.app} แล้วเขียน secret ลง ${a.file}`, async () => {
          const r = await http(apiUrl(issuer, 'clients-registrations/default'), {
            method: 'POST',
            headers: { Authorization: `Bearer ${env('KEYCLOAK_INITIAL_TOKEN')}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clientId: a.app, name: a.label, protocol: 'openid-connect', publicClient: false,
              standardFlowEnabled: true, implicitFlowEnabled: false, directAccessGrantsEnabled: false, serviceAccountsEnabled: false,
              redirectUris, webOrigins: ['+'], attributes: { 'pkce.code.challenge.method': 'S256' },
            }),
          });
          const { secret } = await r.json();
          if (!secret) throw new Error(`Keycloak ไม่คืน secret ของ ${a.app} — copy จากหน้า Credentials เอง`);
          writeFileSync(a.file, setEnv(setEnv(read(a), 'KEYCLOAK_CLIENT_ID', a.app), 'KEYCLOAK_CLIENT_SECRET', secret));
        });
      }
    },

    async credentials() {
      if (!need(...JENKINS)) return;
      const store = 'credentials/store/system/domain/_';
      const [prod, dev] = apps.map(read);
      for (const [i, a] of apps.entries()) {
        const id = `env-${a.app}`;
        if ((await jenkins(`${store}/credential/${id}/api/json`, {}, [404])).ok) {
          if (created.has(a.app)) block(`credential ${id} เป็นไฟล์เก่า แต่ KEYCLOAK_CLIENT_SECRET เปลี่ยนรอบนี้ — อัปโหลด ${a.file} ทับเองใน Jenkins`);
          else ok(`credential ${id} มีแล้ว (ไม่ได้เทียบเนื้อไฟล์)`);
          continue;
        }
        const text = read(a);
        if (text === undefined) { block(`ไม่พบ ${a.file}`); continue; }
        if (!o['nginx-conf']) { block(`ยังไม่อัปโหลด ${id} — ใส่ --nginx-conf เพื่อเช็ค APP_PORT ก่อน`); continue; }
        const { port } = portPlan()[i];
        if (getEnv(text, 'APP_PORT') !== String(port)) { block(`ยังไม่อัปโหลด ${id} — APP_PORT ต้องเป็น ${port}`); continue; }
        const missing = unfilled(text).filter((k) => !(created.has(a.app) && !o.apply && k.startsWith('KEYCLOAK_CLIENT_')));
        if (missing.length) { block(`${a.file} ยังกรอกไม่ครบ: ${missing.join(', ')}`); continue; }
        const db = getEnv(text, 'DATABASE_URL');
        if (db && prod && dev && getEnv(prod, 'DATABASE_URL') === getEnv(dev, 'DATABASE_URL')) { block('.env กับ .env.dev ใช้ DATABASE_URL เดียวกัน'); continue; }
        await change(`อัปโหลด ${a.file} เป็น credential ${id}`, () => {
          const cls = 'org.jenkinsci.plugins.plaincredentials.impl.FileCredentialsImpl';
          return jenkins(`${store}/createCredentials`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/xml' },
            body: `<${cls}><scope>GLOBAL</scope><id>${id}</id><description>${xml(a.label)}</description><fileName>.env</fileName><secretBytes>${Buffer.from(text).toString('base64')}</secretBytes></${cls}>`,
          });
        });
      }
    },

    async sonarqube() {
      if (!need('SONARQUBE_URL', 'SONARQUBE_TOKEN')) return;
      const gateOf = async (project) => (await (await sonar('api/qualitygates/get_by_project', { project })).json()).qualityGate.name;
      const gateName = await gateOf(o.like);
      for (const a of apps) {
        const exists = (await sonar('api/components/show', { component: a.app }, 'GET', [404])).ok;
        if (exists) ok(`project ${a.app} มีแล้ว`);
        else await change(`สร้าง project ${a.app}`, () => sonar('api/projects/create', { project: a.app, name: a.label }, 'POST'));
        if (exists && (await gateOf(a.app)) === gateName) ok(`${a.app} ใช้ Quality Gate "${gateName}" แล้ว`);
        else await change(`ผูก Quality Gate "${gateName}" กับ ${a.app}`, () => sonar('api/qualitygates/select', { projectKey: a.app, gateName }, 'POST'));
      }
    },

    async jobs() {
      if (!need(...JENKINS)) return;
      let model;
      for (const a of apps) {
        const res = await jenkins(`job/${a.app}/config.xml`, {}, [404]);
        if (res.ok) {
          const cur = await res.text();
          const right = cur.includes(`<name>*/${a.branch}</name>`) && cur.includes(`github.com/${ghRepo}`);
          if (right) ok(`job ${a.app} มีแล้ว`);
          else block(`job ${a.app} มีแล้ว แต่ repo หรือ branch ไม่ใช่ ${ghRepo} */${a.branch}`);
          continue;
        }
        model ??= await (await jenkins(`job/${o.like}/config.xml`)).text();
        const body = jobXml(model, { repo, branch: a.branch });
        await change(`สร้าง job ${a.app} (${ghRepo} */${a.branch}) ตามแบบ ${o.like}`, () =>
          jenkins(`createItem?name=${a.app}`, { method: 'POST', headers: { 'Content-Type': 'application/xml' }, body }));
      }
    },

    async github() {
      if (!need('JENKINS_URL')) return;
      const url = apiUrl(env('JENKINS_URL'), 'github-webhook/').href;
      const gh = (args, input) => execFileSync('gh', ['api', `repos/${ghRepo}/hooks`, ...args], { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] });
      if (JSON.parse(gh([])).some((h) => h.active && h.config.url === url)) return ok(`webhook ของ ${ghRepo} มีแล้ว`);
      await change(`สร้าง webhook ${ghRepo} → ${url}`, () =>
        gh(['--input', '-'], JSON.stringify({ name: 'web', active: true, events: ['push'], config: { url, content_type: 'json', insecure_ssl: '0' } })));
    },
  };

  console.log(`${o.apply ? 'APPLY' : 'DRY RUN — ยังไม่สร้างอะไร'} · ${slug} + ${slug}-dev · ต้นแบบ ${o.like}`);
  for (const step of STEPS.filter((s) => only.includes(s))) {
    console.log(`\n[${step}]`);
    // ระบบหนึ่งล่มไม่ควรซ่อนผลของระบบอื่น
    try { await steps[step](); } catch (err) { block(err.message); }
  }

  if (o.build) {
    console.log('\n[build]');
    if (blocked) block('ยังไม่สั่ง build เพราะมีรายการ ! ค้างอยู่');
    else if (need(...JENKINS)) {
      for (const a of apps) {
        const res = await jenkins(`job/${a.app}/api/json?tree=lastBuild[number]`, {}, [404]);
        if (res.ok && (await res.json()).lastBuild) ok(`job ${a.app} เคย build แล้ว`);
        else await change(`สั่ง build แรกของ ${a.app} (deploy จริง)`, () => jenkins(`job/${a.app}/build`, { method: 'POST' }));
      }
    }
  }
  console.log(`\n${o.apply ? 'ทำแล้ว' : 'จะทำ'} ${changes} รายการ · ต้องแก้เอง ${blocked} รายการ`);
  if (blocked) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(`หยุด: ${err.message}`); process.exitCode = 1; });
}
