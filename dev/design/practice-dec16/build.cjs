'use strict';
// One portable file. Reads fonts/, paper/ and this folder. Touches no product builder or output.
const fs = require('node:fs'), path = require('node:path');
const here = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const uri = (f, t) => `data:${t};base64,` + fs.readFileSync(path.join(__dirname, '../../..', f), 'base64');
const face = (n, f) => `@font-face{font-family:${n};font-weight:100 900;font-display:swap;src:url(${uri('fonts/' + f, 'font/woff2')}) format("woff2")}`;
const css = [
  face('Newsreader', 'folio-newsreader-normal-6e4f2958c3.woff2'), face('Instrument', 'folio-instrument-normal-2ee17598a9.woff2'), face('Signs', 'folio-accidentals-normal-edc803650d.woff2'),
  `:root{--paper:url(${uri('paper/folio/sheet-day.webp', 'image/webp')})}:root[data-theme=night]{--paper:url(${uri('paper/folio/sheet-night.webp', 'image/webp')})}`,
  here('src/style.css')
].join('\n');
const js = ['bank.js', 'src/score.js', 'src/audio.js', 'src/print.js', 'src/copy.js', 'src/app.js'].map(here).join('\n;\n').replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light dark"><title>Major to minor · Interval</title><style>${css}</style></head><body><div id="brand"></div><main id="page"></main><aside id="side" aria-label="Explanation" hidden></aside><div id="strip" hidden></div><nav id="dock" aria-label="Places"></nav><section id="sheet" role="dialog" hidden></section><div id="note" role="status"></div><script>${js}</script></body></html>\n`;
fs.writeFileSync(path.join(__dirname, 'Interval-Practice.html'), html);
console.log('Interval-Practice.html', (Buffer.byteLength(html) / 1048576).toFixed(2), 'MB');
