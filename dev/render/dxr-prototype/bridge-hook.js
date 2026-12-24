// IntervalDXR Phase 3A Canonical Live Browser Bridge (60/120 Hz Binary Sync)
// Paste into Chrome/Edge DevTools console while Interval is open, with IntervalDXR.exe running.
// Streams:
//   - POST /frame  ("DXR3" binary scene packet: 1..8 strings, exact piece coords/materials/glyphs, Option 1 nibs, Study Lamp, Stage 1 card lamps)
//   - POST /inkbin ("INK3" raw RGBA wetPlate cotton-paper ink upload — zero PNG encode, dirty-strip capable!)
//   - GET  /events (live DXR click/bend/visitor loopback -> window.IntervalAudio.audition + board highlight)
(() => {
  if (window.__dxrBridge && typeof window.__dxrBridge.stop === 'function') {
    window.__dxrBridge.stop();
  }

  const PORT = Number(window.__dxrBridgePort || 41739);
  const BASE = `http://127.0.0.1:${PORT}`;

  // Must match IntervalDXR GeometryAndAssets.GlyphNames (56 entries, indices 0..55, blank = 38)
  const GLYPH_NAMES = [
    'C', 'C\u266f', 'D\u266d', 'D', 'D\u266f', 'E\u266d', 'E', 'F', 'F\u266f', 'G\u266d',
    'G', 'G\u266f', 'A\u266d', 'A', 'A\u266f', 'B\u266d', 'B',
    'R', '1', '2', '3', '4', '5', '6', '7',
    '\u266d2', '\u266d3', '\u266f4', '\u266d5', '\u266d6', '\u266d7',
    '9', '11', '13', 'M3', 'm3', 'P5', 'P4', '', 'x',
    'o', '0', 'T', 'E\u266f', 'B\u266f', 'C\u266d', 'F\u266d',
    '\u266f1', '\u266f2', '\u266f5', '\u266f6', '\u266d4', '\u266d9', '\u266f9', '\u266f11', '\u266d13'
  ];
  const GLYPH_BLANK = 38;
  const GLYPH_MAP = new Map();
  for (let i = 0; i < GLYPH_NAMES.length; i++) GLYPH_MAP.set(GLYPH_NAMES[i], i);

  function lookupGlyph(raw, fallback) {
    if (!raw) return fallback;
    let t = String(raw).trim();
    if (!t) return fallback;
    if (GLYPH_MAP.has(t)) return GLYPH_MAP.get(t);
    t = t.replace(/#/g, '\u266f');
    if (t.length >= 2 && (t[0] === 'b' || t[1] === 'b')) t = t.replace(/b/g, '\u266d');
    if (GLYPH_MAP.has(t)) return GLYPH_MAP.get(t);
    return fallback;
  }

  function dxrShapeOf(kType) {
    // DXR ShapeKind: 0=square, 1=circle, 2=diamond, 3=hex
    // Interval k.type: 0=square, 1=circle, 2=diamond, 1.25=hex
    if (kType === 0) return 0;
    if (kType === 2) return 2;
    if (kType === 1.25) return 3;
    return 1;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  // Reusable binary buffers to keep RAF streaming low-GC
  let frameBuf = new ArrayBuffer(32768);
  let inkBuf = null;
  let frameSeq = 0;
  let stopped = false;
  let rafId = 0;
  let pollTimer = 0;

  let frameInFlight = false;
  let pendingFrameBytes = null;
  let inkInFlight = false;
  let pendingInkBytes = null;
  let lastFrameHash = '';
  let lastFullInkSig = '';
  let lastNibInkMs = 0;

  let lastDxrToUdf = [5, 4, 3, 2, 1, 0];
  let lastOpenMidis = [64, 59, 55, 50, 45, 40];

  const stats = {
    framesSent: 0,
    inkFullSent: 0,
    inkStripSent: 0,
    lastFrameBytes: 0,
    lastInkBytes: 0,
    lastFrameRttMs: 0,
    lastInkRttMs: 0,
    eventsReceived: 0,
    lastEvent: null,
    errors: 0
  };

  function getActiveBoard() {
    const pc = window.porcelain;
    const s = pc?.board;
    if (s && s.host?.isConnected && s.W > 0 && s.H > 0 && s.wetPlate) return s;
    return null;
  }

  function extractBoardMetrics(s) {
    const W = s.W, H = s.H;
    const boardW = 20.0;
    const boardH = clamp(20.0 * (H / W), 2.5, 20.0);
    const sx = boardW / W;
    const sy = boardH / H;

    const udf = s.host?.__udf;
    const geom = udf?.geometry;
    const inst = udf?.instrument || udf?.scene?.inst;
    const neck = udf?.scene?.neck;

    let strCount = clamp(Number(inst?.strings || inst?.midi?.length || 6) | 0, 1, 8);
    let fromFret = Number(neck?.from ?? geom?.from ?? 0) | 0;
    let toFret = Number(neck?.to ?? geom?.to ?? 12) | 0;
    let fretCount = clamp(Math.max(1, toFret - fromFret), 1, 23);
    const leftHanded = !!(geom?.lh ?? udf?.scene?.leftHanded ?? s.leftHanded);

    const areaRect = s.area.getBoundingClientRect();
    let ctm = null;
    try { ctm = s.svg?.getScreenCTM?.() || null; } catch {}
    const svgToArea = (ux, uy) => {
      if (ctm) {
        return {
          x: ctm.a * ux + ctm.c * uy + ctm.e - areaRect.left,
          y: ctm.b * ux + ctm.d * uy + ctm.f - areaRect.top
        };
      }
      const sr = s.svg.getBoundingClientRect();
      return { x: sr.left - areaRect.left + ux, y: sr.top - areaRect.top + uy };
    };

    // Map UDF strings (0 = lowest pitch / bottom) into DXR order (0 = top / smallest world Y)
    const rawStrings = [];
    const midiArr = Array.isArray(inst?.midi) ? inst.midi : [40, 45, 50, 55, 59, 64];
    for (let u = 0; u < strCount; u++) {
      let yCss;
      if (geom && typeof geom.lane === 'function' && typeof geom.P === 'function') {
        const pt = geom.P(0, geom.lane(u));
        yCss = svgToArea(pt.x, pt.y).y;
      } else {
        yCss = H * (0.18 + 0.64 * (strCount > 1 ? (strCount - 1 - u) / (strCount - 1) : 0.5));
      }
      const m = Number(midiArr[u] ?? (40 + u * 5)) | 0;
      rawStrings.push({ u, yWorld: yCss * sy, midi: m });
    }
    rawStrings.sort((a, b) => a.yWorld - b.yWorld);

    const stringYs = new Float32Array(strCount);
    const openMidis = new Int32Array(strCount);
    const udfToDxr = new Int32Array(strCount);
    const dxrToUdf = new Array(strCount);
    for (let d = 0; d < strCount; d++) {
      stringYs[d] = rawStrings[d].yWorld;
      openMidis[d] = rawStrings[d].midi;
      udfToDxr[rawStrings[d].u] = d;
      dxrToUdf[d] = rawStrings[d].u;
    }
    lastDxrToUdf = dxrToUdf;
    lastOpenMidis = Array.from(openMidis);

    // Fret wire world X coordinates (0..fretCount)
    const fretXs = new Float32Array(fretCount + 1);
    for (let i = 0; i <= fretCount; i++) {
      const f = fromFret + i;
      if (geom && typeof geom.wire === 'function' && typeof geom.P === 'function') {
        const pt = geom.P(geom.wire(f), geom.lane ? geom.lane(0) : 0);
        fretXs[i] = svgToArea(pt.x, pt.y).x * sx;
      } else {
        fretXs[i] = boardW * (0.06 + 0.88 * (i / fretCount));
      }
    }

    const neckLeft = Math.min(fretXs[0], fretXs[fretCount]);
    const neckRight = Math.max(fretXs[0], fretXs[fretCount]);
    const neckTop = stringYs[0];
    const neckBot = stringYs[strCount - 1];

    // Detect M3 warp boundary (major 3rd = 4 semitones between adjacent strings)
    let m3Y = -10.0;
    for (let d = 0; d < strCount - 1; d++) {
      if (openMidis[d] - openMidis[d + 1] === 4) {
        m3Y = 0.5 * (stringYs[d] + stringYs[d + 1]);
        break;
      }
    }

    return {
      W, H, boardW, boardH, sx, sy,
      strCount, fromFret, toFret, fretCount, leftHanded,
      stringYs, openMidis, udfToDxr, dxrToUdf, fretXs,
      neckLeft, neckRight, neckTop, neckBot, m3Y,
      geom, svgToArea
    };
  }

  function packFrame(s, m) {
    const pc = window.porcelain;
    const night = !!s.night;
    const study = pc?.study;
    const u = s.unit || 1;
    const studyOn = !!(study && study.aperture && study.aperture[2] > 0);
    const studyX = studyOn ? (study.aperture[0] / u) * m.sx : m.boardW * 0.5;
    const studyY = studyOn ? (study.aperture[1] / u) * m.sy : m.boardH * 0.5;
    const studySizeX = studyOn ? Math.max(0.5, (study.aperture[2] / u) * m.sx) : 4.0;
    const studySizeY = studyOn ? Math.max(0.5, (study.aperture[3] / u) * m.sy) : 2.0;

    // Collect Option 1 active string nib poses
    const nibs = [];
    if (s.nibPoses && typeof s.nibPoses.forEach === 'function') {
      s.nibPoses.forEach((pose, laneKey) => {
        if (!pose || !pose.modes) return;
        const uStr = Number(laneKey);
        if (!Number.isFinite(uStr) || uStr < 0 || uStr >= m.strCount) return;
        const dStr = m.udfToDxr[uStr];
        const fRel = clamp((Number(pose.f || 0) - m.fromFret) | 0, 0, m.fretCount);
        const stopX = pose.stopX != null ? pose.stopX * m.sx : m.fretXs[fRel];
        const emitX = pose.emitX != null ? pose.emitX * m.sx : stopX;
        nibs.push([
          dStr, fRel, stopX, emitX,
          pose.modes[0] || 0,
          pose.modes[1] || 0,
          pose.modes[2] || 0,
          pose.shimmer ?? 0.5,
          pose.surge ?? 0,
          pose.front ?? 1,
          pose.load ?? 0,
          pose.seed ?? (dStr * 1.618)
        ]);
      });
    }

    // Collect active Stage 1 card rects if bridging a standalone Chart surface
    const cards = [];
    if (s.grip) {
      let maxLamp = 0;
      for (const a of pc?.active || []) if (a.gain > maxLamp) maxLamp = a.gain;
      if (maxLamp > 0.01) cards.push([0.1, 0.1, m.boardW - 0.1, m.boardH - 0.1, clamp(maxLamp, 0, 1.5)]);
    }

    // Build lookup of currently active pieces from Opal
    const activeById = new Map();
    for (const a of pc?.active || []) activeById.set(a.id, a);

    const marks = Array.isArray(s.marks) ? s.marks : [];
    const selected = s.clay?.selected;
    const positions = s.clay?.positions;
    const pieces = [];

    for (let i = 0; i < marks.length && pieces.length < 256; i++) {
      const k = marks[i];
      if (!k || k.el?.__n?.hidden) continue;
      if (selected && selected.size > 0 && !selected.has(k)) continue;
      const pos = (positions && positions.get(k)) || k;
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) continue;

      const px = pos.x * m.sx;
      const py = pos.y * m.sy;
      const rad = Math.max(0.08, (k.M || 13) * m.sx);
      const shape = dxrShapeOf(k.type);

      let paint = null;
      try { if (typeof pc?.material === 'function') paint = pc.material(s, k); } catch {}
      const rgb = paint?.rgb || (k.fill ? [k.fill[0] / 255, k.fill[1] / 255, k.fill[2] / 255] : [0.14, 0.13, 0.12]);
      const sec = paint?.other || (k.splitInk ? [k.splitInk[0] / 255, k.splitInk[1] / 255, k.splitInk[2] / 255] : rgb);
      const axis = Number(paint?.axis ?? k.splitAxis ?? 0);
      const lamp = paint?.lamp || [1.0, 0.72, 0.42];
      const inkCol = paint?.ink || [0.98, 0.95, 0.90];
      const inkLum = 0.2126 * inkCol[0] + 0.7152 * inkCol[1] + 0.0722 * inkCol[2];

      let mat = 0; // 0=glaze (cream inlay), 1=ivory (charcoal inlay), 2=split, 3=bisque
      if (paint?.kind === 3 || k.el?.classList?.contains('fw-visit')) mat = 3;
      else if (paint?.kind === 5 || k.splitInk) mat = 2;
      else if (inkLum < 0.36) mat = 1;

      const voice = s.voices?.get?.(k);
      const pose = k.el?.__pose;
      const act = activeById.get(k.id);
      const glow = Number(pose?.glow ?? voice?.I ?? act?.gain ?? (k.el?.classList?.contains('is-sounding') ? 1.15 : 0));
      const rawLift = Number(pose?.lift ?? voice?.lift ?? act?.z ?? 0);
      const zLift = clamp(rawLift * 0.008, -0.018, 0.12);
      const seat = glow > 0.25 ? clamp(glow, 0, 1) : (rawLift < -0.1 ? 1.0 : 0.0);

      const nMeta = k.el?.__n;
      const rawStr = Number(nMeta?.s ?? k.string ?? 0);
      const dStr = (rawStr >= 0 && rawStr < m.strCount) ? m.udfToDxr[rawStr] : 0;
      const fRel = clamp((Number(nMeta?.f ?? k.fret ?? 0) - m.fromFret) | 0, 0, 23);

      const hovered = !!(k.el?.classList?.contains('is-hover') || rawLift > 0.35);
      const pressed = !!(glow > 0.35 || k.el?.classList?.contains('is-sounding'));
      const isVisitor = !!k.el?.classList?.contains('fw-visit');
      const hasHome = !!(nMeta?.home || k.el?.classList?.contains('is-home'));
      const rFlags = (hovered ? 1 : 0) | (pressed ? 2 : 0) | (isVisitor ? 4 : 0) | (hasHome ? 8 : 0);

      const mainEl = k.el?.querySelector?.('.udf-n-label');
      const subEl = k.el?.querySelector?.('.udf-n-sub');
      const mainTxt = (mainEl ? mainEl.textContent : (k.label || '')).trim();
      const subTxt = (subEl ? subEl.textContent : (k.subLabel || '')).trim();
      const gIdx = lookupGlyph(mainTxt, GLYPH_BLANK);
      const subIdx = subTxt ? lookupGlyph(subTxt, 0xFFFF) : 0xFFFF;

      const meta0 = (dStr & 0xFF) | ((fRel & 0xFF) << 8) | ((mat & 0xFF) << 16) | ((rFlags & 0xFF) << 24);
      const meta1 = (gIdx & 0xFFFF) | ((subIdx & 0xFFFF) << 16);

      pieces.push({
        px, py, zLift, rad, shape, glow, seat,
        tiltX: 0, tiltY: clamp((pos.y - k.y) * 0.015, -0.35, 0.35),
        r: rgb[0], g: rgb[1], b: rgb[2],
        sr: sec[0], sg: sec[1], sb: sec[2], axis,
        lr: lamp[0], lg: lamp[1], lb: lamp[2],
        meta0, meta1
      });
    }

    const totalBytes = 80
      + m.strCount * 4
      + m.strCount * 4
      + (m.fretCount + 1) * 4
      + nibs.length * 48
      + cards.length * 20
      + pieces.length * 84;

    if (frameBuf.byteLength < totalBytes) frameBuf = new ArrayBuffer(totalBytes * 2);
    const dv = new DataView(frameBuf);
    let off = 0;

    // 80-byte DXR3 header
    const flags = (night ? 1 : 0) | (m.leftHanded ? 2 : 0) | (studyOn ? 4 : 0); // analyticalNeck=0 (wetPlate owns ink!)
    const lblMode = s.labelMode === 'both' ? 2 : (s.labelMode === 'degrees' ? 1 : 0);
    const lightRig = 0;
    const c0 = (m.strCount & 0xFF) | ((m.fretCount & 0xFF) << 8) | ((pieces.length & 0xFFFF) << 16);
    const c1 = (nibs.length & 0xFF) | ((cards.length & 0xFF) << 8) | ((lblMode & 0xFF) << 16) | ((lightRig & 0xFF) << 24);
    const camTiltY = pc?.overhead ? 0.0 : 0.14;

    dv.setUint32(off, 0x33525844, true); off += 4; // "DXR3"
    dv.setUint32(off, 1, true); off += 4;
    dv.setUint32(off, flags >>> 0, true); off += 4;
    dv.setUint32(off, (++frameSeq) >>> 0, true); off += 4;
    dv.setFloat32(off, m.boardW, true); off += 4;
    dv.setFloat32(off, m.boardH, true); off += 4;
    dv.setFloat32(off, m.W, true); off += 4;
    dv.setFloat32(off, m.H, true); off += 4;
    dv.setFloat32(off, m.neckLeft, true); off += 4;
    dv.setFloat32(off, m.neckRight, true); off += 4;
    dv.setFloat32(off, m.neckTop, true); off += 4;
    dv.setFloat32(off, m.neckBot, true); off += 4;
    dv.setFloat32(off, m.m3Y, true); off += 4;
    dv.setFloat32(off, studyX, true); off += 4;
    dv.setFloat32(off, studyY, true); off += 4;
    dv.setFloat32(off, studySizeX, true); off += 4;
    dv.setFloat32(off, studySizeY, true); off += 4;
    dv.setUint32(off, c0 >>> 0, true); off += 4;
    dv.setUint32(off, c1 >>> 0, true); off += 4;
    dv.setFloat32(off, camTiltY, true); off += 4;

    for (let i = 0; i < m.strCount; i++) { dv.setFloat32(off, m.stringYs[i], true); off += 4; }
    for (let i = 0; i < m.strCount; i++) { dv.setInt32(off, m.openMidis[i], true); off += 4; }
    for (let i = 0; i <= m.fretCount; i++) { dv.setFloat32(off, m.fretXs[i], true); off += 4; }

    for (const nb of nibs) {
      for (let k = 0; k < 12; k++) { dv.setFloat32(off, nb[k], true); off += 4; }
    }
    for (const cd of cards) {
      for (let k = 0; k < 5; k++) { dv.setFloat32(off, cd[k], true); off += 4; }
    }
    for (const p of pieces) {
      dv.setFloat32(off, p.px, true); off += 4;
      dv.setFloat32(off, p.py, true); off += 4;
      dv.setFloat32(off, p.zLift, true); off += 4;
      dv.setFloat32(off, p.rad, true); off += 4;
      dv.setFloat32(off, p.shape, true); off += 4;
      dv.setFloat32(off, p.glow, true); off += 4;
      dv.setFloat32(off, p.seat, true); off += 4;
      dv.setFloat32(off, p.tiltX, true); off += 4;
      dv.setFloat32(off, p.tiltY, true); off += 4;
      dv.setFloat32(off, p.r, true); off += 4;
      dv.setFloat32(off, p.g, true); off += 4;
      dv.setFloat32(off, p.b, true); off += 4;
      dv.setFloat32(off, p.sr, true); off += 4;
      dv.setFloat32(off, p.sg, true); off += 4;
      dv.setFloat32(off, p.sb, true); off += 4;
      dv.setFloat32(off, p.axis, true); off += 4;
      dv.setFloat32(off, p.lr, true); off += 4;
      dv.setFloat32(off, p.lg, true); off += 4;
      dv.setFloat32(off, p.lb, true); off += 4;
      dv.setUint32(off, p.meta0 >>> 0, true); off += 4;
      dv.setUint32(off, p.meta1 >>> 0, true); off += 4;
    }

    // Fast change-detection hash (ignores seq at bytes 12..15)
    const u8 = new Uint8Array(frameBuf, 0, totalBytes);
    let h1 = 2166136261 >>> 0;
    for (let i = 0; i < totalBytes; i++) {
      if (i >= 12 && i < 16) continue;
      h1 ^= u8[i];
      h1 = Math.imul(h1, 16777619) >>> 0;
    }
    const sig = `${totalBytes}:${h1}`;
    return { bytes: new Uint8Array(frameBuf.slice(0, totalBytes)), sig };
  }

  function packInk(s, forceFull) {
    const ic = s.wetPlate;
    if (!ic || ic.width <= 0 || ic.height <= 0) return null;
    const fullW = ic.width, fullH = ic.height;
    const fullSig = `${fullW}x${fullH}|${s.night ? 1 : 0}|${s.inkKey || ''}|${s.sheetInk?.signature || ''}|${s.marks?.length || 0}`;
    const hasNib = !!(s.nibPoses && s.nibPoses.size > 0);
    const now = performance.now();

    let rx = 0, ry = 0, rw = fullW, rh = fullH, isStrip = false;
    if (!forceFull && fullSig === lastFullInkSig) {
      if (!hasNib || now - lastNibInkMs < 15) return null;
      // Dirty-strip update around vibrating strings only!
      lastNibInkMs = now;
      isStrip = true;
      const m = extractBoardMetrics(s);
      const dprY = fullH / m.H;
      let y0 = fullH, y1 = 0;
      s.nibPoses.forEach((_, laneKey) => {
        const uStr = Number(laneKey);
        if (uStr >= 0 && uStr < m.strCount) {
          const yPx = (m.stringYs[m.udfToDxr[uStr]] / m.boardH) * fullH;
          const pad = Math.max(18, Math.round(22 * dprY));
          y0 = Math.min(y0, Math.floor(yPx - pad));
          y1 = Math.max(y1, Math.ceil(yPx + pad));
        }
      });
      if (y1 <= y0) return null;
      ry = clamp(y0, 0, fullH - 1);
      rh = clamp(y1 - ry, 1, fullH - ry);
    } else {
      lastFullInkSig = fullSig;
    }

    const ctx = ic.getContext('2d');
    if (!ctx) return null;
    const img = ctx.getImageData(rx, ry, rw, rh);
    const total = 32 + img.data.byteLength;
    if (!inkBuf || inkBuf.byteLength < total) inkBuf = new Uint8Array(total);
    const out = new Uint8Array(total);
    const dv = new DataView(out.buffer);
    dv.setUint32(0, 0x334B4E49, true); // "INK3"
    dv.setUint32(4, fullW >>> 0, true);
    dv.setUint32(8, fullH >>> 0, true);
    dv.setUint32(12, rx >>> 0, true);
    dv.setUint32(16, ry >>> 0, true);
    dv.setUint32(20, rw >>> 0, true);
    dv.setUint32(24, rh >>> 0, true);
    dv.setUint32(28, 0, true); // straight RGBA -> premultiplied in DXR C#
    out.set(img.data, 32);
    return { bytes: out, isStrip };
  }

  async function sendFrameBytes(bytes) {
    frameInFlight = true;
    try {
      let cur = bytes;
      while (cur && !stopped) {
        const t0 = performance.now();
        const res = await fetch(`${BASE}/frame`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: cur
        });
        if (res.ok) {
          stats.framesSent++;
          stats.lastFrameBytes = cur.byteLength;
          stats.lastFrameRttMs = performance.now() - t0;
        }
        cur = pendingFrameBytes;
        pendingFrameBytes = null;
      }
    } catch {
      stats.errors++;
    } finally {
      frameInFlight = false;
    }
  }

  async function sendInkPacket(pkt) {
    inkInFlight = true;
    try {
      let cur = pkt;
      while (cur && !stopped) {
        const t0 = performance.now();
        const res = await fetch(`${BASE}/inkbin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: cur.bytes
        });
        if (res.ok) {
          if (cur.isStrip) stats.inkStripSent++;
          else stats.inkFullSent++;
          stats.lastInkBytes = cur.bytes.byteLength;
          stats.lastInkRttMs = performance.now() - t0;
        }
        cur = pendingInkBytes;
        pendingInkBytes = null;
      }
    } catch {
      stats.errors++;
    } finally {
      inkInFlight = false;
    }
  }

  function step(force = false) {
    const s = getActiveBoard();
    if (!s) return;
    const m = extractBoardMetrics(s);

    const inkPkt = packInk(s, force);
    if (inkPkt) {
      if (inkInFlight) pendingInkBytes = inkPkt;
      else sendInkPacket(inkPkt);
    }

    const { bytes, sig } = packFrame(s, m);
    if (force || sig !== lastFrameHash) {
      lastFrameHash = sig;
      if (frameInFlight) pendingFrameBytes = bytes;
      else sendFrameBytes(bytes);
    }
  }

  function loop() {
    if (stopped) return;
    try { step(false); } catch { stats.errors++; }
    rafId = requestAnimationFrame(loop);
  }

  function handleDxrEvent(ev) {
    stats.eventsReceived++;
    const dxrStr = Number(ev.s ?? 0);
    const udfStr = lastDxrToUdf[dxrStr] ?? dxrStr;
    const midi = typeof ev.midi === 'number'
      ? ev.midi
      : ((lastOpenMidis[dxrStr] ?? 40) + Number(ev.f || 0));
    const detail = { ...ev, udfStr, midi };
    stats.lastEvent = detail;

    if (ev.type === 'note' || ev.type === 'visitor' || ev.type === 'bend') {
      try {
        if (window.IntervalAudio && typeof window.IntervalAudio.audition === 'function') {
          window.IntervalAudio.audition(midi);
        } else if (window.interval?.api?.audio?.audition) {
          window.interval.api.audio.audition(midi);
        } else if (typeof window.playMidi === 'function') {
          window.playMidi(midi);
        }
      } catch {}
    }
    try {
      window.dispatchEvent(new CustomEvent('dxr:event', { detail }));
    } catch {}
  }

  let pollBusy = false;
  async function pollEvents() {
    if (stopped || pollBusy) return;
    pollBusy = true;
    try {
      const res = await fetch(`${BASE}/events`);
      if (res.ok) {
        const events = await res.json();
        if (Array.isArray(events)) {
          for (const ev of events) handleDxrEvent(ev);
        }
      }
    } catch {}
    finally { pollBusy = false; }
  }

  async function flush(includeInk = true) {
    const s = getActiveBoard();
    if (!s) return { ok: false, reason: 'no active board' };
    const m = extractBoardMetrics(s);
    const inkPkt = includeInk ? packInk(s, true) : null;
    const { bytes, sig } = packFrame(s, m);
    lastFrameHash = sig;
    // Wait for any in-flight work, then send ink followed by frame cleanly
    let spins = 0;
    while ((frameInFlight || (includeInk && inkInFlight)) && spins++ < 200) {
      await new Promise(r => setTimeout(r, 10));
    }
    if (inkPkt) await sendInkPacket(inkPkt);
    await sendFrameBytes(bytes);
    return {
      ok: true,
      boardW: m.boardW,
      boardH: m.boardH,
      strings: m.strCount,
      frets: m.fretCount,
      frameBytes: bytes.byteLength,
      inkBytes: inkPkt ? inkPkt.bytes.byteLength : 0,
      stats: { ...stats }
    };
  }

  function stop() {
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (pollTimer) clearInterval(pollTimer);
    rafId = 0;
    pollTimer = 0;
  }

  rafId = requestAnimationFrame(loop);
  pollTimer = setInterval(pollEvents, 32);

  window.__dxrBridge = {
    base: BASE,
    stop,
    flush,
    pollOnce: pollEvents,
    stats: () => ({ ...stats }),
    activeBoard: getActiveBoard
  };
  console.log(`IntervalDXR Phase 3A 120 Hz binary bridge active -> ${BASE}`);
})();
