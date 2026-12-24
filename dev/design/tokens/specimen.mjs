// node dev/design/tokens/specimen.mjs
// Renders specimen.html in headless Chrome (software WebGL) and saves specimen-<family>.png and specimen-results.json.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = fileURLToPath(new URL('./', import.meta.url));
const chrome = [process.env.CHROME_PATH, ...['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'].map(k => join(process.env[k] || '', 'Google/Chrome/Application/chrome.exe')), '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => f && existsSync(f));
if (!chrome) throw new Error('Chrome not found; set CHROME_PATH');
const profile = mkdtempSync(join(tmpdir(), 'tokens-'));
const r = spawnSync(chrome, ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--mute-audio', '--no-first-run', `--user-data-dir=${profile}`, '--virtual-time-budget=600000', '--dump-dom', pathToFileURL(join(here, 'specimen.html')).href], { encoding: 'utf8', maxBuffer: 1 << 29, timeout: 900000 });
try { rmSync(profile, { recursive: true, force: true }); } catch {}
const dom = r.stdout || '';
const res = /<pre id="results"[^>]*>([\s\S]*?)<\/pre>/.exec(dom);
if (!res || !res[1]) { console.error((r.stderr || '').slice(-1500)); throw new Error('specimen did not finish'); }
const results = JSON.parse(res[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'));
if (results.errors.length) { console.error(results.errors.join('\n')); process.exit(1); }
let n = 0;
for (const m of dom.matchAll(/<canvas[^>]*>/g)) { const id = /id="sheet-([\w-]+)"/.exec(m[0]), png = /data-png="data:image\/png;base64,([^"]+)"/.exec(m[0]); if (id && png) { writeFileSync(join(here, `specimen-${id[1]}.png`), Buffer.from(png[1], 'base64')); n++; } }
writeFileSync(join(here, 'specimen-results.json'), JSON.stringify(results, null, 1) + '\n');
console.log(n, 'sheets;', Object.keys(results.families).join(', '));
