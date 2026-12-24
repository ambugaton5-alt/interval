// One YouTube recording the app can follow: where it is, how fast, play, pause and seek.
// It speaks the player's own widget messages, so no outside script runs in Interval.
// On the desktop recording.html stands between the two and passes on a short list of commands.
"use strict";
window.IVSongPlayer = function (stage, {video, start = 0, label = "Recording", onState} = {}) {
  const tube = "https://www.youtube-nocookie.com";
  const desktop = location.protocol === "http:" && location.hostname === "127.0.0.1" && location.port;
  const peer = desktop ? "http://localhost:" + location.port : tube;
  const call = {play:"playVideo", pause:"pauseVideo", seek:"seekTo", rate:"setPlaybackRate"};
  const amount = v => Number.isFinite(v) && v >= 0;
  // playing stays true while a jump or a slow line reloads. moving is true only while sound comes out.
  let ready = false, playing = false, moving = false, started = false, ended = false, error = null;
  let duration = 0, rate = 1, rates = [], gone = false, frame, hello, limit;
  // The clock: the last reported time, when it came, and what is left of the last correction.
  let base = amount(start) ? start : 0, at = performance.now(), slip = 0;
  // What was asked for and not yet confirmed. The player drops requests made too early,
  // and a report already on its way still carries the old value.
  let hold = false;
  const asked = {};

  // Corrections run off at half speed, so the time never steps back between two reports.
  function clock() {
    const run = moving ? (performance.now() - at) / 1000 * rate : 0;
    const time = base + run + Math.sign(slip) * Math.max(0, Math.abs(slip) - run / 2);
    return Math.max(0, duration ? Math.min(time, duration) : time);
  }
  function anchor(time, left = 0) {base = time; slip = left; at = performance.now()}
  const state = () => ({ready, playing, time:clock(), duration, rate, rates:[...rates], ended, error});
  const tell = () => {if (!gone) onState?.(state())};

  function post(message) {
    frame.contentWindow?.postMessage(desktop ? message : JSON.stringify({...message, id:1, channel:"widget"}), peer);
  }
  function send(name, value) {
    post(desktop ? {interval:"recording", do:name, value} :
      {event:"command", func:call[name], args:name === "seek" ? [value,true] : value == null ? [] : [value]});
  }
  function ask(name, value) {
    asked[name] = {value, at:performance.now()};
    if (ready) send(name, value);
  }
  function settled(name, value) {
    const wish = asked[name];
    if (!wish) return true;
    const age = (performance.now() - wish.at) / 1000;
    const there = name === "rate" ? value === wish.value :
      value > wish.value - .3 && value < wish.value + (started ? age * rate : 0) + .3;
    if (!there && (!started || age < 1)) return false;
    delete asked[name];
    return true;
  }
  function repeat() {
    for (const name of ["rate","seek"]) if (asked[name]) ask(name, asked[name].value);
    if (hold) send("pause");
  }

  // A report names only what it knows. Everything else keeps its last value.
  function take(report) {
    clearTimeout(limit);
    if (error === "timeout") error = null;
    if (report.error === "blocked") error = "blocked";
    const shown = clock(), was = moving, pace = rate;
    if (amount(report.duration)) duration = report.duration;
    if (Array.isArray(report.rates)) rates = report.rates.filter(r => amount(r) && r);
    if (amount(report.rate) && report.rate && settled("rate", report.rate)) rate = report.rate;
    if (Number.isFinite(report.player)) {
      moving = report.player === 1;
      ended = report.player === 0;
      playing = moving || playing && report.player === 3;
      if (moving) error = null;
      else if (report.player === 2 || report.player === 5) hold = false;
    }
    // Before its first sound the player says 0, wherever it is about to begin.
    if (amount(report.time) && (started || moving || report.time) && settled("seek", report.time)) {
      const left = shown - report.time;
      anchor(report.time, was && moving && Math.abs(left) < .5 ? left : 0);
    } else if (moving !== was || rate !== pace) anchor(shown);
    const first = moving && !started;
    if (!ready && (report.ready || moving) || first) {
      ready = true;
      started ||= moving;
      repeat();
      if (started) hold = false;
    }
    tell();
  }
  // The same reading of the player's messages stands in recording.html.
  function read(text) {
    let data;
    try {data = JSON.parse(text)} catch {return null}
    const {event, info} = Object(data);
    if (event === "onReady") return {ready:true};
    if (event === "onError") return {error:[2,5,100,101,150,153].includes(Number(info)) ? "blocked" : null};
    if ((event !== "initialDelivery" && event !== "infoDelivery") || !info) return null;
    return {player:info.playerState, time:info.currentTime, duration:info.duration,
      rate:info.playbackRate, rates:info.availablePlaybackRates};
  }
  function heard(event) {
    if (event.source !== frame.contentWindow || event.origin !== peer) return;
    const report = desktop ? event.data?.interval === "recording" && event.data.state : read(event.data);
    if (!report) return;
    if (hello) {
      clearInterval(hello);
      hello = 0;
      post({event:"command", func:"addEventListener", args:["onError"]});
    }
    take(report);
  }
  function loaded() {
    clearInterval(hello);
    const listen = () => post({event:"listening"});
    listen();
    hello = setInterval(listen, 250);
  }

  if (navigator.onLine === false) {
    error = "offline";
    queueMicrotask(tell);
  } else {
    const from = Math.floor(base);
    const url = new URL(desktop ? peer + "/recording.html" : tube + "/embed/" + video);
    if (desktop) url.hash = new URLSearchParams({video, start:from, control:1});
    else {
      url.search = new URLSearchParams({origin:location.origin, enablejsapi:1, playsinline:1, rel:0, autoplay:1});
      if (from) url.searchParams.set("start", from);
    }
    frame = document.createElement("iframe");
    frame.title = label + " on YouTube";
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    // YouTube asks for at least 200 by 200, whatever the page around it does.
    frame.style.minWidth = frame.style.minHeight = "200px";
    frame.src = url.href;
    window.addEventListener("message", heard);
    if (!desktop) frame.addEventListener("load", loaded);
    limit = setTimeout(() => {error = "timeout"; tell()}, 12000);
    stage.append(frame);
  }

  return {
    state,
    play() {
      if (gone || !frame) return;
      hold = false;
      if (ready) send("play");
    },
    pause() {
      if (gone || !frame) return;
      hold = !started;
      if (ready) send("pause");
    },
    seek(seconds) {
      if (gone || !frame || !Number.isFinite(seconds)) return;
      const time = Math.max(0, duration ? Math.min(seconds, duration) : seconds);
      ended = false;
      anchor(time);
      ask("seek", time);
      tell();
    },
    setRate(value) {
      if (gone || !frame || !Number.isFinite(value)) return;
      anchor(clock());
      rate = Math.min(2, Math.max(.25, value));
      ask("rate", rate);
      tell();
    },
    destroy() {
      if (gone) return;
      gone = true;
      anchor(clock());
      playing = moving = false;
      clearTimeout(limit);
      clearInterval(hello);
      window.removeEventListener("message", heard);
      frame?.removeEventListener("load", loaded);
      frame?.remove();
    }
  };
};
