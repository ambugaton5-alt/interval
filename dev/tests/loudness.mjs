// Original synthetic signals from EBU Tech 3341 and 3342, Table 1 in each.
// No recordings or downloaded test-set material required.
import assert from 'node:assert/strict';
import test from 'node:test';
import { loudness, measure, measureWav, decodeWav } from '../tools/loudness.mjs';

function close(actual, target, tolerance = 0.1) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual-target) <= tolerance,
    actual + ' expected ' + target + ' ± ' + tolerance);
}

function tones(rate, parts) {
  const length = seconds => Math.round(seconds*rate);
  const samples = new Float64Array(parts.reduce((n,[s]) => n + length(s), 0));
  const cycle = Float64Array.from({length: rate/100}, (_,i) => Math.sin(2*Math.PI*1000*i/rate));
  let i = 0;
  for (const [seconds, level] of parts) {
    const end = i + length(seconds), gain = 10 ** (level/20);
    for (; i < end; i++) samples[i] = gain * cycle[i % cycle.length];
  }
  return samples;
}

for (const rate of [44100,48000]) {
  const stereo = parts => {
    const x = tones(rate, parts);
    return loudness([x,x], rate);
  };

  test(rate + ' Hz · 3341 #1–5 integrated, absolute gate, relative gate and energy averaging', () => {
    for (const db of [-23,-33]) {
      const m = stereo([[20,db]]);
      for (const value of [m.integratedLUFS, m.maxMomentaryLUFS, m.maxShortTermLUFS]) close(value, db);
    }
    const three = [[10,-36],[60,-23],[10,-36]];
    for (const parts of [three, [[10,-72],...three,[10,-72]], [[20,-26],[20.1,-20],[20,-26]]])
      close(stereo(parts).integratedLUFS, -23);
  });

  test(rate + ' Hz · 3341 #9,10,12,13 momentary and short-term windows including offset bursts', () => {
    close(stereo(Array(5).fill([[1.34,-20],[1.66,-30]]).flat()).maxShortTermLUFS, -23);
    close(stereo(Array(25).fill([[0.18,-20],[0.22,-30]]).flat()).maxMomentaryLUFS, -23);
    for (let i=0; i<20; i++) {
      close(stereo([[i*0.15,-Infinity],[3,-23],[1,-Infinity]]).maxShortTermLUFS, -23);
      close(stereo([[i*0.02,-Infinity],[0.4,-23],[1,-Infinity]]).maxMomentaryLUFS, -23);
    }
  });

  test(rate + ' Hz · 3342 #1–4 long-form range and relative gate', () => {
    for (const [levels,expected] of [[[-20,-30],10],[[-20,-15],5],[[-40,-20],20],[[-50,-35,-20,-35,-50],15]])
      close(stereo(levels.map(d => [20,d])).rangeLU, expected, 1);
  });

  test(rate + ' Hz · 3341 #15–19 true peak including above-full-scale reconstruction', () => {
    for (const [period,phase,amplitude,target] of [[4,0,0.5,-6],[4,45,0.5,-6],[6,60,0.5,-6],[8,67.5,0.5,-6],[4,45,1.41,3]]) {
      const n = rate/10;
      const x = Float64Array.from({length:n}, (_,i) =>
        Math.min(1,i/(rate/100),(n-1-i)/(rate/100))*amplitude*Math.sin(2*Math.PI*i/period+phase*Math.PI/180));
      const m = measure([x,x], rate);
      for (const channel of m.channels) {
        const tp = channel.truePeakDBTP;
        assert.ok(tp >= target-0.4 && tp <= target+0.2, 'True peak ' + tp);
        if (phase === 45) assert.ok(tp - channel.samplePeakDBFS > 2.9);
      }
    }
  });

  test(rate + ' Hz · complete boundaries, gated silence, right only, cancellation and DC', () => {
    const x = tones(rate, [[0.4,-23]]);
    const silence = new Float64Array(x.length);
    const quiet = measure([silence],rate);
    assert.equal(quiet.truePeakDBTP, null);
    assert.equal(quiet.integratedLUFS, null);
    assert.equal(stereo([[1,-72]]).integratedLUFS,null);
    assert.equal(stereo([[0.4,-23]]).blocks,1);
    assert.equal(stereo([[0.5,-23]]).blocks,2);
    assert.equal(loudness([x.slice(1)],rate).integratedLUFS,null);
    const right = measure([silence,x],rate);
    close(right.integratedLUFS,-26.01);
    close(right.truePeakDBTP,-23);
    assert.equal(right.channels[0].truePeakDBTP,null);
    assert.equal(right.maxShortTermLUFS,null);
    assert.equal(right.rangeLU,null);
    close(right.monoDeltaLU,-3.01);
    assert.equal(measure([x,x.map(v=>-v)],rate).dualMonoLUFS,null);
    close(measure([silence.fill(0.25)],rate).channels[0].dc,0.25,1e-12);
  });
}

function wav(bits, floating = false) {
  const stride = bits/4;
  const out = Buffer.alloc(54+stride*2);
  out.write('RIFF'); out.writeUInt32LE(out.length-8,4);
  out.write('WAVEJUNK',8); out.writeUInt32LE(1,16); // odd-sized optional chunk with padding
  out.write('fmt ',22); out.writeUInt32LE(16,26); out.writeUInt16LE(floating ? 3 : 1,30);
  out.writeUInt16LE(2,32); out.writeUInt32LE(44100,34); out.writeUInt32LE(44100*stride,38);
  out.writeUInt16LE(stride,42); out.writeUInt16LE(bits,44); out.write('data',46);
  out.writeUInt32LE(stride*2,50);
  for (const [i,x] of [-1,0.5,0,-0.25].entries()) {
    if (floating) out.writeFloatLE(x,54+i*4);
    else out.writeIntLE(x*2**(bits-1),54+i*bits/8,bits/8);
  }
  return out;
}

test('PCM16, PCM24, PCM32 and float32 WAVs preserve polarity, channel order and full scale', () => {
  for (const input of [wav(16),wav(24),wav(32),wav(32,true)]) {
    const {channels,rate} = decodeWav(input);
    assert.equal(rate,44100);
    assert.deepEqual(channels.map(x=>[...x]),[[-1,0],[0.5,-0.25]]);
    assert.equal(measureWav(input).channels[0].samplePeakDBFS,0);
  }
});

test('refuse malformed, missing, non-finite, and unsupported input', () => {
  const invalid = wav(32,true);
  invalid.writeFloatLE(NaN,54);
  assert.throws(()=>measureWav(invalid), /Non-finite/);
  assert.throws(()=>measureWav(wav(16).subarray(0,57)), /Invalid RIFF/);
  const compressed = wav(16);
  compressed.writeUInt16LE(7,30);
  assert.throws(()=>measureWav(compressed), /Unsupported WAV/);
  assert.throws(()=>measure([[1],[1,2]],48000), /equal length/);
  assert.throws(()=>measure([[]],48000), /non-empty/);
  assert.throws(()=>measure([[1]],32000), /44100/);
});
