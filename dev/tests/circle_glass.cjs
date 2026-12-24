// Local Chrome, disposable profiles and muted playback. Run with node --test.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');
const C = require('../src/fretboard/circle.js');

test('The mode, spelling and home chord agree in all 84 positions',()=>{
  const naturals = [0,2,4,5,7,9,11];
  for (const {idx} of C.FIFTHS) {
    const family = C.keyholeChords(idx);
    const chords = [...family.outer,...family.middle,...family.inner];
    for (const {slot,quality} of C.BRIGHTNESS_ORDER) {
      const home = C.modeAtPin(idx,slot);
      assert.equal(home.tonicName,chords[slot].symbol.replace(/[m°]$/,''));
      assert.equal((naturals[home.tonicSp.letter]+home.tonicSp.acc+12)%12,home.tonicPc);
      const token = quality==='maj'?'I':quality==='min'?'i':'i°';
      assert.equal(C.parseRomanToken(token,idx,slot).symbol,chords[slot].symbol);
    }
  }
});

async function setup(t,fast) {
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  t.after(()=>server.kill());
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio',...(fast?['--disable-webgl']:[])]});
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:412,height:749},isMobile:true,hasTouch:true,
    deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:fast?'reduce':'no-preference'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  t.after(()=>assert.deepEqual(errors,[]));
  p.setDefaultTimeout(10000);
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/fretboard/keys');
  const circle=p.locator('.iv-cf:visible').first();
  const lens=circle.locator('.iv-cf-lens');
  await lens.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  return {p,circle,lens,step:d=>circle.locator('[data-cf-step="'+d+'"]')};
}

test('The clear centre magnifies real content. The lens crosses the top and settles on the latest turn',async t=>{
  const {p,circle,lens,step}=await setup(t,false);
  assert.equal(await lens.getAttribute('data-home'),'C');
  assert.equal(await lens.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
  // The upper edge projects just beyond the footprint. Measure the first
  // solid part of the rim, ignoring the faint shadow, in base radii.
  const reach=await lens.locator('canvas').evaluate(canvas=>{
    const {width,height}=canvas;
    const column=canvas.getContext('2d').getImageData(width/2,0,1,height/2).data;
    const scale=canvas.getBoundingClientRect().height/canvas.parentElement.getBoundingClientRect().width;
    for(let y=0;y<height/2;y++) {
      if(column[4*y+3]>48) return scale*(1-(2*y+1)/height);
    }
    return 0;
  });
  t.diagnostic('upper edge in base radii '+reach.toFixed(3));
  assert.ok(reach>1.03 && reach<1.16,'glass should keep a low, visible side wall');
  // Put a pair of rulings immediately below the lens. Measure centre-to-centre
  // spacing with and without the optical map, keeping the rim in both shots.
  await lens.evaluate(n=>{
    const pattern=document.createElement('div');
    pattern.id='rulings';
    pattern.style.cssText='position:absolute;pointer-events:none;aspect-ratio:1;background:linear-gradient(90deg,white 27%,black 27% 33%,white 33% 67%,black 67% 73%,white 73%);';
    Object.assign(pattern.style,{left:n.style.left,top:n.style.top,width:n.style.width,zIndex:getComputedStyle(n).zIndex});
    n.before(pattern);
  });
  const spacing=async()=>{
    const {data,width,height}=PNG.sync.read(await lens.screenshot());
    const mid=[];
    for(let x=Math.ceil(width*.19); x<width*.81; x++){
      const black=255-data[4*(Math.floor(height/2)*width+x)];
      if(black>146)mid.push([x,black]);
    }
    function centre(points) {
      return points.reduce((s,[x,w])=>s+x*w,0)/points.reduce((s,[,w])=>s+w,0);
    }
    return centre(mid.filter(([x])=>x>width/2))-centre(mid.filter(([x])=>x<width/2));
  };
  const optical=await spacing();
  await lens.locator('canvas').evaluate(n=>n.style.backdropFilter='none');
  const direct=await spacing();
  t.diagnostic('ruling spacing in screen pixels '+direct.toFixed(2)+' → '+optical.toFixed(2));
  assert.ok(optical/direct>1.045 && optical/direct<1.20);
  await lens.locator('canvas').evaluate(n=>{n.style.removeProperty('backdrop-filter');document.getElementById('rulings').remove()});
  await step(-1).tap();
  await p.waitForFunction(()=>parseFloat(document.querySelector('.iv-cf-lens').style.left)<33);
  await step(1).tap();
  await step(1).tap();
  await p.waitForTimeout(750);
  assert.equal(await lens.getAttribute('data-home'),'G');
  assert.equal(await circle.locator('.iv-cf-arrival').count(),1);
  assert.equal(await circle.locator('.iv-cf-shared').count(),6);
  assert.equal(await circle.locator('.iv-cf-in').innerText(),'F♯');
  assert.equal(await circle.locator('.iv-cf-previous').textContent(),'F');
  assert.ok(await circle.locator('.iv-cf-previous').evaluate(n=>Number(getComputedStyle(n).fillOpacity)<.7));
  assert.equal(await circle.locator('.iv-cf-depart').evaluate(n=>getComputedStyle(n).opacity),'0');
  const target=await circle.locator('.is-tonic').boundingBox();
  const box=await lens.boundingBox();
  assert.ok(Math.abs(target.x+target.width/2-box.x-box.width/2)<2);
  assert.ok(Math.abs(target.y+target.height/2-box.y-box.height/2)<5);
  await p.evaluate(()=>interval.context.setPrefs({theme:'dark',motion:'reduce'}));
  await step(-1).tap();
  assert.equal(await lens.getAttribute('data-home'),'C');
  assert.equal(await p.locator('#iv-cf-optics').count(),1);
});


test('All six common tones and the arriving stroke stay clear of the glass in each ring', {timeout:60000}, async t=>{
  const {p,circle,step}=await setup(t,true);
  // Use reduced motion and the real touch targets. Check the rendered sizes,
  // including the dot radius, in CSS pixels rather than SVG units.
  await p.evaluate(()=>interval.context.setPrefs({sound:false}));
  let closest=Infinity;
  for (const {slot} of C.BRIGHTNESS_ORDER) {
    await circle.locator('[data-cf-pin="'+slot+'"]').evaluate(n=>n.click());
    for (const dir of [1,-1]) {
      for (let i=0; i<12; i++) {
        await step(dir).tap();
        const key=(dir*(i+1)+12)%12;
        const kh=C.keyholeChords(key);
        const home=[...kh.outer,...kh.middle,...kh.inner][slot].symbol;
        const state=await circle.evaluate(el=>{
          const lens=el.querySelector('.iv-cf-lens');
          const r=lens.getBoundingClientRect();
          const gap=(x,y)=>Math.hypot(x-r.x-r.width/2,y-r.y-r.height/2)-r.width/2;
          const gaps=Array.from(el.querySelectorAll('.iv-cf-shared'),dot=>{
            const b=dot.getBoundingClientRect();
            return gap(b.x+b.width/2,b.y+b.height/2)-b.width/2;
          });
          const arc=el.querySelector('.iv-cf-arrival');
          const style=getComputedStyle(arc),length=arc.getTotalLength(),matrix=arc.getScreenCTM();
          const edge=Array.from({length:9},(_,j)=>{
            const pt=arc.getPointAtLength(j*length/8).matrixTransform(matrix);
            return gap(pt.x,pt.y)-parseFloat(style.strokeWidth)*Math.hypot(matrix.a,matrix.b)/2;
          });
          return {home:lens.dataset.home,gaps,length,edge:Math.min(...edge),
            visible:style.stroke!=='none' && +style.opacity>0 && +style.strokeOpacity>0 && style.visibility==='visible'};
        });
        assert.equal(state.home,home);
        assert.equal(state.gaps.length,6);
        closest=Math.min(closest,...state.gaps);
        const where=home+' ('+(dir===1?'clockwise':'counterclockwise')+')';
        assert.ok(Math.min(...state.gaps)>1,where+' dot clearance '+Math.min(...state.gaps));
        assert.ok(state.visible && state.length>11 && state.edge>0,where+' arrival '+JSON.stringify(state));
      }
    }
  }
  t.diagnostic('Closest common tone to glass '+closest.toFixed(2)+' CSS pixels');
});

test('Only an animated turn carries a quiet glass contact. The final stroke follows the latest turn', {timeout:40000}, async t=>{
  const {p,circle,lens,step}=await setup(t,false);
  // Capture the same score the app actually schedules. A second sound event
  // would disturb the musicians' pitch and step callbacks.
  await circle.evaluate(el=>{
    const audio=interval.api.audio,play=audio.playScore;
    window.turns=[];
    audio.playScore=function(score,options) {
      const stroke=el.querySelector('.iv-cf-arrival');
      const cue=score[0]?.speech;
      const hit={midis:score.flatMap(n=>n.midis||[n.midi]),cues:score.filter(n=>n.speech).length,
        contact:cue instanceof AudioBuffer,empty:stroke?.getAttribute('d')===''};
      if (hit.contact) {
        const samples=cue.getChannelData(0);
        hit.peak=samples.reduce((a,v)=>Math.max(a,Math.abs(v)),0);
        hit.first=samples.findIndex(v=>Math.abs(v)>.00001)/cue.sampleRate;
        hit.duration=cue.duration;
      }
      if (hit.empty) {
        const start=performance.now();
        const observer=new MutationObserver(()=>{
          if (!stroke.getAttribute('d')) return;
          hit.arrival=performance.now()-start;
          observer.disconnect();
        });
        observer.observe(stroke,{attributes:true,attributeFilter:['d']});
      }
      turns.push(hit);
      return play.call(this,score,options);
    };
  });
  await step(1).tap();
  const last=()=>p.evaluate(()=>turns.at(-1));
  const turn=await last();
  assert.deepEqual(turn.midis,[65,66]);
  assert.ok(turn.contact && turn.cues===1,'F should carry a single glass contact');
  assert.ok(turn.peak>0 && turn.peak<.1 && turn.first>0 && turn.duration<1,JSON.stringify(turn));
  assert.ok(turn.empty,'the arrival should wait for the lens');
  await p.waitForFunction(()=>turns[0].arrival>0,null,{timeout:2500});
  const delay=(await last()).arrival;
  t.diagnostic('contact starts '+Math.round(turn.first*1000)+' ms into the score, ink draws after '+Math.round(delay)+' ms');
  const arc=circle.locator('.iv-cf-arrival');
  const length=()=>arc.evaluate(n=>n.getTotalLength());
  assert.ok(await length()>11);
  await p.waitForFunction(()=>document.querySelector('.iv-cf-depart') && getComputedStyle(document.querySelector('.iv-cf-depart')).opacity==='0',null,{timeout:2500});
  const wedge=i=>circle.locator('[data-cf-idx="'+i+'"][data-cf-ring="outer"]');
  await wedge(1).tap();
  assert.deepEqual((await last()).midis,[67,71,62]);
  assert.equal((await last()).cues,0);
  await circle.locator('[data-cf-lock="1"]').tap();
  await wedge(0).tap();
  assert.deepEqual((await last()).midis,[60,64,67]);
  assert.equal((await last()).cues,0);
  assert.equal(await lens.getAttribute('data-home'),'G');
  await circle.locator('[data-cf-lock="0"]').tap();
  // Interrupt a pending clockwise stroke with a counterclockwise step.
  // The old completion must never overwrite the final stationary impression.
  await circle.evaluate(async el=>{
    el.querySelector('[data-cf-step="1"]').click();
    await new Promise(resolve=>requestAnimationFrame(resolve));
    el.querySelector('[data-cf-step="-1"]').click();
  });
  await p.waitForFunction(()=>document.querySelector('.iv-cf-arrival')?.getAttribute('d'),null,{timeout:2500});
  assert.equal(await lens.getAttribute('data-home'),'G');
  assert.equal(await circle.locator('.iv-cf-in').innerText(),'C');
  // The second turn restores C at twelve o'clock. The interrupted C sharp
  // would sit at a different angle and on an entirely different ring.
  const end=await arc.evaluate(n=>{
    const {x,y}=n.getPointAtLength(n.getTotalLength()/2);
    return {x,y};
  });
  assert.ok(Math.abs(end.x-180)<1 && end.y<72);
  await p.emulateMedia({reducedMotion:'reduce'});
  await step(-1).tap();
  assert.equal(await lens.getAttribute('data-home'),'C');
  assert.equal((await last()).cues,0);
  assert.equal((await last()).empty,false);
  assert.ok(await length()>11);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>interval.context.setPrefs({sound:false}));
  await step(1).tap();
  assert.equal(await lens.getAttribute('data-home'),'G');
  assert.equal((await last()).cues,0);
});

test('A radial pull changes home. Sketch taps and the score move only the ink',async t=>{
  const {p,circle,lens}=await setup(t,true);
  const board=circle.locator('svg.iv-cf-wheel');
  const box=await board.boundingBox();
  const point=(i,r)=>[box.x+box.width*(.5+r/360*Math.sin(i*Math.PI/6)),box.y+box.height*(.5-r/360*Math.cos(i*Math.PI/6))];
  await p.mouse.move(...point(0,128));
  await p.mouse.down();
  await p.mouse.move(...point(0,92),{steps:6});
  await p.mouse.up();
  assert.equal(await lens.getAttribute('data-home'),'Am');
  await circle.locator('[data-cf-pin="3"]').evaluate(n=>n.click());
  assert.equal(await lens.getAttribute('data-home'),'Dm');
  assert.equal(await circle.locator('text.is-tonic').textContent(),'Dm');
  await circle.locator('[data-cf-lock="1"]').tap();
  await circle.locator('[data-cf-role=ii]').evaluate(n=>n.click());
  assert.match(await circle.locator('[data-cf-sk-idx="0"]').innerText(),/^Dm/);
  // Opening Sketch scrolls the wheel. Resolve each wedge again after the redraw.
  await board.locator('[data-cf-idx="0"][data-cf-ring="outer"]').tap();
  await board.locator('[data-cf-idx="0"][data-cf-ring="middle"]').tap();
  assert.equal(await lens.getAttribute('data-home'),'Dm');
  assert.equal(await circle.locator('[data-cf-sk-idx]').count(),3);
  await p.evaluate(()=>{
    window.heard=[];
    addEventListener('ivl-notes',e=>{if(e.detail.src==='score')heard.push(e.detail.midis)});
  });
  await circle.locator('[data-cf-hear-sk]').evaluate(n=>n.click());
  const mark=circle.locator('.iv-cf-playing');
  await mark.waitFor({state:'attached'});
  const first=await mark.getAttribute('d');
  await p.waitForFunction(d=>{const n=document.querySelector('.iv-cf-playing');return n && n.getAttribute('d')!==d},first);
  await p.waitForFunction(()=>heard.length>=3);
  assert.deepEqual(await p.evaluate(()=>heard.slice(-3)),[[62,65,69],[60,64,67],[69,60,64]]);
  await mark.waitFor({state:'detached'});
  assert.equal(await lens.getAttribute('data-home'),'Dm');
});
