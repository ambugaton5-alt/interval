// Private listening build only. Never patch the shared checkout or built files.
import {realpathSync,readFileSync,writeFileSync} from 'node:fs';
import {join,basename,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const root=realpathSync(process.argv[2]);
assert.equal(dirname(root),realpathSync(tmpdir()));
assert.match(basename(root),/^interval-candidate-[a-zA-Z0-9]+$/);
const file=join(root,'dev/src/audio/band-engine.js');
assert.equal(realpathSync(file),file);
const src=readFileSync(file,'utf8');
const anchor='      this.tilt.keys.stereo(bus.kL, bus.kR, n);';
assert.equal(src.split(anchor).length,2);
assert.ok(!src.includes('Keys study 21.2'));
const width=Number(process.argv[3]||.32);
assert.ok(width>=0&&width<=1);
const insert=`      // Keys study 21.2. Keep the centre intact, turn down only
      // the difference between the two microphones before panning.
      if (rec && V.keys === 'piano') {
        for (let i=0; i<n; i++) {
          const side=(bus.kL[i]-bus.kR[i])*${(1-width)/2};
          bus.kL[i]-=side;
          bus.kR[i]+=side;
        }
      }
`;
writeFileSync(file,src.replace(anchor,insert+anchor));
for(const mode of ['build','check'])execFileSync(process.execPath,['dev/tools/build_node.mjs',mode],
  {cwd:root,windowsHide:true,stdio:'inherit'});
