/* Interval · Folio Snapshot Export (Slice FB4 · Conv 08, strictly lazy-loaded)
 * Provides:
 *   1. `copySnapshotLink(api)` — URL-encoded canonical `fb.v1` snapshot link round-trip + clipboard copy
 *   2. `buildStandaloneSvg(svgEl, meta)` — Vector-crisp archival Folio SVG print sheet with resolved ink/paper tokens & title cartouche
 *   3. `exportFolioSvg(api)` & `printFolioSheet(api)` — `.svg` download or print dialog from `⋯ > Share & Print`
 */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  const ARCHIVAL_TOKENS = {
    '--iv-paper': '#F4F1EA',
    '--c-paper': '#F4F1EA',
    '--udf-paper': '#F4F1EA',
    '--iv-surface': '#FAF8F3',
    '--c-surface': '#FAF8F3',
    '--udf-surface': '#FAF8F3',
    '--iv-sunken': '#EAE5DA',
    '--iv-ink': '#1C1A17',
    '--c-ink': '#1C1A17',
    '--udf-ink': '#1C1A17',
    '--iv-ink-2': '#4A463F',
    '--c-ink-2': '#4A463F',
    '--udf-ink2': '#4A463F',
    '--iv-ink-3': '#767065',
    '--c-ink-3': '#767065',
    '--udf-ink3': '#767065',
    '--iv-line': '#C9C2B4',
    '--c-line': '#C9C2B4',
    '--udf-line': '#C9C2B4',
    '--iv-rule': '#DCD6C9',
    '--c-rule': '#DCD6C9',
    '--iv-accent': '#BA3624',
    '--udf-tonic': '#BA3624',
    '--fw-live': '#D47A1E',
    '--iv-b': '#21559E',
    '--udf-b': '#21559E',
    '--fb-wash-primary': 'rgba(186, 54, 36, 0.08)',
    '--fb-wash-secondary': 'rgba(33, 85, 158, 0.10)',
    '--fb-wash-whisper': 'rgba(28, 26, 23, 0.05)',
  };

  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function describeSnapshotMeta() {
    let title = 'Fretboard Study Sheet';
    let sub = 'Interval · Folio Edition';
    let slug = 'fretboard';
    try {
      const ctx = window.interval && window.interval.context && window.interval.context.get ? window.interval.context.get() : null;
      const host = window.IVHost;
      const desc = (host && host.describeContext && ctx) ? host.describeContext(ctx) : null;
      const tun = (host && host.tuningOf && ctx) ? host.tuningOf(ctx) : null;
      const fb = window.IntervalFretboardState ? window.IntervalFretboardState.get() : null;
      const keyTxt = (desc && (desc.key || desc.keyShort)) || 'C major';
      const instTxt = [desc && desc.instrument, tun && tun.name, ctx && ctx.capo ? `Capo ${ctx.capo}` : null].filter(Boolean).join(' · ') || 'Guitar · Standard';
      const extras = [];
      if (fb) {
        if (fb.boxSys === '3nps') extras.push('3NPS');
        else if (fb.boxSys === 'rectStack' || fb.boxSys === 'rectstack') extras.push('Rectangle & Stack');
        if (fb.ghostScale) extras.push('Ghost scale');
        if (fb.triadsInBox) extras.push('Triads in box');
        if (fb.campanella) extras.push('Campanella');
      }
      title = keyTxt;
      sub = [instTxt].concat(extras).join(' · ');
      slug = keyTxt.toLowerCase().replace(/♯/g, 'sharp').replace(/♭/g, 'flat').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'fretboard';
    } catch (_) {}
    return { title, sub, slug, date: new Date().toISOString().slice(0, 10) };
  }

  /** Build a canonical shareable URL encoding full `fb.v1` music context + fretboard overlays. */
  function buildSnapshotUrl(baseHref) {
    const FS = typeof window !== 'undefined' ? window.IntervalFretboardState : null;
    const encoded = FS && FS.encode ? FS.encode() : '';
    const href = baseHref || (typeof location !== 'undefined' ? location.href : 'https://interval.ambugaton5.workers.dev/#/fretboard/shapes');
    const hashIdx = href.indexOf('#');
    const originPart = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
    const rawHash = hashIdx >= 0 ? href.slice(hashIdx + 1) : '/fretboard/shapes';
    const qIdx = rawHash.indexOf('?');
    const routePath = qIdx >= 0 ? rawHash.slice(0, qIdx) : rawHash;
    const params = new URLSearchParams(qIdx >= 0 ? rawHash.slice(qIdx + 1) : '');
    if (encoded) params.set('fb', encoded);
    const qs = params.toString();
    return `${originPart}#${routePath}${qs ? '?' + qs : ''}`;
  }

  async function copySnapshotLink(api) {
    const url = buildSnapshotUrl();
    let ok = false;
    try {
      if (window.IntervalStore && window.IntervalStore.copy) ok = await window.IntervalStore.copy(url);
      else if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(url); ok = true; }
    } catch (_) { ok = false; }
    if (api && api.receipt) {
      api.receipt({
        text: ok ? 'Snapshot link copied' : 'Snapshot link ready',
        detail: ok ? 'Paste anywhere to reopen this exact Fretboard key, tuning, and X-ray setup.' : url,
      });
    }
    return { ok, url };
  }

  /**
   * Produces a pure, self-contained vector SVG document string from a live `.udf-neck` SVG element
   * (or synthesizes a clean vector schematic if given descriptor metadata in headless tests).
   */
  function buildStandaloneSvg(svgEl, meta = null) {
    const M = Object.assign(describeSnapshotMeta(), meta || {});
    let innerBody = '';
    let vbW = 920, vbH = 240;

    if (svgEl && typeof svgEl.cloneNode === 'function') {
      const clone = svgEl.cloneNode(true);
      const vb = (clone.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
      if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
        vbW = vb[2];
        vbH = vb[3];
      } else {
        vbW = parseFloat(clone.getAttribute('width') || '920') || 920;
        vbH = parseFloat(clone.getAttribute('height') || '240') || 240;
      }
      // Inline computed fill/stroke/opacity on key vector primitives so standalone SVG viewers render every marker faithfully
      if (typeof getComputedStyle === 'function') {
        const srcNodes = svgEl.querySelectorAll('line, circle, rect, path, polygon, polyline, text');
        const dstNodes = clone.querySelectorAll('line, circle, rect, path, polygon, polyline, text');
        const count = Math.min(srcNodes.length, dstNodes.length);
        for (let i = 0; i < count; i++) {
          const cs = getComputedStyle(srcNodes[i]);
          const d = dstNodes[i];
          if (cs.display === 'none' || cs.visibility === 'hidden') { d.setAttribute('display', 'none'); continue; }
          const tag = d.tagName.toLowerCase();
          if (cs.fill && cs.fill !== 'rgba(0, 0, 0, 0)') d.setAttribute('fill', cs.fill);
          else if (tag !== 'text') d.setAttribute('fill', 'none');
          if (cs.stroke && cs.stroke !== 'none' && cs.stroke !== 'rgba(0, 0, 0, 0)') {
            d.setAttribute('stroke', cs.stroke);
            if (cs.strokeWidth && parseFloat(cs.strokeWidth) > 0) d.setAttribute('stroke-width', cs.strokeWidth);
            if (cs.strokeDasharray && cs.strokeDasharray !== 'none') d.setAttribute('stroke-dasharray', cs.strokeDasharray);
          }
          if (cs.opacity && cs.opacity !== '1') d.setAttribute('opacity', cs.opacity);
          if (tag === 'text') {
            d.setAttribute('font-family', '"Instrument Sans", "Helvetica Neue", Arial, sans-serif');
            if (cs.fontSize) d.setAttribute('font-size', cs.fontSize);
            if (cs.fontWeight) d.setAttribute('font-weight', cs.fontWeight);
            if (cs.textAnchor) d.setAttribute('text-anchor', cs.textAnchor);
          }
        }
      }
      innerBody = clone.innerHTML;
      for (const [k, v] of Object.entries(ARCHIVAL_TOKENS)) {
        innerBody = innerBody.split(`var(${k})`).join(v);
      }
      // Rewrite Day-safe archival ink if captured while Night theme was active
      innerBody = innerBody.replace(/rgb\(24[0-9],\s*23[5-9],\s*22[5-9]\)/g, '#1C1A17');
    }

    const pad = 28;
    const headH = 58;
    const footH = 26;
    const outW = Math.max(680, Math.round(vbW + pad * 2));
    const outH = Math.round(vbH + headH + footH + pad * 2);

    const tokenVars = Object.entries(ARCHIVAL_TOKENS).map(([k, v]) => `${k}:${v}`).join(';');

    return [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="${NS}" viewBox="0 0 ${outW} ${outH}" width="${outW}" height="${outH}" role="img" aria-label="${escXml(M.title + ' — ' + M.sub)}">`,
      `<style>:root,svg{${tokenVars};font-family:"Instrument Sans","Helvetica Neue",Arial,sans-serif}.folio-title{font:600 20px/1.2 Georgia,"Newsreader",serif;fill:#1C1A17}.folio-sub{font:500 12.5px/1.3 "Instrument Sans","Helvetica Neue",sans-serif;fill:#4A463F}.folio-foot{font:500 11px/1 "Instrument Sans",monospace;fill:#767065;letter-spacing:.04em}</style>`,
      `<rect x="0" y="0" width="${outW}" height="${outH}" fill="#F4F1EA"/>`,
      `<rect x="10" y="10" width="${outW - 20}" height="${outH - 20}" rx="8" fill="none" stroke="#C9C2B4" stroke-width="1"/>`,
      `<text class="folio-title" x="${pad}" y="${pad + 20}">${escXml(M.title)}</text>`,
      `<text class="folio-sub" x="${pad}" y="${pad + 40}">${escXml(M.sub)}</text>`,
      `<line x1="${pad}" y1="${pad + headH - 6}" x2="${outW - pad}" y2="${pad + headH - 6}" stroke="#DCD6C9" stroke-width="1"/>`,
      `<g transform="translate(${pad}, ${pad + headH})">${innerBody}</g>`,
      `<text class="folio-foot" x="${pad}" y="${outH - 18}">INTERVAL FOLIO · ${escXml(M.date)}</text>`,
      `</svg>`,
    ].join('\n');
  }

  function findActiveNeckSvg() {
    if (typeof document === 'undefined') return null;
    return document.querySelector('.iv-place-fretboard svg.udf-neck, .iv-place:not([hidden]) svg.udf-neck, svg.udf-neck');
  }

  function exportFolioSvg(api) {
    const svgEl = findActiveNeckSvg();
    const meta = describeSnapshotMeta();
    const svgText = buildStandaloneSvg(svgEl, meta);
    const filename = `interval-folio-${meta.slug}-${meta.date}.svg`;
    try {
      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1800);
      if (api && api.receipt) api.receipt({ text: 'Folio SVG saved', detail: filename });
    } catch (_) {}
    return { filename, svgText };
  }

  function printFolioSheet() {
    const svgEl = findActiveNeckSvg();
    const meta = describeSnapshotMeta();
    const svgText = buildStandaloneSvg(svgEl, meta);
    try {
      const w = window.open('', '_blank', 'noopener,noreferrer,width=980,height=560');
      if (w && w.document) {
        w.document.open();
        w.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escXml(meta.title)} · Interval Folio</title><style>@page{margin:12mm}body{margin:0;padding:16px;background:#F4F1EA;display:grid;place-items:center}svg{max-width:100%;height:auto}</style></head><body>${svgText}<script>window.onload=()=>setTimeout(()=>window.print(),120);<\/script></body></html>`);
        w.document.close();
        return true;
      }
    } catch (_) {}
    try { window.print(); return true; } catch (_) { return false; }
  }

  const api = {
    buildSnapshotUrl,
    copySnapshotLink,
    buildStandaloneSvg,
    exportFolioSvg,
    printFolioSheet,
  };

  if (typeof window !== 'undefined') window.IVFbExport = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
