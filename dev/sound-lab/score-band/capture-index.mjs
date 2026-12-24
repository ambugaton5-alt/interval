// Metadata only. No branch checkout, models or audio are downloaded.
import assert from 'node:assert/strict';
const url = 'https://api.github.com/repos/guitarlum/VoLum/git/trees/main?recursive=1';
const result = await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Interval-Source-Review'}});
assert.ok(result.ok, 'Public GitHub tree returned ' + result.status);
const {sha,tree,truncated} = await result.json();
assert.ok(!truncated);
console.log('Git tree',sha);
for (const {path,size,sha:id} of tree) {
  if (/^rigs\/(Diezel Herbert Mk1|Marshall JMP 2203 1976|Soldano SLO100|Fryette Deliverance 120)\/(G65|V30|G12)-.*\.nam$/.test(path) ||
      /^(LICENSE|README.md|THIRD_PARTY_LICENSES.md|tests\/test_nam_rigs.*)$/.test(path))
    console.log(size,id,path);
}
