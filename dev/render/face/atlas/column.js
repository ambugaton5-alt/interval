// A single reading surface. Only the picture supplies the controls above it.
export function column(P) {
  const { el } = P;
  const section = (title, rows, cls = '') => rows.length ? el('section' + cls, {}, el('h3', {}, title), rows) : null;
  const route = (label, on, attrs = {}) => el('button.route', { on, ...attrs }, label);
  function intro(row, term, bare, guessing) {
    const word = P.words.t[term], family = P.family, links = {...word?.g, ...word?.G?.[family]};
    const hear = word?.H?.[family] || word?.h;
    // In a question the definition can be the answer. Leave it one tap
    // away under Explanation, with the rest of the library still in reach.
    const definition = word?.S?.[family] || word?.s;
    const detail = [guessing && definition, word?.x, word?.X?.[family]].filter(Boolean);
    const practice = new Map(row.exercises.map(x => [x.name, () => P.practice(x)]));
    for (const link of [links.practice, links.jam]) if (link && !practice.has(link[0])) practice.set(link[0], () => P.go(link[1]));
    const steps = P.next(row);
    const label = r => {
      if (!row.readings.some(x => x !== r && x.title === r.title)) return r.title;
      const instrument = /^bs/.test(r.id) ? 'Bass' : /^bj/.test(r.id) ? 'Banjo' : /^ub/.test(r.id) ? 'Baritone ukulele' : /^u/.test(r.id) ? 'Ukulele' : 'Guitar';
      return r.title + ' · ' + instrument;
    };
    const card = el('section.atlas' + (bare ? '.bare' : ''), {},
      word ? [
        !bare && word.n.toLowerCase() !== row.title.toLowerCase() ? el('h3', {}, word.n) : null,
        guessing ? null : el('p.read', {}, P.plain(definition)),
        detail.length ? el('details.more', {}, el('summary', {}, 'Explanation'), detail.map(x => el('p.read', {}, P.plain(x)))) : null,
        P.pin(term),
        hear ? el('button.link.sound-word', { on: () => P.hear(word), 'data-k': 'word-example' },
          P.sounding ? 'Stop' : bare ? 'Hear it' : 'Hear the example') : null,
        links.see && bare ? route(links.see[0].replace(/^Neck: /, ''), () => P.go(links.see[1]), { 'data-k': 'word-neck' }) : null
      ] : null,
      section('Read', row.readings.map(r => route(label(r), () => P.read(r), { 'data-read': r.id })), '.atlas-read'),
      P.heard(row.heard || row.terms),
      section('Practice', [...practice].map(([name, act]) => route(name, act))),
      steps.length ? el('nav.atlas-next', { 'aria-label': 'Where next' }, el('h3', {}, 'Where next'),
        steps.map(({row: to, reason}, i) => route([to.title, !i && reason ? el('span.q', {}, reason) : null],
          () => P.walk(to), { 'data-page': to.id, title: reason }))) : null);
    // The page puts the shared actions in place immediately after intro().
    // Keep the definition out of sight until the player opens the answer.
    // On reveal the column is built again, with its reading links intact.
    if (!bare) queueMicrotask(() => {
      if (card.parentElement?.querySelector('.moves [data-move="show"]'))
        for (const part of card.querySelectorAll(':scope > .read, :scope > details.more')) part.hidden = true;
    });
    return card;
  }
  return { intro };
}
