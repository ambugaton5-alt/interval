// node dev/tests/one_print_jam.cjs [--reel] [--save]
// Real Jam Write auditions in a fresh, muted profile. Only the board clock is held.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {PNG} = require('pngjs');
const {run, root, open, settle} = require('../render/truth/set-1121/afterlight/session.cjs');
const out = path.join(root, 'dev/design/one-print/proof');
const dir = process.env.INK_DIR || root;
const reel = process.argv.includes('--reel'), save = process.argv.includes('--save');
const dest = path.join(out,'../reel');
const times = [0,7,21,35,49,63,78,94,112,132,156,180,224,288,384,512,704,960,
  1200,1224,1248,1272,1296,1320,1344,1368,1392,1416,1440,1500,1700,1900,2100,2400,6500];
const offsets = [0,14,28,42,56];
const sheet = {width:768,height:412,cols:5,rows:7,times,offsets};
const pageHash = () => require('node:crypto').createHash('sha256')
  .update(fs.readFileSync(path.join(dir,'index.html'))).digest('hex').slice(0,12);

function compare(first,second,label){
  if(first.equals(second))return;
  const a=PNG.sync.read(first), b=PNG.sync.read(second);
  assert.deepEqual([a.width,a.height],[b.width,b.height]);
  let changed=0,peak=0,at;
  for(let i=0;i<a.data.length;i+=4){
    if(a.data.readUInt32LE(i)===b.data.readUInt32LE(i))continue;
    changed++;
    for(let j=i;j<i+4;j++){
      const d=Math.abs(a.data[j]-b.data[j]);
      if(d>peak){peak=d;at=[i/4%a.width,Math.floor(i/4/a.width)]}
    }
  }
  assert.equal(changed,0,label+' · '+changed+' pixels, peak '+peak+' at '+at);
}

// Copy exact device pixels into a row-major strip. Verify the lossless round trip.
async function strip(frames) {
  const {width:w,height:h,cols,rows} = sheet, width = w*cols, height = h*rows;
  assert.equal(frames.length,cols*rows);
  const pixels = Buffer.alloc(4*width*height);
  for (const [i,png] of frames.entries()) {
    const im = PNG.sync.read(png);
    assert.deepEqual([im.width,im.height],[w,h]);
    for (let y=0;y<h;y++) {
      const dest = (Math.floor(i/cols)*h+y)*width+i%cols*w;
      im.data.copy(pixels,dest*4,y*w*4,(y+1)*w*4);
    }
  }
  const sharp = require('sharp');
  const bytes = await sharp(pixels,{raw:{width,height,channels:4}}).webp({lossless:true,effort:3}).toBuffer();
  assert(pixels.equals(await sharp(bytes).ensureAlpha().raw().toBuffer()),'Lossy strip');
  return bytes;
}

async function chord(p, bar, third, skip=false) {
  await p.evaluate(() => {
    const s = study.board;
    study.frames = [];
    study.strikes = [];
    study.chord = null;
    s.lights = function(now) {
      const onset = study.strikes[0]?.[0]?.at;
      return study.lights.call(this, onset == null ? now : onset + study.elapsed);
    };
    study.elapsed = -1;
  });
  await p.click('[data-k="jam-bar-' + bar + '"]');
  await p.waitForFunction(() => study.chord && study.strikes.length);
  await settle(p);
  // Fit the full comparison once per chord, before sampling any sound state.
  await p.evaluate(() => study.board.host.__udf.fitRange({from:1,to:6,wires:true},{animate:false}));
  await settle(p);
  const {midi, strikes, marks, camera} = await p.evaluate(() => {
    const s = study.board, b = s.host.__udf;
    return {
      midi:study.chord, strikes:study.strikes,
      marks:s.marks.map(k => [k.id, k.lab?.textContent, k.x, k.y, s.pitchOf(k.id)]),
      camera:[b.fw, b.scroller.scrollLeft, s.W, s.H],
    };
  });
  assert.equal(strikes.length, 1);
  const notes = strikes[0], ids = notes.map(n => n.id).sort();
  assert.deepEqual(midi, [41,48,53,third,60,65]);
  // The diagram omits F2. The two other octaves of the third stay silent.
  assert.deepEqual(ids, marks.filter(k => midi.includes(k[4])).map(k => k[0]).sort());
  assert.deepEqual(notes.map(n => n.midi), midi.slice(1));
  assert.deepEqual(marks.filter(k => !ids.includes(k[0])).map(k => k[4]).sort(), [third-12,third+12]);
  assert.deepEqual(notes.map(n => Math.round(n.at-notes[0].at)), offsets);
  const moving = marks.find(k => k[4] === third);
  assert.equal(moving[1], third === 57 ? 'A' : 'A♭');
  const board = p.locator('.iv-jam-neck .udf-board:visible').first();
  const images = [], frames = [];
  const steps = skip ? [0,180,6500] : reel ? times : [-1,180,1500,6500];
  for (const ms of steps) {
    const state = await p.evaluate(async ms => {
      study.elapsed = ms;
      const s = study.board;
      s.schedule(false);
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      return {beam:!!s.study || s.host.hasAttribute('data-study'), frame:study.frames.at(-1),
        poses:[...s.depths.values()].filter(a=>a.z).length};
    }, ms);
    assert(!state.beam);
    const active = notes.filter((_,i)=>ms>offsets[i] && ms<6500).map(n=>n.id).sort();
    assert.deepEqual(state.frame.lamps.sort(), active);
    assert.deepEqual(state.frame.faces.map(([id]) => id).sort(), active);
    assert.deepEqual(state.frame.painted.sort(), active);
    if (ms===6500) assert.equal(state.poses,0,'A key stayed down after release');
    for (const [id,I,z] of state.frame.faces) {
      const dt = ms-offsets[notes.findIndex(n=>n.id===id)];
      const expected = dt<36 ? -.6*(1-(1-dt/36)**2) : -.6*(1-Math.min(1,Math.max(0,dt-1200)/180))**2;
      assert(I>0 && Math.abs(z-expected)<1e-5, id+' at '+ms+' ms, height '+z+' vs '+expected);
    }
    if (!reel && ms === 1500) continue;
    const png = await board.screenshot();
    if (reel) frames.push(png);
    if (ms<=0 || ms===180 || ms===6500) images.push(png);
  }
  compare(images[0],images[2],'Jam did not return to the same silent print');
  // Check the visible portrait image, even if the renderer submitted the right IDs.
  const [rest, hit] = images.slice(0,2).map(png => PNG.sync.read(png));
  const bounds = await board.boundingBox();
  for (const id of ids) {
    const r = await board.locator(`[data-id="${id}"] .udf-n-shape`).boundingBox();
    const x = Math.round((r.x + r.width/2 - bounds.x) * 2);
    const y = Math.round((r.y + r.height/2 - bounds.y) * 2);
    assert(x > 20 && y > 20 && x < rest.width-20 && y < rest.height-20, 'Clipped ' + id);
    let changed = 0;
    for (let j = y-16; j < y+16; j++) for (let i = x-16; i < x+16; i++) {
      const k = 4 * (j * rest.width + i);
      if ([0,1,2].some(c => Math.abs(hit.data[k+c]-rest.data[k+c]) > 16)) changed++;
    }
    assert(changed > 100, 'Missing visible strike on ' + id);
  }
  await p.evaluate(() => { study.board.lights = study.lights; });
  const held = marks.filter(k => [0,5].includes(k[4]%12));
  return {camera, moving, held, images, frames};
}

run(dir, async (browser, base) => {
  const manifest = {...sheet,page:pageHash(),chrome:browser.version(),clips:{}};
  const files = {};
  for (const theme of ['light','dark']) {
    const p = await open(browser, base, theme, '', {size:[412,749], tier:'high'});
    try {
      await p.click('[data-k="jam-mode:write"]');
      await settle(p);
      await p.evaluate(() => {
        study.lights = study.board.lights;
        addEventListener('ivl-notes', ({detail:d}) => {
          if (d.src === 'chord') study.chord = d.midis;
        });
      });
      const f = await chord(p, 1, 57);
      const fm = await chord(p, 2, 56);
      assert.deepEqual(f.camera, fm.camera);
      assert.deepEqual(f.held, fm.held);
      assert(fm.moving[2] < f.moving[2] && fm.moving[3] === f.moving[3]);
      assert.deepEqual(p.issues, []);
      console.log(theme, 'Jam Write F → Fm, A3 → A♭3, five strikes, two silent octaves, exact returns');
      if (reel) {
        for (const [name,result,bar,third] of [['f',f,1,57],['fm',fm,2,56]]) {
          // A second real audition with no samples between seated and silent.
          const jump = await chord(p,bar,third,true);
          assert.deepEqual(result.camera,jump.camera);
          for (const [i,ms] of [0,180,6500].entries())
            compare(result.images[i],jump.images[i],name+' replay differs at '+ms);
          const key = theme+'-'+name;
          manifest.clips[key] = {file:key+'.webp',third:result.moving[1],midi:third};
          if (save) files[key+'.webp'] = await strip(result.frames);
          console.log(key,'14 ms stagger, 1200 ms press, 180 ms release, direct jump to rest passed');
        }
        assert.deepEqual(p.issues, []);
      } else if (save) {
        fs.mkdirSync(out,{recursive:true});
        for (const [name, {images}] of [['f',f],['fm',fm]]) {
          for (const [i,phase] of ['rest','strike'].entries()) {
            fs.writeFileSync(path.join(out, `jam-${theme}-${name}-${phase}.png`), images[i]);
          }
        }
      }
    } finally { await p.close(); }
  }
  if (reel && save) {
    assert.equal(pageHash(),manifest.page,'Build changed during sampling');
    fs.mkdirSync(dest,{recursive:true});
    for(const [name,data] of Object.entries(files)) fs.writeFileSync(path.join(dest,name),data);
    fs.writeFileSync(path.join(dest,'manifest.js'),'window.onePrintReel = '+JSON.stringify(manifest,null,2)+';\n');
  }
},{args:reel?['--disable-gpu-rasterization','--disable-lcd-text']:[]})
  .catch(e => { console.error(e); process.exitCode = 1; });
