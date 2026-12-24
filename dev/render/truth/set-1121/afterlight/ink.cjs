'use strict';
const {run,build,modes}=require('./session.cjs');
const {shapes,measure,mask,coverage}=require('../../../../tests/fretboard_ink.cjs');
const {canaries,players,crossingProof,checkCalliper}=require('../../../ink/check.cjs');
const {inflateSync}=require('node:zlib');
const frozen=require('../../../../tests/fixtures/ink-a807e7768aee.json');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const toggles={octaves:[{octaves:true},{octaves:false}],triads:[{triadsInBox:true},{triadsInBox:false}],
  stack:[{boxSys:'rectstack'},{boxSys:'caged'}]};
function independent({w,h,mask}){
  const bits=inflateSync(Buffer.from(mask,'base64')),hits=[];
  for(let i=0;i<w*h;i++)if(bits[i>>3]&(1<<(i%8)))hits.push(i);
  return {w,h,hits};
}
async function ink(dir,out){
  fs.mkdirSync(out);
  const save=(name,b)=>fs.writeFileSync(path.join(out,name+'.png'),b);
  const result={},flat={};
  for(const webgl of [true,false])for(const theme of ['light','dark'])await run(dir,async(browser,url)=>{
    {
      const key=(webgl?'lit-':'flat-')+theme,r=result[key]={};
      const s=await shapes(browser,url+'index.html?'+modes.candidate+'&entry=',webgl,theme);
      const {page:p,scroller,state,settle}=s;
      // Locator screenshots with animations disabled finish and re-start
      // infinite SVG paths. Keep the reduced motion scroller at its real pose.
      const capture=async()=>{await settle();return scroller.screenshot()};
      if(webgl)await p.waitForSelector('.iv-at-neck [data-porcelain]');
      await settle();
      const inkIdentity=()=>p.evaluate(async()=>{
        if(!window.inkSurface)return null;
        const s=inkSurface,bytes=new TextEncoder().encode(JSON.stringify(s.sheetInk.entries));
        return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].join('.');
      });
      const stable=async()=>{
        let a=await capture();
        for(let i=0;i<12;i++){
          const b=await capture();
          const count=mask(a,b).hits.length;
          if(!count)return b;
          (r.coldVariation??=[]).push(count);
          if(i===10){
            save('drift-'+key,a);save('drift-'+key+'-2',b);
            if(!webgl){
              // Preserve the raw failure. Do not let a compositor pixel
              // prevent the other guide and occlusion checks from running.
              r.unstable=true;return b;
            }
          }
          a=b;
        }
        throw Error('Drifting '+key);
      };
      for(const [name,[on,off]] of Object.entries(toggles)){
        await state(off);const before=await stable(),initial=await inkIdentity();
        await state(on);const image=await stable();
        const actual=mask(before,image);
        const q=r[name]={pixels:actual.hits.length,coverage:coverage(independent(frozen[name]),actual)};
        assert(q.coverage>=.8,JSON.stringify(q));
        if(!webgl){
          q.unlitCoverage=coverage(actual,flat[theme+name]);
          assert(q.unlitCoverage>=.8,'Missing '+key+' '+name+' '+JSON.stringify(q));
        }else{
          flat[theme+name]=actual;
          const suppress=await p.addStyleTag({content:'.iv-at-neck .udf-scroller svg.udf-neck{filter:opacity(0)!important}'});
          q.independentPaint=mask(image,await stable()).hits.length;
          await suppress.evaluate(el=>el.remove());
          assert.equal(q.independentPaint,0);
          q.rasterMs=await p.evaluate(()=>inkSurface.inkMs);
        }
        if(name==='octaves'){
          save(key+'-'+name,image);
          const exported=await scroller.evaluate(el=>{
            const svg=el.querySelector('svg.udf-neck'),c=svg.cloneNode(true);
            window.IntervalStaticInk(svg,c);
            const copy=new DOMParser().parseFromString(new XMLSerializer().serializeToString(c),'image/svg+xml');
            return [copy.querySelectorAll('.fb-octave-arc').length,
              copy.querySelectorAll('[data-sheet-ink],.fw-visit,.udf-l-cells,.fo-lit,parsererror').length];
          });
          assert(exported[0]>0 && exported[1]===0);
          q.reopened=exported;
        }
        await state(off);const after=await stable();q.residue=mask(before,after).hits.length;
        q.commandsRestored=initial===await inkIdentity();
        if(q.residue){
          save(key+name+'-before',before);save(key+name+'-after',after);
          const {PNG}=require('pngjs'),a=PNG.sync.read(before),b=PNG.sync.read(after);
          q.peak=a.data.reduce((peak,v,i)=>Math.max(peak,Math.abs(v-b.data[i])),0);
          q.repeat=mask(after,await stable()).hits.length;
        }
        console.log(key,name,JSON.stringify(q));
      }
      if(webgl && theme==='light')r.visibility=await canaries(s,mask);
      r.crossing=await crossingProof(s,save,key);
      r.measure=await checkCalliper(s,measure,save,key,webgl);
      if(webgl && theme==='light')r.players=await players(s,save);
      assert.deepEqual(s.errors,[]);
      await p.close();
      fs.writeFileSync(path.join(out,'ink.json'),JSON.stringify(result,null,2));
    }
  },{flat:!webgl,args:['--disable-accelerated-2d-canvas',
    ...(!webgl && process.argv.includes('--cpu-svg')?['--disable-gpu-rasterization']:[])]});
  for(const [key,r] of Object.entries(result)){
    for(const name of Object.keys(toggles)){
      assert(r[name].commandsRestored,'Ink changed on return '+key+' '+name);
      assert.equal(r[name].residue,0,'Unexpected residue '+key+' '+name);
    }
    assert(!r.unstable,'Successive resting captures differ in '+key);
  }
  return result;
}
module.exports={ink};
if(require.main===module)ink(process.argv[2]||build().dir,path.resolve(__dirname,process.argv[3]||'ink-proof')).catch(e=>{console.error(e);process.exitCode=1});
