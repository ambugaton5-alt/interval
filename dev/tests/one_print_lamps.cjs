// node dev/tests/one_print_lamps.cjs [--before | --save] [--root path-to-built-app]
// The production renderer selects six lamps for sixteen independently struck faces.
// Pin the note clock and measure the switch without changing the selection rule.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {PNG} = require('pngjs');
const {run, open, root, settle} = require('../render/truth/set-1121/afterlight/session.cjs');
const dir = process.argv.includes('--root') ? path.resolve(process.argv[process.argv.indexOf('--root')+1]) : root;
const out = path.join(root,'dev/design/one-print/lamps/polish');
const baseline = process.argv.includes('--before');
assert(!baseline || !process.argv.includes('--save'),'The original plates are frozen');
const files = ['index.html','folio-lit.js','folio-studio.js'];
const inputs = () => Object.fromEntries(files.map(file=>[file,createHash('sha256')
  .update(fs.readFileSync(path.join(dir,file))).digest('hex').slice(0,12)]));
const size = [1366,768], dpr = 2;
const six = '2:5', seven = '1:10'; // G3 at two positions.
const images = {};
const report = {inputs:inputs(),viewport:size,dpr,tier:'high',pair:[six,seven],rooms:{}};

function delta(first,second,save) {
  const a=PNG.sync.read(first), b=PNG.sync.read(second);
  assert.deepEqual([a.width,a.height],[b.width,b.height]);
  let changed=0,above8=0,peak=0,at=null;
  const map=save && new PNG({width:a.width,height:a.height});
  for(let i=0;i<a.data.length;i+=4){
    let max=0;
    for(let c=0;c<3;c++){
      const v=Math.abs(a.data[i+c]-b.data[i+c]);
      max=Math.max(max,v);
      if(map)map.data[i+c]=Math.min(255,v*8);
    }
    if(map)map.data[i+3]=255;
    if(max)changed++;
    if(max>8)above8++;
    if(max>peak){peak=max;at=[(i/4)%a.width,Math.floor(i/4/a.width)];}
  }
  if(map)images[save]=PNG.sync.write(map);
  return {changed,above8,peak,at};
}

async function prepare(p) {
  await p.click('[data-k="jam-mode:write"]');
  await settle(p);
  await p.evaluate(()=>{
    const jam=document.querySelector('.iv-jam').__jam;
    jam.st.system='neck';
    jam.renderGuide();
    jam.renderBoard(true);
  });
  await settle(p);
  await p.evaluate(()=>study.board.host.__udf.fitRange({from:0,to:12,wires:true},{animate:false}));
  await settle(p);
  return p.evaluate(([six,seven])=>{
    const s=study.board, lights=s.lights;
    const marks=s.marks.filter(k=>k.glass && s.clay.selected.has(k));
    const ids=marks.map(k=>k.id).filter(id=>id!==six && id!==seven).slice(0,14);
    ids.splice(5,0,six,seven);
    const box=s.host.getBoundingClientRect(),r=s.area.getBoundingClientRect();
    const stops=marks.map(k=>({id:k.id,midi:s.pitchOf(k.id),x:k.x+r.x-box.x,y:k.y+r.y-box.y,r:k.M}));
    study.start=(gap,count=16)=>{
      study.ms=-1;
      const origin=study.origin=performance.now();
      const notes=ids.slice(0,count);
      s.strike(notes,{tap:true,starts:notes.map((_,i)=>origin+gap*i),dur:.6,tau:.72,amp:.9});
      if(!gap)notes.forEach((id,i)=>s.amp.set(id, i<5 ? .9 : i<7 ? .7 : .35));
    };
    study.sample=async({ms,amp,paper,levels})=>{
      study.ms=ms;
      if(amp)s.amp.set(seven,amp);
      if(levels)levels.forEach((v,i)=>s.amp.set(ids[i],v));
      s.schedule(false);
      for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);
      const {lamps,painted}=study.frames.at(-1);
      const faces=s.faces.map(a=>a.k.id);
      const gains=study.top.map(a=>{
        const v=s.voices.get(a.k);
        if(!v || v.lift!==a.lift)throw Error('Spill detached from face');
        return [a.k.id,a.I/v.I];
      });
      const pose=marks.map(k=>{
        const o=s.marks.indexOf(k)*10, live=s.livePrev, pos=s.clay.positions.get(k);
        const voice=s.voices.get(k), z=voice?.lift || 0;
        const coverage=s.gctx.getImageData(Math.round(pos.x*s.dpr)-2,Math.round(pos.y*s.dpr)-2,5,5).data;
        if(s.clay.active.get(k)!==voice || pos.x!==live[o] || pos.y!==live[o+1] ||
          Math.abs(k.x-.38*z-pos.x)>.001 || Math.abs(k.y-1.25*z-pos.y)>.001 ||
          Math.abs(pos.radius-k.M)>.001 || live[o+5]<.99 ||
          !coverage.every((v,index)=>index%4!==3 || (voice?.I>0 ? v>240 : v===0)))
          throw Error('Face and shadow registration failed on '+k.id+' at '+ms);
        if(voice?.I){
          const t=(study.origin+ms-s.t0.get(k.id))/1000;
          const expected=s.amp.get(k.id)*Math.min(1,t/.012)*(Math.exp(-t/.72)+.6*Math.exp(-t/.08));
          if(Math.abs(voice.I-expected)>.00001)throw Error('Changed attack '+k.id);
        }
        return [z,live[o+4],voice?.I || 0];
      });
      return {lamps,painted,faces,pose,gains,beam:!!s.study,ink:s.inkKey===study.ink,
        paper:paper && s.under.toDataURL().split(',')[1]};
    };
    s.lights=function(){return study.top=lights.call(this,study.origin+study.ms)};
    study.ink=s.inkKey;
    study.start(0);
    return {stops,ids,board:[box.width,box.height],paper:[s.cw,s.ch],quality:IntervalQuality.tier('visual')};
  },[six,seven]);
}

async function compare(p,theme){
  const scene=await prepare(p), {ids,stops,board}=scene;
  assert.equal(scene.quality,'high');
  assert.equal(new Set(ids).size,16);
  assert.equal(stops.length,21);
  for(const id of [six,seven])assert.equal(stops.find(k=>k.id===id).midi,55);
  for(const k of stops)assert(k.x>k.r && k.x<board[0]-k.r && k.y>k.r && k.y<board[1]-k.r,JSON.stringify({board,k}));
  const shot=()=>p.locator('.iv-jam-neck .udf-board:visible').first().screenshot();
  let rest;
  let count=16;
  async function sample(ms,gap=0,amp,levels){
    const f=await p.evaluate(a=>study.sample(a),{ms,amp,paper:!!amp && ms===180,levels});
    rest ||= f.pose;
    const active=[];
    for(const [i,k] of stops.entries()){
      const [z,h,power]=f.pose[i], j=ids.indexOf(k.id), age=ms-gap*j;
      const sounding=j>=0 && j<count && age>0 && ms<6500;
      if(sounding)active.push(k.id);
      assert.equal(power>0,sounding,k.id+' at '+ms);
      assert(Math.abs(h-rest[i][1]-z)<.0001,'Caster height '+k.id);
      if(!sounding || age>=780)assert.equal(z,0);
      else if(age>=36 && age<=600)assert.equal(z,-.6);
      else assert(z<0 && z>=-.6);
    }
    assert.deepEqual([...f.painted].sort(),active.sort());
    assert.deepEqual([...f.faces].sort(),active);
    assert.equal(f.lamps.length,Math.min(active.length,6));
    assert.equal(new Set(f.lamps).size,f.lamps.length);
    assert.deepEqual(f.gains.map(([id])=>id),f.lamps);
    assert(f.gains.every(([,g])=>g>=0 && g<=1.000001));
    assert(f.lamps.every(id=>active.includes(id)));
    assert(f.ink && !f.beam);
    return f;
  }
  await sample(-1);
  const quiet=await shot();
  // Move by exactly the same amount without overtaking the other G.
  const control=await sample(180,0,.6997), lower=await shot();
  const a=await sample(180,0,.6999), before=await shot();
  const b=await sample(180,0,.7001), after=await shot();
  const c=await sample(180,0,.6999);
  const sorted=values=>[...values].sort();
  assert.deepEqual(sorted(a.lamps),sorted(ids.slice(0,6)));
  assert.deepEqual(sorted(control.lamps),sorted(a.lamps));
  assert(control.paper===a.paper,'Seventh face changed paper without crossing');
  assert.deepEqual(sorted(b.lamps),sorted([...ids.slice(0,5),baseline?seven:six]));
  assert(a.paper===c.paper,'Repeated paper changed');
  assert.deepEqual(c.pose,a.pose);
  const repeat=delta(before,await shot());
  console.log(theme,'repeat',repeat);
  assert.equal(repeat.changed,0,'Repeat drift');
  for(const [i,k] of stops.entries()){
    assert.deepEqual(a.pose[i].slice(0,2),b.pose[i].slice(0,2));
    if(k.id!==seven)assert.equal(a.pose[i][2],b.pose[i][2]);
  }
  const i=stops.findIndex(k=>k.id===seven);
  const crossover={six:a.lamps,seven:b.lamps,powerChange:b.pose[i][2]-a.pose[i][2],
    sameRank:delta(lower,before),
    visible:delta(before,after,theme+'-delta.png'),
    paper:delta(Buffer.from(a.paper,'base64'),Buffer.from(b.paper,'base64'))};
  images[theme+'-six.png']=before;
  images[theme+'-seven.png']=after;
  const handoff=[];
  if(baseline)assert(crossover.visible.peak>100);
  else{
    assert.equal(crossover.paper.changed,0);
    assert(crossover.visible.peak<=2);
    assert(a.gains.every(([,g])=>g===1) && b.gains.every(([,g])=>g===1));
    // Two stops exchange a single projection. Check both directions, the
    // exact switch, the first frame after it, and an interrupted withdrawal.
    for(const [at,amp,from,to] of [[200,1,six,seven],[360,.35,seven,six]]){
      let beforeSwitch;
      for(const ms of [0,12,24,36,47.99,48,48.01,60,72,84,96,120]){
        const f=await sample(at+ms,0,amp);
        const moving=f.gains.filter(([id])=>id===six || id===seven);
        assert.equal(moving.length,1);
        const [[id,gain]]=moving;
        assert.equal(id,ms<48 ? from : to);
        const u=Math.min(1,Math.abs(ms-48)/48);
        assert(Math.abs(gain-u*u*(3-2*u))<.00001,'Handoff at '+(at+ms));
        assert(f.gains.every(([k,g])=>k===id || g===1));
        handoff.push({ms:at+ms,id,gain:+gain.toFixed(6)});
        if(at===200 && ms<=96 && ms%24===0)images[theme+'-step-'+ms+'.png']=await shot();
        if(ms===47.99)beforeSwitch=await shot();
        if(ms===48.01){
          const jump=delta(beforeSwitch,await shot());
          assert(jump.peak<=2,'Visible jump at lamp transfer '+JSON.stringify(jump));
          handoff.at(-1).visible=jump;
        }
      }
      if(at===200){
        // The A string now has the sixth lamp. Repeat the near tie in reverse.
        const hi=await sample(330,0,.7001), frame=await shot();
        const lo=await sample(330,0,.6999);
        assert.deepEqual(hi.gains,lo.gains);
        assert.equal(new Map(lo.gains).get(seven),1);
        crossover.reverse=delta(frame,await shot());
        assert(crossover.reverse.peak<=2);
      }
    }
    for(const [ms,amp,gain] of [[500,1,1],[524,.35,.5],[548,.35,1]]){
      const f=await sample(ms,0,amp);
      assert(Math.abs(new Map(f.gains).get(six)-gain)<.00001,'Reversal at '+ms);
      handoff.push({ms,id:six,gain});
    }
  }
  await sample(780);
  await sample(6500);
  const heldReturn=delta(quiet,await shot());
  console.log(theme,'held return',heldReturn);
  assert.equal(heldReturn.changed,0,'Held return drift');
  await p.evaluate(()=>study.start(14));
  const stagger=[];
  for(const ms of [6,76,90,118,216,250,600,690,810,990,6500]){
    const f=await sample(ms,14);
    stagger.push({ms,lamps:f.lamps,faces:f.faces.length,seated:f.pose.filter(([z])=>z===-.6).length});
  }
  const strumReturn=delta(quiet,await shot());
  console.log(theme,'strum return',strumReturn);
  assert.equal(strumReturn.changed,0,'Strum return drift');
  const sameLevel=[];
  if(!baseline)for(count of [6,7,16]){
    await p.evaluate(n=>study.start(0,n),count);
    const levels=Array(count).fill(.7);
    const first=await sample(36,0,null,levels);
    const held=await sample(180);
    assert.deepEqual(held.gains,first.gains);
    assert(first.gains.every(([,g])=>g===1));
    sameLevel.push({count,lamps:first.lamps});
    if(count===16){
      // Replace the whole first six. A subset must still light the paper.
      levels.fill(1,10);
      for(let ms=200;ms<=392;ms+=12){
        const f=await sample(ms,0,null,levels);
        assert(f.gains.reduce((sum,[,g])=>sum+g,0)>=2.99,'Blackout at '+ms);
        if(ms===392)assert.deepEqual(sorted(f.lamps),sorted(ids.slice(10)));
      }
    }
    await sample(780);
    await sample(6500);
    assert.equal(delta(quiet,await shot()).changed,0,'Equal chord return drift');
  }
  return {scene,crossover,stagger,handoff,sameLevel,repeat,heldReturn,strumReturn};
}

run(dir,async(browser,base)=>{
  report.chrome=browser.version();
  for(const theme of ['light','dark']){
    const p=await open(browser,base,theme,'',{size,dpr,tier:'high'});
    try{
      const r=report.rooms[theme]=await compare(p,theme);
      assert.deepEqual(p.issues,[]);
      console.log(theme,r.crossover,'16 faces registered, 14 ms spacing');
    }finally{await p.close();}
  }
  assert.deepEqual(inputs(),report.inputs,'Build changed during capture');
  if(process.argv.includes('--save')){
    fs.mkdirSync(out,{recursive:true});
    for(const [name,image] of Object.entries(images))fs.writeFileSync(path.join(out,name),image);
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  }
},{args:['--disable-gpu-rasterization','--disable-lcd-text']}).catch(error=>{console.error(error);process.exitCode=1});
