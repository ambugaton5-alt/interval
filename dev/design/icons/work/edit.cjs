const fs=require('node:fs'),path=require('node:path');
const base=process.argv[2], dest=process.argv[3], OD=base.includes('OneDrive');
const files={},read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'),part=f=>read(__dirname+'/'+f);
function file(f,cb) {
  const s=files[f]||read(base+'/'+f);
  if(s.includes('Interval · Folio pen'))throw Error('already edited');
  let text=s;
  const r=(re,v)=>{if(text.search(re instanceof RegExp?re:new RegExp(re.replace(/[.*+?^$()|[\]\\]/g,'\\$&')))<0)throw Error(f+' missing '+re);text=text.replace(re,v)};
  cb(r,s,v=>text=v);
  if(text===s)throw Error(f+' no change');
  files[f]=text;
}
const block=(f,cb)=>file('dev/src/page/blocks/'+f,cb),mod=(f,cb)=>file('dev/src/page/module/'+f+'.js',cb);
block('15-fw-icons.js',(r,s,write)=>{
 let bank=part('bank.js')+part('music.js');
 if(s.includes('listen-midi'))bank=bank.replace('    ear:',"    'listen-midi': svg(circle(12,12,9)+dot(6.75,13,1.4)+dot(8.5,9,1.4)+note(12,7.25,1.4)+dot(15.5,9,1.4)+dot(17.25,13,1.4)+path('M10 17h4')),\\n    ear:".replace('\\n','\n'));
 write(bank)
});
file('dev/src/page/index.html',r=>r(/<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="0" height="0"[^]*?iv-place-glyph-jam[^]*?<\/svg>\n/,''));
block('19-fw-script.js',r=>{
 r(/  const S = \(d\) => '<svg viewBox="0 0 24[^]*?(?=  const MARK = )/,'');
 r(/    for \(const a of document\.querySelectorAll\('a\.iv-navitem\[href\]'\)\) \{[^]*?(?=    for \(const m of document.querySelectorAll\('\.iv-brand-mark)/,'');
 r('pen-line place icons, the wordmark, and theme names.', 'wordmark and theme names.');
 r(/  const MARK = .*;/,'  const MARK = '+JSON.stringify(part('mark.svg').trim().replace(/\n */g,''))+';');
 r(/  const FAVICON = .*;/,'  const FAVICON = '+JSON.stringify('data:image/svg+xml,'+encodeURIComponent(part('favicon.svg').trim().replace(/\n */g,'')))+';');
});
file('icon.svg',(r,s,w)=>w(part('install.svg')));
mod('01-core-dom-theory',r=>r(/var Ce = [^]*?  ho = window.IntervalIcons.app;/,'var ho = window.IntervalIcons.app;'));
mod('04-shell-chrome',r=>{
 r(/            placeBar && document.getElementById\("iv-place-glyph-"[^]*?: Be\(g.icon\),/, '            placeBar ? l("span", { class: "iv-ico", "aria-hidden": "true",\n              html: window.IntervalIcons.render(g.icon, null, "iv-place-cut") }) : Be(g.icon),');
 r('"aria-hidden": "true", html: Fa','"aria-hidden": "true"');
});
mod('05-udf-studio',r=>{
 r(/var Fa =\n  '<svg .*?;\n/,'');
 r(/  Dr = \{\n    map: '<svg[^]*?\n  \};/, '  Dr = {map:se["note-map"], build:se.build, compare:se["compare-scales"], modes:se["mode-rule"], chords:se.triad, octaves:se.octaves};');
 r(/html: '<svg viewBox="0 0 24 24"><rect x="3" y="5".*/,'html: se.fretboard,');
});
mod('02-context-audio',r=>{
 const map={'library/chords':'chord-book','library/terms':'read',practice:'tools',fretboard:'note-map','fretboard/boxes':'shape','fretboard/boxes?mode=join':'caged','fretboard/build':'build','fretboard/shapes?box=all&matches=1':'octaves','fretboard/string':'spot','fretboard/chords':'triad','fretboard/common':'common','fretboard/guide':'phrase','fretboard/intervals':'interval','fretboard/modes':'mode-rule','fretboard/keys':'fifths-compass','jam?follow=1&fit=1':'target','jam/ii-v-i':'prog-xray','jam/vamp-dorian':'loop'};
 r(/("#\/([^"]+)",\n      )"(fretboard|practice|library|jam)",/g,(m,a,k)=>map[k]?a+'"'+map[k]+'",':m);
 r(/icon: "gear",(\s*kw: "colour color check)/,'icon: "eye",$1');
 r(/icon: "gear",(\s*kw: "feel diagnostics)/,'icon: "band",$1');
});
mod('06-fretboard-place',r=>r(/(label: "Intervals on the neck",\s*)icon: "practice"/,'$1icon: "interval"'));
mod('07-library-stand-practice',r=>{
 const keys={neck:'note-map',book:'chord-book',modes:'mode-rule',changes:'common',pulse:'metronome',tune:'ear',improvise:'improvise'};
 r(/^    (neck|book|modes|changes|pulse|tune|improvise): \[.*$/gm,(m,k)=>m.replace(/, "(fretboard|library|shape|chords|hold|tuner|jam)", /,', "'+keys[k]+'", '));
 r('title:"Tools", icon:"practice"','title:"Tools", icon:"tools"');
 r('l("span", { class: "iv-st-ico" }, Be("pin"))','Be("pin")');
});
mod('08-jam-boot',r=>{
 r(/        ico = \{\n          section:\n +'<svg[^]*?\n        \};/,'        ico = { song: ho["loop-song"], section: ho.loop, chord: ho["loop-one"], off: ho.once };');
 r(/          html: '<svg viewBox="0 0 20 20".*?rect x="4\.5".*/,'          html: ho["chord-book"],');
});
block('34-iv-cut-paper.css',r=>{
 r(/^\.iv .iv-navitem.*\.iv-stand-(desk|lines).*?\n/gm,'');
 r(/^\.iv .iv-navitem:.*iv-ico-practice.*$/m,'.iv [aria-pressed=true] .iv-pin-head{fill:currentColor}');
});
block('12-iv-studio.js',r=>{
 r(/  const ICONS = \{[^]*?(?=  const INST_NAMES)/,"  function icon(name) {\n    const d = document.createElement('div');\n    d.innerHTML = window.IntervalIcons.render(name === 'gtr' ? 'guitar' : name, null, 'ivst-ic');\n    return d.firstChild;\n  }\n");
});
block('61-iv-search.js',r=>r(/(group: 'Chords', .*?icon: )'chords'/g,"$1'chord-book'"));
file('dev/src/library/compare.js',r=>{
 r('title:"Tools", icon:"practice"','title:"Tools", icon:"tools"');
 r('onclick:swap}, "⇄"','onclick:swap}, Be("changes")');
 r('{...tools.find(t => t.key === "tune"), icon:"ear"}','tools.find(t => t.key === "tune")');
 r('l("span", {"aria-hidden":"true"}, " ›")','Be("next")');
});
block('59-iv-practice-v2.css',r=>r('.iv-tools .iv-tool-place span { font-size:19px; vertical-align:-1px; }','.iv-tools .iv-tool-list .iv-tool-place .iv-ico { width:14px; height:14px; vertical-align:-2px; margin-left:3px; color:inherit; }\n.iv-tools .iv-cmp-pick > button .iv-ico { display:block; margin:auto; }'));
file('dev/src/library/lib2.js',r=>{
 r(/    IVLXS = '<svg .*\n    IVLXX = '<svg .*/,'    IVLXS = window.IntervalIcons.render("search",18),\n    IVLXX = window.IntervalIcons.render("close",16),');
});
file('dev/src/library/tess.js',r=>{
 r(/  const icon = d => .*/,'  const icon = name => l("span",{"aria-hidden":"true",html:window.IntervalIcons.render(name,16)});');
 r(/icon\("M4 2\.6.*?"\)/,'icon("close")');
 r(/icon\(active \? "M4 .*?"\)/,'icon(active ? "stop" : "play")');
 r(/icon\("M4 4H16.*?"\)/,'icon("external")');
});
file('dev/src/stand/stand.js',r=>{
 r(/  \/\/ STAND\.md §6:[^]*?var icon = function.*\n/,'');
 r("btn.replaceChildren(icon('pin'),","btn.replaceChildren(H.icon('pin'),");
 r("['library/chords', 'chord-xray'", "['library/chords', 'chord-book'");
 r("['fretboard/shapes?box=all', 'fretboard'", "['fretboard/shapes?box=all', 'note-map'");
});
file('dev/src/stand/stand.css',r=>r(/^\.iv .*\.iv-st-ico .*\n/gm,''));
block('60-iv-nav.css',r=>r('.iv .iv-st-pinbtn .iv-ico,.iv .iv-st-pinbtn .iv-st-ico','.iv .iv-st-pinbtn .iv-ico'));
file('dev/src/fretboard/chords.js',r=>r(/      const speaker = '<svg class="ivc-listen".*/,"      const speaker = root.IntervalIcons.render('sound', null, 'ivc-listen');"));
file('readtools.js',r=>{
 r(/(chords: \{ kicker: 'Chord book', icon: )'library'/,"$1'chord-book'");
 r(/(circle: \{ kicker: '[^']+', icon: )'fretboard'/,"$1'fifths-compass'");
 r(/(sc-sr-.*?icon: )'shape'/,"$1'mode-rule'");
 if (OD) return;
 r("label: 'Shuffle constraint', icon: 'loop'","label: 'Shuffle constraint', icon: 'shuffle'");
 r("label: '‹', kind: 'is-small is-quiet'","title: 'Previous key', icon: 'prev', kind: 'is-small is-quiet'");
 r("label: '›', kind: 'is-small is-quiet'","title: 'Next key', icon: 'next', kind: 'is-small is-quiet'");
 r("}, isDone ? '✓' : ''),","}, isDone ? ico('check') : ''),");
});
file('sliderule.js',r=>{
 r(/const I = \{\n  play: '<svg class="ivsr-i"[^]*?(?=const APPI =)/,'');
 r("if (a && n !== 'spk')","if (a)");
 r("return I[n] || (n === 'minus' ? '−' : n === 'plus' ? '+' : '');","return n === 'minus' ? '−' : n === 'plus' ? '+' : '';");
 r('data-act="tip-x">×</button>',"data-act=\"tip-x\">' + ic('x') + '</button>");
});
