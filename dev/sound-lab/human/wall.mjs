import assert from 'node:assert/strict';
import {at,rate,tempo} from '../living/clock.mjs';
import {pickup} from '../living/heel.mjs';
import {stack} from '../living/stack.mjs';

// Low Tide's hands read sixteenths from a one-based bar. The two
// guitarists can sustain, brush or anticipate the next chord separately.
export function guitarBars(piece,side){
  assert.equal(piece.bpm,tempo);
  assert.equal(piece.meter,4);
  const rows=Array.from({length:piece.bars},(_,i)=>({
    bar:i+1,section:i<8?'drift':i<16?'rise':i<24?'fault':'weight',riff:[]
  }));
  for(const hit of piece.riff){
    const {b,midi:n,d,vel:v,art}=side?{...hit,...hit.right}:hit;
    const i=b*4;
    assert.ok(Number.isInteger(i));
    rows[Math.floor(i/16)].riff.push({i:i%16,n,d:d*4,v,art});
  }
  return rows;
}

export async function guitars(piece){
  // Remove the older session's lead-in. Keep two seconds after the
  // written end for the hands to damp and each continuous amp to settle.
  const from=at(1),to=at(piece.bars+1)+2*rate;
  const stereo=[];
  for(const side of [0,1]){
    const {di}=pickup(guitarBars(piece,side),side,{from,to});
    const track=await stack(di,side);
    assert.equal(track.length,to-from);
    assert.ok(track.every(Number.isFinite)&&track.some(v=>Math.abs(v)>.0001));
    stereo.push(track);
  }
  return stereo;
}
