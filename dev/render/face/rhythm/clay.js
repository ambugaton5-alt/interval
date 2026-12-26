// Orthographic bake in linear light. A turned clay disc on card under a broad
// upper-left window. One reusable impression per pigment and size of lamp.
const cache = new Map()
// How far a point is from the middle, 1 at the edge, and which way is out: a round piece, or a six-sided one.
const round = (x, y) => { const d = Math.hypot(x, y); return [d, x / (d || 1), y / (d || 1)] }
const hex = (x, y) => { const a = Math.abs(x), b = Math.abs(y), p = b / .93, q = (a * .866 + b * .5) / .93, m = Math.max(p, q, Math.hypot(x, y) / 1.035); return p > q ? [m, 0, Math.sign(y)] : [m, Math.sign(x) * .866, Math.sign(y) * .5] }
export function clay(colour, night = false, shape = '') {
  const key = colour + night + shape, far = shape === 'hex' ? hex : round, within = (x, y, k) => far(x, y)[0] ** 2 < k
  if (cache.has(key)) return cache.get(key)
  const canvas = document.createElement('canvas')
  const size = canvas.width = canvas.height = 224
  const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(size, size)
  const base = colour.match(/../g).map(h => parseInt(h, 16))
  let seed = 52
  const grain = () => ((seed = Math.imul(16807, seed) >>> 0) / 4294967296 - .5)
  const rays = Array.from({ length: 64 }, (_, i) => {
    const theta = i * 2.39996, r = Math.sqrt((i + .5) / 64) * (night ? .69 : .46)
    return [(night ? .68 : .46) + r * Math.cos(theta), (night ? .94 : .64) + r * Math.sin(theta)]
  })
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = i / 70 - 1.6, y = j / 70 - 1.6, k = (j * size + i) * 4
    const [d, ox, oy] = far(x, y), edge = (d - .825) / .175
    if (d > 1) {
      // Test the silhouette of the foot and shoulder against area light samples.
      let dark = 0
      for (const [u,v] of rays) {
        if (within(x-.19*u, y-.19*v, .994) || within(x-.29*u, y-.29*v, .912)) dark++
      }
      pixels.data[k+3] = 255 * Math.min(.92, (.38*Math.exp(-12*(d-1)) + dark/115) * (night ? 1.5 : 1))
      continue
    }
    const noise = grain()+grain()+grain()
    const a = d*.105 + Math.asin(Math.max(0,edge)) + .028*noise
    const side = Math.sin(a), nx=ox*side, ny=oy*side, nz=Math.cos(a)
    const direct = Math.max(0, -.38*nx-.53*ny+.76*nz)
    const spec = Math.max(0,-.204*nx-.283*ny+.937*nz)**28
    const light = (.14 + .13*nz + .96*direct) * (night ? .85 : 1)
    for (let q=0;q<3;q++) {
      const diffuse=(base[q]/255)**2.2 * light
      const gloss=.066*spec+.033*(1-nz)**3
      pixels.data[k+q]=255*(diffuse+gloss)**(1/2.2)+noise*4
    }
    pixels.data[k+3] = 255
  }
  ctx.putImageData(pixels,0,0)
  const url = 'url('+canvas.toDataURL()+')'
  cache.set(key,url)
  return url
}
