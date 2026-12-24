// Original trio scores. Time in sixteenths, pitch in concert MIDI.
// A bar is [changes, bass, chord attacks, upper line]. A comma changes
// harmony on beat three. Each attack is position:pitch:length:strength.
// Chord attacks omit pitch. The performer chooses the inner voices below.
const soulA=[
 ['Abmaj9','0:32:8 10:39:2 13:36:1 14:34:1 15:32:1','0:12 13:2','2:67:2 4:70:3 7:72:5.8:1.05 13:75:3.95'],
 ['G7b9','0:31:5 7:38:2 10:43:2 14:35:2','1:8 10:5','1:74:6.7 8:71:2 10:68:3.8 14:67:2'],
 ['Cm9','0:36:7 9:43:2 12:46:2 14:43:2','0:11','0:70:10:1.05 11:67:2 13:63:5:.85'],
 ['Eb13/Bb','0:34:7 10:39:2 13:37:1 15:33:1','3:4 10:4',''],
 ['Abmaj9','0:32:9 11:39:2 14:44:2','0:13','2:67:2 4:70:3 7:72:4.9:1.05 12:75:2 14:79:2'],
 ['Abm6','0:32:8 10:39:3 14:42:1.5','0:8 10:4','0:77:6.8 7:75:3 10:71:6'],
 ['Ebmaj9/G','0:31:7 8:34:2 11:39:2 14:38:1','0:7 11:3','0:70:9.9 10:67:4 14:65:2'],
 ['Fm9,Bb13','0:29:6 7:41:1 8:34:4 13:36:1 14:34:1 15:33:1','0:4 8:5','0:63:4 8:62:5']
];
const soulB=[
 ['Fm9','0:29:7 10:36:3 14:41:2','0:7 10:4',''],
 ['G7b9','0:31:6 7:38:3 12:35:4','2:4 8:6','10:68:1 12:71:1 14:74:2'],
 ['Cm9','0:36:10 12:43:3','0:12','0:75:9 11:74:3'],
 ['Cm7/Bb','0:34:10 12:39:2 14:34:2','0:7 10:5','0:72:5 8:70:2 10:67:3'],
 ['Am7b5','0:33:7 9:40:1 10:39:3 14:33:1','0:6 10:4','2:67:1 4:72:2 7:75:6:1.08'],
 ['Abm6','0:32:11 13:39:2','0:10','1:77:4 6:75:2 10:71:4'],
 ['Gm7,C7b9','0:31:6 8:36:4 14:35:1','0:5 8:6','0:70:3 5:67:2 8:64:1 10:67:2 13:73:2'],
 ['Fm9,Bb13','0:29:7 8:34:4','0:5 8:3','0:72:5 8:67:3']
];
const turn=(a,edits)=>a.map((row,i)=>edits[i]??row);
const soulLast=turn(soulA,{
  1:['G7b9','0:31:7 10:43:2 14:35:2','0:6 10:4','1:74:4 7:71:2 10:68:4'],
  2:['Cm9','0:36:5 6:43:1 8:46:1 11:36:4','0:9','0:67:7'],
  3:['Eb13/Bb','0:34:8 12:39:1 14:34:2','2:7 12:3',''],
  4:['Abmaj9','0:32:10 12:39:2','0:7 10:4','2:67:2 4:70:3 7:72:5.8:1.05 13:75:4'],
  5:['Abm6','0:32:13','1:12','1:71:6 9:68:6'],
  6:['Eb/G,Bb13','0:31:5 8:34:5','0:5 8:4','0:67:6 8:65:1 10:62:2'],
  7:['Eb69','0:39:14','0:14','0:63:13:.91']
});
const riff='0:38:2.4 3:38:1 6:41:1.3 7:43:2 10:45:1.4 14:36:1.5';
const snap='3:77:1 5:76:1 6:72:2 10:69:1.5';
const funkA=[
 ['Dm9',riff,'',''],
 ['Dm9','0:38:3 5:45:1 6:48:1 8:50:2 11:41:1 14:36:2','2:1.4 10:2',''],
 ['Dm9',riff,'3:1 10:1.5',snap],
 ['G13','0:31:4 6:38:1.5 9:41:1 10:43:2 14:37:1.6','0:2 9:1.5','0:71:2 6:69:1 9:67:2'],
 ['Dm9',riff,'3:1 10:1.5',snap],
 ['Dm9','0:38:3 5:45:1 6:48:1 8:50:2 11:41:1 14:36:2','2:1 7:1.7 14:1.5',''],
 ['G13','0:31:2 3:31:1 6:35:1 7:36:2 10:38:1.4 14:41:1.5','6:1.6 14:1','3:76:1 5:74:1 6:71:2 10:69:1 14:67:2'],
 ['G13,A7#9','0:43:2 6:38:1 8:33:2 11:40:1 14:37:1','0:2 8:2','0:71:2 8:72:2']
];
const funkB=[
 ['Bbmaj9','0:34:5 7:41:2 10:45:1 14:34:1.4','0:7 10:3','0:74:6 7:72:1 10:69:3'],
 ['C9','0:36:4 6:43:1 7:46:3 11:48:1 14:37:1.5','2:2 7:4','2:70:2 7:67:5'],
 ['Dm9',riff,'3:1 10:1.5',snap],
 ['Dm9','0:38:4 6:41:1 7:43:1 9:45:2 12:48:2 14:45:1','2:1.5',''],
 ['Bbmaj9','0:34:6 7:41:1.5 10:45:2 14:34:1.5','0:7 10:2','0:74:4 5:77:1 7:81:3 11:77:2'],
 ['C9','0:36:6 7:43:2 10:46:1 14:36:1.6','0:5 7:4','0:76:5 7:74:2 10:70:3'],
 ['Gm9','0:31:3 5:38:1 7:41:3 12:43:3','3:2 10:1','3:74:1 5:72:1 6:69:2 10:67:2'],
 ['A7#9','0:33:2 6:40:1 8:45:1.5','0:2 8:1.5','0:72:2 8:73:1.5']
];
const funkLast=turn(funkA,{
  0:funkA[2],1:['Dm9','0:38:2 3:38:1 6:41:1 7:43:2 10:45:2 14:36:1','6:1 10:2',''],
  2:['Dm9',riff,'',''],3:['G13','0:31:4 6:38:1.4 9:41:1 10:43:2 14:37:1.6','2:1 8:2',''],
  5:['G13',funkA[3][1],'0:2 7:1 14:1','0:71:2 7:74:1.5 10:76:1 14:79:1'],
  6:['Bbmaj9,A7#9','0:34:3 6:41:1 8:33:2 14:37:1.5','0:3 8:2','0:77:3 8:76:2 14:73:1.5'],
  7:['Dm9','0:38:2 3:38:1 6:41:1 7:43:2 10:38:2','0:2 10:2','0:74:2 10:69:2']
});

// The pianist's pickup starts after the bass. Two passes on the first
// eight deliberately do not have the same answer. A two-feel opens to four.
const call='6:69:2 8:72:4.6 14:74:2';
const jazzA=[
 ['Gm9','0:31:7 8:38:7','0:4 8:3',call],
 ['C13','0:36:7 8:31:4 12:34:3.8','2:3 10:4','0:76:5 6:74:2 8:72:2 10:69:4'],
 ['Fmaj9','0:29:7 8:36:7','0:7','0:67:3 4:69:8'],
 ['D7b9','0:38:7 8:33:3.9 12:32:3.8','6:2 12:3',''],
 ['Gm9','0:31:7 8:38:7','0:5 10:4',call],
 ['C13','0:36:6 8:43:3.9 12:42:3.9','2:3 10:3','0:76:3 4:79:3 10:77:4 14:76:2'],
 ['F6,D7','0:41:7 8:38:7','0:4 10:4','0:72:6 10:69:4'],
 ['Gm7,C7','0:31:7 8:36:4 12:32:3.7','0:2 8:2','0:70:2 8:67:2']
];
const walk=(row,notes,changes={})=>{
  const [ch,,comp,mel]=row;
  return [changes.ch||ch,notes.split(' ').map((p,i)=>i*4+':'+p+':3.91').join(' '),changes.comp??comp,changes.mel??mel];
};
const walking=['31 34 38 37','36 34 33 31','29 33 36 37','38 36 33 32','31 34 38 37','36 40 43 42','41 40 38 36','31 34 36 32'];
const jazzSecond=jazzA.map((row,i)=>walk(row,walking[i],[
  {comp:'2:2 10:3'}, {mel:'0:76:4 6:72:2 10:69:4'},
  {mel:'0:67:8'}, {mel:'6:66:2 8:69:2 12:72:3'},
  {mel:'0:70:7',comp:'0:4 12:2'}, {mel:'',comp:'6:3'},
  {ch:'Fmaj9',mel:'6:69:2 8:72:4'}, {ch:'Fm7,Bb7',mel:'0:68:5 10:74:3'}
][i]));
jazzSecond[6][1]='0:41:4 4:40:4 8:38:4 12:36:4';
jazzSecond[7][1]='0:41:4 4:36:4 8:34:4 12:31:4';
const jazzBridge=[
 ['Ebmaj9','39 41 43 38','0:7 14:1.7','0:77:8 10:74:2 12:70:3'],
 ['Eb6','39 38 36 35','4:3','0:67:8'],
 ['Cm7','36 38 39 43','2:2 10:3','6:67:2 8:70:3 14:72:2'],
 ['F13','41 39 36 35','0:6 10:2','0:74:5 6:72:2 8:69:4'],
 ['Bbmaj9','34 36 38 40','0:4 8:3','0:65:6 8:69:3 14:72:2'],
 ['Bbm6','34 37 36 34','2:4 10:4','0:73:6 8:70:3 14:68:2'],
 ['Am7,D7b9','33 36 38 32','0:4 10:3','0:67:4 6:64:2 8:66:2 12:69:3'],
 ['Gm9,C13','31 34 36 32','0:3 8:3','0:70:4 8:69:3']
].map((row,i)=>walk(row,row[1]));
const jazzLast=jazzA.map((row,i)=>walk(row,walking[i],[
  {},{}, {mel:'0:67:3 4:69:5 10:72:1.8'}, {mel:'0:69:4 6:66:3'},
  {mel:call},{mel:'0:76:3 4:74:2 6:72:2 10:69:3'}, {}, {}
][i]));
jazzLast[6]=['Gm9,C13','0:31:7 8:36:5','0:4 8:5','0:70:4 8:67:4'];
jazzLast[7]=['F69','0:29:14','0:14','0:65:12'];
export const tunes={
  light:{name:'Folded Light',template:'window-seat',tonic:'E♭',mode:'major',tempo:82,
    sections:[soulA,soulB,soulLast],gaps:[3,8,9,10,11,18,19],contrast:8,back:16},
  change:{name:'Loose Change',template:'crosswalk',tonic:'D',mode:'dorian',tempo:104,
    sections:[funkA,funkB,funkLast],gaps:[0,1,8,9,10,11,18,19],contrast:8,back:16},
  rain:{name:'Rain Check',template:'late-lunch',tonic:'F',mode:'major',tempo:148,
    sections:[jazzA,jazzSecond,jazzBridge,jazzLast],gaps:[3,10,11,12,13,16,17,18,19,26,27],contrast:16,back:24}
};
// Build the entire phrase before the performance starts. The pianist has
// a fixed, playable right-hand part. Search left-hand shapes under it.
// Guard the melody before scoring harmonic coverage or finger travel.
const read=s=>s?s.split(' ').map(x=>x.split(':').map(Number)):[];
function connect(strokes){
  let prev=[];
  for(const s of strokes){
    const {pcs,above}=s, pool=[];
    for(let n=48;n<=67;n++)if(pcs.includes(n%12)&&n<above-1)pool.push(n);
    const choices=[];
    for(const [i,a] of pool.entries())for(const b of pool.slice(i+1)){
      if(b-a<3||b-a>11)continue;
      for(const c of [0,...pool.filter(n=>n>=b+2&&n<=a+11)]){
        const v=c?[a,b,c]:[a,b], classes=v.map(x=>x%12);
        const lost=k=>pcs[k]!=null&&!classes.includes(pcs[k]);
        const cost=7*lost(1)+6*lost(3)+1.6*lost(4)+.8*classes.includes(pcs[0])+
          .21*Math.abs(a-53)+.09*Math.abs(v.at(-1)-62)+(c?0:above>=65?1.4:.4);
        let best=Infinity,parent;
        for(const r of prev){
          const d=Math.abs(a-r.v[0])+Math.abs(v.at(-1)-r.v.at(-1));
          const score=r.cost+.36*d-.55*v.filter(n=>r.v.includes(n)).length;
          if(score<best){best=score;parent=r}
        }
        choices.push({v,cost:cost+(parent?best:0),parent});
      }
    }
    if(!choices.length)throw Error('Unplayable voicing '+JSON.stringify(s));
    prev=choices;
  }
  let node=prev.sort((a,b)=>a.cost-b.cost)[0];
  for(let i=strokes.length-1;i>=0;i--,node=node.parent)strokes[i].notes=node.v;
}

export function write(T,id,mode='hook',shift=0,tempo=tunes[id].tempo){
  const t=tunes[id], jazz=id==='rain',funk=id==='change',soul=id==='light';
  const rows=t.sections.flat(),base={tonic:t.tonic,mode:t.mode};
  const sections=t.sections.map((bars,i)=>({id:'c'+i,name:(jazz?['A','Variation','Bridge','Return']:['A','Bridge','Return'])[i],
    energy:i===1?4:3,bars:bars.length,mute:{},fill:false,
    chords:bars.map(([token])=>token.split(',').map(c=>T.parseChord(c,base)))}));
  const key={...base};
  if(shift)key.tonic=T.pcName((T.tonicPc(base)+shift+12)%12,base);
  const events=[],actions=[],strokes=[],beat=60/tempo;
  const time=x=>{
    const q=Math.floor(x/4),r=x/4-q;
    const mid=jazz?.625:soul?.515:.5;
    return (q+(r<=.5?2*r*mid:mid+(r-.5)*2*(1-mid)))*beat;
  };
  const ending=rows.length*16;
  const db=(bar)=>[.98,.92,1,.94,.99,1.04,1.03,.94][bar%8]*(bar>=t.contrast&&bar<t.back?1.04:1);
  const pitch=(inst,start,n,len,v,role,delay)=>{
    let p=n+shift;
    if(inst==='bass'){while(p<28)p+=12;while(p>50)p-=12}
    const on=time(start)+delay,off=time(start+len)+delay;
    actions.push({inst,n:p,on,off,v,role});
  };
  for(const [bar,[,low,shell,tune]] of rows.entries()){
    const b=bar*16,last=bar===rows.length-1;
    const line=read(tune);
    const active=mode==='hook'||(mode==='pocket'&&!t.gaps.includes(bar)&&
      (bar<3||bar===t.back||bar===t.back+1||bar>=rows.length-2||bar===t.contrast+5));
    for(const [i,[s,n,l,accent=1]] of line.entries()){
      if(!active)continue;
      // Lean toward the apex. Back away from a high note on the descent.
      const peak=line.findIndex(x=>x[1]===Math.max(...line.map(y=>y[1])));
      const weight=i===peak?1.04:i>peak?.90:i===0?.94:.99;
      const velocity=(soul?.51:funk?.484:.51)*db(bar)*accent*weight*(n>=76?.94:1);
      const delay=jazz?(s%4===0?.016:.002):soul?(.013+(i===0?.009:0)+(i>peak?.004:0)):.003;
      pitch('keys',b+s,n,l*(funk?.79:soul?1.035:.99),velocity,'lead',delay);
    }
    const chordRows=sections[Math.floor(bar/8)].chords[bar%8];
    for(const [i,[s,len]] of read(shell).entries()){
      const ch=chordRows[+(s>=8&&chordRows.length===2)];
      const above=Math.min(70,...line.filter(([x,,d])=>x+d>s-.15&&x<s+len+.15).map(a=>a[1]));
      strokes.push({start:b+s,bar,len,above,pcs:T.chordPcs(ch,base),i});
    }
    for(const [i,[s,n,l]] of read(low).entries()){
      const v=(jazz?.626:.61)*db(bar)*(s===0?1.055:s%4===0?.98:l<1.2?.69:.89);
      pitch('bass',b+s,n,l*(jazz?.995:funk?.90:.96),v,'bass',jazz?0:soul?.006:.002);
    }
    const hit=(s,p,v,delay=0)=>events.push({inst:'drums',k:'hit',p,t:time(b+s)+delay,v:v*db(bar)});
    if(last&&!funk){hit(0,'K',.49);hit(0,jazz?'R':'H',.40);continue}
    const odd=bar%2, bridge=bar>=t.contrast&&bar<t.back;
    if(jazz){
      const airy=bar<8||bar===22||bar===23;
      for(const s of [0,4,8,12]){
        hit(s,'R',s%8?.555:.45);
        if(s%8)hit(s,'P',.54,.002);
        if(!airy||s%8===0)hit(s,'K',s===0?.32:.21);
      }
      for(const s of [6,14])if(!airy||s===14||odd)hit(s,'R',s===6?.31:.385);
      if([1,5,11,17,21,25].includes(bar))hit(10,'S',.255,.002);
      if([3,7,13,18,23,29].includes(bar))hit(6,'S',.32,.004);
      if(bar===15||bar===23){hit(8,'S',.22);hit(12,'S',.29);hit(14,'S',.39)}
    }else if(soul){
      const short=bar===15;
      const kicks=[[0,7,10],[0,7,14],[0,9,12],[0,6,10]];
      for(const x of (short?[0,8]:kicks[bar%4]))hit(x,'K',x===0?.65:x===7?.46:.54);
      for(const x of (short?[4]:[4,12]))hit(x,bridge?'S':'X',bridge?.42:x===4?.47:.51,.017);
      for(let x=0;x<(short?11:16);x+=2){
        if(bar===8&&x%4)continue;
        hit(x,'H',[.35,.22,.29,.235][x/2%4]*(odd?.93:1),x%4?.002:.006);
      }
      if(bar%4===1)hit(11,'S',.118,.009);
      if([7,13,21].includes(bar)){hit(13,'H',.14);hit(15,'H',.18)}
    }else{
      const stop=last?11:bar===15?9:16;
      const ks=bridge&&bar%8<2?[0,7,10]:odd?[0,6,8,14]:[0,3,7,10];
      for(const x of ks)if(x<stop)hit(x,'K',x===0?.68:x===3?.4:.58);
      for(const x of [4,12])if(x<stop)hit(x,'S',x===4?.62:.58,.004);
      for(let x=0;x<stop;x+=2)hit(x,'H',[.39,.265,.33,.26,.416,.24,.35,.295][x/2],x%4?.001:.003);
      if(stop===16){
        if(odd)hit(9,'S',.14);else hit(11,'S',.13);
        if(bar%4===1){hit(3,'H',.17);hit(7,'H',.18)}
        if(bar%8===7){hit(13,'S',.17);hit(15,'S',.32)}
      }
    }
  }
  connect(strokes);
  for(const {bar,start,len,notes,i} of strokes){
    const delay=funk?.002:soul?.012:.008;
    for(const [j,n] of notes.entries()){
      const v=(funk?.39:soul?.387:.345)*db(bar)*(i?.93:1)*(j===notes.length-1?1.04:.875);
      pitch('keys',start,n,len*(funk?.84:.95),v,'harmony',delay+j*(funk?.002:.005));
    }
  }
  // Align every release with its own attack, including repeated tones
  // where a held shell would otherwise cut off the pianist's new phrase.
  actions.sort((a,b)=>a.on-b.on);
  const live=new Map();
  for(const n of actions){
    const k=n.inst==='bass'?'bass':n.inst+n.n,prior=live.get(k);
    if(prior)prior.off=Math.min(prior.off,n.on-.008);
    live.set(k,n);
  }
  for(const {inst,on,off,n,v} of actions){
    if(off<=on+.018)throw Error(id+' collision '+[on,n,off]);
    events.push({inst,t:on,k:'on',n,v,...(inst==='bass'?{art:'pluck'}:{})},
      {inst,t:off,k:'off',n,...(inst==='keys'?{t0:on}:{})});
  }
  events.sort((a,b)=>a.t-b.t);
  return {id,mode,tempo,key,sections,events,actions,strokes,length:time(ending),title:t.name};
}

