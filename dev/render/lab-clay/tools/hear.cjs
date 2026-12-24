'use strict';
// node tools/hear.cjs   checks the sound without ears: pitch and level of notes on every instrument, how soon a cold note answers, and that a slide carries its light
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const c = await open('http://127.0.0.1:41760/serve.mjs', { w: 400, h: 300 }); await nap(300);
  await c.send('Page.navigate', { url: 'http://127.0.0.1:41760/SCENE.md' }); await nap(500);
  const r = await c.eval(`(async()=>{const S=await import('/sound.js'),nap=ms=>new Promise(r=>setTimeout(r,ms)),out=[];
    const I={guitar:{id:'guitar',family:'guitar',n:6,frets:22,midi:[40,45,50,55,59,64],starts:[0,0,0,0,0,0]},eight:{id:'eightString',family:'guitar',n:8,frets:24,midi:[30,35,40,45,50,55,59,64],starts:Array(8).fill(0)},bass:{id:'bass',family:'bass',n:4,frets:21,midi:[28,33,38,43],starts:[0,0,0,0]},ukulele:{id:'ukulele',family:'ukulele',n:4,frets:15,midi:[67,60,64,69],starts:[0,0,0,0]},baritone:{id:'ukulele',family:'ukulele',n:4,frets:15,midi:[50,55,59,64],starts:[0,0,0,0]},banjo:{id:'banjo',family:'banjo',n:5,frets:22,midi:[62,50,55,59,62],starts:[5,0,0,0,0]}};
    await S.open(true);const ctx=S.context(),src=ctx.createMediaStreamSource(S.tap()),an=ctx.createAnalyser();an.fftSize=16384;src.connect(an);const buf=new Float32Array(16384);
    const pitch=(d,sr,near)=>{let best=0,bl=0;const lo=Math.floor(sr/(near*1.12)),hi=Math.ceil(sr/(near/1.12));for(let l=lo;l<=hi;l++){let s=0,a=0,b=0;for(let i=0;i<8000;i++){s+=d[i]*d[i+l];a+=d[i]*d[i];b+=d[i+l]*d[i+l]}s/=Math.sqrt(a*b)+1e-9;if(s>best){best=s;bl=l}}return [sr/bl,best]};
    for(const [name,i] of Object.entries(I)){S.use(i);const row={name},t0=performance.now();const tests=i.n>4?[[1,3],[i.n-1,12],[i.n-3,5]]:[[0,1],[i.n-1,12],[1,5]];let first=0;
      for(const [s,f] of tests){const m=i.midi[s]+f;const v=await S.play(s*32+f,s,f,m,0,.8);if(!first)first=performance.now()-t0;await nap(430);an.getFloatTimeDomainData(buf);let q=0,p=0;for(const x of buf){q+=x*x;p=Math.max(p,Math.abs(x))}const want=440*2**((m-69)/12),[got,sure]=pitch(buf,ctx.sampleRate,want);row['m'+m]=(20*Math.log10(Math.sqrt(q/buf.length))).toFixed(1)+' dB, '+(1200*Math.log2(got/want)).toFixed(0)+' cents ('+sure.toFixed(2)+')';S.silence();await nap(300)}row.cold=Math.round(first)+' ms';out.push(row)}
    S.use(I.guitar);await S.ready([{s:0,f:3},{s:0,f:5}]);const L=new Float32Array(512),v=await S.play(3,0,3,43,0,.8);await nap(200);S.levels(L);const a=L[3];S.move(v,5);S.bend(v,2);await nap(20);S.levels(L);const mid=[L[3],L[5]];await nap(200);S.levels(L);const b=[L[3],L[5]];an.getFloatTimeDomainData(buf);await nap(350);an.getFloatTimeDomainData(buf);const [g]=pitch(buf,ctx.sampleRate,440*2**((45-69)/12));S.silence();await nap(500);const end=S.levels(L);
    return {out,slide:{before:a,mid,after:b,cents:1200*Math.log2(g/(440*2**((45-69)/12))),voicesLeft:end,dark:Math.max(...L)}}})()`);
  for (const o of r.out) console.log(JSON.stringify(o)); console.log(JSON.stringify(r.slide)); console.log(c.log.join('\n')); await c.close();
})();
