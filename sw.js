const BACKEND = 'https://liming.pythonanywhere.com';
const SKIP = new Set(['/sw.js', '/robots.txt', '/CNAME']);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  let u;
  try { u = new URL(req.url); } catch (_) { return; }
  if (u.origin !== self.location.origin) return;
  if (SKIP.has(u.pathname)) return;
  event.respondWith(proxy(req, u));
});

const DROP_REQ = new Set(['host', 'connection', 'content-length', 'origin', 'referer',
  'accept-encoding', 'sec-fetch-site', 'sec-fetch-mode', 'sec-fetch-dest',
  'sec-fetch-user', 'service-worker']);

async function proxy(req, u) {
  const target = BACKEND + u.pathname + u.search;
  const headers = new Headers();
  for (const [k, v] of req.headers) {
    if (DROP_REQ.has(k.toLowerCase())) continue;
    try { headers.set(k, v); } catch (_) {}
  }
  let body = null;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    try { body = await req.arrayBuffer(); } catch (_) { body = null; }
  }
  let r;
  try {
    r = await fetch(target, {
      method: req.method,
      headers: headers,
      body: body,
      redirect: 'follow',
      credentials: 'omit',
      cache: 'no-store'
    });
  } catch (err) {
    return new Response(
      '<!DOCTYPE html>\n<html><head><title>503 Service Unavailable</title></head>' +
      '<body><h1>Service Unavailable</h1><p>The server is temporarily unable to service ' +
      'your request due to maintenance downtime or capacity problems. Please try again later.</p>' +
      '</body></html>\n',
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
  return new Response(r.body, {
    status: status,
    statusText: r.statusText || '',
    headers: h
  });
}
