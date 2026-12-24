// Windows equivalent of the budget_bytes cold phone routes, in both themes.
const fs=require('node:fs');
const {chromium}=require('playwright');
const {join}=require('node:path');
const root=process.argv[2]||'.', base='https://interval.local/';
const tour=JSON.parse(fs.readFileSync('dev/tests/harness.py.txt','utf8').split('NO_TOUR = ')[1].split('\n')[0]);
const limits={jam:2143000,fretboard:2450000,library:2186000};
async function run(){
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const theme of ['light','dark'])for(const [route,limit] of Object.entries(limits)){
      const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
        deviceScaleFactor:2,serviceWorkers:'block'});
      const files=new Set(),errors=[];
      await c.addInitScript(tour);
      await c.addInitScript(theme=>localStorage.setItem('interval.prefs.v1',JSON.stringify({theme})),theme);
      await c.route('**/*',r=>{
        const url=r.request().url();
        if(!url.startsWith(base))return r.abort();
        const f=new URL(url).pathname.slice(1)||'index.html',path=join(root,f);
        if(!fs.existsSync(path)){
          if(!f.endsWith('.mp3'))errors.push(f);
          return r.fulfill({status:404,body:''});
        }
        if(!f.endsWith('.mp3'))files.add(f);
        return r.fulfill({path});
      });
      const page=await c.newPage();
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'index.html#/'+route);
      await page.waitForTimeout(6000);
      const size=[...files].reduce((sum,f)=>sum+fs.statSync(join(root,f)).size,0);
      console.log(theme,route,size,limit-size,errors);
      if(size>limit||errors.length)process.exitCode=1;
      await c.close();
    }
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
