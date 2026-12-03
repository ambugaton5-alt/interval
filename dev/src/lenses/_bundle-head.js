/* Interval · Lenses — ways of looking at one hand position, and the practice that connects them.
   iv-atlas v1: also Scale Atlas (Fretboard → Shapes, Practice → Shape memory, lens:"atlas" figures), src/atlas.js.
   Loaded by the app on first use (Fretboard → Lenses, a lens figure in a reading, Practice → Connected practice).
   The module hands in its own helpers: element (l), children (be), button (W), segmented control (Ne), icon (Be),
   the UDF renderer (tt), the theory owner (fe, gn) and the spelling formatter (F). Nothing here draws a neck,
   spells a note or makes a sound by itself. Built from /home/claude/integ by scripts/build.mjs. */
(function () {
  'use strict';
  const IL = {};
