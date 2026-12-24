'use strict';
// Makes Clay.cs from ../Reference.cs: a nearest-piece map for speed, paper settings, pressed dishes and raised strings.
const fs=require('fs'),path=require('path');let s=fs.readFileSync(path.join(__dirname,'../Reference.cs'),'utf8').replace(/\r\n/g,'\n');
const sub=(a,b)=>{if(s.split(a).length!==2)throw Error('expected once: '+a);s=s.replace(a,()=>b)};
sub('static unsafe class Reference','static unsafe class Clay');
sub('string shader = "Reference.hlsl"','float[] paper = { .0045f, .0030f, .0035f, .032f, 0f, 0f }; string shader = "Clay.hlsl"');
sub('case "--furnace"','case "--paper": for (int k = 0; k < 6; k++) paper[k] = F(args[++i]); break; case "--furnace"');
sub('float ppm, float[] cov)','float ppm, float[] cov, float[] dish, float[] rod, float[] k)');
sub('var bite = Blur(cov, w, h, 2);','var bite = Blur(cov, w, h, 1); var dent = Blur(dish, w, h, Math.Max(1, (int)(.16 * ppm)));');
sub('+ .0055f * Math.Max(-2.5f, Math.Min(2.5f, fine[i])) + .0065f * hill[i] + .005f * big[i] - .032f * bite[i]','+ k[0] * Math.Max(-2.5f, Math.Min(2.5f, fine[i])) + k[1] * hill[i] + k[2] * big[i] - k[3] * bite[i] * (k[5] > 0 && rod[i] > 0 ? 0 : 1) - k[4] * dent[i] + k[5] * rod[i]');
sub('float[] relief = Relief(pw, ph, ppm, cov);',`var dish = new float[pw * ph]; var rod = new float[pw * ph]; for (int i = 0; i < rod.Length; i++) { dish[i] = let[i * 4] / 255f; rod[i] = Math.Max(0, let[i * 4 + 2] - let[i * 4 + 1]) / 255f; }
    float[] rin = Dist(rod, pw, ph, true); for (int i = 0; i < rod.Length; i++) { float u = Math.Min(.22f, (float)Math.Sqrt(rin[i]) / ppm); rod[i] = rod[i] > 0 ? (float)Math.Sqrt(Math.Max(0, 2 * u * .22f - u * u)) / .22f : 0; }
    float[] relief = Relief(pw, ph, ppm, cov, dish, rod, paper);
    int gw = (int)Math.Ceiling(size[0] + 2 * margin), gh = (int)Math.Ceiling(size[1] + 2 * margin); var near = new float[gw * gh]; for (int y = 0; y < gh; y++) for (int x = 0; x < gw; x++) { float bd = 1e9f; for (int i = 0; i < pieces.Count; i++) { float dx = x + .5f - margin - pieces[i].x, dy = y + .5f - margin - pieces[i].y, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; near[y * gw + x] = i; } } }`);
sub('RangeType = 0, NumDescriptors = 4','RangeType = 0, NumDescriptors = 5');
sub('Srv(3, Tex(41, pw, ph, gl, 1), 41);','Srv(3, Tex(41, pw, ph, gl, 1), 41); Srv(7, Tex(41, gw, gh, near, 1), 41); Srv(4, keepNear, 41);');
s=s.replace('Srv(7, Tex(41, gw, gh, near, 1), 41); Srv(4, keepNear, 41);','Srv(4, Tex(41, gw, gh, near, 1), 41);');
sub('Uav(4, sum, 2); Uav(5, fin, 2);','Uav(5, sum, 2); Uav(6, fin, 2);');
sub('gpu + 4UL * inc','gpu + 5UL * inc');
sub('CreateCommittedResource(dev, 2, N.D3D12_RESOURCE_DESC.Buffer(4096, 0)','CreateCommittedResource(dev, 2, N.D3D12_RESOURCE_DESC.Buffer(16384, 0)');
fs.writeFileSync(path.join(__dirname,'Clay.cs'),s);
