// D10 · 14 December. Transfer complete. Local verification only.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const folder='dev/sound-lab/out/06/source-study/';
const archive=folder+'P3_music.zip',url='https://zenodo.org/records/14963133/files/P3_music.zip';
const limit=135000000,expected='071ba80aecf00f4a31fbd167b3f22198';
const hash=(bytes,algo)=>createHash(algo).update(bytes).digest('hex');
const data=readFileSync(archive);
assert.ok(data.length<=limit);
assert.equal(hash(data,'md5'),expected);
const entry={url,bytes:data.length,md5:expected,sha256:hash(data,'sha256')};
console.log(entry);
assert.deepEqual(entry,JSON.parse(readFileSync(folder+'receipt.json')));
