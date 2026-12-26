'use strict';
// Read only. No fetch, profile, server session, sound generation or installation.
const fs = require('node:fs'), path = require('node:path'), net = require('node:net');
const { execFileSync } = require('node:child_process');
const { join } = path, root = path.resolve(__dirname, '../../../..');
const stat = f => { try { return fs.statSync(f); } catch { return null; } };

function chrome(env = process.env) {
  const locations = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA]
    .filter(Boolean).map(d => join(d, 'Google', 'Chrome', 'Application', 'chrome.exe'));
  const file = [env.CHROME, ...locations].find(f => f && stat(f)?.isFile());
  return file ? path.resolve(file) : null;
}

function version(cwd) {
  const git = (...args) => execFileSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', ...args],
    { cwd, windowsHide: true, timeout: 12000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never', GIT_NO_LAZY_FETCH: '1' } }).trim();
  let head, changed;
  try {
    head = git('rev-parse', 'HEAD');
    changed = git('status', '--porcelain', '--untracked-files=normal');
  } catch (e) {
    return e.code === 'ENOENT' ? 'Missing  Git. Install Git for Windows to compare this copy.'
      : 'Check    Cannot read this Git copy. Open the one-neck checkout and try again.';
  }
  let tip;
  try { tip = git('ls-remote', '--exit-code', 'origin', 'refs/heads/one-neck').split(/\s/)[0]; }
  catch { return 'Check    Could not reach origin/one-neck. Check your connection and Git access, then retry.'; }
  if (tip !== head) return 'Check    This copy (' + head.slice(0, 8) + ') differs from origin/one-neck (' + tip.slice(0, 8) + ').' +
    (changed ? ' Keep your local changes.' : '') + ' Use the latest one-neck checkout from SATURDAY.md.';
  if (changed) return 'Check    The commit matches, but there are local changes. Keep them and try a clean one-neck copy.';
  return 'Ready    This copy matches origin/one-neck (' + head.slice(0, 8) + ').';
}

// Ask Windows the same question as serve.mjs, then release immediately.
function portFree(port) {
  return new Promise(resolve => {
    const probe = net.createServer(socket => socket.destroy());
    probe.once('error', () => resolve(false));
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve(true)));
  });
}

// Read the same part list as decode.mjs, including the smaller instrument sets.
// Each file must reach the last zone with 64 frames remaining, as required by pack().
async function parts(base) {
  const { BANKS, SR } = await import('../../../src/ensemble/dsp/bank.mjs');
  const list = [];
  for (const entry of Object.values(BANKS)) {
    if (entry.made) continue;
    for (const { file } of [entry, entry.small].filter(Boolean)) {
      const meta = JSON.parse(fs.readFileSync(join(base, file + '.json'), 'utf8'));
      const min = Array(Math.max(1, meta.parts?.length || 0)).fill(256);
      for (const z of meta.zones) {
        const i = z.part || 0;
        min[i] = Math.max(min[i], 4 * (Math.round(z.start * SR / (meta.sr || 44100)) + 64));
      }
      min.forEach((bytes, i) => list.push({ key: path.basename(file) + '-' + i, min: bytes }));
    }
  }
  return list;
}

function inventory(list, dirs) {
  const counts = dirs.map(() => 0), missing = [], broken = [];
  for (const { key, min } of list) {
    const usable = f => { const s = stat(f); return s?.isFile() && s.size >= min && s.size % 4 === 0; };
    const found = dirs.map((dir, i) => {
      const f = join(dir, key), l = f + '-L.f32', m = f + '.f32';
      const file = fs.existsSync(l) ? l : fs.existsSync(m) ? m : null;
      if (!file) return null;
      const ok = usable(file) && (file !== l || usable(f + '-R.f32'));
      if (ok) counts[i]++;
      return { file, ok };
    }).find(Boolean); // host.mjs uses the first match, even if incomplete.
    if (!found) missing.push(key);
    else if (!found.ok) broken.push(found.file);
  }
  return { counts, missing, broken };
}

function freeGB(dir) {
  try { const { bsize, bavail } = fs.statfsSync(dir); return bsize * bavail / 1e9; }
  catch { return null; }
}
function space(dir, need, free) {
  const n = free(dir);
  if (n == null) return 'Check    Disk space at ' + dir + ' is unknown. Check the drive in File Explorer.';
  const low = n < need;
  return (low ? 'Check    ' : 'Ready    ') + 'Disk at ' + dir + ' has ' + n.toFixed(1) + ' GB free.' +
    (low ? ' Free up space for about ' + need + ' GB in all.' : '');
}

function soundChecks(base, list, env = process.env, drive = 'G:/', free = freeGB) {
  const lines = [], folder = (key, dir) => env[key] ? path.resolve(base, env[key]) : join(drive, dir);
  const sounds = folder('IV_SOUNDS', 'interval-sounds'), band = folder('IV_MADE', 'interval-band');
  const absent = dir => 'Missing  ' + dir + '. ' + (!stat(drive) && !env.IV_SOUNDS && !env.IV_MADE
    ? 'Connect the G: drive and check its drive letter.' : 'Check the folder and drive letter.');
  if (env.IV_SOUNDS === 'none') lines.push('Off      IV_SOUNDS is set to none. Clear it to use G:/interval-sounds.');
  else if (!stat(sounds)?.isDirectory()) lines.push(absent(sounds) + ' The page can use its own recordings.');
  else if (!stat(join(sounds, 'guitars.json'))?.size) lines.push('Check    ' + sounds + ' lacks the guitar list. Restore the sample library.');
  else lines.push('Found    ' + sounds + ' and its guitar list. Run node dev/ensemble/live/check.mjs to test the players.');
  const existing = stat(band)?.isDirectory(), disk = existing ? band : path.dirname(band);
  lines.push(existing ? 'Found    ' + band + '. The band keeps prepared sounds here.'
    : stat(disk)?.isDirectory() && !stat(band) ? 'New      ' + band + '. The band will make it on first use.'
    : absent(band));
  lines.push(stat(join(band, 'people/band.bin'))?.size ? 'Ready    The new band has its book, so it plays metal and prog.'
    : 'Missing  The new band has no book, so metal and prog are played the old way. Double-click Get ready.');

  const dirs = [path.resolve(base, env.IV_DECODED || 'C:/dev/Interval/dev/sound-lab/out/session-players/decoded'),
    join(base, 'dev/ensemble/out/decoded')];
  const { counts, missing, broken } = inventory(list, dirs);
  // Allow 4 GB for a fresh decode, another 3 GB for the live band (SATURDAY.md).
  const decode = missing.length || broken.length ? 4 : 0;
  const same = stat(base)?.dev === stat(disk)?.dev;
  lines.push(space(base, (decode || 1) + (same ? 3 : 0), free));
  if (!same) lines.push(space(disk, 3, free));

  dirs.forEach((dir, i) => lines.push((counts[i] ? 'Found    ' : 'Empty    ') + counts[i] + '/' + list.length + ' decoded parts in ' + dir));
  if (broken.length) lines.push('Check    ' + broken.length + ' incomplete parts. Restore the file or stereo pair starting with ' + broken[0] + '.');
  if (missing.length) lines.push('Missing  ' + missing.length + ' decoded parts. Double-click Get ready, or from the top folder run node dev/ensemble/decode.mjs.');
  if (!missing.length && !broken.length) lines.push('Ready    All decoded parts are present. Either folder can supply a part.');
  return lines;
}

async function main() {
  console.log('Ready    Node ' + process.version + '.');
  const file = chrome();
  console.log(file ? 'Found    Chrome at ' + file : 'Missing  Chrome. Install Google Chrome from google.com/chrome.');
  console.log(await portFree(41731) ? 'Ready    Port 41731 is free for One neck.'
    : 'Check    Port 41731 is in use or blocked. Close Interval from the tray and any One neck server, then retry.');
  console.log(version(root));
  for (const line of soundChecks(root, await parts(root))) console.log(line);
}
module.exports = { chrome, version, portFree, parts, inventory, soundChecks };
if (require.main === module) main().catch(() => {
  console.log('Check    Could not read the sound lists. Check this copy against one-neck and try again.');
  process.exitCode = 1;
});
