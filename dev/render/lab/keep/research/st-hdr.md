# Brighter than white: HDR canvas (23 Dec 2026)
- Chrome 129 and later: a WebGPU canvas configured with format rgba16float and toneMapping { mode: 'extended' } may show values above 1, brighter than the page's white, on a screen that can. https://developer.chrome.com/blog/new-in-webgpu-129
- The default, 'standard', cuts everything at 1. MDN: not available in every common browser. https://developer.mozilla.org/docs/Web/API/GPUCanvasContext/configure
- Not found: how it behaves on Windows, or together with display-p3. Has to be tried on the card, so after the restart.
- What it could give: the heart of a lit piece and the window in the glaze really brighter than the paper, instead of the film squeezing them under it. The film (show.wgsl curve, fit) would need a second ending with a higher top. Ordinary screens keep the present one.
- Owner's monitor reports itself as Samsung C34J79x. From memory, not looked up: quantum-dot, wider colour than sRGB, no real HDR. If so, HDR brings nothing at this desk, and unless Windows has a colour profile for it, saturated colours look stronger there than the numbers here say. Be careful with the lit green.
