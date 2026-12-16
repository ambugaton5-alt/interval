const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {hash} = require('./build.cjs');

async function review(folder) {
  const read = name => fs.readFileSync(path.join(folder,name));
  const data = JSON.parse(read('report.json'));
  const frames = {};
  for (const theme of ['light','dark']) {
    for (const mode of ['trial','off']) {
      const {frames, return:release, repeats} = data.cases[theme+'-'+mode];
      assert.equal(frames.length,6);
      assert(frames.every(f=>f.delta.every(d=>!d.changed)));
      assert(release.every(d=>!d.changed));
      if(mode==='trial') {
        assert(repeats.delta.every(d=>!d.changed));
        assert.deepEqual(repeats.cold,frames[0].hashes.slice(0,2));
      }
    }
    for (const mode of ['production','trial']) {
      for (const stage of ['play','rest','strike',...(mode==='trial'?['F','Fm']:[])]) {
        const key=theme+'-'+mode+'-'+stage;
        const bytes=read(key+'.png');
        frames[key]='data:image/png;base64,'+bytes.toString('base64');
      }
    }
  }
  assert.deepEqual(data.errors,[]);
  const html=fs.readFileSync(path.join(__dirname,'review.html.in'),'utf8')
    .replace('/*@@FRAMES@@*/null',()=>JSON.stringify(frames));
  const file=path.join(__dirname,'compare.html');
  fs.writeFileSync(file,html);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try {
    const errors=[];
    const p=await browser.newPage({offline:true});
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(file).href);
    for (const width of [360,412,1366]) {
      await p.setViewportSize({width,height:820});
      const seen=await p.evaluate(async ()=>{
        const keys=new Set();
        for (const theme of document.querySelectorAll('[data-theme]')) {
          theme.click();
          for (const stage of document.querySelectorAll('[data-stage]')) {
            stage.click();
            for (const side of document.querySelectorAll('[data-side]')) {
              side.click();
              if(document.documentElement.scrollWidth>innerWidth)throw Error('horizontal overflow');
              for (const img of document.images) if(img.offsetWidth) {
                await img.decode();
                if (img.naturalWidth!==824 || img.naturalHeight!==1498)throw Error('capture size');
                keys.add(img.src);
              }
            }
          }
        }
        return keys.size;
      });
      assert.equal(seen,16);
    }
    assert.deepEqual(errors,[]);
    data.review={sha256:hash(html),images:Object.keys(frames).length};
    fs.writeFileSync(path.join(__dirname,'evidence.json'),JSON.stringify(data,null,2)+'\n');
    console.log('16 embedded frames decoded offline at 360, 412 and 1366 CSS pixels');
  } finally {await browser.close()}
}
review(process.argv[2]||path.join(__dirname,'captures')).catch(e=>{console.error(e);process.exitCode=1});
