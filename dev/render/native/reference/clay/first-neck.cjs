'use strict';// Draws the first version's own artwork across frets 0 to 12, for a fair look at playing size. The first folder is not touched.
const fs=require('fs'),path=require('path'),Module=require('module'),f=path.join(__dirname,'../plate.cjs'),n=require('./scene.cjs')('neck');
let src=fs.readFileSync(f,'utf8').replaceAll('lineTo(130,','lineTo(260,').replace('.slice(0,3)','').replace(/\[\[329,201\].*?301\]\]/,JSON.stringify(n.dots)).replace('fillRect(-s.margin,-s.margin,500,500)','fillRect(-20,-20,900,900)');
process.argv[2]=path.join(__dirname,'out/first-neck');const m=new Module(f);m.filename=f;m.paths=module.paths;const req=m.require.bind(m);m.require=id=>id==='./scene.cjs'?{...n,arcs:n.links.map(l=>l.a)}:req(id);m._compile(src,f);
