'use strict';
// The glance test. node glance.cjs out.png name=file.png ... Every picture covers the same 50 mm of neck.
// Each row: enlarged, real playing size (33 px piece), then playing size magnified after blur, grey and deuteranopia.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const [out,...items]=process.argv.slice(2),bg=process.env.ROOM==='day'?'#dedad3':'#100f0e',fg=process.env.ROOM==='day'?'#26221d':'#d8d2c6';
const w=206,h=148,z=1.55;
const cell=(u,f,t)=>`<div><div style="width:${w*z}px;height:${h*z}px;overflow:hidden"><img src="${u}" style="width:${w}px;transform:scale(${z});transform-origin:0 0;filter:${f}"></div><small>${t}</small></div>`;
const rows=items.map(i=>{const k=i.indexOf('='),u='data:image/png;base64,'+fs.readFileSync(i.slice(k+1)).toString('base64');
 return `<section><div><img src="${u}" style="width:640px"><small>${i.slice(0,k)}</small></div><div class=g><div style="display:grid;place-items:center;width:${w*z}px;height:${h*z}px"><img src="${u}" style="width:${w}px"></div>${cell(u,'blur(2.6px)','Glance, blurred')}${cell(u,'grayscale(1) blur(1px)','No colour')}${cell(u,'url(#d)','Red-green colour blindness')}</div></section>`}).join('');
// Machado 2009, deuteranopia, applied in linear light.
const html=`<!doctype html><meta charset=utf-8><svg width=0 height=0 style="position:absolute"><filter id=d color-interpolation-filters=linearRGB><feColorMatrix values=".367322 .860646 -.227968 0 0 .280085 .672501 .047413 0 0 -.011820 .042940 .968881 0 0 0 0 0 1 0"/></filter></svg>
<style>body{margin:0;background:${bg};color:${fg};font:500 15px system-ui}section{display:flex;gap:24px;padding:18px 20px 6px}small{display:block;font-size:14px;padding:5px 0 8px}.g{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}img{display:block}</style>${rows}`;
const f=path.resolve(out)+'.html';fs.writeFileSync(f,html);const prof=fs.mkdtempSync(path.join(os.tmpdir(),'gl-'));
execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--hide-scrollbars','--user-data-dir='+prof,`--window-size=1370,${items.length*546+6}`,'--screenshot='+path.resolve(out),'file:///'+f.replaceAll('\\','/')],{stdio:'ignore'});
fs.rmSync(prof,{recursive:true,force:true});fs.rmSync(f);
