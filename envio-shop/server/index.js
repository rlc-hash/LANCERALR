'use strict';
const create = require('./app.js'), open = require('./store.js'), fs = require('node:fs'), path = require('node:path');
const E = process.env, demo = process.argv.includes('--demo'), file = E.DB || path.join(__dirname, '..', 'data', demo ? 'demo.db' : 'red.db');
fs.mkdirSync(path.dirname(file), { recursive: true });
const store = open(file), log = o => console.log(JSON.stringify({ t: new Date().toISOString(), ...o }));
if (demo && !store.list('tenant').length) { require('../js/seed.js'); store.tx(() => globalThis.Seed(store, { now: Date.now(), tenant: 'demo', hash: create.hash })); }
if (!store.list('tenant').length) { console.error('Falta crear la red: node server/admin.js crear "Nombre de la red" correo@dominio.mx https://dominio.mx'); process.exit(1); }
const srv = create({ store, secure: E.SECURE === '1', trustProxy: E.TRUST_PROXY === '1', hookSecret: E.HOOK_SECRET || '', log });
if (E.WA_TOKEN && E.WA_PHONE_ID && E.WA_TEMPLATE) { const run = require('./whatsapp.js')({ store, token: E.WA_TOKEN, phoneId: E.WA_PHONE_ID, template: E.WA_TEMPLATE, log }); setInterval(run, 5000).unref(); }
srv.on('error', e => { console.error(e.code === 'EADDRINUSE' ? 'El puerto ya está ocupado. Usa otro con PORT=8081' : e.message); process.exit(1); });
srv.listen(+E.PORT || 8080, () => log({ msg: 'Listo en http://localhost:' + srv.address().port }));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => srv.close(() => { store.close(); process.exit(0); }).closeIdleConnections() ?? setTimeout(() => process.exit(0), 5000).unref());
