block('59-iv-practice-v2.css',r=>r('.iv-tools .iv-tool-list .iv-ico { color:var(--iv-accent); }','.iv-tools .iv-tool-list .iv-ico { color:inherit; }'));
block('68-iv-places.css',r=>{
  r(/--g-beam:(?:none|currentColor);/g,'');
  r('    --g-cut:Canvas;--g-door:Canvas;background:Canvas;', '    --g-cut:currentColor;--g-door:none;background:Canvas;');
  r('    &.is-on{outline:2px solid Highlight;', '    &.is-on{--g-cut:Canvas;--g-door:Canvas;outline:2px solid Highlight;');
});
if (OD) {
 file('dev/src/band/band-response.js',r=>{
   r(/    & \.ir-expand span .*\n      mask:.*\n/,'    & .ir-expand svg {display:block}\n');
   r(/    & \.ir-original\[aria-pressed=true\]::before .*/,'    & .ir-original svg {vertical-align:middle;margin-right:5px}');
   r(/    &\[data-expanded\] \.ir-expand span .*\n/,'');
   r("button('expand',l('span',{'aria-hidden':'true'}),()=>{","button('expand',l('span',{'aria-hidden':'true', html:window.IntervalIcons.render(expanded ? 'collapse' : 'fit',22)}),()=>{");
   r("button('original','Original',()=>select(null),!mode,'ir-original')","button('original',l('span',null,!mode ? l('span',{html:window.IntervalIcons.render('check',16)}) : null,'Original'),()=>select(null),!mode,'ir-original')");
 });
 file('dev/design/arrange/build.cjs',r=>{
   r("scales,block('56-iv-marks')","scales,block('15-fw-icons'),block('56-iv-marks')");
   r('svg{color:#eeeae1}', 'svg{color:#ebe5d8;--mark-root:#ff6245;--mark-home:#90b9fc}');
 });
 file('dev/design/arrange/icons.js',(r,s,w)=>{
   const keys=Array.from(s.matchAll(/(\w+):'/g),m=>m[1]);
   const names={options:'sliders',right:'next',left:'prev',beat:'metronome',note:'jam',drum:'drums',string:'guitar',swap:'changes'};
   const win={};new Function('window',files['dev/src/page/blocks/15-fw-icons.js'])(win);
   for(const key of keys)if(key.length>1&&!win.IntervalIcons.all[names[key]||key])throw Error(key);
   w(part('arrange.js').replace('/* ACCENT */',s.match(/^const accentMark=.*$/m)[0]));
 });
}
