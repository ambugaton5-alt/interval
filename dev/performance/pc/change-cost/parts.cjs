// Isolate synchronous updates. Only jam_frames exercises a live transport.
'use strict';
const {chromium}=require('playwright');
const {serve,root}=require('../../../render/truth/set-1121/jam/build.cjs');
const {init,setup}=require('../jam.cjs');
async function run(){
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const page=await browser.newPage({viewport:{width:3440,height:1440},serviceWorkers:'block'});
    await page.addInitScript(init,{visual:'standard',audio:'standard',theme:'dark'});
    await page.goto(server.url+'index.html#/jam');
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(setup,['I','IV','V','I']);
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    await page.waitForTimeout(900);
    console.log(await page.evaluate(baseline=>{
      const j=pc.jam, s=j.board.scroller, svg=s.querySelector('.udf-neck');
      j.playing=true;
      j.view.classList.add('is-playing');
      const flush=()=>document.body.offsetHeight;
      const out={};
      const probe=(name,update)=>{
        const samples=[];
        for(let i=0;i<14;i++){
          j.pos.chord=i%4;
          flush();
          const start=performance.now();
          update(i);
          const mid=performance.now();
          flush();
          const end=performance.now();
          if(i>1)samples.push([mid-start,end-mid,end-start]);
        }
        out[name]=samples[0].map((_,k)=>{
          const values=samples.map(v=>v[k]).sort((a,b)=>a-b);
          return +((values[5]+values[6])/2).toFixed(2);
        });
      };
      probe('all',()=>j.onChordChange());
      probe('rail',()=>j.paintRail());
      probe('chord',()=>j.paintChord());
      probe('readout',()=>j.paintReadout());
      probe('board',()=>j.renderBoard());
      const t=svg.querySelector('.udf-n-label');
      probe('text',i=>t.textContent=i%2?'F':'G');

      const rail=j.view.querySelector('.iv-jam-rail');
      const slots=()=>[...rail.querySelectorAll('.ivj-beat')];
      if(slots().length!==4)throw Error('Expected four chords');
      let kept=0;
      for(const chord of [0,1,2,3,0,-1]){
        j.playing=chord>=0;
        j.pos.chord=Math.max(0,chord);
        const next=j.playing?j.nextChange(chord):-1;
        const prev=slots().map(el=>el.firstChild?null:el);
        j.paintRail();
        slots().forEach((el,i)=>{
          if(!!el.querySelector('.ivb')!==(i===chord) ||
             !!el.querySelector('.ivj-next')!==(i===next))throw Error('Incorrect beat at '+i);
          if(prev[i]===el && !el.firstChild)kept++;
        });
      }
      if(!baseline && !kept)throw Error('Inactive slots replaced');
      out.kept=kept;

      // Exercise selection through the real board, including a stale index.
      let scene;
      const update=j.board.update;
      j.board.update=function(data){scene=data;return update.call(this,data)};
      j.renderBoard();
      j.board.update=update;
      const names=()=>[...j.board.el.querySelectorAll('.udf-sname text')];
      const fills=()=>names().map(n=>getComputedStyle(n).fill);
      const initial=fills();
      if(initial.length!==6 || new Set(initial).size!==1)throw Error('Initial string ink');
      out.ink=[];
      for(const indices of [[1],[0,3],[9],[]]){
        j.board.update({...scene,isolate:new Set(indices)});
        const colors=fills(), active=indices.some(i=>i<colors.length);
        out.ink.push([colors[0],colors[1],colors[2]]);
        if(active && colors[0]===colors[1] || !active && colors.join()!==initial.join())throw Error('Incorrect ink '+colors);
        if(!baseline && !!j.board.el.querySelector('.udf-g-names.has-iso')!==active)throw Error('Stale isolation');
      }
      out.strings=initial.length;
      return out;
    },process.argv.includes('--baseline')));
  }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
