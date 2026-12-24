// The atlas is a log encoding of incoming light. A WebGL 1 driver would
// average log codes when generating mips, which loses narrow bright peaks.
// 128 × 128 padded tiles stay aligned until one texel remains per tile.
function AfterlightLevels(gl, image) {
  let w = image.width, h = image.height;
  if (w !== 512 || h !== 1024) throw Error('Invalid Afterlight atlas');
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  let data = ctx.getImageData(0, 0, w, h).data;
  canvas.width = canvas.height = 0;
  const linear = Float32Array.from({length: 256}, (_, i) => (321 ** (i / 255) - 1) / 64);
  const gain = 255 / Math.log2(321);
  let bytes = 0;
  for (let level = 0;; level++) {
    gl.texImage2D(gl.TEXTURE_2D, level, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE,
      new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
    bytes += data.byteLength;
    if (h === 1) break;
    const width = Math.max(1, w / 2);
    const next = new Uint8Array(width * h * 2);
    const step = w > 1 ? 4 : 0;
    for (let i = 0; i < next.length; i += 4) {
      const j = 8 * (i / 4 % width) + 8 * w * Math.floor(i / (4 * width));
      for (let c = 0; c < 3; c++) {
        const k = j + c;
        const sum = linear[data[k]] + linear[data[k + step]]
          + linear[data[k + 4 * w]] + linear[data[k + 4 * w + step]];
        next[i + c] = Math.round(gain * Math.log2(1 + 16 * sum));
      }
      next[i + 3] = 255;
    }
    w = width;
    h /= 2;
    data = next;
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return bytes;
}
