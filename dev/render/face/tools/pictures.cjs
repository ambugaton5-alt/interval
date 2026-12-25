'use strict'
// PW=/path/to/playwright PORT=41767 node tools/pictures.cjs
// Shared geometry checks use the printed glyphs, with the old questions
// and the chord under the raised note checked against each written score.
const { sweep } = require('../pictures/far-page.cjs')
sweep(true).catch(e=>{console.error(e);process.exitCode=1})
