// Read-only. Collect notes from the actual checkouts, including uncommitted work.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
const read = file => readFileSync(file, 'utf8').trim();
let trees = [];
try {
  for (const block of git('worktree', 'list', '--porcelain', '-z').split('\0\0')) {
    const fields = block.split('\0');
    const path = fields.find(f => f.startsWith('worktree '))?.slice(9);
    if (!path) continue;
    const branch = fields.find(f => f.startsWith('branch '))?.slice(18);
    trees.push({ path, branch, head: fields.find(f => f.startsWith('HEAD '))?.slice(5) });
  }
} catch {
  console.warn('Git unavailable. Only local notes can be shown. Check linked worktrees manually.');
  process.exitCode = 1;
}
if (!trees.length) trees.push({ path: root, branch: 'local' });
const main = trees.find(t => t.branch?.startsWith('integration/')) || trees[0];
if (process.platform === 'win32') {
  const launcher = join(main.path, 'Interval.exe');
  console.log('Current checkout · ' + resolve(root));
  console.log('Desktop target · ' + launcher + (existsSync(launcher) ? '' : ' (missing)'));
  if (resolve(root) !== resolve(main.path)) console.log('Linked worktree. Check the desktop build after integration.');
}
const shared = join(main.path, 'dev/project/HANDOFF.md');
console.log('Shared handoff · ' + shared);
if (existsSync(shared)) console.log(read(shared));
else {
  console.error('Missing shared handoff. Check the integration worktree.');
  process.exitCode = 1;
}

const seen = new Set();
for (const tree of trees) {
  const here = resolve(tree.path) === resolve(root);
  console.log('\n## ' + (tree.branch || 'detached') + (here ? ' · current checkout' : '') + ' · ' + tree.path);
  if (tree.head) {
    console.log(git('log', '-1', '--format=%h %s', tree.head).trim());
    if (tree !== main && main.head) {
      const files = git('diff', '--name-only', main.head + '...' + tree.head).trim();
      if (files) console.log('Committed since common base\n' + files);
    }
  }
  if (!existsSync(tree.path)) {
    console.warn('Checkout missing. Check pending work manually.');
    process.exitCode = 1;
    continue;
  }
  let found = false;
  for (const lane of ['astra','claude','fable','neon']) {
    const file = join(tree.path, 'dev/project/handoffs/team', lane + '.md');
    if (!existsSync(file)) continue;
    const note = read(file);
    if (!note || seen.has(note)) continue;
    found = true;
    seen.add(note);
    console.log('\n' + file + '\n' + note);
  }
  if (!found) console.log('No distinct written update in this checkout. Read status is unknown.');
}
console.log('\nBefore editing, record your own start, files and replies. Recheck before integration.');
