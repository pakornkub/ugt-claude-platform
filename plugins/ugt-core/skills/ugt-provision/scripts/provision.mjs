#!/usr/bin/env node
// ตั้งค่า Jenkins / SonarQube / Keycloak / GitHub ให้โปรเจคใหม่ แทนการทำมือตาม docs/admin-handoff.md
// ค่าเริ่มต้นเป็น dry run · รันซ้ำได้ (ของที่มีแล้วไม่แตะ ยกเว้น credential ที่สั่งด้วย --update-env) · ไม่พิมพ์ token/secret ออกจอ · วิธีใช้: ../SKILL.md
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const STEPS = ['nginx', 'keycloak', 'mail', 'local', 'credentials', 'sonarqube', 'jobs', 'github'];

// ---------- pure helpers (provision.test.mjs) ----------
const env = (name) => process.env[name]?.trim() || undefined;
// relative join: new URL('/api/x', base) ทิ้ง path อย่าง /jenkins/ ของ reverse proxy
const apiUrl = (base, path) => new URL(path.replace(/^\/+/, ''), base.endsWith('/') ? base : `${base}/`);
const basicAuth = (user, pass) => `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`;
// fetch บอกแค่ "fetch failed" — เหตุจริง (TLS, DNS) อยู่ใน cause
const fetchError = (err, url) => {
  const why = err.cause?.code ?? err.cause?.message ?? '';
  const tls = /CERT|SIGNATURE/.test(why) ? ' — เครื่องนี้ไม่เชื่อ certificate ของ server ลองตั้ง NODE_USE_SYSTEM_CA=1' : '';
  return new Error(`${err.message} (${why}) — ${url.origin}${tls}`);
};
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
const EMPTY_REQUIRED = /^\s*(DATABASE_URL|DB_HOST|DB_DATABASE|DB_USERNAME|DB_PASSWORD|APP_PORT|BETTER_AUTH_SECRET|KEYCLOAK_CLIENT_ID|KEYCLOAK_CLIENT_SECRET|SMTP_HOST|SMTP_FROM)=\s*(""|'')?\s*$/;
export const unfilled = (text) =>
  activeLines(text).filter((l) => /CHANGE_ME|__[A-Z][A-Z_]*__/.test(l) || EMPTY_REQUIRED.test(l)).map((l) => l.slice(0, l.indexOf('=')).trim());

// credential = ของคนที่รัน: job ต้นแบบผูกกับ credential ของเจ้าของมัน ห้ามติดมาด้วย
export function jobXml(source, { repo, branch, credential, disabled = false }) {
  let out = source.replace(/\s*<credentialsId>[^<]*<\/credentialsId>/g, '').replace(/<actions>[\s\S]*?<\/actions>/, '<actions/>').replace(/<authToken>[\s\S]*?<\/authToken>/, '');
  const swap = (re, to, what) => {
    if ((out.match(new RegExp(re, 'g')) ?? []).length !== 1) throw new Error(`job ต้นแบบต้องมี ${what} 1 ค่าพอดี`);
    out = out.replace(re, () => to);
  };
  swap(/<url>[^<]*<\/url>/, `<url>${xml(repo)}</url><credentialsId>${xml(credential)}</credentialsId>`, 'repo URL');
  swap(/(?<=<hudson\.plugins\.git\.BranchSpec>\s*)<name>[^<]*<\/name>/, `<name>*/${xml(branch)}</name>`, 'branch');
  if (!/<lightweight>false<\/lightweight>/.test(out)) throw new Error('job ต้นแบบเปิด Lightweight checkout อยู่');
  swap(/<disabled>[^<]*<\/disabled>/, `<disabled>${disabled}</disabled>`, 'disabled');
  return out;
}

// sa เข้าได้ทุก database บน server — ห้ามเป็น login ของแอป (sqlserver://…;user=sa · mssql://sa:… · Laravel DB_URL / DB_USERNAME)
// driver ตัดช่องว่างและ { } ออกเอง → user = sa และ user={sa} คือ sa · Python: odbc_connect=…UID%3Dsa… ต้องถอด %XX ก่อน
// ไม่ใช้ decodeURIComponent: รหัสผ่านที่มี % ดิบทำให้ throw
const decoded = (value = '') => value.replace(/%([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
export const usesSa = (text) =>
  ['DATABASE_URL', 'DB_URL'].some((key) => /[;?&=]\s*(?:user(?:name| ?id)?|uid)\s*=\s*\{?\s*sa\s*\}?\s*(?:[;&]|$)|:\/\/sa[:@]/i.test(decoded(getEnv(text, key)))) || /^sa$/i.test(getEnv(text, 'DB_USERNAME') ?? '');

// Laravel ไม่ใช้ DATABASE_URL — อ่าน DB_URL หรือ DB_HOST + DB_DATABASE
export const sameDb = (a, b) => {
  const same = (key) => Boolean(getEnv(a, key)) && getEnv(a, key) === getEnv(b, key);
  return same('DATABASE_URL') || same('DB_URL') || (same('DB_HOST') && same('DB_DATABASE'));
};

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

const standardBlock = (host, app) => `        location /${app} {
            proxy_pass http://${host}:3000/${app};
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "";
            proxy_buffer_size 128k;
            proxy_buffers 4 256k;
            proxy_busy_buffers_size 256k;
        }`;

const WINDOW = 50;
// เช็คทีละ 50 port จาก 3000 หยุดเมื่อเจอช่วงที่ว่างทั้งช่วง · extra = port ใน .env ที่อาจอยู่นอกช่วง
// shortcut: container ที่ปิดอยู่ดูเหมือนว่าง, ใส่ --nginx-conf เพื่อเช็คซ้ำเมื่อต้องการความแน่นอน
export async function busyPorts(isOpen, extra = []) {
  const busy = [];
  const check = async (ports) => {
    const open = await Promise.all(ports.map(isOpen));
    const hit = ports.filter((_, i) => open[i]);
    busy.push(...hit);
    return hit.length;
  };
  let from = 3000;
  while (from < 4000 && await check(Array.from({ length: WINDOW }, (_, i) => from + i))) from += WINDOW;
  if (from === 3000) throw new Error('ไม่เจอแอปที่ port 3000-3049 เลย — DOCKER_HOST_IP น่าจะผิดเครื่อง');
  if (from >= 4000) throw new Error('ไม่มีช่วง port ว่างใน 3000-3999');
  await check(extra.filter((p) => p >= from + WINDOW && p < 4000));
  return busy;
}

// ต่อติด = มีแอปรับอยู่ · ถูกปฏิเสธ = ว่าง · อย่างอื่น (timeout, firewall) = ไม่รู้ → หยุด ห้ามนับว่าว่าง
export const portOpen = (host) => (port) => new Promise((resolve, reject) => {
  const fail = (why) => reject(new Error(`เช็ค port ${port} บน Docker host ไม่ได้ (${why}) — ต้องอยู่ในเครือข่ายบริษัทหรือต่อ VPN`));
  const socket = connect({ host, port });
  socket.setTimeout(8000, () => { socket.destroy(); fail('timeout'); });
  socket.on('connect', () => { socket.destroy(); resolve(true); });
  socket.on('error', (e) => { if (e.code === 'ECONNREFUSED') resolve(false); else fail(e.code); });
});

// port เดิมถ้ามี location แล้ว ไม่งั้นคู่ที่อยู่ใน .env (own) ถ้ายังว่าง ไม่งั้นคู่ถัดไปที่ว่าง
// 3000/3001 = ค่าเริ่มต้นของ template ไม่นับว่าเลือกแล้ว
// raw (nginx.conf) ไม่บังคับ — ไม่ใส่ก็ใช้ block มาตรฐาน + port ที่สแกนได้ (busy)
export function nginxPlan(raw = '', { slug, like, own = [], host, busy = [], noDev = false }) {
  const conf = raw.replace(/#.*$/gm, '');
  const used = [...busy, ...[...conf.matchAll(/(?:proxy_pass http:\/\/|server )[\d.]+:(3\d{3})\b/g)].map((m) => Number(m[1]))];
  const next = Math.max(3001, ...used) + 1;
  const names = noDev ? [slug] : [slug, `${slug}-dev`];
  const keep = own.length === names.length && new Set(own).size === own.length && own.every((p) => p > 3001 && p < 4000 && !used.includes(p));
  const free = keep ? own : [next, next + 1];
  const model = raw ? locationBlock(conf, `/${like}`) : standardBlock(host, like);
  if (!blockPort(model)) throw new Error(`ไม่พบ location /${like} ที่ชี้ไป host:port ใน nginx.conf`);
  return names.map((app, i) => {
    const current = locationBlock(conf, `/${app}`);
    const port = blockPort(current);
    if (port) return { app, port, exists: true };
    if (current) throw new Error(`location /${app} มีแล้วแต่อ่าน port ไม่ได้ (ชี้ไป upstream?) — ใส่ port จริงใน .env แล้วรันโดยไม่ใส่ --nginx-conf`);
    const block = model.replaceAll(like, app).replace(`:${blockPort(model)}`, `:${free[i]}`).replace(/^\s*\n/gm, '');
    return { app, port: free[i], exists: false, block: `${block}\n        location /${app}/api/cron/ { return 404; }` };
  });
}

// ---------- ข้อความ ----------
// ชื่อและลำดับเดียวกับตารางใน SKILL.md
const GUIDE = ['ไฟล์และ branch พร้อม', 'กรอก provision.env', 'สร้าง database', 'กรอก .env', 'รัน script', 'วาง nginx', 'Build dev', 'ทดสอบ dev', 'Build prod', 'ตั้ง backup'];
const title = (n) => `ข้อ ${n}/${GUIDE.length} · ${GUIDE[n - 1]}`;
const LABEL = { nginx: 'Port / nginx', keycloak: 'Keycloak', mail: 'Mail', local: '.env.local', credentials: 'Credential', sonarqube: 'SonarQube', jobs: 'Jenkins job', github: 'Webhook', build: 'Build dev' };

// คืน [ข้อ, สิ่งที่ต้องทำ, เสร็จเมื่อ, ระวัง] · pending = ส่วนที่มีรายการ + ในรอบนี้
// บรรทัดที่ cicd-setup เขียนไว้ใน docs/admin-handoff.md เมื่อโปรเจคไม่มี dev
const NO_DEV_LINE = /environment เดียว \(prod\)/;

export async function nextStep({ slug, noDev, blockFile, apply, build, only, problems, pending, updated = [], updateEnv = false, routed, isGreen, hasBuild }) {
  // ค่าใหม่ถึงแอปตอน deploy เท่านั้น · ยังไม่เคย build = ยังตั้งค่าไม่จบ ไปต่อตามลำดับปกติ · เช็คไม่ได้ = บอกให้ build ไว้ก่อน
  const rebuild = [];
  for (const app of updated) if (await hasBuild(app).catch(() => true)) rebuild.push(app);
  const buildNow = rebuild.map((app) => `Jenkins → ${app} → Build Now (ค่าใหม่มีผลหลัง build)`);
  const prodBuild = rebuild.includes(slug) ? `build ของ ${slug} ขึ้น prod ทันที` : undefined;
  if (problems) return [5, [...buildNow, 'แก้เรื่องใน 🔴 ข้างบน', updated.length ? 'รันซ้ำโดยเหลือ --update-env เฉพาะตัวที่ยังไม่ผ่าน' : 'รันคำสั่งเดิมซ้ำ', ...(pending.length && !apply ? [`ไม่อยากรอ → สร้างส่วนที่พร้อมก่อน: --only ${pending} --apply${build ? ' (เอา --build ออก)' : ''}${updateEnv && !pending.includes('credentials') ? ' (เอา --update-env ออก)' : ''}`] : [])], 'ไม่มี 🔴', prodBuild];
  if (pending.length && !apply) return [String(pending) === 'build' ? 7 : 5, ['ตรวจรายการ + ข้างบน', 'ถูกแล้ว → รันคำสั่งเดิมโดยเติม --apply'], 'ทุกรายการขึ้น ✓'];
  if (rebuild.length) {
    return [5, [...buildNow, ...(pending.some((p) => p !== 'credentials') ? ['รันคำสั่งเดิมโดยไม่ใส่ --apply และ --update-env'] : [])],
      'build เป็นสีเขียว และแอปใช้ค่าใหม่', prodBuild];
  }
  if (pending.length && !build) return [5, [`รันคำสั่งเดิมโดยไม่ใส่ --apply${updated.length ? ' และ --update-env' : ''} อีกครั้ง`, ...(updated.length ? ['แอปใช้งานอยู่แล้วแต่ job ใช้ชื่ออื่น → build job นั้นใหม่ ค่าใหม่จึงมีผล'] : [])], 'จะทำ 0 รายการ'];
  if (only) return [5, ['รันให้ครบทุกส่วน: ไม่ใส่ --only'], 'จะทำ 0 รายการ'];
  if (pending.includes('build')) return [7, [`Jenkins → ${slug}-dev → ดูผล build`], 'build เป็นสีเขียว'];
  if (!routed) {
    return [6, [...(blockFile ? [`เปิด ${blockFile} แล้ววางเนื้อหาใน server { } ของ nginx`] : []), 'nginx -t → reload', 'รันคำสั่งเดิมซ้ำ'], `script พาไปข้อ ${noDev ? 9 : 7}`, `อย่าเพิ่ง push เข้า main${noDev ? '' : ' / develop'} จนกว่าจะ reload เสร็จ`];
  }
  const notify = 'Jenkins → Manage Jenkins → System → Global properties → ดูว่า NOTIFY_FROM มีค่า';
  if (!noDev && !(await isGreen(`${slug}-dev`))) {
    return [7, [notify, `Jenkins → ${slug}-dev → Build Now (เคย build แล้วไม่เขียว → แก้ก่อน)`], 'build เป็นสีเขียว (เหลืองยังไม่ผ่าน)', `อย่ากด ${slug} เพราะเป็น prod`];
  }
  // script ไม่รู้ว่าทดสอบผ่านหรือยัง จึงหยุดที่ข้อ 8 จน prod เขียว
  if (await isGreen(slug)) return [10, [`ตั้ง backup ของ database${noDev ? '' : ' ทั้งสองตัว'} รวม transaction log`, 'ตั้ง backup ของ folder ไฟล์แนบ'], 'ผู้ดูแล backup ยืนยัน'];
  if (await hasBuild(slug)) return [9, [`Jenkins → ${slug} → ดูผล build ล่าสุด`, 'ไม่เขียว → แก้แล้ว build ใหม่'], 'build เป็นสีเขียว (เหลืองยังไม่ผ่าน)', noDev ? undefined : 'ยังไม่ได้ทดสอบ dev → ทำข้อ 8 ก่อน'];
  if (noDev) return [9, [notify, `Jenkins → ${slug} → Enable → Build Now`], 'build เป็นสีเขียว (เหลืองยังไม่ผ่าน)', 'build นี้ขึ้น prod ทันที ไม่มี dev ให้ลองก่อน'];
  return [8, ['login และทดสอบที่ dev (Next.js: /ugt-nextjs-system-test)'], `dev ใช้งานได้จริง → ไป${title(9)}`];
}

// ---------- สถานะให้แผง /ugt-map ----------
// คืนเนื้อไฟล์ใหม่ หรือ undefined ถ้าไม่ต้องเขียน · คง test / backup ที่ skill อื่นจดไว้
// ไม่ถอยหลัง: dry run ที่มีรายการใหม่บนโปรเจคที่ขึ้น prod แล้วได้ข้อ 5 ทั้งที่ของเดิมยังเสร็จอยู่ · จดผิดจริง → ลบ "server" ในไฟล์แล้วรันใหม่
export function deployStatus(text, { step, noDev, date }) {
  const all = text.trim() ? JSON.parse(text) : {};
  if (all === null || typeof all !== 'object' || Array.isArray(all)) throw new Error('ไม่ใช่ JSON object');
  const old = all.server;
  // เลขที่แผนที่อ่านไม่ได้ (แก้มือผิด เช่น "10" หรือ 99) = ไม่เคยจด ไม่งั้นค่าเสียจะกันการจดตลอดไป
  const isValid = Number.isInteger(old?.step) && old.step >= 1 && old.step <= GUIDE.length;
  if (isValid && old.noDev === noDev && old.step >= step) return undefined;
  return `${JSON.stringify({ ...all, server: { step, noDev, date } }, null, 2)}\n`;
}

// ---------- main ----------
async function main() {
  const { values: o } = parseArgs({
    options: {
      project: { type: 'string' }, dir: { type: 'string' }, name: { type: 'string' }, like: { type: 'string', default: 'ugt-hrms' },
      repo: { type: 'string' }, 'nginx-conf': { type: 'string' }, only: { type: 'string' },
      apply: { type: 'boolean', default: false }, build: { type: 'boolean', default: false },
      'no-dev': { type: 'boolean', default: false },
      'update-env': { type: 'string' }, // ทับ credential ที่มีแล้ว: dev, prod หรือ dev,prod
      'allow-sa': { type: 'boolean', default: false }, // ข้อยกเว้นรายโปรเจค ผู้ใช้ต้องสั่งเอง
    },
  });
  const slugOk = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s ?? '') && !s.endsWith('-dev');
  if (!slugOk(o.project) || !slugOk(o.like) || !o.dir) {
    throw new Error('ต้องมี --project <slug> --dir <โฟลเดอร์โปรเจค> และ --like ต้องเป็น slug (slug ไม่ต้องใส่ -dev)');
  }
  const only = o.only?.split(',') ?? STEPS;
  const bad = only.filter((s) => !STEPS.includes(s));
  if (bad.length) throw new Error(`--only ไม่รู้จัก: ${bad} (มี ${STEPS})`);
  if (o.build && o.only) throw new Error('--build ใช้คู่กับ --only ไม่ได้ — ต้องตรวจครบทุกขั้นก่อนสั่ง build');
  const noDev = o['no-dev'];
  if (o.build && noDev) throw new Error('--build สั่งได้เฉพาะ dev — โปรเจคที่ไม่มี dev ให้กด Build Now เอง');
  // ต้องระบุ environment เอง: Jenkins ไม่ให้อ่านไฟล์เดิม จึงเทียบหรือสำรองก่อนทับไม่ได้ และไฟล์ในเครื่องอาจเก่ากว่า
  const updateEnv = o['update-env']?.split(',') ?? [];
  if (updateEnv.some((e) => !(noDev ? ['prod'] : ['dev', 'prod']).includes(e))) throw new Error(`--update-env ต้องเป็น ${noDev ? 'prod' : 'dev, prod หรือ dev,prod'}`);
  if (updateEnv.length && !only.includes('credentials')) throw new Error('--update-env ต้องมี credentials อยู่ใน --only');
  if (updateEnv.length && o.build) throw new Error('--update-env ใช้คู่กับ --build ไม่ได้ — อัปเดตก่อน แล้วค่อยสั่ง build');
  // ไม่เดาจากการไม่มี .env.dev (อาจแค่ลืม): ต้องสั่งเอง และต้องไม่ขัดกับไฟล์ในโปรเจค
  const handoff = join(o.dir, 'docs', 'admin-handoff.md');
  const declared = existsSync(handoff) && NO_DEV_LINE.test(readFileSync(handoff, 'utf8'));
  if (!noDev && declared) throw new Error('docs/admin-handoff.md ระบุว่าไม่มี dev — เติม --no-dev (หรือแก้ไฟล์ ถ้าจะมี dev)');
  const devFile = ['docker-compose.dev.yml', '.env.dev'].find((f) => existsSync(join(o.dir, f)));
  if (noDev && devFile) throw new Error(`ใส่ --no-dev แต่โปรเจคมี ${devFile} — ถ้ามี dev: เอา --no-dev ออก และลบบรรทัด "ไม่มี dev" ใน docs/admin-handoff.md (ถ้ามี) · ถ้าไม่มี dev: ลบหรือย้าย ${devFile} ออก`);
  if (noDev && !declared) throw new Error('ใส่ --no-dev แต่ docs/admin-handoff.md ไม่ได้ระบุไว้ — ถ้าตั้งใจไม่มี dev ให้เพิ่มบรรทัด: มี environment เดียว (prod) ไม่มี dev');
  const slug = o.project;
  const name = o.name ?? slug;
  const repo = (o.repo ?? execFileSync('git', ['-C', o.dir, 'remote', 'get-url', 'origin'], { encoding: 'utf8' })).trim();
  const ghRepo = repo.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1];
  if (!ghRepo) throw new Error('repo ต้องเป็น https://github.com/<owner>/<name>.git (ใส่ --repo ถ้า remote เป็นแบบอื่น)');
  const apps = [
    { app: slug, env: 'prod', branch: 'main', label: name, file: join(o.dir, '.env') },
    { app: `${slug}-dev`, env: 'dev', branch: 'develop', label: `${name} (Dev)`, file: join(o.dir, '.env.dev') },
  ].slice(0, noDev ? 1 : 2);
  const read = (a) => (existsSync(a.file) ? readFileSync(a.file, 'utf8') : undefined);

  let changes = 0;
  const pending = new Set();
  let part = '';
  let label = '';
  let preview = '';
  const problems = []; // พิมพ์รวมท้ายสุด จะได้ไม่จมอยู่กลางรายการ
  const line = (mark, msg) => console.log(`  ${mark}  ${label.padEnd(13)}${msg}`);
  const ok = (msg) => line('=', msg);
  const block = (msg) => problems.push(`${label}: ${msg}`);
  const change = async (msg, run) => {
    if (o.apply) await run();
    pending.add(part);
    changes++; // หลัง run — รายการที่ล้มเหลวไม่นับว่าทำแล้ว
    line(o.apply ? '✓' : '+', msg);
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
  const builds = async (app, which) => {
    const res = await jenkins(`job/${app}/api/json?tree=${which}[number]`, {}, [404]);
    return res.ok && Boolean((await res.json())[which]);
  };
  const JENKINS = ['JENKINS_URL', 'JENKINS_USER', 'JENKINS_TOKEN'];
  const created = new Set(); // client ที่ (จะ) สร้างรอบนี้ → secret จะถูกเติมให้
  // ยังไม่มี location → nginx ตอบ 404 · คำตอบอื่น (502 container ยังไม่ขึ้น, 500, 401) = มีแล้ว
  const routed = async (app) => {
    if (!env('APP_ORIGIN')) throw new Error('เช็คไม่ได้ — ยังไม่ได้กรอก APP_ORIGIN ใน provision.env');
    const url = apiUrl(env('APP_ORIGIN'), `${app}/api/health`);
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) }).catch((e) => { throw fetchError(e, url); });
    return res.status !== 404;
  };
  // ถามของจริงทุกตัว: มี location ใน --nginx-conf ไม่ได้แปลว่า reload แล้ว
  const allRouted = async () => (await Promise.all(apps.map((a) => routed(a.app)))).every(Boolean);
  const planPorts = async () => {
    const raw = o['nginx-conf'] && readFileSync(o['nginx-conf'], 'utf8');
    const own = apps.map((a) => Number(getEnv(read(a) ?? '', 'APP_PORT')));
    const host = env('DOCKER_HOST_IP');
    if (!host) {
      if (!raw) throw new Error('หา port ไม่ได้ — ใส่ DOCKER_HOST_IP ใน provision.env (หรือ --nginx-conf)');
      return nginxPlan(raw, { slug, like: o.like, own, noDev });
    }
    let busy = await busyPorts(portOpen(host), own);
    // port ของเราเองที่ deploy แล้วไม่นับว่าชน (503 = แอปเราที่ database ล่ม)
    const mine = await Promise.all(apps.map((a, i) => busy.includes(own[i])
      && fetch(`http://${host}:${own[i]}/${a.app}/api/health`, { signal: AbortSignal.timeout(10_000) }).then((r) => (r.ok || r.status === 503) && /json/.test(r.headers.get('content-type')), () => false)));
    busy = busy.filter((p) => !own.some((q, i) => q === p && mine[i]));
    const plan = nginxPlan(raw, { slug, like: o.like, own, host, busy, noDev });
    for (const [i, p] of plan.entries()) {
      if (!raw && p.port !== own[i] && await routed(p.app)) throw new Error(`nginx มี /${p.app} อยู่แล้ว แต่ APP_PORT ใน ${apps[i].file} ใช้ต่อไม่ได้ — ใส่ port จริงใน .env หรือใส่ --nginx-conf`);
    }
    return plan;
  };
  let planned;
  const portPlan = () => (planned ??= planPorts()); // สแกนครั้งเดียวต่อรอบ
  // นอก repo เสมอ: ข้าง nginx.conf หรือข้าง provision.env
  const envFlag = process.execArgv.find((a) => a.startsWith('--env-file='))?.slice('--env-file='.length);
  const blockFile = join(dirname(o['nginx-conf'] ?? envFlag ?? join(o.dir, 'x')), `nginx-${slug}.conf`);
  const portSet = new Set(); // แอปที่ (จะ) เขียน APP_PORT รอบนี้
  const mailSet = new Set(); // แอปที่ (จะ) เขียน SMTP_* รอบนี้
  const compared = new Set(); // แอปที่ขั้น credentials เช็คกับ Jenkins แล้วรอบนี้
  const updated = []; // แอปที่ทับ credential แล้วรอบนี้

  const steps = {
    async nginx() {
      const plan = await portPlan();
      for (const [i, p] of plan.entries()) {
        ok(`${p.app} → port ${p.port}${p.exists ? ' (มี location แล้ว)' : ' (ว่าง)'}`);
        const text = read(apps[i]);
        if (text === undefined || getEnv(text, 'APP_PORT') === String(p.port)) continue;
        portSet.add(p.app);
        await change(`เขียน APP_PORT ${getEnv(text, 'APP_PORT') || '(ว่าง)'} → ${p.port} ลง ${apps[i].file}`, () => writeFileSync(apps[i].file, setEnv(text, 'APP_PORT', String(p.port))));
      }
      const blocks = plan.filter((p) => !p.exists).map((p) => p.block);
      if (!blocks.length) return;
      const body = `${blocks.join('\n\n')}\n`;
      if (existsSync(blockFile) && readFileSync(blockFile, 'utf8') === body) ok(`ไฟล์ ${blockFile} มีแล้ว`);
      else {
        await change(`สร้างไฟล์ ${blockFile} ไว้วางใน server { } ของ nginx`, () => writeFileSync(blockFile, body));
        if (!o.apply) preview = body; // หลัง --apply เปิดดูในไฟล์ได้แล้ว
      }
    },

    async keycloak() {
      const envs = apps.map(read).filter((t) => t !== undefined);
      if (envs.length && envs.every((t) => getEnv(t, 'KEYCLOAK_CLIENT_ID') === undefined)) return ok('ข้าม — โปรเจคไม่ได้ใช้ Keycloak (ไม่มี KEYCLOAK_CLIENT_ID ใน .env)');
      if (!need('KEYCLOAK_ISSUER', 'APP_ORIGIN')) return;
      const issuer = env('KEYCLOAK_ISSUER');
      for (const a of apps) {
        // มติผู้ใช้ 2026-12-23: มี localhost ทั้ง prod และ dev เหมือน ugt-hrms
        const origins = [new URL(env('APP_ORIGIN')).origin, 'http://localhost:3000'];
        const appUrl = `${origins[0]}/${a.app}`;
        // ไม่มี client dev → เครื่องนักพัฒนา (basePath /<slug>-dev) login ผ่าน client ของ prod
        const bases = [...origins.map((x) => `${x}/${a.app}`), ...(noDev ? [`${origins[1]}/${slug}-dev`] : [])];
        const redirectUris = bases.map((x) => `${x}/api/auth/callback/keycloak`);
        // หน้า login สาธารณะบอกได้ว่า client / redirect URI / PKCE ถูกไหม โดยไม่ต้องมีสิทธิ์อ่าน client
        const probe = (path, params) => {
          const url = apiUrl(issuer, `protocol/openid-connect/${path}`);
          url.search = new URLSearchParams({ client_id: a.app, ...params });
          return http(url, { redirect: 'manual', headers: { 'Accept-Language': 'en' } }, [302, 303, 400]);
        };
        const login = (uri) => probe('auth', { redirect_uri: uri, response_type: 'code', scope: 'openid' });
        const res = await login(redirectUris[0]);
        const page = await res.text();
        if (res.status < 400) {
          if ((res.headers.get('location') ?? '').includes('code_challenge_method')) ok(`client ${a.app} มีแล้ว · redirect URI และ PKCE ถูก`);
          else block(`client ${a.app} มีแล้ว แต่ไม่ได้บังคับ PKCE S256`);
          const missing = [];
          for (const uri of redirectUris.slice(1)) if ((await login(uri)).status === 400) missing.push(`Valid redirect URIs: ${uri}`);
          for (const x of bases) {
            const uri = `${x}/login`;
            if ((await probe('logout', { post_logout_redirect_uri: uri })).status === 400) missing.push(`Post logout: ${uri}`);
          }
          if (missing.length) block(`client ${a.app} ขาดค่า — เพิ่มเองใน Keycloak หรือลบแล้วรันใหม่:\n       ${missing.join('\n       ')}`);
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
              rootUrl: appUrl, baseUrl: appUrl, adminUrl: appUrl, frontchannelLogout: true, redirectUris, webOrigins: origins,
              attributes: {
                'pkce.code.challenge.method': 'S256',
                'frontchannel.logout.session.required': 'true',
                'post.logout.redirect.uris': bases.map((x) => `${x}/login`).join('##'),
              },
            }),
          });
          const { secret } = await r.json();
          if (!secret) throw new Error(`Keycloak ไม่คืน secret ของ ${a.app} — copy จากหน้า Credentials เอง`);
          writeFileSync(a.file, setEnv(setEnv(read(a), 'KEYCLOAK_CLIENT_ID', a.app), 'KEYCLOAK_CLIENT_SECRET', secret));
        });
      }
    },

    // มติผู้ใช้ 2026-12-25: ใช้ค่า mail แบบเดียวกับต้นแบบ (ugt-hrms) — relay เดียวกัน ผู้ส่ง <slug>@ube.com ทั้ง prod, dev และ local
    // เติมเฉพาะ key ที่มีในไฟล์และยังไม่กรอก · repo นี้ public จึงไม่เขียนชื่อ relay ไว้ในโค้ด
    async mail() {
      const twinFile = join(dirname(resolve(o.dir)), o.like, '.env');
      const twin = existsSync(twinFile) ? readFileSync(twinFile, 'utf8') : '';
      const host = env('SMTP_HOST') ?? (unfilled(twin).includes('SMTP_HOST') ? undefined : getEnv(twin, 'SMTP_HOST'));
      const values = { SMTP_HOST: host, SMTP_FROM: `${slug}@ube.com` };
      let used = false;
      for (const { app, file } of [...apps, { file: join(o.dir, '.env.local') }]) {
        const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
        if (getEnv(text, 'SMTP_HOST') === undefined) continue;
        used = true;
        const keys = unfilled(text).filter((k) => k in values);
        if (!keys.length) { ok(`SMTP ใน ${file} กรอกแล้ว`); continue; }
        if (keys.includes('SMTP_HOST') && !host) { block(`${file}: ไม่รู้ SMTP_HOST — ไม่พบค่าใน ${twinFile} ให้ใส่ SMTP_HOST ใน provision.env`); continue; }
        if (app) mailSet.add(app);
        await change(`เขียน ${keys.map((k) => `${k}=${values[k]}`).join(', ')} ลง ${file}`, () =>
          writeFileSync(file, keys.reduce((t, k) => setEnv(t, k, values[k]), text)));
      }
      if (!used) ok('ข้าม — โปรเจคไม่ได้ส่งเมล (ไม่มี SMTP_HOST ใน .env)');
    },

    // .env.local ใช้ database + client ตัวเดียวกับ dev · DATABASE_URL ที่กรอกไว้แล้วไม่ทับ (อาจใช้ DB ในเครื่อง)
    async local() {
      const file = join(o.dir, '.env.local');
      const dev = noDev ? undefined : read(apps[1]); // ไม่ copy จาก .env ของ prod มาใช้ในเครื่อง
      if (noDev && existsSync(file)) return ok('ข้าม — ไม่มี dev ให้ copy: กรอก DATABASE_URL และค่า Keycloak ใน .env.local เอง');
      if (!existsSync(file) || dev === undefined) return ok('ข้าม — ไม่มี .env.local หรือ .env.dev');
      const local = () => readFileSync(file, 'utf8');
      for (const key of ['DATABASE_URL', 'KEYCLOAK_CLIENT_SECRET']) {
        const [from, to] = [getEnv(dev, key), getEnv(local(), key)];
        if (from === undefined || to === undefined) continue;
        const pending = !o.apply && key === 'KEYCLOAK_CLIENT_SECRET' && created.has(apps[1].app);
        const sameClient = getEnv(dev, 'KEYCLOAK_CLIENT_ID') === getEnv(local(), 'KEYCLOAK_CLIENT_ID');
        if (key === 'KEYCLOAK_CLIENT_SECRET' && !sameClient) { ok(`${key}: ข้าม — .env.local ใช้ client คนละตัวกับ dev`); continue; }
        const stale = unfilled(local()).includes(key) || (key === 'KEYCLOAK_CLIENT_SECRET' && to !== from);
        if (!stale && !pending) { ok(`${key} ใน .env.local มีแล้ว`); continue; }
        if (key === 'DATABASE_URL' && usesSa(dev) && !o['allow-sa']) { block('.env.local: ยังไม่ copy DATABASE_URL — .env.dev ใช้ login sa'); continue; }
        if (unfilled(dev).includes(key) && !pending) { block(`.env.local: ${key} — กรอกใน .env.dev ก่อน`); continue; }
        await change(`copy ${key} จาก .env.dev ลง .env.local`, () => writeFileSync(file, setEnv(local(), key, dev.match(new RegExp(`^${key}=(.*?)\\r?$`, 'm'))[1]))); // ค่าดิบ คงเครื่องหมายคำพูด
      }
    },

    async credentials() {
      if (!need(...JENKINS)) return;
      const store = 'credentials/store/system/domain/_';
      const [prod, dev] = apps.map(read);
      const old = []; // รวมเป็นข้อเดียว: แก้ทีละตัว รอบถัดไป script จำไม่ได้แล้วว่าอีกไฟล์เปลี่ยน
      for (const [i, a] of apps.entries()) {
        if (updateEnv.length && !updateEnv.includes(a.env)) continue; // สั่ง dev ต้องไม่แตะ prod แม้แต่สร้างใหม่
        const id = `env-${a.app}`;
        const found = await jenkins(`${store}/credential/${id}/api/json`, {}, [404]);
        const uploaded = found.ok;
        compared.add(a.app);
        if (uploaded && !updateEnv.length) {
          const changed = [created.has(a.app) && 'KEYCLOAK_CLIENT_SECRET', portSet.has(a.app) && 'APP_PORT', mailSet.has(a.app) && 'SMTP'].filter(Boolean).join(' และ ');
          if (changed) old.push({ env: a.env, msg: `credential ${id} เป็นไฟล์เก่า แต่ ${changed} เปลี่ยนรอบนี้` });
          else ok(`credential ${id} มีแล้ว (เทียบเนื้อไฟล์ไม่ได้ · แก้ ${basename(a.file)} แล้ว → เติม --update-env ${a.env})`);
          continue;
        }
        // สร้างตัวใหม่ชื่อผิดเงียบ ๆ = build เขียวแต่แอปได้ค่าเก่า
        if (!uploaded && updateEnv.length) { block(`ไม่พบ credential ${id} ให้อัปเดต — เทียบชื่อกับ credentialsId ใน Jenkinsfile · ยังไม่เคยสร้าง → เอา --update-env ออก`); continue; }
        const text = read(a);
        if (text === undefined) { block(`ไม่พบ ${a.file}`); continue; }
        // ของที่ใช้อยู่ไม่ต้องหา port ใหม่ — แอปที่ล่มจะดูเหมือน port ชน แล้วแก้ env ไม่ได้ · งาน batch ไม่มี APP_PORT
        const port = uploaded ? undefined : (await portPlan())[i].port;
        if (uploaded && !/^\d+$/.test(getEnv(text, 'APP_PORT') ?? '0')) { block(`ยังไม่อัปเดต ${id} — ${a.file}: APP_PORT ต้องเป็นตัวเลข`); continue; }
        if (!uploaded && getEnv(text, 'APP_PORT') !== String(port) && !(portSet.has(a.app) && !o.apply)) { block(`ยังไม่อัปโหลด ${id} — APP_PORT ต้องเป็น ${port}`); continue; }
        if (uploaded && prod && dev && getEnv(prod, 'APP_PORT') && getEnv(prod, 'APP_PORT') === getEnv(dev, 'APP_PORT')) { block('.env กับ .env.dev ใช้ APP_PORT เดียวกัน'); continue; }
        const missing = unfilled(text).filter((k) => o.apply || !((created.has(a.app) && k.startsWith('KEYCLOAK_CLIENT_')) || (portSet.has(a.app) && k === 'APP_PORT') || (mailSet.has(a.app) && ['SMTP_HOST', 'SMTP_FROM'].includes(k))));
        if (missing.length) { block(`${a.file} ยังกรอกไม่ครบ: ${missing.join(', ')}${uploaded ? ' — key ที่แอปไม่ใช้ ให้ลบบรรทัดนั้นออก' : ''}`); continue; }
        if (usesSa(text) && o['allow-sa']) ok(`${a.file} ใช้ login sa — ยกเว้นตามที่สั่ง (--allow-sa)`);
        else if (usesSa(text)) { block(`${a.file} ใช้ login sa — เปลี่ยนเป็น login ของเจ้าของโปรเจค (ตัวที่สร้างจาก admin-db-setup.sql)`); continue; }
        if (prod && dev && sameDb(prod, dev)) { block('.env กับ .env.dev ใช้ database เดียวกัน'); continue; }
        const description = uploaded ? (await found.json()).description ?? '' : '';
        await change(uploaded ? `อัปเดต credential ${id} ด้วย ${a.file} — ทับทั้งไฟล์ กู้ของเดิมไม่ได้` : `อัปโหลด ${a.file} เป็น credential ${id}`, async () => {
          const cls = 'org.jenkinsci.plugins.plaincredentials.impl.FileCredentialsImpl';
          const res = await jenkins(uploaded ? `${store}/credential/${id}/config.xml` : `${store}/createCredentials`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/xml; charset=utf-8' },
            body: `<${cls}><scope>GLOBAL</scope><id>${id}</id><fileName>${basename(a.file)}</fileName><description>${xml(description)}</description><secretBytes>${Buffer.from(text).toString('base64')}</secretBytes></${cls}>`,
          }, [403]);
          if (!res.ok) throw new Error(`403 — บัญชี ${env('JENKINS_USER')} ไม่มีสิทธิ์ Credentials/${uploaded ? 'Update' : 'Create'} ใน Jenkins`);
          if (uploaded) updated.push(a.app);
        });
      }
      if (old.length) block(`${old.map((x) => x.msg).join(' · ')} — เติม --update-env ${old.map((x) => x.env).reverse()} เพื่ออัปโหลดไฟล์ในเครื่องทับ`);
    },

    async sonarqube() {
      if (!need('SONARQUBE_URL', 'SONARQUBE_TOKEN')) return;
      const gateOf = async (project) => (await (await sonar('api/qualitygates/get_by_project', { project })).json()).qualityGate.name;
      for (const [i, a] of apps.entries()) {
        const gateName = await gateOf([o.like, `${o.like}-dev`][i]); // prod กับ dev ใช้คนละ gate
        const exists = (await sonar('api/components/show', { component: a.app }, 'GET', [404])).ok;
        if (exists) ok(`project ${a.app} มีแล้ว`);
        else await change(`สร้าง project ${a.app}`, () => sonar('api/projects/create', { project: a.app, name: a.label }, 'POST'));
        if (exists && (await gateOf(a.app)) === gateName) ok(`${a.app} ใช้ Quality Gate "${gateName}" แล้ว`);
        else await change(`ผูก Quality Gate "${gateName}" กับ ${a.app}`, () => sonar('api/qualitygates/select', { projectKey: a.app, gateName }, 'POST'));
      }
      // ไม่มี webhook → waitForQualityGate ค้างจน timeout เมื่อ scan เสร็จช้ากว่า stage · URL เอาจากต้นแบบ เพราะ SonarQube เรียก Jenkins ด้วย address ภายใน
      const hooksOf = async (params, allow) => ((await (await sonar('api/webhooks/list', params, 'GET', allow)).json()).webhooks ?? []).filter((h) => h.url.endsWith('/sonarqube-webhook/'));
      // 403 = token ไม่มีสิทธิ์ดูระดับ server หรือของต้นแบบ → ทำต่อรายโปรเจค
      if ((await hooksOf({}, [403])).length) return ok('webhook → Jenkins ตั้งไว้ระดับ server แล้ว');
      for (const [i, a] of apps.entries()) {
        const twin = [o.like, `${o.like}-dev`][i];
        const [hook] = await hooksOf({ project: twin }, [403]);
        const own = await hooksOf({ project: a.app }, [404]);
        if (hook ? own.some((h) => h.url === hook.url) : own.length) ok(`webhook ${a.app} → Jenkins มีแล้ว`);
        else if (!hook) block(`${twin} ไม่มี webhook → Jenkins ให้คัดลอก (หรือ token ไม่มีสิทธิ์ Administer) — สร้างเองที่ ${a.app} → Project Settings → Webhooks`);
        else if (hook.hasSecret) block(`webhook ของ ${twin} มี secret ซึ่งอ่านกลับมาไม่ได้ — สร้างเองที่ ${a.app} → Project Settings → Webhooks`);
        else await change(`สร้าง webhook ${a.app} → ${hook.url}`, () => sonar('api/webhooks/create', { project: a.app, name: hook.name, url: hook.url }, 'POST'));
      }
    },

    async jobs() {
      if (!need(...JENKINS)) return;
      let model;
      // ไม่เดาให้ และไม่ใช้ของต้นแบบ: บอกรายชื่อที่มีให้เลือก
      const gitCredential = async () => {
        const { credentials = [] } = await (await jenkins('credentials/store/system/domain/_/api/json?tree=credentials[id,typeName]')).json();
        const ids = credentials.filter((c) => !/secret|certificate|ssh/i.test(c.typeName ?? '')).map((c) => c.id);
        const mine = env('JENKINS_GIT_CREDENTIAL');
        if (mine && ids.includes(mine)) return mine;
        block(`${mine ? `ไม่พบ credential "${mine}" ใน Jenkins` : 'ยังไม่ได้บอกว่า job จะใช้ credential ไหนดึงโค้ดจาก GitHub'} — ใส่ ID ของคุณเองที่ JENKINS_GIT_CREDENTIAL ใน provision.env · ที่มีอยู่: ${ids.join(', ') || '(ไม่มี)'}`);
      };
      let credential;
      for (const a of apps) {
        const res = await jenkins(`job/${a.app}/config.xml`, {}, [404]);
        if (res.ok) {
          const cur = await res.text();
          const right = cur.includes(`<name>*/${a.branch}</name>`) && cur.includes(`github.com/${ghRepo}`);
          if (right && a.branch === 'main' && !cur.includes('<disabled>true</disabled>') && !(await builds(a.app, 'lastBuild'))) block(`job ${a.app} เปิดอยู่และยังไม่เคย build — push ครั้งถัดไปจะขึ้น prod ทันที กด Disable ไว้จน${noDev ? 'วาง nginx เสร็จ (เสร็จแล้ว' : 'ทดสอบ dev ผ่าน (ผ่านแล้ว'} → กด Build Now)`);
          else if (right) ok(`job ${a.app} มีแล้ว`);
          else block(`job ${a.app} มีแล้ว แต่ repo หรือ branch ไม่ใช่ ${ghRepo} */${a.branch}`);
          continue;
        }
        credential ??= await gitCredential();
        if (!credential) return;
        model ??= await (await jenkins(`job/${o.like}/config.xml`)).text();
        // push branch ไหนก็ปลุกทุก job ของ repo และ job ที่ไม่เคย build จะ build ทันที → prod ต้องปิดไว้จนทดสอบ dev ผ่าน
        const disabled = a.branch === 'main';
        const body = jobXml(model, { repo, branch: a.branch, credential, disabled });
        await change(`สร้าง job ${a.app} (${ghRepo} */${a.branch}) ตามแบบ ${o.like} · ดึงโค้ดด้วย credential ${credential}${disabled ? ' — ปิดไว้ก่อน เปิดเองตอนจะขึ้น prod' : ''}`, () =>
          jenkins(`createItem?name=${a.app}`, { method: 'POST', headers: { 'Content-Type': 'application/xml' }, body }));
      }
    },

    async github() {
      if (!need('JENKINS_URL')) return;
      const url = apiUrl(env('JENKINS_URL'), 'github-webhook/').href;
      const gh = (args, input, id = '') => execFileSync('gh', ['api', `repos/${ghRepo}/hooks${id}`, ...args], { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] });
      // มติผู้ใช้ 2026-12-23: ปิด SSL verification ให้เหมือนโปรเจคที่ใช้อยู่
      const config = { url, content_type: 'json', insecure_ssl: '1' };
      const hook = JSON.parse(gh([])).find((h) => h.active && h.config.url === url);
      if (hook && Object.keys(config).every((k) => hook.config[k] === config[k])) return ok(`webhook ของ ${ghRepo} มีแล้ว`);
      if (hook) return change(`แก้ webhook ${ghRepo} เป็น json + ปิด SSL verification`, () => gh(['-X', 'PATCH', '--input', '-'], JSON.stringify({ config }), `/${hook.id}`));
      await change(`สร้าง webhook ${ghRepo} → ${url} (json, push, ปิด SSL verification)`, () =>
        gh(['--input', '-'], JSON.stringify({ name: 'web', active: true, events: ['push'], config })));
    },
  };

  console.log(`━━━ ${title(5)} (${o.apply ? 'สร้างจริง' : 'ลองดู ยังไม่สร้างอะไร'}) ━━━\n${noDev ? `${slug} (ไม่มี dev → ข้ามข้อ 7–8)` : `${slug} + ${slug}-dev`} · ต้นแบบ ${o.like}\n`);
  for (const step of STEPS.filter((s) => only.includes(s))) {
    part = step;
    label = LABEL[step];
    // ระบบหนึ่งล่มไม่ควรซ่อนผลของระบบอื่น
    try { await steps[step](); } catch (err) { block(err.message); }
  }

  if (preview) console.log(`\nเนื้อหาที่จะอยู่ใน ${blockFile}:\n\n${preview.trimEnd()}`);

  // รอบถัดไปไฟล์กรอกครบแล้ว ขั้น credentials จะไม่รู้ว่าค่าเปลี่ยน → ต้องบอกในรอบที่เขียน
  const stale = apps.filter((a) => [created, portSet, mailSet].some((s) => s.has(a.app)) && !compared.has(a.app));
  if (stale.length) console.log('');
  for (const a of stale) console.log(`⚠️  เคยอัปโหลด credential env-${a.app} แล้ว → รันต่อ: --only credentials --update-env ${stale.map((s) => s.env).reverse()}`);

  let isRouted = false;
  if (!o.only && !problems.length && (o.build || !pending.size)) {
    label = LABEL.nginx;
    try { isRouted = await allRouted(); } catch (err) { block(err.message); }
  }
  if (o.build) {
    part = 'build';
    label = LABEL.build;
    if (problems.length) block('ยังไม่สั่ง build เพราะมีเรื่องที่ต้องแก้ค้างอยู่');
    else if (need(...JENKINS)) {
      // dev เท่านั้น — prod ให้คนกดเองหลัง login และทดสอบ dev ผ่าน
      const { app } = apps[1];
      try {
        if (await builds(app, 'lastBuild')) ok(`job ${app} เคย build แล้ว`);
        else if (!isRouted) line('-', 'ยังไม่สั่ง build — วาง nginx ก่อน');
        else await change(`สั่ง build แรกของ ${app}`, () => jenkins(`job/${app}/build`, { method: 'POST' }));
      } catch (err) { block(err.message); }
    }
  }
  if (problems.length) console.log(`\n🔴 ต้องแก้เอง ${problems.length} เรื่อง\n${problems.map((m, i) => `  ${i + 1}. ${m}`).join('\n')}`);
  console.log(`\nสรุป: ${o.apply ? 'ทำแล้ว' : 'จะทำ'} ${changes} รายการ · ต้องแก้เอง ${problems.length} เรื่อง`);

  const [n, todo, done, careful] = await nextStep({
    // มี location ใน --nginx-conf แล้ว = ไม่ได้สร้างไฟล์ เหลือแค่ reload
    slug, noDev, blockFile: existsSync(blockFile) && blockFile, apply: o.apply, build: o.build, only: Boolean(o.only), problems: problems.length, pending: [...pending], updated, updateEnv: updateEnv.length > 0,
    routed: isRouted,
    // lastSuccessfulBuild นับ UNSTABLE (เหลือง) ด้วย — ต้องเขียวก่อนไป prod
    isGreen: (app) => builds(app, 'lastStableBuild'),
    hasBuild: (app) => builds(app, 'lastBuild'),
  });
  console.log(`\n👉 ทำต่อ: ${title(n)}\n${todo.map((t, i) => `  ${i + 1}. ${t}`).join('\n')}\n✅ เสร็จเมื่อ: ${done}${careful ? `\n⚠️  ระวัง: ${careful}` : ''}`);
  // มี 🔴 หรือรันไม่ครบทุกส่วน = เลขข้อไม่ได้แปลว่าข้อก่อนหน้าเสร็จ จึงไม่จด · จดใน dry run ด้วย เพราะข้อ 6 ขึ้นไปรู้จากการรันซ้ำ
  if (!problems.length && !o.only && !updateEnv.length) {
    const file = join(o.dir, 'docs', 'project-context', 'deploy-status.json');
    try {
      const text = deployStatus(existsSync(file) ? readFileSync(file, 'utf8') : '', { step: n, noDev, date: new Date().toLocaleDateString('sv-SE') });
      if (text) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, text);
        console.log(`\n📝 จดสถานะให้ /ugt-map: docs/project-context/deploy-status.json → ข้อ ${n}`);
      }
    } catch (err) { console.log(`\n⚠️  จดสถานะให้ /ugt-map ไม่ได้ (${err.message}) — ไม่กระทบการตั้งค่า`); }
  }
  if (problems.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(`หยุด: ${err.message}`); process.exitCode = 1; });
}
