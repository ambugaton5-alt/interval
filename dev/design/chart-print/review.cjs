// Pass the previous, motion and Jam capture directories to build a portable review.
// Frames are real Chrome readbacks. Keep the stills lossless, including the PC film.
'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const [previous,motion,jam]=process.argv.slice(2);
const times=[0,16,32,48,64,80,96,120,180,275,400,600,850,1100,1400,1700,2100,2550,3100];
async function encode(folder,name,still=true){
  const file=path.join(folder,name+'.png');
  const image=await sharp(file).webp(still?{lossless:true,effort:3}:{quality:96,smartSubsample:true}).toBuffer();
  return 'data:image/webp;base64,'+image.toString('base64');
}
(async()=>{
  const data={};
  for(const room of ['dark','light']){
    const layer=data[room]={};
    fs.copyFileSync(path.join(motion,'high-'+room+'-strike.png'),
      path.join(__dirname,room==='dark'?'Vermilion-Night.png':'Vermilion-Day.png'));
    fs.copyFileSync(path.join(jam,'jam-1280-'+room+'.png'),
      path.join(__dirname,room==='dark'?'Jam-Night.png':'Jam-Day.png'));
    fs.copyFileSync(path.join(jam,'jam-1280-'+room+'-markers.png'),
      path.join(__dirname,room==='dark'?'Markers-Night.png':'Markers-Day.png'));
    for(const tier of ['high','standard']){
      const prefix=tier+'-'+room+'-';
      const key=t=>prefix+(t===0?'rest':t===120?'strike':t);
      layer[tier]={
        before:await Promise.all(times.map(t=>encode(previous,key(t),t===0||t===120))),
        frames:await Promise.all(times.map(t=>encode(motion,key(t),t===0||t===120)))
      };
    }
    layer.jam=await encode(jam,'jam-1280-'+room);
    layer.markers=await encode(jam,'jam-1280-'+room+'-markers');
    layer.rail=await encode(jam,'jam-1280-'+room+'-ink');
    layer.phone=await encode(jam,'jam-'+(room==='dark'?390:320)+'-'+room+'-ink');
  }
  const html=fs.readFileSync(path.join(__dirname,'review.template'),'utf8');
  const result=html.replace('/*TIMES*/',JSON.stringify(times)).replace('/*CAPTURES*/',JSON.stringify(data));
  fs.writeFileSync(path.join(__dirname,'Chart-material.html'),result);
  console.log('Chart-material.html',Buffer.byteLength(result),'bytes');
})();
