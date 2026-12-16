// node form-check.cjs [--baseline] [capture-directory]
// Opal and Exposure use the same wide, muted, fresh Chrome profile settings.
// --baseline measures Exposure without enforcing the new optical targets.
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const {serve}=require('../../../../check.cjs');
const baseline=process.argv.includes('--baseline');
const dir=process.env.INTERVAL_STUDIO_DIR||path.resolve(__dirname,
  '../../../../../../../../prototypes/',baseline?'Interval Exposure':'Interval Opal');
const viewport={width:3440,height:1440};
const round=v=>+v.toFixed(3);
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
function pct(a,q=.5){
  assert(a.length,'Empty sample');
  return a.slice().sort((x,y)=>x-y)[Math.floor(q*(a.length-1))];
}
function sample(data,k){
  const r=data[k],g=data[k+1],b=data[k+2];
  return {code:.2126*r+.7152*g+.0722*b,spread:Math.max(r,g,b)-Math.min(r,g,b),
    Y:.2126*linear[r]+.7152*linear[g]+.0722*linear[b]};
}

// Measure FWHM in display codes above the local floor. Use the median
// across the entire circle at each radius to reject isolated reflections.
// Sample the original pixels in quarter-pixel bins, without resampling
// the image or widening the line with an interpolation kernel.
function profile(bins,r){
  const points=[];
  for(const [i,values] of bins){
    if(values.length>=5)points.push({x:(i+.5)/4,y:pct(values)});
  }
  points.sort((a,b)=>a.x-b.x);
  const mid=points.filter(p=>Math.abs(p.x/r-.805)<.075);
  const peak=mid.reduce((a,b)=>a.y>b.y?a:b);
  const floor=pct(points.filter(p=>p.x/r<.69||p.x/r>.92).map(p=>p.y));
  const half=(peak.y+floor)/2;
  function crossing(step){
    for(let i=points.indexOf(peak);points[i+step];i+=step){
      const a=points[i],b=points[i+step];
      if(b.y<half)return a.x+(half-a.y)*(b.x-a.x)/(b.y-a.y);
    }
  }
  const l=crossing(-1),h=crossing(1),ok=peak.y-floor>60&&h>l;
  return {peak:round(peak.y),floor:round(floor),radius:ok?round((h+l)/(2*r)):null,
    widthPx:ok?round(h-l):null,widthAt30:ok?round((h-l)*30/r):null};
}

function measure(rest,held,{x,y,r}){
  assert.equal(rest.width,held.width);assert.equal(rest.height,held.height);
  const k=(i,j)=>4*(i+j*rest.width);
  const body=[],letter=[],bezel=[],bins=new Map();
  // Derive the masks once from the unlit E or degree. Erode the dark
  // mask two pixels to separate scattered light from softened type.
  for(let j=Math.floor(y-r);j<y+r;j++)for(let i=Math.floor(x-r);i<x+r;i++){
    const d=Math.hypot(i+.5-x,j+.5-y);
    if(d>.955*r)continue;
    const a=sample(rest.data,k(i,j)),b=sample(held.data,k(i,j));
    if(d<.62*r){
      if(a.code>=165)letter.push(b);
      if(a.code<=72){
        let clean=true;
        for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)
          if(u*u+v*v<=5&&sample(rest.data,k(i+u,j+v)).code>85)clean=false;
        if(clean)body.push({rest:a.code,held:b.code,gain:b.code-a.code,Y:b.Y});
      }
    }
    if(d>.90*r)bezel.push(b.code);
    if(d>.64*r){
      const bin=Math.floor(4*d);
      if(!bins.has(bin))bins.set(bin,[]);
      bins.get(bin).push(b.code);
    }
  }
  assert(body.length>80&&letter.length>20,'Check engraving coverage');
  const median=(a,key)=>round(pct(a.map(v=>v[key])));
  const gains=body.map(v=>v.gain);
  const substrate={pixels:body.length,rest:median(body,'rest'),held:median(body,'held'),
    gain:round(pct(gains)),p90Gain:round(pct(gains,.9)),over20:round(gains.filter(g=>g>20).length/gains.length)};
  const inlay={pixels:letter.length,held:median(letter,'code'),spread:median(letter,'spread'),
    contrast:round((pct(letter.map(v=>v.Y))+.05)/(pct(body.map(v=>v.Y))+.05))};

  // Independently check continuity all the way around the marker. Use
  // subpixel ray peaks here only. A broad halo cannot pass the width test.
  function read(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    const c=(a,b)=>sample(held.data,k(i+a,j+b)).code;
    return (c(0,0)*(1-u)+c(1,0)*u)*(1-v)+(c(0,1)*(1-u)+c(1,1)*u)*v;
  }
  const peaks=[],spread=[];
  for(let angle=0;angle<360;angle++){
    const dx=Math.cos(angle*Math.PI/180),dy=Math.sin(angle*Math.PI/180);
    let peak=-1,t;
    for(let d=.735*r;d<=.875*r;d+=.2){
      const code=read(x-.5+d*dx,y-.5+d*dy);
      if(code>peak){peak=code;t=d}
    }
    peaks.push(peak);
    spread.push(sample(held.data,k(Math.floor(x+t*dx),Math.floor(y+t*dy))).spread);
  }
  const ring={...profile(bins,r),polarMedian:round(pct(peaks)),minimum:round(Math.min(...peaks)),
    below140:peaks.filter(v=>v<140).length,spreadP95:round(pct(spread,.95)),bezel:round(pct(bezel))};
  return {substrate,inlay,ring};
}

function verify({mode,substrate:b,inlay:i,ring:r}){
  assert(b.held<=70&&Math.abs(b.gain)<=10&&b.over20<.15,mode+' dark substrate');
  assert(i.held>=230&&i.spread<=12&&i.contrast>=7,mode+' white lettering');
  assert(Math.abs(r.radius-.805)<.025&&r.widthAt30>=1.2&&r.widthAt30<=2.4,mode+' ring geometry');
  assert(r.peak>=200&&r.polarMedian>=180&&r.below140===0,mode+' ring continuity');
  assert(r.spreadP95<=14&&r.bezel<=95,mode+' neutral ring and dark bezel');
}

async function run(url,out){
  const id='3:9',start=url+'index.html#/fretboard/shapes?box=all';
  const ctx=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,
    viewport,deviceScaleFactor:1,ignoreDefaultArgs:['about:blank'],
    args:['--app='+start,'--mute-audio','--no-first-run','--no-default-browser-check']});
  const results=[],errors=[];
  try{
    const p=ctx.pages()[0]||await ctx.waitForEvent('page');
    p.on('pageerror',e=>errors.push(e.message));
    await p.waitForURL(start,{timeout:60000});
    const rest=()=>p.waitForFunction(()=>{
      const t=window.porcelain;
      return t?.ready&&t.board?.cv?.isConnected&&!t.board.inkMotion&&!t.active.length&&!t.lamps.length&&
        !t.board.night&&document.fonts.status==='loaded';
    },null,{timeout:45000});
    const button=key=>p.locator('[data-k="'+key+'"]:visible').first();
    for(const mode of ['notes','degrees','both']){
      if(mode!=='notes'){
        await button('at-nb-labels').click();
        await button('at-nb-labels:'+mode).click();
        await p.mouse.move(5,5);
        await p.waitForFunction(({mode,id})=>{
          const m=window.porcelain?.board?.marks?.find(k=>k.id===id);
          return mode==='degrees'?m?.lab?.textContent==='3':m?.lab?.textContent==='E'&&m.sub?.textContent==='3';
        },{mode,id});
      }
      await rest();
      const note=await p.evaluate(id=>{
        const s=porcelain.board,m=s.marks.find(k=>k.id===id),b=s.under.getBoundingClientRect(),z=IntervalScale.z();
        return {id,x:(b.left+m.x)*z,y:(b.top+m.y)*z,r:m.M*z,zoom:z,
          label:m.lab.textContent,sub:m.sub?.textContent||'',type:porcelain.material(s,m).type};
      },id);
      assert.equal(note.type,0,'Expected a charcoal note');
      assert.equal(note.label,mode==='degrees'?'3':'E');
      const {x,y,r}=note;
      const clip={x:Math.floor(x-5*r),y:Math.floor(y-3*r),width:Math.ceil(10*r),height:Math.ceil(6*r)};
      const shot=async name=>PNG.sync.read(await p.screenshot({clip,path:path.join(out,mode+'-'+name+'.png')}));
      const a=await shot('rest');
      await p.mouse.move(x,y);await p.mouse.down();
      await p.waitForFunction(id=>porcelain.active.some(v=>v.id===id&&v.z<-.5&&v.gain>.65),id);
      const b=await shot('held');
      const voice=await p.evaluate(id=>({lamps:porcelain.lamps,pose:porcelain.active.find(v=>v.id===id)}),id);
      await p.mouse.up();await p.mouse.move(5,5);await rest();
      assert.deepEqual(voice.lamps,[id]);
      assert(voice.pose.gain>.5&&voice.pose.z<0,'Lost held note');
      const metrics=measure(a,b,{x:x-clip.x,y:y-clip.y,r});
      results.push({mode,note,voice,...metrics});
      console.log(mode,metrics);
    }
    const report={baseline,viewport,gpu:await p.evaluate(()=>porcelain.gpu),results,errors};
    fs.writeFileSync(path.join(out,'form.json'),JSON.stringify(report,null,2)+'\n');
    assert.deepEqual(errors,[]);
    if(!baseline)results.forEach(verify);
  }finally{await ctx.close()}
}
module.exports={measure};
if(require.main===module){
  const out=process.argv.slice(2).find(a=>!a.startsWith('--'))||fs.mkdtempSync(path.join(os.tmpdir(),'iv-form-'));
  fs.mkdirSync(out,{recursive:true});
  console.log(out);
  serve(path.join(dir,'Interval Prototype.exe'),url=>run(url,out)).catch(e=>{console.error(e);process.exitCode=1});
}
