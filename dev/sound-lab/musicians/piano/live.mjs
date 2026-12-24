// Against a disposable Jam build, print the same keys part through each bank.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import vm from 'node:vm';
import {chart,score,prefs,choice} from '../charts.mjs';

const {chromium} = createRequire(import.meta.url)('playwright');
const root = process.argv[2];
assert.ok(root,'Supply a generated candidate directory');
const out = 'dev/sound-lab/out/musicians/215';
mkdirSync(out,{recursive:true});
const html=readFileSync(resolve(root,'index.html'),'utf8');
for(const term of ['Moonlight Salamander 6.3','Chisato Yamauchi','Alexander Holm','Hiroharu Narikawa',
  'creativecommons.org/licenses/by/3.0/','Meta Creative Audio, CC0','jRhodes3c and jRhodes3d','Guitar-TECHS',
  'Karoryfer Samples','Meta Open Sound','Versilian Studios','FreePats','RiffSmith'])
  assert.ok(html.includes(term),'Missing Settings credit: '+term);
// The audit module lives inside the bundle, outside the public app API.
const bundle=readFileSync(resolve(root,'dev/src/page/blocks/09-iv-band.js'),'utf8');
const modules={};
vm.runInNewContext(bundle.slice(bundle.indexOf('__mods["kits"]'),bundle.indexOf('__mods["exporters"]')),{__mods:modules});
assert.deepEqual(Object.keys(modules.kits.RECORDED_INSTS).sort(),
  ['acoustic','bass','electric','ep','meta','moonlight','nylon','piano','strings','uke']);
const dsp=readFileSync(resolve(root,'dev/src/page/blocks/08-iv-band-engine.js'),'utf8');
for(const rate of [44100,48000]) for(const id of ['moonlight','meta']) {
  const ctx={window:{},Int16Array};
  vm.runInNewContext(dsp,ctx);
  const engine=new (ctx.window.__makeBandProcessor(rate))();
  const send=data=>engine.port.onmessage({data});
  send({type:'config',voices:{keys:id}});
  const strike=v=>engine.trigger({inst:'keys',k:'on',n:60,v});
  strike(.45);
  assert.ok(engine.pianoVoices.some(x=>x.active),'Missing model fallback');
  const bank=JSON.parse(readFileSync(resolve(root,'inst/'+id+'.json'),'utf8'));
  send({...bank,type:'inst',id,pcm:new Int16Array(32),ch:2});
  const layers=new Set();
  let previous=0;
  for(const v of [.15,.34,.42,.53,.68,.84,.95]) {
    strike(v);
    const note=engine.keysNotes.get(60);
    assert.ok(note.z.vlo<=v && note.z.vhi>v && note.gain>previous);
    previous=note.gain;
    layers.add(note.z.vlo);
  }
  assert.equal(layers.size,bank.layers);
}
const comparison = [];
const ffmpeg=resolve('dev/sound-lab/out/relay/ffmpeg.exe');
function measure(input) {
  const proc=spawnSync(ffmpeg,[
    '-hide_banner','-f','s16le','-ac','2','-ar','48000','-i','pipe:0',
    '-af','loudnorm=I=-23:TP=-1:LRA=12:print_format=json','-f','null','-'
  ],{input,windowsHide:true});
  assert.equal(proc.status,0);
  const report=JSON.parse(proc.stderr.toString().match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  return {lufs:Number(report.input_i),peak:Number(report.input_tp)};
}
const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{
  cwd:resolve(root),windowsHide:true,stdio:['ignore','pipe','inherit']
});
let browser;
try {
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  const requests=[],errors=[];
  const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url=route.request().url();
    if (!url.startsWith(base)) return route.abort();
    if (/\/inst\/(moonlight|meta)[.-]/.test(url)) requests.push(url.slice(base.length));
    return route.continue();
  });
  await page.addInitScript(()=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.quality.audio','studio');
  });
  await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await page.evaluate('window.chartTools={score:'+score.toString()+',prefs:'+prefs.toString()+'}');
  await page.evaluate(async sheet=>{
    const B=IntervalBand;
    await Promise.all([B.ensureRigs(),B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
    const song=window.pianoSong=chartTools.score(B,sheet,'theme');
    song.band.keys.pan=0;
    for (const part of ['bass','drums','gtr','synth']) song.band[part].on=false;
    chartTools.prefs(B,song);
  },chart('jazz',8));
  let reference;
  for (const voice of ['piano','moonlight','meta']) {
    const take=await page.evaluate(async ({voice,choice})=>{
      const B=IntervalBand;
      const spec={preview:true,responseState:{voice,choice},loopExport:{section:0,passes:1}};
      const r=await B.renderSong(pianoSong,spec,null,{stems:async (song,plan,config,pass)=>{
        if (config.voices.keys!==voice || song.band.keys.voice!==voice) throw Error('Wrong piano');
        const notes=plan.events.filter(e=>e.inst==='keys' && e.k==='on').map(e=>[e.t,e.n,e.v]);
        return {...await pass(config),notes};
      }});
      const buffer=await r.blob.arrayBuffer();
      window.bytes=new Uint8Array(buffer);
      const pcm=new Int16Array(buffer,44);
      let l=0,rgt=0,mono=0,peak=0;
      for (let i=0;i<pcm.length;i+=2) {
        const a=pcm[i]/32768,b=pcm[i+1]/32768;
        l+=a*a; rgt+=b*b; mono+=((a+b)/2)**2;
        peak=Math.max(peak,Math.abs(a),Math.abs(b));
      }
      const db=x=>10*Math.log10(x);
      return {bytes:bytes.length, notes:r.notes, room:r.room, loaded:{...B.instState},
        saved:B.prefs.players.keys.voice, peak:db(peak*peak), rms:db((l+rgt)/pcm.length),
        leftRight:db(l/rgt), monoLoss:db((l+rgt)/(2*mono))};
    },{voice,choice});
    const {notes,...stats}=take;
    console.log(voice,notes.length,stats);
    assert.ok(notes.length>12 && take.room && take.peak<-.1 && take.rms>-50);
    assert.equal(take.saved,'piano');
    assert.equal(take.loaded[voice],'ready');
    const map=JSON.parse(readFileSync(resolve(root,'inst/'+voice+'.json'),'utf8'));
    assert.ok(map.attribution && map.source && map.license);
    if (voice!=='piano') assert.ok(html.includes(map.attribution.includes('Hiroharu')?'Hiroharu Narikawa':'Meta Creative Audio'));
    if (voice==='piano') {
      assert.deepEqual(requests,[]);
      reference=notes;
    } else {
      assert.deepEqual(notes,reference);
      assert.ok(Math.abs(take.leftRight)<1 && take.monoLoss<1);
      const other=voice==='moonlight'?'meta':'moonlight';
      assert.ok(!take.loaded[other]);
      if (voice==='moonlight') assert.ok(requests.every(r=>!r.includes('meta')));
    }
    const chunks=[];
    for(let i=0;i<take.bytes;i+=524288) {
      const b64=await page.evaluate(i=>{
        let text='';
        for(let j=i;j<i+524288;j+=8192)text+=String.fromCharCode(...bytes.subarray(j,j+8192));
        return btoa(text);
      },i);
      chunks.push(Buffer.from(b64,'base64'));
    }
    const wav=Buffer.concat(chunks);
    assert.equal(wav.length,take.bytes);
    assert.equal(wav.readUInt32LE(24),48000);
    writeFileSync(out+'/jazz-'+voice+'.wav',wav);
    // Keep the raw app files intact. Use one gain per segment for the
    // audition. Preserve every accent, silence and decay inside each print.
    if (!comparison.length) comparison.push(Buffer.from(wav.subarray(0,44)));
    else comparison.push(Buffer.alloc(Math.round(.8*48000)*4));
    const data=wav.subarray(44);
    const gain=10**((-23-measure(data).lufs)/20);
    for (let j=0;j<data.length;j+=2) data.writeInt16LE(Math.round(data.readInt16LE(j)*gain),j);
    const measured=measure(data);
    console.log('Audition',voice,measured);
    assert.ok(Math.abs(measured.lufs+23)<.1 && measured.peak<-1);
    comparison.push(data);
  }
  const file=Buffer.concat(comparison);
  file.writeUInt32LE(file.length-8,4);
  file.writeUInt32LE(file.length-44,40);
  writeFileSync(out+'/Jazz - Three pianos.wav',file);
  const seen=requests.length;
  const active=await page.evaluate(async()=>{
    // A pending switch must never restore an obsolete bank.
    const B=IntervalBand;
    const select=voice=>B.ensureSounds({keys:{on:true,voice}},30000);
    await Promise.all([select('moonlight'),select('meta'),select('moonlight')]);
    return [B.instState.moonlight,B.instState.meta,B.transport.instLog.map(x=>x.id)];
  });
  assert.equal(active[0],'ready');
  assert.ok(!active[1] && !active[2].includes('meta'));
  assert.equal(requests.length,seen);
  assert.deepEqual(errors,[]);
} finally {
  await browser?.close();
  server.kill();
}
