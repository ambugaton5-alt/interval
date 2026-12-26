const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
module.exports = async test => {
  const browser = await chromium.launch({executablePath:process.env.CHROME || undefined, args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
  try {
    const page = await browser.newPage({viewport:{width:1720,height:900}}), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:'+(process.env.PORT || 41760)+'/stage.html?flat');
    const ready = () => page.waitForFunction(() => window.stage && stage.band.ready() && stage.list?.length, null,{timeout:60000});
    await ready();
    await test(page, ready);
    assert.deepEqual(errors, []);
  } finally { await browser.close() }
};
