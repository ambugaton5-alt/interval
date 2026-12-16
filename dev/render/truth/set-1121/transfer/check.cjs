const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
function images({png,sample,disk}){
  for(const room of ['light','dark']){
    const last=png('frames/evening-'+room+'-duet'),duet=png('frames/transfer-'+room+'-duet');
    const delta=(x,y)=>sample(duet,x,y,7).map((c,i)=>c-sample(last,x,y,7)[i]);
    const green=delta(784,240),blue=delta(1016,240),centre=delta(900,240);
    console.log(room,'E left, right, centre RGB changes',green,blue,centre);
    assert(green[1]>green[0]&&blue[2]>blue[0]&&Math.max(...centre.map(Math.abs))<=1);
    const silent=png('frames/transfer-'+room+'-rest');
    assert(Math.abs(disk(duet,900,240,75)-disk(silent,900,240,75))<.005);
    for(const kind of ['pc','phone']){
      const get=(mode,t)=>png('paired/'+mode+'/'+room+'-'+kind+'-'+t);
      const active=get('transfer',180),old=get('evening',180);
      const edge=(x,y,r)=>sample(active,x,y,r).map((v,i)=>v-sample(old,x,y,r)[i]);
      const near=edge(302,245,4),far=edge(302,276,4),letter=edge(302,262,4);
      console.log(room,kind,'G near, far, engraving',near,far,letter);
      assert(near[1]>5&&near[1]>near[0]&&Math.abs(far[1])<=1&&Math.abs(letter[1])<=1);
      const rest=get('transfer',-1),release=get('transfer',6500),prior=get('evening',-1);
      for(const frame of [release,prior]){
        let sum=0;
        for(let i=0;i<frame.data.length;i++)sum+=Math.abs(frame.data[i]-rest.data[i]);
        assert(kind==='pc'?sum/(rest.width*rest.height*3)<.003:sum===0);
      }
    }
  }
  // Exercise the actual phone visibility helper with and without an intervening piece.
  const code=fs.readFileSync(path.join(__dirname,'visibility.js'),'utf8');
  const phone=new Function('window','marks','lamps','active1121','s','was',code+'\nreturn sight1121(marks[0],95,24,0)');
  const mark=x=>({x,y:24,M:13,glass:true,fill:true});
  const receiver=mark(95),source=mark(35),blocker=mark(65);
  const mask=marks=>phone({eligible1121:()=>true},marks,[{k:source,lift:2.35}],new Map(),{unit:1},null);
  assert.equal(mask([receiver,source]),1);
  assert.equal(mask([receiver,source,blocker]),0);
}
async function motion({p,readCanvas,sample,choose}){
  assert.equal(await p.locator('#duet').getAttribute('aria-pressed'),'true');
  await p.locator('#spacing').evaluate(el=>{el.value='29';el.dispatchEvent(new Event('input'))});
  const tight=await readCanvas();
  assert.deepEqual(await p.evaluate(()=>s.faces.map(f=>f.k.label)),['G','B♭']);
  fs.writeFileSync(path.join(__dirname,'frames','tight.png'),require('pngjs').PNG.sync.write(tight));
  await p.click('#reset');
  // Hold the ivory receiver and camera still. Move the jade source and
  // insert a full-height red piece. Subtract a matched nonemitting lift.
  async function frame(x,block,I){
    await p.evaluate(({x,block,I})=>{
      marks[0].x=block?65:-40; marks[1].x=x; marks[2].x=95; marks[3].x=141;
      prepare(); s.noteStops=2.25;s.keySide=-1;
      s.faces=[{k:marks[1],I,lift:2.35}];
      window.trace1121(s);
    },{x,block,I});
    return sample(await readCanvas(),833,240,6);
  }
  const results=[];
  for(const [x,block] of [[66,false],[35,false],[35,true]]){
    const base=await frame(x,block,0),lit=await frame(x,block,.82);
    results.push(lit.map((v,i)=>v-base[i]));
  }
  console.log('Green transfer near, far, blocked',results);
  assert(results[0][1]>results[1][1]&&results[1][1]>results[2][1]);
  await p.click('#reset');
}
module.exports={images,motion};
