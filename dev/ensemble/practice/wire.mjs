// Carries the sound from the program to the desk without passing through the page, so a busy page never makes a gap.
let ws = null, desk = null; const early = [];
onmessage = e => {
  const m = e.data; if (m.k === 'open') { desk = m.desk; desk.onmessage = x => ws?.readyState === 1 && ws.send(JSON.stringify(x.data)); ws = new WebSocket(m.url); ws.binaryType = 'arraybuffer'; ws.onopen = () => { for (const x of early.splice(0)) ws.send(x); postMessage({ k: 'open' }); }; ws.onclose = () => postMessage({ k: 'closed' });
    ws.onmessage = x => { if (x.data instanceof ArrayBuffer) return desk.postMessage(x.data, [x.data]); const v = JSON.parse(x.data); if (['desk', 'run', 'hush', 'make'].includes(v.k)) desk.postMessage(v); else postMessage(v); }; return; }
  const t = JSON.stringify(m); ws?.readyState === 1 ? ws.send(t) : early.push(t);
};
