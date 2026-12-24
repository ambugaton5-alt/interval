// Measure the displayed body, excluding paper and the main inscription.
// Play every fret in Map or Every role (--roles) with a fixed pose and exposure.
// INK_DIR points to a frozen build. INK_SHOTS optionally retains the plates.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const app=process.env.INK_DIR||root,out=process.env.INK_SHOTS;
// Optional paired comparison with the same test's --baseline exposure.json.
const reference=process.env.INK_REFERENCE&&JSON.parse(fs.readFileSync(process.env.INK_REFERENCE,'utf8'));
const baseline=process.argv.includes('--baseline'),viewport={width:1366,height:768};
const roles=process.argv.includes('--roles');
const route='#/fretboard/shapes?box=all&'+(roles?'tones=roles&chord=4&seams=none':'seams=map');
if(reference)assert.equal(reference.route,route,'Use a control from the same view');
const report={route,viewport,baseline,app:snapshot(app,['index.html','optics/folio.js']),rooms:{},errors:[]};
function sweep(control){
  const t=porcelain,s=t.board,mode=t.mode,canvas=s.under.nextElementSibling,gl=canvas.getContext('webgl2');
  const sx=canvas.width/s.W,sy=canvas.height/s.H,voices=s.voices;
  // Read an entire fret in one call. Give every marked string on it
  // the same envelope. Some frets have fewer than six scale tones.
  const frets=new Map();
  for(const k of s.marks){
    const fret=Number(k.id.split(':')[1]);
    if(!frets.has(fret))frets.set(fret,[]);
    frets.get(fret).push(k);
  }
  const rows=[],levels=[0,1,.52,.16,0],size=80;
  const plate=document.createElement('canvas');
  plate.width=size*frets.size;plate.height=size*levels.length;
  const ctx=plate.getContext('2d'),Y=arr=>.2126*arr[0]+.7152*arr[1]+.0722*arr[2];
  const mean=arr=>arr.reduce((sum,v)=>sum+v,0)/arr.length;
  const rounded=n=>Number(n.toFixed(2));
  // Freeze the centre sample sets on the silent plate. A wash of light
  // under a letter can fool the 5th to 95th percentile range: the recess
  // stays dark even when the surrounding paint has gone white.
  const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
  const centre=new Map();
  function legibility(row,values) {
    let pair=centre.get(row);
    if(!pair){
      const order=values.map((v,i)=>i).sort((i,j)=>values[i]-values[j]);
      // Outlined A and E follow the sheet and reverse polarity at night.
      // Filled roles keep pale letters. Map glazes reverse the other way.
      const positive=row.kind===6?s.night:!s.night||row.kind===0;
      if(!positive)order.reverse();
      // A darker fill can move pixels in or out of a percentile. Use
      // exactly the same physical samples on both sides of an A/B.
      const prior=control?.rows.find(k=>k.id===row.id);
      if(prior&&(!prior.samples||prior.count!==order.length))throw Error('Unregistered control '+row.id);
      pair=prior?.samples||[order.slice(-Math.floor(order.length*.17)),order.slice(0,Math.floor(order.length*.44))];
      if(!prior){row.samples=pair;row.count=order.length}
      centre.set(row,pair);
    }
    const [a,b]=pair.map(mask=>{
      const sorted=mask.map(j=>values[j]).sort((x,y)=>x-y);
      return sorted[sorted.length>>1];
    });
    return rounded((Math.max(a,b)+.05)/(Math.min(a,b)+.05));
  }
  try{
    let column=0;
    for(const [fret,keys] of [...frets].sort(([a],[b])=>a-b)){
      if(keys.length>6)throw Error('Too many strings '+fret);
      const example=keys.find(k=>k.id==='5:'+fret)||keys.at(-1);
      const x0=Math.floor(Math.min(...keys.map(k=>(k.x-k.M)*sx)));
      const w=Math.ceil(Math.max(...keys.map(k=>(k.x+k.M)*sx)))-x0;
      const bytes=new Uint8Array(4*w*canvas.height);
      const measurements=keys.map(k=>({id:k.id,label:k.lab.textContent,kind:t.material(s,k).kind,frames:[]}));
      for(const [level,I] of levels.entries()){
        const act=I?keys.map(k=>({k,I,lift:0})):[];
        s.voices=new Map(act.map(v=>[v.k,v]));
        if(!t.frame(s,act)||t.mode!==mode||t.traceError||t.lamps.length!==act.length)throw Error('Lost exposure '+fret);
        gl.readPixels(x0,0,w,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        if(gl.getError()!==gl.NO_ERROR)throw Error('Frame readback');
        for(const [i,k] of keys.entries()){
          const light=[],core=[],fixed=[],left=[],right=[],x=k.x*sx-x0,y=k.y*sy,r=k.M*sx;
          if(k===example){
            // Only the crown against a transparent surround. No shadow
            // or cast can give the answer in this contact sheet.
            const cx=(column+.5)*size,cy=(level+.5)*size;
            ctx.save();ctx.beginPath();ctx.arc(cx,cy,r*.92,0,2*Math.PI);ctx.clip();
            ctx.drawImage(canvas,cx-(x+x0),cy-y);ctx.restore();
          }
          for(let u=0;u<w;u++)for(let v=Math.floor(y-r);v<=y+r;v++){
            const a=(u+.5-x)/r,b=(v+.5-y)/(k.M*sy),d=Math.hypot(a,b);
            if(d>.78)continue;
            const j=4*((canvas.height-v-1)*w+u),rgb=bytes.subarray(j,j+3);
            if(d<.46){
              core.push(Y(rgb));
              fixed.push(.2126*linear[rgb[0]]+.7152*linear[rgb[1]]+.0722*linear[rgb[2]]);
            }
            if(d<.53)continue;
            light.push(Y(rgb));
            if(Math.abs(a)>.43)(a<0?left:right).push(rgb);
          }
          const avg=arr=>[0,1,2].map(c=>mean(arr.map(p=>p[c])));
          const L=avg(left),R=avg(right);
          core.sort((a,b)=>a-b);
          const q=p=>core[Math.floor(core.length*p)];
          const diff=L.map((v,c)=>v-R[c]);
          const sep=Math.hypot(...diff);
          // A lighting gradient can keep the two sides numerically far
          // apart even if their hues merge. Remove the neutral component.
          if(measurements[i].kind===5){
            const neutral=mean(diff);
            (measurements[i].split??=[]).push(diff.map(v=>rounded(v-neutral)));
          }
          (measurements[i].contrast??=[]).push(legibility(measurements[i],fixed));
          measurements[i].frames.push([mean(light),q(.95)-q(.05),sep].map(rounded));
        }
      }
      rows.push(...measurements);column++;
    }
    return {rows,levels,image:plate.toDataURL().split(',')[1]};
  }finally{s.voices=voices;t.frame(s,[])}
}
async function room(browser,url,theme){
  const p=await browser.newPage({viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  p.on('pageerror',e=>report.errors.push(e.message));
  const record=report.rooms[theme]={};
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
    localStorage.setItem('interval.quality.visual','high');
  },theme);
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  await p.route('**/optics/crown.bin*',async r=>{await gate;await r.continue()});
  try{
    await p.goto(url+'index.html'+route,{waitUntil:'domcontentloaded'});
    for(const mode of ['precomputed','path-traced']){
      await p.waitForFunction(mode=>{
        const t=window.porcelain;
        if(t?.error||t?.traceError)throw Error(t.error||t.traceError);
        return t?.ready&&t.mode===mode&&t.count===84&&!t.active.length&&!t.board.inkMotion&&
          document.fonts.status==='loaded'&&(mode==='precomputed'||t.spp===256);
      },mode,{timeout:165000});
      const {image,rows,levels}=await p.evaluate(sweep,reference?.rooms[theme][mode]);
      record[mode]={levels,rows};
      if(out)fs.writeFileSync(path.join(out,theme+'-'+mode+'.png'),Buffer.from(image,'base64'));
      const gains=rows.map(({frames:f})=>f[2][0]-f[0][0]).sort((a,b)=>a-b);
      console.log(theme,mode,'held range',gains[0],gains[42],gains[83],'A',rows.find(k=>k.id==='5:5').frames);
      release();
    }
  }finally{release();await p.close()}
}
function check(){
  assert.deepEqual(report.errors,[]);
  for(const [theme,r] of Object.entries(report.rooms))for(const [mode,{rows}] of Object.entries(r)){
    assert.equal(new Set(rows.map(row=>row.id)).size,84);
    if(baseline)continue;
    const ranked=rows.map(r=>r.contrast[1]).sort((a,b)=>a-b);
    console.log(theme,mode,'attack centre minimum',ranked[0],'middle',ranked[42]);
    if(roles){
      // G major in C. Measure the filled roles and the outlined A and E.
      for(const note of 'CGBDFAE'){
        const group=rows.filter(r=>r.label===note);
        assert.equal(group.length,12);
        assert(group.every(r=>r.kind===('AE'.includes(note)?6:0)));
        console.log(note,'rest to return',group[0].contrast.map((_,i)=>Math.min(...group.map(r=>r.contrast[i]))));
      }
    }
    assert(ranked[0]>=3 && ranked[42]>=4,'Weak inlay at attack');
    for(const row of rows){
      const [rest,attack,held,fade,back]=row.frames;
      const label=JSON.stringify(row);
      if(reference){
        const old=reference.rooms[theme][mode].rows.find(v=>v.id===row.id);
        assert(old?.contrast&&old.kind===row.kind&&old.label===row.label,'Mismatched control '+label);
        for(const i of [1,2,3]){
          // Allow less than a tenth of one display level for the cast.
          // The inscription must not lose contrast in either room.
          const gain=v=>v.frames[i][0]-v.frames[0][0];
          assert(gain(row)>=gain(old)-.1,'Fainter sounding face '+label);
          assert(row.contrast[i]>=old.contrast[i],'Lost inlay '+label);
        }
      }
      assert(Math.abs(back[0]-rest[0])<.1,'Stale face '+label);
      assert(attack[0]>held[0]&&held[0]>fade[0]&&fade[0]>rest[0],'Non-monotonic face '+label);
      if(roles)assert(Math.min(...row.contrast)>=4.5,
        `Weak role lettering on ${row.id} (${row.label}): ${row.contrast}`);
      // Check the face alone. The pale night finish has less headroom
      // than the saturated day glaze. Both must read through the tail.
      assert(held[0]-rest[0]>=(theme==='dark'?26:45),'Insufficient sustain '+label);
      assert(fade[0]-rest[0]>=12,'Lost the tail '+label);
      if(row.kind===5){
        const off=row.split[0];
        assert.deepEqual(row.split[4],off,'Residual split light '+label);
        for(const delta of row.split.slice(1,4)){
          assert(Math.hypot(...delta)>15,'Split lost colour '+label);
          assert(delta.reduce((sum,v,i)=>sum+v*off[i],0)>0,'Split reversed '+label);
        }
      }
      for(const [,contrast,separation] of row.frames){
        assert(contrast>85,'Inscription lost contrast '+label);
        if(row.kind===5)assert(separation>15,'Split collapsed '+label);
      }
      if(!roles&&row.id==='5:5'){
        assert(attack[0]-rest[0]>=45&&held[0]-rest[0]>=(theme==='dark'?40:75),'A lost light '+label);
        for(const f of row.frames)assert(f[2]>32,'A lost its split '+label);
      }
    }
  }
}
(async()=>{
  if(out)fs.mkdirSync(out,{recursive:true});
  const server=await serve(app);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    for(const theme of ['dark','light'])await room(browser,server.url,theme);
    check();
  }finally{
    if(out)fs.writeFileSync(path.join(out,'exposure.json'),JSON.stringify(report)+'\n');
    await browser?.close();server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
