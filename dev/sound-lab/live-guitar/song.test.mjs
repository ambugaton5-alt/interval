import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseSong} from './song.mjs';
import {receive} from './from-jam.mjs';

function wave(peak,frames=96000){
  const b=Buffer.alloc(44+4*frames);
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);
  b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);
  b.writeUInt32LE(48000,24);b.writeUInt32LE(192000,28);b.writeUInt16LE(4,32);
  b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);
  for(let i=0;i<frames;i++){
    const v=Math.round(peak*Math.sin(2*Math.PI*440*i/48000));
    b.writeInt16LE(v,44+4*i);b.writeInt16LE(v,46+4*i);
  }
  return b;
}
function body(opts={},back=wave(1000),ref=wave(2000)){
  const json=Buffer.from(JSON.stringify({version:1,reference:!!ref,alongside:false,title:'A “song”',
    key:'E minor',tempo:120,beats:4,bars:['Em G'],meter:'4/4',frames:96000,buffer:64,...opts}));
  const len=Buffer.alloc(4);
  len.writeUInt32LE(json.length);
  return Buffer.concat([len,json,back,...(ref?[ref]:[])]);
}
test('guitar, combined and band-derived starting levels are measured from this song',async()=>{
  const bytes=body();
  const a=await receive([bytes.subarray(0,2),bytes.subarray(2,151),bytes.subarray(151)]);
  const b=parseSong(body({alongside:true}));
  assert(a.reference && !a.derived && !b.reference && !b.derived);
  assert.equal(a.target,b.target);
  assert.deepEqual(a.boundaries,[0,96000]);
  assert.equal(a.title,'A “song”');
  for(let i=44;i<b.backing.length;i+=2)
    assert.equal(b.backing.readInt16LE(i),a.backing.readInt16LE(i)+a.reference.readInt16LE(i));
  for(const ref of [null,wave(0)]){
    const c=parseSong(body({},wave(2000),ref));
    assert(c.derived && !c.reference);
    assert(Math.abs(c.target+4-a.target)<.0001);
  }
  assert.equal(parseSong(body({},wave(4000),wave(30000))).target,-15);
});
test('exact timing for odd and compound meters',()=>{
  for(const [meter,beats,frames] of [['7/8',7,84000],['6/8',2,48000],['12/8',4,96000]]){
    const s=parseSong(body({meter,beats,frames},wave(1000,frames),null));
    assert.equal(s.boundaries.at(-1),frames);
  }
});
test('reject malformed, silent, truncated or misaligned data before launch',()=>{
  for(const m of [{version:0},{tempo:90},{meter:'7/8'},{beats:3},{frames:1},{buffer:1024},
    {title:'Line\nbreak'},{bars:[]},{reference:false},{alongside:1}]){
    assert.throws(()=>parseSong(body(m)));
  }
  const broken=body();
  broken.writeUInt32LE(44100,4+broken.readUInt32LE(0)+24);
  assert.throws(()=>parseSong(broken));
  assert.throws(()=>parseSong(body().subarray(0,-1)));
  assert.throws(()=>parseSong(body({},wave(0),null)));
  const cli=spawnSync(process.execPath,[fileURLToPath(new URL('./from-jam.mjs',import.meta.url))],
    {input:Buffer.from('invalid'),windowsHide:true});
  assert.equal(cli.status,2);
  assert.equal(cli.stdout.length,0);
});
