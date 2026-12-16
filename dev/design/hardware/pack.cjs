// Build a double-clickable local desk. The Blender plates and reference recordings stay local.
const fs = require('node:fs');
const path = require('node:path');
const folder = __dirname;
const pathOf = file => path.resolve(folder, file);
const read = file => fs.readFileSync(pathOf(file), 'utf8');
const data = (file, type) => 'data:' + type + ';base64,' + fs.readFileSync(pathOf(file)).toString('base64');
const models = ['alder', 'regent', 'strata'];
const maps = models.map(name => JSON.parse(read('build/' + name + '.json')));
const trace = JSON.parse(read('../../sound-lab/out/06/trace.json'));
const rhythm = [5, 6, 7, 8].map(bar =>
  ['C', 'HO', 'S', 'K'].map(lanes => trace
    .filter(hit => hit.id.startsWith(bar + '/') && lanes.includes(hit.lane))
    .map(hit => Number(hit.id.split('/')[2]))));
const band = fs.readFileSync(pathOf('../../sound-lab/out/06/backing.f32'));
const waves = [5,6,7,8].map(bar => Array.from({length: 80}, (_, i) => {
  let peak = 0;
  for (let j = 0; j < 1440; j++) {
    peak = Math.max(peak, Math.abs(band.readFloatLE((115200*bar + 1440*i + j)*4)));
  }
  return Math.round(peak*1000);
}));
const geometry = 'window.plates=' + JSON.stringify(maps) + ';window.chart=' + JSON.stringify({rhythm, waves}) + ';';
fs.writeFileSync(pathOf('build/geometry.js'), geometry);
const images = [...models,...models.map(name=>name+'-off'),'regent-standby'].map(name => data('build/' + name + '.png', 'image/png'));
let html = read('index.html').replace(' src="build/alder.png"', '');
const css = read('desk.css').replace(/url\("([^"]+)"\)/g, (_, url) =>
  'url("' + data(url, url.endsWith('woff2') ? 'font/woff2' : 'image/webp') + '")');
html = html.replace('<link rel="stylesheet" href="desk.css">', () => '<style>' + css + '</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
  const js = file === 'build/geometry.js' ? geometry + '\nwindow.embedded=' + JSON.stringify(images) : read(file);
  return '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>';
});
html = html.replace('</body>', () => '<!--\n' + read('../../../fonts/FOLIO-LICENSES.txt').replaceAll('-->', '') + '\n-->\n</body>');
fs.writeFileSync(pathOf('build/Interval Studio.html'), html);
console.log('Three plates • ' + (Buffer.byteLength(html)/1048576).toFixed(1) + ' MiB');
