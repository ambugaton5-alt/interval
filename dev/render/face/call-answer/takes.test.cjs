'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { destination } = require('./takes.cjs')

test('recording is off by default, refuses worktrees and never replaces a take', () => {
  assert.equal(destination(), undefined)
  const dir = fs.mkdtempSync(join(tmpdir(), 'interval-privacy-'))
  const original = process.env.NAM_INPUTS
  try {
    const tree = join(dir, 'tree')
    fs.mkdirSync(tree)
    fs.writeFileSync(join(tree, '.git'), 'gitdir: elsewhere')
    fs.symlinkSync(tree, join(dir, 'link'), 'junction')
    for (const name of ['tree', 'link'])
      assert.throws(() => destination(join(dir, name, 'takes')), /outside Git/)
    assert.deepEqual(fs.readdirSync(tree), ['.git'])
    process.env.NAM_INPUTS = join(dir, 'inputs')
    const notice = 'MIT License\nTONE3000\n'
    fs.writeFileSync(join(dir, 'LICENSE'), notice)
    const out = destination(join(dir, 'private'))
    assert.equal(fs.readFileSync(join(out, 'TONE3000-license.txt'), 'utf8'), notice)
    assert.throws(() => destination(out), { code: 'EEXIST' })
  } finally {
    if (original == null) delete process.env.NAM_INPUTS
    else process.env.NAM_INPUTS = original
    fs.rmSync(dir, {recursive: true, force: true})
  }
})
