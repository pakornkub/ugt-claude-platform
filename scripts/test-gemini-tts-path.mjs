// Self-check for the output_path guard in plugins/ugt-gemini-media/mcp/gemini-tts.cjs.
// Runs the real server with a stubbed fetch (no network, no key spent).
// Usage: node scripts/test-gemini-tts-path.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SERVER = path.join(ROOT, 'plugins/ugt-gemini-media/mcp/gemini-tts.cjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tts-test-'));
const OUT = path.join(tmp, 'out');
const OTHER = path.join(tmp, 'other');
const COUNT = path.join(tmp, 'fetch-count');
fs.mkdirSync(OTHER);
fs.writeFileSync(COUNT, '');

const stub = path.join(tmp, 'stub.cjs');
fs.writeFileSync(
  stub,
  `globalThis.fetch = async () => { require('node:fs').appendFileSync(process.env.COUNT, 'x');
  return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ inlineData: {
    mimeType: 'audio/L16;rate=24000', data: Buffer.alloc(480).toString('base64') } }] } }] }) }; };`,
);

const child = spawn('node', ['-r', stub, SERVER], {
  env: { ...process.env, GEMINI_API_KEY: 'test', GEMINI_TTS_OUT_DIR: OUT, COUNT },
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
const speak = (output_path) =>
  new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, (m) => resolve({ ok: !m.result.isError, text: m.result.content[0].text }));
    child.stdin.write(
      JSON.stringify({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'speak', arguments: { text: 'hi', output_path } } }) + '\n',
    );
  });
const fetches = () => fs.readFileSync(COUNT, 'utf8').length;

try {
  assert.ok((await speak(undefined)).ok, 'default path saves');
  assert.ok((await speak('a/b.wav')).ok, 'relative path inside saves');
  assert.ok(fs.existsSync(path.join(OUT, 'a', 'b.wav')));
  assert.ok((await speak(path.join(OUT, 'abs.wav'))).ok, 'absolute path inside saves');
  assert.ok((await speak('..name.wav')).ok, 'a name starting with .. is not a traversal');
  const paid = fetches();

  for (const bad of [path.join(OTHER, 'x.wav'), '../x.wav', 'a/../../x.wav', path.join(OUT, 'notes.txt'), 'noext']) {
    const r = await speak(bad);
    assert.equal(r.ok, false, `refused: ${bad}`);
  }
  assert.equal(fetches(), paid, 'a refused path never reaches the paid API');
  assert.equal(fs.readdirSync(OTHER).length, 0, 'nothing written outside OUT_DIR');

  fs.writeFileSync(path.join(OUT, 'keep.wav'), 'original');
  assert.equal((await speak('keep.wav')).ok, false, 'existing file is not overwritten');
  assert.equal(fs.readFileSync(path.join(OUT, 'keep.wav'), 'utf8'), 'original');
  console.log('gemini-tts output_path guard: all checks passed');
} finally {
  child.kill();
  fs.rmSync(tmp, { recursive: true, force: true });
}
