// Start a disposable Chrome against the local server. No profile, no real input.
// Engine tests run without a click, so they switch off Chrome's rule that sound needs one.
// Page tests pass free: false and live under the same rule as a person.
import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const require = createRequire(path.join(process.env.NODE_PATH || path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'), 'x.js')); const { chromium } = require('playwright');
export async function chrome({ port = 41746, args = [], size = { width: 1720, height: 960 }, headless = true, free = true } = {}) {
  const srv = spawn(process.execPath, [path.resolve(import.meta.dirname, '../serve.mjs'), String(port)], { stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((ok, no) => { srv.stdout.once('data', ok); srv.once('exit', () => no(Error('The server stopped.'))); });
  const br = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless, ignoreDefaultArgs: ['--autoplay-policy=no-user-gesture-required'], args: ['--autoplay-policy=' + (free ? 'no-user-gesture-required' : 'document-user-activation-required'), ...args] }), cx = await br.newContext({ viewport: size, permissions: ['microphone'], serviceWorkers: 'block' }), pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  return { pg, cx, br, errs, at: `http://127.0.0.1:${port}`, close: async () => { await br.close(); srv.kill(); } };
}
