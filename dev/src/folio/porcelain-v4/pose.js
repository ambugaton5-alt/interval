// Use the pose submitted to the shadow field, including in-flight scale.
  function emitter(s,a) {
    const {k}=a, o=s.clay.offsets.get(k), p=s.livePrev;
    if (p && o!==undefined) return {x:p[o], y:p[o+1], radius:p[o+3]*s.mMed};
    return {x:k.x, y:k.y, radius:k.M*(a.swell||1)};
  }
