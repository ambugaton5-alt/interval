'use strict';
// The preview reads songs.json. Only this explicit CLI check contacts YouTube.
const assert = require('node:assert/strict');
const songs = require('../../../src/library/songs.json');

function validate(rows) {
  assert(Array.isArray(rows) && rows.length >= 16, 'Expected at least the 16 pilot songs');
  const ids = new Set(), videos = new Set();
  for (const row of rows) {
    for (const key of ['id', 'title', 'artist', 'skill', 'instrument', 'cue', 'video', 'uploader']) {
      const value = row[key];
      assert(typeof value === 'string' && value.trim() && value.trim() === value &&
             !/[<>\x00-\x1f]/.test(value), 'Invalid ' + key + ' for ' + row.id);
    }
    const {id, video, instrument, start, source} = row;
    assert(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) && !ids.has(id), 'Bad or duplicate song ID ' + id);
    assert(/^[A-Za-z0-9_-]{11}$/.test(video) && !videos.has(video), 'Bad or duplicate video for ' + id);
    ids.add(id);
    videos.add(video);
    assert(['guitar', 'uke', 'bass', 'banjo'].includes(instrument), 'Unknown instrument for ' + id);
    assert(Number.isSafeInteger(start) && start >= 0, 'Invalid start for ' + id);
    if (source !== undefined) assert(new URL(source).protocol === 'https:', 'Invalid reference for ' + id);
  }
  for (const [id, instrument, start] of [['creep', 'guitar', 10], ['heaven', 'guitar', 0], ['riptide', 'uke', 0]]) {
    const row = rows.find(r => r.id === id);
    assert(row && row.instrument === instrument && row.start === start && row.source, 'Review study ' + id);
  }
}

function key(s) {
  return s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function confirm(song) {
  const url = new URL('https://www.youtube.com/oembed');
  url.searchParams.set('url', 'https://www.youtube.com/watch?v=' + song.video);
  url.searchParams.set('format', 'json');
  const response = await fetch(url, {signal: AbortSignal.timeout(10000), redirect: 'error'});
  if (!response.ok) throw Error('oEmbed HTTP ' + response.status);
  const {type, provider_name, author_name, title} = await response.json();
  assert(type === 'video' && provider_name === 'YouTube', 'Unexpected oEmbed response');
  const result = author_name + ' • ' + title;
  assert(key(author_name) === key(song.uploader), 'Check channel • ' + result);
  assert(key(title).includes(key(song.title)), 'Check title • ' + result);
  return result;
}

async function main() {
  const args = process.argv.slice(2);
  assert(!args.length || (args.length === 1 && args[0] === '--online'), 'Usage: node check.cjs [--online]');
  validate(songs);
  console.log(songs.length + ' songs validated, including three practice studies.');
  if (!args.length) return;
  let errors = 0;
  for (const song of songs) {
    try {
      console.log(song.id, await confirm(song));
    } catch (e) {
      console.error(song.id, song.video, e.message, e.cause?.code || '');
      errors++;
    }
  }
  console.log((songs.length - errors) + '/' + songs.length + ' oEmbed metadata matches. Playback and region access untested.');
  if (errors) process.exitCode = 1;
}
if (require.main === module) main().catch(e => {console.error(e.message); process.exitCode = 1;});
module.exports = {validate, confirm};
