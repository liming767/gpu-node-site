const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ignoreHTTPSErrors: false });
  const p = await ctx.newPage();
  const logs = [];
  p.on('console', m => logs.push('C:' + m.text().slice(0, 200)));
  p.on('pageerror', e => logs.push('E:' + String(e).slice(0, 200)));
  p.on('requestfailed', r => logs.push('F:' + r.url().slice(0, 80) + ' ' + (r.failure() || {}).errorText));

  let st = 'n/a';
  try {
    const resp = await p.goto('https://xzx06601.j3.ink/', { waitUntil: 'load', timeout: 60000 });
    st = resp ? resp.status() : 'null';
    const h = resp ? resp.headers() : {};
    console.log('ROOT status=' + st + ' server=' + h['server'] + ' ct=' + h['content-type']);
  } catch (e) {
    console.log('ROOT FAIL ' + String(e).slice(0, 200));
  }
  await p.waitForTimeout(5000);
  console.log('URL=' + p.url());
  console.log('TITLE=' + await p.title());
  console.log('BODYLEN=' + ((await p.textContent('body')) || '').length);
  console.log('TEXT=' + ((await p.textContent('body')) || '').replace(/\s+/g, ' ').slice(0, 400));
  console.log('SWCTRL=' + await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)));

  for (const path of ['workspace/', '.env', 'icons/blank.gif', 'nvidia-smi']) {
    try {
      const r = await p.goto('https://xzx06601.j3.ink/' + path, { waitUntil: 'load', timeout: 45000 });
      const hh = r ? r.headers() : {};
      const body = ((await p.textContent('body')) || '').replace(/\s+/g, ' ');
      console.log('SUB /' + path + ' status=' + (r ? r.status() : 'null') + ' server=' + hh['server'] + ' len=' + body.length + ' head=' + body.slice(0, 120));
    } catch (e) {
      console.log('SUB /' + path + ' FAIL ' + String(e).slice(0, 160));
    }
  }
  console.log('LOGS=' + logs.slice(0, 20).join(' || '));
  await b.close();
})();
