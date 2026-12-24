// Still Moving. Clean guitar at 96 bpm, four quarters to the bar.
// Beat from the start of the named bar, pitch, weight, placement in ms,
// articulation, then an optional lift before the next attack in ms.
export function guitar(){
  const notes=[];
  const ms=t=>t/625;
  function phrase(bar,end,line){
    const start=4*(bar-1);
    const times=line.map(([beat,,,lag=0])=>start+beat+ms(lag+(beat*4%2?18:0)));
    for(const [i,[,midi,weight,,art,lift=28]] of line.entries()){
      const b=times[i];
      // The fretting finger carries the sound all the way into a slur.
      const until=i+1===line.length?start+end:times[i+1]-ms(line[i+1][4]==='join'?0:lift);
      notes.push({part:'guitar',b,d:until-b,midi,vel:weight/100,...(art?{art}:{})});
    }
  }

  // The fifth and the octave. The E lasts through two beats of bar two,
  // with just enough air for the quiet A before C rises through C♯.
  phrase(1,6.04,[
    [0,50,64],[.5,57,47,13,'finger'],[.75,62,63,4,,50],
    [1.75,65,70,3],[2.5,64,52,7,'join',16],[2.75,62,56,0,,52],
    [3.5,57,41,10,'finger',42],[4,64,63,6]
  ]);
  phrase(2,7.72,[
    [2.5,57,40,8,'finger',62],[3.5,60,56,4],[3.75,61,47,1,'join',22],
    [4,62,64,-5,,45],[5.25,57,44,4,'finger'],[5.5,60,49,10],
    [5.75,62,57,-2,'join',20],[6.5,65,66,8],[6.75,64,48,3,'join']
  ]);

  // Carry the D across the bar line. Two quick pickups interrupt the
  // climb. The high D arrives a sixteenth before the bass comes home.
  phrase(3,16.88,[
    [3.75,62,61,5],[4.5,69,59,8],[4.75,70,51,3,'join',36],
    [5.5,69,56,12],[5.75,67,46,-4,'join',21],[6,65,59,9,,46],
    [6.75,64,57,1],[7,65,47,5,'join',16],
    [7.75,67,63,0],[8.5,69,58,8],[9.25,72,68,-2],
    [9.75,69,54,-3,'join',18],[10,67,59,9],
    [10.75,69,59,6,'join',32],[11.5,73,61,4],[11.75,74,69,-5,'join',49],
    [12.75,69,55,4],[13.75,65,47,-3,'finger',28],[14,62,63,6]
  ]);

  // Only answer the ends of the bass and piano phrases. Carry the same
  // G into the second answer but let its last note lead to D.
  phrase(10,3.81,[
    [2.5,64,45,14,'finger'],[2.75,67,39,4,'join',47],[3.5,64,40,11,'finger']
  ]);
  phrase(12,3.94,[
    [2.75,67,51,4],[3.25,64,42,2,'join',19],[3.5,61,46,7,'finger']
  ]);

  // A higher echo of the opening fifth. Give the major third of G
  // time to ring, then lower just that note for the turn to minor.
  phrase(13,6.51,[
    [0,62,61,3],[.5,69,54,11],[.75,72,63,4,'join',39],
    [1.75,69,54,2,'finger'],[2.5,65,56,12],[2.75,64,48,-1,'join',17],
    [3,62,50,10,,63],[3.75,64,58,-5],[4.5,65,51,3,'join',22],
    [5.25,62,51,5,'finger'],[5.5,57,45,13,'finger']
  ]);
  phrase(14,6.82,[
    [2.75,59,57,-2],[4,58,54,8,'join',41],
    [5.25,62,54,4],[5.5,65,59,8,'join',27],[6.25,69,62,-5]
  ]);
  phrase(15,5.96,[
    [3.25,67,51,5,'finger'],[3.5,65,55,8],[3.75,64,45,-3,'join',24],
    [4.5,62,45,11,'finger'],[5,60,50,13]
  ]);

  // A long arch, then the falling third from the first phrase. Slip
  // a quiet A between C♯ and the final D with its own vibrato.
  phrase(17,7.41,[
    [0,57,55,-6],[.5,60,47,8,'finger'],[.75,62,54,3,'join',22],
    [1.5,64,56,11],[1.75,65,49,2,'join',19],[2.5,69,63,-4],
    [3.5,72,69,9],[4.25,70,53,3,'join',33],
    [5,69,56,6],[5.75,65,47,-4,'finger'],[6,62,50,2,'join',46],
    [6.75,60,45,6,'finger']
  ]);
  phrase(18,11.35,[
    [3.75,62,55,5],[4.5,64,48,9,'join',25],[5,67,58,4],
    [5.75,64,46,-3,'join',18],[6.5,61,52,6,,55],
    [7.5,57,38,9,'finger',24],[8,62,58,0]
  ]);
  return notes;
}
