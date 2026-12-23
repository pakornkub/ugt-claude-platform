import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { getEnv, jobXml, nginxPlan, setEnv, unfilled } from './provision.mjs';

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
</hudson.plugins.git.BranchSpec></scm><lightweight>${light}</lightweight></flow-definition>`;
test('jobXml เปลี่ยน repo/branch คง credentialsId', () => {
  const out = jobXml(job(), { repo: 'https://github.com/o/new.git', branch: 'develop' });
  assert.match(out, /<actions\/>/);
  assert.match(out, /new\.git/);
  assert.match(out, /\*\/develop/);
  assert.match(out, /<credentialsId>cred</);
  assert.doesNotMatch(out, /old\.git|\*\/main/);
  assert.throws(() => jobXml(job('true'), { repo: 'r', branch: 'b' }), /Lightweight/);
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
});

// ---------- รันทั้งสคริปต์กับ Keycloak/Jenkins จำลอง ----------
async function run({ prod, dev, args = [], credentialExists = false }) {
  const posts = [];
  const server = createServer((req, res) => {
    if (req.method === 'POST') posts.push(req.url);
    const send = (code, body = '') => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(body); };
    if (req.url.includes('/openid-connect/auth')) return send(400, 'Client not found');
    if (req.url.includes('/clients-registrations/')) return send(201, '{"secret":"new-secret"}');
    if (req.url.includes('/credential/')) return send(credentialExists ? 200 : 404, '{}');
    return send(req.method === 'POST' ? 200 : 404, '{}');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const dir = mkdtempSync(join(tmpdir(), 'provision-'));
  writeFileSync(join(dir, '.env'), prod);
  writeFileSync(join(dir, '.env.dev'), dev);
  writeFileSync(join(dir, 'nginx.conf'), conf);
  try {
    const child = spawn(process.execPath, [fileURLToPath(new URL('./provision.mjs', import.meta.url)),
      '--project', 'new', '--like', 'ref', '--dir', dir, '--repo', 'https://github.com/o/new.git', ...args.map((a) => a.replace('NGINX', join(dir, 'nginx.conf')))],
    { env: { ...process.env, JENKINS_URL: `${base}/jenkins/`, JENKINS_USER: 'u', JENKINS_TOKEN: 't', KEYCLOAK_ISSUER: `${base}/realms/r`, KEYCLOAK_INITIAL_TOKEN: 'i', APP_ORIGIN: 'https://x.test' } });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    const code = await new Promise((r) => child.on('close', r));
    return { code, out, posts, prodAfter: readFileSync(join(dir, '.env'), 'utf8') };
  } finally {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
}
const envFile = (db, port, extra = 'KEYCLOAK_CLIENT_ID=x\nKEYCLOAK_CLIENT_SECRET=CHANGE_ME\n') => `DATABASE_URL=${db}\nAPP_PORT=${port}\n${extra}`;
const good = { prod: envFile('p', 3062), dev: envFile('d', 3063) };

test('ครบทุกอย่าง → สร้าง client แล้วอัปโหลด โดยไม่พิมพ์ secret', async () => {
  const r = await run({ ...good, args: ['--only', 'keycloak,credentials', '--nginx-conf', 'NGINX', '--apply'] });
  assert.equal(r.code, 0, r.out);
  assert.equal(r.posts.filter((u) => u.endsWith('/createCredentials')).length, 2);
  assert.match(r.prodAfter, /KEYCLOAK_CLIENT_SECRET=new-secret/);
  assert.doesNotMatch(r.out, /new-secret/);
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
