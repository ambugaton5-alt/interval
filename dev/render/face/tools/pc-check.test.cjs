'use strict';
// node --test dev/render/face/tools/pc-check.test.cjs
const { test } = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net');
const { execFileSync } = require('node:child_process');
const { chrome, version, portFree, parts, inventory, soundChecks } = require('./pc-check.cjs');

function folder(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'Interval test '));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function put(name, size = 32) {
  fs.mkdirSync(path.dirname(name), { recursive: true });
  fs.writeFileSync(name, Buffer.alloc(size));
}

test('double-click quotes its own path and handles missing or old Node', () => {
  const cmd = fs.readFileSync(path.join(__dirname, '../Check this PC.cmd'), 'utf8');
  assert.match(cmd, /node "%~dp0tools\\pc-check.cjs"/i);
  assert.match(cmd, /versions.node/);
  assert.match(cmd, /install Node.js 22/i);
});

test('Chrome installed for one user, including spaces in the path', t => {
  const LOCALAPPDATA = folder(t);
  assert.equal(chrome({ LOCALAPPDATA }), null);
  const file = path.join(LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe');
  put(file);
  assert.equal(chrome({ LOCALAPPDATA }), file);
  assert.equal(chrome({ CHROME: file }), file);
});

test('a busy listener survives the check and a free port is released', async t => {
  const srv = net.createServer();
  await new Promise(resolve => srv.listen(0, '127.0.0.1', resolve));
  t.after(() => srv.close());
  const port = srv.address().port;
  assert.equal(await portFree(port), false);
  assert.equal(srv.listening, true);
  await new Promise(resolve => srv.close(resolve));
  assert.equal(await portFree(port), true);
  assert.equal(await portFree(port), true);
});

test('the real remote can move even when a cached origin/one-neck still agrees', t => {
  const dir = folder(t), src = path.join(dir, 'up stream'), copy = path.join(dir, 'working copy');
  const git = (...args) => execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', ...args],
    { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  git('init', '-b', 'one-neck', src);
  const commit = () => git('-C', src, 'commit', '--allow-empty', '-m', 'new copy');
  commit();
  git('clone', src, copy);
  const before = fs.readFileSync(path.join(copy, '.git/index'));
  assert.match(version(copy), /matches origin\/one-neck/);
  put(path.join(copy, 'new.txt'));
  assert.match(version(copy), /local changes/i);
  commit();
  assert.match(version(copy), /differs from origin\/one-neck/);
  assert.deepEqual(fs.readFileSync(path.join(copy, '.git/index')), before);
  assert.equal(fs.existsSync(path.join(copy, '.git/FETCH_HEAD')), false);
  assert.notEqual(git('-C', copy, 'rev-parse', 'origin/one-neck').toString(), git('-C', src, 'rev-parse', 'HEAD').toString());
  git('-C', copy, 'remote', 'remove', 'origin');
  assert.match(version(copy), /could not reach/i);
});

test('missing G drive, full disk and no decoded sounds give separate next steps', t => {
  const root = folder(t), drive = path.join(root, 'absent G');
  const lines = soundChecks(root, [{ key: 'pick-0', min: 8 }], {}, drive, () => 0).join('\n');
  assert.match(lines, /interval-sounds.*connect/i);
  assert.match(lines, /interval-band.*connect/i);
  assert.match(lines, /disk.*free up/i);
  assert.match(lines, /session-players[\\/]decoded/);
  assert.match(lines, /ensemble[\\/]out[\\/]decoded/);
  assert.match(lines, /node dev\/ensemble\/decode.mjs/);
  assert.deepEqual(fs.readdirSync(root), []);
});

test('host gives the first folder precedence, even over a complete stereo pair', t => {
  const root = folder(t), a = path.join(root, 'shared'), b = path.join(root, 'local');
  const list = [{ key: 'lead-0', min: 24 }, { key: 'piano-1', min: 24 }];
  put(path.join(a, 'lead-0.f32'));
  put(path.join(b, 'piano-1-L.f32'));
  put(path.join(b, 'piano-1-R.f32'));
  const scan = () => inventory(list, [a, b]);
  assert.deepEqual(scan(), { counts: [1, 1], missing: [], broken: [] });
  const left = path.join(a, 'piano-1-L.f32');
  put(left);
  assert.deepEqual(scan().broken, [left]);
  put(path.join(a, 'piano-1-R.f32'), 4);
  assert.deepEqual(scan().broken, [left]);
  put(path.join(a, 'piano-1-R.f32'));
  assert.deepEqual(scan().broken, []);
  put(path.join(a, 'lead-0.f32'), 0);
  assert.equal(scan().broken.length, 1);
});

test('the real maps include multipart, small and kit recordings', async () => {
  const list = await parts(path.resolve(__dirname, '../../../..'));
  assert.ok(list.some(x => x.key === 'lead-takes-6'));
  assert.ok(list.some(x => x.key === 'bass-1'));
  assert.ok(list.some(x => x.key === 'perc-0'));
  assert.ok(list.every(x => x.min >= 256));
});

test('a newly connected drive, a cache override, and enough shared disk space', t => {
  const root = folder(t), drive = path.join(root, 'second drive');
  const env = { IV_DECODED: 'alternate cache' };
  put(path.join(drive, 'interval-sounds/guitars.json'));
  put(path.join(root, env.IV_DECODED, 'pick-0.f32'));
  const check = n => soundChecks(root, [{ key: 'pick-0', min: 16 }], env, drive, () => n).join('\n');
  assert.match(check(1), /disk.*free up/i);
  assert.match(check(8), /all decoded parts are present/i);
  assert.match(check(8), /interval-band.*first use/i);
  assert.equal(fs.existsSync(path.join(drive, 'interval-band')), false);
  assert.equal(fs.existsSync(path.join(root, 'dev')), false);
});
