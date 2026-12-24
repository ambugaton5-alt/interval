// Assemble only in the disposable trial checkout, before either page builder.
// renderer.patch contains the integration hunks for the two shared authors' files.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const material = JSON.parse(read('material.json'));
const glFloat = x => Number.isInteger(x) ? x + '.' : String(x);
function palette(name) {
  const lines = Object.values(material.roles).map(({type, [name]: rgb}) =>
    '  if(kind==' + glFloat(type) + ')return vec3(' + rgb.map(glFloat).join(',') + ');');
  return ['vec3 ' + name + '(float kind){', ...lines, '  return vec3(0.);', '}'].join('\n');
}
function swatches() {
  return '@layer overrides {\n' + Object.entries(material.roles).map(([role, {pigment}]) => {
    const rgb = pigment.map(x => Math.round(255 * Math.pow(x, 1/2.2))).join(',');
    const edge = role === 'tone' ? 'stroke:#8e7962;stroke-width:1' : 'stroke:none';
    return '.iv-jam-neck[data-porcelain] .mk-sym.is-' + role + ' .mk-shape{fill:rgb(' + rgb + ');' + edge + '}';
  }).join('\n') + '\n}\n';
}
function prepare(root) {
  const target = path.join(root, 'dev/src/folio/folio-lit.js');
  assert.notEqual(fs.realpathSync(target), fs.realpathSync(path.join(__dirname,'../folio-lit.js')));
  execFileSync('git', ['-c','core.autocrlf=false','apply', '--whitespace=error', path.join(__dirname, 'renderer.patch')], {cwd:root, windowsHide:true});
  // Keep both GLSL compressors on LF, including on Windows.
  const board = path.join(root, 'dev/src/page/blocks/19-fw-script.js');
  fs.writeFileSync(board, fs.readFileSync(board,'utf8').replaceAll('\r\n','\n'));
  return {target, board};
}
module.exports = function assemble(root) {
  const {target} = prepare(root);
  const glazes = [
    palette('extinction'), palette('pigment'),
    'float noteStops(){return ' + glFloat(material.noteStops) + '+' + glFloat(material.nightBoost) + '*u_night;}'
  ].join('\n');
  const source = fs.readFileSync(target, 'utf8')
    .replace('/*@@PORCELAIN@@*/', () => read('porcelain.js').replace('/*@@MATERIAL@@*/null', JSON.stringify(material)))
    .replaceAll('/*@@EDGE@@*/', () => read('edge.glsl'))
    .replace('/*@@OPTICS@@*/', () => read('optics.glsl').replace('/*@@GLAZES@@*/', glazes))
    .replace('/*@@FACE@@*/', () => read('face.glsl'));
  assert(!/\/\*@@(?!PAGE_LIGHT_)/.test(source), 'unresolved material include');
  fs.writeFileSync(target, source.replaceAll('\r\n','\n'));
  fs.appendFileSync(path.join(root, 'dev/src/page/blocks/56-iv-marks.css'), '\n' + swatches());
};
// Both local builds share one integration patch, silhouette and light curve.
module.exports.prepare = prepare;
module.exports.palette = palette;
