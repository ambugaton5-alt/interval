/* Short, playable demonstrations for the Library. The score owns both the
   strings and the pictures. No player data, recording or separate audio bus. */
"use strict";
window.IVTess = function ({slot, l, api, id, standard, close, reading}) {
  const open = [40, 45, 50, 55, 59, 64]; // the score counts from the bass
  const name = m => ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"][m%12];
  const grips = {E:"022100", Em:"022000", A:"x02220", Am:"x02210", D:"xx0232", Dm:"xx0231", C:"x32010", G:"320003"};
  const chord = symbol => Array.from(grips[symbol], (f,str) =>
    f === "x" ? null : {str, fret:+f, midi:open[str]+ +f}).filter(Boolean);
  const homes = ["E","A","D"];
  // Reference string, reference fret, search string. Derive the landing
  // fret from the two open pitches so the ruler and the ear always agree.
  const pairs = [[3,0,2],[4,0,3],[4,1,3],[5,0,4]];
  const melodies = [
    {str:5, chords:["C","Am","Em"], roles:["third","fifth","root"]},
    {str:3, chords:["Em","C","G"], roles:["third","fifth","root"]}
  ];
  const titles = {finger:"Thirds", match:"Unison", anchor:"Common tone", time:"Click"};
  const motion = () => !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    document.querySelector(".iv")?.dataset.motion !== "reduce";
  const box = (cls,...children) => l("div",{class:"ts-"+cls},children);
  const key = (k,label,click,props={}) => l("button",{type:"button","data-k":"tess-"+k,onclick:click,...props},label);
  const icon = d => l("span",{"aria-hidden":"true",html:'<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><path d="'+d+'"/></svg>'});
  const tabs = box("tabs"), stage = box("stage"), picture = box("picture"), cue = box("cue"),
    title = l("h2"), prompt = l("p"), extra = box("extra"), choices = box("choices"),
    tools = box("tools"), status = l("div",{class:"ts-status",role:"status"}),
    frame = box("frame"),
    controls = box("controls"), aside = box("aside"), brand = l("strong",null,"Compare sounds");
  const main = key("play","Play",()=>active ? stop() : play(),{class:"ts-play"});
  const rate = key("rate","Slow",()=>{
    const take = active;
    stop();
    slow = !slow;
    buttons();
    if (take) play(take.score,take.narrated);
  });
  const voice = key("voice","Hear Tess",()=>play(null,true));
  const showCast = /[?&]tessCast=1/.test(location.search);
  const cast = l("select",{"data-iv-native":true,"aria-label":"Tess’s voice",title:"Compare two synthetic readings",hidden:!showCast,onchange:()=>stop()},
    l("option",{value:"B"},"Voice B"),l("option",{value:"A"},"Voice A"));
  const caption = box("caption");
  const exit = key("close",icon("M4 2.6 10 8.6 16 2.6 17.4 4 11.4 10 17.4 16 16 17.4 10 11.4 4 17.4 2.6 16 8.6 10 2.6 4Z"),()=>close(),{"aria-label":"Close sound comparison"});
  let active, slow = false, state, view;
  const dir = "inst/tess/";
  let manifest;
  async function withTess(take) {
    // Use only the factual passages from the original voice bank.
    const plan = [view.explanation, view.score()];
    async function fetchPart(file) {
      const r = await fetch(dir+file,{signal:take.request.signal});
      if (!r.ok) throw Error(file);
      return r;
    }
    manifest ||= await (await fetchPart("v1.json")).json();
    const parts = await Promise.all(plan.map(async part=>{
      if (typeof part!=="string") return part;
      const item = manifest[part], file = item[cast.value];
      const speech = await api.audio.decodeSpeech(await (await fetchPart(file)).arrayBuffer());
      return [{at:0,len:speech.duration*take.tempo/60,speech,words:item.text}];
    }));
    let offset = 0;
    const score = [];
    for (const section of parts) {
      for (const e of section) score.push({...e,at:e.at+offset,end:e.end==null?undefined:e.end+offset});
      offset += Math.max(...section.map(e=>e.at+e.len))+.32*take.tempo/60;
      score.push({at:offset-.08,len:0,words:""});
    }
    return score;
  }
  function buttons() {
    main.dataset.short = active ? "Stop":"Play";
    main.setAttribute("aria-label",active ? "Stop":view.playLabel);
    main.replaceChildren(icon(active ? "M4 4H16V16H4Z":"M5 2L18 10 5 18Z"),
      document.createTextNode(active ? "Stop" : view.playLabel));
    main.setAttribute("aria-busy",String(!!active?.loading));
    rate.textContent = id === "time" ? (slow ? "72 bpm":"96 bpm") : (slow ? "Slow":"1×");
    rate.setAttribute("aria-pressed",String(slow));
    rate.setAttribute("aria-label",id === "time" ? "Tempo "+rate.textContent+", switch to "+(slow?96:72) : "Play slowly");
    voice.hidden = !view.explanation;
    cast.hidden = !showCast || !view.explanation;
    voice.disabled = !!active?.narrated;
    voice.textContent = active?.narrated ? "With Tess" : "Hear Tess";
  }
  function stop() {
    const take = active;
    if (!take) return;
    active = null;
    take.request.abort();
    caption.textContent = "";
    clearTimeout(take.timer);
    take.unsubscribe?.();
    if (take.playing) api.audio.stopAll(35);
    view.rest();
    buttons();
    status.textContent = "";
  }
  function play(score = view.score(),narrated=false) {
    stop();
    status.textContent = "";
    if (api.context.prefs().sound === false || api.context.prefs().volume === 0) {
      status.textContent = "Sound is off. Turn it up in Interval to hear this.";
      return;
    }
    if (id !== "time" && !isStandard()) {
      status.textContent = "These strings use standard guitar tuning with no capo. Choose that setup to play along.";
      return;
    }
    if (api.audio.isPlaying()) api.audio.stopAll(35);
    const take = active = {loading:true,narrated,score,request:new AbortController(),tempo:id==="time" ? (slow?72:96) : (slow?60:90)};
    buttons();
    const until = performance.now()+1800;
    const band = window.IntervalBand;
    // Wait for the instrument on a cold visit. Another player starting,
    // leaving this page, or Stop before readiness must cancel this take.
    const prepare = () => {
      if (active !== take) return;
      if (!slot.isConnected || slot.closest("[hidden]")) return stop();
      if (api.context.prefs().sound===false || api.context.prefs().volume===0) return stop();
      if (id !== "time" && band?.primeVoice && !band.primeVoice() && performance.now()<until) {
        status.textContent = "Warming up the strings…";
        take.timer = setTimeout(prepare, 30);
        return;
      }
      take.unsubscribe?.();
      take.loading = false;
      status.textContent = "";
      buttons();
      api.audio.playScore(score.sort((a,b)=>a.at-b.at),{
        tempo:take.tempo, exact:true,
        owner:"Tess", label:titles[id], place:"library", href:location.hash,
        onStart() { take.playing = true; },
        onStep(e) {
          if (active!==take) return;
          if (e.words!=null) caption.textContent = e.words;
          else view.step(e);
        },
        onDone() {
          if (active !== take) return;
          active = null;
          caption.textContent = "";
          view.rest();
          buttons();
          if (!take.playing) status.textContent = "Sound couldn’t start. Press Play to try again.";
        }
      });
    };
    take.unsubscribe = api.audio.onTransport(t=>{ if (t.playing && active===take) stop(); });
    if (id !== "time") band?.unlock?.();
    if (!narrated || !view.explanation) return prepare();
    status.textContent = "Getting Tess’s voice…";
    withTess(take).then(events=>{ score = events; prepare(); }).catch(()=>{
      if (active!==take) return;
      stop();
      status.textContent = "Tess’s voice couldn’t load. The words and Play button still work.";
    });
  }
  function isStandard() {
    const ctx = api.context.get();
    return ctx.tuning === "standard" && !ctx.capo;
  }
  // Each attack carries its stage. Releases are silent steps on the same clock.
  function note(n,at,end,vel=.7) { return {...n,at,end,len:end-at,vel}; }
  function roll(ns,at,end) {
    return ns.map((n,i)=>note(n,at+[0,.045,.082,.115,.141,.165][i],end,[.68,.54,.62,.63,.59,.62][i]));
  }
  const scene = (at,index,label) => ({at,index,label,len:0});
  const release = at => ({at,clear:true,len:0});
  function modes(list) {
    extra.replaceChildren(...list.map(([k,label,fn])=>key(k,label,fn,{"aria-pressed":String(k === state.mode)})));
  }
  function selected(k) {
    state.mode = k;
    extra.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k==="tess-"+k)));
    play();
  }
  function variants(labels) {
    choices.setAttribute("aria-label","Examples");
    labels.forEach((label,i)=>choices.append(key("example-"+i,label,()=>{
      change(id,i,false);
      choices.children[i].focus({preventScroll:true});
    },{"aria-pressed":String(i===state.index)})));
  }
  function handoff(targets) {
    tools.replaceChildren(...targets.filter(([,href])=>href!=="#/library/"+reading).map(([name,href],i)=>
      l("a",{"data-k":"tess-tool-"+i,href},name,icon("M4 4H16V16H14V7.4L5 16.4 3.6 15 12.6 6H4Z"))));
  }
  function intro(heading,words) {
    title.textContent = heading;
    prompt.textContent = words;
    status.textContent = "";
    extra.replaceChildren();
    choices.replaceChildren();
    tools.replaceChildren();
    picture.replaceChildren();
    cue.replaceChildren();
  }
  // The string to the right of the stopped note is the part that rings.
  // Its standing wave is anchored at both ends. Only active rows animate.
  function neck(strings,frets,listen) {
    const rows = new Map(), live = new Map();
    let frameId;
    const x = f => 100*(f+.5)/(frets+1)+"%";
    const surface = box("neck");
    surface.style.setProperty("--ts-count",frets+1);
    surface.append(box("ruler",...Array.from({length:frets+1},(_,i)=>l("span",null,i||"Open"))));
    for (const str of strings) {
      const wire = box("wire"), marker = l("span",{class:"ts-dot"}), tail = l("span",{class:"ts-tail"});
      const parts = [l("span",{class:"ts-num"},6-str),wire,tail,marker];
      const row = listen ? key("s"+(6-str),parts,()=>listen(str),{class:"ts-row"}) : box("row",...parts);
      row.style.setProperty("--ts-thick",(.95+(5-str)*.31)+"px");
      wire.innerHTML = '<svg viewBox="0 0 360 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8H360"/></svg>';
      rows.set(str,{row,marker,path:wire.querySelector("path")});
      surface.append(row);
    }
    picture.append(surface);
    function label(str,n,special=false,desc) {
      const r = rows.get(str);
      r.row.classList.toggle("ts-pick",special);
      r.row.style.setProperty("--ts-x",x(n?.fret||0));
      r.marker.textContent = n ? name(n.midi) : "";
      r.row.setAttribute("aria-label",desc || ("String "+(6-str)+(n?", "+name(n.midi)+", "+(n.fret?"fret "+n.fret:"open"):"")));
    }
    function wave(t) {
      frameId = null;
      for (const [r,start] of live) {
        const dt = (t-start)/1000, amp = 5*Math.exp(-dt*5)*Math.sin(dt*68);
        if (dt>.8) { r.path.setAttribute("d","M0 8H360"); live.delete(r); continue; }
        r.path.setAttribute("d","M0 8 Q90 "+(8+amp*1.55)+" 180 "+(8+amp)+" T360 8");
      }
      if (live.size) frameId = requestAnimationFrame(wave);
    }
    function hit(str) {
      const r = rows.get(str);
      r.row.classList.add("ts-hit");
      if (motion()) {
        live.set(r,performance.now());
        if (!frameId) frameId = requestAnimationFrame(wave);
      }
    }
    function clear() {
      cancelAnimationFrame(frameId);
      frameId = null;
      live.clear();
      for (const r of rows.values()) {
        r.row.classList.remove("ts-hit");
        r.path.setAttribute("d","M0 8H360");
      }
    }
    return {label,hit,clear};
  }
  function onNeck(board,show,playLabel,score) {
    return {playLabel,score,rest:board.clear,step(e) {
      if (e.clear) board.clear();
      if (e.label) { cue.textContent = e.label; show(e.index,e.mode); }
      if (e.midi!=null) board.hit(e.str);
    }};
  }
  function finger() {
    const root = homes[state.index], names = [root,root+"m"], parts = names.map(chord);
    const moving = parts[0].find((n,i)=>n.midi!==parts[1][i].midi);
    const s = moving.str, high = name(moving.midi), low = name(moving.midi-1);
    const positions = parts[0].map(n=>n.str).reverse();
    intro(root+" major and "+root+" minor",
      "The third drops a semitone, from "+high+" to "+low+" on string "+(6-s)+". The other strings stay the same. Without the third, both shapes sound like "+root+"5.");
    const board = neck(positions,3,str=>play(score(str)));
    function show(i,mode) {
      for (const n of parts[i]) {
        const omit = mode==="omit" && n.str===s;
        board.label(n.str,omit ? null : n,!omit && n.str===s,
          omit ? "String "+(6-s)+", omitted. Hear the two thirds." : undefined);
      }
    }
    function score(only,mode = state.mode) {
      const out = [];
      for (let i=0;i<2;i++) {
        const a = i*(only!=null?1.15:2.25), end = a+(only!=null ? .97 : 2);
        const ns = parts[i].filter(n=>only!=null ? n.str===only :
          mode==="alone"?n.str===s : mode==="omit"?n.str!==s : true);
        const label = only!=null ? name(ns[0].midi)+" · string "+(6-only) :
          mode==="omit" ? root+"5 · no third" : names[i]+" · "+(i?low:high);
        out.push({...scene(a,i,label),mode:only==null?mode:"solo"},...roll(ns,a,end),release(end));
      }
      return out;
    }
    variants(homes);
    modes([["all","Both chords",()=>selected("all")],["alone","Just the third",()=>selected("alone")],["omit","Without it",()=>selected("omit")]]);
    handoff([["Compare other chords","#/practice/compare?root="+root+"&from=maj&to=min"],
      ["Chord book","#/library/chords/"+root]]);
    show(0);
    cue.textContent = names[0]+" · "+high;
    return {...onNeck(board,show,"Compare",()=>score()), explanation:"third"};
  }

  function match() {
    const [src,f,other] = pairs[state.index], midi = open[src]+f, pitch = name(midi);
    const shift = open[src]-open[other];
    const notes = [{str:src,fret:f,midi},{str:other,fret:f+shift,midi}];
    const position = n => "string "+(6-n.str)+(n.fret ? ", fret "+n.fret : ", open");
    const label = n => pitch+" · "+position(n);
    const score = (ns=notes)=>ns.flatMap((n,i)=>{
      const at=i*1.4, end=at+1.16;
      return [scene(at,i,label(n)),note(n,at,end),release(end)];
    });
    intro(pitch+" on two strings",
      "Both positions sound the same pitch. The "+name(open[other])+" string starts "+shift+" semitones below the "+name(open[src])+" string, so its "+pitch+" sits "+shift+" frets higher.");
    const board = neck([src,other],5,str=>play(score(notes.filter(n=>n.str===str))));
    notes.forEach(n=>board.label(n.str,n,true,label(n)));
    variants(pairs.map(([str,fret])=>name(open[str]+fret)));
    cue.textContent = pitch+" · unison";
    handoff([["Intervals","#/fretboard/intervals"],["The B string","#/library/LX-BSTRING"]]);
    return {...onNeck(board,()=>{},"Compare",()=>score()), explanation:shift===4?"four":"span"};
  }

  function anchor() {
    const {str,chords,roles} = melodies[state.index];
    const pitch = name(open[str]);
    const parts = chords.map(x=>chord(x).filter(n=>n.str<=str));
    intro("One "+pitch+", three roles", "Open string "+(6-str)+" is "+pitch+" throughout. It’s the third of "+chords[0]+", the fifth of "+chords[1]+" and the root of "+chords[2]+".");
    const rows = Array.from({length:str+1},(_,i)=>str-i);
    const board = neck(rows,3);
    function show(i,mode) {
      for (const s of rows) {
        const n = parts[i].find(n=>n.str===s);
        board.label(s,mode==="under" && str===s ? null : n,mode!=="under" && s===str);
      }
    }
    show(0);
    cue.textContent = chords.join(" · ");
    function score(mode = state.mode) {
      const out = [];
      parts.forEach((notes,i)=>{
        const at = i*3, end = at+2.8;
        out.push({...scene(at,i,chords[i]+" · "+pitch+" is the "+roles[i]),mode});
        if (mode!=="top") {
          const below = notes.slice(0,-1);
          below.forEach((n,j)=>out.push(note(n,at+1.2*j/below.length,end,.59)));
        }
        if (mode!=="under") out.push(note(notes.at(-1),at+1.2,end,.79));
        out.push(release(end));
      });
      return out;
    }
    variants(melodies.map(m=>m.chords.join(" · ")));
    modes([["all","Together",()=>selected("all")],["top","Top alone",()=>selected("top")],["under","Chords below",()=>selected("under")]]);
    handoff([["One note, many jobs","#/library/LX-ONENOTE"],["Common tones","#/fretboard/common"]]);
    return {...onNeck(board,show,"Play",()=>score()), explanation:"jobs"};
  }
  function time() {
    const bars = state.index+1, back = 4+bars*4;
    intro("Gap click", "Four clicks mark one bar of 4/4. The count continues through the silent bars at the same tempo, with an accent on the returning downbeat.");
    const lights = [1,2,3,4].map(i=>l("span",null,i)), meter = box("meter",lights);
    picture.append(meter);
    const ready = "4 clicks · "+bars+(bars===1?" silent bar":" silent bars");
    cue.textContent = ready;
    variants(["1 silent bar","2 silent bars"]);
    handoff([["Rhythm and metre","#/library/E04"]]);
    function score() {
      return Array.from({length:back+1},(_,i)=>i>=4 && i<back ?
        scene(i,i,"Silent bar "+Math.floor(i/4)) :
        {at:i,len:.1,drum:i%4?"click":"accent",vel:.65,index:i});
    }
    function rest() {
      cue.textContent = ready;
      for (const led of lights) led.classList.remove("ts-lit");
    }
    return {playLabel:"Play",score,rest,step(e) {
      const beat = e.index;
      lights.forEach((led,i)=>led.classList.toggle("ts-lit",i===beat%4));
      cue.textContent = e.label || (beat===back ? "Downbeat" : "Beat "+(beat+1));
    }};
  }

  function change(which,index=0,focus=true) {
    stop();
    id = which;
    state = {index,mode:"all"};
    tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k==="tess-"+id)));
    slot.dataset.study = id;
    view = ({finger,match,anchor,time})[id]();
    buttons();
    if (focus) main.focus({preventScroll:true});
  }
  if (standard) for (const [k,label] of Object.entries(titles))
    tabs.append(key(k,label,()=>change(k)));
  else tabs.append(l("span",null,"Gap click"));
  tabs.setAttribute("role","group");
  tabs.setAttribute("aria-label","Sound comparisons");
  choices.setAttribute("role","group");
  controls.append(main,rate,voice,cast);
  stage.append(picture,cue);
  aside.append(title,prompt,choices,extra);
  frame.append(box("head",brand,tabs,exit),box("body",box("film",stage,controls,caption),aside),status,tools);
  slot.replaceChildren(frame);
  change(id,0,false);
  return stop;
};
