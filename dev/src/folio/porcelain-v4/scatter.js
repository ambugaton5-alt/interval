// Cache the low-frequency part of the engraving when the label mask
      // changes. Keep scale relative to the piece. No blur per animation frame.
      if (FL?.clayEnabled(s)) {
        const field=document.createElement('canvas');
        const scale=Math.min(1,12/Math.max(1,s.mMed*s.dpr));
        field.width=Math.ceil(maskCanvas.width*scale);
        field.height=Math.ceil(maskCanvas.height*scale);
        const ctx=field.getContext('2d');
        ctx.imageSmoothingQuality='high';
        ctx.filter='blur('+Math.max(.72,.112*s.mMed*s.dpr*scale)+'px)';
        ctx.drawImage(maskCanvas,0,0,field.width,field.height);
        s.tScatter??=tex();
        gl.activeTexture(gl.TEXTURE6);
        gl.bindTexture(gl.TEXTURE_2D,s.tScatter);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,field);
        setp();
      }
