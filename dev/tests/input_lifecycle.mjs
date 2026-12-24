import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function setup() {
  const window={}, navigator={mediaDevices:{}}, requests=[], nodes=[];
  const ctx={state:'running', audioWorklet:{addModule(){}},createMediaStreamSource:()=>({connect(){},disconnect(){}})};
  class AudioWorkletNode {
    port={};
    constructor(){nodes.push(this);}
    disconnect(){}
  }
  runInNewContext(readFileSync('listen-worklet.js','utf8'),{window,document:{baseURI:'http://localhost/'},navigator,performance,URL,AudioWorkletNode});
  navigator.mediaDevices.getUserMedia=opts=>new Promise((resolve,reject)=>requests.push({opts,resolve,reject}));
  return {L:window.IntervalListen,requests,ctx,nodes};
}
function stream() {
  const track={stop(){this.stopped=true;},addEventListener(name,fn){this[name]=fn;}};
  return {track,getTracks:()=>[track],getAudioTracks:()=>[track]};
}
test('Retired input cannot initiate capture. A late grant cannot restart a stopped microphone.',async()=>{
  const {L,ctx,requests}=setup();
  assert.equal(L.startMidi,undefined);
  assert.equal(await L.connect('midi',ctx),false);
  assert.equal(requests.length,0);
  const pending=L.connect('mic',ctx);
  L.stop();
  const first=stream();
  requests[0].resolve(first);
  assert.equal(await pending,false);
  assert.ok(first.track.stopped);
  assert.equal(L.getState().active,false);
});
test('Interface loss stops capture and stale callbacks. Missing devices never open a different microphone.',async()=>{
  const {L,ctx,requests,nodes}=setup();
  L.setInput('test-interface');
  const first=stream(), pending=L.connect('mic',ctx);
  assert.equal(requests[0].opts.audio.deviceId.exact,'test-interface');
  assert.equal(requests[0].opts.audio.channelCount.ideal,2);
  assert.equal(requests[0].opts.audio.channelCount.exact,undefined,'mono must still work');
  for (const setting of ['autoGainControl','noiseSuppression','echoCancellation']) {
    assert.equal(requests[0].opts.audio[setting],false);
  }
  requests[0].resolve(first);
  assert.ok(await pending);
  first.track.ended();
  nodes[0].port.onmessage({data:{type:'noteOn',midi:60}});
  assert.equal(L.getState().status,'disconnected');
  assert.equal(L.getState().lastNote,null);
  assert.equal(L.getState().active,false);
  const retry=L.connect('mic',ctx);
  requests[1].reject(Object.assign(new Error('missing'),{name:'OverconstrainedError'}));
  assert.equal(await retry,false);
  assert.equal(requests.length,2);
  assert.equal(L.getState().status,'disconnected');
});
