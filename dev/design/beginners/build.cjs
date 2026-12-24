'use strict';
// Produce the portable local preview without invoking either product builder.
const fs=require('node:fs'),path=require('node:path');
const read=(f,format='utf8')=>fs.readFileSync(path.resolve(__dirname,f),format);
const uri=f=>'data:'+(f.endsWith('woff2')?'font/woff2':'image/webp')+';base64,'+read('../../..'+'/'+f,'base64');
const mark=JSON.parse(read('../../src/page/blocks/19-fw-script.js').match(/const MARK = (".*?");/)[1]);
// Keep the original two-routine preview independent of the wider Reference selection.
const pilot=new Set(["horse","birds","heaven","zombie","rising-sun","creep","seven-nation","blitzkrieg","everlong","pride","dust","riptide","yours","rainbow","with-or-without","foggy"]);
const data=JSON.parse(read('../../src/library/songs.json')).filter(song=>pilot.has(song.id)).map(({reference,...song})=>song);
if(data.length!==pilot.size)throw Error('Missing a beginner preview song');
require('./songs/check.cjs').validate(data);
const licence='<template id="font-licences"><pre>'+read('../../../fonts/FOLIO-LICENSES.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></template>';
const fonts=[['Book','folio-newsreader-normal-6e4f2958c3'],['UI','folio-instrument-normal-2ee17598a9']].map(([name,f])=>'@font-face{font-family:'+name+';font-style:normal;font-weight:100 900;font-display:swap;src:url('+uri('fonts/'+f+'.woff2')+') format("woff2")}').join('\n');
const scripts=['audio/bank.js','audio/pick.js','sessions.js','board.js','preview.js'].map(f=>read(f)).join('\n;\n');
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin"><title>Beginners · Interval</title><style>'+fonts+'\n:root{--paper:url('+uri('paper/folio/sheet-day.webp')+');--grain:url('+uri('paper/folio/bristol-day.webp')+')}\n'+read('preview.css')+'</style></head><body><header><div class="bar"><a href="#r/uke/0/2" class="logo" aria-label="Interval beginners">'+mark+'interval</a><nav aria-label="Library"><button data-go="routines">Routines</button><button data-go="songs">Songs by skill</button></nav><button data-do="info" aria-label="About this preview" class="about">i</button></div></header><main id="app"></main>'+licence+'<dialog id="dialog"></dialog><div role="status" class="notice" id="note"></div><script>const catalogue='+JSON.stringify(data).replaceAll('<','\\u003c')+';\n'+scripts.replace(/<\\?\/script/gi,'<\\/script')+'<\/script></body></html>';
fs.writeFileSync(path.join(__dirname,'Interval-Beginners.html'),html+'\n');
console.log('Wrote',Buffer.byteLength(html)+1,'bytes');
