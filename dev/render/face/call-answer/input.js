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
