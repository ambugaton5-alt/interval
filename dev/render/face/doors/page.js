import * as model from '../model.js';
import * as sound from '../sound.js';
import { chosen } from '../menu.js';
import { makeKey, keyOf, keyWords, scaleWords, clamp, show, parse } from '../kit.js';
import { source, modes, symbolFor } from './song.js';
import { mapOf, paths, grow, has, same, phrase, bandPlan, nearest, voices } from './music.js';
import { picture, neck, place, targets } from './picture.js';

const steps = ['look', 'play', 'memory', 'alone'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pos = (p) => keyOf(p.s, p.f);
// A crossing is the shared fret and the way we arrive there. The order
// of the suggested paths can change when the instrument or grip changes.
const crossing = r => r && [r.notes[1].s, r.notes[1].f, r.kind];
const next = (l, p) => l[(l.indexOf(p) + 1) % l.length];
const range = (b) => b.lo + '–' + b.hi;
const strum = (l) => [...l].sort((a, b) => a.s - b.s).map((p, i) => ({ ...p, v: 0.6, t: i * 0.027, d: 2.9 }));

export function doors(P, K) {
  const { el } = P;
  return function create(o) {
    const st = P.state(),
      song = P.chords(),
      title = P.mySong()?.title;
    // In a scale-only view changing bars leaves deg alone. Read the selected
    // bar before the page borrows the neck. The song picker remains available
    // when a different section is visible and there is no selected button.
    const bar =
      st.pos != null && title && !o.symbol ? document.querySelector('#under .barr.now button.on > b')?.textContent : null;
    const chart = song.find((c) => c.name === bar);
    const given =
      bar && !chosen(st).follows
        ? { ...o, symbol: chart?.symbol ?? bar.replaceAll('♯', '#').replaceAll('♭', 'b').replace('°', 'dim') }
        : o;
    let start = source(st, song, { ...given, chartName: bar ?? undefined }),
      m,
      pair,
      line,
      tip,
      answer = '',
      busy = false,
      now = null,
      mix,
      slide = null;
    let step = o.step ?? 'look',
      count = o.count ?? 3,
      phase = o.phase || step !== 'look' ? 'out' : 'grow',
      chooser = '',
      first = null,
      side = 1;
    const bpm = clamp(o.tempo || st.tempo || 84, 48, 148);
    const key = (id, name, act, on, plain = false) =>
      K.key(name, act, { 'data-k': 'd' + id, 'aria-pressed': on == null ? null : String(on) }, plain ? '.plain' : '');
    const row = (...a) => el('div.keys', {}, ...a);
    const say = (s, cls = 'read') => el('p.' + cls, {}, s);
    const button = (id, name, act, on) =>
      el('button.link', { 'data-k': 'd' + id, on: act, 'aria-pressed': on == null ? null : String(on) }, name);
    const options = (label, l, chosen, act) => K.swap(label, l, chosen, act);
    const keyName = () => (m ? keyWords(m.key) : (start.chord?.name ?? start.symbol));
    const modelState = () => ({ ...st, tonic: start.tonic, scale: start.scale });
    const state = () => ({
      m,
      count,
      phase,
      pair,
      line,
      step,
      tip,
      title: count === 3 ? (start.chord?.name ?? start.symbol) : count === 5 ? five() : keyName()
    });
    const five = () => {
      const minor = m.order.slice(0, 5).every((pc) => makeKey(start.tonic, 'minorPentatonic').has(pc));
      const major = m.order.slice(0, 5).every((pc) => makeKey(start.tonic, 'majorPentatonic').has(pc));
      return minor || major ? show(m.key.tonic) + (minor ? ' minor' : ' major') + ' pentatonic' : 'Five notes of ' + keyName();
    };
    const arrived = () => phase === 'out' && line.length > 0;
    function choose(out, back) {
      pair = paths(m, out, back);
      line = phrase(m, pair);
    }
    function reset(index, dir, held = start.grip) {
      tip = first = null;
      answer = '';
      chooser = '';
      mix = null;
      m = null;
      if (!start.scale) return;
      m = mapOf(modelState(), { from: start.from, index, dir, grip: held, tones: start.tones });
      side = dir ?? 1;
      if (dir == null && m.index === m.list.length - 1) {
        side = -1;
        m = mapOf(modelState(), { index: m.index, grip: held, dir: side, tones: start.tones });
      }
      choose(m.routes[0]);
      if (phase !== 'grow') count = m.order.length;
      count = Math.min(count, m.order.length);
    }
    reset(o.index, o.dir);
    if (m && o.out) {
      const route = a => a && m.routes.find(r => r.kind === a[2] && r.notes[1].s === a[0] && r.notes[1].f === a[1]);
      const out = route(o.out);
      if (out && phase === 'ask') pickFirst(out);
      else if (out && phase === 'out') choose(out, route(o.back));
    }
    const repaint = () => P.redraw();
    const silence = () => {
      K.hush();
      tip = null;
      answer = '';
    };
    function change(o) {
      silence();
      step = 'look';
      phase = 'grow';
      count = 3;
      start = source(st, song, o);
      reset();
      if (m) P.change({ tonic: start.tonic, scale: start.scale });
      else repaint();
    }
    function move(index, dir) {
      silence();
      step = 'look';
      phase = phase === 'grow' ? 'grow' : 'out';
      reset(index, dir, index === m.index ? m.grip : []);
      repaint();
    }
    function open() {
      silence();
      count = m.order.length;
      phase = 'out';
      first = null;
      step = 'look';
      repaint();
    }
    function reveal(out, back) {
      silence();
      choose(out, back);
      phase = 'out';
      step = 'look';
      first = null;
      repaint();
    }
    function go(s) {
      silence();
      step = s;
      phase = 'out';
      count = m.order.length;
      chooser = '';
      first = null;
      repaint();
    }
    function add(n) {
      silence();
      count = n;
      phase = 'grow';
      step = 'look';
      first = null;
      repaint();
    }
    function pickFirst(r) {
      first = r;
      answer = r.notes[1].name + ' belongs to both. Press another ring to choose the way back.';
    }
    function select(p) {
      if (busy) return;
      if (phase === 'grow') {
        const more = voices(m, Math.min(m.order.length, count + 2)).slice(count);
        if (more.some((q) => q.pc === p.pc) && has(m.home, p)) {
          add(count + 2);
          listen(p);
          return;
        }
        if (has(grow(m, count), p)) return listen(p);
        answer = 'Try another note in this box.';
        repaint();
        return;
      }
      const r = m.routes.find((r) => same(r.notes[1], p));
      if (!r) {
        answer = has(m.shared, p)
          ? 'It’s in both boxes. There’s no short crossing through it.'
          : has(m.home, p)
            ? 'That place is only in the first box.'
            : has(m.away, p)
              ? 'Only the next box reaches that place.'
              : 'Try a place in these two boxes.';
      } else if (!paths(m, r).back) {
        return reveal(r);
      } else if (phase === 'out') {
        if (same(pair.out.notes[1], p)) answer = 'That’s the way out. Pick a different ring to come back.';
        else return reveal(pair.out, r);
      } else if (!first) {
        pickFirst(r);
      } else if (same(first.notes[1], p)) answer = 'Keep that one for the way out. Try a different place.';
      else return reveal(first, r);
      repaint();
    }
    function listen(p) {
      const end = nearest(m.grip, p),
        diff = end.midi - p.midi;
      tip = { note: p, end };
      answer = has(m.grip, p)
        ? p.name + ' is the ' + p.degree + ' here.'
        : p.name +
          ' is the ' +
          p.degree +
          '. ' +
          (diff ? 'Hear it ' + (diff > 0 ? 'rise' : 'fall') + ' to ' + end.name + '.' : 'Hear it settle on ' + end.name + '.');
      repaint();
      // Separate held voices, as in hands.hold. A melody on the same string must leave the chord ringing.
      const notes = strum(m.grip).map((q) => ({ ...q, s: String(q.s) }));
      if (p) notes.push({ ...p, t: 0.65, d: 1.2, v: 0.94 });
      if (diff) notes.push({ ...end, t: 1.9, d: 1.3, v: 0.83 });
      K.perform(notes);
    }
    // The demonstration actually glides one sounding string. The band articulates
    // the same notes separately so the landing is audible in the mix.
    async function travel(route, reverse = false, finish = null) {
      if (!route) return;
      K.hush();
      const l = reverse ? [...route.notes].reverse() : route.notes;
      if (route.kind !== 'slide') {
        if (finish) l.push(finish);
        return K.perform(l.map((p, i) => ({ ...p, t: i * 0.46, d: i === l.length - 1 ? 1 : 0.42 })));
      }
      const a = l[0],
        turn = (slide = { timers: [] });
      P.open_();
      P.playing();
      try {
        const v = await sound.play(pos(a), a.s, a.f, a.midi, 0, 0.9, 2);
        if (slide !== turn) return sound.stop(v);
        turn.voice = v;
        P.board().wake();
        l.slice(1).forEach((p, i) =>
          turn.timers.push(
            setTimeout(
              () => {
                sound.bend(v, p.f - a.f, 0.036);
                sound.move(v, pos(p));
                P.board().wake();
              },
              400 + i * 490
            )
          )
        );
        if (finish)
          turn.timers.push(
            setTimeout(() => {
              sound.stop(v);
              K.perform([{ ...finish, t: 0, v: 0.88, d: 1 }]);
            }, 1400)
          );
        turn.timers.push(
          setTimeout(() => {
            slide = null;
            P.playing();
          }, 2100)
        );
      } catch {
        stop();
        answer = 'The guitar couldn’t start.';
        repaint();
      }
    }
    function stop() {
      if (slide) {
        slide.timers.forEach(clearTimeout);
        if (slide.voice) sound.stop(slide.voice);
        slide = null;
        P.playing();
      }
      if (!busy) return;
      busy = false;
      now = null;
      P.rhythm.stop();
      P.playing();
    }
    const plan = (cycle) => {
      mix ??= P.under(form, bpm);
      return bandPlan(mix, step === 'alone' ? [] : line, cycle, m.inst.n);
    };
    let form;
    async function play() {
      if (me.busy || K.playing()) return K.hush();
      if (!m?.grip.length) return;
      if (!arrived()) return K.perform(strum(m.grip));

      K.hush();
      P.open_();
      busy = true;
      mix = null;
      answer = '';
      P.playing();
      try {
        form = P.loopOf(
          [0, 1].map(() => ({ symbol: start.playSymbol, beats: 4 })),
          { style: o.style ?? 'ballad', meter: '4/4' }
        );
        const ok = await P.rhythm.play(
          'doors',
          plan,
          bpm,
          (q) => {
            const was = now?.plan.round;
            now = q;
            if (q && was !== q.plan.round) P.playing();
          },
          form
        );
        if (ok || !busy) return;
      } catch {
        /* The page can still sound the chord without a band. */
      }
      stop();
      answer = 'The band couldn’t start. You can still hear each crossing.';
      repaint();
    }
    const playKey = () =>
      K.playKeyOf(
        me.busy || K.playing(),
        arrived()
          ? step === 'alone'
            ? 'Band alone'
            : 'Play with band'
          : start.note
            ? 'Hear three notes'
            : 'Hear ' + start.chord.name,
        play
      );
    const controls = () =>
      el(
        'div.ladder',
        { 'aria-label': 'Help' },
        steps.map((s) =>
          el('button', { 'data-k': 'd' + s, 'aria-pressed': String(step === s), on: () => go(s) }, el('i'), cap(s))
        )
      );
    function setup() {
      const toggle = (id) => {
        chooser = chooser === id ? '' : id;
        repaint();
      };
      const menu = el(
        'div.more_',
        { style: 'margin-bottom:.75em' },
        button('scale', keyName(), () => toggle('scale')),
        button('box', 'Frets ' + range(m.list[m.index]), () => toggle('box')),
        button('chord', song.length ? 'Song chords' : 'Home note', () => toggle('chord'))
      );
      if (chooser === 'scale')
        return [
          menu,
          options(
            'Scale',
            start.choices.map((s) => [s, cap(scaleWords(s))]),
            start.scale,
            (scale) => change({ symbol: start.symbol, scale, grip: m.grip, from: m.list[m.index].from })
          ),
          options(
            'Other chords',
            modes
              .filter((s) => !start.choices.includes(s))
              .map((s) => [s, symbolFor(start.tonic, s).replace('#', '♯').replace('dim', '°') + ' · ' + scaleWords(s)]),
            null,
            (scale) => change({ symbol: symbolFor(start.tonic, scale), scale, from: m.list[m.index].from })
          )
        ];
      if (chooser === 'box')
        return [
          menu,
          options(
            'Box',
            m.list.map((b, i) => [i, range(b)]),
            m.index,
            (i) => move(i)
          )
        ];
      if (chooser === 'chord')
        return [
          menu,
          song.length
            ? options(
                'Song',
                song.map((c) => [c.symbol, c.name]),
                start.symbol,
                (symbol) => change({ symbol })
              )
            : null,
          options(
            'Home',
            ['C', 'G', 'D', 'A', 'E', 'B', 'Fs', 'Db', 'Ab', 'Eb', 'Bb', 'F'].map((t) => [t, show(parse(t))]),
            start.tonic,
            (tonic) => change({ symbol: symbolFor(tonic, start.scale), scale: start.scale, from: m.list[m.index].from })
          )
        ];
      return menu;
    }
    function words() {
      me.selection = { count, phase, out: crossing(phase === 'out' ? pair?.out : first),
        back: phase === 'out' ? crossing(pair?.back) : null };
      const top = [
        K.head('picture', 'Out of the box'),
        el('h1', {}, start.chord?.name ?? start.symbol),
        title && song.some((c) => c.symbol === start.symbol) ? say(title, 'note') : null
      ];
      if (!m?.grip.length)
        return [
          ...top,
          say(start.problem || m?.reason),
          song.length
            ? options(
                'Song',
                song.map((c) => [c.symbol, c.name]),
                start.symbol,
                (symbol) => change({ symbol })
              )
            : null,
          row(key('new', 'Try A minor', () => change({ symbol: 'Am', scale: 'dorian', from: 5 })))
        ];
      const where = setup(),
        fade = arrived() ? controls() : null;
      const status = el('p.told', { role: 'status' }, answer);
      const direction = options(
        'Next box',
        [
          [-1, 'Lower'],
          [1, 'Higher']
        ],
        side,
        (d) => move(m.index, d)
      );
      if (phase === 'grow') {
        const last = count === m.order.length,
          extras = voices(m, count).slice(3);
        const nextPair = voices(m, count + 2).slice(count).map(p => p.name);
        const question = last
          ? 'The whole box is down. Some of its notes belong to the next box too, and those are the ways out.'
          : nextPair.length !== 2
            ? 'Let the chord ring. Try adding a note from the scale.'
            : count === 3
              ? 'Let the chord ring. Add ' + nextPair.join(' and ') + ' for ' + five() + '.' +
                (m.order.length === 7 ? ' The last two spaces complete the scale.' : '')
              : 'Play the five notes. Add ' + nextPair.join(' and ') + ' to complete ' + keyName() + '.';
        return [
          ...top,
          where,
          say(question, 'read ask'),
          say([start.note, start.problem].filter(Boolean).join(' '), 'note'),
          row(
            playKey(),
            last
              ? key('open', 'Next box', open)
              : key(count + 2 + 'notes', count === 3 ? 'Show five' : 'Show seven', () => add(count + 2))
          ),
          count > 3 ? options('Keep', [[3, 'Chord'], [5, 'Five'], ...(count === 7 ? [[7, 'Seven']] : [])], count, add) : null,
          extras.length
            ? el(
                'div.pick2',
                {},
                el('span.q', {}, 'Hear over ' + start.chord.name),
                extras.map((p) => button(p.degree, p.name, () => listen(p)))
              )
            : null,
          say(
            extras.length
              ? 'Press an added note to hear where it can land.'
              : 'Try a fret on the neck, or press a note above it.',
            'note'
          ),
          status
        ];
      }
      const back = button('grow', 'Back to the chord', () => add(3));
      const away = m.list[m.index + side];
      if (!pair.out) return [...top, where, say(m.reason), direction, row(playKey()), back];
      if (phase === 'ask')
        return [
          ...top,
          where,
          say('Which fret on string ' + (m.inst.n - pair.out.notes[1].s) + ' belongs to both boxes?', 'read ask'),
          say('Try a fret. Your hand moves from ' + range(m.list[m.index]) + ' to ' + range(away) + '.', 'note'),
          row(
            playKey(),
            key('show', 'Show me', () => reveal(first ?? pair.out))
          ),
          status,
          direction,
          back
        ];
      const playLine = busy
        ? step === 'alone' || now?.plan.round % 2
          ? 'The band leaves you the line.'
          : 'Listen to the guitar.'
        : 'The guitar plays once. The band leaves you the reply.';
      const hint =
        step === 'memory'
          ? 'Keep the chord in sight. Find both crossings by ear.'
          : step === 'alone'
            ? 'Play your own answer. The band holds ' + start.chord.name + '.'
            : step === 'play'
              ? playLine + ' A longer stroke means let it ring.'
              : 'Both boxes share the ringed notes. Press another ring to change the way back.';
      const kinds = ['slide', 'step'].filter((k) => m.routes.some((r) => r.kind === k));
      return [
        ...top,
        fade,
        step === 'look' ? where : null,
        say(pair.reason || hint, 'read ask'),
        row(playKey()),
        status,
        step === 'look'
          ? [
              row(
                key('out', 'Out', () => travel(pair.out)),
                key('reverse', 'Reverse', () => travel(pair.out, true)),
                key('back', 'Back', () => travel(pair.back ?? pair.out, true, line[6]))
              ),
              options(
                'Way out',
                kinds.map((k) => [k, k === 'slide' ? 'Slide' : 'Two strings']),
                pair.out.kind,
                (k) =>
                  reveal(
                    next(
                      m.routes.filter((r) => r.kind === k),
                      pair.out
                    )
                  )
              ),
              kinds.length < 2
                ? say(kinds[0] === 'step' ? 'No fretted slide here.' : 'No short step across strings here.', 'note')
                : null,
              direction,
              el(
                'div.more_',
                {},
                pair.back ? button('swap', 'Swap doors', () => reveal(pair.back, pair.out)) : null,
                button('next', 'Start in the next box', () => move(m.index + side, side)),
                back
              )
            ]
          : [
              say('Leave a space after the first line. Land on a note of ' + start.chord.name + '.', 'note'),
              button('help', 'Show both doors', () => go('look'))
            ]
      ];
    }
    // framed() copies scene.drawn before asking for loose clay. Keep that same
    // array and fill it with the layout just measured, also after a resize.
    let drawn = [];
    const me = {
      kind: 'idea',
      id: 'doors',
      name: 'Out of the box',
      total: 1,
      labels: null,
      spill: true,
      get busy() {
        return busy || !!slide;
      },
      get step() {
        return step;
      },
      get symbol() {
        return start.symbol;
      },
      get map() {
        return m;
      },
      get pair() {
        return pair;
      },
      get line() {
        return line;
      },
      at: [],
      begin: () => ({
        tab: 'neck',
        show: 'root',
        labels: 'notes',
        box: null,
        over: null,
        symbol: null,
        octaves: false,
        ...(m ? { tonic: start.tonic, scale: start.scale } : {})
      }),
      least: () => Math.max(11, ...(m ? [...m.home, ...m.away, ...m.grip].map((p) => p.f) : [])),
      side: () => 0,
      tall: (k, u) => Math.max(50 * k, 12 * u),
      fits: (k, w) => w >= 120 * k,
      scene(s) {
        drawn = [];
        return { ...model.scene(s), title: keyName(), caption: '', notes: neck(state()), ink: [], drawn, plays: [], ahead: [] };
      },
      loose(g) {
        const a = picture(g, K, state());
        me.at = a.at;
        drawn.splice(0, drawn.length, ...a.ink);
        return a.loose;
      },
      draw(g, svg) {
        me.loose(g);
        targets(svg, g, me.at, m, (p) => (phase === 'grow' ? listen(p) : K.sing(p.s, p.f)));
      },
      // The way out: the note you leave from, the door, and the one you land on.
      spot() {
        if (phase === 'ask' || step === 'memory') return { ask: true };
        const door = pair?.out?.notes;
        if (phase !== 'out' || step === 'alone' || !door) return null;
        return { shape: door.map((p) => ({ s: p.s, f: p.f })) };
      },
      echo(into) {
        if (now && step !== 'alone' && !(now.plan.round % 2)) {
          const beat = (now.beat * now.plan.secPerBeat * 8) / now.plan.length;
          for (const p of line)
            if (beat >= p.beat && beat < p.beat + p.length)
              into[pos(p)] = Math.max(into[pos(p)], 0.85 * Math.exp(p.beat - beat));
        }
        me.at.forEach((p, i) => {
          into[keyOf(15, i)] = into[p.key] || 0;
        });
      },
      touch(s, f, asking) {
        if (!m || busy || step !== 'look') return false;
        if (!asking) {
          const p = [...m.home, ...m.away, ...m.grip].find((p) => p.s === s && p.f === f);
          select(p ?? { s, f });
        }
        return true;
      },
      tap(d) {
        if (pair?.out && phase === 'out') go(steps[clamp(steps.indexOf(step) + d, 0, 3)]);
      },
      plan,
      play,
      stop,
      end: stop,
      words
    };
    return me;
  };
}
