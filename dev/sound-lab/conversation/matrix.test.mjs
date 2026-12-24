import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {session} from '../../tools/sound_audit.mjs';

const ctx=vm.createContext({});
ctx.window=ctx;
for (const f of ['music-brain.js','partner.js']) vm.runInContext(readFileSync(f,'utf8'),ctx);
const B=ctx.IVPartner.Brain;
const {band}=await session();
const {STYLES,METERS}=band.mods.styles;
const standIn={shuffle:'blues',electronic:'pop',soft:'folk',hiphop:'soul',reggae:'funk'};

// One short release and one sustained across the bar. Repeat in the
// style's own metre, at the actual pulse rate, across all solo voices.
// Exercise both call conditions at the same seed and compare attacks.
test('moving only a release changes the played response in all 57 styles and all 20 lead voices',t=>{
  let pairs=0,sounded=0,waited=0,changed=0;
  for (const [style,bandStyle] of Object.entries(STYLES)){
    const meter=METERS[bandStyle.meters[0]];
    const {beats:bpb}=meter, compound=meter.unit==='dotted quarter';
    const family=B.BAND_FAMILY[style]||'pop';
    const per=B.PERSONAS[standIn[family]||family];
    const tempo=bandStyle.tempo/(meter.scale||1);
    const chart=B.buildChart({tokens:['Imaj7','IVmaj7','ii7,V7','Imaj7'],bpb,compound,tonicPc:7});
    const unit=compound?1/3:.5;
    const beats=bpb*2;
    for (const [voice,inst] of Object.entries(B.INSTRUMENTS)){
      const label=style+' '+voice;
      function play(over) {
        const p=B.Partner({chart,bandStyle,style,inst,per,tempo,turnBars:2,roles:'answer',
          conversation:true,seed:pairs+31,candidates:3,
          set:{complexity:3,busy:3,register:'mid',dynamics:'expressive',feel:'natural',swing:'match'}});
        const taps=[67,71,74,72].map((midi,j)=>({
          midi,beat:beats-unit*(5-j),vel:[.52,.67,.76,.64][j],d:j===3&&over?unit*4.6:unit*.62}));
        const plan=p.plan(p.turnAt(beats),p.hear(taps,p.turnAt(0)));
        assert.ok(plan.notes.length>0,label);
        const start=over?unit*2.6:0;
        let release=start;
        for (const n of plan.notes){
          const attack=n.warpB+n.dt*tempo/60;
          const grace=(n.orn.grace?.ahead||0)*tempo/60;
          assert.ok(attack-grace>=start-1e-6,label);
          assert.ok(attack>=release-1e-6,label);
          release=attack+n.len;
          assert.ok(n.len>0 && release<=beats,label);
          assert.ok(inst.lo<=n.midi && n.midi<=inst.hi,label);
          assert.ok(n.vel>0 && n.vel<=1,label);
          sounded++;
        }
        return plan.notes;
      }
      const a=play(false), b=play(true);
      if (a[0].b<b[0].b)waited++;
      if (a.map(e=>e.midi).join()!==b.map(e=>e.midi).join())changed++;
      pairs++;
    }
  }
  assert.equal(waited,pairs);
  assert.ok(changed>0);
  t.diagnostic(JSON.stringify({pairs,sounded,waited,changed}));
});
