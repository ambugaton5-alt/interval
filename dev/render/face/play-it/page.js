// A borrowed idea. Nothing goes onto the song shelf or into a practice record.
import * as model from '../model.js';
import { keyOf, keyWords, makeKey } from '../kit.js';
import { position, view, colour } from './hand.js';
import { makeBacking, plan } from './band.js';
import { tempo } from '../over.js';

export function playIt(P, K, o) {
  const {el, backing: band} = P;
  const hand = position({...P.state(), tonic:o.tonic, scale:o.scale});
  if (!hand) return null;
  const [home, third, extra] = hand.map(n => n.name);
  const title = keyWords(makeKey(o.tonic, o.scale)), canChange = title === 'D Dorian';
  const vamp = makeBacking(o.tonic,o.scale);
  // The chart may use the other spelling of home. Keep the ruler's name here.
  const chord = vamp.text.split('|')[1].trim().replace(/^[A-G][b#]?/,home).replace(/b/g,'♭').replace(/#/g,'♯');
  let change = canChange && o.change === true, faster = o.faster === true;
  let turn = 0, second = false, busy = false, loading = false;
  let ticket = 0, frame, mic, listening = false, request = 0, message = '';
  const pressed = new Set();
  function mark(n) {
    if (!n || turn !== 1) return;
    pressed.add(keyOf(n.s,n.f));
    P.board().wake();
  }
  function touch(s,f,asking) {
    // The neck has already sounded this fret.
    if (!asking) mark(hand.find(n => n.s === s && n.f === f));
    return true;
  }
  function unplug() {
    request++;
    const old = mic;
    mic = null;
    listening = false;
    old?.stop();
  }
  async function listen() {
    message = '';
    if (listening) { unplug(); return P.playing(); }
    const mine = ++request;
    listening = true;
    P.playing();
    const stop = reason => {
      if (mine !== request) return;
      unplug();
      message = reason || 'Listen stopped. You can still play with the band.';
      P.playing();
    };
    try {
      const input = await P.notes(midi => {
        if (mine === request) mark(hand.find(n => n.midi === midi));
      }, stop);
      if (mine !== request) return input?.stop();
      if (!input) return stop();
      mic = input;
      P.playing();
    } catch { stop('Listen could not start. Check the input in Settings.'); }
  }
  // The band owns the tempo, count-in, gaps and repeats. Read the bar at
  // the speakers. No wall timer or dependence on hearing a correct note.
  function follow() {
    if (!busy) return;
    if (!band.playing()) return stop('The band stopped. Press Play to try again.');
    const w = band.where();
    if (w && !w.counting) {
      const next = Math.floor(w.bar / 4), g = change && w.bar % 4 >= 2;
      if (turn !== next) {
        pressed.clear();
        turn = next;
        second = g;
        P.redraw();
      } else if (second !== g) {
        second = g;
        if (turn !== 2) P.playing();
      }
    }
    frame = requestAnimationFrame(follow);
  }
  function stop(why, leaving = false) {
    if (!busy) return;
    busy = loading = false;
    ticket++;
    cancelAnimationFrame(frame);
    band.stop();
    P.restoreBand();
    turn = 0;
    second = false;
    pressed.clear();
    message = typeof why === 'string' ? why : '';
    if (!leaving) P.redraw();
  }
  const backing = () => change ? makeBacking(o.tonic,o.scale,true) : vamp;
  const play = () => start();
  async function start(mark) {
    if (busy) return stop();
    const mine = ++ticket;
    busy = loading = true;
    message = '';
    P.playing();
    try {
      P.startBand();
      const doc = backing();
      band.round(plan(faster));
      const ok = mark
        ? await band.play(tempo(doc,mark.tempo),{bar:mark.bar-1, countIn:mark.counting})
        : await band.play(doc,{countIn:true});
      if (mine !== ticket) return;
      if (!ok) return stop('The band could not start. You can still try the notes on the neck.');
      loading = false;
      P.playing();
      follow();
    } catch { if (mine === ticket) stop('The band could not start. You can still try the notes on the neck.'); }
  }
  function cue() {
    if (loading) return 'Getting the band ready…';
    if (turn === 2) return '';
    if (turn === 1) return change ? 'Keep your rhythm. Find the next landing by ear.' :
      'Keep your rhythm. Change the ending. Leave a little silence.';
    if (change) return second ? 'Land on B as G7 comes in. Let it ring.' :
      'Land on F over Dm7. Two bars later, try B over G7.';
    if (canChange) return 'Play D twice, then rest. Answer on F. Try B, the bright sixth that makes it Dorian. Come home to D.';
    return `Play ${home} twice, then rest. Answer on ${third}. Touch ${extra}, the ${colour(o.scale)}, on the way back to ${home}.`;
  }
  function words() {
    const key = (id,t,on,pressed) => el(id === 'go-it' ? 'button.pkey.dark' : 'button.pkey',{'data-k':id,on,
      'aria-pressed':pressed == null ? null : String(pressed)},t);
    const note = (n,i) => el('button.link',{'data-k':'try-'+i,on:()=>K.sing(n.s,n.f)},
      el('strong',{},n.name),el('span',{},'String '+(P.instrument().midi.length-n.s)),el('span',{},'Fret '+n.f));
    return [
      el('p.what',{},el('span',{},'Play it'),el('button.done',{'data-k':'back-it',on:P.close},'Back to '+o.from)),
      el('h1',{},turn === 2 ? 'Alone' : turn === 1 ? 'By ear' : title),
      turn === 0 && el('p.it-band',{},(change ? (busy ? second ? 'G7' : 'Dm7' : 'Dm7 → G7') : chord)+' · Funk'),
      turn !== 2 && el('p.read',{},cue()),
      turn === 0 && el('div.it-hand',{}, hand.map(note)),
      el('div.keys',{},key('go-it',busy?'Stop':'Play',play),
        (turn !== 2 || listening) && key('listen-it',listening ? mic ? 'Stop listening' : 'Cancel' : 'Listen to me',listen,listening)),
      !busy && el('p.note',{},'Four bars with the notes, four by ear, four on your own. Then the band comes back.'),
      !busy && el('div.pick2',{},
        canChange && key('change-it','Dm7 → G7',()=>{change=!change;P.playing();},change),
        key('pace-it','+2 bpm each repeat',()=>{faster=!faster;P.playing();},faster)),
      !busy && el('p.note',{},(faster?'Start at 84 bpm. The band stops speeding up at 96. ':'')+'Use headphones with Listen so the band stays out of the mic.'),
      message && el('p.note',{role:'status'},message)
    ];
  }
  return {
    kind:'idea', id:'improvise', name:'Play it', bare:true, total:1,
    begin:()=>({tonic:o.tonic,scale:o.scale,tab:'neck',show:'scale',labels:'notes',box:null,symbol:null,over:null,yours:null}),
    scene(st) {
      const sc=model.scene(st);
      return {...sc,title,caption:'',notes:view(hand,turn),ink:[],ahead:[],plays:[],key:[]};
    },
    least:()=>Math.max(...hand.map(n=>n.f))+1, side:()=>0, tall:()=>0,
    // Undo belongs to the song behind this borrowed page.
    undo(){}, press:k=>/^[1-7mM\[\]]$/.test(k),
    loose:()=>[], spot:()=>null, draw:()=>{}, words, play, stop, touch,
    // This page owns its backing even when the song behind it uses the other band.
    get practice(){return {change, faster, doc:busy && !loading ? band.forms().doc : backing()};},
    playFromNote:start,
    get busy(){return busy;},
    // Only direct presses or a confident pitch from the input may ink a waiting note.
    handLevels(into) {
      into.fill(0);
      const n=pressed.size;
      for (const k of pressed) into[k]=.2;
      pressed.clear();
      return n;
    },
    end(){stop(null, true); unplug();}
  };
}
