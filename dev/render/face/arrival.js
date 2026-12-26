// The label follows the confirmed start time. A request can still miss a
// boundary while the band prepares its part, especially with a soloist.
import { styleName, home } from './over.js';
import { parse, show, scaleWords } from './kit.js';

const key = f => f.page ? home(f).tonic : f.key.tonic;
const style = f => f.next?.style || f.style;
export function notice({form, bpm, pending:p}) {
  if (!form || !p?.form) return '';
  const changes = [];
  if (p.form.page && p.form.key !== form.key) {
    const {tonic,scale} = home(p.form);
    changes.push(show(parse(tonic)) + ' ' + scaleWords(scale));
  } else if (key(form) !== key(p.form)) changes.push(show(parse(key(p.form))));
  if (bpm !== p.bpm) changes.push(p.bpm + ' bpm');
  if (style(form) !== style(p.form)) changes.push(p.form.page || p.form.next?.style ? styleName(style(p.form)) : 'New style');
  if (!changes.length) changes.push('Arrangement');
  const when = p.loop ? 'Next loop' : p.seconds != null && p.bar != null ? 'Bar ' + (p.bar + 1) : 'Queued';
  const eta = p.seconds > 0 ? ' in ' + Math.ceil(p.seconds) + 's' : '';
  return changes.join(' · ') + ' · ' + when + eta;
}
