// Run from checkout root with a fresh directory. Only the intercepted responses
// for this disposable browser session change. Pin the existing marker radius.
const {run,settle,refresh,checkLight,hash}=require('./probe.cjs');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const gesture=hash(readFileSync('gesture.js'));

function variant(jam,room){
  return async p=>{
    await p.route(jam?'**/index.html*':'**/gesture.js*',async route=>{
      const response=await route.fetch();
      let body=await response.text();
      function change(anchor,after){
        assert.equal(body.split(anchor).length,2,anchor);
        body=body.replace(anchor,after);
      }
      if(jam && room){
        change('this._ss=Math.max(22,Math.min(44,c,d))','this._ss=o?29:Math.max(22,Math.min(44,c,d))');
        change('Math.min(q.rMax,15*Math.pow','Math.min(D===29?10:q.rMax,15*Math.pow');
      }
      if(!jam){
        assert.equal(hash(body),gesture);
        change('if (semi !== p.semi)', 'window.study.semi=semi; if (semi !== p.semi)');
        // Scale the visual curve alone. Keep the finger-to-pitch mapping.
        if(room) change('v = maxV * (1 - Math.exp(-d / maxV))','v = 0.5 * maxV * (1 - Math.exp(-d / maxV))');
      }
      await route.fulfill({response,body});
    });
  };
}

async function measure(p,jam){
  return p.evaluate(jam=>{
    const s=study.board,b=s.host.getBoundingClientRect();
    const clip={x:Math.floor(b.left),y:Math.floor(b.top),width:Math.ceil(b.right)-Math.floor(b.left),
      height:Math.ceil(b.bottom)-Math.floor(b.top)};
    const marks=s.marks.map(k=>{
      const r=k.shapeEl.getBoundingClientRect();
      const x=r.left+r.width/2,y=r.top+r.height/2;
      const edges=[k.shapeEl,...k.el.querySelectorAll('.udf-n-ring > *')].map(el=>{
        const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
        const pad=style.stroke==='none'?0:parseFloat(style.strokeWidth)/2;
        return [rect.top-pad,rect.bottom+pad];
      });
      return {id:k.id,label:k.el.dataset.label,role:k.el.className.baseVal.replace(/\s+fo-lit/g,''),
        x,y,w:r.width,h:r.height,rings:edges.length-1,top:Math.min(...edges.map(e=>e[0])),bottom:Math.max(...edges.map(e=>e[1]))};
    }).filter(k=>k.x>b.left && k.x<b.right);
    const pairs=[];
    for(const a of marks)for(const z of marks){
      if(Math.abs(a.x-z.x)<.5 && z.y>a.y && z.y-a.y<50)
        pairs.push({upper:a.id,lower:z.id,clearance:z.top-a.bottom});
    }
    pairs.sort((a,b)=>a.clearance-b.clearance);
    const target=marks.find(k=>k.id===(jam?'3:5':'4:1'));
    const gap=pairs.find(k=>jam?k.upper==='3:5'&&k.lower==='2:5':k.upper==='5:1'&&k.lower==='4:1');
    return {clip,marks,target,gap,tightest:pairs[0],frame:study.frames.at(-1),
      cue:s.svg.querySelector('.fw-bend-cue')?.textContent,semi:study.semi};
  },jam);
}

run(async(open,save)=>{
  const cases=[];
  for(const jam of [true,false])for(const theme of ['light','dark']){
    for(const choice of ['current','room']){
      const room=choice==='room',scene=jam?'write':'bend';
      const p=await open({jam,theme,beforeLoad:variant(jam,room)});
      if(jam){
        if(room)await p.addStyleTag({content:`
          .iv-jam .ivj-insp, .iv-jam .ivj-insp .ivs-palette {row-gap:2px!important}
          .iv-jam .iv-jam-rail .iv-jam-bar button {padding-block:2px 8px!important}
        `});
        await p.click('[data-k="jam-mode:write"]');
      }
      await settle(p);
      await p.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||a.effect.getTiming().iterations===Infinity));
      await refresh(p);
      const initial=await measure(p,jam);
      const {x,y}=initial.target;
      let quarter;
      if(!jam){
        await p.mouse.move(x,y);
        await p.mouse.down();
        await p.waitForFunction(()=>study.strikes.length && study.board.hand?.kind==='armed');
        for(const dy of [16,36]){
          await p.mouse.move(x,y-dy);
          await p.waitForFunction(()=>study.board.svg.querySelector('.fw-bend-str'));
          await settle(p);
          if(dy===16)quarter=await measure(p,jam);
        }
      }
      const data=await measure(p,jam);
      const file=scene+'-'+theme+'-'+choice+'.png';
      const clip=jam?data.clip:{...data.clip,width:384,height:160};
      const sha256=save(file,await p.screenshot({clip}));
      if(jam){
        save('full-'+file,await p.screenshot());
        data.fit=await p.evaluate(()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          const main=rect('.iv-main');
          return {title:rect('.iv-jam .ivj-toprow').top-main.top,
            chords:main.bottom-rect('.iv-jam .ivj-insp .ivs-chords').bottom};
        });
        console.log(data.fit);
        assert(data.fit.title>=0 && data.fit.chords>=0);
      }
      console.log(file,data.clip,data.gap,data.tightest,data.semi,data.cue);
      assert(checkLight(data.frame));
      if(!jam){
        assert.equal(quarter.cue,'¼↑');
        assert.equal(data.cue,'½↑');
        assert(data.target.y<quarter.target.y && quarter.target.y<y);
        assert(data.frame.notes.some(n=>n.id==='4:1' && n.I>0));
        await p.mouse.up();
        await p.mouse.move(0,0);
        await p.waitForFunction(()=>!study.board.svg.querySelector('.fw-spring,.fw-bend-str,.fw-bend-cue'));
        await settle(p);
        assert(Math.abs((await measure(p,jam)).target.y-y)<.5);
      }
      if(room){
        const prev=cases.at(-1);
        const roles=items=>items.map(({id,label,role,rings})=>[id,label,role,rings]);
        assert.deepEqual(roles(data.marks),roles(prev.marks));
        data.marks.forEach(({w,h},i)=>{
          assert(Math.abs(w-prev.marks[i].w)<.01 && Math.abs(h-prev.marks[i].h)<.01);
        });
        assert.equal(data.semi,prev.semi);
        assert.equal(quarter?.semi,prev.quarterSemi);
        assert(data.gap.clearance>2 && data.tightest.clearance>1);
      }
      cases.push({scene,theme,choice,file,sha256,gesture,quarterSemi:quarter?.semi,quarterGap:quarter?.gap,...data});
      await p.close();
    }
  }
  return cases;
}).catch(e=>{console.error(e);process.exitCode=1;});
