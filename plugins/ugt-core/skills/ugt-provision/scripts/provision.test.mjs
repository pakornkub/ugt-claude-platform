import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as tcpServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { busyPorts, deployStatus, getEnv, jobXml, nginxPlan, portOpen, sameDb, setEnv, unfilled, usesSa, nextStep } from './provision.mjs';

test('setEnv แทนเฉพาะบรรทัดของตัวเอง คง CRLF และไม่ตีความ $', () => {
  assert.equal(setEnv('A=1\r\nB=2\r\n', 'A', "x$&$'"), "A=x$&$'\r\nB=2\r\n");
  assert.equal(setEnv('A=1', 'B', '2'), 'A=1\nB=2\n');
  assert.equal(getEnv('XA=9\nA="q"\n', 'A'), 'q');
});

test('unfilled คืนชื่อที่ยังไม่กรอก ไม่นับ comment', () => {
  assert.deepEqual(unfilled('DATABASE_URL=\nKEYCLOAK_CLIENT_SECRET=""\r\nOPTIONAL=\nAPP_PORT=3062\n'), ['DATABASE_URL', 'KEYCLOAK_CLIENT_SECRET']);
  assert.deepEqual(unfilled('# X=CHANGE_ME\nA=ok\nB=CHANGE_ME_32\nC=https://__HOST__/x\n'), ['B', 'C']);
});

const job = (light = 'false') => `<flow-definition><actions><url>x</url></actions><scm><url>https://github.com/o/old.git</url><credentialsId>cred</credentialsId>
<hudson.plugins.git.BranchSpec>
<name>*/main</name>
</hudson.plugins.git.BranchSpec></scm><lightweight>${light}</lightweight><disabled>false</disabled></flow-definition>`;
test('jobXml เปลี่ยน repo/branch และใช้ credential ของคนที่รัน ไม่ใช่ของต้นแบบ', () => {
  const out = jobXml(job(), { repo: 'https://github.com/o/new.git', branch: 'develop', credential: 'mine' });
  assert.match(out, /<actions\/>/);
  assert.match(out, /new\.git/);
  assert.match(out, /\*\/develop/);
  assert.match(out, /new\.git<\/url><credentialsId>mine</);
  assert.doesNotMatch(out, />cred</);
  assert.match(jobXml(job().replace(/<credentialsId>.*?<\/credentialsId>/, ''), { repo: 'r', branch: 'b', credential: 'mine' }), /<credentialsId>mine</);
  assert.match(out, /<disabled>false</);
  assert.match(jobXml(job(), { repo: 'r', branch: 'main', credential: 'c', disabled: true }), /<disabled>true</);
  assert.doesNotMatch(out, /old\.git|\*\/main/);
  assert.throws(() => jobXml(job('true'), { repo: 'r', branch: 'b', credential: 'c' }), /Lightweight/);
});

const conf = `upstream u { server 10.0.0.1:3009 max_fails=3; }
        location /ref {
            # proxy_pass http://10.0.0.1:3999/ref;
            proxy_pass http://10.0.0.1:3014/ref;
        }
        location /ref-dev { proxy_pass http://10.0.0.1:3061/ref-dev; }
        location /has { proxy_pass http://10.0.0.1:3020/has; }`;
test('nginxPlan หา port ว่าง ไม่นับ comment และใช้ port เดิมถ้ามี location', () => {
  const [prod, dev] = nginxPlan(conf, { slug: 'new', like: 'ref' });
  assert.deepEqual([prod.port, dev.port], [3062, 3063]);
  assert.match(dev.block, /location \/new-dev \{\s+proxy_pass http:\/\/10\.0\.0\.1:3063\/new-dev;/);
  assert.deepEqual(nginxPlan(conf, { slug: 'has', like: 'ref' })[0], { app: 'has', port: 3020, exists: true });
  const own = (a, b) => nginxPlan(conf, { slug: 'new', like: 'ref', own: [a, b] }).map((p) => p.port);
  assert.deepEqual(own(3070, 3071), [3070, 3071]); // เลือกไว้แล้วและว่าง → คงเดิม
  assert.deepEqual(own(3000, 3001), [3062, 3063]); // ค่าเริ่มต้นของ template
  assert.deepEqual(own(3014, 3015), [3062, 3063]); // ชนแอปอื่น
  assert.deepEqual(own(3070, 3070), [3062, 3063]);
});

test('nginxPlan หยุดเมื่อ location เดิมชี้ไป upstream', () => {
  assert.throws(() => nginxPlan(`${conf}\nlocation /up {\n proxy_pass http://u/up;\n}`, { slug: 'up', like: 'ref' }), /อ่าน port ไม่ได้/);
});

test('sameDb เห็นทั้ง DATABASE_URL และแบบ Laravel', () => {
  const laravel = (db) => `DB_HOST=h\nDB_DATABASE=${db}\n`;
  assert.ok(sameDb('DATABASE_URL=x', 'DATABASE_URL=x'));
  assert.ok(sameDb(laravel('A'), laravel('A')));
  assert.ok(!sameDb(laravel('A'), laravel('A_DEV')));
  assert.ok(!sameDb('DATABASE_URL=\nDB_URL=', 'DATABASE_URL=\nDB_URL='));
  assert.deepEqual(unfilled('DB_PASSWORD=\nDB_HOST=h'), ['DB_PASSWORD']);
});

test('nginxPlan ไม่มี nginx.conf → block มาตรฐาน + port จากการสแกน', () => {
  const [prod, dev] = nginxPlan(undefined, { slug: 'new', like: 'ref', own: [3000, 3001], host: '10.0.0.1', busy: [3014, 3061] });
  assert.deepEqual([prod.port, dev.port], [3062, 3063]);
  assert.match(dev.block, /location \/new-dev \{\s+proxy_pass http:\/\/10\.0\.0\.1:3063\/new-dev;[\s\S]*Connection "";[\s\S]*new-dev\/api\/cron\/ \{ return 404/);
});

test('busyPorts หยุดที่ช่วงว่างแรก เช็ค port ใน .env ที่อยู่นอกช่วงด้วย', async () => {
  const seen = [];
  const open = (...on) => async (p) => { seen.push(p); return on.includes(p); };
  assert.deepEqual(await busyPorts(open(3014, 3061, 3500), [3500, 3501]), [3014, 3061, 3500]);
  assert.equal(seen.length, 152); // 3000-3149 + 2
  await assert.rejects(busyPorts(open()), /DOCKER_HOST_IP/);
});

test('portOpen แยกมีแอป / ว่าง', async () => {
  const s = tcpServer();
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const { port } = s.address();
  assert.equal(await portOpen('127.0.0.1')(port), true);
  await new Promise((r) => s.close(r));
  assert.equal(await portOpen('127.0.0.1')(port), false);
});

// ---------- รันทั้งสคริปต์กับ Keycloak/Jenkins จำลอง ----------
const HOOK = { name: 'jenkins', url: 'http://ci:8080/jenkins/sonarqube-webhook/', hasSecret: false };
// ห้ามเรียก gh จริงจาก test
const GH_STUB = `--import=data:text/javascript,${encodeURIComponent("import cp from 'node:child_process';import{syncBuiltinESMExports}from'node:module';cp.execFileSync=()=>process.env.GH_HOOKS;syncBuiltinESMExports()")}`;
async function run({ prod, dev, local, twin, smtpHost = '', gitCredential = '', args = [], credentialExists = false, credentialDenied = false, jenkinsDown = false, ready = false, health = 200, origin, dockerHost = '', located = false, noBlock = false, handoff, status, oldClient = false, jobs = {}, hooks = { ref: [HOOK], 'ref-dev': [HOOK] } }) {
  const posts = [];
  const bodies = [];
  const server = createServer((req, res) => {
    if (req.method === 'POST') { let b = ''; req.on('data', (d) => { b += d; }); req.on('end', () => bodies.push(decodeURIComponent(b.replaceAll('+', ' ')))); posts.push(req.url); }
    const send = (code, body = '') => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(body); };
    if (oldClient && req.url.includes('/openid-connect/')) {
      if (req.url.includes('/logout') || req.url.includes('localhost')) return send(400, 'Invalid redirect uri');
      res.writeHead(302, { Location: '/cb?error=code_challenge_method' });
      return res.end();
    }
    if (req.url.includes('/openid-connect/auth')) return send(400, 'Client not found');
    if (req.url.includes('/clients-registrations/')) return send(201, '{"secret":"new-secret"}');
    if (req.url.includes('get_by_project')) return send(200, JSON.stringify({ qualityGate: { name: req.url.endsWith('-dev') ? 'dev gate' : 'prod gate' } }));
    if (req.url.includes('webhooks/list')) {
      const list = hooks[new URL(req.url, 'http://x').searchParams.get('project') ?? ''] ?? [];
      return list === 403 ? send(403, '{"errors":[{"msg":"Insufficient privileges"}]}') : send(200, JSON.stringify({ webhooks: list }));
    }
    if (req.url.endsWith('/api/health')) return send(health, '{}');
    if (ready && req.url.includes('components/show')) return send(200, '{}');
    const j = req.method === 'GET' && jobs[req.url.match(/\/job\/([^/]+)\//)?.[1]];
    if (j) return send(200, req.url.includes('config.xml') ? `github.com/o/new<name>*/${j.branch}</name><disabled>${Boolean(j.disabled)}</disabled>` : JSON.stringify({ lastBuild: j.built ? { number: 1 } : null, lastStableBuild: j.green ? { number: 1 } : null }));
    if (jenkinsDown && req.url.includes('/jenkins/')) return send(503);
    if (req.url.includes('tree=credentials')) return send(200, JSON.stringify({ credentials: [{ id: 'owner-git', typeName: 'Username with password' }, { id: 'my-git', typeName: 'Username with password' }, { id: 'key', typeName: 'SSH Username with private key' }, { id: 'nvd', typeName: 'Secret text' }] }));
    if (req.method === 'GET' && req.url.includes('/job/ref/config.xml')) return send(200, job());
    if (credentialDenied && req.method === 'POST') return send(403);
    if (req.url.includes('/credential/')) return send(credentialExists ? 200 : 404, '{"description":"keep & me"}');
    return send(req.method === 'POST' ? 200 : 404, '{}');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const root = mkdtempSync(join(tmpdir(), 'provision-'));
  const dir = join(root, 'new');
  mkdirSync(dir);
  if (twin) { mkdirSync(join(root, 'ref')); writeFileSync(join(root, 'ref', '.env'), twin); }
  writeFileSync(join(dir, '.env'), prod);
  if (dev !== undefined) writeFileSync(join(dir, '.env.dev'), dev);
  handoff ??= args.includes('--no-dev') && '**มี environment เดียว (prod) ไม่มี dev**';
  if (handoff) { mkdirSync(join(dir, 'docs')); writeFileSync(join(dir, 'docs', 'admin-handoff.md'), handoff); }
  if (local) writeFileSync(join(dir, '.env.local'), local);
  const statusFile = join(dir, 'docs', 'project-context', 'deploy-status.json');
  if (status !== undefined) { mkdirSync(join(dir, 'docs', 'project-context'), { recursive: true }); writeFileSync(statusFile, status); }
  writeFileSync(join(dir, 'nginx.conf'), located ? `${conf}\nlocation /new { proxy_pass http://10.0.0.1:3062/new; }\nlocation /new-dev { proxy_pass http://10.0.0.1:3063/new-dev; }` : conf);
  if (ready && !noBlock) writeFileSync(join(dir, 'nginx-new.conf'), `${nginxPlan(conf, { slug: 'new', like: 'ref', own: dev === undefined ? [3062] : [3062, 3063], noDev: dev === undefined }).map((p) => p.block).join('\n\n')}\n`);
  const gh = JSON.stringify([{ id: 1, active: true, config: { url: `${base}/jenkins/github-webhook/`, content_type: 'json', insecure_ssl: '1' } }]);
  try {
    const child = spawn(process.execPath, [fileURLToPath(new URL('./provision.mjs', import.meta.url)),
      '--project', 'new', '--like', 'ref', '--dir', dir, '--repo', 'https://github.com/o/new.git', ...args.map((a) => a.replace('NGINX', join(dir, 'nginx.conf')))],
    { env: { ...process.env, DOCKER_HOST_IP: dockerHost, SMTP_HOST: smtpHost, JENKINS_GIT_CREDENTIAL: gitCredential, JENKINS_URL: `${base}/jenkins/`, JENKINS_USER: 'u', JENKINS_TOKEN: 't', KEYCLOAK_ISSUER: `${base}/realms/r`, KEYCLOAK_INITIAL_TOKEN: 'i', SONARQUBE_URL: base, SONARQUBE_TOKEN: 's', APP_ORIGIN: origin ?? (ready ? base : 'https://x.test'), NODE_OPTIONS: GH_STUB, GH_HOOKS: gh } });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    const code = await new Promise((r) => child.on('close', r));
    return { code, out, status: existsSync(statusFile) ? readFileSync(statusFile, 'utf8') : undefined, posts, bodies, prodAfter: readFileSync(join(dir, '.env'), 'utf8'), devAfter: dev && readFileSync(join(dir, '.env.dev'), 'utf8'), blocks: existsSync(join(dir, 'nginx-new.conf')) ? readFileSync(join(dir, 'nginx-new.conf'), 'utf8') : undefined, localAfter: local && readFileSync(join(dir, '.env.local'), 'utf8') };
  } finally {
    server.close();
    rmSync(root, { recursive: true, force: true });
  }
}
const envFile = (db, port, extra = 'KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=CHANGE_ME\n') => `DATABASE_URL=${db}\nAPP_PORT=${port}\n${extra}`;
const good = { prod: envFile('p', 3062), dev: envFile('d', 3063) };

test('ครบทุกอย่าง → สร้าง client แล้วอัปโหลด โดยไม่พิมพ์ secret', async () => {
  const r = await run({ ...good, args: ['--only', 'keycloak,credentials', '--nginx-conf', 'NGINX', '--apply'] });
  assert.equal(r.code, 0, r.out);
  assert.equal(r.posts.filter((u) => u.endsWith('/createCredentials')).length, 2);
  assert.match(r.prodAfter, /KEYCLOAK_CLIENT_SECRET=new-secret/);
  assert.deepEqual(r.bodies.flatMap((b) => b.match(/<id>.*<\/fileName>/) ?? []), ['<id>env-new</id><fileName>.env</fileName>', '<id>env-new-dev</id><fileName>.env.dev</fileName>']);
  assert.doesNotMatch(r.out, /new-secret/);
  const [prod, dev] = r.bodies.filter((b) => b.startsWith('{"clientId"')).map((b) => JSON.parse(b));
  assert.deepEqual([prod.rootUrl, prod.baseUrl, prod.adminUrl], Array(3).fill('https://x.test/new'));
  assert.deepEqual([prod.frontchannelLogout, prod.attributes['frontchannel.logout.session.required']], [true, 'true']);
  assert.deepEqual(prod.webOrigins, ['https://x.test', 'http://localhost:3000']);
  assert.deepEqual(prod.redirectUris, ['https://x.test/new/api/auth/callback/keycloak', 'http://localhost:3000/new/api/auth/callback/keycloak']);
  assert.equal(prod.attributes['post.logout.redirect.uris'], 'https://x.test/new/login##http://localhost:3000/new/login');
  assert.deepEqual(dev.redirectUris, ['https://x.test/new-dev/api/auth/callback/keycloak', 'http://localhost:3000/new-dev/api/auth/callback/keycloak']);
  assert.equal(dev.attributes['post.logout.redirect.uris'], 'https://x.test/new-dev/login##http://localhost:3000/new-dev/login');
});

test('credential เก่า + secret ใหม่ → ต้องเตือน ไม่ใช่ผ่าน', async () => {
  const r = await run({ ...good, credentialExists: true, args: ['--only', 'keycloak,credentials', '--nginx-conf', 'NGINX', '--apply'] });
  assert.equal(r.code, 1);
  assert.match(r.out, /เป็นไฟล์เก่า/);
});

test('--only credentials ไม่ข้ามการเช็ค port', async () => {
  const filled = 'KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=s\n';
  const files = { prod: envFile('p', 3000, filled), dev: envFile('d', 3001, filled) };
  for (const extra of [[], ['--nginx-conf', 'NGINX']]) {
    const r = await run({ ...files, args: ['--only', 'credentials', '--apply', ...extra] });
    assert.equal(r.code, 1);
    assert.deepEqual(r.posts, []);
  }
});

test('โปรเจคที่ไม่ใช้ Keycloak → ไม่สร้าง client', async () => {
  const r = await run({ prod: envFile('p', 3062, ''), dev: envFile('d', 3063, ''), args: ['--only', 'keycloak', '--apply'] });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.posts, []);
  assert.doesNotMatch(r.prodAfter, /KEYCLOAK/);
});

test('--build คู่กับ --only ถูกปฏิเสธก่อนทำอะไร', async () => {
  const r = await run({ ...good, args: ['--only', 'jobs', '--apply', '--build'] });
  assert.equal(r.code, 1);
  assert.deepEqual(r.posts, []);
});

test('Quality Gate ของ prod กับ dev ตามต้นแบบคนละตัว', async () => {
  const r = await run({ ...good, args: ['--only', 'sonarqube', '--apply'] });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.bodies.filter((b) => b.includes('gateName')), ['projectKey=new&gateName=prod gate', 'projectKey=new-dev&gateName=dev gate']);
});

test('webhook SonarQube → Jenkins: คัดลอกจากต้นแบบทั้ง prod และ dev', async () => {
  const made = (r) => r.bodies.filter((b) => b.includes('sonarqube-webhook'));
  const args = ['--only', 'sonarqube', '--apply'];
  const twins = { ref: [HOOK], 'ref-dev': [HOOK] };
  assert.deepEqual(made(await run({ ...good, args })), [`project=new&name=jenkins&url=${HOOK.url}`, `project=new-dev&name=jenkins&url=${HOOK.url}`]);
  assert.deepEqual(made(await run({ ...good, args: ['--only', 'sonarqube'] })), []); // dry run
  assert.deepEqual(made(await run({ ...good, args, hooks: { ...twins, new: [HOOK], 'new-dev': [HOOK] } })), []); // มีแล้ว
  assert.deepEqual(made(await run({ ...good, args, hooks: { '': [HOOK] } })), []); // ระดับ server
  assert.equal(made(await run({ ...good, args, hooks: { ...twins, '': 403 } })).length, 2); // token ไม่มีสิทธิ์ระดับ server
  const byHand = await run({ ...good, args, hooks: { 'ref-dev': 403, new: [HOOK], 'new-dev': [HOOK] } }); // สร้างเองแล้ว ต้นแบบไม่มีหรืออ่านไม่ได้
  assert.equal(byHand.code, 0, byHand.out);
  assert.deepEqual(made(byHand), []);
  for (const hooks of [{}, { ref: 403, 'ref-dev': 403 }, { ref: [{ ...HOOK, hasSecret: true }], 'ref-dev': [{ ...HOOK, hasSecret: true }] }]) {
    const r = await run({ ...good, args, hooks });
    assert.equal(r.code, 1);
    assert.deepEqual(made(r), []);
  }
});

test('client เดิมที่ขาด localhost / post logout → ต้องเตือน', async () => {
  const r = await run({ ...good, oldClient: true, args: ['--only', 'keycloak'] });
  assert.equal(r.code, 1);
  assert.match(r.out, /Valid redirect URIs: http:\/\/localhost:3000\/new\/api/);
  assert.match(r.out, /Post logout: https:\/\/x\.test\/new\/login/);
});

test('เขียน APP_PORT ลง .env ให้เองก่อนอัปโหลด · dry run ไม่แตะไฟล์', async () => {
  const filled = 'KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=s\n';
  const files = { prod: envFile('p', 3000, filled), dev: envFile('d', 3001, filled) };
  const args = ['--only', 'nginx,credentials', '--nginx-conf', 'NGINX'];
  const dry = await run({ ...files, args });
  assert.equal(dry.code, 0, dry.out);
  assert.match(dry.out, /APP_PORT 3000 → 3062/);
  assert.match(dry.out, /จะทำ 5 รายการ/);
  assert.equal(dry.blocks, undefined);
  assert.equal(dry.prodAfter, files.prod);
  const r = await run({ ...files, args: [...args, '--apply'] });
  assert.equal(r.code, 0, r.out);
  assert.match(r.prodAfter, /^APP_PORT=3062$/m);
  assert.match(r.blocks, /location \/new \{[\s\S]*:3062\/new;[\s\S]*location \/new-dev \{[\s\S]*:3063\/new-dev;/);
  const uploaded = r.bodies.flatMap((b) => b.match(/<secretBytes>(.*)<\/secretBytes>/)?.[1] ?? []).map((b) => Buffer.from(b.replaceAll(' ', '+'), 'base64').toString());
  assert.deepEqual(uploaded.map((t) => getEnv(t, 'APP_PORT')), ['3062', '3063']);
});

test('.env.local: เติมจาก .env.dev แต่ไม่ทับ DATABASE_URL ที่กรอกไว้', async () => {
  const keys = 'KEYCLOAK_CLIENT_ID=new-dev\nKEYCLOAK_CLIENT_SECRET=';
  const dev = envFile('"db;password=p=1$&"', 3063, keys + 's3cret\n');
  const args = ['--only', 'local', '--apply'];
  const a = await run({ prod: good.prod, dev, local: envFile('"db;password=__DB_PASSWORD__"', 3000, keys + 'CHANGE_ME\n'), args });
  assert.equal(a.code, 0, a.out);
  assert.equal(a.localAfter, envFile('"db;password=p=1$&"', 3000, keys + 's3cret\n'));
  assert.doesNotMatch(a.out, /s3cret|password/);
  const b = await run({ prod: good.prod, dev, local: envFile('mine', 3000, keys + 'old\n'), args });
  assert.equal(getEnv(b.localAfter, 'DATABASE_URL'), 'mine');
  assert.equal(getEnv(b.localAfter, 'KEYCLOAK_CLIENT_SECRET'), 's3cret');
});

test('login sa ถูกจับทุกรูปแบบ และไม่ถูกอัปโหลดหรือ copy', async () => {
  for (const u of ['"sqlserver://h:1433;database=d;user=sa;password=p"', 'sqlserver://h;password=p;user=SA', 'sqlserver://h;username=sa;password=p', 'sqlserver://h;userid=sa', 'sqlserver://h;user={sa};password={p;w}', 'sqlserver://h;user = sa ;password=p', 'mssql+pyodbc://sa:p@h/d', 'mssql+pyodbc:///?odbc_connect=DRIVER%3D%7Bx%7D%3BUID%3Dsa%3BPWD%3Dp', 'mssql+pyodbc:///?odbc_connect=UID%3dsa%3bPWD%3dp', 'sqlserver://h;user=sa;password=100%']) assert.ok(usesSa(`DATABASE_URL=${u}`), u);
  assert.ok(usesSa('DB_USERNAME=sa'));
  assert.ok(usesSa('DB_URL=sqlsrv://sa:p@h/d'));
  assert.ok(!usesSa('DB_URL=sqlsrv://owner:sa@h/d'));
  for (const u of ['sqlserver://h;user=sasa;password=p', 'sqlserver://h;user=owner;password=sa', 'sqlserver://h;username=sasa', 'sqlserver://h;user={sasa}', 'mssql+pyodbc:///?odbc_connect=UID%3Downer%3BPWD%3Dsa', 'sqlserver://h;user=owner;password=100%']) assert.ok(!usesSa(`DATABASE_URL=${u}`), u);
  const filled = 'KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=s\n';
  const r = await run({ prod: envFile('p;user=sa', 3062, filled), dev: envFile('d;user=sa', 3063, filled), local: envFile('CHANGE_ME', 3000, filled), args: ['--only', 'nginx,local,credentials', '--nginx-conf', 'NGINX', '--apply'] });
  assert.equal(r.code, 1);
  assert.deepEqual(r.posts, []);
  assert.match(r.localAfter, /CHANGE_ME/);
  assert.match(r.out, /🔴 ต้องแก้เอง \d เรื่อง\n {2}1\. [\s\S]*👉 ทำต่อ: ข้อ 5\/10 · รัน script\n {2}1\. แก้เรื่องใน 🔴/);
  const files = { prod: envFile('p;user=sa', 3062, filled), dev: envFile('d;user=sa', 3063, filled), local: envFile('CHANGE_ME', 3000, filled) };
  const allowed = await run({ ...files, args: ['--only', 'nginx,local,credentials', '--nginx-conf', 'NGINX', '--apply', '--allow-sa'] });
  assert.equal(allowed.code, 0, allowed.out);
  assert.equal(allowed.posts.length, 2);
  assert.match(allowed.out, /--allow-sa/);
});

test('credential มีแล้วแต่ APP_PORT เพิ่งเปลี่ยน → ต้องเตือน', async () => {
  const filled = 'KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=s\n';
  const r = await run({ prod: envFile('p', 3000, filled), dev: envFile('d', 3001, filled), credentialExists: true, args: ['--only', 'nginx,credentials', '--nginx-conf', 'NGINX'] });
  assert.equal(r.code, 1);
  assert.match(r.out, /เป็นไฟล์เก่า แต่ APP_PORT เปลี่ยนรอบนี้/);
  assert.match(r.out, /ต้องแก้เอง 1 เรื่อง[^]*--update-env dev,prod /); // ข้อเดียว ไม่ให้ลืมอีกตัว
});

test('--update-env ทับเฉพาะ environment ที่สั่ง หลังผ่านการเช็คเดิม', async () => {
  const filled = 'KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=s3cret\n';
  const files = { prod: envFile('p', 3062, filled), dev: envFile('d', 3063, filled), credentialExists: true };
  const go = (env, extra, ...args) => run({ ...files, args: ['--only', 'credentials', '--update-env', env, ...args], ...extra });

  const dry = await go('dev'); // ไม่มี DOCKER_HOST_IP / nginx.conf ก็ต้องอัปเดตได้
  assert.equal(dry.code, 0, dry.out);
  assert.match(dry.out, /\+ .*อัปเดต credential env-new-dev .*กู้ของเดิมไม่ได้/);
  assert.deepEqual(dry.posts, []);

  const built = { 'new-dev': { branch: 'develop', built: true }, new: { branch: 'main', built: true } };
  const r = await go('dev', { jobs: built }, '--apply');
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.posts, ['/jenkins/credentials/store/system/domain/_/credential/env-new-dev/config.xml']);
  assert.match(r.bodies[0], /<id>env-new-dev<\/id><fileName>\.env\.dev<\/fileName><description>keep &#38; me<\/description>/);
  assert.equal(Buffer.from(r.bodies[0].match(/<secretBytes>(.*)<\/secretBytes>/)[1], 'base64').toString(), files.dev);
  assert.doesNotMatch(r.out, /s3cret|ขึ้น prod ทันที/);
  assert.match(r.out, /new-dev → Build Now/);

  assert.match((await go('prod', { jobs: built }, '--apply')).out, /build ของ new ขึ้น prod ทันที/);
  assert.match((await go('dev', {}, '--apply')).out, /ไม่ใส่ --apply และ --update-env/); // ยังไม่เคย build → ไม่ชวน build
  assert.equal((await go('dev,prod', {}, '--apply')).posts.length, 2);

  for (const dev of [envFile('d;user=sa', 3063, filled), envFile('CHANGE_ME', 3063, filled), envFile('p', 3063, filled), envFile('d', '', filled), envFile('d', 3062, filled), envFile('d', 3063, `${filled}SMTP_HOST=\n`)]) {
    const bad = await go('dev', { dev }, '--apply');
    assert.equal(bad.code, 1, bad.out);
    assert.deepEqual(bad.posts, []);
  }
  assert.equal((await go('dev', { dev: files.dev.replace(/APP_PORT=.*\n/, '') }, '--apply')).posts.length, 1); // งาน batch
  const absent = await go('dev', { credentialExists: false }, '--apply');
  assert.equal(absent.code, 1);
  assert.match(absent.out, /ไม่พบ credential env-new-dev ให้อัปเดต/);
  assert.deepEqual(absent.posts, []);
  // prod ทับแล้วแต่ dev ติด → ยังต้องบอกให้ build prod
  const half = await go('dev,prod', { jobs: built, dev: envFile('d;user=sa', 3063, filled) }, '--apply');
  assert.equal(half.code, 1);
  assert.equal(half.posts.length, 1);
  assert.match(half.out, /1\. Jenkins → new → Build Now[^]*ระวัง: build ของ new ขึ้น prod ทันที/);
  const step = (o) => nextStep({ slug: 'new', apply: true, only: true, problems: 0, pending: ['credentials'], updated: ['new-dev'], updateEnv: true, ...o });
  assert.match((await step({ hasBuild: async () => { throw new Error('403'); } })).join(), /new-dev → Build Now/);
  assert.match((await step({ hasBuild: async () => false })).join(), /job ใช้ชื่ออื่น/);
  assert.match((await step({ apply: false, problems: 1, updated: [], pending: ['sonarqube'] })).join(), /เอา --update-env ออก/);
  const denied = await go('dev', { credentialDenied: true }, '--apply');
  assert.equal(denied.code, 1);
  assert.match(denied.out, /Credentials\/Update/);
  assert.match((await go('all')).out, /--update-env ต้องเป็น/);
  assert.match((await run({ ...files, args: ['--only', 'jobs', '--update-env', 'dev'] })).out, /ต้องมี credentials/);
});

test('ทำต่อ: dry run ที่มีรายการ → --apply → รันซ้ำ', async () => {
  const files = { prod: envFile('p', 3000, ''), dev: envFile('d', 3001, '') };
  const args = ['--only', 'nginx', '--nginx-conf', 'NGINX'];
  assert.match((await run({ ...files, args })).out, /^━━━ ข้อ 5\/10 · รัน script \(ลองดู[\s\S]*👉 ทำต่อ: ข้อ 5\/10 · รัน script\n {2}1\. ตรวจรายการ \+ .*\n.*--apply\n✅ เสร็จเมื่อ: /);
  assert.match((await run({ ...files, args: [...args, '--apply'] })).out, /ข้อ 5\/10 · รัน script \(สร้างจริง[\s\S]*รันคำสั่งเดิมโดยไม่ใส่ --apply/);
  assert.match((await run({ ...files, args: ['--only', 'local'] })).out, /รันให้ครบทุกส่วน/);
});

test('nextStep: เลขข้อตามสถานะจริง และไม่พาไป prod ก่อนทดสอบ dev', async () => {
  const go = (x) => nextStep({ slug: 'new', blockFile: 'b.conf', apply: false, build: false, only: false, problems: 0, pending: [], routed: true, isGreen: async () => true, hasBuild: async () => false, ...x });
  assert.match((await go({ problems: 1, pending: ['github', 'jobs'] }))[1].join(), /--only github,jobs --apply/);
  assert.equal((await go({ build: true, pending: ['build'] }))[0], 7);
  assert.equal((await go({ build: true, pending: ['jobs', 'build'] }))[0], 5);
  assert.equal((await go({ build: true, apply: true, pending: ['build'] }))[0], 7);
  assert.equal((await go({ routed: false }))[0], 6);
  assert.equal((await go({ isGreen: async () => false }))[0], 7);
  const test8 = await go({ isGreen: async (app) => app === 'new-dev' });
  assert.equal(test8[0], 8);
  assert.doesNotMatch(test8.join(), /merge|Enable|Build Now/);
  assert.equal((await go({}))[0], 10);
});

test('รันครบทุกส่วน: ข้อที่บอกตรงกับสถานะจริงของ nginx และ Jenkins', async () => {
  const dev = { branch: 'develop' };
  const prod = { branch: 'main', disabled: true };
  const go = (jobs, extra = {}, ...args) => run({
    prod: envFile('p', 3062, ''), dev: envFile('d', 3063, ''), ready: true, credentialExists: true, jobs: { new: prod, 'new-dev': dev, ...jobs },
    hooks: { ref: [HOOK], 'ref-dev': [HOOK], new: [HOOK], 'new-dev': [HOOK] }, args: ['--nginx-conf', 'NGINX', ...args], ...extra,
  });
  const built = { ...dev, built: true };
  const green = { ...built, green: true };
  for (const [step, code, posts, ...a] of [
    [6, 0, 0, {}, { health: 404 }],
    [6, 0, 0, {}, { health: 404 }, '--build'],
    [6, 0, 0, {}, { health: 404 }, '--build', '--apply'],
    [7, 0, 0, {}, {}, '--build'],
    [7, 0, 1, {}, { health: 502 }, '--build', '--apply'],
    [7, 0, 1, {}, { health: 500 }, '--build', '--apply'],
    [5, 1, 0, {}, { origin: '' }],
    [6, 0, 0, {}, { health: 404, located: true }, '--build', '--apply'],
    [5, 1, 0, {}, { origin: '' }, '--build', '--apply'],
    [7, 0, 0, { 'new-dev': built }],
    [8, 0, 0, { 'new-dev': green }],
    [9, 0, 0, { 'new-dev': green, new: { branch: 'main', built: true } }],
    [10, 0, 0, { 'new-dev': green, new: { branch: 'main', built: true, green: true } }],
  ]) {
    const r = await go(...a);
    const at = JSON.stringify(a) + r.out;
    assert.match(r.out, new RegExp(`👉 ทำต่อ: ข้อ ${step}/`), at);
    assert.equal(r.code, code, at);
    assert.equal(r.posts.length, posts, at);
  }
});

test('deployStatus: ไม่ถอยหลัง คงผลของ skill อื่น และเริ่มใหม่เมื่อมีหรือไม่มี dev เปลี่ยน', () => {
  const at = (step, noDev = false) => ({ step, noDev, date: '2026-12-30' });
  const first = deployStatus('', at(6));
  assert.deepEqual(JSON.parse(first), { server: at(6) });
  assert.equal(deployStatus(first, at(6)), undefined);
  assert.equal(deployStatus(first, at(5)), undefined);
  assert.deepEqual(JSON.parse(deployStatus('{"test":{"login":"pass"},"server":{"step":6,"noDev":false}}', at(8))), { test: { login: 'pass' }, server: at(8) });
  assert.equal(JSON.parse(deployStatus('{"server":{"step":10,"noDev":true}}', at(7))).server.step, 7);
  for (const bad of ['99', '"10"', '0', 'null']) assert.equal(JSON.parse(deployStatus(`{"server":{"step":${bad},"noDev":false}}`, at(6))).server.step, 6, bad);
  assert.throws(() => deployStatus('[]', at(6)));
  assert.throws(() => deployStatus('{', at(6)));
});

test('จดสถานะให้ /ugt-map เฉพาะรอบที่ตรวจครบและไม่มี 🔴', async () => {
  const go = (extra = {}, ...args) => run({
    prod: envFile('p', 3062, ''), dev: envFile('d', 3063, ''), ready: true, credentialExists: true,
    jobs: { new: { branch: 'main', disabled: true }, 'new-dev': { branch: 'develop', built: true, green: true } },
    hooks: { ref: [HOOK], 'ref-dev': [HOOK], new: [HOOK], 'new-dev': [HOOK] }, args: ['--nginx-conf', 'NGINX', ...args], ...extra,
  });
  const ok = await go();
  assert.equal(JSON.parse(ok.status).server.step, 8);
  assert.match(ok.out, /จดสถานะ.*ข้อ 8/);
  assert.deepEqual(Object.keys(JSON.parse(ok.status).server), ['step', 'noDev', 'date']); // ห้ามมี host, port หรือ URL: repo อาจ public
  assert.equal(JSON.parse((await go({ health: 404 })).status).server.step, 6);
  for (const r of await Promise.all([go({ origin: '' }), go({}, '--only', 'jobs'), go({}, '--update-env', 'dev', '--apply')])) assert.equal(r.status, undefined, r.out);
  const broken = await go({ status: '{' });
  assert.equal(broken.status, '{');
  assert.equal(broken.code, 0);
  assert.match(broken.out, /จดสถานะให้ \/ugt-map ไม่ได้/);
});

test('ข้อ 6 บอกให้เปิดไฟล์ nginx เฉพาะเมื่อมีไฟล์นั้นจริง', async () => {
  const go = (extra) => run({
    prod: envFile('p', 3062, ''), dev: envFile('d', 3063, ''), ready: true, credentialExists: true, health: 404, located: true,
    jobs: { new: { branch: 'main', disabled: true }, 'new-dev': { branch: 'develop' } },
    hooks: { ref: [HOOK], 'ref-dev': [HOOK], new: [HOOK], 'new-dev': [HOOK] }, args: ['--nginx-conf', 'NGINX'], ...extra,
  });
  assert.match((await go({})).out, /ข้อ 6\/[^]*1\. เปิด .*nginx-new\.conf/);
  const { out } = await go({ noBlock: true });
  assert.match(out, /ข้อ 6\/[^]*1\. nginx -t → reload/);
  assert.doesNotMatch(out, /เปิด .*nginx-new\.conf/);
});

test('--no-dev สร้างครบทุกส่วนเฉพาะ prod', async () => {
  const r = await run({ prod: envFile('p', 3062), gitCredential: 'my-git', args: ['--no-dev', '--nginx-conf', 'NGINX', '--apply'] });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /ข้ามข้อ 7–8/);
  for (const part of ['clients-registrations', 'createCredentials', 'projects/create', 'qualitygates/select', 'webhooks/create', 'createItem']) {
    assert.equal(r.posts.filter((u) => u.includes(part)).length, 1, part);
  }
  // new-dev มีได้ที่เดียว: localhost ของเครื่องนักพัฒนาบน client ของ prod
  assert.doesNotMatch([r.blocks, ...r.posts, ...r.bodies].join('\n').replaceAll('http://localhost:3000/new-dev/', ''), /new-dev|\*\/develop/);
  const client = JSON.parse(r.bodies.find((b) => b.startsWith('{"clientId"')));
  assert.deepEqual(client.redirectUris, ['https://x.test/new', 'http://localhost:3000/new', 'http://localhost:3000/new-dev'].map((x) => `${x}/api/auth/callback/keycloak`));
  assert.match(client.attributes['post.logout.redirect.uris'], /localhost:3000\/new-dev\/login$/);
  assert.match(r.bodies.join('\n'), /<disabled>true</);
  assert.match(r.blocks, /location \/new \{/);
});

test('--no-dev พาไปข้อ 9 พร้อมเตือน prod แล้วข้อ 10', async () => {
  const go = (job, extra) => run({
    prod: envFile('p', 3062, ''), ready: true, credentialExists: true, hooks: { ref: [HOOK], new: [HOOK] },
    jobs: { new: { branch: 'main', ...job } }, args: ['--no-dev', '--nginx-conf', 'NGINX'], ...extra,
  });
  assert.match((await go({ disabled: true }, { health: 404 })).out, /ทำต่อ: ข้อ 6\/[^]*พาไปข้อ 9/);
  const { out } = await go({ disabled: true });
  assert.match(out, /ทำต่อ: ข้อ 9\/[^]*new → Enable → Build Now[^]*ระวัง: build นี้ขึ้น prod ทันที/);
  assert.match((await go({ disabled: true, built: true })).out, /ทำต่อ: ข้อ 9\/[^]*ดูผล build/);
  const last = (await go({ built: true, green: true })).out;
  assert.match(last, /ทำต่อ: ข้อ 10\//);
  assert.doesNotMatch(last, /ทั้งสองตัว/);
  assert.match((await go({})).out, /กด Disable ไว้จนวาง nginx เสร็จ/);
});

test('--no-dev ไม่ copy ค่า prod ลง .env.local', async () => {
  const local = 'DATABASE_URL=\nKEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=\n';
  const r = await run({ prod: envFile('p', 3062), local, args: ['--no-dev', '--only', 'keycloak,local', '--nginx-conf', 'NGINX', '--apply'] });
  assert.equal(r.localAfter, local);
  assert.match(r.out, /กรอก DATABASE_URL และค่า Keycloak ใน \.env\.local เอง/);
});

test('--no-dev ขัดกับไฟล์ในโปรเจค → หยุดก่อนแตะ server', async () => {
  const stop = async (opts, why) => {
    const r = await run({ prod: envFile('p', 3062), ...opts });
    assert.equal(r.code, 1);
    assert.match(r.out, why);
    assert.equal(r.posts.length, 0);
  };
  await stop({ handoff: '**มี environment เดียว (prod) ไม่มี dev**', args: ['--apply'] }, /เติม --no-dev/);
  await stop({ dev: envFile('d', 3063), args: ['--no-dev', '--apply'] }, /โปรเจคมี \.env\.dev/);
  await stop({ handoff: '| Branch Specifier | */main | */develop |', args: ['--no-dev', '--apply'] }, /ไม่ได้ระบุไว้/);
  await stop({ args: ['--no-dev', '--apply', '--build'] }, /--build สั่งได้เฉพาะ dev/);
});

test('ไม่มี nginx.conf: สแกน port จาก DOCKER_HOST_IP แล้วเลือกคู่ใหม่ เว้นแต่ nginx มี location อยู่แล้ว', async () => {
  const app = tcpServer();
  // port ถูกใช้อยู่แล้วก็ได้ ขอแค่มีอะไรเปิดในช่วงนี้
  await new Promise((r) => { app.once('error', r); app.listen(3041, '127.0.0.1', r); });
  try {
    const go = (health) => run({ prod: envFile('p', 3000, ''), dev: envFile('d', 3001, ''), ready: true, health, dockerHost: '127.0.0.1', args: ['--only', 'nginx'] });
    const free = await go(404);
    assert.equal(free.code, 0, free.out);
    assert.ok(Number(free.out.match(/APP_PORT 3000 → (\d+)/)?.[1]) > 3041, free.out);
    const taken = await go(200);
    assert.equal(taken.code, 1);
    assert.match(taken.out, /nginx มี \/new อยู่แล้ว/);
  } finally { app.close(); }
});

test('--only ที่แนะนำพิมพ์ใช้ได้จริง', async () => {
  const r = await run({ ...good, gitCredential: 'nope', args: ['--only', 'keycloak,jobs'] });
  assert.match(r.out, /--only keycloak --apply/);
});

test('ชื่อข้อใน script ตรงกับตารางใน SKILL.md', () => {
  const file = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  const names = [...file('./provision.mjs').match(/const GUIDE = \[(.*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const rows = [...file('../SKILL.md').matchAll(/^\| (\d+) \| \*\*(.+?)\*\*/gm)];
  assert.deepEqual(rows.map((m) => [Number(m[1]), m[2]]), names.map((n, i) => [i + 1, n]));
  // แผง /ugt-map ใช้ 7 ข้อแรก
  const map = [...file('../../../hooks/map/stages.ts').match(/const SERVER = \[(.*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(map, names.slice(0, 7));
});

test('สร้าง job: ต้องใช้ credential ของคนที่รัน ไม่ใส่หรือใส่ผิด → บอกรายชื่อ', async () => {
  const go = (gitCredential) => run({ ...good, gitCredential, args: ['--only', 'jobs', '--apply'] });
  const [none, wrong, mine] = await Promise.all([go(''), go('nope'), go('my-git')]);
  for (const r of [none, wrong]) {
    assert.equal(r.code, 1);
    assert.deepEqual(r.posts, []);
    assert.match(r.out, /JENKINS_GIT_CREDENTIAL .*: owner-git, my-git$/m);
  }
  assert.equal(mine.code, 0, mine.out);
  assert.equal(mine.bodies.filter((b) => b.includes('<credentialsId>my-git<')).length, 2);
});

test('job prod ที่เปิดอยู่และยังไม่เคย build → ต้องเตือน', async () => {
  const dev = { branch: 'develop' };
  const go = (prod) => run({ ...good, jobs: { new: { branch: 'main', ...prod }, 'new-dev': dev }, args: ['--only', 'jobs'] });
  const bad = await go({});
  assert.equal(bad.code, 1);
  assert.match(bad.out, /กด Disable/);
  for (const prod of [{ disabled: true }, { built: true }]) assert.equal((await go(prod)).code, 0);
});

test('mail: เติมตามต้นแบบ ผู้ส่งเป็น slug ทั้ง prod, dev, local · ค่าที่กรอกแล้วไม่ทับ', async () => {
  const mail = (host, from) => `KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=s\nSMTP_HOST=${host}\nSMTP_PORT=25\nSMTP_FROM=${from}\n`;
  const files = { prod: envFile('p', 3062, mail('CHANGE_ME', 'CHANGE_ME')), dev: envFile('d', 3063, mail('__SMTP_HOST__', '')), local: envFile('d', 3000, mail('', 'me@x.test')) };
  const twin = mail('relay.test', 'ref@ube.com');
  const args = ['--only', 'mail,credentials', '--nginx-conf', 'NGINX'];
  const got = (t) => [getEnv(t, 'SMTP_HOST'), getEnv(t, 'SMTP_FROM')];

  const dry = await run({ ...files, twin, args });
  assert.equal(dry.code, 0, dry.out);
  assert.match(dry.out, /จะทำ 5 รายการ/);
  assert.equal(dry.prodAfter, files.prod);

  const r = await run({ ...files, twin, args: [...args, '--apply'] });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual([r.prodAfter, r.devAfter, r.localAfter].map(got), [['relay.test', 'new@ube.com'], ['relay.test', 'new@ube.com'], ['relay.test', 'me@x.test']]);
  assert.equal(r.posts.length, 2);

  const own = await run({ ...files, twin, smtpHost: 'own.test', args: ['--only', 'mail', '--apply'] });
  assert.equal(getEnv(own.prodAfter, 'SMTP_HOST'), 'own.test');
  assert.equal(own.out.match(/เคยอัปโหลด credential env-new(-dev)? แล้ว/g)?.length, 2); // prod + dev ไม่รวม .env.local
  assert.doesNotMatch(r.out, /เคยอัปโหลด credential/);
  const down = await run({ ...files, twin, jenkinsDown: true, args: [...args, '--apply'] }); // เขียนไฟล์แล้วแต่ยังไม่ได้เช็คกับ Jenkins
  assert.equal(down.out.match(/เคยอัปโหลด credential env-new/g)?.length, 2);

  const stale = await run({ ...files, twin, credentialExists: true, args });
  assert.equal(stale.code, 1);
  assert.match(stale.out, /เป็นไฟล์เก่า แต่ SMTP เปลี่ยนรอบนี้/);

  const unknown = await run({ ...files, args: [...args, '--apply'] });
  assert.equal(unknown.code, 1);
  assert.match(unknown.out, /ใส่ SMTP_HOST ใน provision\.env/);
  assert.deepEqual(unknown.posts, []);

  const done = envFile('p', 3062, mail('h', 'f@x.test'));
  for (const text of [done, envFile('p', 3062)]) { // กรอกครบแล้ว / ไม่ใช้เมล → ไม่ต้องรู้ relay
    const same = await run({ prod: text, dev: text, args: ['--only', 'mail', '--apply'] });
    assert.equal(same.code, 0, same.out);
    assert.equal(same.prodAfter, text);
  }
});
