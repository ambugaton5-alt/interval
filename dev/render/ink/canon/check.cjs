// Inspect every available local plate at phone and desktop widths.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
async function check(){
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const width of [1280,390,320]){
      const page=await b.newPage({viewport:{width,height:900}});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
      await page.evaluate(()=>document.fonts.ready);
      if(process.env.PLATE_QA)await page.screenshot({path:path.join(process.env.PLATE_QA,'proof-'+width+'.png'),fullPage:true});
      const count=await page.evaluate(async()=>{
        const images=new Set();
        for(let i=0;i<document.querySelector('select').options.length;i++){
          document.querySelector('#next').click();
          for(const theme of ['day','night'])for(const mode of ['current','before','phone']){
            if(document.getElementById(mode).disabled || document.getElementById(theme).disabled)continue;
            document.getElementById(theme).click();
            document.getElementById(mode).click();
            const img=document.querySelector('img');
            await img.decode();
            images.add(img.src);
            if(document.body.scrollWidth>innerWidth || !img.naturalWidth)throw Error(img.src+' overflow at '+innerWidth);
          }
        }
        return images.size;
      });
      assert.deepEqual(errors,[]);
      assert.equal(count,fs.readdirSync(path.join(__dirname,'plates')).filter(f=>f.endsWith('.png')).length);
      console.log(count,'plates at',width);
      await page.close();
    }
  }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
