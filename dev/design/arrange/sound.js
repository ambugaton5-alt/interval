// One audio clock drives the score, its play marker and quick auditions.
function createEngine(offline=null){
  let ctx,master,reverb,send,clock,head,next,finishing,version=0;
  let channels=[],queue=[],sources=new Set(),buffers=new Map(),plan,solo=-1;
  function mix(){
    if(!ctx)return;
    const now=ctx.currentTime;
    channels.forEach(({gain,filter},i)=>{
      const voice=song.band[i];
      gain.gain.setTargetAtTime(voice.on&&(solo===-1||solo===i)?voice.level/100:0,now,.01);
      filter.frequency.setTargetAtTime(500*2**(voice.tone/20),now,.012);
    });
    send.gain.setTargetAtTime(song.room/200,now,.02);
  }
  function wake(){
    if(!ctx){
      ctx=offline||new AudioContext({latencyHint:'interactive'});
      master=ctx.createDynamicsCompressor();
      master.threshold.value=-12;
      master.ratio.value=4;
      master.attack.value=.008;
      master.connect(ctx.destination);
      reverb=ctx.createConvolver();
      const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*1.35),ctx.sampleRate);
      for(let i=0;i<2;i++){
        const d=ir.getChannelData(i);
        for(let j=0;j<d.length;j++)d[j]=j<.018*ctx.sampleRate?0:(Math.random()*2-1)*(1-j/d.length)**4;
      }
      reverb.buffer=ir;reverb.connect(master);
      send=ctx.createGain();send.connect(reverb);
      channels=tracks.map((_,i)=>{
        const filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
        pan.pan.value=[-.22,.23,0,0][i];
        filter.type='lowpass';filter.Q.value=-.5;
        filter.connect(pan).connect(gain).connect(master);gain.connect(send);
        return {gain,filter};
      });
      mix();
    }
    if(!offline&&ctx.state==='suspended')ctx.resume().catch(()=>notify('Audio paused by browser. Press Play to retry.'));
  }
  function sample(id,note){
    const map=BANK[id].samples;
    const zone=typeof note==='string'?note:Object.keys(map).map(Number).reduce((a,b)=>Math.abs(a-note)<Math.abs(b-note)?a:b);
    const key=id+':'+zone;
    if(!buffers.has(key)){
      const raw=Uint8Array.from(atob(map[zone].pcm),c=>c.charCodeAt(0));
      const pcm=new Int16Array(raw.buffer);
      const buf=ctx.createBuffer(1,pcm.length,24000);
      buf.copyToChannel(Float32Array.from(pcm,x=>x/32768),0);
      buffers.set(key,buf);
    }
    return [buffers.get(key),typeof note==='number'?2**((note-zone+map[zone].cents/100)/12):1];
  }
  function strike(id,note,t,duration,vol,i,direct=false,patch=song.band[i].patch){
    const gain=ctx.createGain();
    let src,attack=.004,release=i===2?.055:i===3?.04:.17;
    const level=vol*(i===3?.83:.79);
    if(BANK[id]){
      const [buf,rate]=sample(id,note);
      src=ctx.createBufferSource();src.buffer=buf;src.playbackRate.value=rate;
      attack=i===3?.0005:.003;
      if(i!==3 && duration>buf.duration/rate-.1){
        // Let naturally decaying strings finish. Loop a quiet portion of sustained voices.
        if(id==='strings'||id==='ep'){
          src.loop=true;
          const f=440*2**((note-69)/12);
          src.loopEnd=buf.duration-.18;
          src.loopStart=src.loopEnd-Math.round(f*.36/rate)*rate/f;
        }
      }
    }else{
      src=ctx.createOscillator();
      if(id==='custom'){
        const partials=harmonics(patch);
        src.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials)));
      }else src.type=({organ:'triangle',pluck:'triangle',pulse:'sawtooth'})[id]||'sine';
      src.frequency.value=440*2**((note-69)/12);
      attack=id==='organ'?.032:.006;
      if(id==='custom'){
        attack=Math.min(patch.attack/1000,duration*.8);
        release=patch.release/1000;
      }
    }
    const amp=BANK[id]?level:level*(id==='pulse'?.22:.31);
    const end=t+Math.max(duration,attack+.018);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(amp,t+attack);
    if(!BANK[id]&&['sine','pluck'].includes(id))gain.gain.exponentialRampToValueAtTime(amp*.02,end);
    else gain.gain.setValueAtTime(amp,end);
    gain.gain.exponentialRampToValueAtTime(.00001,end+release);
    src.connect(gain).connect(direct?master:channels[i].filter);
    const record={src,gain,direct};
    sources.add(record);
    src.onended=()=>{sources.delete(record);src.disconnect();gain.disconnect()};
    src.start(t);src.stop(end+release+.01);
  }
  function clear(directOnly=false){
    if(!ctx)return;
    const t=ctx.currentTime;
    for(const {src,gain,direct} of sources){
      if(directOnly&&!direct)continue;
      gain.gain.cancelAndHoldAtTime(t);
      gain.gain.linearRampToValueAtTime(0,t+.022);
      src.stop(t+.024);
    }
  }
  function chordPreview(chords){
    if(clock)return;
    halt();wake();
    chords.forEach((c,j)=>{
      if(!c)return;
      const t=ctx.currentTime+.018+j*.88;
      const notes=grip(c)?.midis.filter(n=>n!=null)||voicing(song,c);
      notes.forEach((m,i)=>strike(song.band[1].voice,m,t+.012*i,.78,.74/Math.sqrt(notes.length),1,true));
    });
  }
  function hearPatch(patch,i){
    halt();wake();
    const c=active()||chord();
    const notes=voicing(song,c,i),t=ctx.currentTime+.02;
    notes.forEach((n,j)=>strike('custom',n,t+j*.065,1.07,.65/Math.sqrt(notes.length),i,true,patch));
  }
  function tapDrum(lane){
    if(clock)return;
    wake();strike(song.band[3].voice,lane,ctx.currentTime+.009,.8,.58,3,true);
  }
  function halt(){
    version++;
    clearInterval(clock);clock=null;queue=[];head=null;plan=null;finishing=null;
    clear();
  }
  function tick(){
    if(!clock)return;
    const now=ctx.currentTime;
    if(finishing&&now>=finishing){stop();return}
    while(!finishing&&next.time<now+.065){
      const {si,bi,step,time}=next,sec=song.sections[si],bar=sec?.bars[bi];
      if(!bar){stop();return}
      if(!plan)plan=planBar(song,sec,bar);
      for(const e of plan){
        if(e.step!==step||sec.muted[e.track]||!song.band[e.track].on)continue;
        strike(song.band[e.track].voice,e.note,Math.max(now,time+e.delay),e.duration,e.gain,e.track);
      }
      queue.push(next);
      const t=Math.max(now,time)+(stepAt(song,step+1)-stepAt(song,step))*60/song.tempo;
      next={si,bi,step:step+1,time:t};
      if(next.step===lengthOf(song)){
        next.step=0;plan=null;
        if(ui.loop!=='bar')next.bi++;
        if(next.bi>=sec.bars.length){
          next.bi=0;
          if(ui.loop!=='section')next.si++;
        }
        if(next.si>=song.sections.length){
          next.si=0;
          if(ui.loop==='off')finishing=t;
        }
      }
    }
    while(queue.length&&queue[0].time<=now)head=queue.shift();
  }
  function start(si,bi){
    halt();wake();mix();
    next={si,bi,step:0,time:ctx.currentTime+.045};
    clock=setInterval(tick,18);tick();
    const run=version;
    function draw(){
      if(version!==run||!clock)return;
      paintTime(head,ctx.currentTime);
      requestAnimationFrame(draw);
    }
    draw();
  }
  async function bounce(){
    wake();
    const barDuration=meters[song.meter].beats*60/song.tempo;
    linear(song).forEach(({sec,bar},i)=>{
      for(const event of planBar(song,sec,bar)){
        const {step,note,duration,gain,delay,track}=event;
        if(sec.muted[track]||!song.band[track].on)continue;
        const time=.04+i*barDuration+stepAt(song,step)*60/song.tempo+delay;
        strike(song.band[track].voice,note,time,duration,gain,track);
      }
    });
    return offline.startRendering();
  }
  return {start,halt,bounce,chordPreview,tapDrum,hearPatch,mix,refresh(){plan=null;mix()},
    solo(i){solo=i;mix()},get soloIndex(){return solo},get running(){return !!clock},get head(){return head}};
}
// A bounce takes a snapshot of the four parts before rendering begins.
// Bound peak memory in the browser and keep MIDI available for long arrangements.
const audio=createEngine();
const songSeconds=()=>linear(song).length*meters[song.meter].beats*60/song.tempo;
async function wavFile(){
  if(songSeconds()>240)throw Error('WAV supports up to four minutes here. Export MIDI for a longer arrangement.');
  const rate=44100,frames=Math.ceil(rate*(songSeconds()+2));
  const ctx=new OfflineAudioContext(2,frames,rate);
  const buffer=await createEngine(ctx).bounce();
  const bytes=new Uint8Array(44+frames*4),v=new DataView(bytes.buffer);
  const word=(pos,n)=>v.setUint16(pos,n,true),num=(pos,n)=>v.setUint32(pos,n,true);
  const mark=(pos,text)=>bytes.set(new TextEncoder().encode(text),pos);
  mark(0,'RIFF');num(4,bytes.length-8);mark(8,'WAVEfmt ');num(16,16);
  word(20,1);word(22,2);num(24,rate);num(28,rate*4);word(32,4);word(34,16);
  mark(36,'data');num(40,frames*4);
  const channels=[buffer.getChannelData(0),buffer.getChannelData(1)];
  let peak=0;
  for(const channel of channels)for(let i=0;i<frames;i++)peak=Math.max(peak,Math.abs(channel[i]));
  const scale=32767*Math.min(1,.965/(peak||1));
  channels.forEach((ch,j)=>{
    for(let i=0;i<frames;i++)v.setInt16(44+4*i+j*2,Math.round(ch[i]*scale),true);
  });
  return bytes;
}

// A standard type 1 MIDI file, one track per player, with the same bar and swing positions.
function midiFile(s){
  const ppq=480,beat=unit(s)===6?720:ppq;
  const text=str=>Array.from(new TextEncoder().encode(str));
  const big=(n,bytes)=>Array.from({length:bytes},(_,i)=>(n>>(bytes-i-1)*8)&255);
  function delta(n){const result=[n&127];while(n>>=7)result.unshift(128|(n&127));return result}
  const chunk=(key,bytes)=>[...text(key),...big(bytes.length,4),...bytes];
  const lines=Array.from({length:5},()=>[]);
  const add=(i,t,...data)=>lines[i].push([t,data]);
  const name=(i,t,tag,v)=>{const bytes=text(v);add(i,t,255,tag,...delta(bytes.length),...bytes)};
  const tempo=Math.round(6e7/s.tempo*ppq/beat);
  add(0,0,255,81,3,...big(tempo,3));
  add(0,0,255,88,4,Number(s.meter[0]),beat===720?3:2,beat===720?36:24,8);
  name(0,0,3,s.title);
  const programs={ep:4,strings:48,organ:17,sine:10,acoustic:25,electric:27,pluck:81,bass:33,sub:38,pulse:39};
  const kit={K:36,S:38,T:48,F:41,H:42,O:46,C:49};
  const channels=[0,1,2,9];
  s.band.forEach((v,i)=>{
    name(i+1,0,3,patchName(v,i));
    if(i<3)add(i+1,0,192+i,programs[v.voice]??[80,81,38][i]);
    add(i+1,0,176+channels[i],7,Math.round(v.level*1.27));
  });
  const perBar=meters[s.meter].beats*beat,rate=beat*s.tempo/60;
  const bars=linear(s);
  bars.forEach(({bar,sec,bi},j)=>{
    const start=j*perBar;
    if(bi===0)name(0,start,6,sec.name);
    for(const e of planBar(s,sec,bar)){
      const i=e.track;
      if(!s.band[i].on||sec.muted[i])continue;
      const at=start+Math.round(stepAt(s,e.step)*beat+e.delay*rate);
      const n=kit[e.note]??e.note;
      add(i+1,at,144+channels[i],n,clamp(Math.round(118*e.gain),1,127));
      add(i+1,Math.min(start+perBar,at+Math.round((i===3?.055:e.duration)*rate)),128+channels[i],n,0);
    }
  });
  const bytes=chunk('MThd',[0,1,0,5,1,224]);
  for(const line of lines){
    let previous=0,data=[];
    for(const [at,message] of line.sort((a,b)=>a[0]-b[0])){
      data.push(...delta(at-previous),...message);previous=at;
    }
    data.push(...delta(bars.length*perBar-previous),255,47,0);
    for(const b of chunk('MTrk',data))bytes.push(b);
  }
  return Uint8Array.from(bytes);
}
