function study(){
document.body.classList.add('studyPage')
root.innerHTML=`
<div class="labIntro"><div class="kicker">Private listening study · Standard guitar</div><h2>One turn from C to G</h2></div>
<div class="study">
 <div><img id="wheel" draggable="false" alt="Circle of fifths, C major. Use the step buttons or arrow keys to move."></div>
 <div>
 <div class="choices"><button id="orig">Current</button><button id="trial">Hear change</button></div>
 <div class="step"><button id="left"></button><button id="right"></button></div>
 <div class="result" aria-live="polite"><div id="answer"></div><div id="miniMap"></div></div>
 <div class="flex"><button id="replay">Replay</button><button id="hearKey">Hear G</button><button onclick="quiet()">Stop</button><button id="reset">Reset</button></div>
 <small id="notice" role="status"></small>
 </div>
</div>
<div class="grid section">
<div><h3>Try both versions</h3>
<p>Start in C. Step right, then switch versions and replay. Try dragging one place clockwise or tapping G directly. The current step plays the two notes, but a tap plays the chord. The trial makes a neighbouring tap play the change too. You can still hear the chord separately.</p>
<div class="flex"><button id="edge">F♯ to D♭</button><button id="edgeBack">D♭ to F♯</button><button id="home">C to G</button></div>
<p>At F♯ to D♭ the letter B gives way to C. Switch versions on the same step. Which sound makes it easier to find the next note with your hand?</p>
<p class="note"><b>My pick is Hear change.</b> It puts the two notes and one place to play them beside the wheel. Keep Current if you mainly want to hear chords, or mix them by keeping chord taps and using the closer notes on the arrows.</p>
</div>
<div><h3>Write four bars</h3>
<p>Try C–F–G–C. Use the four chord choices or tap a key on the wheel in Sketch. The row stays here as you compare the controls.</p>
<div class="flex"><button id="sketch" aria-pressed="false">Sketch</button><button data-add="0">C</button><button data-add="11">F</button><button data-add="1">G</button><button data-add="2">D</button></div>
<div id="pieces" aria-live="polite"></div>
<div class="flex"><button id="hearBars">Hear sketch</button><button id="undo">Undo</button><button id="clear">Clear</button></div>
<p id="barNote" class="small"></p>
<details><summary>See the current phone screens</summary><div class="grid">${fig('plates/circle.jpg','First view')}${fig('plates/neck.jpg','G on the neck')}${fig('plates/sketch.jpg','Sketch')}${fig('plates/live.jpg','From Jam Write')}</div></details>
</div></div>
<p class="small">This is a listening and touch comparison using the current wheel captures, with a simplified outer ring and response on release. Current reproduces the musical behaviour of one step, a neighbouring tap and a one-place drag. Both versions use the same captured wheel and app sound. The trial changes the instruction and the octave at the B–C boundary. Long drags, inner rings, Jam transfer and saving are outside this study. Reset returns to C and clears the sketch. Reload also clears it.</p>
<p><a href="#review">Back to the review</a></p>`
const K='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' '),mod=i=>(i+12)%12;
let i=0,last=null,trial=false,bars=[],sketch=false,drag=false;
const wheel=$('wheel'),pos=(m,s)=>m-(s===1?64:59)
function redraw(){
const k=K[i];wheel.src=media['plates/wheelkey'+i+'.png'];wheel.alt='Circle of fifths in '+k+' major. Step with the arrow buttons.'
$('left').textContent=trial?'‹ '+K[mod(i-1)]:'‹ ♭ Flat'
$('right').textContent=trial?K[mod(i+1)]+' ›':'Sharp ♯ ›'
$('orig').setAttribute('aria-pressed',!trial);$('trial').setAttribute('aria-pressed',trial)
$('hearKey').textContent='Hear '+k
$('replay').disabled=!last;$('sketch').setAttribute('aria-pressed',sketch)
$('answer').textContent=k+' major'
$('miniMap').textContent=sketch?'Tap a key to add a chord.':trial?'Step right to hear the two notes.':'Each step around the circle changes one note.'
if(last&&last.s){
let [a,b]=last.s.notes, [first,second]=last.s.midi;
if(trial){
if(first===60&&second===71)first=72;if(first===71&&second===60)second=72;
let string=Math.min(first,second)<64?2:1
$('answer').textContent=K[last.from]+' → '+k+'   ·   '+a+' → '+b
$('miniMap').textContent='String '+string+'   ·   '+[first,second].map((n,j)=>[a,b][j]+' '+(pos(n,string)?'at fret '+pos(n,string):'open')).join(' → ')
}else{$('answer').textContent=k+' major';$('miniMap').textContent='1-note shift   ·   +'+b+' replaces '+a}
}
$('pieces').textContent=[0,1,2,3].map(i=>K[bars[i]]||'–').join('  ·  ')
$('undo').disabled=$('clear').disabled=$('hearBars').disabled=!bars.length
$('barNote').textContent=bars.length===4?'Four bars. Undo the last one or hear the whole row.':'Major chords only in this sketch. No link to your song.'
}
function replay(){
if(!last)return
let s=last.s,file='ch'+i
if(s&&(!last.tap||trial)){
file=s.label
if(file==='up1')file='rise'
if(trial&&file==='up7')file='near'
if(trial&&file==='down6')file='back'
}
play(file)
}
function move(to,tap=false){
let from=i;i=mod(to);let direction=mod(i-from);
let s=steps.find(x=>x.label===(direction===1?'up':direction===11?'down':'none')+i)
last={from,s,tap};redraw();replay()
}
function add(n){if(bars.length>=4){$('barNote').textContent='Four bars are full. Undo or clear to add a different chord.';return}bars.push(n);redraw();play('ch'+n)}
$('sketch').onclick=()=>{sketch=!sketch;redraw()}
document.querySelectorAll('[data-add]').forEach(el=>el.onclick=()=>add(+el.dataset.add))
$('undo').onclick=()=>{quiet();bars.pop();redraw()}
$('clear').onclick=()=>{quiet();bars=[];redraw()}
$('hearBars').onclick=()=>play(bars.join()==='0,11,1,0'?'four':bars.map(n=>'ch'+n))
$('reset').onclick=()=>{quiet();last=null;i=0;bars=[];sketch=false;redraw()}
$('orig').onclick=()=>{trial=false;redraw();replay()}
$('trial').onclick=()=>{trial=true;redraw();replay()}
$('left').onclick=()=>move(i-1);$('right').onclick=()=>move(i+1)
$('hearKey').onclick=()=>play('ch'+i)
$('replay').onclick=replay
for(const [id,start,end] of [['edge',6,7],['edgeBack',7,6],['home',0,1]])$(id).onclick=()=>{i=start;sketch=false;move(end)}
wheel.onpointerdown=e=>{drag=true;wheel.setPointerCapture(e.pointerId)}
wheel.onpointercancel=()=>drag=false
wheel.onpointerup=e=>{
if(!drag)return;drag=false
let r=wheel.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
if(Math.hypot(x,y)<r.width*.21)return;
let j=mod(Math.round(Math.atan2(x,-y)*6/Math.PI))
if(sketch)add(j);else move(j,true)
}
root.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(i+(e.key==='ArrowLeft'?-1:1))}}
redraw()
}
