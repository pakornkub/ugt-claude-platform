#!/usr/bin/env node
// Minimal MCP server (stdio) for Gemini TTS. No dependencies — Node >= 18 (global fetch).
// ponytail: hand-rolled JSON-RPC instead of @modelcontextprotocol/sdk; switch to the SDK if we ever need resources/prompts/streaming.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');

const API_KEY = process.env.GEMINI_API_KEY;
const DEFAULT_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
const OUT_DIR = process.env.GEMINI_TTS_OUT_DIR || path.join(os.homedir(), 'gemini-tts');

const TOOL = {
  name: 'speak',
  description:
    'Convert text to speech with Gemini TTS and save it as a .wav file. Returns the file path. ' +
    'Style/tone can be steered in the text itself, e.g. "Say cheerfully: ...". Thai and English supported.',
  inputSchema: {
    type: 'object',
    properties: {
      text: { type: 'string', description: 'Text to speak (may start with a style instruction).' },
      voice: { type: 'string', description: 'Prebuilt voice name, e.g. Kore, Puck, Charon, Aoede, Fenrir, Leda, Zephyr. Default Kore.' },
      output_path: { type: 'string', description: `.wav file inside ${OUT_DIR} (relative or absolute); never overwrites. Default: tts-<timestamp>.wav there. Set GEMINI_TTS_OUT_DIR to use another folder.` },
      model: { type: 'string', description: `Default ${DEFAULT_MODEL}` },
    },
    required: ['text'],
  },
};

// Gemini returns raw 16-bit mono PCM @ 24 kHz — prepend a WAV header.
function pcmToWav(pcm, rate = 24000, channels = 1, bits = 16) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE((rate * channels * bits) / 8, 28); h.writeUInt16LE((channels * bits) / 8, 32);
  h.writeUInt16LE(bits, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

// output_path comes from the model, so prompt-injected text can reach it: keep it inside OUT_DIR,
// .wav only, never overwrite. Checked before the paid API call, and again right before the
// write (a link can appear while the API runs); nothing is created until the audio is back,
// so a failed call leaves no folders behind.
const inside = (root, p) => {
  const rel = path.relative(root, p);
  return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
};
// The nearest folder that exists (lstat: a dangling link counts as existing) must resolve inside root.
function checkParent(root, out) {
  const exists = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
  let parent = path.dirname(out);
  while (!exists(parent)) parent = path.dirname(parent);
  let real;
  try { real = fs.realpathSync(parent); } catch { throw new Error(`${parent} is a broken link`); }
  if (!inside(root, real)) throw new Error(`output_path must be inside ${OUT_DIR}`);
  if (!fs.statSync(parent).isDirectory()) throw new Error(`${parent} is a file, not a folder`);
}

function resolveOut(output_path) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const root = fs.realpathSync(OUT_DIR);
  // OUT_DIR may be a link: a path under the folder as shown to the model (lexical) maps onto the real one
  const lex = path.resolve(OUT_DIR);
  const want = path.resolve(lex, output_path || `tts-${Date.now()}.wav`);
  const out = inside(lex, want) ? path.join(root, path.relative(lex, want)) : want;
  if (!inside(root, out)) throw new Error(`output_path must be inside ${OUT_DIR}`);
  if (path.extname(out).toLowerCase() !== '.wav') throw new Error('output_path must end in .wav');
  checkParent(root, out);
  if (fs.existsSync(out)) throw new Error(`${out} already exists; pick another name`);
  return out;
}

// Never overwrites and never loses paid audio: if another call took the name meanwhile, use name-2, name-3, ...
function saveWav(out, wav) {
  checkParent(fs.realpathSync(OUT_DIR), out); // same tick as the mkdir and the write below: no window left
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const { dir, name, ext } = path.parse(out);
  for (let n = 1; ; n++) {
    const file = n === 1 ? out : path.join(dir, `${name}-${n}${ext}`);
    try {
      fs.writeFileSync(file, wav, { flag: 'wx' });
      return file;
    } catch (e) {
      if (e.code !== 'EEXIST' || n >= 100) throw e;
    }
  }
}

async function speak({ text, voice = 'Kore', output_path, model = DEFAULT_MODEL }) {
  if (!API_KEY) throw new Error('GEMINI_API_KEY is not set');
  // model goes into the request path: plain model names only, no `../` or `?`
  if (!/^[\w.-]+$/.test(model)) throw new Error('model must be a plain model name (letters, digits, . _ -)');
  const out = resolveOut(output_path);
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': API_KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
      },
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || `HTTP ${res.status}`);
  const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('No audio in response: ' + JSON.stringify(json).slice(0, 300));
  const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1]) || 24000;
  const wav = pcmToWav(Buffer.from(part.inlineData.data, 'base64'), rate);
  const saved = saveWav(out, wav);
  return `Saved ${(wav.length / 1024).toFixed(0)} KB (${((wav.length - 44) / 2 / rate).toFixed(1)}s, voice ${voice}, ${model}) → ${saved}`;
}

const send = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');

readline.createInterface({ input: process.stdin }).on('line', async (line) => {
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const { id, method, params } = req;
  if (id === undefined) return; // notifications need no reply
  try {
    if (method === 'initialize') {
      send({ id, result: {
        protocolVersion: params?.protocolVersion || '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'gemini-tts', version: '1.0.0' },
      } });
    } else if (method === 'tools/list') {
      send({ id, result: { tools: [TOOL] } });
    } else if (method === 'tools/call') {
      if (params?.name !== 'speak') throw new Error(`Unknown tool ${params?.name}`);
      try {
        send({ id, result: { content: [{ type: 'text', text: await speak(params.arguments || {}) }] } });
      } catch (e) {
        send({ id, result: { isError: true, content: [{ type: 'text', text: String(e.message || e) }] } });
      }
    } else if (method === 'ping') {
      send({ id, result: {} });
    } else {
      send({ id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (e) {
    send({ id, error: { code: -32603, message: String(e.message || e) } });
  }
});
