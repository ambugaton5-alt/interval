// Four sixteenths per beat. Slot zero is the first downbeat after the pickup.
export const bpm=104, beat=60/bpm, step=beat/4, rate=48000;
export const slotOf=(bar,s=0)=>(bar-1)*16+s;
export const time=(slot,ms=0)=>.13+beat+slot*step+ms*.001;
export const frame=(slot,ms=0)=>Math.round(time(slot,ms)*rate);
export const frames=frame(slotOf(33),2000);
export const seconds=frames/rate;
