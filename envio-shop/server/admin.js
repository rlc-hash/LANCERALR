'use strict';
const { hash, rnd } = require('./app.js'), open = require('./store.js'), fs = require('node:fs'), path = require('node:path');
const [cmd, ...a] = process.argv.slice(2), file = process.env.DB || path.join(__dirname, '..', 'data', 'red.db');
fs.mkdirSync(path.dirname(file), { recursive: true });
const s = open(file), now = Date.now();
if (cmd === 'crear' && a[1]) {
  const t = 'T' + rnd(8), pass = rnd(12); if (s.list('user', { email: a[1].toLowerCase() })[0]) { console.error('Ese correo ya tiene cuenta'); process.exit(1); }
  s.tx(() => { s.put('tenant', { id: t, t, at: now, name: a[0], color: '#00705a', domain: a[2] || 'http://localhost:8080', margin: 35, range: [20, 60], margins: {}, rates: {}, off: [], royalty: { mode: 'fija', amt: 0, pct: 0, free: 12 }, extras: [] }); s.put('user', { id: 'U' + rnd(10), t, b: '', at: now, name: 'Dirección', email: a[1].toLowerCase(), role: 'red', active: true, must: true, pass: hash(pass) }); });
  console.log(`Red "${a[0]}" creada.\nCorreo: ${a[1]}\nContraseña temporal: ${pass}`);
} else if (cmd === 'respaldo' && a[0]) { if (fs.existsSync(a[0])) { console.error('Ese archivo ya existe'); process.exit(1); } s.db.prepare('VACUUM INTO ?').run(a[0]); console.log('Respaldo guardado en ' + a[0]); }
else console.log('Uso:\n  node server/admin.js crear "Nombre" correo [dominio]\n  node server/admin.js respaldo archivo.db');
s.close();
