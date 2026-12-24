// In the gesture arbiter's closure. Replace one real string for the duration
// of the bend. The same geometry goes to the sheet printer and SVG fallback.
const bending = new WeakMap();
function drawBend(p) {
  const svg = p.mark?.ownerSVGElement;
  if (!svg || !p.mark.isConnected) return;
  const line = svg.querySelectorAll('.udf-l-strings line.udf-string')[p.s];
  const sheet = svg.getScreenCTM(), marker = p.mark.getScreenCTM();
  if (!line || !sheet || !marker) return;
  if (!p.deflection) {
    const group = document.createElementNS(svg.namespaceURI, 'g');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    const cue = document.createElementNS(svg.namespaceURI, 'text');
    const previous = bending.get(line);
    if (previous) removeBend(previous);
    const ink = getComputedStyle(line);
    group.setAttribute('class', 'fw-bend-ink');
    group.setAttribute('aria-hidden', 'true');
    group.style.pointerEvents = 'none';
    path.setAttribute('class', 'fw-bend-str');
    path.style.stroke = ink.stroke;
    path.style.strokeWidth = ink.strokeWidth;
    path.style.strokeOpacity = ink.strokeOpacity;
    path.style.opacity = ink.opacity;
    path.style.strokeLinejoin = 'round';
    cue.setAttribute('class', 'fw-bend-cue');
    group.append(path, cue);
    line.parentElement.after(group);
    p.deflection = { line, group, path, cue, visibility: line.style.visibility };
    bending.set(line, p);
    line.style.visibility = 'hidden';
  }
  const { path, cue } = p.deflection;
  const local = sheet.inverse();
  const point = local.multiply(marker);
  const fromLine = local.multiply(line.getScreenCTM());
  const a = new DOMPoint(line.x1.baseVal.value, line.y1.baseVal.value).matrixTransform(fromLine);
  const b = new DOMPoint(line.x2.baseVal.value, line.y2.baseVal.value).matrixTransform(fromLine);
  // Resolve the actual transformed centre, including vertical layout, zoom,
  // the returning spring and visiting markers that have no __xy.
  const x = point.e, y = point.f;
  path.setAttribute('d', 'M' + a.x + ',' + a.y + ' L' + x + ',' + y + ' L' + b.x + ',' + b.y);
  const value = p.semi >= 1.85 ? '1' : p.semi >= .85 ? '½' : p.semi >= .35 ? '¼' : '';
  const label = value && value + '↑';
  if (cue.textContent !== label) cue.textContent = label;
  cue.setAttribute('x', x + (p.vert ? 6 : 18));
  cue.setAttribute('y', y - (p.vert ? 18 : 10));
}
function removeBend(p) {
  const d = p.deflection;
  if (!d) return;
  p.deflection = null;
  bending.delete(d.line);
  d.line.style.visibility = d.visibility;
  d.group.remove();
  moved(d.line);
}
function releaseBend(p) {
  const mark = p.mark;
  if (!mark) return;
  p.semi = 0;
  mark.classList.add('fw-spring');
  mark.style.translate = '';
  const until = performance.now() + (RMQ.matches ? 0 : 320);
  function settle() {
    if (!p.deflection) return;
    if (performance.now() >= until || !mark.isConnected || !p.deflection.line.isConnected) {
      mark.classList.remove('fw-spring');
      removeBend(p);
    } else {
      drawBend(p);
      requestAnimationFrame(settle);
    }
    moved(mark);
  }
  if (p.deflection) settle();
  else mark.classList.remove('fw-spring');
}
