import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Fluent } from '../../../../src/ensemble/fluent/fluent.mjs'
import { FAMILY } from '../../../../src/ensemble/styles.mjs'
import { T, chord, noteName, parseKey } from '../../../../src/ensemble/theory.mjs'
import { midi, explain } from '../reasons.js'
import { writer } from './answer.js'
import { part } from './part.js'
import { closure, continuation, contour, motion, position, tradition, weight } from './human.js'

const model = new Fluent(readFileSync(new URL('../../../../src/ensemble/fluent/fluent.bin',import.meta.url)))
const key = parseKey('D dorian'), scale = new Set(key.scale.map(t => t.pc))
const instruments = ['piano','ep','sax']
const up = [57,59,60], down = [55,52,48]
function turn({ instrument, call = up, line = [60,62,64,65], style = 'funk',
    chords = ['Dm6'], kind = 'completion', withModel = true, at = [0,.5,1,1.5],
    chosen = key, strict = scale, target = 11, split = false, meter = 4 }) {
  const seg = { bpm:120, lead:.12, zero:500, end:4*T, start:0,
    bars:[{ at:0,len:meter*T,chords:chords.map((sym,i) => ({t:T*i,sym})) }] }
  const name = m => noteName(m,chord(chords[0]),chosen)
  const heard = call.map((m,i) => ({n:name(m),len:.39,beat:1+.5*i,v:.74}))
  const entry = { k:'reply', chose:kind, heard, at:0, room:[0,3*T], said:line.map(name).join(' ') }
  const saved = structuredClone(entry)
  const events = [], sound = {play(n) { events.push(n); return n.t }}
  const player = part({off:256, segs:[seg]}, instrument, sound, style, writer({
    style, key:chosen, instrument, scale:strict, target, model:withModel ? model : null }))
  const packet = line.map((m,i) => ({m,f:seg.zero+5760+Math.round(at[i]*24000),
    d:i===line.length-1 ? 21400 : 8400, ch:'lead'}))
  const take = notes => player.reply({tag:'one',notes},entry)
  const played = split ? packet.flatMap(p => take([p])) : take(packet)
  assert.deepEqual(saved,entry)
  assert.deepEqual(played.map(n => n.f),packet.map(n => n.f))
  if (instrument==='sax') assert.equal(events.length,played.length)
  const notes = played.map(n => n.m)
  const plan = player.decision || entry
  assert.deepEqual(plan.said ? plan.said.split(' ').map(midi) : [],notes)
  const message = ns => explain(plan,ns,call.map((m,i) => ({m,f:i*24000})),notes)
  return { notes, played, events, plan, message, entry, player }
}

test('identical accepted phrase, session pitches and clock yield three distinct chord destinations in every style', () => {
  for (const [style,st] of Object.entries(FAMILY)) for (const call of [up,down]) {
    const responses = instruments.map(instrument => {
      const r = turn({style,call,instrument,meter: st.meter ? 3 : 4})
      assert.equal(r.plan.learned,!st.meter)
      assert.ok(call.includes(r.notes[0]),style)
      assert.ok(r.notes.every(m => scale.has(m%12)))
      assert.ok(chord('Dm6').pcs.has(r.notes.at(-1)%12))
      assert.equal(r.message(r.played.slice(0,-1)).text,'')
      const {text,kept} = r.message(r.played)
      assert.ok(text && kept.length)
      for (const k of kept) assert.equal(r.notes[k.reply],call[k.you])
      assert.equal(r.message([{m:99,ch:instrument}]).text,'')
      return r.notes.at(-1)%12
    })
    assert.equal(new Set(responses).size,3,style)
  }
})

test('one handover packet or several, the same pitch stays put and the actual chord gets the landing', () => {
  for (const instrument of instruments) {
    const args = { instrument,style:'swing',strict:null,target:null,chords:['Dm7','G7','Cmaj7'] }
    const whole = turn(args), stream = turn({...args,split:true})
    assert.deepEqual(whole.notes,stream.notes)
    const delayed = turn({...args,split:true,at:[0,.5,1,2.24]})
    assert.deepEqual(delayed.notes.slice(0,3),stream.notes.slice(0,3))
    assert.equal(delayed.plan.landing,'Cmaj7')
    assert.ok(chord('Cmaj7').pcs.has(delayed.notes.at(-1)%12))
    const across = turn({...args,chords:['G7','G7','Cmaj7'],at:[0,.5,1,1.5]})
    assert.ok([7,11].includes(across.notes.at(-1)%12))
  }
})

test('a deliberate rest, a held support, a recall and one uncertain pick never invite new material', () => {
  for (const instrument of instruments) {
    for (const opts of [{kind:'recall'},{kind:'support'},{call:[60]}]) {
      const r = turn({instrument,...opts})
      assert.deepEqual(r.notes,[60,62,64,65])
      assert.equal(r.player.decision,undefined)
    }
    const r = turn({instrument,kind:'silence',line:[]})
    assert.deepEqual(r.events,[])
  }
})

test('a different guitar phrase changes a response even with identical timing and proposal, including without the optional model', () => {
  for (const instrument of instruments) for (const withModel of [true,false]) {
    const answer = call => turn({instrument,call,withModel})
    const a = answer(up), b = answer(down)
    assert.notDeepEqual(a.notes,b.notes)
    assert.ok(up.includes(a.notes[0]) && down.includes(b.notes[0]))
    assert.equal(a.plan.learned,withModel)
    assert.notDeepEqual(a.notes,turn({instrument,style:'swing',chords:['Dm13'],withModel}).notes)
  }
})

test('leave the guitar rest alone, vary contour and avoid reading a straight grid as a swung one', () => {
  assert.equal(motion.flat().reduce((a,b)=>a+b),7921)
  assert.ok(continuation(7,-5)>continuation(7,5))
  assert.ok(weight('funk',6)>weight('rock',6))
  assert.ok(closure('latin',[{len:.2}],true)>closure('funk',[{len:.2}],true))
  assert.ok(contour([67,64,62,60],0)>contour([67,64,62,60],3))
  assert.deepEqual([.0,.25,1/3,.50,2/3,.75,1].map(position),[0,6,8,12,16,18,24])
  assert.equal(tradition('math58'),'prog')
  assert.equal(tradition('shuffle'),'blues')
})

test('only a completed repetition asks for another destination, and forgetting restores the first choice', () => {
  for (const instrument of instruments) {
    const { player, entry, notes, played } = turn({instrument})
    const repeat = tag => player.reply({tag,notes:played},entry).map(n => n.m)
    player.heard(notes[0])
    assert.equal(repeat('partial').at(-1)%12, notes.at(-1)%12)
    for (const m of player.pitches) player.heard(m)
    assert.notEqual(repeat('complete').at(-1)%12, notes.at(-1)%12)
    player.forget()
    const fresh = repeat('fresh')
    assert.equal(fresh.at(-1)%12, notes.at(-1)%12)
  }
})

test('the two sides of a swing enclosure surround the target and the launch stays recognisable', () => {
  const r = turn({instrument:'sax',style:'swing',chords:['Dm13']})
  const [first,a,b,last] = r.notes
  assert.ok(up.includes(first))
  assert.ok((a-last)*(b-last)<0 && Math.abs(a-last)<=2 && Math.abs(b-last)<=2, r.plan.said)
})

test('a compound bar can span four pulses without becoming common time', () => {
  const seg = {bpm:70, lead:0, zero:0, bars:[{at:0,len:4*T,chords:[{t:0,sym:'D7'}]}]}
  const input = {instrument:'piano',key:'D major',style:'slowblues',meter:'12/8',model}
  const performer = part({off:0,segs:[seg]},'piano',{play:n=>n.t},'slowblues',writer(input))
  performer.reply({tag:'blues',notes:[0,12000].map(f => ({m:62,f,d:11000}))},
    {chose:'echo',at:0,heard:[{n:'D4'},{n:'A3'}],said:'D4 A3'})
  assert.equal(performer.decision.learned,false)
})

test('another call can answer in one reachable position with the scale colour, leaving the first invitation intact', () => {
  const seg = {bpm:92,lead:0,zero:0,bars:[{at:0,len:4*T,chords:[{t:0,sym:'Dm6'}]}]}
  const name = m => noteName(m,chord('Dm6'),key).replace(/-?\d+$/,'')
  const hand = {name,reach:[57,59,60,62,64,65].map((m,i) => ({m,f:4+i%3,s:Math.floor(i/3)}))}
  const notes = up.map((m,i) => ({m,t:1+i*.4,length:.33,v:.71}))
  const answers = instruments.map(instrument => {
    const w = writer({instrument,key,scale,style:'funk',target:11,model,name})
    assert.equal(w.invitation(notes,{line:[]},hand,seg,0),null)
    const next = w.invitation(notes,{line:notes},hand,seg,0)
    assert.ok(next.line.some(n => n.m===59))
    assert.deepEqual(next.line.map(n => n.t),notes.map(n => n.t))
    for (const n of next.line) assert.ok(hand.reach.some(p => p.m===n.m && p.f===n.f && p.s===n.s))
    return next.line.at(-1).m
  })
  assert.equal(new Set(answers).size,3)
})
