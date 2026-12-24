/* Interval · Co-Write (Local RTX 4080 Symbolic Neural Co-Composer Bridge)
 * Lazy-loaded only when the user opens Co-Write inside Jam → Write → Arrangement.
 * Zero startup network polling; talks strictly on demand to http://127.0.0.1:41737.
 */
(function () {
  'use strict';

  const DEFAULT_URL = 'http://127.0.0.1:41737';
  const PC_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const NOTE_PC = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5,
    F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11,
  };
  const PARTS_ORDER = [
    { id: 'keys', label: 'Keys' },
    { id: 'bass', label: 'Bass' },
    { id: 'gtr', label: 'Guitar' },
    { id: 'drums', label: 'Drums' },
    { id: 'synth', label: 'Synth' },
  ];
  const MODES = [
    { id: 'accompany', label: 'Accompany' },
    { id: 'infill', label: 'Infill' },
    { id: 'continue', label: 'Continue' },
    { id: 'stream', label: 'Turn' },
  ];
  const GUARDS = [
    { value: 0.9, label: 'Strict' },
    { value: 0.65, label: 'Balanced' },
    { value: 0.0, label: 'Raw' },
  ];
  const TRACK_COLOR = {
    keys: 'var(--st-verse, #2F4BA8)',
    bass: 'var(--st-away, #6A8A42)',
    gtr: 'var(--st-tens, #C4572F)',
    drums: 'var(--st-ink-3, #667)',
    synth: 'var(--st-bridge, #B5305A)',
  };
  const START_CMD = '%USERPROFILE%\\.cache\\interval-gpu\\venv\\Scripts\\python.exe dev/sound-lab/gpu-composer/server.py';

  function mod12(n) {
    return ((n % 12) + 12) % 12;
  }

  function parseTonicPc(v) {
    if (typeof v === 'number' && Number.isFinite(v)) return mod12(v | 0);
    const s = String(v || 'C').trim().replace(/♭/g, 'b').replace(/♯/g, '#');
    if (NOTE_PC[s] != null) return NOTE_PC[s];
    const m = /^([A-Ga-g])([b#]?)/.exec(s);
    if (!m) return 0;
    const key = m[1].toUpperCase() + (m[2] || '');
    return NOTE_PC[key] != null ? NOTE_PC[key] : 0;
  }

  function mapStyle(styleId) {
    const s = String(styleId || 'jazz').toLowerCase();
    if (/metal|heavy|thrash|djent|prog|punk|hardcore|stoner|doom/.test(s)) return 'metal';
    if (/neo|rnb|lofi|hiphop|ambient|chill|gospel/.test(s)) return 'neosoul';
    if (/funk|disco|afro|pop|rock|house|samba|reggae/.test(s)) return 'funk';
    return 'jazz';
  }

  function parseMeter(m) {
    const rx = /^(\d+)\/(\d+)$/.exec(String(m || '4/4'));
    return rx ? [+rx[1], +rx[2]] : [4, 4];
  }

  function chordSymbolAscii(ch, tonicPc) {
    if (!ch || ch.root == null) return 'C';
    const rootPc = mod12(tonicPc + (ch.root | 0));
    const rootName = PC_FLAT[rootPc];
    const q = String(ch.q || 'maj');
    const qSuffix = q === 'maj' ? '' : (q === 'min' ? 'm' : q);
    let sym = rootName + qSuffix;
    if (ch.bass != null && mod12(ch.bass | 0) !== mod12(ch.root | 0)) {
      sym += '/' + PC_FLAT[mod12(tonicPc + (ch.bass | 0))];
    }
    return sym;
  }

  function resolveChordCell(song, secIdx, barIdx) {
    const sec = song.sections[secIdx];
    for (let b = barIdx; b >= 0; b--) {
      const cell = sec.chords && sec.chords[b];
      if (Array.isArray(cell) && cell.some(Boolean)) {
        return b === barIdx ? cell.filter(Boolean).slice(0, 4) : [cell.filter(Boolean).slice(-1)[0]];
      }
    }
    for (let s = secIdx - 1; s >= 0; s--) {
      const prev = song.sections[s];
      for (let b = (prev.bars || 4) - 1; b >= 0; b--) {
        const cell = prev.chords && prev.chords[b];
        if (Array.isArray(cell) && cell.some(Boolean)) {
          return [cell.filter(Boolean).slice(-1)[0]];
        }
      }
    }
    const minorMode = /minor|aeolian|dorian|phrygian|locrian/i.test(String(sec?.key?.mode || song?.key?.mode || 'major'));
    return [{ root: 0, q: minorMode ? 'm' : 'maj' }];
  }

  /** Convert an Interval Jam song section into the exact JSON chart accepted by server.py /generate. */
  function buildSectionChart(song, secIdx = 0) {
    const sections = Array.isArray(song?.sections) && song.sections.length ? song.sections : [{ name: 'A', bars: 4, chords: [] }];
    const idx = Math.max(0, Math.min(sections.length - 1, secIdx | 0));
    const sec = sections[idx];
    const effKey = sec.key && (sec.key.tonic != null || sec.key.mode)
      ? { ...(song.key || {}), ...sec.key }
      : (song.key || { tonic: 'C', mode: 'major' });
    const tonicPc = parseTonicPc(effKey.tonic);
    const tempo = Math.max(40, Math.min(240, Number(sec.tempo || song.tempo || 100)));
    const meter = parseMeter(sec.meter || song.meter || '4/4');
    const barCount = Math.max(1, Math.min(16, sec.bars | 0 || 4));
    const bars = [];
    for (let b = 0; b < barCount; b++) {
      const chords = resolveChordCell(song, idx, b);
      bars.push(chords.map((c) => chordSymbolAscii(c, tonicPc)));
    }
    return {
      id: `${song.id || 'song'}-s${idx}`,
      title: `${song.title || 'Song'} · ${sec.name || 'Section'}`,
      style: mapStyle(song.style),
      tempo,
      meter,
      key: { tonic: PC_FLAT[tonicPc], mode: effKey.mode || 'major' },
      bars,
    };
  }

  function fetchWithTimeout(url, opts, ms) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), ms) : 0;
    return fetch(url, { ...(opts || {}), ...(ctrl ? { signal: ctrl.signal } : {}) })
      .finally(() => { if (t) clearTimeout(t); });
  }

  async function checkHealth(baseUrl = DEFAULT_URL) {
    try {
      const res = await fetchWithTimeout(`${baseUrl.replace(/\/$/, '')}/health`, { method: 'GET' }, 2500);
      if (!res.ok) return { online: false, error: `HTTP ${res.status}` };
      const data = await res.json();
      return {
        online: true,
        gpuName: data.gpuName || data.device || 'Local GPU',
        modelId: data.modelId || 'music-medium-800k',
        vramAllocatedMb: data.vramAllocatedMb || 0,
        loaded: !!data.loaded,
      };
    } catch (e) {
      return { online: false, error: (e && e.message) || 'Offline' };
    }
  }

  async function generate(baseUrl = DEFAULT_URL, payload = {}) {
    const res = await fetchWithTimeout(`${baseUrl.replace(/\/$/, '')}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }, 90000);
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try { const j = await res.json(); if (j && j.error) msg = j.error; } catch (_) {}
      throw new Error(msg);
    }
    return res.json();
  }

  function noteBeatOf(n) {
    return Number(n && (n.start_beat != null ? n.start_beat : n.beat)) || 0;
  }

  /** Replace strictly the [turnStartBeat, turnEndBeat) window inside existingNotes while keeping other bars intact. */
  function mergeTurnNotes(existingNotes, turnNotes, turnStartBeat, turnEndBeat) {
    const lo = Number(turnStartBeat) || 0;
    const hi = Number(turnEndBeat) > lo ? Number(turnEndBeat) : lo + 8;
    const kept = (Array.isArray(existingNotes) ? existingNotes : []).filter((n) => {
      const b = noteBeatOf(n);
      return b < lo - 1e-4 || b >= hi - 1e-4;
    });
    const added = (Array.isArray(turnNotes) ? turnNotes : []).filter((n) => {
      const b = noteBeatOf(n);
      return b >= lo - 1e-4 && b < hi - 1e-4;
    });
    return [...kept, ...added].sort((a, b) => (noteBeatOf(a) - noteBeatOf(b)) || ((a.midi | 0) - (b.midi | 0)));
  }

  async function streamTurn(baseUrl = DEFAULT_URL, payload = {}) {
    const cleanBase = String(baseUrl || DEFAULT_URL).replace(/\/$/, '');
    let res;
    try {
      res = await fetchWithTimeout(`${cleanBase}/stream-turn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 45000);
    } catch (e) {
      throw new Error(`GPU server offline at ${cleanBase}${e && e.message ? ` (${e.message})` : ''}`);
    }
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try { const j = await res.json(); if (j && j.error) msg = j.error; } catch (_) {}
      throw new Error(msg);
    }
    return res.json();
  }

  function collectCausalPlayerNotes(opts, turnStartBeat) {
    let raw = Array.isArray(opts?.playerNotes) ? opts.playerNotes : null;
    if (!raw && typeof window !== 'undefined' && window.IntervalBandV2) {
      if (typeof window.IntervalBandV2.recentPlayerNotes === 'function') {
        raw = window.IntervalBandV2.recentPlayerNotes();
      } else {
        const mir = window.IntervalBandV2.status?.()?.mir;
        raw = mir?.recentNotes || mir?.events || [];
      }
    }
    if (!Array.isArray(raw)) return [];
    return raw.filter((n) => {
      const b = noteBeatOf(n);
      return Number.isFinite(b) && b < (Number(turnStartBeat) || 0) - 1e-4;
    });
  }

  function renderPianoRollSvg(notes, totalBeats, beatsPerBar, activeParts) {
    const W = 420, H = 96;
    const padX = 6, padY = 8;
    const innerW = W - padX * 2;
    const innerH = H - padY * 2;
    const beats = Math.max(4, Number(totalBeats) || 16);
    const bpb = Math.max(2, Number(beatsPerBar) || 4);
    const active = new Set(activeParts || ['keys']);

    const pitched = (notes || []).filter((n) => !n.is_drum && Number.isFinite(n.midi));
    let minP = 36, maxP = 84;
    if (pitched.length) {
      minP = Math.max(24, Math.min(...pitched.map((n) => n.midi)) - 2);
      maxP = Math.min(96, Math.max(...pitched.map((n) => n.midi)) + 2);
      if (maxP - minP < 18) { minP = Math.max(24, minP - 6); maxP = Math.min(96, maxP + 6); }
    }
    const spanP = Math.max(12, maxP - minP);

    const barsSvg = [];
    for (let b = 0; b <= beats; b += bpb) {
      const x = (padX + (b / beats) * innerW).toFixed(1);
      barsSvg.push(`<line x1="${x}" y1="${padY}" x2="${x}" y2="${H - padY}" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>`);
    }
    // Subtle pitch guide lines
    for (let r = 1; r <= 3; r++) {
      const y = (padY + (r / 4) * innerH).toFixed(1);
      barsSvg.push(`<line x1="${padX}" y1="${y}" x2="${W - padX}" y2="${y}" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>`);
    }

    const rects = [];
    for (const n of (notes || [])) {
      const tr = n.is_drum ? 'drums' : (n.track || 'keys');
      const isOn = active.has(tr);
      const x = padX + (Math.max(0, Number(n.start_beat) || 0) / beats) * innerW;
      const w = Math.max(2.5, (Math.max(0.12, Number(n.dur_beats) || 0.25) / beats) * innerW);
      let y, rh;
      if (n.is_drum) {
        y = H - padY - 5;
        rh = 3.2;
      } else {
        const norm = (Number(n.midi) - minP) / spanP;
        y = padY + (1 - Math.max(0, Math.min(1, norm))) * (innerH - 10);
        rh = 3.8;
      }
      const fill = TRACK_COLOR[tr] || 'currentColor';
      const op = isOn ? '0.92' : '0.22';
      rects.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${rh}" rx="1.4" fill="${fill}" fill-opacity="${op}"/>`);
    }

    return `<svg class="ivcw-roll" viewBox="0 0 ${W} ${H}" role="img" aria-label="Generated notes preview">${barsSvg.join('')}${rects.join('')}</svg>`;
  }

  function downloadMidi(base64, filename) {
    try {
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'audio/midi' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (_) {}
  }

  function el(tag, props, ...kids) {
    const node = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v == null || v === false) continue;
        if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'class') node.className = v;
        else if (k === 'disabled' || k === 'value') node[k] = v;
        else node.setAttribute(k, v === true ? '' : v);
      }
    }
    const add = (c) => {
      if (c == null || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else node.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return node;
  }

  function mount(host, jam, opts = {}) {
    if (!host || !jam) return;
    const baseUrl = opts.url || DEFAULT_URL;
    const state = jam.__coWrite || (jam.__coWrite = {
      status: null,
      checking: false,
      busy: false,
      error: '',
      mode: 'accompany',
      guard: 0.9,
      seed: 11,
      turnBar: 0,
      turnBars: 2,
      parts: ['keys', 'bass'],
      result: null,
      resultSecKey: '',
      copied: false,
    });

    const songOf = () => jam.song && jam.song();
    const selIdx = () => {
      const s = songOf();
      return s ? Math.max(0, Math.min((s.sections.length || 1) - 1, jam.songSec | 0)) : 0;
    };

    const doHealthCheck = () => {
      if (state.checking) return;
      state.checking = true;
      state.error = '';
      paint();
      checkHealth(baseUrl).then((st) => {
        state.checking = false;
        state.status = st;
        if (host.isConnected) paint();
      });
    };

    const doGenerate = () => {
      const song = songOf();
      if (!song || state.busy) return;
      const si = selIdx();
      const chart = buildSectionChart(song, si);
      state.busy = true;
      state.error = '';
      paint();
      const req = state.mode === 'stream'
        ? (() => {
            const bpb = chart.meter?.[0] || 4;
            const maxBar = Math.max(0, (chart.bars?.length || 4) - 1);
            const bar0 = Math.max(0, Math.min(maxBar, state.turnBar | 0));
            const turnStartBeat = bar0 * bpb;
            const playerNotes = collectCausalPlayerNotes(opts, turnStartBeat);
            return streamTurn(baseUrl, {
              chart,
              playerNotes,
              turnStartBeat,
              turnBars: state.turnBars || 2,
              seed: state.seed,
              guardStrength: state.guard,
              confidence: playerNotes.length ? 0.9 : 1.0,
              maxEvents: 96,
            });
          })()
        : generate(baseUrl, {
            chart,
            mode: state.mode,
            seed: state.seed,
            guardStrength: state.guard,
            maxEvents: 220,
          });
      req.then((res) => {
        state.busy = false;
        state.result = res;
        state.resultSecKey = `${song.id || ''}:${si}`;
        // Ensure at least one track with notes is selected
        const counts = (res.guidedMetrics && res.guidedMetrics.tracks) || {};
        if (!state.parts.some((p) => (counts[p] || 0) > 0)) {
          const avail = PARTS_ORDER.map((x) => x.id).filter((id) => (counts[id] || 0) > 0);
          if (avail.length) state.parts = avail.slice(0, 2);
        }
        if (host.isConnected) paint();
      }).catch((err) => {
        state.busy = false;
        state.error = (err && err.message) || 'Generation failed';
        if (host.isConnected) paint();
      });
    };

    const applyToSection = () => {
      const song = songOf();
      if (!song || !state.result) return;
      const si = selIdx();
      const rawPick = state.result.rawNotes || state.result.guidedNotes || [];
      const notes = state.guard > 0 ? (state.result.guidedNotes || state.result.notes || []) : rawPick;
      const chosen = state.parts.length ? state.parts.slice() : ['keys'];
      const cleanNotes = (notes || []).map((n) => ({
        track: n.is_drum ? 'drums' : (n.track || 'keys'),
        is_drum: !!n.is_drum,
        midi: n.midi | 0,
        start_beat: Math.round((noteBeatOf(n)) * 1000) / 1000,
        dur_beats: Math.round(Math.max(0.08, Number(n.dur_beats) || 0.25) * 1000) / 1000,
        vel: Math.round((Number(n.vel) || 0.78) * 100) / 100,
      }));
      const isTurn = state.result.mode === 'stream-turn';
      jam.editSong((s) => {
        const sec = s.sections[si];
        if (!sec) return;
        const mergedNotes = isTurn && sec.neural?.notes?.length
          ? mergeTurnNotes(sec.neural.notes, cleanNotes, state.result.turnStartBeat, state.result.turnEndBeat)
          : cleanNotes;
        sec.neural = {
          mode: isTurn ? 'stream-turn' : state.mode,
          seed: state.seed,
          guard: state.guard,
          parts: chosen,
          notes: mergedNotes,
        };
      }, isTurn ? `Turn applied (${chosen.join(', ')})` : `Co-Write applied (${chosen.join(', ')})`);
      if (host.isConnected) paint();
    };

    const clearSection = () => {
      const song = songOf();
      if (!song) return;
      const si = selIdx();
      jam.editSong((s) => {
        if (s.sections[si]) delete s.sections[si].neural;
      }, 'Neural part cleared');
      if (host.isConnected) paint();
    };

    function paint() {
      if (!host.isConnected) return;
      const song = songOf();
      if (!song) return;
      const si = selIdx();
      const sec = song.sections[si];
      const secKey = `${song.id || ''}:${si}`;
      const online = !!(state.status && state.status.online);
      const shortModel = state.status?.modelId ? String(state.status.modelId).split('/').pop() : 'music-medium-800k';
      const statusText = state.checking
        ? 'Checking local GPU…'
        : online
          ? `${state.status.gpuName} · ${shortModel}`
          : 'Local GPU server offline';

      const head = el('div', { class: 'ivcw-head' },
        el('span', { class: `ivcw-status${online ? ' is-on' : ''}`, 'data-k': 'ivcw-status' },
          el('i', { 'aria-hidden': 'true' }), statusText),
        el('button', {
          type: 'button',
          class: 'ivst-tog is-plain is-small',
          'data-k': 'ivcw-connect',
          disabled: state.checking || state.busy,
          onclick: doHealthCheck,
        }, online ? 'Refresh' : 'Connect'));

      const children = [head];

      if (sec?.neural?.notes?.length) {
        children.push(el('div', { class: 'ivcw-applied', 'data-k': 'ivcw-applied' },
          el('span', null, `Active on ${sec.name}: ${sec.neural.parts.join(', ')} (${sec.neural.notes.length} notes · seed ${sec.neural.seed})`),
          el('button', {
            type: 'button',
            class: 'ivst-tog is-plain is-small',
            'data-k': 'ivcw-clear',
            onclick: clearSection,
          }, 'Clear')));
      }

      if (!online) {
        children.push(el('div', { class: 'ivcw-offline' },
          el('p', { class: 'ivst-muted' }, 'Start the local RTX server on 127.0.0.1:41737, then select Connect.'),
          el('div', { class: 'ivcw-cmdrow' },
            el('code', null, START_CMD),
            el('button', {
              type: 'button',
              class: 'ivst-tog is-plain is-small',
              onclick: () => {
                try { navigator.clipboard && navigator.clipboard.writeText(START_CMD); state.copied = true; paint(); } catch (_) {}
              },
            }, state.copied ? 'Copied' : 'Copy'))));
      } else {
        const chartPreview = buildSectionChart(song, si);
        const flatChords = chartPreview.bars.slice(0, 8).map((b) => b.join(' ')).join(' | ') + (chartPreview.bars.length > 8 ? ' …' : '');

        children.push(el('p', { class: 'ivcw-chartline' }, `${sec.name} (${chartPreview.tempo} bpm · ${chartPreview.meter.join('/')}) — ${flatChords}`));

        // Mode + Guard + Seed controls
        children.push(el('div', { class: 'ivcw-controls' },
          el('div', { class: 'ivcw-group' },
            el('span', { class: 'ivcw-lbl' }, 'Mode'),
            el('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': 'Co-Write mode', 'data-k': 'ivcw-mode' },
              MODES.map((m) => el('button', {
                type: 'button',
                role: 'radio',
                class: state.mode === m.id ? 'is-on' : '',
                'aria-checked': String(state.mode === m.id),
                'data-k': `ivcw-mode-${m.id}`,
                onclick: () => { state.mode = m.id; paint(); },
              }, m.label)))),
          el('div', { class: 'ivcw-group' },
            el('span', { class: 'ivcw-lbl' }, 'Guard'),
            el('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': 'Harmonic guard', 'data-k': 'ivcw-guard' },
              GUARDS.map((g) => el('button', {
                type: 'button',
                role: 'radio',
                class: Math.abs(state.guard - g.value) < 0.05 ? 'is-on' : '',
                'aria-checked': String(Math.abs(state.guard - g.value) < 0.05),
                onclick: () => { state.guard = g.value; paint(); },
              }, g.label)))),
          el('div', { class: 'ivcw-group' },
            el('span', { class: 'ivcw-lbl' }, 'Seed'),
            el('div', { class: 'ivst-stepper', role: 'group', 'aria-label': 'Seed' },
              el('button', { type: 'button', 'aria-label': 'Previous seed', onclick: () => { state.seed = Math.max(1, state.seed - 1); paint(); } }, window.IVHost.icon('minus')),
              el('output', { 'data-k': 'ivcw-seed' }, String(state.seed)),
              el('button', { type: 'button', 'aria-label': 'Next seed', onclick: () => { state.seed += 1; paint(); } }, window.IVHost.icon('plus'))),
            el('button', {
              type: 'button',
              class: 'ivst-tog is-plain is-small',
              onclick: () => { state.seed = 1 + Math.floor(Math.random() * 999); paint(); },
            }, 'Rand'))));

        if (state.mode === 'stream') {
          const maxBar = Math.max(0, (chartPreview.bars?.length || 4) - 1);
          children.push(el('div', { class: 'ivcw-controls', 'data-k': 'ivcw-turn-opts' },
            el('div', { class: 'ivcw-group' },
              el('span', { class: 'ivcw-lbl' }, 'Bar'),
              el('div', { class: 'ivst-stepper', role: 'group', 'aria-label': 'Turn start bar' },
                el('button', { type: 'button', 'aria-label': 'Previous bar', onclick: () => { state.turnBar = Math.max(0, (state.turnBar | 0) - 1); paint(); } }, window.IVHost.icon('minus')),
                el('output', { 'data-k': 'ivcw-turn-bar' }, String((state.turnBar | 0) + 1)),
                el('button', { type: 'button', 'aria-label': 'Next bar', onclick: () => { state.turnBar = Math.min(maxBar, (state.turnBar | 0) + 1); paint(); } }, window.IVHost.icon('plus')))),
            el('div', { class: 'ivcw-group' },
              el('span', { class: 'ivcw-lbl' }, 'Length'),
              el('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': 'Turn length' },
                [2, 4].map((n) => el('button', {
                  type: 'button',
                  role: 'radio',
                  class: (state.turnBars || 2) === n ? 'is-on' : '',
                  'aria-checked': String((state.turnBars || 2) === n),
                  'data-k': `ivcw-turn-len-${n}`,
                  onclick: () => { state.turnBars = n; paint(); },
                }, `${n} bars`))))));
        }

        // Part selection toggles
        const counts = (state.result && state.resultSecKey === secKey && state.result.guidedMetrics?.tracks) || null;
        children.push(el('div', { class: 'ivcw-parts', role: 'group', 'aria-label': 'Parts to apply' },
          el('span', { class: 'ivcw-lbl' }, 'Apply to'),
          PARTS_ORDER.map((p) => {
            const on = state.parts.includes(p.id);
            const cnt = counts && counts[p.id] ? ` (${counts[p.id]})` : '';
            return el('button', {
              type: 'button',
              class: 'ivst-tog is-plain is-small',
              'aria-pressed': String(on),
              'data-k': `ivcw-part-${p.id}`,
              onclick: () => {
                if (on && state.parts.length > 1) state.parts = state.parts.filter((x) => x !== p.id);
                else if (!on) state.parts = [...state.parts, p.id];
                paint();
              },
            }, `${p.label}${cnt}`);
          })));

        // Action row
        const hasRes = !!(state.result && state.resultSecKey === secKey);
        children.push(el('div', { class: 'ivcw-actions' },
          el('button', {
            type: 'button',
            class: 'ivst-btn is-primary',
            'data-k': 'ivcw-generate',
            disabled: state.busy,
            onclick: doGenerate,
          }, state.busy ? 'Generating…' : 'Generate'),
          hasRes ? el('button', {
            type: 'button',
            class: 'ivst-btn',
            'data-k': 'ivcw-apply',
            onclick: applyToSection,
          }, `Apply to ${sec.name}`) : null,
          hasRes && state.result.guidedMidiBase64 ? el('button', {
            type: 'button',
            class: 'ivst-tog is-plain',
            'data-k': 'ivcw-midi',
            onclick: () => downloadMidi(
              state.guard > 0 ? state.result.guidedMidiBase64 : state.result.rawMidiBase64,
              `${(song.title || 'interval').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${(sec.name || 'sec').toLowerCase()}-seed${state.seed}.mid`,
            ),
          }, 'MIDI') : null));

        if (state.error) {
          children.push(el('p', { class: 'ivcw-err', role: 'alert' }, state.error));
        }

        if (hasRes) {
          const notes = (state.guard > 0 ? (state.result.guidedNotes || state.result.notes) : (state.result.rawNotes || state.result.guidedNotes)) || [];
          const m = state.guard > 0 ? state.result.guidedMetrics : (state.result.rawMetrics || state.result.guidedMetrics);
          const bpb = (state.result.meter && state.result.meter[0]) || chartPreview.meter?.[0] || 4;
          const totalBeats = state.result.totalBeats || (chartPreview.bars?.length || 4) * bpb;
          const rollBox = el('div', { class: 'ivcw-rollbox', 'data-k': 'ivcw-roll' });
          rollBox.innerHTML = renderPianoRollSvg(notes, totalBeats, bpb, state.parts);
          const genSec = state.result.genSec != null ? state.result.genSec : (state.result.generationMs != null ? (state.result.generationMs / 1000).toFixed(2) : '—');
          let summary;
          if (state.result.mode === 'stream-turn') {
            const b0 = Math.floor((state.result.turnStartBeat || 0) / bpb) + 1;
            const b1 = Math.max(b0, Math.ceil((state.result.turnEndBeat || bpb * 2) / bpb));
            summary = `Turn · bars ${b0}–${b1} · ${notes.length} note${notes.length === 1 ? '' : 's'} · ${genSec}s${state.result.recoveryApplied ? ' · Recovery anchored' : ''}`;
          } else {
            const ctPct = m ? Math.round((m.chordToneRatio || 0) * 100) : 0;
            const clashPct = m ? Math.round((m.clashRate || 0) * 100) : 0;
            summary = `${m?.totalNotes || notes.length} notes · ${ctPct}% chord tones · ${clashPct}% clashes · ${genSec}s`;
          }
          children.push(rollBox,
            el('p', { class: 'ivcw-metrics', 'data-k': 'ivcw-metrics' }, summary));
        }
      }

      host.replaceChildren(el('div', { class: 'ivcw' }, children));
    }

    paint();
    if (!state.status && !state.checking && opts.autoCheck !== false) {
      doHealthCheck();
    }
  }

  const api = {
    version: '1.1',
    DEFAULT_URL,
    MODES,
    buildSectionChart,
    checkHealth,
    generate,
    streamTurn,
    mergeTurnNotes,
    renderPianoRollSvg,
    mount,
  };

  if (typeof window !== 'undefined') window.IVCoComposer = api;
  if (typeof globalThis !== 'undefined') globalThis.IVCoComposer = api;
})();
