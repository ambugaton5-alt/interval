const fs = require('fs'), f = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/sheet.wgsl'; let s = fs.readFileSync(f, 'utf8'); const a = s.indexOf('  // How thick it lies:'), z = s.indexOf('  // The shadow of a string that has left the paper.'); if (a < 0 || z < 0) throw 1;
s = s.slice(0, a) + String.raw`  // How much of the spot is covered, and how thick the ink lies there: pushed up into a ridge at the edges, missing from the pits of the paper, thicker while it is fresh.
  let k = saturate(l.cov); let ridge = saturate((1. - l.edge) * 1.5); let thick = (1. - SKIP * smoothstep(-.1, .9, rough) * (1. - .8 * l.wet)) * (.90 + .22 * ridge + .30 * l.wet);
  let base = stock * (1. + MOTTLE * wave(mm * .30) + PITS * pap.z) * (1. - select(YULE, .0, night) * l.edge * (1. - k)); let tint = mix(base, l.wash.rgb, saturate(l.wash.a * (1. - .22 * rough)));
  let deep = mix(l.tone, l.tone * select(.72, .84, night), l.wet); let film = select(stock * exp(log(max(deep, vec3f(.002)) / stock) * thick), mix(tint, deep, saturate(1.06 - exp(-2.9 * thick))), night); let rho = mix(tint, film, k);
` + s.slice(z); fs.writeFileSync(f, s);
