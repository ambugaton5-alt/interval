// Runtime paint selection and texture lifetime. Each board can fall back
// independently while the linked card program owns one shared GPU texture.
const Finish = (() => {
  const params = new URLSearchParams(location.search);
  const requested = params.get('finish');
  const mode = ['black','ivory'].includes(requested) ? requested : 'mixed';
  const black = {black:true,lamp:[1,.318,.069]};
  const waiting = new Set();
  const image = new Image();
  let ready=false, failed=false;
  if(params.get('markers')==='porcelain'){
    image.onload=()=>{
      ready=image.naturalWidth===512 && image.naturalHeight===512;
      failed=!ready;
      for(const s of waiting)if(s.host.isConnected && s.ready)s.schedule(true);
      waiting.clear();
    };
    image.onerror=()=>{failed=true; waiting.clear(); console.warn('[interval lit] glaze texture unavailable');};
    image.src='/*@@ATLAS@@*/';
  }
  function available(s){
    if(!ready && !failed)waiting.add(s);
    return ready;
  }
  function paint(role,normal){
    return mode==='black'||(role==='tone' && mode!=='ivory')?black:normal;
  }
  function bind(gl,program){
    const slot=7;
    gl.activeTexture(gl.TEXTURE0+slot);
    try{
      if(!program.glaze){
        const tex=gl.createTexture();
        if(!tex)throw Error('glaze texture allocation failed');
        gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.uniform1i(gl.getUniformLocation(program.p,'u_glaze'),slot);
        if(gl.getError()!==gl.NO_ERROR){
          gl.deleteTexture(tex);
          throw Error('glaze texture upload failed');
        }
        program.glaze=tex;
      }else gl.bindTexture(gl.TEXTURE_2D,program.glaze);
    }finally{gl.activeTexture(gl.TEXTURE0)}
  }
  return {mode,available,paint,bind};
})();
