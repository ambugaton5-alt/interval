file('dev/src/band/track-browser.js',r=>{
 r('  function el(tag, attrs, ...kids) {', "  function glyph(name, size = 18) {\n    const span = el('span', {class:'ivtb-icon','aria-hidden':'true'});\n    span.innerHTML = window.IntervalIcons.render(name, size);\n    return span;\n  }\n  function el(tag, attrs, ...kids) {");
 r(/, .\\u2605 \$\{found\.name\}.\)/,", glyph('star',15),found.name)");
 r("}, fav ? '\\u2605' : '\\u2606'),","}, glyph('star',20)),");
 r("el('span',{'aria-hidden':'true'},st.showGenres ? '▴' : '▾')","glyph(st.showGenres ? 'up' : 'down',15)");
 r("}, label + ' ×')","}, label, glyph('close',14))");
 r(/(onclick:\(\)=>\{ st.notes = open [^\n]+\n\s*})\)\);/,"$1, glyph(open ? 'up' : 'down')));");
});
file('dev/src/band/track-browser.css',r=>{
 r(/^  & \.ivtb-info::after .*\n  & \.ivtb-info\[aria-expanded=true\]::after .*$/m,'  & .ivtb-star[aria-pressed=true], & .ivtb-qbtn { --star-fill:currentColor; }\n  & .ivtb-icon { display:inline-flex; flex:none; vertical-align:middle; pointer-events:none; }');
});
file('dev/src/band/rig-ui.js',r=>{
 r("dir<0?'‹':'›'","''");
 r("        el.setAttribute('aria-label',name);","        el.innerHTML=window.IntervalIcons.render(dir<0?'prev':'next',18);\n        el.setAttribute('aria-label',name);");
 r(/glyph.innerHTML='<svg viewBox=.*;/,"glyph.innerHTML=window.IntervalIcons.all['rig-'+id];");
 r('([id,name,path,icon,wet])','([id,name,path,wet])');
 r(/^(    \['(?:gate|comp|drive|amp|cab|eq|chorus|delay|reverb)','[^']*','[^']*'),'.*?'(,?\..*?|)\],$/gm,'$1$2],');
});
file('dev/src/page/band/05-transport-io.js',r=>{
 r('48 x 40 grid in a 1.6 stroke','56 x 40 grid in a 1.75 stroke');
 r('M1 8.5h11M2 6.8h9M6.5 8.5V38','M2 10h10M3 7h8M7 10v27');
 r('38.5 - r','37.5 - r');
 r('V38"/>','V37"/>');
 r('cym(15, 4)','cym(14, 4, 47)');
 r('cym(10, 4, 52)','cym(8, 4, 50)');
 r('cym(15, 5)','cym(14, 5, 47)');
 r('x = 49','x = 48');
 r('aria-hidden="true" class="ivdr-kiticon"','aria-hidden="true" focusable="false" class="ivdr-kiticon"');
});
block('60-iv-nav.css',r=>{
 r('height: 100%; fill: none; stroke: currentColor; stroke-width: 1.6;','height: 100%; fill: none; stroke: currentColor; stroke-width: 1.75;');
 r('svg .t { stroke-width: 1.2; opacity: .6; }','svg .t { stroke-width: 1.4; opacity: .83; }');
});
file('dev/src/fretboard/circle.js',r=>{
 r('>⋯</summary>',">$"+'{window.IntervalIcons.render("more",20)}</summary>');
 r("dir < 0 ? '‹ ' + name : name + ' ›'",'dir < 0 ? window.IntervalIcons.render("prev",14) + name : name + window.IntervalIcons.render("next",14)');
});
file('dev/src/interaction/feel.js',r=>{
 r("}, '✕');","}, '');\n    xBtn.innerHTML = window.IntervalIcons.render('close',18);");
});
const check=process.argv[4]==='check';
for(const [f,s] of Object.entries(files)) {
 const to=path.resolve(dest,f);
 if(f.endsWith('.js')&&!f.includes('/module/')&&!f.includes('/page/band/'))try{new Function(s)}catch(e){console.error(f,e.message)}
 if(!check){
   if(base===dest){
      const backup=path.join(__dirname,OD?'od-original':'desktop-original',f);
      fs.mkdirSync(path.dirname(backup),{recursive:true});
      fs.copyFileSync(to,backup,fs.constants.COPYFILE_EXCL);
   }
   fs.mkdirSync(path.dirname(to),{recursive:true});
   fs.writeFileSync(to,fs.readFileSync(base+'/'+f,'utf8').includes('\r\n')?s.replace(/\n/g,'\r\n'):s);
 }
}
console.log('Edited:',Object.keys(files).length,'files');
fs.writeFileSync(__dirname+'/changes'+(OD?'-od':'')+'.json',JSON.stringify(Object.keys(files)));
