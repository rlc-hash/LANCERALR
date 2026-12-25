'use strict';
process.env.TZ = process.env.TZ || 'America/Mexico_City';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
require('../js/domain.js'); require('../js/api.js');
const { handle } = globalThis.Api, ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const FILES = new Set(['/index.html', '/app.css', '/manifest.webmanifest', '/icon.svg', ...fs.readdirSync(path.join(ROOT, 'js')).map(f => '/js/' + f)]);
const HEAD = { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin', 'Permissions-Policy': 'camera=(self), geolocation=()', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" };
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hash = p => { const s = crypto.randomBytes(16); return s.toString('hex') + ':' + crypto.scryptSync(p, s, 32).toString('hex'); };
const verify = (p, h) => { const [s, k] = String(h || '').split(':'); if (!k) return false; return crypto.timingSafeEqual(crypto.scryptSync(p, Buffer.from(s, 'hex'), 32), Buffer.from(k, 'hex')); };
const AB = '23456789abcdefghjkmnpqrstuvwxyz', rnd = n => Array.from({ length: n }, () => AB[crypto.randomInt(AB.length)]).join('');
const DUMMY = hash('x');
const publicUser = u => ({ id: u.id, name: u.name, role: u.role, b: u.b, must: !!u.must });

module.exports = function create({ store, secure = false, trustProxy = false, hookSecret = '', log = () => {}, clock = Date.now }) {
  const hits = new Map(); /* límite de intentos por ventana */
  const limit = (key, max, ms) => { const now = clock(), r = hits.get(key); if (!r || r.end < now) { hits.set(key, { n: 1, end: now + ms }); return true; } return ++r.n <= max; };
  setInterval(() => { const n = clock(); for (const [k, r] of hits) if (r.end < n) hits.delete(k); store.session.sweep(n); }, 6e4).unref();
  const tenantFor = host => { const T = store.list('tenant'); return T.length === 1 ? T[0] : T.find(x => String(x.domain).replace(/^https?:\/\//, '').split('/')[0] === host); };
  const ck = (v, age) => `sid=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`;
  const send = (res, st, data, h) => { const b = JSON.stringify(data); res.writeHead(st, { ...HEAD, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h }); res.end(b); };
  const read = req => new Promise((ok, no) => { let n = 0; const a = []; req.on('data', d => { n += d.length; if (n > 256e3) { no(Object.assign(new Error('Demasiados datos'), { status: 413 })); req.destroy(); } else a.push(d); }); req.on('end', () => ok(Buffer.concat(a))); req.on('error', no); });

  function login(T, b, ip) {
    const id = String(b.id || '').trim(), pass = String(b.pass || ''), staff = id.includes('@');
    if (!limit('ip' + ip, 40, 9e5) || !limit('id' + id.toLowerCase(), 8, 9e5)) throw Object.assign(new Error('Demasiados intentos. Espera 15 minutos.'), { status: 429 });
    const phone = globalThis.Dom.digits(id).slice(-10);
    const u = staff ? store.list('user', { t: T.id, email: id.toLowerCase() })[0] : store.list('client', { t: T.id, code: id.toUpperCase() })[0] || (phone.length === 10 && store.list('client', { t: T.id }).find(c => c.phone === phone));
    const okPass = verify(pass, (u && (staff ? u.pass : u.pin)) || DUMMY), B = u && u.b ? store.get('branch', u.b) : null;
    if (!u || !okPass || (staff && !u.active) || (B && !B.active)) throw Object.assign(new Error(staff ? 'Correo o contraseña incorrectos' : 'Código o PIN incorrectos'), { status: 401 });
    hits.delete('id' + id.toLowerCase());
    const sid = crypto.randomBytes(32).toString('base64url'), age = staff ? 12 * 3600 : 90 * 86400;
    store.session.add(sha(sid), u.id, staff ? 'user' : 'client', clock() + age * 1000);
    return { cookie: ck(sid, age), user: publicUser(staff ? u : { ...u, role: 'cliente' }) };
  }
  function who(req, T) {
    const m = /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie || ''); if (!m) return [null, ''];
    const h = sha(m[1]), s = store.session.get(h); if (!s || s.exp < clock()) return [null, ''];
    const u = store.get(s.coll, s.uid); if (!u || u.t !== T.id || (s.coll === 'user' && !u.active)) return [null, ''];
    return [s.coll === 'user' ? u : { ...u, role: 'cliente' }, h];
  }
  const srv = http.createServer(async (req, res) => {
    const t0 = clock(), url = new URL(req.url, 'http://x'), ip = (trustProxy && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress; let p = url.pathname;
    try {
      if (p === '/health') { store.db.prepare('SELECT 1').get(); return send(res, 200, { ok: true }); }
      const T = tenantFor(req.headers.host); if (!T) return send(res, 404, { error: 'Red no configurada' });
      if (p === '/hooks/track' && req.method === 'POST') {
        const raw = await read(req), sig = Buffer.from(String(req.headers['x-signature'] || '')), exp = Buffer.from(crypto.createHmac('sha256', hookSecret || rnd(20)).update(raw).digest('hex'));
        if (!hookSecret || sig.length !== exp.length || !crypto.timingSafeEqual(sig, exp)) return send(res, 401, { error: 'Firma no válida' });
        return send(res, 200, handle({ store, user: null, tenant: T.id, now: clock(), rnd }, 'HOOK', 'track', JSON.parse(raw)));
      }
      if (p.startsWith('/api/')) {
        p = p.slice(4); let body = Object.fromEntries(url.searchParams);
        if (req.method !== 'GET') { const o = req.headers.origin; if (o && new URL(o).host !== req.headers.host) return send(res, 403, { error: 'Origen no permitido' }); if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Se espera JSON' }); try { body = JSON.parse(await read(req) || '{}'); } catch (e) { if (e.status) throw e; return send(res, 400, { error: 'JSON no válido' }); } if (!body || typeof body !== 'object' || Array.isArray(body)) body = {}; }
        const [user, sh] = who(req, T);
        if (p === '/login' && req.method === 'POST') { const r = login(T, body, ip); return send(res, 200, r.user, { 'Set-Cookie': r.cookie }); }
        if (p === '/logout') { if (sh) store.session.del(sh); return send(res, 200, { ok: true }, { 'Set-Cookie': ck('', 0) }); }
        if (p === '/me') return send(res, 200, user ? publicUser(user) : null);
        if (!user && !limit('pub' + ip, 120, 6e4)) return send(res, 429, { error: 'Demasiadas consultas. Espera un minuto.' });
        if (p === '/public/lead' && !limit('lead' + ip, 10, 36e5)) return send(res, 429, { error: 'Ya recibimos varias solicitudes tuyas. Escríbenos por WhatsApp.' });
        if (user?.must && p !== '/password' && p !== '/brand') return send(res, 403, { error: 'Primero cambia tu contraseña', must: true });
        const data = handle({ store, user, tenant: T.id, now: clock(), rnd, hash, verify, pin: () => String(crypto.randomInt(1e6)).padStart(6, '0'), temp: () => rnd(12), kill: (uid, keep) => store.session.kill(uid, keep ? sh : '') }, req.method, p, body);
        return send(res, 200, data);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Método no permitido' });
      if (p === '/') p = '/index.html'; if (!FILES.has(p)) return send(res, 404, { error: 'No existe' });
      const b = p === '/js/mode.js' ? "globalThis.MODE = 'server';" : fs.readFileSync(path.join(ROOT, p));
      res.writeHead(200, { ...HEAD, ...(secure ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}), 'Content-Type': TYPES[path.extname(p)], 'Cache-Control': 'no-cache' }); res.end(b);
    } catch (e) {
      const st = e.status || 500; if (st === 500) log({ err: e.stack, path: p }); if (!res.headersSent) send(res, st, { error: st === 500 ? 'Algo falló de nuestro lado. Intenta de nuevo.' : e.message, ...(e.data || {}) });
    } finally { log({ m: req.method, p, st: res.statusCode, ms: clock() - t0 }); }
  });
  return srv;
};
Object.assign(module.exports, { hash, verify, rnd });
