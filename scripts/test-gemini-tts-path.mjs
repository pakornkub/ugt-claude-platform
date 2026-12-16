// Self-check for plugins/ugt-gemini-media/mcp/gemini-tts.cjs: the output_path guard, the model
// name check, and "no paid audio lost". Runs the real server with a stubbed fetch (no network,
// no key spent) inside a temp folder, so a regression cannot write into the repo.
// Usage: node scripts/test-gemini-tts-path.mjs   (also run by check-contract-drift)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SERVER = path.join(ROOT, 'plugins/ugt-gemini-media/mcp/gemini-tts.cjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tts-test-'));
const REAL = path.join(tmp, 'real-out');
const OUT = path.join(tmp, 'out'); // a link to REAL: the output folder as the model sees it may go through a link
const OTHER = path.join(tmp, 'other');
const COUNT = path.join(tmp, 'fetch-count');
const GATE = path.join(tmp, 'gate'); // a number: every fetch waits until that many fetches have started
fs.mkdirSync(OTHER);
fs.mkdirSync(REAL);
fs.writeFileSync(COUNT, '');
fs.writeFileSync(GATE, '0');
const LINK = process.platform === 'win32' ? 'junction' : 'dir';
fs.symlinkSync(REAL, OUT, LINK);

// text "fail" → HTTP 400; text "late" → a link into OTHER appears while the API call runs;
// the gate file makes parallel calls overlap for certain (no timing guess)
const stub = path.join(tmp, 'stub.cjs');
fs.writeFileSync(
  stub,
  `const fs = require('node:fs');
  globalThis.fetch = async (url, init) => { fs.appendFileSync(process.env.COUNT, 'x');
  const text = JSON.parse(init.body).contents[0].parts[0].text;
  const t0 = Date.now();
  while (fs.readFileSync(process.env.COUNT, 'utf8').length < Number(fs.readFileSync(process.env.GATE, 'utf8')) && Date.now() - t0 < 5000)
    await new Promise((r) => setTimeout(r, 10));
  if (text === 'late') fs.symlinkSync(process.env.OTHER, require('node:path').join(process.env.OUT, 'late'), process.env.LINK);
  if (text === 'fail') return { ok: false, status: 400, json: async () => ({ error: { message: 'bad' } }) };
  return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ inlineData: {
    mimeType: 'audio/L16;rate=24000', data: Buffer.alloc(480).toString('base64') } }] } }] }) }; };`,
);

const child = spawn('node', ['-r', stub, SERVER], {
  cwd: tmp,
  env: { ...process.env, GEMINI_API_KEY: 'test', GEMINI_TTS_MODEL: '', // a model name set on the developer's machine must not leak in
    GEMINI_TTS_OUT_DIR: OUT, COUNT, GATE, OTHER, OUT, LINK },
  stdio: ['pipe', 'pipe', 'inherit'],
});
const pending = new Map();
let buf = '';
child.stdout.on('data', (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const msg = JSON.parse(buf.slice(0, i));
    buf = buf.slice(i + 1);
    pending.get(msg.id)?.(msg);
  }
});
let nextId = 1;
const speak = (output_path, args = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => reject(new Error(`no reply for ${output_path} (server stuck or crashed)`)), 10000);
    pending.set(id, (m) => {
      clearTimeout(timer);
      resolve({ ok: !m.result.isError, text: m.result.content[0].text });
    });
    child.stdin.write(
      JSON.stringify({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'speak', arguments: { text: 'hi', output_path, ...args } } }) + '\n',
    );
  });
const fetches = () => fs.readFileSync(COUNT, 'utf8').length;

try {
  assert.ok((await speak(undefined)).ok, 'default path saves');
  assert.ok((await speak('a/b.wav')).ok, 'relative path inside saves');
  assert.ok(fs.existsSync(path.join(OUT, 'a', 'b.wav')));
  assert.ok((await speak(path.join(OUT, 'abs.wav'))).ok, 'absolute path under the folder shown to the model saves, even when it is a link');
  assert.ok((await speak(path.join(REAL, 'abs-real.wav'))).ok, 'absolute path under the real folder saves too');
  assert.ok((await speak('..name.wav')).ok, 'a name starting with .. is not a traversal');
  const paid = fetches();

  fs.writeFileSync(path.join(OUT, 'keep.wav'), 'original');
  fs.writeFileSync(path.join(OUT, 'file.wav'), 'a file, not a folder');
  fs.symlinkSync(OTHER, path.join(OUT, 'link'), LINK);
  fs.symlinkSync(path.join(OTHER, 'missing'), path.join(OUT, 'dangling'), LINK); // target does not exist
  const refused = [
    path.join(OTHER, 'x.wav'), '../x.wav', 'a/../../x.wav', path.join(OUT, 'notes.txt'), 'noext',
    'keep.wav', 'file.wav/x.wav', 'link/x.wav', 'link/sub/x.wav', 'dangling/x.wav',
  ];
  for (const bad of refused) assert.equal((await speak(bad)).ok, false, `refused: ${bad}`);
  assert.equal((await speak('m.wav', { model: '../cachedContents?' })).ok, false, 'model with ../ or ? refused');
  assert.equal(fetches(), paid, 'a refused call never reaches the paid API');
  assert.equal(fs.readdirSync(OTHER).length, 0, 'nothing written or created outside OUT_DIR (symlink included)');
  assert.equal(fs.readFileSync(path.join(OUT, 'keep.wav'), 'utf8'), 'original', 'existing file untouched');

  assert.equal((await speak('deep/er/fail.wav', { text: 'fail' })).ok, false, 'API error is reported');
  assert.equal(fs.existsSync(path.join(OUT, 'deep')), false, 'a failed call leaves no folders behind');

  const late = await speak('late/x.wav', { text: 'late' });
  assert.equal(late.ok, false, 'a link that appears while the API runs is caught before the write');
  assert.equal(fs.readdirSync(OTHER).length, 0, 'nothing written through the late link');

  fs.writeFileSync(GATE, String(fetches() + 2)); // both calls must reach the API before either may finish
  const [r1, r2] = await Promise.all([speak('same.wav'), speak('same.wav')]);
  fs.writeFileSync(GATE, '0');
  assert.ok(r1.ok && r2.ok, 'two parallel calls with one name both keep their audio');
  assert.ok(fs.existsSync(path.join(OUT, 'same.wav')) && fs.existsSync(path.join(OUT, 'same-2.wav')));
  console.log('gemini-tts self-check: all checks passed');
} finally {
  const exited = new Promise((r) => child.once('exit', r));
  child.kill();
  await exited; // the server holds its cwd on Windows until it is gone
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
