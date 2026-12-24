/* Interval · Find: question-style queries, everyday synonyms and the extra entries beginners type.
   Was fixes.js, a separate request on every load; a page block since audit set 8 (30 Nov 2026). */
(function () {
  'use strict';
  function set(words) { return words.split(' ').reduce(function (o, w) { o[w] = 1; return o; }, Object.create(null)); }
  // Grammar. Dropped unless nothing else is left.
  var STOP = set('a an the and or but so if as is are am be been was do does did done dont doesnt cant isnt can could should would will ' +
    'what whats how hows why where wheres when which who i im me my we us you your it its this that these those there here than then just ' +
    'really of to in on at for with without from by into onto about over tell show give explain help mean means meaning get got getting make please');
  // Words that say how well, how fast or on what. A page that has them ranks higher; a page without them still counts.
  var SOFT = set('faster fast better best good easy easier easily simple proper properly correctly right play playing learn learning start ' +
    'beginner beginners long much often enough sound sounds sounding difference between vs versus like guitar ukulele uke banjo');
  var FAMILY = { guitar: 'guitar', ukulele: 'ukulele', uke: 'ukulele', baritone: 'ukulele', bass: 'bass', banjo: 'banjo' };
  var SYN = [
    ['tune', 'tuning', 'tuner', 'tuned'],
    ['routine', 'practice', 'practise'],
    ['buzz','buzzing','buzzes','rattle','fretting','fret buzz','string buzz'],
    ['change chords','switch chords','chord changes','switching chords','changing chords'],
    ['chord box', 'chord diagram', 'chord chart', 'diagram', 'box', 'boxes'],
    ['tab', 'tabs', 'tablature'],
    ['metronome', 'click', 'tempo', 'bpm', 'pulse'],
    ['pick', 'plectrum', 'picking'],
    ['strum', 'strumming', 'strums'],
    ['barre', 'bar chord', 'barre chord'],
    ['7', '7th', 'seventh', 'sevenths', 'maj7', 'm7'],
    ['12', 'twelve'],
    ['sus', 'sus2', 'sus4', 'suspended'],
    ['sore', 'hurt', 'hurts', 'pain', 'fingertips', 'calluses'],
    ['song', 'songs', 'first song'],
    ['beginner', 'first lesson'],
    ['solo', 'solos', 'soloing', 'improvise', 'improvisation'],
    ['key', 'keys'],
    ['scale', 'scales'],
    ['mode', 'modes'],
    ['interval', 'intervals', 'distance'],
    ['rhythm', 'beat', 'timing'],
  ];
  var MAP = Object.create(null);
  SYN.forEach(function (g) { g.forEach(function (w) { MAP[w] = g; }); });
  // The page that answers a question outright, for the questions where counting words picks a worse one. Both searches
  // put these first, two at most, and only pages for the instrument the question names, or else the one in hand.
  var ANSWERS = [
    [/^(change|changing|switch|switching) chords?\b|^chord chang/, 'B04 FS05 u04'],
    [/\b(sad|happy)\b|^(difference between )?major (vs |versus )?minor( chords?)?$|^minor chords?$/, 'B08 u08 E03'],
    [/^read (tabs?|tablature|chord (box|diagram|chart)|diagram)/, 'B02R'],
    [/^(f( major)?( barre?)?|barr?e?) chords?$/, 'B13'],
    [/^(solo|soloing|improvis\w*)$/, 'B14 E29 u12 ub05 bs07'],
    [/^((first|open|beginner|basic|easy|guitar|ukulele|uke|banjo) )+chords?$|^chords? beginners?$/, 'B03 B05A u03 ub02 bj03'],
    [/^(7|7th|sevenths?) chords?$/, 'B13S u05S'],
    [/^strum(ming|s)?( patterns?)?$/, 'B05 B05F u05'],
    [/^(learn )?(notes )?(fretboard|neck)$|^(fretboard|neck) notes$/, 'B11R E05'],
    [/^(practice )?routines?$/, 'FS01'],
  ];
  // "Where do I start" and "guitar for beginners" name no subject: the answer is the first two lessons of the guide.
  var LESSON = /^(?=.*\b(start(ed)?|begin(ners?)?|new|lessons?|learn(ing)?)\b|play(ing)? \w)((start(ed)?|begin(ners?)?|new|first|lessons?|learn(ing)?|play(ing)?|guitar|ukulele|uke|baritone|banjo|bass)( |$))+$/;
  var START = /^(?!.*\blessons?\b)(start(ed)?|begin(ners?)?|new)\b/;
  var SCREEN = /^(dark|light|night|day) (mode|theme)$/;

  var norm = window.ivNorm = function (s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’‘ʻ]/g, '').replace(/♭/g, 'b').replace(/♯/g, '#');
  };
  function single(w) { return w.length > 3 && w !== 'blues' && /[^sui]s$/.test(w) ? w.replace(/(x|ch|sh|ss)es$/, '$1').replace(/([^s])s$/, '$1') : w; }
  var EDGE = '(?:^|[^a-z0-9])', END = '(?![a-z0-9#])';
  // A word matches from its start, so results keep up with typing. A single letter and a known short word ("key", "sus")
  // match whole: "keyhole" and "sustain" are something else, and so is a "starting fret" when the question is where to
  // start. A first word still being typed ("k", "key") stays open.
  function word(w, typing) {
    var one = single(w);
    return one !== w ? '(?:' + w + '|' + one + END + ')' : w === 'start' || typing !== true && (w.length === 1 || w.length < 4 && MAP[w]) ? w + END : w;
  }
  function bare(words) { var said = words.filter(function (w) { return !STOP[w]; }); return said.length ? said : words; }
  function split(s) { return norm(s).split(/[^a-z0-9#]+/).filter(Boolean); }
  // What a title or a question is about, in as few words: "what is the circle of fifths" and "Circle of fifths" agree,
  // and so do "major scale" and "Play a major scale", and "maj 7 chord" and "Major seventh chord".
  var LONG = {maj:'major', min:'minor', 7:'seventh', '7th':'seventh', 12:'twelve'};
  window.ivCore = function (s) {
    var said = bare(split(s)), about = said.filter(function (w) { return !SOFT[w]; });
    return (about.length ? about : said).map(function (w) { return LONG[w] || single(w); }).join(' ');
  };
  function firstLessons(named) {
    var paths = window.__ivPathsAll || [], path = window.ivMyPaths(paths)[0];
    if (named && (!path || path.instrument !== named)) path = paths.find(function (p) { return p.instrument === named && !p.tunings; });
    return path ? path.items.slice(0, 2) : [];
  }
  // What a typed question asks for: the words it needs, the words that only help, and the pages that answer it.
  window.ivQuery = function (raw) {
    var all = split(raw), said = bare(all);
    var need = said.filter(function (w) { return !SOFT[w]; });
    if (!need.length) need = said;
    var asked = said.join(' '), lesson = LESSON.test(asked);
    if (lesson) need = ['beginner'];
    // in "chords in the key of G" and "D Dorian" the letter says which one, not what about
    var plain = need.filter(function (w) { return !/^[a-g][#b]?$/.test(w); });
    if (plain.length) need = plain;
    var hand = null, named = null;
    try { hand = window.IntervalInstruments.current().family; } catch (e) {}
    all.forEach(function (w) { named = FAMILY[w] || named; });
    var tokens = [];
    for (var i = 0; i < need.length; i++) {
      // two-word names stay together ("chord box", "bar chords")
      var two = need[i + 1] && [need[i] + ' ' + need[i + 1], need[i] + ' ' + single(need[i + 1])].find(function (t) { return MAP[t]; });
      var w = two ? need[i++] + ' ' + need[i] : need[i], group = MAP[two || w] || MAP[single(w)] || [];
      // "m7b5" and "sus4" are also said of a chord: Bm7♭5, Dsus4
      var edge = /^[a-z]+\d/.test(w) ? EDGE + '(?:[a-g][#b]?)?' : EDGE;
      tokens.push({
        typed: new RegExp(edge + word(w, all.length === 1)),
        any: new RegExp(edge + '(?:' + [word(w, all.length === 1)].concat(group.map(function (g) { return word(g); })).join('|') + ')'),
      });
    }
    var key = plain.length > 1 ? said.filter(function (w) { return !/^[a-g][#b]?$/.test(w); }) : said;
    var answer = ANSWERS.find(function (a) { return a[0].test(asked); });
    var pages = lesson ? firstLessons(named) : answer ? answer[1].split(' ') : [];
    return {
      tokens: tokens,
      soft: said.filter(function (w) { return need.indexOf(w) < 0; }).map(function (w) { return new RegExp(EDGE + word(w)); }),
      phrase: key.length > 1 ? new RegExp(EDGE + key.map(function (w) { return word(w); }).join('[^a-z0-9#]+(?:(?:a|an|the|of|to|in|on|and|your|my)[^a-z0-9#]+)*')) : null,
      core: window.ivCore(raw),
      about: window.ivCore(need.join(' ')),
      marks: said.concat(said.map(single)),
      named: named,
      // where this page comes among the answers, or -1
      answer: function (id, instrument) { return instrument && instrument !== (named || hand) ? -1 : pages.indexOf(id); },
      // A page for an instrument that is neither in hand nor named in the question.
      far: function (instrument) { return !!instrument && instrument !== hand && instrument !== named; },
    };
  };

  /* Slice S2: Global Find scope chips & chord symbol matching */
  window.ivFindScopes = [
    { id: 'all', label: 'All' },
    { id: 'fretboard', label: 'Fretboard' },
    { id: 'practice', label: 'Tools' },
    { id: 'library', label: 'Library' },
    { id: 'jam', label: 'Jam' },
    { id: 'terms', label: 'Terms' },
    { id: 'chords', label: 'Chords' },
  ];
  var COMMON_CHORDS = ['C', 'G', 'D', 'A', 'E', 'Am', 'Em', 'Dm', 'F', 'Bm', 'G7', 'Am7', 'Cmaj7', 'D7', 'E7', 'Fmaj7'];
  var CHORD_RE = /^([A-Ga-g])([#b♯♭]?)(maj7|maj9|min7|m7b5|m7|m9|m6|dim7|dim|aug|sus2|sus4|add9|madd9|7sus4|7|9|6|5|m)?(\/([A-Ga-g][#b♯♭]?))?$/;
  // "F chord", "an F barre chord", "how do I play F" and "what notes are in F" all name the chord F. In a question a
  // small "a" before "… chord" is the article: "what is a chord" and "what is a minor chord" name none.
  function chordName(raw) {
    var typed = String(raw || '').trim();
    var asked = typed.replace(/^(?:how (?:do i|do you|to) )?(?:play|hold) |^what(?:['’]?s| is) |^(?:(?:what|which) )?notes (?:are )?in /i, '');
    if (asked !== typed) asked = asked.replace(/^a (?=.*chords?$)/, '');
    return asked.replace(/^(?:an|the) /i, '').replace(/ (?:open |barre? )?chords?$/i, '');
  }
  function normChord(raw) {
    var symbol = chordName(raw)
      .replace(/^([a-g][#b♯♭]?)\s+(minor|min|major|maj)$/i,(_,note,quality)=>note+(/^min/i.test(quality)?'m':''));
    var m = CHORD_RE.exec(symbol);
    if (!m) return null;
    var root = m[1].toUpperCase() + (m[2] || '').replace('#', '♯').replace('b', '♭');
    var q = (m[3] || '').replace(/^min7$/, 'm7');
    var bass = m[5] ? '/' + m[5][0].toUpperCase() + (m[5].slice(1) || '').replace('#', '♯').replace('b', '♭') : '';
    var sym = root + q + bass;
    var urlSym = sym.replace(/♯/g, '#').replace(/♭/g, 'b');
    return { sym: sym, urlSym: urlSym };
  }
  // Only a complete chord query gets musical boundaries. In ordinary words
  // "am" occurs in "Jam", "name" and "same". Keep the typed spelling in links.
  var OTHER = {'c#':'db',db:'c#','d#':'eb',eb:'d#','f#':'gb',gb:'f#','g#':'ab',ab:'g#','a#':'bb',bb:'a#'};
  window.ivMusicMatcher = function (raw) {
    var ch = normChord(raw);
    if (!ch || (ch.urlSym.length === 1 && !/\s/.test(raw.trim()))) return null;
    var m = /^([a-g][#b]?)(.*)$/.exec(ch.urlSym.toLowerCase());
    var root = OTHER[m[1]] ? '(?:' + m[1] + '|' + OTHER[m[1]] + ')' : m[1];
    var quality = m[2] === 'm' ? '(?:m|\\s+min(?:or)?)' : m[2];
    // "a chord" is mostly the article in running text, so an A chord is looked for by its full name only.
    if (!quality) quality = root !== 'a' && / chord/i.test(raw) ? '\\s+(?:maj(?:or)?|chord)' : /\s/.test(raw.trim()) ? '\\s+maj(?:or)?' : '(?:m(?:aj)?|min|sus|dim|aug|add)?\\d*';
    // root and quality come from CHORD_RE, never from unrestricted text.
    var re = new RegExp('(?:^|[^a-z0-9#])' + root + quality + '(?![a-z0-9#])','i');
    return function (value) { return re.test(value.replace(/♯/g, '#').replace(/♭/g, 'b')); };
  };
  window.ivTopicMatcher = function (raw) {
    var q = raw.trim().toLowerCase(), group = MAP[q];
    if (!group || !['tune','buzz','change chords'].includes(group[0])) return window.ivMusicMatcher(q);
    var re = new RegExp('\\b(?:' + group.join('|') + ')\\b', 'i');
    return function (value) { return re.test(value); };
  };
  // Leave text editing and native link activation intact. Move focus to real
  // destinations so the title and type are read, including on the Terms shelf.
  window.ivFilterKeys = function (input, list, selector, flush) {
    function move(e) {
      if (e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || !input.value.trim()) return;
      var typing = e.target === input, enter = typing && e.key === 'Enter';
      if (!enter && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      if (typing && flush) flush();
      var rows = Array.from(list.querySelectorAll(selector));
      var index = rows.indexOf(e.target);
      if (!rows.length || !typing && index < 0) return;
      e.preventDefault();
      if (enter) rows[0].click();
      else if (e.key === 'ArrowDown') rows[Math.min(index + 1, rows.length - 1)].focus();
      else if (typing) rows[rows.length - 1].focus();
      else (rows[index - 1] || input).focus();
    }
    input.addEventListener('keydown', move);
    list.addEventListener('keydown', move);
  };
  window.ivChordQuery = function (q) { var c = normChord(q); return c ? c.urlSym : q.trim(); };
  window.ivFindChords = function (q) {
    var trimmed = String(q || '').trim();
    if (!trimmed) {
      return COMMON_CHORDS.map(function (c) {
        return { group: 'Chords', title: c, sub: 'Chord book · every grip for your instrument', href: '#/library/chords/' + encodeURIComponent(c), icon: 'chord-book' };
      });
    }
    var out = [], seen = {};
    var parsed = normChord(trimmed);
    if (parsed) {
      seen[parsed.urlSym] = 1;
      out.push({ group: 'Chords', title: parsed.sym, sub: 'Chord book · grips, notes and sound', href: '#/library/chords/' + encodeURIComponent(parsed.urlSym), icon: 'chord-book', score: 260, exact: true });
    }
    var low = trimmed.toLowerCase().replace(/♯/g, '#').replace(/♭/g, 'b');
    COMMON_CHORDS.forEach(function (c) {
      if (seen[c]) return;
      if (c.toLowerCase().indexOf(low) === 0 || (low === 'chord' || low === 'chords')) {
        seen[c] = 1;
        out.push({ group: 'Chords', title: c, sub: 'Chord book · common grip', href: '#/library/chords/' + encodeURIComponent(c), icon: 'chord-book', score: 110 });
      }
    });
    return out;
  };
  window.ivTaskName = function (raw) {
    var asked = bare(split(raw)).join(' '), group = MAP[raw.trim().toLowerCase()];
    return LESSON.test(asked) ? START.test(asked) && 'start' : SCREEN.test(asked) ? 'settings' : group && group[0];
  };
  window.ivSearchTask = function (raw) {
    var name = window.ivTaskName(raw);
    return name && window.ivExtraFind().concat(window.IVTools?.entries() || []).find(function (hit) { return hit.task === name; });
  };
  window.ivFindMatchScope = function (item, scope) {
    if (!scope || scope === 'all') return true;
    var h = String(item.href || ''), g = String(item.group || '');
    if (scope === 'fretboard') return /^#\/fretboard/.test(h);
    if (scope === 'jam') return /^#\/jam/.test(h);
    if (scope === 'practice') return /^#\/practice/.test(h) || g === 'Tools';
    if (scope === 'library') return g === 'Readings' || g === 'Sections' || (/^#\/library\//.test(h) && !/^#\/library\/(chords|terms)/.test(h));
    if (scope === 'terms') return g === 'Terms' || /^#\/library\/terms/.test(h);
    if (scope === 'chords') return g === 'Chords' || /^#\/library\/chords/.test(h);
    return true;
  };
})();

/* Extra Find entries: the questions beginners actually type. */
window.ivExtraFind = function () {
  return [
    { group: 'Readings', task:'buzz', title: 'Buzzing strings', sub: 'Move closer to the fret wire before you press harder', href:'#/library/B01', icon:'picking', kw:'buzzing dead string rattle clean fretting' },
    { group: 'Go to', title: 'Read chord boxes and TAB', sub: 'The neck, chord boxes and TAB side by side', href: '#/library/B02R', icon: 'library', kw: 'chord box chord diagram chart tab tablature read' },
    { group: 'Go to', task: 'start', title: 'Quick guide', sub: 'Where to find things in Interval', icon: 'play', kw: 'tour help welcome start intro introduction how does this work', run: function () { window.IVTour?.start({ from: 'find' }); } },
  ];
};
