// Run locally against a verified checkout, with no browser profile or network.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {study,score,prefs,choice} from './charts.mjs';
import {installPhrases} from './phrases.mjs';
import {install} from './players.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [root='.',styles='funk,neosoul,jazz',modes='hold,exchange',n='4']=process.argv.slice(2);
const out='dev/sound-lab/out/musicians/';
const parts=(process.argv[6]||'mix').split(',');
// Matched four-bar changes for a cold 21.5 baseline, the new band and
// a turn-taking version. Keep the previous session's prints intact.
function chorus(style,full){
  const s=study(style,'theme');
  if (full) {
    assert.equal(style,'jazz');
    const a=s.changes.slice(0,7);
    s.changes=[...a,'A7',...a,'C7',
      'Fmaj7','Fm6','C/E','A7','Dm9','G13','Em7 A7','D7 G7',...a,'C6'];
  } else s.changes=style==='neosoul'?s.changes.slice(6,10):s.changes.slice(0,4);
  return s;
}
mkdirSync(out,{recursive:true});
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:resolve(root),windowsHide:true,stdio:['ignore','pipe','inherit']});
let browser;
try{
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  for(const style of styles.split(',')){
    const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
    page.on('console',m=>{if(m.type()==='warning'&&/render|studio|room/i.test(m.text()))console.warn(m.text().slice(0,180))});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    await page.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.quality.audio','studio');
    });
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(async()=>{
      const B=IntervalBand;
      await Promise.all([B.ensureRigs(),B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
    });
    await page.evaluate('window.instruments={'+[score,prefs,install,installPhrases].map(f=>f.name+':'+f.toString()).join(',')+'}');
    for(const direction of modes.split(','))for(const part of parts){
      const phase22=['before22','reply22','trade22','song22'].includes(direction);
      const preset=direction==='exchange';
      const full=preset || direction==='song22';
      const live=(preset || phase22 || ['reply','twos','fours'].includes(direction)) && n!=='play';
      const folder=preset?'221/':phase22?'22/':live?'215/':'';
      if(live)mkdirSync(out+folder,{recursive:true});
      const name=out+folder+style+'-'+direction+(part==='mix'?'':'-'+part);
      if(n==='play'){
        await page.evaluate(({direction,sheet})=>{
          const B=IntervalBand,{score,prefs,install,installPhrases}=window.instruments;
          const apply=['theme','backing'].includes(direction)?installPhrases:install;
          const s=score(B,sheet,direction);
          prefs(B,s);
          const snap=IVJam.snapshot();
          if(!IVJam.restore({...snap,songId:'players',song:s,style:s.style,rig:s.rigId,spice:0,
            mix:{...snap.mix,players:structuredClone(B.prefs.players),room:s.room,beatId:null},
            songSec:0,songCell:null,selection:null,ctx:null,tempo:s.tempo,repeat:'section',repeatTouched:true}))
            throw Error('Rehearsal refused');
          window.undoPlayers=apply({direction});
        },{direction,sheet:study(style,direction)});
        const click=k=>page.locator('[data-k="'+k+'"]:visible').first().click({timeout:8000});
        for(const k of ['jam-response','response-responsive','response-space-1','response-variation-1','response-done','jam-play'])await click(k);
        await page.waitForFunction(n=>IntervalBand.playing&&IntervalBand.transport.cycle>=n,study(style,direction).changes.length>4?1:2,{timeout:90000});
        const result=await page.evaluate(()=>{
          const B=IntervalBand,p=B.transport.arr;
          return {style:B.current().song.style,pass:B.transport.cycle,events:p.events.length,
            hash:p.hash,roles:p.brain.response?.parts,reason:p.brain.response?.reason};
        });
        await click('jam-play');
        await page.waitForFunction(()=>!IntervalBand.playing);
        await page.evaluate(()=>{window.undoPlayers()});
        console.log(result);
        assert.equal(result.style,style);
        assert.ok(result.roles?.length);
        assert.deepEqual(errors,[]);
        continue;
      }
      const data=await page.evaluate(async({direction,sheet,choice,passes,part,live,full})=>{
        const B=IntervalBand,{score,prefs,install,installPhrases}=window.instruments;
          const apply=['theme','backing'].includes(direction)?installPhrases:install;
        if (sheet.id) await B.ensureTracksV2();
        const track=sheet.id && B.resolveTrack(sheet.id)?.track;
        if (sheet.id && !track) throw Error('Missing preset '+sheet.id);
        const s=track?B.buildTrackV2Song(track):score(B,sheet,live?'theme':direction);
        if(track){
          if (!s.jamResponse) throw Error('Missing preset performance');
          sheet.changes=s.sections.flatMap(sc=>sc.chords.map(row=>row.map(ch=>B.mods.theory.chordName(ch,s.key)).join(' ')));
          B.setBleed?.(track.mixChain.bleed);
          B.setArc?.(track.arc);
        } else if(full){
          const section=s.sections[0];
          s.sections=['A','A2','Bridge','A3'].map((name,i)=>({
            ...section,id:'s'+i,name,bars:8,energy:i===2?4:3,
            chords:section.chords.slice(i*8,(i+1)*8)
          }));
        }
        prefs(B,s);
        // Use Jam's normal piano loading, mixer and planner for the 21.5 trials.
        const voice=live && {funk:'meta',neosoul:'ep',jazz:'moonlight'}[s.style];
        const spec={preview:true,responseState:s.jamResponse||{choice,...(voice && {voice})},...(!full && {loopExport:{section:0,passes}})};
        const undo=live || direction==='hold'?null:apply({direction});
        try{
          // A stems request deliberately omits the final hit. For a whole
          // song observe the normal export planner and leave its tag intact.
          const A=B.mods.arranger, arrange=A.arrange;
          let r;
          if (full) {
            if(part!=='mix')throw Error('Use the complete mix for the song');
            let plan;
            try {
              A.arrange=(...args)=>(plan=arrange(...args));
              r=await B.renderSong(s,spec);
            } finally { A.arrange=arrange; }
            r.summary={song:r.song,events:plan.events,parts:[],changes:sheet.changes,
              phrases:plan.marks.filter(m=>!m.seg).map(m=>m.response?.phrase),duration:plan.length};
          } else r=await B.renderSong(s,spec,null,{stems:async(song,plan,config,pass)=>{
            // Keep the planner blind to soloing. Compare identical performances.
            const desk=structuredClone(config);
            if(part!=='mix'){
              const channels={keys:['keys'],gtr:['gtr','gtr2'],rhythm:['bass','drums'],bass:['bass'],drums:['drums']};
              for(const k of ['bass','drums','keys','gtr','gtr2']){
                if(!channels[part].includes(k))desk.mix[k].vol=0;
              }
            }
            const render=await pass(desk);
            return {...render,summary:{song,events:plan.events,parts:plan.marks.map(m=>m.response?.parts),
              ...(direction.endsWith('22') && {changes:sheet.changes,phrases:plan.marks.filter(m=>!m.seg).map(m=>m.response?.phrase)}),
              duration:plan.length}};
          }});
          // Verify the browser's *loaded* rhythm data too. Use the real
          // transport on an isolated clock, with no device or real timers.
          const queue=[],rate=48000;
          const t=new B.transport.constructor();
          t.ctx={sampleRate:rate,state:'running',currentTime:0};
          t.ready=Promise.resolve();
          t.node={port:{postMessage(m){if(m.type==='events')queue.push(...m.list)}}};
          await t.play(B.buildSong(s,spec),{from:0,loop:!full});
          const start=t.startFrame,frames=Math.round(t.arr.length*rate);
          while(full ? t.playing && t.ctx.currentTime<t.arr.length+1 : t.cycle<passes){
            if(t.ctx.currentTime>300)throw Error('Clock stalled');
            t.ctx.currentTime+=.09;t.tick();
          }
          t.stop();
          const played=full?queue:queue.filter(e=>e.f<start+frames*passes);
          const key=e=>[e.inst,e.k,e.v,e.n,e.p,e.s,e.mute,e.lv,e.art,e.fast,e.relMs];
          const diff=r.summary.events.findIndex((e,i)=>!played[i]||
            JSON.stringify(key(e))!==JSON.stringify(key(played[i]))||
            Math.round(e.t*rate)!==played[i].f-start);
          if(diff>=0||played.length!==r.summary.events.length)
            throw Error('Event mismatch '+JSON.stringify([diff,played.length,r.summary.events.length,r.summary.events[diff],played[diff]]));
          window.take=new Uint8Array(await r.blob.arrayBuffer());
          return {...r.summary,room:r.room,amp:r.amped,bytes:take.length};
        }finally{undo?.()}
      },{direction,sheet:preset?{id:'v2:'+style}:phase22?chorus(style,full):study(style,live?'theme':direction),choice:live?
        {reply:{mode:'responsive',space:1,variation:2},twos:{mode:'trade',space:2,variation:1,turn:2},
          fours:{mode:'trade',space:1,variation:2,turn:4}}[phase22 ? direction==='trade22'?'twos':'reply' : direction]
        :choice,passes:full?1:+n,part,live,full});
      console.log(style,direction,data.events.length,data.room,data.amp,data.parts.filter(Boolean).length,data.bytes);
      assert.equal(data.room,true);
      assert.equal(data.amp,data.song.band.gtr.on && data.song.band.gtr.voice!=='nylon');
      if(preset)assert.ok(data.phrases.every(Boolean),'Missing Exchange phrase');
      if(!live && (['theme','backing'].includes(direction)||direction!=='hold'&&(+n>2||style==='jazz')))assert.ok(data.parts.some(Boolean),'study bypassed');
      const blocks=[];
      for(let i=0;i<data.bytes;i+=524288){
        const b64=await page.evaluate(i=>{
          let s='';
          for(let j=i;j<i+524288;j+=8192)s+=String.fromCharCode(...take.subarray(j,j+8192));
          return btoa(s);
        },i);
        blocks.push(Buffer.from(b64,'base64'));
      }
      const pcm=Buffer.concat(blocks);
      assert.equal(pcm.readUInt32LE(24),48000);
      assert.equal(pcm.length,data.bytes);
      assert.deepEqual(errors,[]);
      writeFileSync(name+'.wav',pcm);
      writeFileSync(name+'.json',JSON.stringify(data));
    }
    await page.close();
  }
}finally{await browser?.close();server.kill()}
