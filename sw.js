/* passthrough for subresources, inline apache icons */
const BACKEND = 'https://liming.pythonanywhere.com';
const ICONS = {"blank.gif": "R0lGODlhAQABAIEAAAAAAAAAAAAAAAAAACH5BAEAAAAALAAAAAABAAEAAAgEAAEEBAA7", "folder.gif": "R0lGODlhFAAWAIIAAP/eWQAAAKCCFP/rlkECqu6hCgAAAAAAACH5BAEAAAEALAAAAAAUABYAQAhhAAMIHEiwoEEBABIqXMgQgACBCBtKTPgwgIABGDNWNEgw4sSGFQWIHEmy5EiOKDmaFPkx5EeJLl8yjClT4caUOFfeRHkxI0adJy3WXEhzaNGaR2Umfbm0JcShNnGmLEAgIAA7", "unknown.gif": "R0lGODlhFAAWAIIAAH9OaAAAAEZGRv///zM6cn4KRgAAAAAAACH5BAEAAAEALAAAAAAUABYAQAhnAAMIHEiwoMEAAgAoBDCgYcOFCgUQTAixIkSJAylatIhRoMaNFycKGEmypMmDKFN+BBlxIsuKHRG+DJlx5sKYKXMiNMmzpEubAGKuZCkUaNCfNosCLerQoUKnR2suRToTp06CBQgEBAA7", "text.gif": "R0lGODlhFAAWAIIAAP///wAAAFpaWnh4giZT+EKFYgAAAAAAACH5BAEAAAEALAAAAAAUABYAQAhrAAMIHEiwoEGBAgAMWMiwIQABBhMCmEix4sOIFjNeLChRI0WIHAWIHElyJEaPH0+i3EiwI0qQLRU2nMlyoEuPMG2W3ClS5UuMM2nmRLhy4tAANzUeTRjU4dKiNYkWfdqUYVSkUI8e3FqAQEAAOw==", "compressed.gif": "R0lGODlhFAAWAIIAAAAAAFputDw8PP///zSctTay5gAAAAAAACH5BAEAAAAALAAAAAAUABYAQAhsAAEIHEiwoEEAAgIoXBhgAEOFAggmfNiQYsSBAjJq3MjxosCJDx0+9HiwpMmTB0FSHClxpUiGJFUufLkw5sqVJFHq3NnyJkuMLi32DCkUaMMBSJMqDWCTIk2IQxk+ZRrVJ1WMHbNm5GmQQIGAADs=", "back.gif": "R0lGODlhFAAWAIEAAAAAAEZutBVaJ41EOiH5BAEAAAAALAAAAAAUABYAQAhEAAEIHEiwoMGDARIqPMgQgMIADSNClPjwYcSLGDNSTHixosWMHjUWnCiypEmGHDVWBBmyocePHVuyXGgy5cmbBQUMCAgAOw==", "dir.gif": "R0lGODlhFAAWAIIAAP/eWQAAAKCCFP/rlu8ypfhB3AAAAAAAACH5BAEAAAEALAAAAAAUABYAQAhhAAMIHEiwoEEBABIqXMgQgACBCBtKTPgwgIABGDNWNEgw4sSGFQWIHEmy5EiOKDmaFPkx5EeJLl8yjClT4caUOFfeRHkxI0adJy3WXEhzaNGaR2Umfbm0JcShNnGmJFAgIAA7", "binary.gif": "R0lGODlhFAAWAIIAAAAAANLSvlpaWnhaPAN64mzm+gAAAAAAACH5BAEAAAAALAAAAAAUABYAQAhrAAEIHEiwoEGBAgIoXMhQoQCDCRtKfFgwokSGFAkmHMCxo8cAGQcKGEmyZEmIJlOOhHixYUiEATzKHACSZcuFLwFYvJnzoM+KN3HaDJpzZ8uiMWd2rAlU6VKkQZlqjCpVJFWoRH9qFViAQEAAOw=="};
const SKIP = new Set(['/sw.js', '/robots.txt', '/CNAME', '/404.html']);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

function gif(b64) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Response(arr, { status: 200, statusText: 'OK',
    headers: { 'content-type': 'image/gif', 'cache-control': 'max-age=86400' } });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  let u;
  try { u = new URL(req.url); } catch (_) { return; }
  if (u.origin !== self.location.origin) return;
  if (u.pathname.indexOf('/icons/') === 0) {
    const nm = u.pathname.slice(7);
    if (ICONS[nm]) { event.respondWith(gif(ICONS[nm])); return; }
  }
  if (req.mode === 'navigate') return;
  if (SKIP.has(u.pathname)) return;
  event.respondWith(proxy(req, u));
});

const KEEP_REQ = new Set(['accept', 'accept-language', 'content-type', 'range', 'if-none-match', 'if-modified-since']);

async function proxy(req, u) {
  const target = BACKEND + u.pathname + u.search;
  const headers = new Headers();
  for (const [k, v] of req.headers) {
    if (v === null) continue;
    if (!KEEP_REQ.has(k.toLowerCase())) continue;
    try { headers.set(k, v); } catch (_) {}
  }
  let body = null;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    try { body = await req.arrayBuffer(); } catch (_) { body = null; }
  }
  let r;
  try {
    r = await fetch(target, { method: req.method, headers: headers, body: body,
      mode: 'cors', redirect: 'follow', credentials: 'omit', cache: 'no-store' });
  } catch (err) {
    return new Response('<!DOCTYPE html>\n<html><head><title>503 Service Unavailable</title></head>' +
      '<body><h1>Service Unavailable</h1></body></html>\n',
      { status: 503, statusText: 'Service Unavailable', headers: { 'content-type': 'text/html' } });
  }
  const h = new Headers();
  for (const [k, v] of r.headers) {
    const lk = k.toLowerCase();
    if (lk === 'content-encoding' || lk === 'content-length' || lk === 'transfer-encoding' ||
        lk === 'connection' || lk === 'location' || lk === 'set-cookie' || lk === 'server' ||
        lk === 'via' || lk === 'x-served-by') continue;
    try { h.append(k, v); } catch (_) {}
  }
  h.set('server', 'Apache/2.4.52 (Ubuntu)');
  const status = (r.status >= 100 && r.status <= 599) ? r.status : 502;
  return new Response(r.body, { status: status, statusText: r.statusText || '', headers: h });
}
