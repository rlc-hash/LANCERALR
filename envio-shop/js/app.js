'use strict';
/* Base de la interfaz: conexión, ayudas, sitio público y portal del cliente */
const { money, ST, EXC, PAY, CHANNELS, CARR, CN, SIZES, COUNTRIES, STATES, digits } = Dom;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { me: null, brand: { name: '', color: '#00705a' }, b: '', branches: [], v: {} };
const A = {}, F = {}, V = {}; /* acciones, formularios y vistas */
const DEMO = MODE === 'demo';
const dt = (t, o) => new Date(t).toLocaleString('es-MX', o), dShort = t => dt(t, { day: 'numeric', month: 'short' }), dFull = t => dt(t, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }), dHour = t => dt(t, { hour: 'numeric', minute: '2-digit' });
const day0 = t => new Date(t).setHours(0, 0, 0, 0);
function rel(t) { const n = Math.round((day0(t) - day0(Date.now())) / 864e5); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : dt(t, { weekday: 'long', day: 'numeric', month: 'short' }); }
function ago(t) { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : rel(t); }
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, cap = s => s[0].toUpperCase() + s.slice(1);
const m0 = v => money(Math.round(v / 100) * 100);
const pesos = v => v === '' || v == null ? 0 : Math.round(parseFloat(String(v).replace(/[$,\s]/g, '')) * 100);
const waLink = (p, t) => `https://wa.me/${digits(p).length === 10 ? '52' + digits(p) : digits(p)}?text=${encodeURIComponent(t)}`;
const waBtn = (p, t, l, c = '') => `<a class="btn ${c}" href="${esc(waLink(p, t))}" target="_blank" rel="noopener">${esc(l)}</a>`;
const opts = (a, s) => a.map(x => { const [v, l] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}"${String(v) === String(s) ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
const phoneFmt = p => String(p || '').replace(/^(\d{2})(\d{4})(\d{4})$/, '$1 $2 $3');
function logo(c, big) { const L = LOGOS[c]; if (!L) return `<span class="lg" style="background:${CARR[c]?.color || '#54625d'}">${esc(c === 'Paquetexpress' && !big ? 'Paquetex.' : c === 'J&T Express' && !big ? 'J&T' : c)}</span>`; const [, , w, h] = L.vb.split(' ').map(Number), H = (c === 'UPS' ? 20 : c === 'DHL' ? 7 : 13) * (big ? 1.6 : 1); return `<span class="lg${c === 'FedEx' ? ' wh' : ''}" style="background:${L.bg}"><svg viewBox="${L.vb}" height="${H}" width="${(H * w / h).toFixed(1)}" role="img" aria-label="${c}"><path d="${L.d}" fill="${L.fg}"/></svg></span>`; }
function stat(x) { if (x.cancel) return '<span class="st">Cancelado</span>'; if (x.exc) return `<span class="st bad">${EXC[x.exc]}</span>`; if (x.guia === '') return '<span class="st warn">Falta guía</span>'; if (x.st === 4) return '<span class="st ok">Entregado</span>'; if (x.eta < Date.now()) return '<span class="st bad">Atrasado</span>'; return `<span class="st">${ST[x.st]}</span>`; }
const steps = x => `<ol class="steps" aria-label="Avance: ${ST[x.st]}">${ST.map((s, i) => `<li class="${i <= x.st ? 'on' : ''}${i === x.st ? ' now' : ''}">${s}</li>`).join('')}</ol>`;
const timeline = ev => `<ol class="tl">${ev.map(e => `<li class="${e.bad ? 'bad' : ''}"><div class="b">${esc(e.txt)}</div><div class="s mut">${dFull(e.at)}</div></li>`).join('')}</ol>`;

/* ---------- conexión ---------- */
let demo = null;
function demoInit(fresh) {
  const k = 'red-demo-1:' + day0(Date.now()); let data = null;
  try { if (!fresh) data = JSON.parse(localStorage.getItem(k)); } catch (e) { }
  let tm; const save = () => { clearTimeout(tm); tm = setTimeout(() => { try { Object.keys(localStorage).filter(x => x.startsWith('red-demo-1:') && x !== k).forEach(x => localStorage.removeItem(x)); localStorage.setItem(k, JSON.stringify(store.raw())); } catch (e) { } }, 400); };
  const store = Api.MemStore(data, save); if (!data) store.tx(() => Seed(store, { now: Date.now(), tenant: 'demo', hash: p => 'h' + p }));
  demo = { store, user: null };
}
const rndStr = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => '23456789abcdefghjkmnpqrstuvwxyz'[x % 31]).join('');
async function api(m, path, body) {
  if (DEMO) {
    try {
      const u = demo.user && (demo.user.role === 'cliente' ? { ...demo.store.get('client', demo.user.id), role: 'cliente' } : demo.store.get('user', demo.user.id));
      return JSON.parse(JSON.stringify(Api.handle({ store: demo.store, user: u, tenant: 'demo', now: Date.now(), rnd: rndStr, hash: p => 'h' + p, verify: (p, h) => 'h' + p === h, pin: () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0'), temp: () => rndStr(12) }, m, path, body)));
    } catch (e) { if (!e.status) { console.error(e); e = Object.assign(new Error('Algo falló. Intenta de nuevo.'), { status: 500 }); } throw e; }
  }
  const get = m === 'GET', q = get && body ? '?' + new URLSearchParams(Object.entries(body).filter(([, v]) => v !== undefined && v !== '')) : ''; let r, d;
  try { r = await fetch('/api' + path + q, { method: m, headers: get ? {} : { 'Content-Type': 'application/json' }, body: get ? undefined : JSON.stringify(body || {}) }); d = await r.json(); } catch (e) { throw new Error('Sin conexión. Revisa tu internet e intenta de nuevo.'); }
  if (!r.ok) { if (r.status === 401 && S.me && path !== '/login') { S.me = null; location.hash = 'entrar'; } throw Object.assign(new Error(d.error || 'Algo falló'), { status: r.status, data: d }); }
  return d;
}
const get = (p, b) => api('GET', p, { b: S.b || undefined, ...b }), post = (p, b) => api('POST', p, { b: S.b || undefined, ...b }), patch = (p, b) => api('PATCH', p, { b: S.b || undefined, ...b });

/* ---------- interfaz común ---------- */
let ttm; function toast(t) { const e = $('#toast'); e.textContent = t; if ($('#dlg').open) $('#dlg').append(e); else document.body.append(e); requestAnimationFrame(() => e.classList.add('on')); clearTimeout(ttm); ttm = setTimeout(() => e.classList.remove('on'), 3200); }
function dialog(title, html, big) { const d = $('#dlg'); document.body.append($('#toast')); d.className = big ? 'big' : ''; d.innerHTML = `<div class="dh"><h2 id="dlgt">${title}</h2><button class="sm" data-a="close">Cerrar</button></div><div class="db">${html}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; }
$('#dlg').addEventListener('close', e => { if (e.target.open) return; document.body.append($('#toast')); e.target.innerHTML = ''; });
A.close = () => $('#dlg').close();
A.go = v => { $('#dlg').open && $('#dlg').close(); if (location.hash.slice(1) === v) route(); else location.hash = v; };
A.copy = async (_, el) => { const t = el.dataset.t; try { await navigator.clipboard.writeText(t); toast('Copiado'); } catch (e) { dialog('Copia este texto', `<textarea rows="10" readonly aria-label="Texto">${esc(t)}</textarea>`); $('#dlg textarea').select(); } };
const copyBtn = (t, l = 'Copiar', c = '') => `<button type="button" class="${c}" data-a="copy" data-t="${esc(t)}">${l}</button>`;
const val = f => { const o = {}; for (const e of f.elements) if (e.name) { if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim(); } return o; };
async function guard(el, fn) { const btn = el?.matches?.('form') ? $('button:not([type=button])', el) : el, er = el?.matches?.('form') && $('.err', el); if (btn?.disabled) return; if (btn && 'disabled' in btn) btn.disabled = true; if (er) er.textContent = ''; try { await fn(); } catch (e) { if (er && er.isConnected) er.textContent = e.message; else toast(e.message); if (!e.status) console.error(e); } finally { if (btn?.isConnected && 'disabled' in btn) btn.disabled = false; } }
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || (el.tagName === 'TR' && e.target.closest('button,a,input,select'))) { if (e.target === $('#dlg')) $('#dlg').close(); return; } const [n, ...r] = el.dataset.a.split(':'); if (A[n]) guard(el, () => A[n](r.join(':'), el)); });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (F[f.dataset.f]) guard(f, () => F[f.dataset.f](val(f), f)); });
document.addEventListener('change', e => { const n = e.target.dataset?.c; if (n && A[n]) guard(null, () => A[n](e.target.value, e.target)); });
document.addEventListener('input', e => { const n = e.target.dataset?.i || e.target.form?.dataset.i; if (n && A[n]) A[n](e.target.value, e.target); });
function paint(b) { S.brand = b; const r = document.documentElement.style, h = b.color, lum = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); r.setProperty('--ac', h); r.setProperty('--on', .2126 * lum[0] + .7152 * lum[1] + .0722 * lum[2] > .36 ? '#111' : '#fff'); }

/* ---------- sitio público ---------- */
function pub(inner, title) { document.title = (title ? title + ' · ' : '') + S.brand.name; const c = S.me?.role === 'cliente'; $('#app').innerHTML = `<div class="pub"><header class="ph"><a class="brand" href="#inicio"><i></i>${esc(S.brand.name)}</a><div class="row">${c ? '<button class="txt" data-a="go:mi">Mis envíos</button><button class="txt" data-a="go:cuenta">Mi cuenta</button><button class="txt" data-a="logout">Salir</button>' : S.me ? '<button class="txt" data-a="go:hoy">Volver al sistema</button>' : '<button class="txt" data-a="go:cotiza">Cotizar</button><button class="txt" data-a="go:entrar">Entrar</button>'}</div></header><div>${inner}</div><footer class="pf">${esc(S.brand.name)}. Las marcas de paquetería pertenecen a sus dueños.</footer></div>`; }
V.inicio = async () => {
  const ex = DEMO ? '<p class="s">Prueba con <button class="txt" style="color:#fff" data-a="go:r-demo-en-reparto1">un envío de ejemplo</button></p>' : '';
  const br = await api('GET', '/public/branches');
  pub(`<section class="hero"><h1>¿Dónde está mi paquete?</h1><p>Escribe tu guía de cualquier paquetería con la que lo mandaste en nuestras sucursales.</p><form class="track" data-f="track"><input name="q" aria-label="Número de guía" placeholder="Número de guía" autocomplete="off" required><button class="pri">Rastrear</button></form>${ex}</section>
  <section class="sect"><h2>Mandamos con todas</h2><div class="logos">${CN.map(c => logo(c, 1)).join('')}</div><div class="row"><button class="pri" data-a="go:cotiza">Comparar precios de mi envío</button></div></section>
  <section class="sect"><h2>Sucursales</h2><div class="tw"><table class="fold"><thead><tr><th>Sucursal</th><th>Dirección</th><th>Horario</th><th></th></tr></thead><tbody>${br.map(b => `<tr><td><b>${esc(b.name)}</b><div class="s mut">${esc(b.city)}, ${esc(STATES[b.state]?.[0])}</div></td><td class="hide">${esc(b.addr)}</td><td class="hide s">${esc(b.hours)}</td><td class="num"><button class="sm" data-a="go:cotiza-${b.id}">Cotizar aquí</button></td></tr>`).join('')}</tbody></table></div></section>`);
};
F.track = v => { location.hash = 'r-' + v.q.replace(/[\s-]/g, ''); };
V.r = async q => {
  let x; try { x = await api('GET', '/track/' + encodeURIComponent(q)); } catch (e) { if (e.status !== 404) throw e; const c = Dom.detect(q); return pub(`<section class="hero"><h1>No encontramos esa guía</h1><p>Revisa que esté completa. Si la acabas de mandar, puede tardar unos minutos.${c ? ` Por el formato parece de ${c}.` : ''}</p><form class="track" data-f="track"><input name="q" aria-label="Número de guía" value="${esc(q)}"><button class="pri">Rastrear</button></form>${c && CARR[c].url ? `<p><a style="color:#fff" href="${esc(CARR[c].url + encodeURIComponent(q))}" target="_blank" rel="noopener">Buscarla en ${c}</a></p>` : ''}</section>`); }
  const T = x.cancel ? 'Envío cancelado' : x.exc ? EXC[x.exc] : ['Lo tenemos en sucursal', `Ya lo tiene ${x.c}`, `Va en camino a ${x.city}`, 'Llega hoy', 'Entregado'][x.st];
  const next = { demora: 'La paquetería lo entregará en la nueva fecha. No tienes que hacer nada.', ausente: 'Volverán a intentarlo el siguiente día hábil. Procura que haya alguien en el domicilio.', direccion: 'Falta un dato de la dirección. Entra a tu cuenta para corregirla o escríbele a la sucursal.', aduana: 'Aduana lo está revisando. Te avisamos si piden algún documento.', danado: 'La sucursal te contactará para darte una solución.' }[x.exc];
  const mine = S.me?.role === 'cliente' && x.exc === 'direccion';
  pub(`<section class="hero"><div class="row" style="margin-bottom:16px">${logo(x.c)}<span class="mono">${esc(x.guia || 'Guía en proceso')}</span></div><h1>${esc(T)}</h1><p>${x.cancel ? '' : x.st === 4 ? `El ${dFull(x.ev[0].at)}` : `Entrega estimada: ${rel(x.eta)}. Va para ${esc(x.to)}, en ${esc(x.city)}.`}</p>${x.cancel ? '' : `<div style="margin-top:32px;max-width:820px">${steps(x)}</div>`}</section>
  <section class="sect"><div class="two"><div class="stack gap">${next ? `<div class="note bad">${next}</div>` : ''}${mine ? `<form class="card stack" data-f="fix"><h2>Corregir la dirección</h2><input type="hidden" name="token" value="${esc(x.token)}"><label>Dirección completa<input name="addr" required placeholder="Calle, número, colonia y referencias"></label><p class="err"></p><button class="pri">Enviar corrección</button></form>` : ''}
  <div><h2 style="margin-bottom:16px">Recorrido</h2>${timeline(x.ev)}</div>${x.st === 4 ? `<div class="card stack"><h2>¿Cómo te atendimos?</h2><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button class="${n <= x.rating ? 'on' : ''}" data-a="rate:${x.token}:${n}" aria-label="${pl(n, 'estrella', 'estrellas')}" aria-pressed="${n === x.rating}">★</button>`).join('')}</div>${x.rating ? '<p class="mut">Gracias. La sucursal ya ve tu calificación.</p>' : ''}</div>` : ''}</div>
  <div class="card stack"><h2>¿Tienes dudas?</h2><p>Lo mandaste en <b>${esc(x.branch.name)}</b>.<br>${esc(x.branch.addr)}<br><span class="mut">${esc(x.branch.hours)}</span></p>${waBtn(x.branch.wa, `Hola, tengo una duda sobre mi guía ${x.guia || x.token}`, 'Escribir a la sucursal')}${copyBtn(DEMO ? S.brand.domain + '/#r-' + x.token : location.href, 'Copiar link de rastreo')}</div></div></section>`, 'Rastreo');
};
A.rate = async a => { const [tk, n] = a.split(':'); await api('POST', `/track/${tk}/rate`, { n }); route(); };
F.fix = async v => { await api('POST', '/my/fix', v); toast('Dirección enviada a la sucursal'); route(); };
const pkgFields = p => `<div class="row">${Object.entries(SIZES).map(([k, s]) => `<button type="button" class="sm" data-a="size:${k}">${s[0]}</button>`).join('')}</div><div class="fg n"><label>Peso (kg)<input name="kg" inputmode="decimal" value="${esc(p.kg ?? '')}"></label><label>Largo (cm)<input name="l" inputmode="decimal" value="${esc(p.l ?? '')}"></label><label>Ancho (cm)<input name="w" inputmode="decimal" value="${esc(p.w ?? '')}"></label><label>Alto (cm)<input name="h" inputmode="decimal" value="${esc(p.h ?? '')}"></label><label>Paquetes<input name="pieces" inputmode="numeric" value="${esc(p.pieces ?? 1)}"></label></div>`;
const destFields = p => `<div class="fg"><label>Código postal de destino<input name="cp" inputmode="numeric" maxlength="5" value="${esc(p.cp ?? '')}" placeholder="64000"></label><label>O país<select name="country">${opts([['', 'México'], ...Object.keys(COUNTRIES)], p.country || '')}</select></label></div>`;
A.size = (k, el) => { const [, kg, [l, w, h]] = SIZES[k], f = el.form; for (const [n, v] of Object.entries({ kg, l, w, h })) f.elements[n].value = v; f.elements.kg.dispatchEvent(new Event('input', { bubbles: true })); };
const optRow = (o, sel, name = 'opt') => `<label class="opt"><input type="radio" name="${name}" value="${esc(o.id)}"${sel === o.id ? ' checked' : ''}>${logo(o.c)}<span><b>${esc(o.sv)}</b><br><span class="s mut">Llega ${rel(o.eta)}</span>${o.best ? '<br><span class="s b" style="color:var(--act)">Mejor opción</span>' : o.cheap ? '<br><span class="s b">Más barata</span>' : o.fast ? '<br><span class="s b">Más rápida</span>' : ''}</span><span class="p">${money(o.price)}${o.cost !== undefined ? `<small>ganas ${money(o.price - o.cost)}</small>` : o.price < o.list ? `<small><s>${money(o.list)}</s></small>` : ''}</span></label>`;
V.cotiza = async bid => {
  const br = await api('GET', '/public/branches');
  pub(`<section class="sect"><h1>Cotiza tu envío</h1><div class="two"><form class="card stack" data-f="pubQuote" data-i="pubLive"><label>Sucursal donde lo entregas<select name="b">${opts(br.map(b => [b.id, `${b.name} (${b.city})`]), bid)}</select></label>${destFields({})}<h3>¿Cómo es tu paquete?</h3>${pkgFields({})}<p class="err"></p><button class="pri">Ver precios</button></form><div id="pq"><p class="empty">Aquí aparecen los precios de cada paquetería, de menor a mayor.</p></div></div></section>`, 'Cotizar');
};
A.pubLive = () => { const e = $('#pq form'); if (e) $('#pq').innerHTML = '<p class="empty">Cambiaste los datos. Vuelve a ver los precios.</p>'; };
F.pubQuote = async v => { S.pq = v; const q = await api('POST', '/public/quote', v); $('#pq').innerHTML = `<form class="card stack" data-f="lead"><h2>${pl(q.opts.length, 'opción', 'opciones')} para ${q.kg} kg</h2><div>${q.opts.map(o => optRow(o, q.opts.find(x => x.best).id)).join('')}</div><div class="fg"><label>Tu nombre<input name="name" required autocomplete="name"></label><label>Tu WhatsApp<input name="phone" required inputmode="tel" autocomplete="tel"></label></div><p class="err"></p><button class="pri">Apartar con la sucursal</button><p class="s mut">La sucursal te escribe para confirmar. El precio final se confirma al pesar tu paquete.</p></form>`; if (innerWidth < 980) $('#pq').scrollIntoView({ behavior: 'smooth' }); };
F.lead = async v => { const r = await api('POST', '/public/lead', { ...S.pq, ...v }); $('#pq').innerHTML = `<div class="card stack"><h2>Listo, tu folio es ${esc(r.code)}</h2><p>La sucursal ya tiene tus datos y te va a escribir por WhatsApp. También puedes llevar el paquete directo y dar tu folio.</p></div>`; };
V.entrar = () => { if (S.me) return A.go(S.me.role === 'cliente' ? 'mi' : S.me.role === 'red' ? 'red' : 'hoy'); pub(`<section class="sect" style="max-width:520px"><h1>Entrar</h1><form class="card stack" data-f="login"><label>Correo, teléfono o código de cliente<input name="id" required autocomplete="username" autocapitalize="none"></label><label>Contraseña o PIN<input name="pass" type="password" required autocomplete="current-password"></label><p class="err"></p><button class="pri">Entrar</button><p class="s mut">${DEMO ? 'En este demo usa la barra amarilla para entrar con cada rol.' : '¿Olvidaste tu PIN? Pídelo en tu sucursal.'}</p></form></section>`, 'Entrar'); };
F.login = async v => { if (DEMO) throw new Error('En el demo, usa la barra amarilla de arriba.'); S.me = await api('POST', '/login', v); await enter(); location.hash = S.me.role === 'cliente' ? 'mi' : S.me.role === 'red' ? 'red' : 'hoy'; route(); };
A.logout = async () => { if (DEMO) demo.user = null; else await api('POST', '/logout', {}); S.me = null; S.b = ''; demoBar(); A.go('inicio'); };

/* ---------- portal del cliente ---------- */
V.mi = async () => {
  const d = await api('GET', '/my'), act = d.ships.filter(x => x.st < 4 && !x.cancel), old = d.ships.filter(x => x.st === 4 || x.cancel);
  const card = x => `<li class="wrap"><div class="stack" style="gap:6px"><div class="row">${logo(x.c)}${stat(x)}<span class="mono s mut">${esc(x.guia || 'Guía en proceso')}</span></div><div><b>${esc(x.to)}</b>, ${esc(x.city)}</div><div class="s mut">${x.st === 4 ? `Entregado ${dFull(x.pod.at)}. Recibió ${esc(x.pod.by)}` : x.cancel ? 'Cancelado' : `Llega ${rel(x.eta)}`} · ${money(x.price)}${x.pay === 'pendiente' ? ' · <b class="bad-t">por pagar</b>' : ''}</div></div><div class="row"><button class="sm" data-a="go:r-${x.token}">Ver recorrido</button>${x.inv ? `<span class="st">Factura ${x.inv}</span>` : x.pay === 'pagado' ? `<button class="sm" data-a="askInv:${x.token}">Pedir factura</button>` : ''}</div></li>`;
  pub(`<section class="sect"><div class="head"><div><h1>Tus envíos, ${esc(d.me.name.split(' ')[0])}</h1><p class="mut">${act.length ? `${pl(act.length, 'paquete', 'paquetes')} en camino` : 'No tienes paquetes en camino'}${d.me.debt ? ` · Debes ${money(d.me.debt)}` : ''}</p></div><button class="pri" data-a="go:cotiza-${d.branch.id}">Mandar un paquete</button></div>${act.length ? `<div class="card"><ul class="list">${act.map(card).join('')}</ul></div>` : ''}${old.length ? `<h2>Anteriores</h2><div class="card"><ul class="list">${old.slice(0, 40).map(card).join('')}</ul></div>` : ''}</section>`, 'Mis envíos');
};
A.askInv = async t => { try { await api('POST', '/my/invoice', { token: t }); toast('Factura solicitada'); route(); } catch (e) { toast(e.message); if (/fiscales/.test(e.message)) A.go('cuenta'); } };
V.cuenta = async () => { const { me: m, branch: b } = await api('GET', '/my'); pub(`<section class="sect"><h1>Mi cuenta</h1><div class="two"><form class="card stack" data-f="acct"><h2>Datos fiscales y avisos</h2><div class="fg"><label>RFC<input name="rfc" value="${esc(m.rfc)}" maxlength="13"></label><label>Código postal fiscal<input name="cpf" value="${esc(m.cpf)}" inputmode="numeric" maxlength="5"></label></div><label>Razón social<input name="razon" value="${esc(m.razon)}"></label><label>Correo<input name="email" type="email" value="${esc(m.email)}"></label><label class="ck"><input type="checkbox" name="wa"${m.wa ? ' checked' : ''}>Recibir avisos por WhatsApp</label><p class="err"></p><button class="pri">Guardar</button></form><div class="card stack"><h2>Tu sucursal</h2><p><b>${esc(b.name)}</b><br>${esc(b.addr)}<br><span class="mut">${esc(b.hours)}</span></p><p class="s mut">Tu código es ${esc(m.code)}. Para cambiar tu teléfono o PIN, pídelo en la sucursal.</p></div></div></section>`, 'Mi cuenta'); };
F.acct = async v => { await api('PATCH', '/my', v); toast('Datos guardados'); };
