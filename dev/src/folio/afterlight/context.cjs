'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

// Loss clears gl before dropping each surface. Forget every handle even
// then, so the next activation allocates textures in the new context.
module.exports = function installContextRecovery(root) {
  assert(!fs.existsSync(path.join(root, '.git')), 'Use a disposable source copy');
  const file = path.join(root, 'dev/src/page/blocks/19-fw-script.js');
  const source = fs.readFileSync(file, 'utf8');
  const release = "function release(s) { if (!gl) return; for (const k of ['tPaper', 'tMask', 'tSdf', 'tInk', 'tSun', 'tField']) if (s[k]) { gl.deleteTexture(s[k]); s[k] = null; } s.liveSig = ''; }";
  assert.equal(source.split(release).length, 2, 'Review changed Engine.release');
  const clear = release.replace('if (!gl) return; ', '').replace('gl.deleteTexture', 'gl?.deleteTexture');
  fs.writeFileSync(file, source.replace(release, clear));
};
