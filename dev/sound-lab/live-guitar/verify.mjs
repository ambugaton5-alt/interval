// Read-only. node --test dev/sound-lab/live-guitar/verify.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {resolve,dirname,basename,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {sources,dryFixture} from './launch.mjs';

const local=dirname(fileURLToPath(import.meta.url));
const names=Object.keys(JSON.parse(readFileSync(join(local,'calibration.json'))));
const close=(x,y,e=.001)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<e,x+' vs '+y);
const bar=115200;
test('Stereo reference and hats align in Backbeat',()=>{
  const {levels,files}=sources();
  close(levels[0],-23.99569);
  close(levels[1],-23.02725);
  const [back,gtr]=files.map((file,i)=>decodeWav(readFileSync(file)).channels.map(c=>c.subarray((5-i)*bar,(9-i)*bar)));
  const mix=measure(gtr.map((c,i)=>c.map((v,j)=>v+back[i][j])),48000);
  close(mix.integratedLUFS,-20.60,.01);
  assert.ok(mix.truePeakDBTP < -5);
});
test('Only the first eight original lab DI bars enter the test profile',()=>{
  const b=dryFixture();
  const {channels,rate}=decodeWav(b);
  assert.equal(channels.length,1);
  assert.equal(rate,48000);
  assert.equal(channels[0].length,bar*8);
  assert.equal(createHash('sha256').update(b.subarray(44+bar*4*4)).digest('hex'),
    'e5b92178adafb1171070892bf8d291ed6caa6eca4e703826c4fb6518a084609c');
});
function report(kind,file){
  const dir=readFileSync(join(local,'../out/live-guitar/last-'+kind+'.txt'),'utf8').trim();
  assert.equal(dirname(dir),resolve(tmpdir()));
  assert.match(basename(dir),/^Interval-Guitar-\w{6}$/);
  return readFileSync(join(dir,file),'utf8').replaceAll('\r','');
}
if(process.env.INTERVAL_HOST_CHECK==='1'){
  test('The actual REAPER probe measured all four plugins and recovered the forced offset',()=>{
    const log=report('probe','status.txt');
    assert.match(log,/device\tASIO\t.*MiniFuse.*\t48000\t\d+\tMIC\/LINE\/INST 1/);
    assert.doesNotMatch(log,/ERROR/);
    assert.match(log,/one pass\tMatched at/);
    assert.match(log,/PASS\ndone/);
    const rows=log.split('\n').filter(l=>l.startsWith('measured\t')).map(l=>l.split('\t'));
    assert.deepEqual(rows.map(r=>r[1]),names);
    for(const row of rows){
      assert.equal(+row[2],3);
      close(+row[4],-23.02725,1);
      assert.ok(+row[5] < -1);
    }
  });
  test('Startup is stopped, unarmed, monitor-only and aligned',()=>{
    const p=report('play','Copper Line.RPP');
    assert.match(p,/  LOOP 1\n/);
    assert.match(p,/  TEMPO 100 4 4/);
    assert.match(p,/  SAMPLERATE 48000 1/);
    assert.match(p,/  MASTER_VOLUME 0\.50118/);
    assert.equal(p.match(/^    REC 0 -1 0 2 /gm)?.length,6);
    assert.equal(p.match(/<VST "VST3: Archetype /g)?.length,4);
    assert.equal(p.match(/<JS Interval\/Match\.jsfx/g)?.length,4);
    assert.match(p,/Interval\/Guard\.jsfx/);
    assert.match(p,/POSITION 2\.4\n/);
    assert.doesNotMatch(p,/fixture\.wav/i);
    assert.match(report('play','status.txt'),/ready\t4\tReference/);
  });
}
