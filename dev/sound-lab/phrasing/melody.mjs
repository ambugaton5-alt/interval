// A new reading of the D–A–D call. Positions and lengths in sixteenths.
// 'h' continues the same fretted string. 'f' is a fingertip attack.
// 'x' is a lightly stopped string. Numeric marks are recorded bends.
export function melody(id){
  const soft=id==='low',out=[];
  function phrase(bar,row){
    for(const [offset,midi,length,v,mark,ms=0] of row){
      const e={part:'guitar',b:4*(bar-1)+offset/4,midi,d:length/4,vel:v/100,ms};
      if(typeof mark==='number')e.bendIndex=mark;
      if(mark==='h'||mark==='l'&&soft)e.art='join';
      else if(mark==='f'||soft&&!mark&&v<=52)e.art='finger';
      else if(mark==='x'&&!soft)e.palm=true;
      out.push(e);
    }
  }
  // D rings into the first answer. The small C sharp is a pickup.
  phrase(1,soft?
    [[0,50,2,56,'f'],[2,57,1,43,'f',7],[3,62,2.8,61,,11],[6,65,1,64],[7,64,3,51,'h'],[10,62,8.7,57,'f',-6]]:
    [[0,50,1.25,63],[2,57,.72,51,'x'],[3,62,2.1,69],[6,65,1,66],[7,64,2,51,'h'],[10,62,4.7,62],[15,57,.85,37,'x']]);
  phrase(2,[[5,64,4.65,54,'f',12],[11,60,2,49],[13,61,1,52,'h'],[14,62,5.38,64,,-6]]);
  if(soft)phrase(3,[[5,57,1.03,39],[7,60,1,50],[8,62,1.65,56,'h'],[11,65,10,66,554,6]]);
  else phrase(3,[[4,50,1,43,'x'],[7,57,1.4,57],[9,60,1,49],[10,62,2,61,'h'],[13,65,2,68],[15,67,4.7,57,'h']]);
  phrase(4,[[6,69,1,63],[7,70,2.4,55,'h'],[10,69,2,63],[12,67,1.75,51,'h'],[14,65,5.68,56,'f',-7]]);
  // The high D arrives before the root. A falling third gives the
  // pianist a way in. Leave enough quiet for a real second phrase.
  phrase(5,soft?
    [[5,64,1,49],[6,65,1.8,51,'h'],[9,69,2.3,62],[12,73,2,64],[14,74,4.3,71,'h']]:
    [[4,60,.8,42,'x'],[6,64,1,53],[7,65,1,51,'h'],[9,69,1.45,63],[11,72,1.6,64],[13,73,1,54,'h'],[14,74,5,73]]);
  phrase(6,[[6,69,2.6,61,,-4],[9,65,1.45,49,'f',12],[11,62,10.5,59,,9]]);
  // A low word under the piano, then climb through the turnaround.
  if(soft)phrase(10,[[10,52,2.34,39,'f'],[13,55,1,45],[14,57,4.2,42,'h']]);
  else phrase(10,[[3,52,.9,41,'x'],[7,57,.94,49,'x'],[11,55,2,47],[13,52,2,39,'h']]);
  phrase(11,[[11,58,1.6,43],[14,62,2,56],[16,64,3.6,47,'l'],[21,67,2.44,54],[24,64,1.7,48],[27,61,1.4,50,'f'],[29,62,6.8,63]]);
  phrase(13,soft?
    [[5,65,1.6,52],[8,69,3,63],[11,72,4.2,62,'h'],[16,71,5.38,63],[22,69,1,52],[23,67,1.65,53,'h'],[26,65,1.4,48],[28,64,1,45,'h']]:
    [[4,57,.9,43,'x'],[6,62,1,46],[7,65,2,66,'h'],[10,69,1.33,67],[12,72,2,71],[14,74,2.7,64,'h'],
     [17,71,3.5,63],[22,69,1,62],[23,67,1.25,57,'h'],[25,65,.8,61],[27,64,1.3,56]]);
  // The A bends into the minor third of G, then the entire group
  // punctuates the suspension. Leave the pickup to the guitarist.
  phrase(14,[[14,69,10.8,68,560,-5]]);
  phrase(15,[[10,69,1,62],[11,67,1.7,56,'h'],[14,65,1.3,57],[16,62,3.6,68],[22,61,1.6,56]]);
  phrase(16,[[11,50,1.45,51,'f'],[13,57,1.05,48],[15,62,3.65,65,,-9]]);
  // The returning head starts an octave up. Change the length of the
  // answer and carry one finger down a semitone across the chord.
  phrase(17,[[4,69,2,62],[6,72,2.15,63,'l'],[9,69,1.6,59],[12,65,1,53],[13,64,1.72,48,'h'],[15,62,5.4,58,'f']]);
  phrase(18,[[6,65,2.3,56],[9,62,1.25,51],[12,59,4,66],[16,58,4.9,58,'h'],[22,62,1.1,51],[24,65,2,60],[26,69,4.57,68,'l']]);
  phrase(20,soft?
    [[1,67,1.88,57],[4,65,1,49],[5,64,3.8,51,'h'],[10,62,1.5,47,'f'],[13,60,5,50]]:
    [[0,67,1.29,63],[3,65,1,61],[4,64,2.5,51,'h'],[7,60,1,43,'x'],[9,62,2,61],[11,60,1,49,'h'],[14,57,3.9,58]]);
  phrase(21,[[4,60,1,49,'f'],[5,62,2.17,53,'h'],[8,64,2,55],[10,65,1.19,53,'h'],[12,69,2.25,63],[15,72,3.24,66]]);
  phrase(22,[[4,70,2,57],[6,69,2.53,51,'h'],[10,65,1.66,52],[12,62,3.1,49,'l']]);
  phrase(23,[[1,64,2,45,'f'],[3,67,2.1,58,'h'],[7,64,1.7,44],[10,61,3.42,54],[14,57,1.02,36,'f'],[16,62,13.78,57]]);
  return out;
}
