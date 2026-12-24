// Times in seconds. A player can move between surfaces during a rest.
// Rebound reduces the effort of the second stroke on the same surface.
const hands=['RH','LH'];
const distance={H:-2,O:-2,S:-1,T:0,M:1,F:2,R:2,B:2,C0:-1,C1:2};
const drum=lane=>({O:'H',B:'R'}[lane]??lane);

export class Hands {
  constructor(){
    this.last=new Map();
  }

  // A catch occupies the free hand at the instant of damping and
  // keeps it there long enough to stop the plate.
  catch(lane,at,limb='LH'){
    if(!['C0','C1'].includes(lane)||!hands.includes(limb))throw RangeError('Invalid catch');
    const last=this.last.get(limb);
    if(last&&at-last.at<.118+.016*Math.abs(distance[last.lane]-distance[lane]))return false;
    this.last.set(limb,{lane,at:at+.075,vel:0});
    return true;
  }

  play({lane,at,vel,optional=false}){
    if(!Number.isFinite(at)||at<0||!Number.isFinite(vel)||vel<=0)throw RangeError('Invalid stroke');
    const foot=lane==='K'?'RF':lane==='P'?'LF':null;
    if(!foot&&!Object.hasOwn(distance,lane))throw RangeError('Unknown drum '+lane);
    const choices=foot?[foot]:lane==='S'||lane==='C0'?['LH','RH']:hands;
    for(const limb of choices){
      const last=this.last.get(limb);
      const gap=last?at-last.at:Infinity;
      const same=last&&drum(last.lane)===drum(lane);
      const travel=last&&!foot?Math.abs(distance[last.lane]-distance[lane]):0;
      const recovery=foot?.084:same?.069:.079+.016*travel;
      if(gap<recovery||(optional&&gap<.102))continue;
      // A tap just after a hard stroke has less height to work with.
      // Let that effect disappear as the wrist has time to lift.
      const load=Math.max(0,1-(gap-recovery)/.165)*(last?.vel??0);
      const force=Math.min(1,vel*(1-load*(same?.12:.21)));
      this.last.set(limb,{lane,at,vel:force});
      return {limb,vel:force};
    }
    return null;
  }
}
