// Build the Jam trial from a snapshot of sources, independently of the live build.
// Only the reference control uses the historical Transfer browser harness.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync, spawn} = require('node:child_process');
const {once} = require('node:events');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../../../..');
const source = 'dev/src/folio/porcelain-v1';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const artifacts = ['index.html','folio-lit.js','folio.css','sw.js','dev/src/folio/page-light.json'];
function snapshot(dir, names) {
  return Object.fromEntries(names.map(f => [f,hash(fs.readFileSync(path.join(dir,f)))]));
}
function build(version = 'v1') {
  assert(['v1','v2','v3','v4'].includes(version));
  const family = version === 'v3' || version === 'v4';
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'interval-porcelain-'));
  const builder = mode => execFileSync(process.execPath,['dev/tools/build_node.mjs',mode],
    {cwd:dir, encoding:'utf8', windowsHide:true, stdio:['ignore','pipe','inherit']});
  const original = snapshot(root, artifacts);
  const files = fs.readdirSync(root).filter(f => /^[a-z0-9-]+\.(html|js|json|css|svg|webmanifest)$/.test(f));
  for (const name of [...files, 'fonts','paper','inst','kits','rig','rooms','dev/content','dev/src','dev/corpus',
      'dev/tools/serve.mjs','dev/tools/build_node.mjs','dev/tools/page.py.txt','dev/tools/terms.py.txt']) {
    fs.cpSync(path.join(root,name), path.join(dir,name), {recursive:true,force:false,errorOnExist:true});
  }
  builder('check');
  assert.deepEqual(snapshot(dir, artifacts), original);
  const inputs = snapshot(dir, ['dev/src/folio/folio-lit.js','dev/src/page/blocks/19-fw-script.js',
    'dev/src/page/blocks/56-iv-marks.css', ...(family?['dev/src/page/blocks/20-fw-touch.js',
      'dev/src/page/blocks/23-fw-landmarks-css.css','dev/src/fretboard/fb-svg-layers.js',
      'dev/src/fretboard/fb-calliper.js']:[]),
    ...[...new Set([source, 'dev/src/folio/porcelain-' + version,
      ...(family?['dev/src/folio/porcelain-v2','dev/src/folio/porcelain-v3','dev/src/folio/ink-preview']:[])])]
      .flatMap(folder => fs.readdirSync(path.join(dir,folder)).map(f => folder + '/' + f))]);
  require('../../../../src/folio/porcelain-' + version + '/assemble.cjs')(dir);
  builder('build');
  const log = builder('check');
  assert(log.includes('ALL ARTIFACTS MATCH SOURCES'),log);
  if (process.env.PYTHON && process.env.ESBUILD) {
    execFileSync(process.env.PYTHON,['dev/tools/page.py.txt','check'],{cwd:dir, windowsHide:true,stdio:'inherit'});
  }
  assert.deepEqual(snapshot(root,artifacts),original,'production changed during build');
  return {dir, original, inputs, trial:snapshot(dir,artifacts)};
}
async function serve(dir) {
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:dir, windowsHide:true,stdio:['ignore','pipe','inherit']});
  const [line] = await once(server.stdout,'data');
  return {url:line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0], close:()=>server.kill()};
}
module.exports = {build,serve,hash,root,snapshot,artifacts};
if (require.main === module) console.log(JSON.stringify(build(),null,2));
