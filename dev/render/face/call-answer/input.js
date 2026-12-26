import { TROUBLE, lineLike } from '../listen.js'

// One capture. The page follows the band's pitch and release events, so
// there is only one reading of a bend or a second pick on the same fret.
export async function input(ctx, chosen = {}) {
  if (!navigator.mediaDevices?.getUserMedia) throw Error(TROUBLE.NotFoundError)
  let id = chosen?.id
  if (!id) {
    const devices = await navigator.mediaDevices.enumerateDevices().catch(() => [])
    id = devices.find(d => d.kind === 'audioinput' && lineLike(d.label))?.deviceId
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: {
    deviceId: id ? { exact: id } : undefined, channelCount: { ideal: chosen?.channel == null ? 1 : 2 },
    echoCancellation: false, autoGainControl: false, noiseSuppression: false
  } })
  const track = stream.getAudioTracks()[0]
  const channel = chosen?.channel
  const close = () => stream.getTracks().forEach(t => t.stop())
  const count = track.getSettings().channelCount
  if (!(count > 1 && Number.isInteger(channel) && channel >= 0 && channel < count))
    return { stream, track, close }
  // A two-input interface may have a second instrument on the other side.
  try {
    const source = ctx.createMediaStreamSource(stream)
    const mono = ctx.createMediaStreamDestination()
    mono.channelCount = 1
    const split = ctx.createChannelSplitter(count)
    source.connect(split).connect(mono, channel)
    return { stream: mono.stream, track, close() {
      close()
      source.disconnect()
      split.disconnect()
      mono.stream.getTracks().forEach(t => t.stop())
    } }
  } catch (e) {
    close()
    throw e
  }
}

// Play sets the clock before Listen has an input. Use the original track's
// latency even when the chosen socket reaches the band through a splitter.
// The worker receives these messages in order before it accepts any picks.
export async function attach(client, capture) {
  const { ctx, node } = client
  const seconds = (ctx.baseLatency || 0) + (ctx.outputLatency || 0) +
    (capture.track.getSettings().latency || 0)
  // Downmix at the worklet so automatic input hears either socket.
  node.channelCount = 1
  node.channelCountMode = 'explicit'
  // Quiet slurs often fall below the default transient gate on a dry DI.
  // Use the worklet's sensitive setting. Its noise-floor check still applies.
  await Promise.all([
    client.ask('latency', { seconds }),
    client.listen(true, { stream: capture.stream, sensitivity: 2.5 })
  ])
}
