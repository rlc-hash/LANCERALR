/* Datos de ejemplo: todo es inventado (personas, sucursales, importes). */
(function (g) {
'use strict';
g.Seed = function (store, opt) {
  const X = g.Dom, { D, H } = X, now = opt.now, t = opt.tenant, hash = opt.hash;
  let s0 = 77123; const R = () => { s0 |= 0; s0 = s0 + 0x6D2B79F5 | 0; let x = Math.imul(s0 ^ s0 >>> 15, 1 | s0); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(R() * a.length)], dig = n => Array.from({ length: n }, () => Math.floor(R() * 10)).join(''), L = '0123456789ABCDEFGHJKLMNPRSTUVWXY', al = n => Array.from({ length: n }, () => L[Math.floor(R() * 32)]).join('');
  const sod = x => { const d = new Date(x); d.setHours(0, 0, 0, 0); return +d; }, t0 = sod(now), som = k => { const d = new Date(t0); d.setDate(1); d.setMonth(d.getMonth() + k); return +d; };
  const guia = c => ({ DHL: () => '7' + dig(9), FedEx: () => '7' + dig(11), UPS: () => '1Z' + al(16), Estafeta: () => '8' + dig(21), Paquetexpress: () => 'MEX' + dig(10), 'J&T Express': () => 'JMX' + dig(12), Redpack: () => '5' + dig(8) })[c]();
  const T = { id: t, t, at: now, demo: true, name: opt.name || 'Envío Shop', color: '#00705a', domain: 'https://tudominio.mx', margin: 35, range: [20, 60], margins: {}, rates: {}, off: [], royalty: { mode: 'fija', amt: 250000, pct: 5, free: 12 }, extras: [{ id: 'caja', name: 'Caja de cartón', price: 3500 }, { id: 'burbuja', name: 'Plástico burbuja', price: 2500 }, { id: 'emplaye', name: 'Emplayado', price: 3000 }] };
  store.put('tenant', T);
  const B = [['Centro Guadalajara', 'Guadalajara', '44100', 'Rosa Ibarra', 5.4, 1.1], ['Zapopan Norte', 'Zapopan', '45100', 'Iván Lomelí', 4.6, 1.2], ['Moroleón', 'Moroleón', '38800', 'Karla Zavala', 4.9, 1.35], ['Tlaquepaque', 'Tlaquepaque', '45500', 'Óscar Nuño', 3.2, .95], ['León Campestre', 'León', '37150', 'Gabriela Ríos', 3.6, 1.05], ['Querétaro Juriquilla', 'Querétaro', '76230', 'Tomás Aguirre', 3.1, 1.15], ['Tecomán', 'Tecomán', '28100', 'Elvira Solís', 1.8, .55], ['Monterrey Cumbres', 'Monterrey', '64610', 'Raúl Garza', 3.9, 1.1], ['Puebla Angelópolis', 'Puebla', '72190', 'Nadia Flores', 2.6, .6], ['Puerto Vallarta', 'Puerto Vallarta', '48300', 'Hugo Peña', 2.1, 0], ['Mérida Altabrisa', 'Mérida', '97130', 'Celia Canto', 2.4, 1.2], ['Tijuana Río', 'Tijuana', '22010', 'Marco Arce', 2.9, 1]]
    .map(([name, city, cp, owner, vol, tr], i) => { const b = { id: 'S' + String(i + 1).padStart(2, '0'), t, b: '', at: now - (900 - i * 60) * D, name, city, cp, state: X.stateOf(cp), addr: `Av. Ejemplo ${120 + i * 37}, Local ${i + 1}`, wa: '55500' + String(10000 + i * 713), hours: 'Lunes a viernes 9:00 a 19:00, sábado 10:00 a 14:00', owner, active: true, fund: 50000, off: [], pick: { DHL: '17:30', FedEx: '17:00', UPS: '16:30', Estafeta: '18:00', 'J&T Express': '16:00' }, royFrom: som(-(6 - Math.floor(i / 3))) }; store.put('branch', b); return { ...b, vol, tr }; });
  store.put('seq', { id: t + 'br', t, at: 0, n: B.length });
  const users = [['Dirección', 'corporativo@demo.mx', 'red', ''], ['Rosa Ibarra', 'franquicia@demo.mx', 'franquicia', 'S01'], ['Beto Luna', 'mostrador@demo.mx', 'mostrador', 'S01']];
  users.forEach(([name, email, role, b], i) => store.put('user', { id: 'U' + i, t, b, at: now - 300 * D, name, email, role, active: true, must: false, pass: hash('demo12345') }));
  const CLN = [['Luis Enrique Medina', 1], ['Mariana Ortiz', 0], ['Ferretería El Clavo', 2], ['Jorge Ramírez', 0], ['Boutique Alma', 2], ['Taller Ruiz', 2], ['Óptica Visión Clara', 1], ['Sofía Herrera', 0]], TO = ['Ana Torres', 'Carlos Méndez', 'Lucía Pérez', 'Roberto Silva', 'Paola Gómez', 'Héctor Díaz', 'Fernanda León', 'Andrea Castillo', 'Jorge Vega'], CO = ['Ropa', 'Refacciones', 'Documentos', 'Libros', 'Muestras', 'Artesanías', 'Accesorios', 'Herramienta'];
  const w = ['Estafeta', 'Estafeta', 'DHL', 'DHL', 'FedEx', 'FedEx', 'Paquetexpress', 'J&T Express', 'J&T Express', 'UPS', 'Redpack'], cities = X.CITIES.filter(c => c[0] !== 'CDMX');
  for (const b of B) {
    const small = b.id !== 'S01', cls = (small ? CLN.slice(0, 4) : CLN).map(([name, k], i) => { const c = { id: `${b.id}-P${String(i + 1).padStart(3, '0')}`, t, b: b.id, at: now - (200 - i * 9) * D, name: small ? pick(TO) + (i ? '' : ' (taller)') : name, phone: '55' + dig(8), email: '', wa: i !== 3, disc: k === 2 ? 8 : 0, credit: k === 2 && i === 2 ? 500000 : 0, rfc: '', razon: '', cpf: '', notes: '', book: [], pin: hash('482100') }; c.code = c.id; if (c.id === 'S01-P003') Object.assign(c, { rfc: 'FEC180512AB1', razon: 'Ferretería El Clavo SA de CV', cpf: '44100', notes: 'Pide factura cada viernes.' }); store.put('client', c); return c; });
    store.put('seq', { id: t + 'cli' + b.id, t, at: 0, n: cls.length }); let n = 0; const rows = [];
    for (let day = 58; day >= 0; day--) {
      const at0 = t0 - day * D, dw = new Date(at0).getDay(); if (dw === 0) continue;
      let v = b.vol * (dw === 6 ? .55 : 1) * (day < 26 ? b.tr : 1); if (day < 9 && b.tr === 0) v = 0; else if (b.tr === 0) v = b.vol * .8;
      const k = Math.floor(v * (.7 + R() * .6) + (day === 0 ? 1.5 : .5)); for (let i = 0; i < k; i++) { const at = at0 + (9.5 + R() * 8.5) * H; if (at < now - 20 * 6e4) rows.push(at); else if (day === 0) rows.push(now - (25 + i * 21) * 6e4); }
    }
    rows.sort((a, z) => a - z);
    for (const at of rows) {
      const ci = pick(cities), cp = ci[2], cl = R() < .72 ? pick(cls) : null, kg = pick([.5, 1, 1, 2, 3, 4, 5, 6, 8, 12]), pk = { from: b.cp, cp, kg, l: 20 + kg * 2, w: 20 + kg, h: 8 + kg, pieces: 1 }, q = X.quote(pk, { rates: {}, margin: 35, disc: cl?.disc }, at), c = pick(w), os = q.opts.filter(o => o.c === c), o = R() < .7 ? os[0] : os[os.length - 1]; if (!o) continue;
      const el = (now - at) / D, f = el / Math.max(1, (o.eta - at) / D), today = at >= t0, st = today ? 0 : f < .3 ? 1 : f < .8 ? 2 : f < 1.02 ? 3 : 4; n++;
      const pend = cl?.credit ? R() < .25 : st < 3 && R() < .06, m = cl?.credit ? 'credito' : pick(['efectivo', 'efectivo', 'efectivo', 'tarjeta', 'tarjeta', 'transferencia']);
      const x = { id: `${b.id}-${String(n).padStart(5, '0')}`, token: al(16).toLowerCase(), key: '', t, b: b.id, at, client: cl?.id || '', c: o.c, sv: o.sv, opt: o.id, guia: today && R() < .18 ? '' : guia(o.c), to: { name: pick(TO), phone: '55' + dig(8), addr: `Calle ${10 + Math.floor(R() * 90)} #${100 + Math.floor(R() * 800)}`, cp, city: ci[0], state: ci[1], country: '' }, kg: q.kg, dims: [pk.l, pk.w, pk.h], pieces: 1, content: pick(CO), value: 0, ins: 0, extras: [], cost: o.cost, price: o.price, eta: o.eta, st, exc: null, cancel: false, notes: [], by: b.owner, rating: st === 4 && R() < .4 ? (R() < .14 ? 3 : 4 + Math.round(R())) : 0, pay: pend ? { st: 'pendiente', m: m === 'credito' ? 'credito' : '' } : { st: 'pagado', m: m === 'credito' ? 'transferencia' : m, at, amt: o.price }, ev: [] };
      const span = Math.min(now - at, o.eta - at) / 4.2; for (let k = 0; k <= st; k++) x.ev.unshift({ at: at + k * span, st: k, txt: k === 4 ? `Entregado. Recibió ${x.to.name}` : k === 1 ? `Recolectado por ${x.c}` : k === 3 ? `Salió a reparto en ${x.to.city}` : k ? X.ST[k] : `Recibido en ${b.name}` });
      if (st === 4) x.pod = { by: x.to.name, at: x.ev[0].at }; else if (st > 0 && R() < .1) { x.exc = pick(['demora', 'demora', 'ausente', 'direccion']); x.eta = X.addBiz(x.eta, 1); x.ev.unshift({ at: x.ev[0].at + H, st, txt: X.EXC[x.exc], bad: 1 }); }
      else if (st < 4 && x.eta < now) x.eta = X.addBiz(now, 1) - (R() < .1 ? 3 * D : 0);
      store.put('ship', x);
    }
    store.put('seq', { id: t + 'sh' + b.id, t, at: 0, n });
    [['Amazon', 'TBA'], ['Mercado Libre', 'ML'], ['TikTok Shop', 'TTS']].forEach(([ch, pre]) => { for (let i = 0; i < 2 + Math.floor(R() * 7); i++) store.put('drop', { id: 'E' + al(10), t, b: b.id, at: now - (10 + R() * 300) * 6e4, code: pre + dig(11), ch, lot: '', who: b.owner }); });
    const yd = t0 - (new Date(t0).getDay() === 1 ? 2 : 1) * D + 19.2 * H; store.put('cut', { id: 'C' + b.id, t, b: b.id, at: yd, exp: 412000, cnt: 412000, fund: 50000, who: b.owner, note: '' });
    for (let k = -5; k <= 0; k++) { const a = som(k), per = `${new Date(a).getFullYear()}-${String(new Date(a).getMonth() + 1).padStart(2, '0')}`; if (b.royFrom > a) continue; const owes = (b.tr < .7 && k >= -2) || (k === 0 && R() < .4); store.put('royalty', { id: t + b.id + per, t, b: b.id, at: a, period: per, amt: 250000, st: owes ? 'pendiente' : 'pagada', paidAt: owes ? 0 : a + 6 * D }); }
  }
  /* caso guiado: cliente S01-P001 con un envío en cada situación */
  const mine = store.list('ship', { t, b: 'S01' }).filter(x => x.at < t0).sort((a, z) => z.at - a.at), me = store.get('client', 'S01-P001');
  [['DHL', 'exp', 'Express', 'Monterrey', '64000', 'NL', 3, null], ['Estafeta', 'ter', 'Terrestre', 'Mérida', '97000', 'YUC', 2, 'direccion'], ['FedEx', 'sav', 'Express Saver', 'Puebla', '72000', 'PUE', 4, null]].forEach(([c, sv, svn, city, cp, state, st, exc], i) => {
    const x = mine[i], q = X.quote({ from: '44100', cp, kg: 3, l: 30, w: 20, h: 20, pieces: 1 }, { rates: {}, margin: 35 }, now).opts.find(o => o.id === c + '|' + sv); if (!x) return;
    Object.assign(x, { client: me.id, c, sv: svn, opt: q.id, guia: guia(c), at: now - (2.2 + i) * D, to: { ...x.to, name: TO[i], city, cp, state }, kg: q.kg, cost: q.cost, price: q.price, st, exc, rating: 0, eta: st === 3 ? t0 + 19 * H : X.addBiz(now, 2), pay: { st: 'pagado', m: 'tarjeta', at: x.at, amt: q.price }, pod: st === 4 ? { by: TO[i], at: now - 20 * H } : undefined, ev: [] });
    if (i === 0) x.token = 'demo-en-reparto1';
    for (let k = 0; k <= st; k++) x.ev.unshift({ at: x.at + k * (now - x.at - 20 * H * (st === 4)) / (st + .4), st: k, txt: k === 4 ? `Entregado. Recibió ${TO[i]}` : k === 1 ? `Recolectado por ${c}` : k === 3 ? `Salió a reparto en ${city}` : k ? X.ST[k] : 'Recibido en Centro Guadalajara' });
    if (exc) x.ev.unshift({ at: now - 4 * H, st, txt: X.EXC[exc], bad: 1 }); store.put('ship', x);
  });
  [['Laura Pérez', 'Hola, ¿cuánto por una caja de 5 kg a Monterrey?', '64000', 'Monterrey', 5, 'web', 35], ['Diego Salas', '', '22000', 'Tijuana', 2, 'web', 80]].forEach(([name, , cp, city, kg, src, min], i) => { const p = { cp, city, country: '', kg, l: 30, w: 25, h: 20, pieces: 1 }, o = X.quote({ ...p, from: '44100' }, { rates: {}, margin: 35 }, now).opts[0]; store.put('quote', { id: 'Q000' + i, t, b: 'S01', at: now - min * 6e4, src, name, phone: '55' + dig(8), p, opt: o.id, optName: `${o.c} ${o.sv}`, price: o.price, st: 'nueva' }); });
  return T;
};
})(globalThis);
