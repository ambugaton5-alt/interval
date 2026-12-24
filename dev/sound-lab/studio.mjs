// Browser side of the offline builder. All assets come from this checkout.
import {NamEngine} from '/rig/index.js';
import {shape} from '/studio-room.js';
import {createGuitarSelector} from './guitar.mjs';
import {renderDrums} from './drums.mjs';
import {planNotes, fingerBass, preparePart, bassChannel} from './sampler.mjs';

const get = async path => {
  const r = await fetch(path);
  if (!r.ok) throw Error('Missing ' + path);
  return r;
};

const bank = {};
export async function prepare(loader, engine, rate) {
  const kits = Function('const __mods={};'+loader+';return __mods.kits')();
  bank.Processor = Function('sampleRate',engine+';return BandProcessor')(rate);
  bank.bass = await kits.instMessage('bass','bass-hd');
  bank.gtr = await kits.instMessage('lead');
  for (const name of ['tight','vintage','perc']) bank[name] = kits.kitMessage(await kits.loadKit(name));
  bank.model = await (await get('/rig/riffsmith-clean.json')).text();
  const model = JSON.parse(bank.model);
  if (model.metadata.gear_type !== 'amp_cab' || model.sample_rate !== rate)
    throw Error('Expected full clean capture at native rate');
  const {room} = await (await get('/rooms/rooms.json')).json();
  const ir = await new OfflineAudioContext(2,128,rate).decodeAudioData(
    await (await get('/rooms/'+room.file)).arrayBuffer());
  if (ir.numberOfChannels !== 4) throw Error('Missing studio room channels');
  bank.room = shape([0,1,2,3].map(i=>ir.getChannelData(i)),rate,room,.28);
}

// Feed the direct pickup to one full amp-and-cabinet capture. No cabinet
// substitution, additional cab EQ, post distortion, chorus or doubling.
async function guitarChannel(dry, rate) {
  const pre = rate*2, ctx = new OfflineAudioContext(2,pre+dry.length,rate);
  const source = ctx.createBufferSource();
  const audio = ctx.createBuffer(1,dry.length,rate);
  audio.copyToChannel(dry,0);
  source.buffer = audio;
  source.loop = true;
  const gain = ctx.createGain();
  gain.gain.value = .43;
  const amp = await (await NamEngine.attach(ctx,{assetBaseUrl:'/rig/'})).createNode();
  let failed = false;
  amp.onprocessorerror = () => { failed = true; };
  try {
    await amp.loadModel(bank.model,{slimSize:-1});
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 75;
    hp.Q.value = -3;
    source.connect(gain).connect(amp);
    amp.connect(hp);
    const pan = ctx.createStereoPanner();
    pan.pan.value = -.15;
    hp.connect(pan).connect(ctx.destination);
    const send = ctx.createGain(), room = ctx.createConvolver();
    send.gain.value = .105;
    const ir = ctx.createBuffer(4,bank.room.n,rate);
    bank.room.ch.forEach((ch,i)=>ir.copyToChannel(ch,i));
    room.normalize = false;
    room.buffer = ir;
    pan.connect(send).connect(room).connect(ctx.destination);
    source.start(0,(dry.length-pre)/rate);
    const result = await ctx.startRendering();
    if (failed) throw Error('Clean amp failed');
    return [0,1].map(i=>result.getChannelData(i).slice(pre));
  } finally { amp.dispose().catch(()=>{}); }
}

async function readPart(recordings, notes, frames, rate) {
  const plan = preparePart(recordings,notes,frames,rate);
  // Send only the selected takes to this offline worklet.
  const offsets = new Map();
  let size = 0;
  for (const {zone:z} of notes) if (!offsets.has(z.start)) {
    offsets.set(z.start,size);
    size += z.len;
  }
  const pcm = new Int16Array(size);
  for (const {zone:z} of notes)
    pcm.set(plan.pcm.subarray(z.start,z.start+z.len),offsets.get(z.start));
  for (const command of plan.commands) command.start=offsets.get(command.start);
  const ctx = new OfflineAudioContext(1,2*frames,rate);
  await ctx.audioWorklet.addModule('./dev/sound-lab/reader-worklet.mjs');
  const node = new AudioWorkletNode(ctx,'session-reader',{
    numberOfInputs:0,outputChannelCount:[1],processorOptions:{...plan,pcm}
  });
  let failed = false;
  node.onprocessorerror=()=>{failed=true;};
  node.connect(ctx.destination);
  const result = await ctx.startRendering();
  if (failed) throw Error('Sample reader failed');
  return result.getChannelData(0).slice(frames);
}

export async function render(score) {
  const {rate,frames,events,config,seed} = score;
  const kit = config.voices.kit;
  const drums = renderDrums(bank.Processor,config,[bank[kit],bank.perc],
    events.filter(e=>e.inst==='drums'),frames,rate);
  const parts = window.parts = {drums:drums.channels};
  const report = {kit,hits:drums.hits};
  for (const role of score.roles.filter(r=>r!=='drums')) {
    const select = role === 'bass' ? fingerBass(bank.bass,seed) : createGuitarSelector(bank.gtr);
    const notes = planNotes(events,role,frames,rate,select);
    const dry = await readPart(bank[role],notes,frames,rate);
    parts[role] = role === 'bass' ? [bassChannel(dry,rate)] : await guitarChannel(dry,rate);
    report[role] = notes.map(({id,n,frame,end,slot,zone:z,articulation,takes,v,release}) =>
      ({id,n,frame,end,release,slot,v,articulation,root:z.root,part:z.part,start:z.start,take:z.rr ?? 0,takes}));
  }
  return report;
}
