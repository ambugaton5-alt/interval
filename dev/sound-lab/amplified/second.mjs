// The other chair in study 5. Each row is one bar, starting at Copper
// Line bar 25. Each gesture gives the sixteenth, grip, pick strength,
// first contact in ms, hold in beats and sweep across the strings in ms.
// m and u are the down and up picks on palm-muted low E.
const score=[
  [[0,'E',77,1.14,.408,3.47],[2,'m',71,2.81,.186],[4,'m',81,1.52,.233],[6,'m',68,2.43,.163],
   [8,'G',79,.69,.417,2.79],[10,'m',73,1.55,.211],[12,'m',84,.74,.249],[14,'m',69,1.97,.182]],
  [[0,'E',76,2.06,.395,3.38],[2,'m',72,2.61,.197],[4,'m',82,1.32,.224],
   [6,'A',81,.42,.892,2.83],[10,'m',72,1.72,.179],[12,'G',78,2.33,.878,3.28]],
  [[0,'E',79,.81,.427,2.99],[2,'m',74,2.12,.209],[4,'m',85,1.03,.251],[6,'m',71,1.77,.171],
   [8,'G',77,2.19,.381,3.14],[10,'m',69,2.34,.178],[12,'m',81,1.21,.235],[14,'m',67,.54,.153]],
  // Lift from C early for the shift. Cut the D before the rest.
  [[0,'C',80,.53,1.847,2.92],[8,'D',77,1.87,1.346,3.44]],
  [[0,'E',83,.83,.429,2.61],[2,'m',75,1.29,.216],[4,'m',88,.49,.256],[6,'m',72,1.41,.183],
   [8,'G',80,1.01,.412,2.96],[10,'m',73,2.42,.199],[12,'m',86,.69,.241],[14,'m',72,2.65,.192]],
  [[0,'E',78,1.43,.411,3.21],[2,'m',69,1.98,.181],[4,'m',85,.77,.219],
   [6,'A',80,1.14,.871,2.74],[10,'m',69,2.64,.164],[12,'G',81,.95,.902,2.96]],
  // Pull the heel back through eight alternate strokes. Each upstroke
  // is lighter while the length of the note continues to grow.
  [[0,'E',80,1.05,.387,2.84],[2,'m',70,1.89,.174],[4,'m',82,.94,.221],[6,'m',68,1.75,.152],
   [8,'m',74,.87,.103],[9,'u',63,1.94,.114],[10,'m',78,1.26,.122],[11,'u',66,2.21,.131],
   [12,'m',82,.67,.146],[13,'u',72,1.85,.157],[14,'m',88,.61,.169],[15,'u',77,1.32,.183]],
  [[0,'C',81,.62,.356,2.77],[4,'D',79,1.41,.341,3.02],[8,'E',82,.78,5.698,3.36]]
];
const grips={E:'022xxx',G:'355xxx',A:'x022xx',C:'x355xx',D:'x577xx',m:'0xxxxx',u:'0xxxxx'};
const tuning=[40,45,50,55,59,64];

export function second(pass=0){
  if(!Number.isSafeInteger(pass)||pass<0)throw Error('Invalid second guitar pass');
  const events=[];
  // On the repeat, lean into A and the second half of the climb.
  // The returning E backs off a little. The last three hits stay firm.
  const contour=pass%2?[-1,2,1,-1,-2,2,1,1]:[0,0,0,0,0,0,0,0];
  for(const [i,row] of score.entries()){
    for(const [slot,grip,touch,lag,hold,span=0] of row){
      const bar=25+i,beat=(bar-1)*4+slot/4;
      const palm=!span,dir=grip==='u'?'up':'down';
      const lift=contour[i]*(slot<8?.6:1);
      const start=lag-.15*lift;
      const spread=span-.08*lift;
      const release=hold+lift*(palm?.003:.008);
      let pick=0;
      for(const [str,f] of [...grips[grip]].entries()){
        if(f==='x')continue;
        const fr=Number(f);
        // The open bass string takes a little longer to clear the pick.
        const middle=grip==='E'||grip==='A'?.56:.46;
        const offsetMs=start+spread*[0,middle,1][pick];
        const v=(touch+lift-[0,grip==='G'?6:3,9][pick])/100;
        events.push({id:'r/'+bar+'/'+slot+'/'+str,inst:'guitar',beat,str,fr,n:tuning[str]+fr,
          offsetMs,v,art:palm?'palm':'ring',dir,duration:release,move:!palm&&release<.75?1:0});
        pick++;
      }
    }
  }
  return events;
}
