// REAPER gfx.loadimg needs PNG. Preserve Studio's full crop for the Lua pointer overlay.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const sharp = require('sharp');

const root = path.resolve(__dirname, '../../..');
const target = path.join(__dirname, 'build', 'live');
const width = 1740, height = 690;
const revisions = { alder: '7f9422620d', regent: 'b59ef712d0', strata: '3716849c4e' };

async function build() {
  const studio = fs.readFileSync(path.join(root, 'dev/src/band/rig-ui.js'), 'utf8');
  const plates = [];
  for (const [name, rev] of Object.entries(revisions)) {
    const data = fs.readFileSync(path.join(root, 'rig', 'amp-' + name + '.webp'));
    assert.equal(createHash('sha256').update(data).digest('hex').slice(0, 10), rev, name);
    assert(studio.includes("'" + rev + "'"), name + ' revision missing from Studio');
    const plate = sharp(data);
    const meta = await plate.metadata();
    assert.deepEqual([meta.format, meta.width, meta.height], ['webp', 2175, 863], name);
    plates.push({ name, rev, plate });
  }

  fs.mkdirSync(target, { recursive: true });
  for (const { name, rev, plate } of plates) {
    const file = path.join(target, name + '.png');
    await plate.resize(width, height, { fit: 'fill' }).png().toFile(file);
    const meta = await sharp(file).metadata();
    assert.deepEqual([meta.format, meta.width, meta.height], ['png', width, height], file);
    console.log(name, rev, path.relative(root, file), width + 'x' + height);
  }

  // Gain, Bass, Middle, Treble, Presence, Master. Match rig-ui.js ampPanel.
  const x = Array.from({ length: 6 }, (_, i) => width * (0.5 + (i - 2.5) * 0.0952818));
  console.log('Dial centres (px)', x.map(v => v.toFixed(2)).join(', '), 'at y', (height * 0.6501736).toFixed(2));
}

build().catch(error => { console.error(error); process.exitCode = 1; });
