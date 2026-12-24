// Windows equivalent of the route byte check. Run in the candidate root with Playwright on NODE_PATH.
const fs = require('node:fs'), {spawn} = require('node:child_process'), {once} = require('node:events');
const {chromium} = require('playwright');
(async () => {
  let browser;
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  try {
    const base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser = await chromium.launch({channel:'chrome', args:['--mute-audio']});
    for(const theme of ['light','dark']) for(const [place,limit] of Object.entries({jam:2143000,library:2186000,fretboard:2450000,practice:Infinity})) {
      const p = await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2,hasTouch:true,serviceWorkers:'block'});
      const files = new Set();
      await p.route('**/*',r=>{
        const url = r.request().url();
        if(!url.startsWith(base)) return r.abort();
        const name = decodeURIComponent(new URL(url).pathname.slice(1));
        if(!name.endsWith('.mp3')) files.add(name);
        return r.continue();
      });
      await p.addInitScript(theme=>{
        localStorage.setItem('interval.tour.v1','done');
        localStorage.setItem('interval.lit.governor','off');
        localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
      },theme);
      await p.goto(base+'index.html#/'+place);
      await p.waitForTimeout(6000);
      const bytes = [...files].reduce((n,f)=>n+fs.statSync(f).size,0);
      console.log(theme,place,bytes,limit,bytes<=limit?'pass':'over',files.has('track-browser.js')?'catalogue loaded':'');
      if(bytes>limit || files.has('track-browser.js')) process.exitCode=1;
      await p.close();
    }
  } finally {await browser?.close();server.kill()}
})();
