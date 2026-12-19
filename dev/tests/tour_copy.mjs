import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/tour/tour.js', import.meta.url), 'utf8');

test('loading the optional guide needs no audio, player state or navigation', () => {
  const window = {};
  const document = { createElement: () => ({}), head: { appendChild() {} } };
  vm.runInNewContext(source, { window, document });
  assert.equal(typeof window.IVTour.start, 'function');
  window.IVTour.finish();
  window.IVTour.reset();
  // Each demo belongs to the live tool, including its native playback.
  assert.doesNotMatch(source, /IntervalStore|localStorage|\.audition|\.playScore|setTimeout|location\.hash|context\.set\(/);
  const page = readFileSync(new URL('../src/page/index.html', import.meta.url), 'utf8');
  const hook = page.split('id="iv-tour-hook">')[1].split('</script>')[0];
  vm.runInNewContext(hook, { window });
  assert.equal(typeof window.IVTour.start, 'function');
});

test('Home is a toolbox, with references and no assignments or scoring', () => {
  const home = readFileSync(new URL('../src/stand/stand.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source + home, /tap the two notes|today.s set|coach focus|check your answer|resume exercise|iv:srs-change|IVSRS|\.todaySet\(|interval\.practice\.v3/i);
  assert.match(home, /stand-string-/);
  assert.match(home, /practice\/compare/);
  assert.match(home, /library\/chords/);
});

// IV_TOUR_BROWSER=1 with Playwright on NODE_PATH exercises the real quick guide.
if (process.env.IV_TOUR_BROWSER) {
  await import('./toolbox_home.cjs');
  await import('./tour_flow.cjs');
}
