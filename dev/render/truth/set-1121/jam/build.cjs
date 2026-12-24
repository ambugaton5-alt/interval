// Shared by Jam, fretboard and playback checks. Serve the selected
// checkout on a disposable loopback origin with its own asset rules.
'use strict';
const {readFileSync} = require('node:fs');
const {resolve, join} = require('node:path');
const {spawn} = require('node:child_process');
const {createHash} = require('node:crypto');
const {once} = require('node:events');

const root = resolve(__dirname, '../../../../..');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const snapshot = (dir, files) => Object.fromEntries(
  files.map(file => [file, hash(readFileSync(join(dir, file)))])
);

async function serve(dir = root) {
  const child = spawn(process.execPath, ['dev/tools/serve.mjs', '0'],
    {cwd:dir, windowsHide:true, stdio:['ignore','pipe','inherit']});
  const close = () => child.kill();
  try {
    const line = await Promise.race([
      once(child.stdout, 'data').then(([chunk]) => chunk.toString()),
      once(child, 'exit').then(() => '')
    ]);
    const url = line.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
    if (!url) throw Error('No local test server in ' + dir);
    return {url, close};
  } catch (error) {
    close();
    throw error;
  }
}

module.exports = {root, hash, snapshot, serve};
