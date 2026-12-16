/* Interval · Quick guide. Loaded only when the player opens help. */
(function () {
  'use strict';
  const places = [
    ['Home', '#/stand', 'Open strings sound at the current tuning and capo. Pins keep a view, a page or a song close by.'],
    ['Fretboard', '#/fretboard', 'The map shows scales, chords and intervals. A sounding string moves toward its note.'],
    ['Library', '#/library', 'Articles, song studies, chord diagrams and definitions share one index.'],
    ['Tools', '#/practice', 'Chord comparisons show the notes that change and the ones that stay.'],
    ['Jam', '#/jam', 'Play has the band. Write has the chords and arrangement. The playback bar stays in reach on other pages.']
  ];

  let guide = null;
  function finish() {
    if (guide?.open) guide.close();
  }
  function start() {
    if (guide?.open) return;
    const H = window.IVHost;
    const el = H.el;
    const heading = el('h2', { id: 'ivt-title' }, 'Quick guide');
    const close = H.button({ k: 'guide-close', label: 'Close', kind: 'is-small is-quiet', onClick: finish });
    const d = el('dialog', { class: 'ivt-guide', 'aria-labelledby': 'ivt-title' },
      el('header', null, heading, close),
      el('p', null, 'The key and instrument menu sets the tuning, capo and handedness. Find searches across Interval.'),
      el('nav', { 'aria-label': 'Places in Interval' }, places.map(([title, href, copy]) =>
        el('a', { href, onclick: finish },
          el('strong', null, title), el('span', null, copy), H.icon('arrow')))));
    guide = d;
    d.addEventListener('close', () => { if (guide === d) guide = null; d.remove(); }, { once: true });
    (document.querySelector('.iv') || document.body).append(d);
    d.showModal();
  }

  const css = `@layer theme.chrome {
    .iv dialog.ivt-guide {
      position: fixed; inset: 0; margin: auto; width: min(33rem, calc(100vw - 24px));
      max-height: calc(100dvh - 36px); box-sizing: border-box; padding: 16px 20px;
      background: var(--c-raised); color: var(--c-ink); font-family: var(--iv-sans);
      border: 1px solid var(--c-rule); border-radius: 12px; overflow-y: auto; overscroll-behavior: contain;
    }
    .iv .ivt-guide header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .iv .ivt-guide h2 { font: 560 var(--iv-t-xl)/1.1 var(--iv-title, var(--iv-serif)); margin: 0; }
    .iv .ivt-guide p { margin: 8px 0 16px; font-size: var(--iv-t-m); line-height: 1.4; }
    .iv .ivt-guide a {
      display: grid; align-items: center; grid-template-columns: 1fr auto; gap: 4px 14px;
      padding: 12px 0; border-top: 1px solid var(--c-rule); text-decoration: none; color: inherit;
    }
    .iv .ivt-guide a:hover strong { color: var(--iv-accent); }
    .iv .ivt-guide a:focus-visible { outline: 2px solid var(--iv-focus, var(--c-ink)); outline-offset: 3px; }
    .iv .ivt-guide a > span { line-height: 1.4; color: var(--c-ink-2); font-size: var(--iv-t-s); }
    .iv .ivt-guide a > :last-child { grid-column: 2; grid-row: 1 / 3; }
    .iv .ivt-guide svg { width: 1.2em; height: 1.2em; }
  }`;
  document.head.appendChild(Object.assign(document.createElement('style'), { id:'ivt-style', textContent:css }));
  // Preserve the old loader API without touching any stored tour or instrument preferences.
  window.IVTour = { start, finish, reset: finish };
})();
