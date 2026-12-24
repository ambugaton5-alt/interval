/* Interval · Find: question-style queries, everyday synonyms and the extra entries beginners type.
   Was fixes.js, a separate request on every load; a page block since audit set 8 (30 Nov 2026). */
(function () {
  'use strict';
  var QUESTION = /^(what|whats|what's|how|why|where|which|when|who|can|could|do|does|is|are|should|tell|show)$/;
  var STOP = { what: 1, whats: 1, "what's": 1, how: 1, why: 1, where: 1, which: 1, when: 1, who: 1, can: 1, could: 1, do: 1, does: 1, is: 1, are: 1, should: 1,
    tell: 1, show: 1, me: 1, i: 1, my: 1, a: 1, an: 1, the: 1, to: 1, of: 1, in: 1, on: 1, for: 1, with: 1, about: 1, it: 1, you: 1, your: 1, play: 0 };
  var SYN = [
    ['tune', 'tuning', 'tuner', 'tuned'],
    ['chord box', 'chord diagram', 'chord chart', 'diagram', 'box'],
    ['tab', 'tabs', 'tablature'],
    ['metronome', 'click', 'tempo', 'bpm', 'pulse'],
    ['pick', 'plectrum', 'picking'],
    ['strum', 'strumming', 'strums'],
    ['barre', 'bar chord', 'barre chord'],
    ['7th', 'seventh', 'sevenths', 'maj7', 'm7'],
    ['sus', 'sus2', 'sus4', 'suspended'],
    ['sore', 'hurt', 'hurts', 'pain', 'fingertips', 'calluses'],
    ['song', 'songs', 'first song'],
    ['beginner', 'first lesson', 'start', 'new'],
    ['key', 'keys'],
    ['scale', 'scales'],
    ['mode', 'modes'],
    ['interval', 'intervals', 'distance'],
    ['rhythm', 'beat', 'timing'],
  ];
  var MAP = {};
  SYN.forEach(function (g) { g.forEach(function (w) { MAP[w] = g; }); });

  window.ivSearchTokens = function (q) {
    var toks = String(q).toLowerCase().replace(/[?!.,]/g, ' ').split(/[\s/]+/).filter(Boolean);
    if (toks.length >= 2 && QUESTION.test(toks[0])) {
      var kept = toks.filter(function (t) { return !STOP[t]; });
      if (kept.length) toks = kept;
    } else if (toks.length >= 3) {
      var k2 = toks.filter(function (t) { return t !== 'the' && t !== 'to' && t !== 'of' && t !== 'my'; });
      if (k2.length) toks = k2;
    }
    // join two-word synonyms back together ("chord box", "first song")
    var out = [];
    for (var i = 0; i < toks.length; i++) {
      var two = toks[i] + ' ' + (toks[i + 1] || '');
      if (MAP[two]) { out.push(two); i++; } else out.push(toks[i]);
    }
    return out;
  };
  window.ivSyn = function (t) { return MAP[t] ? MAP[t].slice() : [t]; };

  /* Slice S2: Global Find scope chips & chord symbol matching */
  window.ivFindScopes = [
    { id: 'all', label: 'All' },
    { id: 'fretboard', label: 'Fretboard' },
    { id: 'practice', label: 'Practice' },
    { id: 'library', label: 'Library' },
    { id: 'jam', label: 'Jam' },
    { id: 'terms', label: 'Terms' },
    { id: 'chords', label: 'Chords' },
  ];
  var COMMON_CHORDS = ['C', 'G', 'D', 'A', 'E', 'Am', 'Em', 'Dm', 'F', 'Bm', 'G7', 'Am7', 'Cmaj7', 'D7', 'E7', 'Fmaj7'];
  var CHORD_RE = /^([A-Ga-g])([#b♯♭]?)(maj7|maj9|min7|m7b5|m7|m9|m6|dim7|dim|aug|sus2|sus4|add9|madd9|7sus4|7|9|6|5|m)?(\/([A-Ga-g][#b♯♭]?))?$/;
  function normChord(raw) {
    var m = CHORD_RE.exec(String(raw || '').trim());
    if (!m) return null;
    var root = m[1].toUpperCase() + (m[2] || '').replace('#', '♯').replace('b', '♭');
    var q = (m[3] || '').replace(/^min7$/, 'm7');
    var bass = m[5] ? '/' + m[5][0].toUpperCase() + (m[5].slice(1) || '').replace('#', '♯').replace('b', '♭') : '';
    var sym = root + q + bass;
    var urlSym = sym.replace(/♯/g, '#').replace(/♭/g, 'b');
    return { sym: sym, urlSym: urlSym };
  }
  window.ivFindChords = function (q) {
    var trimmed = String(q || '').trim();
    if (!trimmed) {
      return COMMON_CHORDS.map(function (c) {
        return { group: 'Chords', title: c, sub: 'Chord book · every grip for your instrument', href: '#/library/chords/' + encodeURIComponent(c), icon: 'chords' };
      });
    }
    var out = [], seen = {};
    var parsed = normChord(trimmed);
    if (parsed) {
      seen[parsed.urlSym] = 1;
      out.push({ group: 'Chords', title: parsed.sym, sub: 'Chord book · grips, notes and sound', href: '#/library/chords/' + encodeURIComponent(parsed.urlSym), icon: 'chords', score: 260 });
    }
    var low = trimmed.toLowerCase().replace(/♯/g, '#').replace(/♭/g, 'b');
    COMMON_CHORDS.forEach(function (c) {
      if (seen[c]) return;
      if (c.toLowerCase().indexOf(low) === 0 || (low === 'chord' || low === 'chords')) {
        seen[c] = 1;
        out.push({ group: 'Chords', title: c, sub: 'Chord book · common grip', href: '#/library/chords/' + encodeURIComponent(c), icon: 'chords', score: 110 });
      }
    });
    return out;
  };
  window.ivFindMatchScope = function (item, scope) {
    if (!scope || scope === 'all') return true;
    var h = String(item.href || ''), g = String(item.group || '');
    if (scope === 'fretboard') return /^#\/fretboard/.test(h);
    if (scope === 'jam') return /^#\/jam/.test(h);
    if (scope === 'practice') return /^#\/practice/.test(h) || g === 'Practice';
    if (scope === 'library') return g === 'Readings' || g === 'Sections' || (/^#\/library\//.test(h) && !/^#\/library\/(chords|terms)/.test(h));
    if (scope === 'terms') return g === 'Terms' || /^#\/library\/terms/.test(h);
    if (scope === 'chords') return g === 'Chords' || /^#\/library\/chords/.test(h);
    return true;
  };
})();

/* Extra Find entries: the questions beginners actually type. */
window.ivExtraFind = function () {
  return [
    { group: 'Go to', title: 'Pulse metronome', sub: 'Tempo, tap tempo, silent bars and tempo trainer (M)', icon: 'metronome', kw: 'pulse metronome click tempo bpm tap trainer silent bars backbeat groove', run: function () { window.IntervalRhythm && window.IntervalRhythm.open(); } },
    { group: 'Go to', title: 'Tune your guitar', sub: 'Lesson · reference notes, a tuner, and tuning by ear', href: '#/library/B00', icon: 'library', kw: 'tune tuning tuner how to tune standard tuning eadgbe strings' },
    { group: 'Go to', title: 'Read chord boxes and TAB', sub: 'Lesson · the neck, the chord box and TAB, side by side', href: '#/library/B02R', icon: 'library', kw: 'chord box chord diagram chart tab tablature read' },
    { group: 'Go to', title: 'Take the welcome tour', sub: 'Two minutes around the five places', icon: 'play', kw: 'tour help welcome start intro introduction how does this work', run: function () { window.IVTour && window.IVTour.start({ from: 'find' }); } },
  ];
};
