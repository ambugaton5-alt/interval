// This trial owns a single texture unit per card program. Load only the
// selected bake, and only when an eligible neck asks to draw it.
const Afterlight = (() => {
  const query = new URLSearchParams(location.search);
  const requested = query.get('finish');
  const mode = ['black', 'ivory'].includes(requested) ? requested : 'mixed';
  const night = query.get('nightFinish');
  const nightFinish = ['ivory', 'bevel', 'mixed'].includes(night) ? night : null;
  const on = key => query.get(key) === '1';
  const switches = Object.freeze({
    nightFinish, smoke: on('smoke'), neutral: query.get('neutral') === '2' ? 2 : +on('neutral'), quiet: on('quiet'),
    filter: on('filter'), linear: on('linear'), directional: on('directional'), inkLight:on('inkLight')
  });
  const {linear, smoke, neutral, quiet, filter, directional} = switches;
  const url = linear ? AfterlightAsset?.url : '/*@@ATLAS@@*/';
  const stats = globalThis.afterlightStats = {switches, url, state: 'idle', uploads: []};
  const waiting = new Set();
  let image;

  async function load() {
    stats.state = 'loading';
    const start = performance.now();
    try {
      if (linear) {
        if (!url || AfterlightAsset.width !== 512 || AfterlightAsset.height !== 1024)
          throw Error('missing or incompatible bake');
        const response = await fetch(url, {mode: 'same-origin'});
        if (!response.ok) throw Error('bake HTTP ' + response.status);
        const data = await response.arrayBuffer();
        stats.bytes = data.byteLength;
        stats.requestMs = performance.now() - start;
        const hash = await crypto.subtle.digest('SHA-256', data);
        stats.sha256 = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('');
        if (stats.sha256 !== AfterlightAsset.sha256) throw Error('bake checksum mismatch');
        image = await createImageBitmap(new Blob([data], {type: 'image/webp'}),
          {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
      } else {
        image = new Image();
        image.src = url;
        await image.decode();
      }
      if (image.width !== 512 || image.height !== 1024) throw Error('invalid atlas dimensions');
      stats.decodedBytes = image.width * image.height * 4;
      stats.readyMs = performance.now() - start;
      stats.state = 'ready';
    } catch (error) {
      image?.close?.();
      image = null;
      stats.state = 'fallback';
      stats.reason = error.message;
      console.warn('[interval lit] glaze texture unavailable', error.message);
    }
    for (const s of waiting) if (s.host.isConnected && s.ready) s.schedule(true);
    waiting.clear();
  }

  function available(s) {
    if (stats.state === 'ready') return true;
    if (stats.state !== 'fallback') waiting.add(s);
    if (stats.state === 'idle') load();
    return false;
  }

  function bindTexture(gl, program) {
    const slot = 7;
    if (program.glaze) {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, program.glaze);
      gl.activeTexture(gl.TEXTURE0);
      return;
    }
    const start = performance.now();
    if (!image || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) <= slot ||
        gl.getParameter(gl.MAX_TEXTURE_SIZE) < image.height) throw Error('glaze texture unsupported');
    const texture = gl.createTexture();
    if (!texture) throw Error('glaze texture allocation failed');
    gl.activeTexture(gl.TEXTURE0 + slot);
    try {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (linear) {
        AfterlightLevels(gl, image);
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      gl.uniform1i(gl.getUniformLocation(program.p,'u_glaze'), slot);
      if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('glaze texture upload failed');
      program.glaze = texture;
      // Includes mip construction and upload submission, not a GPU fence.
      stats.uploads.push({submissionMs: performance.now() - start, mipBytes: 2796204});
    } catch (error) {
      gl.deleteTexture(texture);
      stats.reason = error.message;
      throw error;
    } finally {
      gl.activeTexture(gl.TEXTURE0);
    }
  }

  // Reuse the family selector for targets, custom dyes, rests and outlined
  // pieces. Only a real chord-tone circle changes glaze in the night trial.
  const black = {id:7, black:true, lamp:[1,.318,.069], dye:[.184,.18,.177]};
  let ivory;
  function paint(role, normal) {
    if (role === 'tone') ivory = {...normal, id:6, dye:[.015,.034,.054]};
    return mode === 'black' || (role === 'tone' && mode !== 'ivory') ? black : normal;
  }
  function begin(s) {
    const clay = Porcelain.begin(s);
    if (clay && s.night && nightFinish) {
      for (const [k, body] of clay.selected) {
        if ((body.id === 6 || body.id === 7) && k.type === 1 &&
            IntervalMarks.roleOf(k.el.__n) === 'tone') {
          clay.selected.set(k, nightFinish === 'ivory' ? ivory : black);
        }
      }
    }
    return clay;
  }
  function legend(s, shown) {
    Porcelain.legend(s, shown);
    if (!Porcelain.neck(s)) return;
    for (const el of [s.host, s.host.closest('.iv-jam-neck')]) {
      if (!el) continue;
      const style = shown && s.night ? nightFinish : null;
      if (style && el.dataset.nightFinish !== style) el.dataset.nightFinish = style;
      if (!style) el.removeAttribute('data-night-finish');
      el.toggleAttribute('data-smoke', !!(shown && s.night && smoke));
    }
  }
  function bind(gl, program, s) {
    if (switches.inkLight && linear) {
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, s.tInk);
      gl.activeTexture(gl.TEXTURE0);
    }
    // Immutable for this comparison. Context restoration creates a new program.
    if (program.afterlight) return;
    gl.uniform1i(gl.getUniformLocation(program.p,'u_print'),3);
    gl.uniform1f(gl.getUniformLocation(program.p,'u_inkLight'),+(switches.inkLight && linear));
    gl.uniform4f(gl.getUniformLocation(program.p,'u_afterlight'), +neutral, +quiet, +filter, +linear);
    gl.uniform4f(gl.getUniformLocation(program.p,'u_finish'), +smoke, +(nightFinish === 'bevel'),
      +directional, +(nightFinish === 'ivory'));
    program.afterlight = true;
  }
  // Programs and textures are shared across necks. A detached neck must
  // neither delete another neck's texture nor be retained while it loads.
  return {begin, legend, bind, release: s => waiting.delete(s),
    finish: {mode, paint, available, bind: bindTexture}};
})();
const Finish = Afterlight.finish;
