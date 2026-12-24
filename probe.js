const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  const base = 'https://xzx06601.j3.ink';
  const out = [];

  for (const path of ['/', '/workspace/', '/.env', '/workspace/llm-pretrain/', '/terminal']) {
    try {
      const r = await p.goto(base + path, { waitUntil: 'load', timeout: 45000 });
      await p.waitForTimeout(3500);
      const body = ((await p.textContent('body')) || '').replace(/\s+/g, ' ').trim();
      const h = r ? r.headers() : {};
      out.push('PATH ' + path + ' status=' + (r ? r.status() : 'n/a') + ' server=' + h['server'] +
        ' url=' + (p.url() === base + path ? 'SAME' : p.url()) +
        ' len=' + body.length + ' head=' + body.slice(0, 110));
    } catch (e) {
      out.push('PATH ' + path + ' FAIL ' + String(e).slice(0, 120));
    }
  }

  try {
    const img = await p.evaluate(async () => {
      const r = await fetch('/icons/back.gif', { cache: 'no-store' });
      const buf = await r.arrayBuffer();
      return r.status + ' bytes=' + buf.byteLength + ' ct=' + r.headers.get('content-type');
    });
    out.push('ICON ' + img);
  } catch (e) { out.push('ICON FAIL ' + String(e).slice(0, 120)); }

  try {
    const t = await p.evaluate(async () => {
      const r = await fetch('/api/terminal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cmd: 'whoami' })
      });
      const txt = await r.text();
      return r.status + ' ' + txt.replace(/\s+/g, ' ').slice(0, 300);
    });
    out.push('TERM ' + t);
  } catch (e) { out.push('TERM FAIL ' + String(e).slice(0, 140)); }

  out.push('SWCTRL=' + await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)));
  console.log(out.join('\n'));
  await b.close();
})();
