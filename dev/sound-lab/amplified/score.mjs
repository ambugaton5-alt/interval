// Copper Line. Chart beats count from zero. The leftmost digit of a grip
// is always the lowest string. All variants retain the same tab.
const names=['E5','Em','G5','A5','E5','Em','G5','A5','A7','A7','E7','E7',
  'C5','D5','Em','B7','E5','Em','G5','A5','C5','D5','E5','B7',
  'E5 G5','E5 A5 G5','E5 G5','C5 D5','E5 G5','E5 A5 G5','E5','C5 D5 E5','E5'];
export const sections=['Fuse','Backbeat','Half time','Climb','Return','Break','Low E']
  .map((name,i)=>({name,first:i*4,last:i===6?33:i*4+4}));
const stops={4:[[3,4]],8:[[3,3.25]],16:[[3,3.5]],20:[[3,4]],24:[[3,4]],
  28:[[3.5,4]],32:[[.5,1],[1.5,2]]};
export const bars=names.map((name,i)=>({name,stops:stops[i+1]??[]}));
const E='022xxx',G='355xxx',A='x022xx',C='x355xx',D='x577xx',B='x244xx';
const third='xx57xx',fourth='xx79xx';
const tuning=[40,45,50,55,59,64];

// Five accents spaced 3+3+4+2 sixteenths. The short drop from B♭
// lands on the offbeat. The answer moves the same rhythm up an octave.
export function electric(part,pass=0){
  const events=[],tab=bars.map(()=>[]);
  let bar;
  function play(at,shape,duration,velocity,art='ring',dir='down'){
    const grip=typeof shape==='number'?'x'.repeat(Math.floor(shape/10))+shape%10:shape;
    const strings=Array.from(grip,(f,i)=>f==='x'?null:[i,Number(f)]).filter(Boolean);
    if(dir==='up')strings.reverse();
    const heavy=bar>=25;
    const stroke=(bar*13+at*12+pass*5);
    const offset=(heavy?1.7:4)+(heavy?1.25:3)*Math.sin(stroke*1.67);
    const push=pass?.023*Math.cos(bar*2+at*3):0;
    for(const [i,[str,fr]] of strings.entries()){
      const balance=strings.length===3?.79:strings.length===2?.84:art==='palm'?1.06:1.075;
      const v=Math.min(1,velocity*balance*(1-.054*i)+push);
      events.push({id:'g/'+bar+'/'+at+'/'+str,inst:'guitar',beat:4*(bar-1)+at,str,fr,n:tuning[str]+fr,
        offsetMs:offset+i*(heavy?1.65:3.1),v,art,dir,duration,move:art==='ring'&&duration<.75?1:0});
      tab[bar-1].push({at,str,fr,art,dir,duration});
    }
  }
  // Single contact codes are 10 * the low-to-high string index + fret.
  function line(...notes){
    for(const note of notes)play(...note);
  }
  function hook(high,hard){
    line([0,high?'x79xxx':hard?E:0,.59,hard?.94:.81],
      [.75,high?25:3,.44,.72],[1.5,high?fourth:'xx24xx',.79,.92],
      [2.5,high?28:6,.43,.65,'ring','up'],[3,high?27:5,.423,.85],
      [3.5,high?25:3,.16,.58,'ring','up'],[3.75,high?22:0,.15,.64,'palm']);
  }
  function answer(top){
    line([0,top?39:22,.68,.86,'vib'],[.75,top?37:15,.47,.66,'ring','up'],
      [1.5,top?34:12,.88,.79],[2.5,top?37:15,.187,.63,'ring','up'],
      [2.75,top?34:12,.19,.60],[3,top?39:22,.83,.84,'vib']);
  }
  for(const start of [1,5,17]){
    const high=start===17;
    bar=start;hook(high,start!==1);
    bar++;answer(start===5);
    bar++;line([0,G,.63,.92],[.75,3,.23,.58,'palm'],[1.5,third,.67,.85],
      [2.5,high?39:27,.34,.73],[3,high?37:25,.53,.81,'vib'],[3.75,0,.16,.56,'palm']);
    bar++;line([0,A,.63,.93],[.75,high?37:25,.28,.76],
      [1.5,high?39:22,.76,.86,'vib'],[2.5,A,.31,.96]);
  }
  // Leave a short breath, then bring the blue third up under the pick.
  bar=8;line([3.25,25,.18,.36],[3.5,26,.18,.54,'ring','up'],[3.75,27,.17,.8]);
  bar=9;line([0,A,.84,.88],[1,12,.46,.54],[1+2/3,14,.23,.65],
    [2,22,.59,.75],[2+2/3,25,.27,.66,'ring','up'],[3,27,.78,.86,'vib']);
  bar=10;line([0,37,3.17,.84,'bend'],[3+1/3,34,.24,.61],[3+2/3,32,.23,.55]);
  bar=11;line([0,'x767xx',1.17,.85],[1.5,0,.18,.49,'palm'],[1.75,0,.14,.57,'palm'],
    [2,'x767xx',.61,.78],[2+2/3,27,.22,.62],[3,25,.79,.77,'vib']);
  bar=12;line([0,22,.79,.68,'vib'],[1,15,.39,.62],[1+2/3,12,.26,.56],
    [2,6,.24,.65],[2+1/3,5,.23,.56,'ring','up'],[2+2/3,3,.23,.6],[3,0,.75,.72]);
  bar=13;line([0,C,1.29,.88],[1.5,25,.31,.55],[2,35,.6,.71],[2.75,37,.19,.63],[3,39,.85,.83,'vib']);
  bar=14;line([0,D,1.31,.9],[1.5,27,.36,.61],[2,37,.61,.78],[2.75,39,.18,.66],[3,47,.86,.86,'vib']);
  bar=15;line([0,48,1.43,.91,'vib'],[1.5,47,.44,.73],[2,45,.53,.81],
    [2.75,37,.18,.64,'ring','up'],[3,39,.83,.85,'vib']);
  bar=16;line([0,34,.58,.84],[.75,36,.33,.69],[1.5,38,.38,.83],[2,'x212xx',.77,.91],
    [3.5,15,.17,.51],[3.75,16,.18,.72,'ring','up']);
  bar=21;line([0,C,1.21,.9],[1.5,13,.28,.61,'palm'],[2,'xx55xx',.7,.83],[3,C,.79,.92]);
  bar=22;line([0,D,1.21,.91],[1.5,15,.25,.64,'palm'],[2,third,.58,.84],[2.75,27,.19,.78],[3,D,.76,.91]);
  bar=23;line([0,E,.39,.97],[.5,0,.19,.61,'palm'],[.75,3,.36,.81],
    [1.5,E,.72,.95],[2.5,6,.25,.69],[3,5,.29,.81],[3.5,3,.32,.72]);
  bar=24;line([0,B,.65,.9],[.75,12,.31,.76,'palm'],[1.5,'x212xx',.32,.94],[2,B,.68,.99]);

  // Reference study 5. Hold lengths include specific time for the palm
  // to land. Every muted E starts from the real palm recording.
  const a=[E,0,0,0,G,0,0,0],b=[E,0,0,A,'-',0,G,'-'];
  const study=[a,b,a,[C,'-','-','-',D,'-','-','r'],a,b,[E,0,0,0],[C,'r',D,'r',E,'-','-','-']];
  for(const [i,row] of study.entries()){
    bar=25+i;
    row.forEach((grip,k)=>{
      if(grip==='-'||grip==='r')return;
      if(!grip){
        const on=k%2===0;
        play(k/2,0,(on?.255:.19)+.015*Math.sin(i+2*k),(on?.82:.685)+.035*Math.sin(2*i+k),'palm');
      }else{
        let end=k+1;
        while(row[end]==='-')end++;
        const last=i===7&&k===4;
        play(k/2,grip,last?5.76:(end-k)/2-(row[end]==='r'?.127:.079),
          .928+.042*Math.cos(k+3*i));
      }
    });
    if(i===6)for(let j=0;j<8;j++)
      play(2+j/4,0,.099+.012*j,.66+j*.034-(j%2)*.093,'palm',j%2?'up':'down');
  }
  events.sort((a,b)=>a.beat-b.beat||a.offsetMs-b.offsetMs);
  return {events,tab};
}
