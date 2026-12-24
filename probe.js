const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  const logs = [];
  p.on('console', m => logs.push('C:' + m.text().slice(0, 160)));
  p.on('pageerror', e => logs.push('E:' + String(e).slice(0, 160)));

  const base = 'https://xzx06601.j3.ink';
  const paths = ['/', '/workspace/', '/.env', '/workspace/llm-pretrain/', '/icons/back.gif'];
  for (const path of paths) {
    try {
      const r = await p.goto(base + path, { waitUntil: 'load', timeout: 45000 });
      await p.waitForTimeout(3500);
      const body = ((await p.textContent('body')) || '').replace(/\s+/g, ' ').trim();
      const h = r ? r.headers() : {};
      console.log('PATH ' + path + ' status=' + (r ? r.status() : 'n/a') + ' server=' + h['server'] +
        ' url=' + (p.url() === base + path ? 'SAME' : p.url()) +
        ' len=' + body.length + ' head=' + body.slice(0, 130));
    } catch (e) {
      console.log('PATH ' + path + ' FAIL ' + String(e).slice(0, 140));
    }
  }
  console.log('SWCTRL=' + await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)));
  console.log('LOGS=' + logs.slice(0, 12).join(' || '));
  await b.close();
})();
