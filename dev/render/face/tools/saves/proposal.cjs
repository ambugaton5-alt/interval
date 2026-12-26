'use strict';
// Rehearsal only. Apply the proposed changes for Claude to two temporary copies.
// Nothing is written in the checkout. Serve only to these disposable contexts.
const {mkdtempSync,cpSync,readFileSync,rmSync} = require('node:fs');
const {join,resolve} = require('node:path');
const {execFileSync} = require('node:child_process');
module.exports = async browser => {
  const root = mkdtempSync(join(require('node:os').tmpdir(),'saves-'));
  try {
    const files = ['keep','stage'].map(name => {
      const dest = join(root,'dev/render/face',name + '.js');
      cpSync(resolve(__dirname,'../../' + name + '.js'),dest);
      execFileSync('git',['apply',join(__dirname,name + '.patch')],{cwd:root});
      return {name,body:readFileSync(dest)};
    });
    const create = browser.newContext.bind(browser);
    browser.newContext = async options => {
      const c = await create(options);
      for (const {name,body} of files)
        await c.route('**/' + name + '.js',r => r.fulfill({body,contentType:'text/javascript'}));
      return c;
    };
    console.log('REHEARSAL ONLY: keep.patch and stage.patch served in disposable contexts');
  } finally { rmSync(root,{recursive:true,force:true}); }
};
