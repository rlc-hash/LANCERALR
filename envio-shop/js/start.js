'use strict';
/* Arranque, rutas y barra del demo */
const RED = ['red', 'regalias', 'tarifas', 'usuarios', 'marca', 'bitacora'], STAFF = ['hoy', 'cotizar', 'envios', 'salidas', 'clientes', 'caja', 'mensajes', 'ajustes'];
async function enter() {
  if (!S.me || S.me.must) return; if (S.me.role === 'red') await loadBr(); else if (S.me.role !== 'cliente') { S.b = S.me.b; S.branchName = (await get('/branch')).name; }
  S.extras = S.me.role === 'cliente' ? [] : (await api('GET', '/extras'));
}
/* Una pantalla a la vez: si cambia la ruta mientras otra carga, gana la última. */
let busy = null, again = false;
function route() { if (busy) { again = true; return busy; } return busy = (async () => { try { do { again = false; await show(); } while (again); } finally { busy = null; } })(); }
async function show() {
  const h = decodeURIComponent(location.hash.slice(1)), i = h.indexOf('-'), me = S.me; let k = i < 0 ? h : h.slice(0, i), arg = i < 0 ? '' : h.slice(i + 1);
  if (me?.must) { $('#app').innerHTML = `<main style="max-width:520px"><h1>Elige tu contraseña</h1>${passForm()}</main>`; return; }
  const staff = me && me.role !== 'cliente'; if (!V[k]) k = me ? (me.role === 'cliente' ? 'mi' : me.role === 'red' ? 'red' : 'hoy') : 'inicio';
  if (STAFF.includes(k) && !staff || RED.includes(k) && me?.role !== 'red' || ['mi', 'cuenta'].includes(k) && me?.role !== 'cliente') k = me ? (me.role === 'cliente' ? 'mi' : 'hoy') : 'entrar';
  if (STAFF.includes(k) && !S.b) { toast('Primero da de alta una sucursal'); k = 'red'; }
  const same = S.last === k + arg, y = scrollY; try { await V[k](arg); } catch (e) { console.error(e); const m = `<p class="note bad">${esc(e.message)}</p><button data-a="retry">Intentar de nuevo</button>`; if (staff && !['inicio', 'cotiza', 'r'].includes(k)) shell(k, m); else pub(`<section class="sect">${m}</section>`); }
  S.last = k + arg; scrollTo(0, same ? y : 0);
}
A.retry = () => route();
const ROLES = [['red', 'Corporativo', 'U0', 'red'], ['franquicia', 'Dueño de sucursal', 'U1', 'hoy'], ['mostrador', 'Mostrador', 'U2', 'cotizar'], ['cliente', 'Cliente', 'S01-P001', 'mi'], ['', 'Página pública', '', 'inicio']];
function demoBar() { if (!DEMO) return; const d = $('#demo'); d.hidden = false; d.innerHTML = `<b>Demo con datos inventados</b><div role="group" aria-label="Ver como">${ROLES.map(r => `<button data-a="as:${r[0]}" aria-pressed="${(S.me?.role || '') === r[0]}">${r[1]}</button>`).join('')}</div><button data-a="reset">Reiniciar</button>`; }
A.as = async role => { const r = ROLES.find(x => x[0] === role); demo.user = role ? { id: r[2], role } : null; const u = role && demo.store.get(role === 'cliente' ? 'client' : 'user', r[2]); S.me = role ? { id: u.id, name: u.name, role, b: u.b } : null; S.b = ''; S.q = S.env = null; await enter(); demoBar(); A.go(r[3]); };
A.reset = async () => { demoInit(true); demo.store.tx(() => demo.store.put('seq', { id: 'x', at: 0 })); paint(await api('GET', '/brand')); await A.as(S.me?.role || ''); toast('Demo reiniciado'); };
addEventListener('hashchange', () => { if ($('#dlg').open) $('#dlg').close(); route(); });
(async () => {
  try {
    if (DEMO) demoInit(); paint(await api('GET', '/brand'));
    if (DEMO) { const h = location.hash.slice(1).split('-')[0]; if (RED.includes(h) || !h) S.me = { role: 'red' }; else if (STAFF.includes(h)) S.me = { role: 'franquicia' }; else if (['mi', 'cuenta'].includes(h)) S.me = { role: 'cliente' }; if (S.me) { const r = ROLES.find(x => x[0] === S.me.role), u = demo.store.get(r[0] === 'cliente' ? 'client' : 'user', r[2]); demo.user = { id: r[2], role: r[0] }; S.me = { id: u.id, name: u.name, role: r[0], b: u.b }; } } else S.me = await api('GET', '/me');
    await enter(); demoBar(); await route();
  } catch (e) { console.error(e); $('#app').innerHTML = `<p class="boot">${esc(e.message)}</p>`; }
})();
