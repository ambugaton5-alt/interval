// Extract a small mono audition bank from Interval's CC0 sources. Offline, no user input.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = path.resolve(__dirname, '../../..');
const targets = {
  ep:[45,50,55,59,62,65,71,76], acoustic:[45,50,55,59,63,67,71,76],
  electric:[45,48,52,55,59,64,72,76], strings:[47,52,55,59,62,66,69,72,76],
  bass:[24,30,36,42,48], virtuosity:[...'KSHOTFC'], lofi:[...'KSHOTFC']
};
(async () => {
  const browser = await chromium.launch({ channel:'chrome', args:['--mute-audio'] });
  try {
    const page = await browser.newPage();
    const bank = {};
    for (const [id,notes] of Object.entries(targets)) {
      const kit = typeof notes[0] === 'string';
      const dir = path.join(root,kit ? 'kits' : 'inst'), meta = require(path.join(dir,id+'.json'));
      if (meta.license !== 'CC0-1.0') throw Error(id);
      const out = bank[id] = {credit:meta.attribution, source:meta.source, samples:{}};
      const pick = notes.map(note => {
        const z = meta.zones.filter(z=>kit ? z.lane===note : z.root===note && (!z.art || z.art==='sus'))
          .sort((a,b)=>Math.abs(a.v-.67)-Math.abs(b.v-.67))[0];
        if (!z) throw Error('Missing sample '+id+' '+note);
        return {...z, note};
      });
      for (const part of new Set(pick.map(z=>z.part||0))) {
        const mp3 = fs.readFileSync(path.join(dir, kit ? id+'.mp3' : meta.parts[part].file),'base64');
        const clips = await page.evaluate(async ({mp3,sr,mark,items,kit})=>{
          const raw = Uint8Array.from(atob(mp3),c=>c.charCodeAt(0));
          const decoded = await new OfflineAudioContext(1,1,sr).decodeAudioData(raw.buffer);
          const left = decoded.getChannelData(0);
          let marker = mark;
          for(let i=mark-3000;i<mark+3000;i++) if(Math.abs(left[i])>Math.abs(left[marker]))marker=i;
          const samples = {};
          for (const zone of items) {
            const time = Math.min(kit ? 1.75 : 2.65, zone.len/sr);
            const ctx = new OfflineAudioContext(1,Math.floor(time*24000),24000);
            const voice = ctx.createBufferSource();
            voice.buffer = decoded;
            voice.connect(ctx.destination);
            voice.start(0,(zone.start+marker-mark)/sr,time);
            const a = (await ctx.startRendering()).getChannelData(0);
            let peak=0, rms=0;
            const n=Math.min(6000, a.length);
            for (let i=0;i<a.length;i++){
              peak=Math.max(peak,Math.abs(a[i]));
              if(i<n)rms+=a[i]**2/n;
            }
            if(peak<.001)throw Error('Silent sample');
            const scale=Math.min(.96/peak,(kit?.158:.12)/Math.sqrt(rms));
            const pcm = Int16Array.from(a,(v,i)=>Math.round(v*32767*scale*Math.min(1,(a.length-i)/(kit?400:2400))));
            let str='';
            const bytes=new Uint8Array(pcm.buffer);
            for(let i=0;i<bytes.length;i+=16384) str+=String.fromCharCode(...bytes.subarray(i,i+16384));
            samples[zone.note]={cents:zone.tune||0,pcm:btoa(str)};
          }
          return samples;
        },{mp3,sr:meta.sr,mark:meta.mark,items:pick.filter(z=>(z.part||0)===part),kit});
        Object.assign(out.samples,clips);
      }
      console.log(id,Object.keys(out.samples).length);
    }
    fs.writeFileSync(path.join(__dirname,'samples.json'), JSON.stringify(bank));
  } finally {await browser.close()}
})();
