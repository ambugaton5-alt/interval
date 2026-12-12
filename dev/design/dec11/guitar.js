// Isolated audition of the local steel-string samples. No mic, saves or app context.
const shapes = {
  Em:[40,47,52,55,59,64], Am:[45,52,57,60,64],
  C:[48,52,55,60,64], G:[43,47,50,55,59,67],
  F:[41,48,53,57,60,65], Fm:[41,48,53,56,60,65]
};
const guitar = (() => {
  let ctx, loaded, generation=0, timer;
  const voices=new Set();
  const err=document.querySelector('#error');
  async function load() {
    const inst=await (await fetch('../../../inst/acoustic.json')).json();
    const buffers=await Promise.all(inst.parts.map(async part =>
      ctx.decodeAudioData(await (await fetch('../../../inst/'+part.file)).arrayBuffer())));
    return {inst,buffers};
  }
  function stop(){
    ++generation;
    clearTimeout(timer);
    for (const src of voices) src.stop();
    voices.clear();
    document.querySelectorAll('.sounding').forEach(n=>n.classList.remove('sounding'));
    document.querySelectorAll('[data-action=play]').forEach(n=>n.innerHTML=IntervalIcons.all.play+'Play');
  }
  async function play(events, step=1.35, onset=()=>{}, loop=false, done=()=>{}){
    stop();
    const id=generation;
    err.textContent='';
    if(location.protocol==='file:'){
      err.textContent='For sound, open the local link printed by node dev/design/dec11/preview.mjs';
      return;
    }
    document.querySelectorAll('[data-action=play]').forEach(n=>n.innerHTML=IntervalIcons.all.stop+'Stop');
    try {
      ctx ||= new AudioContext();
      await ctx.resume();
      const {inst,buffers}=await (loaded ||= load());
      if (generation!==id) return;
      let at=ctx.currentTime+.035;
      function run(i) {
        if (id!==generation) return;
        if(i===events.length){
          if(!loop){stop();done();return}
          i=0;
        }
        const notes=shapes[events[i]] || [events[i]];
        notes.forEach((pitch,j)=>{
          const z=inst.zones.filter(z=>z.lo<=pitch&&pitch<=z.hi&&z.vlo<=.55&&z.vhi>.55)
            .sort((a,b)=>Math.abs(a.root-pitch)-Math.abs(b.root-pitch))[0];
          const src=ctx.createBufferSource(), amp=ctx.createGain(), t=at+j*.024;
          src.buffer=buffers[z.part];
          src.playbackRate.value=2**((pitch-z.root-z.tune/100)/12);
          src.connect(amp).connect(ctx.destination);
          amp.gain.setValueAtTime(.63/Math.sqrt(notes.length),t);
          amp.gain.setTargetAtTime(0,at+step-.22,.04);
          src.start(t,z.start/inst.sr);
          src.stop(at+step);
          voices.add(src);
          src.onended=()=>voices.delete(src);
        });
        onset(i,notes);
        at+=step;
        timer=setTimeout(()=>run(i+1),Math.max(0,(at-ctx.currentTime)*1000-(i+1===events.length&&!loop?0:35)));
      }
      run(0);
    }catch(e){
      loaded=null;
      stop();
      err.textContent='The guitar didn’t load. Try Play again.';
      console.error(e);
    }
  }
  window.addEventListener('blur',stop);
  window.addEventListener('pagehide',stop);
  return {play,stop};
})();
