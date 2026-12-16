// Make the comparison portable. Neither relative paths nor script execution
// are available in every attachment viewer. Preserve the actual PNG bytes.
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const read = file => readFileSync(join(__dirname,file));
const looks = [['light','Day'],['dark','Night']];
const times = [['rest','Rest'],['24','24 ms'],['180','180 ms'],['600','600 ms'],['1400','1.4 s'],['6500','6.5 s']];
const moves = [['pan-0','Start'],['pan-1','Pan 64 px'],['pan-2','Pan 128 px'],['pan-4','Return'],['bend-16','¼ bend'],['bend-36','½ bend']];
const chords = [['F','A'],['Fm','A♭'],['C','Tap']];
const png = (file,alt) => '<img alt="'+alt+'" data-frame="'+file+'" src="data:image/png;base64,'+read(file).toString('base64')+'">';
const list = (items,render) => items.map(([value,label])=>render(value,label)).join('\n');
const rule = (prefix,items) => list(items, id =>
  '#'+prefix+id+':checked ~ section .frame-'+(alias[id]||id)+'{display:block}');
// Only share images after proving the two original captures are identical.
const alias = {'pan-4':'pan-0','6500':'rest'};
function unique(items,base){
  return items.filter(([id])=>{
    if(!alias[id])return true;
    assert(read(base+id+'.png').equals(read(base+alias[id]+'.png')),base+id+' changed');
    return false;
  });
}
function controls(prefix,legend,items,selected,content) {
  const options=list(items,(id,title) => '<input type="radio" name="'+prefix+'" id="'+prefix+id+'" value="'+id+'"'+
    (id===selected?' checked':'')+'><label for="'+prefix+id+'">'+title+'</label>');
  return '<fieldset id="'+prefix+'"><legend>'+legend+'</legend>'+options+'<section>'+
    list(looks,(theme,name)=>'<article><h2>'+name+'</h2>'+content(theme,name)+'</article>')+'</section></fieldset>';
}
function travel() {
  return '<div id="travel"><h2>Pan and bend</h2>'+
    '<p>Follow the red C diamond as the neck slides. Try a bend to see the C square lift with the string.</p>'+
    controls('steps','Captured position',moves,'pan-0',(theme,name)=>
      list(unique(moves,'travel/'+theme+'-'),(id,title)=>'<div class="frame frame-'+id+(id.startsWith('bend')?' bend':'')+'">'+
        png('travel/'+theme+'-'+id+'.png',name+' · '+title)+'</div>'))+
    '<p>Swipe across a bend to see the rest of the neck. The pan shows Jam Write at phone size. The bends come from a live pointer hold on desktop.</p></div>';
}
function motion() {
  return '<p>Follow A one fret to the left as F becomes F minor. The C and F positions stay put. Watch the flat sign as the light rises and fades.</p>'+
    controls('time','Time from the highlighted note',times,'180',(theme,name)=>
      list(chords,(chord,note)=>'<figure><figcaption>'+chord+'<small>'+note+'</small></figcaption>'+
        '<button popovertarget="'+theme+chord+'" aria-label="Open '+name+' '+chord+' at 180 ms">'+
        list(unique(times,'motion/'+theme+'-'+chord+'-'),(id,title)=>'<span class="frame frame-'+id+'">'+png('motion/'+theme+'-'+chord+'-'+id+'.png',name+' · '+chord+' · '+title)+'</span>')+
        '</button></figure>'))+
    '<p>Tap a crop for the full screen at 180 ms. Jam Write uses Standard at phone size. The single C tap uses High on desktop.</p>'+
    list(looks,(theme,name)=>list(chords,chord=>'<div popover id="'+theme+chord+'">'+
      '<button popovertarget="'+theme+chord+'" popovertargetaction="hide">Close</button>'+
      png('motion/'+theme+'-'+chord+'-full.png',name+' · '+chord+' at 180 ms')+'</div>'));
}
function shadows() {
  return '<details><summary>Desktop night shadows on entry</summary>'+
    '<p>Compare the pieces on the right. The first image shows a daylight shadow at night. The second uses the low lamp after the paper and pieces are redrawn.</p>'+
    '<h3>Original entry</h3>'+png('matched/desk-dark.png','Desktop neck with short directional shadows')+
    '<h3>Measured lamp</h3>'+png('shadows/dark-ink.png','Desktop neck lit by the low lamp')+'</details>';
}
function build(short) {
  const body=short?travel():motion()+travel()+shadows();
  const html='<!doctype html>\n<html lang="en"><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>Interval · '+(short?'Pan and bend':'Light on the neck')+'</title>'+
    '<style>'+read('viewer.css')+rule('steps',moves)+rule('time',times)+'</style>'+
    '<main><header>Interval &nbsp; / &nbsp; Folio &nbsp; · &nbsp; 12 December 2026</header>'+
    (short?'':'<h1>Light on the neck</h1>')+body+
    '<details><summary>How the frames were captured</summary>'+
    '<p>These are stills from muted Chrome sessions. Jam Write was captured at 412 × 749 and the desktop neck at 1366 × 768. Day and night use separate sessions.</p>'+
    '<p>The lighting experiment runs only in the test. For the timed notes the renderer replays the measured strike with the camera still. The pan uses fixed scroll positions and the bends follow the pointer in real time.</p></details>'+
    '<footer>Local study &nbsp; / &nbsp; 9b5b414a6e51</footer></main></html>\n';
  const file=short?'pan-bend.html':'compare.html';
  if(process.argv.includes('--check')) assert(read(file).equals(Buffer.from(html)),file+' is out of date');
  else writeFileSync(join(__dirname,file),html);
  console.log(file,Buffer.byteLength(html),'bytes');
}
build(true);
build(false);

function spacing(){
  const report=JSON.parse(read('spacing/report.json'));
  const choices=[['current','Current'],['room','More room']];
  const scenes=[['write','Jam Write'],['bend','Desktop bend']];
  const show=(scene,title,choice,label,theme,name)=>{
    const item=report.cases.find(c=>c.scene===scene && c.theme===theme && c.choice===choice);
    const file='spacing/'+item.file;
    assert.equal(require('node:crypto').createHash('sha256').update(read(file)).digest('hex'),item.sha256);
    return '<div class="frame frame-'+theme+'">'+png(file,title+' · '+label+' · '+name)+'</div>';
  };
  const html=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interval · Space between notes</title>
<style>${read('viewer.css')}
main{max-width:844px;padding-inline:12px}
fieldset{margin-top:24px}
label{min-width:100px;text-align:center;margin-right:8px}
section{gap:22px;margin:20px 0 36px}
article,article+article{background:none;border:0;color:inherit;border-radius:0}
article h2{margin:0 0 8px}
article img{max-width:384px;margin:auto}
section>h2{grid-column:1/-1;font:normal 28px Georgia,serif;margin:0;border-top:1px solid #bfb9ae;padding-top:18px}
#light:checked~section .frame-light,#dark:checked~section .frame-dark{display:block}
@media(max-width:780px){section{grid-template-columns:1fr;max-width:384px;margin-inline:auto}}
</style>
<main><header>Interval &nbsp; / &nbsp; Folio &nbsp; · &nbsp; 12 December 2026</header>
<h1>Space between notes</h1>
<p>Look at the tip of each red C above the ring around G. Then check the space between C and F during a bend.</p>
<fieldset><legend>Light</legend>
${list(looks,(id,name)=>'<input type="radio" name="light" id="'+id+'" value="'+id+'"'+(id==='light'?' checked':'')+'><label for="'+id+'">'+name+'</label>')}
${list(scenes,(scene,title)=>'<section><h2>'+title+'</h2>'+list(choices,(choice,label)=>
  '<article><h2>'+label+'</h2>'+list(looks,(theme,name)=>show(scene,title,choice,label,theme,name))+'</article>')+'</section>')}
</fieldset>
<details><summary>What changed</summary>
<p>Jam Write uses 29 px between strings instead of 22. The circles stay 20 px across. The editor rows sit closer together so the title and chord buttons still fit at 412 × 749.</p>
<p>In the desktop crop the finger moves 36 px both times. The second C travels half as far on screen. Pitch and arrow stay the same. Brightness can vary with timing.</p></details>
<footer>Local study &nbsp; / &nbsp; ${report.build['index.html'].slice(0,12)}</footer></main></html>\n`;
  if(process.argv.includes('--check'))assert(read('spacing.html').equals(Buffer.from(html)));
  else writeFileSync(join(__dirname,'spacing.html'),html);
  console.log('spacing.html',Buffer.byteLength(html),'bytes');
}
spacing();
