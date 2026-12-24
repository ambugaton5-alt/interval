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
    let sub = 'Interval';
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

  async function copySnapshotLink(api, href) {
    const url = buildSnapshotUrl(href);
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
    // The key and the chord can have different roots. Use only the legend
    // that belongs to the exported Neck, never an inactive tool's selection.
    const chord = svgEl?.closest?.('.iv-at')?.querySelector('.iv-at-chord[aria-checked=true] strong')?.textContent;
    const roles = [];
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
      // Freeze the same visible geometry in day ink, even when the room is dark.
      // Remove hidden content from the file itself, including hidden ancestors.
      if (typeof getComputedStyle === 'function') {
        const temporary = '[data-blot],.udf-l-cells,.udf-l-cursor,.udf-l-marks,.udf-n-pulse,.udf-ribbon-hit,.m-was,.m-lab,.fw-visit,.fb-bend-lock,.fw-bend-ink,.fb-calliper-layer';
        const src = svgEl.querySelectorAll('*'), dst = clone.querySelectorAll('*');
        for (let i=0; i<src.length; i++) {
          const a=src[i], b=dst[i];
          if (!clone.contains(b)) continue;
          const css=getComputedStyle(a);
          const bent=a.matches('.udf-string') && svgEl.querySelector('.fw-bend-ink');
          if (a.matches(temporary) || css.display==='none' || !Number(css.opacity) ||
              (css.visibility!=='visible' && !bent)) { b.remove(); continue; }
          if (bent) b.style.removeProperty('visibility');
          b.classList.remove('is-hover','fo-lit','is-sounding','is-air','fw-spring','fb-recall-peek');
          b.removeAttribute('data-fw-hit');
          b.removeAttribute('data-press');
          b.removeAttribute('data-sheet-ink');
        }
        if (chord && clone.querySelector('.udf-n.s-dia:not(.fb-in-triad)')) {
          M.title += ' · Chord ' + chord;
          const combined = clone.querySelector('.udf-n.s-dia.is-home');
          roles.push(combined ? 'Diamond with blue corner · home and root' : 'Diamond · chord root');
          if (clone.querySelector('.udf-n.s-sq')) roles.push('Square · home');
          if (clone.querySelector('.udf-n.s-hex')) roles.push('Hexagon · colour note');
        }
        const mount=document.createElement('div');
        mount.className='iv';
        mount.dataset.theme='light';
        mount.style.cssText='position:fixed;left:-200vw;top:0;pointer-events:none;opacity:0';
        mount.innerHTML='<div class="udf iv-at-neck"><div class="udf-board"></div></div>';
        mount.firstChild.firstChild.append(clone);
        document.body.append(mount);
        try {
          const props='fill stroke opacity fill-opacity stroke-opacity stroke-width stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin fill-rule paint-order'.split(' ');
          const type='font-size font-weight text-anchor letter-spacing dominant-baseline'.split(' ');
          const nodes=[...clone.querySelectorAll('g,line,circle,ellipse,rect,path,polygon,polyline,text,tspan')];
          const styles=nodes.map(el=>{
            const cs=getComputedStyle(el);
            if (el.localName==='g') return [['opacity',cs.opacity]];
            return (el.matches('text,tspan') ? props.concat(type) : props).map(name=>[name,cs.getPropertyValue(name).replace(/^url\(.*?\)\s*/, '') || 'none'])
              .concat(el.localName==='circle' ? [['r',cs.r]] : el.localName==='rect'
                ? ['rx','ry'].filter(k=>cs[k] && cs[k]!=='auto').map(k=>[k,cs[k]]) : []);
          });
          nodes.forEach((el,i)=>{
            for (const k of el.getAttributeNames()) if (/^(data-|aria-|tabindex|role$)/.test(k)) el.removeAttribute(k);
            el.removeAttribute('style');
            for (const [name,val] of styles[i]) el.setAttribute(name,val);
            if (el.localName==='text') el.setAttribute('font-family','"Instrument Sans","Helvetica Neue",Arial,sans-serif');
          });
          // on screen the sheet behind the drawing gives the board its paper
          clone.querySelector('.udf-boardbg')?.setAttribute('fill','#E7E4DF');
        } finally { mount.remove(); }
      }
      innerBody = clone.innerHTML;
      for (const [k, v] of Object.entries(ARCHIVAL_TOKENS)) innerBody = innerBody.split(`var(${k})`).join(v);
    }

    const pad = 28;
    const headH = roles.length ? 78 : 58;
    const footH = 26;
    const outW = Math.max(680, Math.round(vbW + pad * 2));
    const outH = Math.round(vbH + headH + footH + pad * 2);

    const tokenVars = Object.entries(ARCHIVAL_TOKENS).map(([k, v]) => `${k}:${v}`).join(';');

    return [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="${NS}" viewBox="0 0 ${outW} ${outH}" width="${outW}" height="${outH}" role="img" aria-label="${escXml([M.title, M.sub, ...roles].join(' — '))}">`,
      `<style>:root,svg{${tokenVars};font-family:"Instrument Sans","Helvetica Neue",Arial,sans-serif}.folio-title{font:600 20px/1.2 Georgia,"Newsreader",serif;fill:#1C1A17}.folio-sub{font:500 12.5px/1.3 "Instrument Sans","Helvetica Neue",sans-serif;fill:#4A463F}.folio-foot{font:500 11px/1 "Instrument Sans",monospace;fill:#767065;letter-spacing:.04em}</style>`,
      `<rect x="0" y="0" width="${outW}" height="${outH}" fill="#F4F1EA"/>`,
      `<rect x="10" y="10" width="${outW - 20}" height="${outH - 20}" rx="8" fill="none" stroke="#C9C2B4" stroke-width="1"/>`,
      `<text class="folio-title" x="${pad}" y="${pad + 20}">${escXml(M.title)}</text>`,
      `<text class="folio-sub" x="${pad}" y="${pad + 40}">${escXml(M.sub)}</text>`,
      roles.length ? `<text class="folio-sub" x="${pad}" y="${pad + 60}">${roles.join('     /     ')}</text>` : '',
      `<line x1="${pad}" y1="${pad + headH - 6}" x2="${outW - pad}" y2="${pad + headH - 6}" stroke="#DCD6C9" stroke-width="1"/>`,
      `<g transform="translate(${pad}, ${pad + headH})">${innerBody}</g>`,
      `<text class="folio-foot" x="${pad}" y="${outH - 18}">INTERVAL FOLIO · ${escXml(M.date)}</text>`,
      `</svg>`,
    ].join('\n');
  }

  function findActiveNeckSvg(api = globalThis.interval) {
    if (typeof document === 'undefined') return null;
    // The previous tool stays mounted before Shapes. Only the displayed
    // neck belongs in Share, even when its scroller is outside the viewport.
    const place = document.querySelector('.iv-place-fretboard:not([hidden])') ||
      document.querySelector('.iv-place:not([hidden])') || document;
    for (const svg of place.querySelectorAll('svg.udf-neck')) {
      if (svg.closest('[hidden]') || getComputedStyle(svg).visibility !== 'visible') continue;
      const box = svg.getBoundingClientRect();
      if (box.width && box.height) return svg;
    }
    api?.receipt?.({ text: 'Open a neck to save or print it.' });
    return null;
  }

  function exportFolioSvg(api) {
    const svgEl = findActiveNeckSvg(api);
    if (!svgEl) return null;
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
      if (api && api.receipt) api.receipt({ text: 'Picture saved', detail: filename });
    } catch (_) {}
    return { filename, svgText };
  }

  function printFolioSheet(api = globalThis.interval) {
    const svgEl = findActiveNeckSvg(api);
    if (!svgEl) return false;
    const meta = describeSnapshotMeta();
    const svgText = buildStandaloneSvg(svgEl, meta);
    let w;
    const unavailable = () => {
      try { w?.close(); } catch (_) {}
      api?.receipt?.({ text: 'Print preview unavailable. Try Save as a picture.' });
      return false;
    };
    try {
      // noopener makes open() return null even on success. Detach the
      // fresh blank window before giving it any content instead.
      w = window.open('', '_blank', 'width=980,height=560');
      if (!w) return unavailable();
      w.opener = null;
      const doc = w.document;
      doc.open();
      doc.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escXml(meta.title)} · Interval Folio</title><style>@page{margin:12mm}body{margin:0;background:#F4F1EA}svg{display:block;margin:auto;max-width:100%;height:auto}@media print{svg{width:100%;max-height:95vh}}</style></head><body>${svgText}</body></html>`);
      doc.close();
      const origin = document.activeElement;
      w.addEventListener('afterprint', () => {
        w.close();
        if (origin?.isConnected) origin.focus({preventScroll:true});
      }, {once:true});
      doc.fonts.ready.then(() => {
        if (!w.closed && w.document === doc) w.print();
      }).catch(unavailable);
      return true;
    } catch (_) { return unavailable(); }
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
