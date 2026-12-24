// WebView cannot download blob: URLs. Only the main page receives the native port.
(() => {
  function connect(event) {
    if (event.data !== 'interval-save' || !event.ports[0] || event.source) return;
    removeEventListener('message', connect);
    const port = event.ports[0], queue = [];
    let current, offset;
    function begin() {
      current = queue.shift();
      offset = 0;
      if (current) {
        try { port.postMessage('save:' + current.name); }
        catch { finish('failed'); }
      }
    }
    function finish(state) {
      current?.resolve?.(state);
      begin();
    }
    window.IntervalNativeSave = request => new Promise(resolve => {
      queue.push({...request,resolve});
      if (!current) begin();
    });
    addEventListener('pagehide', () => {
      for (const job of queue.splice(0)) job.resolve?.('failed');
      if (current) {
        current.resolve?.('failed');
        current = null;
        port.close();
        delete window.IntervalNativeSave;
      }
    });
    port.onmessage = async ({data}) => {
      if (['confirmed','cancelled','failed'].includes(data)) return finish(data);
      if (data === 'done') return finish('requested'); // older host, unknown outcome
      if (data !== 'next' || !current) return;
      const job = current;
      try {
        if (!offset) job.report?.('writing');
        const blob = await job.blob;
        if (job !== current) return;
        if (!blob) throw new Error('Missing export');
        if (offset >= blob.size) return port.postMessage('end');
        const reader = new FileReader();
        reader.onerror = reader.onabort = () => job === current && port.postMessage('error');
        reader.onload = () => job === current && port.postMessage('data:' + reader.result.split(',')[1]);
        reader.readAsDataURL(blob.slice(offset, offset + 98304));
        offset += 98304;
      } catch {
        port.postMessage('error');
      }
    };
    document.addEventListener('click', event => {
      const a = event.target.closest('a[download]');
      if (!a || a.protocol !== 'blob:') return;
      event.preventDefault();
      queue.push({name: a.download, blob: fetch(a.href).then(r => r.blob()).catch(() => null)});
      if (!current) begin();
    }, true);
  }
  addEventListener('message', connect);
})();
