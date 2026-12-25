'use strict';
/* Almacén sobre SQLite. Mismo contrato que MemStore en js/api.js. */
const { DatabaseSync } = require('node:sqlite');
const KEYS = ['client', 'guia', 'token', 'key', 'code', 'email'];
const sod = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
module.exports = function open(file) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS doc(coll TEXT NOT NULL,id TEXT NOT NULL,t TEXT,b TEXT,at INTEGER,open INTEGER,day INTEGER,c TEXT,price INTEGER,cost INTEGER,rating INTEGER,bad INTEGER,${KEYS.map(k => `"${k}" TEXT`).join(',')},json TEXT NOT NULL,PRIMARY KEY(id,coll));
    CREATE INDEX IF NOT EXISTS i_scope ON doc(coll,t,b,at); CREATE INDEX IF NOT EXISTS i_at ON doc(coll,t,at); CREATE INDEX IF NOT EXISTS i_open ON doc(coll,t,b) WHERE open=1;
    ${KEYS.map(k => `CREATE INDEX IF NOT EXISTS i_${k} ON doc(coll,t,"${k}") WHERE "${k}"<>'';`).join('')}
    CREATE INDEX IF NOT EXISTS i_agg ON doc(t,day,b,c,price,cost,rating,bad,at) WHERE coll='ship' AND open>=0;
    CREATE UNIQUE INDEX IF NOT EXISTS u_guia ON doc(t,guia) WHERE coll='ship' AND guia<>''; CREATE UNIQUE INDEX IF NOT EXISTS u_email ON doc(email) WHERE coll='user';
    CREATE TABLE IF NOT EXISTS session(h TEXT PRIMARY KEY,uid TEXT,coll TEXT,exp INTEGER); CREATE INDEX IF NOT EXISTS i_uid ON session(uid);`);
  const q = new Map(), P = sql => { let x = q.get(sql); if (!x) q.set(sql, x = db.prepare(sql)); return x; };
  const put = P(`INSERT OR REPLACE INTO doc(coll,id,t,b,at,open,day,c,price,cost,rating,bad,${KEYS.map(k => `"${k}"`).join(',')},json) VALUES(${Array(13 + KEYS.length).fill('?').join(',')})`);
  let depth = 0;
  return {
    db,
    get: (c, id) => { const r = P('SELECT json FROM doc WHERE coll=? AND id=?').get(c, String(id)); return r ? JSON.parse(r.json) : null; },
    put: (c, d) => { put.run(c, d.id, d.t ?? '', d.b ?? '', Math.floor(d.at || 0), c !== 'ship' ? 0 : d.cancel ? -1 : d.st < 4 ? 1 : 0, sod(d.at || 0), d.c ?? '', d.price || 0, d.cost || 0, d.rating || 0, d.ev?.some(e => e.bad) ? 1 : 0, ...KEYS.map(k => typeof d[k] === 'string' ? d[k] : ''), JSON.stringify(d)); },
    del: (c, id) => { P('DELETE FROM doc WHERE coll=? AND id=?').run(c, id); },
    list: (c, f = {}) => { const w = ['coll=?'], a = [c]; for (const k of ['t', 'b', ...KEYS]) if (f[k] !== undefined) { w.push(`"${k}"=?`); a.push(f[k]); if (KEYS.includes(k)) w.push(`"${k}"<>''`); } if (f.since !== undefined) { w.push('at>=?'); a.push(Math.floor(f.since)); } if (f.open) w.push('open=1'); return P('SELECT json FROM doc WHERE ' + w.join(' AND ')).all(...a).map(r => JSON.parse(r.json)); },
    agg: ({ t, since }) => P("SELECT b,day,c,COUNT(*) n,SUM(price) v,SUM(cost) k,SUM(bad) bad,SUM(rating) rs,SUM(rating>0) rn,MAX(at) last FROM doc WHERE coll='ship' AND open>=0 AND t=? AND day>=? GROUP BY day,b,c").all(t, sod(since)),
    tx: fn => { if (depth) return fn(); db.exec('BEGIN IMMEDIATE'); depth = 1; try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } finally { depth = 0; } },
    session: { add: (h, uid, coll, exp) => P('INSERT INTO session VALUES(?,?,?,?)').run(h, uid, coll, exp), get: h => P('SELECT * FROM session WHERE h=?').get(h), del: h => P('DELETE FROM session WHERE h=?').run(h), kill: (uid, keep) => P('DELETE FROM session WHERE uid=? AND h<>?').run(uid, keep || ''), sweep: now => P('DELETE FROM session WHERE exp<?').run(now) },
    close: () => db.close()
  };
};
