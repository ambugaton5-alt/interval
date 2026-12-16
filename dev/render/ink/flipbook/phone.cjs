'use strict';
// A portrait contact print of the actual app captures. One 12 Hz exposure
// is held for two frames of video. The last page uses the same images again.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {duration,events}=require('./sound/score.json');
const work=process.env.INK_WORK, frames=duration*12, plate=path.join(work,'light');
const asset=(name,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(work,'app',name)).toString('base64');
const mark=JSON.parse(fs.readFileSync('dev/src/page/blocks/19-fw-script.js','utf8').match(/const MARK = (".*?");/)[1]).replace('viewBox=', 'width="192" height="144" viewBox=');
const resources={
  typefaces:[
    ['Type','normal',asset('fonts/folio-instrument-normal-2ee17598a9.woff2','font/woff2')],
    ['Book','normal',asset('fonts/folio-newsreader-normal-6e4f2958c3.woff2','font/woff2')],
    ['Face','italic',asset('fonts/folio-newsreader-italic-5dfcd10d24.woff2','font/woff2')]
  ],sheet:asset('paper/folio/sheet-day.webp','image/webp'),logo:'data:image/svg+xml;base64,'+Buffer.from(mark).toString('base64')
};

async function compose({sheet,logo,typefaces}){
  const load=async uri=>{const img=new Image();img.src=uri;await img.decode();return img};
  const paper=await load(sheet),mark=await load(logo);
  for(const [name,style,src] of typefaces)document.fonts.add(await new FontFace(name,'url('+src+')',{style,weight:'100 900'}).load());
  const page=document.createElement('canvas');page.width=1080;page.height=1920;
  const g=page.getContext('2d',{alpha:false});
  const black='#24201d',red='#ac361e',muted='#625c55';
  const bg=g.createPattern(paper,'repeat');
  const names=['Fine nib','Echo','Dry brush'];
  function label(txt,x,y,font,colour=black,tracking=0,align='left'){
    g.font=font;g.textAlign=align;g.letterSpacing=tracking+'px';
    g.fillStyle=colour;g.fillText(txt,x,y);
  }
  function tray(image,y,h,sx=0,sy=0,sw=1080,sh=529,margin=30) {
    const w=1080-2*margin,kx=image.width/1080,ky=image.height/529;
    const box=new Path2D();box.roundRect(margin,y,w,h,18);
    g.save();
    g.shadowOffsetY=3;g.shadowBlur=9;g.shadowColor='#40362b36';g.fillStyle='#ded7cb';g.fill(box);
    g.shadowColor='transparent';g.clip(box);g.imageSmoothingQuality='high';
    g.drawImage(image,sx*kx,sy*ky,sw*kx,sh*ky,margin,y,w,h);
    g.lineWidth=10;g.strokeStyle='#4c382209';g.stroke(box);
    g.lineWidth=3.5;g.strokeStyle='#49342342';g.stroke(box);g.restore();
  }
  function identity(last){
    g.fillStyle=bg;g.fillRect(0,0,1080,1920);
    g.drawImage(mark,47,49,86,64.5);
    label('interval',146,106,'680 62px Type',black,-2.7);
    label(last?'ALL THREE':'INK IN MOTION',1026,102,'620 33px Type',muted,4.1,'right');
    g.fillStyle='#39322c55';g.fillRect(53,144,974,2);
  }
  window.compose=async function({section,frame,src}){
    const last=section===3,imgs=await Promise.all(src.map(data=>load('data:image/jpeg;base64,'+data)));
    const chord=frame<19?'Low G':frame<31?'High G':frame<55?'Cmaj7':frame<80?'D':'G';
    identity(last);
    if(!last){
      label(names[section],51,269,'470 114px Book',black,-3.5);
      label('0'+(section+1),899,257,'600 48px Type',red,.1,'right');
      label('/ 03',1027,257,'470 47px Type',muted,.3,'right');
      tray(imgs[0],308,488,0,0,1080,529,42);
      label('2×  DETAIL',54,865,'610 34px Type',muted,3);
      label(chord,1026,876,'italic 500 62px Face',black,-.5,'right');
      tray(imgs[0],903,976,263,0,540,529,42);
    }else{
      for(let i=0;i<3;i++){
        const y=225+i*573;
        label('0'+(i+1),53,y-6,'590 36px Type',red,.6);
        label(names[i],138,y,'510 59px Book',black,-1);
        tray(imgs[i],y+19,478,0,0,1080,529,52);
      }
    }
    return page.toDataURL('image/jpeg',.965).split(',')[1];
  };
}

async function main(){
  const log=JSON.parse(fs.readFileSync(path.join(plate,'light-log.json')));
  const proof=process.argv.includes('--proof');
  if(!proof){
    assert.equal(log.length,frames*3);
    for(let f=0;f<frames;f++){
      const ids=log[f*3][2];
      for(let m=1;m<=2;m++)assert.deepEqual(log[f*3+m][2],ids);
    }
    // Opal crossfades the six projected lamps over several samples. Check
    // the visible face on the actual attack, independently of lamp assignment.
    const sharp=require('sharp'),geometry=JSON.parse(fs.readFileSync(path.join(plate,'plate.json')));
    for(const e of events){
      const f=Math.round(e.at*12),id=(6-e.string)+':'+e.fret;
      const [,x,y]=geometry.marks.find(k=>k[0]===id),d=geometry.dims[2];
      const box={left:Math.round(x*d-31),top:Math.round(y*d-31),width:62,height:62};
      for(let m=0;m<3;m++){
        const luma=async n=>{
          const b=await sharp(path.join(plate,m+'-'+n+'.jpg')).extract(box).greyscale().raw().toBuffer();
          return b.reduce((s,v)=>s+v,0)/b.length;
        };
        assert(await luma(f)-await luma(f-1)>60,'Missed attack '+id);
      }
    }
    assert(!log[0][2].length&&!log.at(-1)[2].length);
  }
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-gpu']});
  let fd;
  try{
    const p=await browser.newPage();
    p.on('pageerror',e=>console.error(e.message));
    await p.evaluate(compose,resources);
    if(!proof)fd=fs.openSync(path.join(work,'frames.mjpg'),'w');
    const times=proof?[4,20,45,70,85]:Array.from({length:frames},(_,i)=>i);
    for(let section=0;section<4;section++){
      const ids=section===3?[0,1,2]:[section];
      for(const frame of times){
        const src=ids.map(m=>fs.readFileSync(path.join(plate,m+'-'+frame+'.jpg')).toString('base64'));
        const jpeg=await p.evaluate(args=>window.compose(args),{section,frame,src});
        const b=Buffer.from(jpeg,'base64');
        if(proof)fs.writeFileSync(path.join(work,'phone-'+section+'-'+frame+'.jpg'),b);
        else assert.equal(fs.writeSync(fd,b),b.length);
      }
      console.log('Page',section+1,times.length,'drawings');
    }
  }finally{
    if(fd!==undefined)fs.closeSync(fd);
    await browser.close();
  }
}
main().catch(err=>{console.error(err);process.exitCode=1});
