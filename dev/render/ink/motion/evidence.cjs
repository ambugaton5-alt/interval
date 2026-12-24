// Keep full plates in the capture directories. Save only test reports,
// native film samples and a lossless matched pair from the daylight check.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sharp=require('sharp');
const root=process.argv[2];
const dir=path.join(__dirname,'light');
async function main(){
  fs.mkdirSync(dir,{recursive:true});
  const cuts=[];
  for(const [i,run] of ['before','desktop','wide'].entries()){
    const file=name=>path.join(root,run,name);
    const report=JSON.parse(fs.readFileSync(file('motion.json'),'utf8'));
    assert.equal(report.before,i===0);
    fs.copyFileSync(file('motion.json'),path.join(dir,run+'.json'));
    if(run==='wide')continue;
    for(const [j,theme] of ['dark','light'].entries()){
      const [left,top,width,height]=report.rooms[theme]['path-traced'].crop;
      assert(width===88&&height===88);
      for(const [k,key] of ['held','six','last','restored'].entries()){
        const frame=file(theme+'-'+key+'.png');
        if(j===1&&key==='six')await sharp(frame).webp({lossless:true}).toFile(path.join(dir,run+'.webp'));
        const input=await sharp(frame).extract({left,top,width,height}).png().toBuffer();
        cuts.push({input,left:width*k,top:height*(2*j+i)});
      }
    }
  }
  await sharp({create:{width:352,height:352,channels:3,background:'#222'}})
    .composite(cuts).png().toFile(path.join(dir,'frames.png'));
}
main().catch(e=>{console.error(e);process.exitCode=1});
