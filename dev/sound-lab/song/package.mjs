import {readFileSync,writeFileSync} from 'node:fs';
import {createBand} from '../live/clock.mjs';
import {createGraph,loadReader} from '../live/graph.mjs';
import {decode} from '../live/decode.mjs';
import {voicings,connectRig} from '../amplified/rig.mjs';

export const electric=process.argv.includes('--electric');
export const acoustic=process.argv.includes('--acoustic');
export const amplified=process.argv.includes('--amplified');
export const title=amplified?'Copper Line':acoustic?'Halfway Home':electric?'Northbound':'Second Wind';
export const out='dev/sound-lab/out/'+(amplified?'06/':acoustic?'05/':electric?'04/':'03/');
export const base=out+'Interval-'+title.replaceAll(' ','-'),html=base+'.html';
const common='Karoryfer Samples, Black And Blue Basses, finger bass (CC0). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, close-mic mix. Dixon Studio Theatre, Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, adjusted decay. ';
export const credits=common+(acoustic?
  'Steel and nylon guitars from Meta Open Sound (CC0), trimmed, tuned, levelled and encoded for Interval, three derived steel tails. DRSKit brush taps via DrumGizmo. Kit and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.':
  'Guitar-TECHS by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman (ICASSP 2025), https://zenodo.org/records/14963133. Player 1, Ibanez PF300 bridge pickup. Direct notes, palm mutes and scale attacks'+(amplified?', vibrato and a bend':electric?' plus recorded vibrato':'')+' trimmed, tuned, levelled and encoded for Interval. Kit, room and guitar CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. RiffSmith Clean'+(amplified?' and Distorted':'')+' by Matt Hartman (MIT).');

// Bundle unmodified engine files with their notices. The app and the offline
// renderer both load the same submodel, on a context at its training rate.
async function prepareAmp(ctx,supported,key='clean'){
  if(ctx.sampleRate!==48000)throw Error('Expected 48 kHz');
  const full=!!rig.distorted,heavy=full&&key==='heavy';
  if(full&&!Object.hasOwn(voicings(),key))throw Error('Unavailable rig');
  if(supported){
    let node;
    try{
      if(!engines.has(ctx))engines.set(ctx,(async()=>{
        const {NamEngine}=await import('data:text/javascript;base64,'+rig.engine);
        await ctx.audioWorklet.addModule('data:text/javascript;base64,'+rig.worklet);
        return new NamEngine(ctx,Uint8Array.from(atob(rig.wasm),c=>c.charCodeAt(0)).buffer);
      })());
      node=await (await engines.get(ctx)).createNode();
      const model=heavy?rig.distorted:rig.model;
      if(JSON.parse(model).metadata.gear_type!=='amp_cab')throw Error('Expected a complete capture');
      const info=await node.loadModel(model,{slimSize:full?1:.5});
      if(info.expectedSampleRate!==48000)throw Error('Wrong model rate');
      // Let NAM's start fade finish even on a direct jump to a chord.
      if(ctx instanceof AudioContext){
        const silence=ctx.createConstantSource();
        silence.offset.value=0;
        const prime=ctx.createGain();
        prime.gain.value=0;
        silence.connect(node).connect(prime).connect(ctx.destination);
        silence.start();
        await new Promise(resolve=>setTimeout(resolve,55));
        silence.stop();silence.disconnect();node.disconnect();prime.disconnect();
      }
      const mode=full?voicings()[key].name+' · RiffSmith '+(heavy?'Distorted':'Clean')+' · amp + cab':'RiffSmith Clean';
      return {node,key,mode,touch:rig.touch,route:full?connectRig:null,dispose:()=>node.dispose().catch(()=>{})};
    }catch(err){
      node?.dispose().catch(()=>{});
      console.warn('Using measured clean impulse',err);
    }
  }
  const node=ctx.createConvolver(),ir=bank.clean.ir;
  node.normalize=false;
  const buffer=ctx.createBuffer(1,ir.length,ctx.sampleRate);
  buffer.copyToChannel(ir,0);node.buffer=buffer;
  return {node,key:'clean',mode:'Clean impulse',route:full?connectRig:null,dispose:()=>node.disconnect()};
}

export function pack(trim,destination=html,{touch=false}={}){
  const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
  const source=createBand.toString()+'\n'+read('../live/processor.js');
  if(acoustic){
    const code=[createBand,loadReader,createGraph,decode].map(f=>f.toString()).join('\n')+
      '\nconst source='+JSON.stringify(source)+',trim='+trim+';\n'+read('../acoustic/app.js');
    const bank=readFileSync(out+'bank.json','utf8');
    if(/<\/script/i.test(code+bank))throw Error('Unsafe script delimiter');
    const page=read('../acoustic/page.html').replace('BAND_CODE',()=>code).replace('BANK_JSON',()=>bank)
      .replace('CREDITS_HTML',()=>'<p>'+credits+'</p>');
    writeFileSync(destination,page);
    return;
  }
  const asset=f=>readFileSync('rig/'+f).toString('base64');
  const rig={engine:asset('index.js'),worklet:asset('nam-worklet.js'),wasm:asset('nam-engine.wasm'),
    model:readFileSync('rig/riffsmith-clean.json','utf8')};
  if(amplified)rig.distorted=readFileSync('rig/riffsmith-distorted.json','utf8');
  if(amplified&&touch)rig.touch=true;
  const code=[createBand,loadReader,createGraph,decode,prepareAmp,...(amplified?[voicings,connectRig]:[])].map(f=>f.toString()).join('\n')+
    '\nconst source='+JSON.stringify(source)+',trim='+trim+',engines=new WeakMap(),rig='+JSON.stringify(rig)+';\n'+read(amplified?'../amplified/app.js':'app.js');
  const bank=readFileSync(out+'bank.json','utf8');
  if(/<\/script/i.test(code+bank))throw Error('Unsafe script delimiter');
  const legal=['CREDITS','RIFFSMITH-LICENSE','NAM-ENGINE-LICENSE','NAM-CORE-LICENSE',
    'AUDIODSPTOOLS-LICENSE','NLOHMANN-LICENSE','EIGEN-COPYING-MPL2']
    .map(f=>readFileSync('rig/'+f+'.txt','utf8')).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;');
  const notes='<p>'+credits+'</p><details><summary>Software licences</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+legal+'</pre></details>';
  const page=read(amplified?'../amplified/page.html':electric?'../electric/page.html':'page.html').replace('BAND_CODE',()=>code).replace('BANK_JSON',()=>bank)
    .replace('CREDITS_HTML',()=>notes);
  writeFileSync(destination,page);
}
