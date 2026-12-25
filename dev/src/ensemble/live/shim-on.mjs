// The app's amp and listener files register themselves as audio nodes. Here they
// run inside one node instead, unmodified: keep their classes, skip the registering.
const G = globalThis; G.__iv = { classes: {}, Real: G.AudioWorkletProcessor, reg: G.registerProcessor };
G.AudioWorkletProcessor = class { constructor() { this.port = { postMessage: v => { this.reply = v; } }; } };
G.registerProcessor = (n, c) => { G.__iv.classes[n] = c; };
