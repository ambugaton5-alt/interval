'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { judge, device, stats } = require('./measure.cjs');
const good = () => [1,2].flatMap(run => ['night','day'].flatMap(light =>
  ['rest','song','180'].map(mode => ({run,light,mode,n:300,median:16.67,p99:16.7,mean:16.66,gpu:4,settle:12000}))));
test('both runs in both lights, actual slowest in a hundred and mean', () => {
  assert.match(judge(good()), /^YES/);
  for (const patch of [{p99:33}, {mean:18}]) {
    const rows = good(); Object.assign(rows[11],patch);
    assert.match(judge(rows), /^NO /);
  }
  const frames = Array(300).fill(16.6); frames.fill(33,296);
  assert.equal(stats(frames,[5,4,6]).p99,33);
  assert.equal(stats(frames,[5,4,6]).gpu,5);
});
test('missing, duplicated, short or inconsistent run cannot pass', () => {
  const a = good(); a[7].gpu *= 1.11;
  assert.match(judge(a),/^UNCERTAIN/);
  a[7].gpu = 4; a[7].n=99;
  assert.match(judge(a),/^INCOMPLETE/);
  a[7] = a[0]; assert.match(judge(a),/^INCOMPLETE/);
  assert.match(judge(a.slice(0,6)),/^INCOMPLETE/);
});
test('no graphics card, lost card and plain fallback', () => {
  for (const bad of [null, {isFallbackAdapter:true}, {description:'SwiftShader Device'}, {vendor:'Microsoft Basic Render Driver'}])
    assert.throws(()=>device(bad),/graphics card/);
  assert.match(device({description:'NVIDIA GeForce RTX 4080'}),/4080/);
});
test('a stale lit label cannot hide a return to the plain board', async () => {
  const { sample } = require('./measure.cjs');
  const board = { cur:{ night:true } };
  const context = { window:{}, document:{body:{dataset:{ready:'lit'}}}, face:board, stage:{board:{}}, performance };
  await assert.rejects(require('node:vm').runInNewContext('('+sample+')("rest",true)',context),/went away/);
});
