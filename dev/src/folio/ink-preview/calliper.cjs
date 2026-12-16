// Applied to the preview snapshot only. Keep interval arithmetic and audition
// in the authored Calliper. This geometry lives on the neck itself.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const styles = [
  '.fb-calliper-layer{fill:none;pointer-events:none;stroke-linecap:round}',
  '.fb-calliper-arc{stroke:var(--iv-ink);stroke-width:1.65;stroke-opacity:.92}',
  '.fb-calliper-chord{stroke:var(--iv-b);stroke-width:1.35;stroke-dasharray:4 3;stroke-opacity:.8}',
  '.fb-calliper-pin-a{stroke:var(--iv-accent);stroke-width:2.5}',
  '.fb-calliper-pin-b{stroke:var(--iv-b);stroke-width:2.5}',
  '.fb-calliper-txt{font:700 13px/1 var(--fw-mono,var(--iv-sans));fill:var(--iv-ink);text-anchor:middle}'
].join('\n');

// These functions are included inside fb-calliper.js, with its existing elSvg helper.
function cursorCell(scroller) {
  const cursor = scroller?.querySelector('.udf-cursor')?.getBBox();
  if (!cursor) return;
  // Both are centred on the same board coordinate, including open strings.
  return Array.from(scroller.querySelectorAll('.udf-cell')).find(cell => {
    const b = cell.getBBox();
    return Math.abs(b.x + b.width / 2 - cursor.x - cursor.width / 2) < .5 &&
           Math.abs(b.y + b.height / 2 - cursor.y - cursor.height / 2) < .5;
  });
}

function drawMeasurement(svg, layer, a, b, result) {
  const notes = svg.querySelector('.udf-l-notes');
  const marks = [...notes.querySelectorAll('.udf-n[data-s]:not(.m-was)')].filter(n => n.__xy).map(n => {
    const box = n.querySelector('.udf-n-shape').getBBox();
    return { x:n.__xy.x, y:n.__xy.y, w:box.width, h:box.height };
  });
  function point(ref) {
    if (!ref) return;
    const cell = svg.querySelector('.udf-cell[data-s="' + ref.s + '"][data-f="' + ref.f + '"]');
    if (!cell) return;
    const box = cell.getBBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    const m = marks.find(m => Math.hypot(m.x - x, m.y - y) < .5);
    return {x, y, radius:m ? Math.max(m.w, m.h) / 2 + 4.5 : 0};
  }
  // Witness ticks lie just beyond a piece, or at the selected open patch.
  function tick(p, dx, dy, name) {
    const d = Math.hypot(dx, dy) || 1, u = dx / d, v = dy / d;
    const x = p.x + p.radius * u, y = p.y + p.radius * v;
    layer.append(elSvg('line', {class:'fb-calliper-pin-' + name,
      x1:x + v*5, y1:y - u*5, x2:x - v*5, y2:y + u*5}));
  }
  layer.replaceChildren();
  const A = point(a), B = point(b);
  if (!A) return;
  if (!B || !result || (A.x === B.x && A.y === B.y)) {
    tick(A, 1, 0, 'a');
    return;
  }
  layer.append(elSvg('line', {class:'fb-calliper-chord', x1:A.x, y1:A.y, x2:B.x, y2:B.y}));

  // Find bare paper along either bow. Keep the same route after swapping A/B.
  const label = result.short, pad = label.length * 4.8 + 3;
  const dx = B.x - A.x, dy = B.y - A.y, length = Math.hypot(dx, dy);
  const dir = dx < 0 || (!dx && dy < 0) ? -1 : 1;
  const nx = dir * dy / length, ny = -dir * dx / length;
  const {width, height} = svg.viewBox.baseVal;
  const obstacles = marks.concat(Array.from(svg.querySelectorAll(
    '.udf-fret,.udf-string,.udf-inlay,.udf-fretnum,.udf-nut,.udf-nutp'), el => {
    const r = el.getBBox();
    return {x:r.x + r.width / 2, y:r.y + r.height / 2, w:r.width, h:r.height};
  }));
  const clear = p => p.x > pad && p.x < width-pad && p.y > 9 && p.y < height-9 &&
    !obstacles.some(m => Math.abs(m.x - p.x) < pad + m.w/2 && Math.abs(m.y - p.y) < 9 + m.h/2);
  function bow(t, rise) {
    const off = 4*rise*t*(1-t);
    return {x:A.x + t*dx + nx*off, y:A.y + t*dy + ny*off};
  }
  let rise = 22, slot;
  search: for (const h of [22, -22, 32, -32, 42, -42]) {
    for (let k = 0; k <= 16; k++) {
      const t = .5 + dir * (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.min(.04, 6/length);
      const p = bow(t, h);
      if ([A,B].every(m => Math.hypot(p.x-m.x, p.y-m.y) > m.radius + pad + 3) && clear(p)) {
        rise = h;
        slot = {p,t};
        break search;
      }
    }
  }
  // Exact quadratic subcurves on both sides of the inscription. No opaque
  // label backing, no erased patch of paper and no extra presentation layer.
  function segment(s, t) {
    const p = bow(s, rise), q = bow(t, rise), ratio = (t-s)/2, slope = 4*rise*(1-2*s);
    const cx = p.x + ratio*(dx + slope*nx), cy = p.y + ratio*(dy + slope*ny);
    return 'M'+p.x+' '+p.y+' Q'+cx+' '+cy+' '+q.x+' '+q.y;
  }
  let curve = segment(0,1);
  if (slot) {
    const {p,t} = slot;
    function gap(edge) {
      let outer = edge, inner = t;
      for (let i = 0; i < 9; i++) {
        const u = (outer+inner)/2, q = bow(u, rise);
        if (Math.abs(q.x-p.x) > pad || Math.abs(q.y-p.y) > 10) outer = u;
        else inner = u;
      }
      return outer;
    }
    curve = segment(0,gap(0)) + segment(gap(1),1);
    layer.append(elSvg('text', {class:'fb-calliper-txt', x:p.x, y:p.y + 4.5}, label));
  }
  layer.append(elSvg('path', {class:'fb-calliper-arc', d:curve}));
  tick(A, dx + 4*rise*nx, dy + 4*rise*ny, 'a');
  tick(B, -dx + 4*rise*nx, -dy + 4*rise*ny, 'b');
}

function mountMeasurement(svg, a, b, result) {
  const notes = svg.querySelector('.udf-l-notes'), cells = svg.querySelector('.udf-l-cells');
  if (!notes || !cells) return;
  const layer = elSvg('g', {class:'fb-calliper-layer', 'aria-hidden':'true'});
  svg.insertBefore(layer, notes);
  const redraw = () => drawMeasurement(svg, layer, a, b, result);
  redraw();
  // Pan is free. Track changing geometry on zoom, flip and relayout without
  // observing our own work or rebuilding the focussed readout during a resize.
  measurementObserver = new MutationObserver(redraw);
  const options = {childList:true, subtree:true, attributeFilter:['x','y','width','height','transform','d']};
  measurementObserver.observe(cells, options);
  measurementObserver.observe(notes, options);
}

function removeMeasurement() {
  measurementObserver?.disconnect();
  measurementObserver = null;
  document.querySelectorAll('.fb-calliper-layer, .iv-fb-calliper-card').forEach(n => n.remove());
}

module.exports = function applyCalliper(root) {
  const target = path.join(root, 'dev/src/fretboard/fb-calliper.js');
  const source = path.join(__dirname, '../../fretboard/fb-calliper.js');
  assert.notEqual(fs.realpathSync(target), fs.realpathSync(source), 'Calliper requires a disposable build');
  let js = fs.readFileSync(target, 'utf8').replaceAll('\r\n','\n');
  function change(from, to, replacement) {
    const start = js.indexOf(from), end = js.indexOf(to, start+from.length);
    assert(start >= 0 && end > start && start === js.lastIndexOf(from), 'Calliper changed at ' + from);
    js = js.slice(0,start) + replacement + '\n' + js.slice(end);
  }
  const cleanup = "document.querySelectorAll('.fb-calliper-layer, .fb-calliper-overlay, .iv-fb-calliper-card').forEach((n) => n.remove());";
  assert.equal(js.split(cleanup).length,3);
  js = js.replaceAll(cleanup,'removeMeasurement();');
  change('.fb-calliper-overlay{', '.iv-fb-calliper-card{', styles);
  const helpers = [cursorCell, drawMeasurement, mountMeasurement, removeMeasurement].join('\n\n');
  change('  function renderOverlay() {', '    injectCss();',
    '  let measurementObserver;\n' + helpers + '\n\n  function renderOverlay() {\n    if (typeof document === "undefined") return;');
  change('    if (svg && a && !Number.isNaN(a.cx)', '    if (!board) return;',
    '    if (svg && a) mountMeasurement(svg, a, b, state.result);');
  change("        const cell = ev.target && ev.target.closest && ev.target.closest('.iv-place-fretboard .udf-scroller [data-s][data-f]');",
    '        const pt = resolvePoint(cell, scroller);', [
      "        const scroller = ev.target.closest?.('.iv-place-fretboard .udf-scroller');",
      "        const cell = scroller && (ev.target.closest('[data-s][data-f]') || cursorCell(scroller));",
      "        if (!cell) return;"
    ].join('\n'));
  change('          setPair(state.anchor, pt, true);\n        }\n      }', '    }, { capture: true });', [
    '          setPair(state.anchor, pt, true);',
    '        }',
    "        const live = pt.board?.querySelector('.udf-sr');",
    "        if (live) live.textContent = state.result ? state.result.name + ', ' + noteNameFor(state.anchor.midi) + ' to ' + noteNameFor(pt.midi) : 'Anchor ' + noteNameFor(pt.midi) + '. Choose a second note.';",
    '      }'
  ].join('\n'));
  change("      if ((d.mode === 'drag' || d.moved || d.active) && state.result) {", '      state.drag = null;', [
    "      if (d.mode === 'drag' || d.moved || d.active) {",
    "        if (ev.type === 'pointercancel') {",
    "          clearMeasurement();",
    "          if (isModeActive()) renderOverlay();",
    "        } else if (state.result) auditionCalliper('melodic');",
    "      }"
  ].join('\n'));
  fs.writeFileSync(target, js);
};
