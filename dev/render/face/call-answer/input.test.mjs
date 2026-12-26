import test from 'node:test'
import assert from 'node:assert/strict'
import { attach } from './input.js'

test('opening a different socket while playing replaces the old clock offset', async () => {
  const messages = []
  const client = {
    ctx: { baseLatency: .01, outputLatency: .02 }, node: {},
    ask(k, { seconds }) { messages.push([k, Math.round(1000 * seconds)]) },
    listen(on, {stream, sensitivity}) { assert.equal(sensitivity, 2.5); messages.push([on, stream]) }
  }
  const source = (stream, latency) => ({ stream, track: {getSettings: () => ({ latency })} })
  await attach(client, source('split', .015))
  await attach(client, source('mono', .006))
  await attach(client, source('unknown'))
  assert.deepEqual(messages, [
    ['latency', 45], [true, 'split'], ['latency', 36], [true, 'mono'], ['latency', 30], [true, 'unknown']
  ])
  assert.deepEqual(client.node, {channelCount: 1, channelCountMode: 'explicit'})
})
