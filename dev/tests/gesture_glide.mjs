import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('../src/interaction/gesture.js', import.meta.url), 'utf8');

// Exercise the actual gesture listeners using the silent margin of a long neck.
// Control the first RAF timestamp independently of pointerup.
function neck(axis = 'h') {
  let now = 0, id = 0;
  const listeners = {}, frames = new Map(), media = {matches:false};
  const board = {
    dataset:{orient:axis}, style:{}, classList:{remove(){},add(){}},
    __udf:{landing:x => Math.round(Math.max(0, Math.min(950, x)) / 50) * 50},
  };
  const sc = {
    isConnected:true, scrollTop:0, scrollLeft:0, scrollWidth:1250, scrollHeight:1250,
    clientWidth:300, clientHeight:300, querySelector:() => null,
    closest(selector) {
      if (selector === '.udf-scroller') return sc;
      if (selector === '.udf-board' || (selector.includes('data-motion') && board.dataset.motion === 'reduce')) return board;
      return null;
    },
  };
  const addEventListener = (type, fn) => (listeners[type] ??= []).push(fn);
  const window = {__fwTouch:{SLOP:10, openStrings:() => []}};
  const document = {addEventListener, createElement:() => ({}), head:{appendChild(){}}, querySelectorAll:() => []};
  runInNewContext(source, {
    window, document, performance:{now:() => now}, matchMedia:() => media,
    addEventListener, MutationObserver:class {observe(){}}, setTimeout(){}, clearTimeout(){},
    requestAnimationFrame(fn) { frames.set(id, fn); return id++; },
    cancelAnimationFrame(i) { frames.delete(i); },
  });
  function pointer(type, at, pointerType = 'mouse', target = sc) {
    now += 20;
    for (const handler of listeners[type]) handler({type, pointerId:1, isPrimary:true,
      target, pointerType, clientX:axis === 'h' ? at : 0, clientY:axis === 'v' ? at : 0});
  }
  function fling() {
    pointer('pointerdown', 200);
    pointer('pointermove', 167);
    pointer('pointermove', 112);
    assert.equal(axis === 'h' ? sc.scrollLeft : sc.scrollTop, 88);
    pointer('pointerup', 112);
  }
  function tick(ms) {
    now += ms;
    for (const [i, fn] of [...frames]) { frames.delete(i); fn(now); }
  }
  return {fling, pointer, tick, frames, board, sc, media, touch:window.IntervalTouch};
}

test('normal glide never reverses on an early frame and settles once', () => {
  const n = neck();
  n.fling();
  n.tick(-2);
  assert.equal(n.sc.scrollLeft, 88);
  n.tick(80);
  assert.ok(n.sc.scrollLeft > 88 && n.sc.scrollLeft < 900);
  n.tick(700);
  assert.equal(n.sc.scrollLeft, 900);
  assert.equal(n.frames.size, 0);
});

test('app and system reduced motion settle locally on both axes without momentum', () => {
  for (const axis of ['h','v']) for (const app of [false,true]) {
    const n = neck(axis);
    if (app) n.board.dataset.motion = 'reduce';
    else n.media.matches = true;
    n.fling();
    assert.equal(axis === 'h' ? n.sc.scrollLeft : n.sc.scrollTop, 100);
    assert.equal(n.frames.size, 0);
  }
});

test('a fresh contact or keyboard command owns the neck immediately', () => {
  for (const kind of ['mouse','pen','touch','keyboard']) {
    const n = neck();
    n.fling();
    assert.equal(n.frames.size, 1);
    if (kind === 'keyboard') n.touch.stopGlide(n.sc);
    else n.pointer('pointerdown', 120, kind, {
      closest:selector => selector === '[data-s][data-f]' ? {dataset:{s:0,f:0}} : n.sc.closest(selector),
    });
    n.tick(100);
    assert.equal(n.sc.scrollLeft, 88);
    assert.equal(n.frames.size, 0);
  }
});

test('a changed motion preference, rotation or detached board retires a running glide', () => {
  for (const end of ['reduce','rotate','detach']) {
    const n = neck();
    n.fling();
    n.tick(24);
    const here = n.sc.scrollLeft;
    if (end === 'reduce') n.board.dataset.motion = 'reduce';
    if (end === 'rotate') n.board.dataset.orient = 'v';
    if (end === 'detach') n.sc.isConnected = false;
    n.tick(100);
    assert.equal(n.sc.scrollLeft, here);
    assert.equal(n.frames.size, 0);
  }
});
