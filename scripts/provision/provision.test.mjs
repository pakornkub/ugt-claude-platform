import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getEnv, jobXml, nginxPlan, setEnv, unfilled } from './provision.mjs';

test('setEnv แทนเฉพาะบรรทัดของตัวเอง คง CRLF และไม่ตีความ $', () => {
  assert.equal(setEnv('A=1\r\nB=2\r\n', 'A', "x$&$'"), "A=x$&$'\r\nB=2\r\n");
  assert.equal(setEnv('A=1', 'B', '2'), 'A=1\nB=2\n');
  assert.equal(getEnv('XA=9\nA="q"\n', 'A'), 'q');
});

test('unfilled คืนชื่อที่ยังไม่กรอก ไม่นับ comment', () => {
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
