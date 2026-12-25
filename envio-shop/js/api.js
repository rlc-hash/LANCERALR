/* API de la plataforma. Corre igual en el servidor (SQLite) y en el demo (memoria).
   Api.handle({store,user,now,rnd,hash,verify}, método, ruta, cuerpo) -> datos, o lanza {status,msg}. */
(function (g) {
'use strict';
const X = g.Dom, { D } = X;
class Err extends Error { constructor(s, m) { super(m); this.status = s; } }
const bad = m => { throw new Err(400, m); }, deny = () => { throw new Err(403, 'No tienes permiso para hacer esto'); }, none = m => { throw new Err(404, m || 'No existe'); };
const sod = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const som = t => { const d = new Date(sod(t)); d.setDate(1); return d.getTime(); };
const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const cents = (v, name) => { const n = Number(v); if (!Number.isFinite(n) || n < 0 || n > 1e9) bad(`Revisa ${name}`); return Math.round(n); };
const sum = (a, f) => a.reduce((x, y) => x + (f(y) || 0), 0);
const T0 = {
  0: 'Hola {nombre}, ya recibimos tu paquete para {destino}. Va por {paqueteria}. Síguelo aquí: {link}',
  1: '{nombre}, {paqueteria} ya recolectó tu paquete. Llega aprox. {fecha}. {link}',
  3: 'Hoy se entrega tu paquete en {destino}. Procura que haya alguien para recibir. {link}',
  4: '{nombre}, tu paquete a {destino} ya se entregó. Recibió: {recibio}. ¿Cómo te atendimos? {link}',
  x: '{nombre}, tu paquete a {destino} tiene un detalle: {motivo}. Mira qué sigue aquí: {link}',
  pin: 'Hola {nombre}, ya puedes ver todos tus envíos en {link}. Tu código es {codigo} y tu PIN {pin}.'
};
const PUBLIC_BRANCH = b => ({ id: b.id, name: b.name, city: b.city, state: b.state, addr: b.addr, cp: b.cp, wa: b.wa, hours: b.hours });

function mk(c) {
  const { store: s, user: u, now } = c, t = c.tenant;
  const brand = () => s.get('tenant', t) || none('Red no configurada');
  const id = p => p + c.rnd(10);
  const staff = () => { if (!u || u.role === 'cliente') throw new Err(401, 'Inicia sesión'); return u; };
  const red = () => { if (staff().role !== 'red') deny(); };
  const boss = () => { if (staff().role === 'mostrador') deny(); };
  /* sucursal sobre la que se trabaja: la suya, o la que elija el corporativo */
  const br = want => { staff(); const b = u.role === 'red' ? want : u.b; if (!b) bad('Elige una sucursal'); const x = s.get('branch', b); if (!x || x.t !== t) none('Esa sucursal no existe'); return x; };
  const own = (coll, i) => { staff(); const d = s.get(coll, i); if (!d || d.t !== t || (u.role !== 'red' && d.b !== u.b)) none('No encontramos ese registro'); return d; };
  const list = (coll, b, since) => s.list(coll, { t, b, since });
  const audit = (b, act) => s.put('audit', { id: id('A'), t, b: b || '', at: now, who: u ? u.name : 'Portal', act });
  const seq = (k, n) => { const d = s.get('seq', t + k) || { id: t + k, t, at: 0, n: 0 }; d.n++; s.put('seq', d); return String(d.n).padStart(n, '0'); };
  const cfg = (b, cli) => { const T = brand(); return { rates: T.rates, margin: b.margin ?? T.margin, margins: T.margins, off: [...(T.off || []), ...(b.off || [])], disc: cli?.disc || 0 }; };
  const link = x => `${brand().domain}/#r-${x}`;
  function notify(sh, k, extra) {
    const T = brand(), cl = sh.client && s.get('client', sh.client), tpl = (T.tpl && T.tpl[k]) || T0[k];
    if (!cl || !cl.wa || !cl.phone || !tpl) return;
    const v = { nombre: cl.name.split(' ')[0], destino: sh.to?.city, paqueteria: sh.c, guia: sh.guia || '', link: link(sh.token || ''), fecha: sh.eta ? new Date(sh.eta).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'short' }) : '', recibio: sh.pod?.by || '', motivo: sh.exc ? X.EXC[sh.exc].toLowerCase() : '', ...extra };
    s.put('msg', { id: id('M'), t, b: sh.b, at: now, client: cl.id, name: cl.name, phone: cl.phone, ship: sh.id || '', k: String(k), txt: tpl.replace(/\{(\w+)\}/g, (m, w) => v[w] ?? m), st: 'pendiente' });
  }
  const debt = cli => sum(s.list('ship', { t, client: cli.id }).filter(x => !x.cancel && x.pay.st === 'pendiente'), x => x.price);
  const shipView = x => ({ ...x, cost: u.role === 'mostrador' ? undefined : x.cost, clientName: x.client ? s.get('client', x.client)?.name : 'Público general' });
  const cliView = x => { const { pin, ...r } = x; return { ...r, debt: debt(x) }; };
  const late = x => x.st < 4 && !x.cancel && !!x.guia && x.eta < now;
  const attention = x => !x.cancel && x.st < 4 && (x.exc || late(x));
  function setStep(x, st, by) {
    if (x.cancel) bad('El envío está cancelado'); if (!x.guia && st > 0) bad('Primero captura la guía');
    if (st <= x.st || st > 4) bad('Ese paso ya pasó');
    x.st = st; x.exc = null; if (st === 4) x.pod = { by: str(by, 80) || x.to.name, at: now };
    x.ev.unshift({ at: now, st, txt: st === 4 ? `Entregado. Recibió ${x.pod.by}` : st === 1 ? `Recolectado por ${x.c}` : st === 3 ? `Salió a reparto en ${x.to.city}` : X.ST[st] });
    s.put('ship', x); notify(x, st);
  }
  function setExc(x, k) {
    if (x.cancel || x.st > 3) bad('El envío ya está cerrado'); if (!X.EXC[k]) bad('Elige el motivo');
    x.exc = k; x.eta = X.addBiz(Math.max(x.eta, now), 1); x.ev.unshift({ at: now, st: x.st, txt: X.EXC[k], bad: 1 }); s.put('ship', x); notify(x, 'x');
  }
  function pubTrack(x) { /* sin nombres completos, teléfonos ni domicilio */
    return { token: x.token, guia: x.guia, c: x.c, sv: x.sv, st: x.st, exc: x.exc, cancel: x.cancel, eta: x.eta, at: x.at, city: x.to.city, state: x.to.state || '', to: x.to.name.split(' ')[0], kg: x.kg, pieces: x.pieces, ev: x.ev.map(e => ({ ...e, txt: e.st === 4 ? 'Entregado' : e.txt.startsWith('Cancelado') ? 'Envío cancelado' : e.txt })), rating: x.rating || 0, branch: PUBLIC_BRANCH(s.get('branch', x.b)) };
  }
  function cashOf(b) {
    const cuts = list('cut', b.id).sort((a, z) => z.at - a.at), since = cuts[0]?.at || 0, t0 = sod(now);
    const paid = list('ship', b.id).filter(x => x.pay.at), mv = list('move', b.id);
    const cashIn = sum(paid.filter(x => x.pay.m === 'efectivo' && x.pay.at > since), x => x.pay.amt), net = sum(mv.filter(x => x.at > since), x => x.amt);
    const today = {}; for (const k in X.PAY) today[k] = sum(paid.filter(x => x.pay.m === k && x.pay.at >= t0), x => x.pay.amt);
    return { fund: b.fund || 0, cashIn, net, expected: (b.fund || 0) + cashIn + net, since, today, moves: mv.filter(x => x.at > Math.min(since || t0, t0)).sort((a, z) => z.at - a.at), cuts: cuts.slice(0, 15), due: list('ship', b.id).filter(x => !x.cancel && x.pay.st === 'pendiente').sort((a, z) => z.at - a.at).map(shipView) };
  }
  const pkg = p => { const r = { kg: +p.kg, l: +p.l || 0, w: +p.w || 0, h: +p.h || 0, pieces: Math.max(1, Math.min(50, Math.floor(+p.pieces || 1))), cp: str(p.cp, 5), country: str(p.country, 40), city: str(p.city, 60) }; if (!(r.kg > 0 && r.kg <= 1000)) bad('Escribe el peso en kilos'); if (r.l > 400 || r.w > 400 || r.h > 400) bad('Revisa las medidas (en centímetros)'); if (r.country ? !X.COUNTRIES[r.country] : !X.stateOf(r.cp)) bad('Escribe un código postal válido de 5 dígitos'); return r; };
  const doQuote = (b, p, cli) => { const q = X.quote({ ...p, from: b.cp }, cfg(b, cli), now); if (u?.role !== 'red' && u?.role !== 'franquicia') q.opts.forEach(o => delete o.cost); return q; };
  const phone = v => { const d = X.digits(v); if (d.length < 10 || d.length > 13) bad('El teléfono debe tener 10 dígitos'); return d.length > 10 && d.startsWith('52') ? d.slice(-10) : d; };
  const newClient = (b, body) => {
    const name = str(body.name, 80) || bad('Escribe el nombre del cliente'), ph = phone(body.phone);
    const dup = list('client', b.id).find(x => x.phone === ph); if (dup) throw new Err(409, `Ese teléfono ya es de ${dup.name} (${dup.code})`);
    const pin = c.pin(), n = seq('cli' + b.id, 3), x = { id: b.id + '-P' + n, code: b.id + '-P' + n, t, b: b.id, at: now, name, phone: ph, email: str(body.email, 120), wa: body.wa !== false, disc: 0, credit: 0, rfc: '', razon: '', cpf: '', notes: '', book: [], pin: c.hash(pin) };
    s.put('client', x); notify({ b: b.id, client: x.id }, 'pin', { codigo: x.code, pin, link: brand().domain }); audit(b.id, `Alta de cliente ${x.code} ${name}`); return { client: cliView(x), pin };
  };
  const pull = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]));

  return {
    /* ---------- público ---------- */
    'GET /brand': () => { const T = brand(); return { name: T.name, color: T.color, domain: T.domain, demo: !!T.demo }; },
    'GET /public/branches': () => list('branch').filter(b => b.active).map(PUBLIC_BRANCH),
    'GET /track/:q': p => { const q = str(p.q, 40).replace(/[\s-]/g, '').toUpperCase(); const x = s.list('ship', { t, token: str(p.q, 40) })[0] || (q.length >= 8 && s.list('ship', { t, guia: q })[0]); if (!x) { const e = new Err(404, 'No encontramos esa guía'); e.data = { carrier: X.detect(q) }; throw e; } return pubTrack(x); },
    'POST /track/:q/rate': (p, b) => { const x = s.list('ship', { t, token: str(p.q, 40) })[0] || none(); if (x.st !== 4) bad('Aún no se entrega'); const n = Math.floor(+b.n); if (!(n >= 1 && n <= 5)) bad('Elige de 1 a 5'); x.rating = n; x.comment = str(b.txt, 300); s.put('ship', x); return pubTrack(x); },
    'POST /public/quote': (_, b) => { const B = s.get('branch', str(b.b)); if (!B || B.t !== t || !B.active) bad('Elige una sucursal'); const p = pkg(b); return doQuote(B, p); },
    'POST /public/lead': (_, b) => { const B = s.get('branch', str(b.b)); if (!B || B.t !== t || !B.active) bad('Elige una sucursal'); const p = pkg(b), name = str(b.name, 80) || bad('Escribe tu nombre'), ph = phone(b.phone); const o = doQuote(B, p).opts.find(x => x.id === b.opt) || bad('Elige una opción'); const x = { id: id('Q'), t, b: B.id, at: now, src: 'web', name, phone: ph, p, opt: o.id, optName: `${o.c} ${o.sv}`, price: o.price, st: 'nueva' }; s.put('quote', x); return { ok: true, code: x.id.slice(-5).toUpperCase() }; },

    /* ---------- cliente ---------- */
    'GET /my': () => { if (u?.role !== 'cliente') throw new Err(401, 'Inicia sesión'); const x = s.get('client', u.id); return { me: { ...cliView(x), notes: undefined }, branch: PUBLIC_BRANCH(s.get('branch', x.b)), ships: s.list('ship', { t, client: x.id }).sort((a, z) => z.at - a.at).map(y => ({ ...pubTrack(y), to: y.to.name, price: y.price, pay: y.pay.st, inv: y.inv || '', pod: y.pod })) }; },
    'PATCH /my': (_, b) => { if (u?.role !== 'cliente') throw new Err(401, 'Inicia sesión'); const x = s.get('client', u.id); if (b.rfc !== undefined) { const r = str(b.rfc, 13).toUpperCase(); if (r && !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(r)) bad('Revisa tu RFC: son 12 o 13 caracteres'); x.rfc = r; } if (b.cpf) { if (!X.stateOf(b.cpf)) bad('Revisa el código postal fiscal'); x.cpf = b.cpf; } if (b.wa !== undefined) x.wa = !!b.wa; if (b.email !== undefined) x.email = str(b.email, 120); if (b.razon !== undefined) x.razon = str(b.razon, 160); s.put('client', x); return cliView(x); },
    'POST /my/invoice': (_, b) => { if (u?.role !== 'cliente') throw new Err(401, 'Inicia sesión'); const x = s.list('ship', { t, token: str(b.token) })[0]; if (!x || x.client !== u.id) none(); const cl = s.get('client', u.id); if (!cl.rfc || !cl.razon) bad('Primero guarda tus datos fiscales en Mi cuenta'); if (x.pay.st !== 'pagado') bad('Podrás pedirla cuando el envío esté pagado'); x.inv = x.inv || 'solicitada'; s.put('ship', x); return { inv: x.inv }; },
    'POST /my/fix': (_, b) => { if (u?.role !== 'cliente') throw new Err(401, 'Inicia sesión'); const x = s.list('ship', { t, token: str(b.token) })[0]; if (!x || x.client !== u.id) none(); if (x.exc !== 'direccion') bad('Este envío no necesita corrección'); x.to.addr = str(b.addr, 200) || bad('Escribe la dirección completa'); x.fix = now; x.ev.unshift({ at: now, st: x.st, txt: 'El cliente envió la dirección corregida' }); s.put('ship', x); return { ok: true }; },

    /* ---------- sucursal ---------- */
    'GET /today': (_, b) => {
      const B = br(b.b), L = list('ship', B.id).filter(x => !x.cancel), t0 = sod(now), hoy = L.filter(x => x.at >= t0), days = [];
      for (let i = 13; i >= 0; i--) { const d = new Date(t0); d.setDate(d.getDate() - i); const e = new Date(d); e.setDate(e.getDate() + 1); const q = L.filter(x => x.at >= +d && x.at < +e); days.push({ d: +d, n: q.length, v: sum(q, x => x.price) }); }
      const mes = L.filter(x => x.at >= som(now)), drops = list('drop', B.id).filter(x => !x.lot), qs = list('quote', B.id).filter(x => x.st === 'nueva');
      return { branch: B, days, today: { n: hoy.length, v: sum(hoy, x => x.price) }, month: { n: mes.length, v: sum(mes, x => x.price), g: u.role === 'mostrador' ? undefined : sum(mes, x => x.price - x.cost) }, noGuia: L.filter(x => !x.guia).map(shipView), attention: L.filter(attention).sort((a, z) => a.eta - z.eta).map(shipView), out: X.CN.map(c => ({ c, n: L.filter(x => x.st === 0 && x.guia && x.c === c).length, pick: B.pick?.[c] || '' })).filter(x => x.n || x.pick), drops: X.CHANNELS.map(ch => ({ ch, n: drops.filter(x => x.ch === ch).length })), quotes: qs, due: { n: L.filter(x => x.pay.st === 'pendiente').length, v: sum(L.filter(x => x.pay.st === 'pendiente'), x => x.price) }, inv: L.filter(x => x.inv === 'solicitada').length, msgs: list('msg', B.id).filter(x => x.st === 'pendiente').length, cut: list('cut', B.id).some(x => x.at >= t0) };
    },
    'POST /parse': (_, b) => { const B = br(b.b), txt = str(b.txt, 1500), p = X.parseMsg(txt); let q = null; if ((p.cp || p.country) && p.kg) q = doQuote(B, p); return { p, q, reply: X.replyText(p, q, `— ${brand().name} ${B.name}`) }; },
    'POST /quote': (_, b) => { const B = br(b.b), p = pkg(b), cl = b.client && own('client', b.client); const q = doQuote(B, p, cl); return { p, q, reply: X.replyText({ ...p, name: cl?.name || str(b.name, 80), city: p.city || X.STATES[X.stateOf(p.cp)]?.[0] }, q, `— ${brand().name} ${B.name}`) }; },
    'GET /quotes': (_, b) => list('quote', br(b.b).id).sort((a, z) => z.at - a.at).slice(0, 200),
    'POST /quotes': (_, b) => { const B = br(b.b), p = pkg(b.p || {}); const q = doQuote(B, p), x = { id: id('Q'), t, b: B.id, at: now, src: 'whatsapp', name: str(b.name, 80) || 'Sin nombre', phone: X.digits(b.phone).slice(-10), p, opt: '', optName: '', price: q.opts[0]?.price || 0, st: 'enviada' }; s.put('quote', x); return x; },
    'PATCH /quotes/:id': (p, b) => { const x = own('quote', p.id); if (!['nueva', 'enviada', 'ganada', 'perdida'].includes(b.st)) bad('Estado no válido'); x.st = b.st; s.put('quote', x); return x; },

    'GET /ships': (_, b) => {
      const B = br(b.b), q = X.norm(b.q || ''), F = { activos: x => x.st < 4 && !x.cancel, atencion: attention, singuia: x => !x.guia && !x.cancel, porcobrar: x => x.pay.st === 'pendiente' && !x.cancel, facturas: x => !!x.inv, entregados: x => x.st === 4, cancelados: x => x.cancel, todos: () => true };
      const all = list('ship', B.id).map(shipView), f = F[b.f] || F.activos, hit = all.filter(f).filter(x => (!b.c || x.c === b.c) && (!q || X.norm([x.id, x.guia, x.clientName, x.to.name, x.to.city, x.c].join(' ')).includes(q))).sort((a, z) => z.at - a.at), n = Math.min(500, +b.n || 50);
      return { total: hit.length, rows: hit.slice(0, n), counts: Object.fromEntries(Object.keys(F).map(k => [k, all.filter(F[k]).length])) };
    },
    'GET /ships/:id': p => { const x = own('ship', p.id); return { ship: shipView(x), msgs: s.list('msg', { t, b: x.b }).filter(m => m.ship === x.id).sort((a, z) => z.at - a.at), client: x.client ? cliView(s.get('client', x.client)) : null, branch: s.get('branch', x.b) }; },
    'POST /ships': (_, b) => {
      const B = br(b.b), key = str(b.key, 40); if (key) { const old = s.list('ship', { t, key })[0]; if (old) return shipView(old); }
      const cl = b.client ? own('client', b.client) : null; if (cl && cl.b !== B.id) bad('Ese cliente es de otra sucursal');
      const p = pkg(b), q = X.quote({ ...p, from: B.cp }, cfg(B, cl), now), o = q.opts.find(y => y.id === b.opt) || bad('Elige una paquetería');
      const to = { name: str(b.to?.name, 80) || bad('Escribe quién recibe'), phone: phone(b.to?.phone), addr: str(b.to?.addr, 200) || bad('Escribe la dirección de entrega'), cp: p.cp, city: str(b.to?.city, 60) || p.city || p.country || bad('Escribe la ciudad'), state: p.country ? '' : X.stateOf(p.cp), country: p.country };
      const value = cents(b.value || 0, 'el valor declarado'); if (p.country && !value) bad('Los envíos internacionales necesitan valor declarado'); if (b.ins && !value) bad('Para asegurar, escribe el valor declarado');
      const ins = b.ins ? Math.max(5000, Math.round(value * .02)) : 0, T = brand();
      const extras = (b.extras || []).map(e => { const it = (T.extras || []).find(y => y.id === e.id) || bad('Ese material no existe'), n = Math.max(0, Math.min(99, Math.floor(+e.n || 0))); return { id: it.id, name: it.name, n, price: it.price }; }).filter(e => e.n);
      const price = o.price + ins + sum(extras, e => e.price * e.n), m = b.pay?.m || '';
      if (m && !X.PAY[m]) bad('Forma de pago no válida'); if (m === 'credito') { if (!cl?.credit) bad('Este cliente no tiene crédito'); if (debt(cl) + price > cl.credit) bad(`Rebasa su límite de crédito (${X.money(cl.credit)})`); }
      const guia = str(b.guia, 40).replace(/[\s-]/g, '').toUpperCase(); if (guia) { if (guia.length < 8) bad('La guía es muy corta'); if (s.list('ship', { t, guia })[0]) throw new Err(409, 'Esa guía ya está registrada'); }
      const sh = { id: `${B.id}-${seq('sh' + B.id, 5)}`, token: c.rnd(16), key, t, b: B.id, at: now, client: cl?.id || '', c: o.c, sv: o.sv, opt: o.id, guia, to, kg: q.kg, dims: [p.l, p.w, p.h], pieces: p.pieces, content: str(b.content, 120) || bad('Escribe qué contiene'), value, ins, extras, cost: o.cost, price, eta: o.eta, st: 0, exc: null, cancel: false, notes: [], by: u.name, pay: m && m !== 'credito' ? { st: 'pagado', m, at: now, amt: price } : { st: 'pendiente', m }, ev: [{ at: now, st: 0, txt: `Recibido en ${B.name}` }] };
      s.put('ship', sh); if (cl && !cl.book.some(y => X.norm(y.name) === X.norm(to.name) && y.cp === to.cp)) { cl.book.unshift(to); cl.book.length = Math.min(cl.book.length, 50); s.put('client', cl); }
      if (b.quote) { const y = s.get('quote', b.quote); if (y && y.b === B.id) { y.st = 'ganada'; s.put('quote', y); } }
      notify(sh, 0); audit(B.id, `Envío ${sh.id} por ${sh.c}, ${X.money(price)}`); return shipView(sh);
    },
    'POST /ships/:id/guia': (p, b) => { const x = own('ship', p.id), guia = str(b.guia, 40).replace(/[\s-]/g, '').toUpperCase(); if (x.st > 0) bad('El paquete ya salió'); if (guia.length < 8) bad('La guía es muy corta'); const dup = s.list('ship', { t, guia })[0]; if (dup && dup.id !== x.id) throw new Err(409, `Esa guía ya está en ${dup.id}`); const dc = X.detect(guia); if (dc && dc !== x.c && !b.force) { const e = new Err(409, `Esa guía parece de ${dc} y el envío es por ${x.c}`); e.data = { mismatch: 1 }; throw e; } x.guia = guia; s.put('ship', x); audit(x.b, `Guía ${guia} en ${x.id}`); return shipView(x); },
    'POST /ships/:id/step': (p, b) => { const x = own('ship', p.id); setStep(x, +b.st, b.by); audit(x.b, `${x.id}: ${X.ST[x.st]}`); return shipView(x); },
    'POST /ships/:id/exc': (p, b) => { const x = own('ship', p.id); if (b.k) setExc(x, b.k); else { if (!x.exc) bad('No tiene incidencia'); x.ev.unshift({ at: now, st: x.st, txt: 'Resuelto: ' + X.EXC[x.exc].toLowerCase() }); x.exc = null; s.put('ship', x); } audit(x.b, `${x.id}: ${b.k ? X.EXC[b.k] : 'incidencia resuelta'}`); return shipView(x); },
    'POST /ships/:id/pay': (p, b) => { const x = own('ship', p.id); if (x.cancel || x.pay.st !== 'pendiente') bad('Este envío no tiene saldo'); if (!X.PAY[b.m] || b.m === 'credito') bad('Elige la forma de pago'); x.pay = { st: 'pagado', m: b.m, at: now, amt: x.price }; s.put('ship', x); audit(x.b, `Cobro de ${x.id}: ${X.money(x.price)} ${X.PAY[b.m].toLowerCase()}`); return shipView(x); },
    'POST /ships/:id/cancel': (p, b) => { const x = own('ship', p.id); if (x.cancel) bad('Ya estaba cancelado'); if (x.st > 0) bad('Ya lo tiene la paquetería. Registra una incidencia.'); const why = str(b.why, 200) || bad('Escribe el motivo'); x.cancel = true; x.ev.unshift({ at: now, st: x.st, txt: 'Cancelado: ' + why, bad: 1 }); if (x.pay.st === 'pagado') { x.pay.st = 'devuelto'; if (x.pay.m === 'efectivo') s.put('move', { id: id('V'), t, b: x.b, at: now, amt: -x.pay.amt, why: `Devolución ${x.id}`, who: u.name }); } else x.pay.st = 'cancelado'; s.put('ship', x); audit(x.b, `Canceló ${x.id}: ${why}`); return shipView(x); },
    'POST /ships/:id/note': (p, b) => { const x = own('ship', p.id); x.notes.unshift({ at: now, who: u.name, txt: str(b.txt, 500) || bad('Escribe la nota') }); s.put('ship', x); return shipView(x); },
    'POST /ships/:id/invoice': p => { const x = own('ship', p.id); boss(); if (x.inv !== 'solicitada') bad('No hay factura solicitada'); x.inv = 'emitida'; s.put('ship', x); audit(x.b, `Factura emitida ${x.id}`); return shipView(x); },

    'GET /out': (_, b) => { const B = br(b.b), L = list('ship', B.id).filter(x => !x.cancel && x.st === 0); return { ready: L.filter(x => x.guia).map(shipView), noGuia: L.filter(x => !x.guia).length, drops: list('drop', B.id).filter(x => !x.lot).sort((a, z) => z.at - a.at), lots: list('lot', B.id).sort((a, z) => z.at - a.at).slice(0, 30), pick: B.pick || {} }; },
    'POST /drops': (_, b) => { const B = br(b.b), code = str(b.code, 60).replace(/\s/g, '').toUpperCase(); if (code.length < 6) bad('Ese código es muy corto'); const ch = X.CHANNELS.includes(b.ch) ? b.ch : X.detectChannel(code) || bad('Elige de qué tienda es'); const old = s.list('drop', { t, code })[0]; if (old) throw new Err(409, `Ya lo recibiste (${old.ch})`); const x = { id: id('E'), t, b: B.id, at: now, code, ch, lot: '', who: u.name }; s.put('drop', x); return x; },
    'DELETE /drops/:id': p => { const x = own('drop', p.id); if (x.lot) bad('Ya salió en un lote'); s.del('drop', x.id); audit(x.b, `Quitó ${x.code} de recibidos`); return { ok: true }; },
    'POST /lots': (_, b) => {
      const B = br(b.b), driver = str(b.driver, 80) || bad('Escribe el nombre del chofer'); let codes = [];
      const lot = { id: `${B.id}-L${seq('lot' + B.id, 4)}`, t, b: B.id, at: now, who: u.name, driver, kind: b.ch ? 'drop' : 'ship', name: b.ch || b.c };
      if (b.ch) { const L = list('drop', B.id).filter(x => !x.lot && x.ch === b.ch); if (!L.length) bad('No hay paquetes por entregar'); L.forEach(x => { x.lot = lot.id; s.put('drop', x); }); codes = L.map(x => x.code); }
      else { const L = list('ship', B.id).filter(x => !x.cancel && x.st === 0 && x.guia && x.c === b.c); if (!L.length) bad('No hay paquetes por entregar'); L.forEach(x => { x.lot = lot.id; setStep(x, 1); }); codes = L.map(x => x.guia); }
      lot.codes = codes; lot.n = codes.length; s.put('lot', lot); audit(B.id, `Entregó ${lot.n} a ${lot.name} (${driver})`); return lot;
    },

    'GET /clients': (_, b) => { const B = br(b.b), L = list('ship', B.id).filter(x => !x.cancel && x.client), by = {}; L.forEach(x => { const y = by[x.client] = by[x.client] || { n: 0, v: 0, last: 0, debt: 0 }; y.n++; y.v += x.price; y.last = Math.max(y.last, x.at); if (x.pay.st === 'pendiente') y.debt += x.price; }); return list('client', B.id).map(x => { const { pin, ...r } = x; return { ...r, ...(by[x.id] || { n: 0, v: 0, last: 0, debt: 0 }) }; }).sort((a, z) => z.v - a.v); },
    'POST /clients': (_, b) => newClient(br(b.b), b),
    'GET /clients/:id': p => { const x = own('client', p.id), L = s.list('ship', { t, client: x.id }).sort((a, z) => z.at - a.at); return { client: cliView(x), ships: L.slice(0, 40).map(shipView), n: L.length, v: sum(L.filter(y => !y.cancel), y => y.price) }; },
    'PATCH /clients/:id': (p, b) => { const x = own('client', p.id); Object.assign(x, { name: str(b.name ?? x.name, 80) || x.name, notes: str(b.notes ?? x.notes, 500), email: str(b.email ?? x.email, 120), wa: b.wa === undefined ? x.wa : !!b.wa }); if (b.phone) x.phone = phone(b.phone); if (b.disc !== undefined || b.credit !== undefined) { boss(); if (b.disc !== undefined) { x.disc = +b.disc; if (!(x.disc >= 0 && x.disc <= 50)) bad('El descuento va de 0 a 50%'); } if (b.credit !== undefined) x.credit = cents(b.credit, 'el límite de crédito'); } s.put('client', x); audit(x.b, `Editó cliente ${x.code}`); return cliView(x); },
    'POST /clients/:id/pin': p => { const x = own('client', p.id), pin = c.pin(); x.pin = c.hash(pin); s.put('client', x); c.kill && c.kill(x.id); notify({ b: x.b, client: x.id }, 'pin', { codigo: x.code, pin, link: brand().domain }); audit(x.b, `PIN nuevo para ${x.code}`); return { pin }; },

    'GET /cash': (_, b) => cashOf(br(b.b)),
    'POST /cash/move': (_, b) => { const B = br(b.b), a = cents(b.amt, 'el importe'); if (!a) bad('Escribe el importe'); const x = { id: id('V'), t, b: B.id, at: now, amt: b.dir === 'in' ? a : -a, why: str(b.why, 120) || bad('Escribe el concepto'), who: u.name }; s.put('move', x); audit(B.id, `Caja: ${x.why} ${X.money(x.amt)}`); return x; },
    'POST /cash/cut': (_, b) => { const B = br(b.b), cnt = cents(b.cnt, 'el efectivo contado'), k = cashOf(B); const x = { id: id('C'), t, b: B.id, at: now, exp: k.expected, cnt, fund: k.fund, who: u.name, note: str(b.note, 200) }; if (cnt !== k.expected && !x.note) bad('Hay diferencia. Escribe una nota que la explique.'); s.put('cut', x); audit(B.id, `Corte: esperado ${X.money(x.exp)}, contado ${X.money(cnt)}`); return x; },

    'GET /msgs': (_, b) => list('msg', br(b.b).id).sort((a, z) => z.at - a.at).slice(0, 200),
    'POST /msgs/:id/sent': p => { const x = own('msg', p.id); x.st = 'enviado'; x.sentAt = now; s.put('msg', x); return x; },
    'GET /extras': () => { staff(); return brand().extras || []; },
    'GET /branch': (_, b) => { const B = br(b.b); return { ...B, defMargin: brand().margin, range: brand().range }; },
    'PATCH /branch': (_, b) => { const B = br(b.b); boss(); const T = brand(); for (const k of ['addr', 'hours']) if (b[k] !== undefined) B[k] = str(b[k], 200); if (b.wa) B.wa = phone(b.wa); if (b.fund !== undefined) B.fund = cents(b.fund, 'el fondo de caja'); if (b.pick) B.pick = Object.fromEntries(Object.entries(b.pick).filter(([k, v]) => X.CN.includes(k) && /^(\d{2}:\d{2})?$/.test(v))); if (b.off) B.off = b.off.filter(k => X.CN.includes(k)); if (b.margin !== undefined) { const m = +b.margin; if (!(m >= T.range[0] && m <= T.range[1])) bad(`La red permite un margen de ${T.range[0]} a ${T.range[1]}%`); B.margin = m; } s.put('branch', B); audit(B.id, 'Cambió los ajustes de la sucursal'); return B; },

    /* ---------- corporativo ---------- */
    'GET /net': () => {
      red(); const m0 = som(now), pm = new Date(m0); pm.setMonth(pm.getMonth() - 1); const cut = new Date(now); cut.setMonth(cut.getMonth() - 1); const prevEnd = Math.min(+cut, m0);
      const all = s.agg({ t, since: +pm }), open = s.list('ship', { t, open: 1 }).filter(attention), roy = list('royalty'), pe = sod(prevEnd), by = {}, eb = {}, rb = {};
      all.forEach(x => (by[x.b] = by[x.b] || []).push(x)); open.forEach(x => { eb[x.b] = (eb[x.b] || 0) + 1; }); roy.forEach(r => { if (r.st === 'pendiente') (rb[r.b] = rb[r.b] || []).push(r); });
      const row = B => { const L = by[B.id] || [], a = L.filter(x => x.day >= m0), z = L.filter(x => x.day < m0 && x.day <= pe), v = sum(a, x => x.v), pv = sum(z, x => x.v), due = rb[B.id] || [], rn = sum(L, x => x.rn);
        return { id: B.id, name: B.name, city: B.city, state: B.state, active: B.active, owner: B.owner, n: sum(a, x => x.n), v, pv, chg: pv ? Math.round((v - pv) / pv * 100) : null, g: v - sum(a, x => x.k), exc: eb[B.id] || 0, last: L.reduce((m, x) => Math.max(m, x.last), 0), due: sum(due, r => r.amt), dueN: due.length, rating: rn ? sum(L, x => x.rs) / rn : 0 }; };
      const rows = list('branch').map(row).sort((a, z) => z.v - a.v), act = rows.filter(r => r.active), cur = all.filter(x => x.day >= m0);
      const mix = X.CN.map(k => { const L = cur.filter(x => x.c === k), n = sum(L, x => x.n); return { c: k, n, v: sum(L, x => x.v), bad: n ? Math.round(sum(L, x => x.bad) / n * 100) : 0 }; }).filter(x => x.n).sort((a, z) => z.v - a.v);
      const days = [], dv = {}; all.forEach(x => { dv[x.day] = (dv[x.day] || 0) + x.v; }); for (let i = 29; i >= 0; i--) { const d = new Date(sod(now)); d.setDate(d.getDate() - i); days.push({ d: +d, v: dv[+d] || 0 }); }
      const alerts = []; act.forEach(r => { if (r.last < now - 4 * D) alerts.push({ b: r.id, name: r.name, k: 'Sin envíos', txt: r.last ? `Último envío ${new Date(r.last).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}` : 'No ha registrado envíos' }); else if (r.chg !== null && r.chg <= -25) alerts.push({ b: r.id, name: r.name, k: 'Ventas a la baja', txt: `${r.chg}% contra el mes pasado a esta fecha` }); if (r.dueN > 1) alerts.push({ b: r.id, name: r.name, k: 'Regalías vencidas', txt: `${r.dueN} meses, ${X.money(r.due)}` }); if (r.exc >= 5) alerts.push({ b: r.id, name: r.name, k: 'Incidencias', txt: `${r.exc} envíos sin resolver` }); });
      const v = sum(act, r => r.v), pv = sum(act, r => r.pv);
      return { rows, mix, days, alerts, tot: { v, pv, chg: pv ? Math.round((v - pv) / pv * 100) : null, n: sum(act, r => r.n), g: sum(act, r => r.g), active: act.length, due: sum(rows, r => r.due) } };
    },
    'POST /branches': (_, b) => { red(); const name = str(b.name, 60) || bad('Escribe el nombre'), cp = str(b.cp, 5), st = X.stateOf(cp) || bad('Revisa el código postal'); const x = { id: 'S' + seq('br', 2), t, at: now, b: '', name, city: str(b.city, 60) || bad('Escribe la ciudad'), state: st, cp, addr: str(b.addr, 200), wa: phone(b.wa), hours: str(b.hours, 120) || 'Lunes a viernes 9:00 a 19:00, sábado 10:00 a 14:00', owner: str(b.owner, 80), active: true, fund: 0, pick: {}, off: [], royFrom: b.royFrom ? +b.royFrom : (() => { const d = new Date(som(now)); d.setMonth(d.getMonth() + (brand().royalty.free || 0)); return +d; })() }; s.put('branch', x); audit(x.id, `Alta de sucursal ${name}`); return x; },
    'PATCH /branches/:id': (p, b) => { red(); const x = s.get('branch', p.id); if (!x || x.t !== t) none(); if (b.active !== undefined) x.active = !!b.active; for (const k of ['name', 'owner', 'addr', 'hours']) if (b[k] !== undefined) x[k] = str(b[k], 200); s.put('branch', x); if (!x.active) list('user').filter(y => y.b === x.id).forEach(y => c.kill && c.kill(y.id)); audit(x.id, `Editó sucursal ${x.name}`); return x; },
    'GET /royalties': () => { red(); const N = Object.fromEntries(list('branch').map(b => [b.id, b.name])); return { cfg: brand().royalty, rows: list('royalty').sort((a, z) => z.period.localeCompare(a.period) || a.b.localeCompare(z.b)).map(r => ({ ...r, name: N[r.b] })) }; },
    'POST /royalties/run': (_, b) => { red(); const per = str(b.period, 7); if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(per)) bad('Elige el mes'); const [y, m] = per.split('-').map(Number), a = +new Date(y, m - 1, 1), z = +new Date(y, m, 1), R = brand().royalty; if (a > now) bad('Ese mes todavía no empieza'); if (R.mode === 'pct' && z > now) bad('El mes aún no cierra'); let n = 0; list('branch').filter(x => x.active && x.royFrom <= a).forEach(B => { const rid = `${t}${B.id}${per}`; if (s.get('royalty', rid)) return; const amt = R.mode === 'pct' ? Math.round(sum(list('ship', B.id).filter(x => !x.cancel && x.at >= a && x.at < z), x => x.price) * R.pct / 100) : R.amt; s.put('royalty', { id: rid, t, b: B.id, at: now, period: per, amt, st: 'pendiente' }); n++; }); audit('', `Generó ${n} regalías de ${per}`); return { n }; },
    'POST /royalties/:id/pay': p => { red(); const r = s.get('royalty', p.id); if (!r || r.t !== t) none(); if (r.st === 'pagada') bad('Ya estaba pagada'); r.st = 'pagada'; r.paidAt = now; s.put('royalty', r); audit(r.b, `Regalía pagada ${r.period}`); return r; },
    'GET /rates': () => { red(); const T = brand(); return { margin: T.margin, range: T.range, margins: T.margins || {}, off: T.off || [], rows: X.CN.flatMap(k => X.CARR[k].sv.map(sv => ({ id: k + '|' + sv[0], c: k, sv: sv[1], r: X.rateRow(T.rates, k, sv) }))) }; },
    'PUT /rates': (_, b) => { red(); const T = brand(), ok = new Set(X.CN.flatMap(k => X.CARR[k].sv.map(v => k + '|' + v[0]))), R = {}; for (const [k, r] of Object.entries(b.rates || {})) { if (!ok.has(k)) continue; const v = [Math.floor(+r[0]), cents(r[1], 'la tarifa ' + k), cents(r[2], 'la tarifa ' + k)]; if (!(v[0] >= 1 && v[0] <= 30)) bad('Los días van de 1 a 30'); R[k] = v; } const mg = +b.margin, lo = +b.range?.[0], hi = +b.range?.[1]; if (!(lo >= 0 && lo <= mg && mg <= hi && hi <= 300)) bad('El margen debe quedar entre el mínimo y el máximo'); T.rates = R; T.margin = mg; T.range = [lo, hi]; T.off = (b.off || []).filter(k => X.CN.includes(k)); s.put('tenant', T); audit('', 'Actualizó las tarifas de la red'); return { ok: true }; },
    'GET /users': () => { boss(); return list('user').filter(x => u.role === 'red' || x.b === u.b).map(({ pass, ...x }) => x); },
    'POST /users': (_, b) => { boss(); const role = u.role === 'red' ? b.role : 'mostrador'; if (!['red', 'franquicia', 'mostrador'].includes(role)) bad('Elige el rol'); const B = role === 'red' ? '' : br(b.b).id, email = str(b.email, 120).toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) bad('Revisa el correo'); if (s.list('user', { email })[0]) throw new Err(409, 'Ese correo ya tiene cuenta'); const pass = c.temp(); const x = { id: id('U'), t, b: B, at: now, name: str(b.name, 80) || bad('Escribe el nombre'), email, role, active: true, must: true, pass: c.hash(pass) }; s.put('user', x); audit(B, `Alta de usuario ${email} (${role})`); return { id: x.id, email, pass }; },
    'PATCH /users/:id': (p, b) => { boss(); const x = s.get('user', p.id); if (!x || x.t !== t || (u.role !== 'red' && (x.b !== u.b || x.role !== 'mostrador'))) none(); if (x.id === u.id) bad('No puedes cambiar tu propio acceso'); x.active = !!b.active; s.put('user', x); if (!x.active) c.kill && c.kill(x.id); audit(x.b, `${x.active ? 'Reactivó' : 'Suspendió'} a ${x.email}`); return { ok: true }; },
    'POST /password': (_, b) => { staff(); const x = s.get('user', u.id); if (!c.verify(String(b.old || ''), x.pass)) bad('La contraseña actual no coincide'); if (String(b.pass || '').length < 10) bad('Usa al menos 10 caracteres'); x.pass = c.hash(String(b.pass)); x.must = false; s.put('user', x); c.kill && c.kill(x.id, true); return { ok: true }; },
    'PATCH /brand': (_, b) => { red(); const T = brand(); if (b.name !== undefined) T.name = str(b.name, 40) || bad('Escribe el nombre'); if (b.color !== undefined) { if (!/^#[0-9a-f]{6}$/i.test(b.color)) bad('Color no válido'); T.color = b.color; } if (b.domain) T.domain = str(b.domain, 120); if (b.royalty) { const r = b.royalty; T.royalty = { mode: r.mode === 'pct' ? 'pct' : 'fija', amt: cents(r.amt || 0, 'la regalía'), pct: Math.max(0, Math.min(50, +r.pct || 0)), free: Math.max(0, Math.min(60, Math.floor(+r.free || 0))) }; } if (b.tpl) for (const k in T0) if (b.tpl[k] !== undefined) (T.tpl = T.tpl || {})[k] = str(b.tpl[k], 600) || T0[k]; s.put('tenant', T); audit('', 'Cambió la configuración de la red'); return { ok: true }; },
    'GET /settings': () => { red(); const T = brand(); return { name: T.name, color: T.color, domain: T.domain, royalty: T.royalty, tpl: { ...T0, ...(T.tpl || {}) } }; },
    'GET /audit': (_, b) => { boss(); return list('audit', u.role === 'red' ? undefined : u.b).sort((a, z) => z.at - a.at).slice(0, 150); },
    /* Eventos de rastreo normalizados (los llama el servidor tras validar la firma) */
    'HOOK track': (_, b) => { const x = s.list('ship', { t, guia: str(b.guia, 40).toUpperCase() })[0]; if (!x) return { ok: false }; if (b.exc) { if (x.exc !== b.exc && x.st < 4 && !x.cancel) setExc(x, b.exc); } else if (+b.st > x.st && !x.cancel) setStep(x, +b.st, b.by); return { ok: true }; }
  };
}
const cache = new Map();
function match(table, m, path) {
  const k = m + ' ' + path; if (table[k]) return [table[k], {}];
  const a = path.split('/');
  for (const r in table) { let rx = cache.get(r); if (!rx) { const [rm, rp] = r.split(' '); rx = { rm, seg: (rp || '').split('/') }; cache.set(r, rx); } if (rx.rm !== m || rx.seg.length !== a.length) continue; const p = {}; if (rx.seg.every((x, i) => x[0] === ':' ? (p[x.slice(1)] = decodeURIComponent(a[i]), true) : x === a[i])) return [table[r], p]; }
  return none('Ruta no encontrada');
}
function handle(ctx, method, path, body) { const [f, p] = match(mk(ctx), method, path); return ctx.store.tx(() => f(p, body || {})); }
/* Almacén en memoria (demo y pruebas). Clona como lo haría una base de datos y deshace si algo falla. */
function MemStore(init, onChange) {
  const C = init || {}; let log = null;
  const col = k => C[k] || (C[k] = {}), cp = x => JSON.parse(JSON.stringify(x));
  const S = {
    get: (k, i) => { const x = col(k)[i]; return x ? cp(x) : null; },
    put: (k, d) => { if (log) log.push([k, d.id, col(k)[d.id]]); col(k)[d.id] = cp(d); },
    del: (k, i) => { if (log) log.push([k, i, col(k)[i]]); delete col(k)[i]; },
    list: (k, f = {}) => Object.values(col(k)).filter(d => (f.t === undefined || d.t === f.t) && (f.b === undefined || d.b === f.b) && (f.since === undefined || d.at >= f.since) && (!f.open || (d.st < 4 && !d.cancel)) && ['client', 'guia', 'token', 'key', 'code', 'email'].every(x => f[x] === undefined || d[x] === f[x])).map(cp),
    agg: ({ t, since }) => { const G = {}, m = sod(since); for (const x of Object.values(col('ship'))) { const day = sod(x.at); if (x.t !== t || x.cancel || day < m) continue; const g = G[day + x.b + x.c] = G[day + x.b + x.c] || { b: x.b, day, c: x.c, n: 0, v: 0, k: 0, bad: 0, rs: 0, rn: 0, last: 0 }; g.n++; g.v += x.price; g.k += x.cost; if (x.ev.some(e => e.bad)) g.bad++; if (x.rating) { g.rs += x.rating; g.rn++; } g.last = Math.max(g.last, Math.floor(x.at)); } return Object.values(G); },
    tx: fn => { if (log) return fn(); log = []; const mine = log; try { const r = fn(); log = null; if (mine.length && onChange) onChange(); return r; } catch (e) { log = null; mine.reverse().forEach(([k, i, old]) => { if (old === undefined) delete C[k][i]; else C[k][i] = old; }); throw e; } },
    raw: () => C
  };
  return S;
}
g.Api = { handle, MemStore, Err, T0 };
})(globalThis);
