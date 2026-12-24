// Private 19.4 audition. Runs at the arranger's last ensemble pass, before
// the plan is hashed, the engine is scheduled or the WAV is rendered.
function support(events,{style,rows,spb,t0,foreground},part){
  if(!['funk','neosoul'].includes(style)||!(part==='trio'||part===(style==='funk'?'comp':'pocket')))return null;
  const score=events.filter(e=>e.inst!=='gtr'&&e.inst!=='gtr2');
  const cuts=events.length-score.length;
  events.length=0;
  for(const e of score)events.push(e);
  // A guitar player's part, with no change to the piano, kick or bass.
  // A clipped double stop on the inside strings. The pianist gets the turns.
  if(style==='funk'&&part==='comp'){
    const tuning=[40,45,50,55,59,64];
    let last=5;
    for(const row of rows){
      const {pcs,position:b}=row;
      if(!row.guitar||row.width!==1||![0,2,4].includes(b%8))continue;
      const start=t0+b*4*spb;
      const slot=b%8===0?7:10;
      const at=start+slot*spb/4+.008,off=at+(slot===7?.22:.29)*spb;
      if(foreground?.some(n=>n.b*spb+t0<off&&t0+(n.b+n.d)*spb>at)||
        score.some(e=>e.inst==='keys'&&e.k==='on'&&e.t>=start+spb&&e.t<start+4*spb))continue;
      const iv=n=>pcs.includes((pcs[0]+n)%12);
      const third=iv(4)?4:iv(3)?3:null,other=iv(10)?10:iv(11)?11:iv(9)?9:7;
      if(!third||!iv(other))continue;
      const guide=[third,other].map(d=>(d+pcs[0])%12);
      let best;
      for(const s of [2,3])for(let f=1;f<=10;f++)for(let g=1;g<=9;g++){
        const n=tuning[s]+f,m=tuning[s+1]+g;
        if(Math.abs(f-g)>2||m>64||!guide.includes(n%12)||!guide.includes(m%12))continue;
        const cost=Math.abs(last-f)+Math.abs(g-f)+Math.abs(m-61)*.6;
        if(!best||cost<best.cost)best={cost,n,m,s,f};
      }
      if(!best)continue;
      last=best.f;
      for(const [k,n] of [best.m,best.n].entries()){
        const s=best.s+1-k,v=(k?.39:.34)*(b%8===4?.87:1);
        events.push({t:at+.007*k,inst:'gtr',k:'pluck',s,n,v,lv:v,mute:0},
          {t:off+.004*k,inst:'gtr',k:'damp',s,fast:true,relMs:32});
      }
    }
  }
  if(style==='neosoul'&&part==='pocket'){
    // A written piano arrangement for Crosswalk. Each hand shares a voice
    // with the next grip where possible. Short replies on beats 3 and 4
    // come from the pianist's right hand.
    const chords=[
      [54,61,64,69], [52,58,61,66], [54,57,62,66], [56,62,66,71],
      [55,62,66,71], [55,61,66,71], [54,61,64,69], [55,59,62,67], [55,61,64,69],
      [54,59,62,67], [52,58,62,67], [50,57,62,66], [51,57,59,66],
      [55,62,66,71], [55,61,66,71], [54,61,64,69], [55,61,64,69], [54,61,64,69]
    ];
    // Written for the original changes only. Refuse an unrelated request.
    const roots=[2,6,11,4,4,9,2,4,9,7,7,2,11,4,9,2,9,2];
    if(rows.length!==roots.length||rows.some((r,i)=>r.pcs[0]!==roots[i]||
        !chords[i].every(n=>r.pcs.includes(n%12))))throw Error('Use the sixteen Crosswalk bars in D');
    const beat=b=>t0+spb*b,bar=4*spb;
    const keys=[],bass=[];
    function piano(n,t,off,v){
      const last=keys.findLast(k=>k.n===n);
      if(last&&last.off>t-.026)last.off=t-.026;
      keys.push({n,t,off,v});
    }
    // Melody notes with a little fall after the downbeat. The bass plays
    // through most of the left hand's rests, then leaves a breath at iv.
    const phrases=[
      [[2.68,66,.38],[3.52,64,.38]],[],
      [[2.52,69,.61]],[[3.28,66,.54]],
      [],[[2.68,69,.46],[3.48,67,.37]],
      [[2.76,66,.61]],[],[],
      [],[],[],[[3.52,63,.32]],
      [[2.69,67,.66]],[[3.22,66,.45]],[],[],[]
    ];
    const sounding=(inst,a,b)=>score.filter(e=>e.inst===inst&&e.k==='on'&&e.t>=a-.001&&e.t<b-.001);
    const held=new Map();
    for(const [i,r] of rows.entries()){
      const start=beat(r.position*4),end=start+r.width*bar;
      const split=r.width<1;
      const blocked=foreground?.some(n=>beat(n.b)<end&&beat(n.b+n.d)>start);
      const weight=[.97,.92,1.02,.94,.9,.95,1.02,.9,.96,.93,.86,.95,.98,1,.94,.92,.88,.95][i];
      if(sounding('keys',start,end).length){
        const a=start+[.024,.016,.033,.012,.03,.021,.036,.013,.025,.022,.034,.019,.031,.018,.03,.016,.025,.026][i];
        const len=split?1.61:[2.37,2.93,1.85,2.68,3.86,2.26,2.22,0,0,3.98,3.92,3.04,2.46,2.34,2.8,0,0,3.1][i];
        for(const [k,n] of chords[i].entries()){
          // Carry D through the entire Gmaj7 – Gm6 – D/F# change. The G
          // above it only has to fall to F# when the bass has moved.
          if(held.get(n)>start+.01)continue;
          const tie=i===9&&n===62?2:i===9&&n===67?1:i===4&&[55,66].includes(n)?1:0;
          const off=tie?start+bar*tie+spb*(i===4?1.76:i===9&&n===67?3.65:2.55):
            Math.min(end-.028,start+spb*len-.019*(3-k));
          const attack=a+[0,.009,.016,i%3===0?.057:.027][k];
          piano(n,attack,off,weight*[.55,.64,.59,.72][k]*(blocked?.74:1));
          held.set(n,off);
        }
        if(!blocked)for(const [j,[b,n,d]] of phrases[i].entries()){
          if(!r.pcs.includes(n%12))throw Error('Melody outside harmony '+i);
          const t=start+b*spb+.021;
          piano(n,t,Math.min(end-.045,t+d*spb),weight*(j?.53:.61));
        }
      }
      const low=sounding('bass',start,end);
      if(low.length){
        const root=low[0].n;
        const hit=(b,n,d,v)=>bass.push({n,t:start+b*spb+.009,
          off:Math.min(end-.044,start+(b+d)*spb),v:weight*v});
        const pickup=low.find(e=>e.t>=start+spb*3.42);
        const follow=!split&&[0,2,4,6,11,13].includes(i);
        hit(0,root,split?1.72:follow?2.07:i===10?3.14:3.38,.72);
        if(follow){
          const n=i===11?root:low[1]?.n??root;
          hit(2.29,n,.81,.56);
        }
        if(!blocked&&pickup&&[0,2,6,11,13].includes(i))hit(3.53,pickup.n,.36,.49);
      }
    }
    const stop=beat(64);
    const rhythm=score.filter(e=>e.inst==='drums'&&e.t<stop);
    events.length=0;
    for(const e of score)if(!['drums','keys','bass'].includes(e.inst))events.push(e);
    for(let b=0;b<16;b++){
      const start=beat(4*b);
      if(!rhythm.some(e=>e.t>=start&&e.t<start+bar))continue;
      const hit=(slot,p,v,lag=0)=>events.push({inst:'drums',k:'hit',p,v,t:start+slot*spb/4+lag});
      const phrase=b%4;
      hit(0,'K',.735+phrase*.015);
      if(b===7||b===14)hit(8,'K',.63);
      else if(b%2===0&&b!==8)hit(9,'K',.59,.005);
      else if(phrase===1&&b!==9)hit(7,'K',.54,.012);
      const rim=b<4||b===8||b===9||b===15;
      hit(4,rim?'X':'S',rim?.63:.53,.026);
      if(b!==15)hit(12,rim?'X':'S',rim?.59:.57,.032);
      if(phrase===3&&b<12)hit(10,'S',.18,.017);
      for(let h=0;h<8;h++){
        if((b===15&&h>=4)||(phrase===3&&h===7))continue;
        hit(h*2,h===7&&b===6?'O':'H',[.41,.27,.34,.3,.44,.25,.36,.29][h],
          h%2?.022+phrase*.003:.002);
      }
    }
    // Let the last D ring without a second block chord or crash.
    for(const [inst,line] of [['bass',bass],['keys',keys]])for(const {t,n,v,off} of line){
      events.push({t,inst,k:'on',n,v,...(inst==='bass'?{art:'pluck'}:{})},
        {t:off,inst,k:'off',n,...(inst==='keys'?{t0:t}:{})});
    }
  }
  return {cuts,part};
}
module.exports=support;
