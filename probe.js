const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const logs = [];
  p.on('console', m => logs.push('C:' + m.text().slice(0, 160)));
  p.on('pageerror', e => logs.push('E:' + String(e).slice(0, 160)));
  p.on('requestfailed', r => logs.push('F:' + r.url().slice(0, 70) + ' ' + (r.failure() || {}).errorText));

  let st = 'n/a';
  try {
    const resp = await p.goto('https://xzx06601.j3.ink/', { waitUntil: 'load', timeout: 60000 });
    st = resp ? resp.status() : 'null';
    const h = resp ? resp.headers() : {};
    console.log('ROOT status=' + st + ' server=' + h['server']);
  } catch (e) {
    console.log('ROOT FAIL ' + String(e).slice(0, 160));
  }
  await p.waitForTimeout(4000);

  const pf = await p.evaluate(async () => {
    try {
      const r = await fetch('https://liming.pythonanywhere.com/', { mode: 'cors', credentials: 'omit' });
      const t = await r.text();
      return 'ok ' + r.status + ' acao=' + r.headers.get('access-control-allow-origin') + ' len=' + t.length;
    } catch (e) {
      return 'err ' + e.message;
    }
  });
  console.log('PAGEFETCH=' + pf);

  const swf = await p.evaluate(async () => {
    const url = 'https://liming.pythonanywhere.com/robots.txt';
    try {
      const r = await fetch(url, { mode: 'cors', credentials: 'omit' });
      return 'swctx ok ' + r.status + ' len=' + (await r.text()).length;
    } catch (e) {
      return 'swctx err ' + e.message + ' name=' + e.name;
    }
  });
  console.log('PAGEFETCH2=' + swf);

  try {
    const r2 = await p.goto('https://xzx06601.j3.ink/robots.txt', { waitUntil: 'load', timeout: 45000 });
    console.log('ROBOTS status=' + (r2 ? r2.status() : 'null') + ' body=' + ((await p.textContent('body')) || '').slice(0, 200).replace(/\s+/g, ' '));
  } catch (e) {
    console.log('ROBOTS FAIL ' + String(e).slice(0, 160));
  }

  console.log('URL=' + p.url());
  console.log('LOGS=' + logs.slice(0, 15).join(' || '));
  await b.close();
})();
