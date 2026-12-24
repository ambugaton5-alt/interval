'use strict';
// Crops the same frets from the app's 20 December High capture and lays them beside the reference.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const here=__dirname,shots=path.resolve(here,'../../performance/pc/studio/ink');fs.mkdirSync(path.join(here,'review'),{recursive:true});
const uri=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
for(const [room,shot] of [['night','after-dark-neck.png'],['day','after-light-neck.png']]){
  const bg=room==='night'?'#0e0d0c':'#e9e6e0',fg=room==='night'?'#d8d2c6':'#26221d';
  const html=`<!doctype html><meta charset=utf-8><style>body{margin:0;background:${bg};color:${fg};font:500 15px system-ui}main{width:1720px;padding:24px 20px 28px;box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:12px 20px}p{margin:0}.c{width:820px;height:600px;overflow:hidden;position:relative}.c img{position:absolute}</style>
<main><p>Interval now · High graphics, enlarged 2×</p><p>Reference · same frets, with the lower G sounding</p>
<div class=c><img src="${uri(path.join(shots,shot))}" style="left:-570px;top:-100px;width:3196px"></div><div class=c><img src="${uri(path.join(here,'reference/out/'+room+'-neck.png'))}" style="left:0;top:0;width:820px"></div></main>`;
  const f=path.join(here,'review',room+'.html');fs.writeFileSync(f,html);const prof=fs.mkdtempSync(path.join(os.tmpdir(),'cmp-'));
  execFileSync(chrome,['--headless=new','--hide-scrollbars','--user-data-dir='+prof,'--window-size=1720,690','--screenshot='+path.join(here,'review',room+'-compare.png'),'file:///'+f.replaceAll('\\','/')],{stdio:'ignore'});
  fs.rmSync(prof,{recursive:true,force:true});fs.rmSync(f);
  fs.copyFileSync(path.join(here,'reference/out/'+room+'-close.png'),path.join(here,'review',room+'-close.png'));
}
