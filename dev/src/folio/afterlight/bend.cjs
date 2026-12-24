'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

// Isolate the swap to this trial. Preserve the gesture arbiter's existing
// decisions, tension, pitch, haptics, audio release and pointer handling.
module.exports = function installBend(root) {
  const src = path.join(root, 'dev/src');
  assert(!fs.existsSync(path.join(root,'.git')), 'Use a disposable source copy');
  const file = path.join(src,'interaction/gesture.js');
  const board = path.join(src,'page/blocks/19-fw-script.js');
  const gesture = fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');
  const sheet = fs.readFileSync(board,'utf8');
  const helper = fs.readFileSync(path.join(__dirname,'bend.js'),'utf8');
  const section = (start,end,body) => {
    const i = gesture.indexOf(start), j = gesture.indexOf(end,i);
    assert(i >= 0 && i === gesture.lastIndexOf(start) && j > i, 'Missing bend boundary ' + start);
    return [gesture.slice(i,j),body];
  };
  const edits = [
    section('  function clearBendVisual(p)', '  function finish(p, how)', helper + '\n'),
    section('      clearBendVisual(p);', '\n    }', '      releaseBend(p);'),
    section('        // Folio Instrument v2: physical string deflection', '\n      }', '        drawBend(p);')
  ];
  const anchor = "  '.fb-bend-lock'";
  const mask = "for (const k of marks) if (k.lab) maskSig +=";
  assert.equal(sheet.split(anchor).length,2,'No unique printed guide list');
  assert.equal(sheet.split(mask).length,2,'No unique face mask signature');
  const installed = edits.reduce((s,[before,after]) => s.replace(before,()=>after),gesture);
  new Function(installed); // syntax check before writing either file
  fs.writeFileSync(file,installed);
  // The normal geometry signature rounds centres to a CSS pixel. Keep spring
  // frames out of the resting cache so a fractional glyph cannot remain there.
  const withBend = sheet.replace(anchor,anchor + ", '.fw-bend-ink :is(path,text)'");
  fs.writeFileSync(board,withBend.replace(mask,
    "if (svg.querySelector('.fw-bend-ink')) maskSig += 'bend|';\n      " + mask));
};
