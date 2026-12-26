'use strict';
// A tiny checkout with its own caches. Never open the player's sounds.
const { test } = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { spawnSync } = require('node:child_process');

test('decode with spaces, no NODE_PATH, a shared hit and an ignored local hit on retry', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'Interval test '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const base = path.resolve(__dirname, '../../../..'), at = name => path.join(root, name);
  for (const name of ['dev/ensemble/decode.mjs', 'dev/ensemble/incumbent/harness.mjs', 'kits/perc.mp3']) {
    fs.mkdirSync(path.dirname(at(name)), { recursive: true });
    fs.copyFileSync(path.join(base, name), at(name));
  }
  fs.mkdirSync(at('dev/src/ensemble/dsp'), { recursive: true });
  fs.writeFileSync(at('dev/src/ensemble/dsp/bank.mjs'),
    "export const BANKS={kit:{file:'kits/perc'},existing:{file:'kits/old'}}, SR=48000, align=x=>x;");
  fs.writeFileSync(at('kits/perc.json'), '{"channels":2}');
  fs.writeFileSync(at('kits/old.json'), '{}');
  const env = { ...process.env, IV_DECODED: at('shared cache'), USERPROFILE: at('test user') };
  delete env.NODE_PATH;
  fs.mkdirSync(env.IV_DECODED);
  fs.writeFileSync(at('shared cache/old-0.f32'), 'keep');
  const run = (expected = 0, options = {}) => {
    const r = spawnSync(process.execPath, [at('dev/ensemble/decode.mjs')],
      { cwd: root, env: { ...env, ...options }, encoding: 'utf8', timeout: 30000 });
    assert.equal(r.status, expected, r.stderr || r.error?.message);
    return r.stdout + r.stderr;
  };
  assert.match(run(1, { CHROME: at('no browser') }), /install Google Chrome/i);
  assert.match(run(), /1 recordings to prepare: kit/);
  const files = at('dev/ensemble/out/decoded');
  assert.deepEqual(fs.readdirSync(files).sort(), ['perc-0-L.f32', 'perc-0-R.f32']);
  for (const side of ['L', 'R']) {
    const bytes = fs.readFileSync(path.join(files, 'perc-0-' + side + '.f32'));
    const pcm = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
    assert.ok(pcm.every(Number.isFinite) && pcm.some(x => Math.abs(x) > .01));
  }
  env.CHROME = at('no browser');
  assert.match(run(), /ready/i);
  assert.equal(fs.readFileSync(at('shared cache/old-0.f32'), 'utf8'), 'keep');
});
