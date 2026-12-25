/* Reglas de negocio puras: catálogos, zonas, tarifas, lectura de mensajes.
   El mismo archivo corre en el servidor (Node) y en el demo (navegador). Importes en centavos. */
(function (g) {
'use strict';
const D = 864e5, H = 36e5;
const ST = ['Recibido', 'Recolectado', 'En tránsito', 'En reparto', 'Entregado'];
const EXC = { demora: 'Demora en ruta', ausente: 'No había quien recibiera', direccion: 'Dirección incompleta', aduana: 'Detenido en aduana', danado: 'Paquete dañado' };
const PAY = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia', credito: 'Crédito' };
const CHANNELS = ['Amazon', 'Mercado Libre', 'TikTok Shop', 'UPS Access Point'];

/* [id, nombre, express, internacional, días, base 1 kg, kg extra] */
const CARR = {
  DHL: { color: '#d40511', sv: [['exp', 'Express', 1, 1, 1, 18500, 4400], ['eco', 'Económico', 0, 0, 3, 11800, 2500]], url: 'https://www.dhl.com/mx-es/home/rastreo.html?tracking-id=' },
  FedEx: { color: '#4d148c', sv: [['pri', 'Priority', 1, 1, 1, 19200, 4200], ['sav', 'Express Saver', 0, 0, 2, 14200, 3100]], url: 'https://www.fedex.com/fedextrack/?trknbr=' },
  UPS: { color: '#6b4423', sv: [['sav', 'Saver', 1, 1, 1, 18800, 4300], ['std', 'Standard', 0, 0, 3, 12600, 2700]], url: 'https://www.ups.com/track?tracknum=' },
  Estafeta: { color: '#c8102e', sv: [['dia', 'Día siguiente', 1, 0, 1, 13800, 3000], ['ter', 'Terrestre', 0, 0, 4, 8600, 1700]], url: '' },
  Paquetexpress: { color: '#00539b', sv: [['dom', 'Domicilio', 0, 0, 3, 9600, 1900]], url: '' },
  'J&T Express': { color: '#d7002b', sv: [['std', 'Estándar', 0, 0, 3, 7400, 1500]], url: '' },
  Redpack: { color: '#d9560f', sv: [['exp', 'Express', 1, 0, 2, 11200, 2400], ['eco', 'Ecoexpress', 0, 0, 4, 7900, 1600]], url: '' }
};
const CN = Object.keys(CARR);

/* Estado: [nombre, prefijos de CP, lat, lon] */
const STATES = {
  CDMX: ['Ciudad de México', [[1, 16]], 19.4, -99.1], AGS: ['Aguascalientes', [[20, 20]], 21.9, -102.3], BC: ['Baja California', [[21, 22]], 32.0, -115.9],
  BCS: ['Baja California Sur', [[23, 23]], 24.9, -110.9], CAMP: ['Campeche', [[24, 24]], 19.3, -90.4], COAH: ['Coahuila', [[25, 27]], 25.5, -101.5],
  COL: ['Colima', [[28, 28]], 19.2, -103.9], CHIS: ['Chiapas', [[29, 30]], 16.6, -92.9], CHIH: ['Chihuahua', [[31, 33]], 28.9, -106.2], DGO: ['Durango', [[34, 35]], 24.6, -104.5],
  GTO: ['Guanajuato', [[36, 38]], 20.8, -101.2], GRO: ['Guerrero', [[39, 41]], 17.3, -99.8], HGO: ['Hidalgo', [[42, 43]], 20.3, -98.8], JAL: ['Jalisco', [[44, 49]], 20.6, -103.4],
  MEX: ['Estado de México', [[50, 57]], 19.4, -99.6], MICH: ['Michoacán', [[58, 61]], 19.5, -101.7], MOR: ['Morelos', [[62, 62]], 18.8, -99.1], NAY: ['Nayarit', [[63, 63]], 21.6, -104.8],
  NL: ['Nuevo León', [[64, 67]], 25.6, -100.2], OAX: ['Oaxaca', [[68, 71]], 17.0, -96.7], PUE: ['Puebla', [[72, 75]], 19.0, -98.0], QRO: ['Querétaro', [[76, 76]], 20.7, -100.1],
  QROO: ['Quintana Roo', [[77, 77]], 20.4, -87.4], SLP: ['San Luis Potosí', [[78, 79]], 22.3, -100.4], SIN: ['Sinaloa', [[80, 82]], 24.8, -107.4], SON: ['Sonora', [[83, 85]], 29.0, -110.6],
  TAB: ['Tabasco', [[86, 86]], 18.0, -92.9], TAMS: ['Tamaulipas', [[87, 89]], 24.3, -98.6], TLAX: ['Tlaxcala', [[90, 90]], 19.3, -98.2], VER: ['Veracruz', [[91, 96]], 19.3, -96.5],
  YUC: ['Yucatán', [[97, 97]], 20.9, -89.4], ZAC: ['Zacatecas', [[98, 99]], 22.9, -102.6]
};
const CITIES = [['Guadalajara', 'JAL', '44100'], ['Zapopan', 'JAL', '45100'], ['Tlaquepaque', 'JAL', '45500'], ['Puerto Vallarta', 'JAL', '48300'], ['Tepatitlán', 'JAL', '47600'], ['Ciudad de México', 'CDMX', '06000'],
  ['CDMX', 'CDMX', '06000'], ['Monterrey', 'NL', '64000'], ['San Pedro Garza García', 'NL', '66200'], ['Querétaro', 'QRO', '76000'], ['Puebla', 'PUE', '72000'], ['León', 'GTO', '37000'], ['Moroleón', 'GTO', '38800'], ['Irapuato', 'GTO', '36500'],
  ['Celaya', 'GTO', '38000'], ['Mérida', 'YUC', '97000'], ['Cancún', 'QROO', '77500'], ['Playa del Carmen', 'QROO', '77710'], ['Tijuana', 'BC', '22000'], ['Mexicali', 'BC', '21000'], ['Ensenada', 'BC', '22800'], ['La Paz', 'BCS', '23000'],
  ['Los Cabos', 'BCS', '23400'], ['Chihuahua', 'CHIH', '31000'], ['Ciudad Juárez', 'CHIH', '32000'], ['Oaxaca', 'OAX', '68000'], ['Veracruz', 'VER', '91700'], ['Xalapa', 'VER', '91000'], ['Hermosillo', 'SON', '83000'], ['Morelia', 'MICH', '58000'],
  ['Uruapan', 'MICH', '60000'], ['Colima', 'COL', '28000'], ['Tecomán', 'COL', '28100'], ['Manzanillo', 'COL', '28200'], ['Toluca', 'MEX', '50000'], ['Ecatepec', 'MEX', '55000'], ['Cuernavaca', 'MOR', '62000'], ['Acapulco', 'GRO', '39300'],
  ['Pachuca', 'HGO', '42000'], ['Aguascalientes', 'AGS', '20000'], ['Zacatecas', 'ZAC', '98000'], ['San Luis Potosí', 'SLP', '78000'], ['Durango', 'DGO', '34000'], ['Torreón', 'COAH', '27000'], ['Saltillo', 'COAH', '25000'],
  ['Culiacán', 'SIN', '80000'], ['Mazatlán', 'SIN', '82000'], ['Tepic', 'NAY', '63000'], ['Villahermosa', 'TAB', '86000'], ['Tuxtla Gutiérrez', 'CHIS', '29000'], ['Campeche', 'CAMP', '24000'], ['Tampico', 'TAMS', '89000'], ['Reynosa', 'TAMS', '88500'], ['Tlaxcala', 'TLAX', '90000']];
const COUNTRIES = { 'Estados Unidos': 1, 'Canadá': 1.25, 'Colombia': 1.5, 'España': 1.6, 'Resto de América': 1.6, 'Resto de Europa': 1.8, 'Asia': 2 };
const SIZES = { sobre: ['Sobre', 0.5, [32, 24, 2]], chica: ['Caja chica', 2, [25, 20, 15]], mediana: ['Caja mediana', 5, [40, 30, 25]], grande: ['Caja grande', 12, [60, 45, 40]] };
const PROHIB = ['bateria', 'litio', 'perfume', 'alcohol', 'arma', 'dinero', 'medicamento', 'aerosol', 'inflamable', 'joyeria', 'pintura', 'gasolina'];

const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const digits = s => String(s ?? '').replace(/\D/g, '');
const money = c => (c < 0 ? '-' : '') + '$' + (Math.abs(c || 0) / 100).toLocaleString('es-MX', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
function stateOf(cp) { if (!/^\d{5}$/.test(cp || '')) return ''; const p = +cp.slice(0, 2); for (const k in STATES) if (STATES[k][1].some(([a, b]) => p >= a && p <= b)) return k; return ''; }
function km(a, b) { const r = x => x * Math.PI / 180, [, , la, lo] = STATES[a], [, , lb, lp] = STATES[b]; const h = Math.sin(r(lb - la) / 2) ** 2 + Math.cos(r(la)) * Math.cos(r(lb)) * Math.sin(r(lp - lo) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }
function zone(cpA, cpB) { const a = stateOf(cpA), b = stateOf(cpB); if (!a || !b) return 0; if (a === b) return 1; const d = km(a, b); return d < 350 ? 2 : d < 800 ? 3 : d < 1500 ? 4 : 5; }
function detect(g) {
  g = digits(g) === '' ? '' : String(g).replace(/[\s-]/g, '').toUpperCase();
  if (/^1Z[0-9A-Z]{16}$/.test(g)) return 'UPS'; if (/^MEX\d{8,12}$/.test(g)) return 'Paquetexpress'; if (/^(JMX|JT)\d{9,14}$/.test(g)) return 'J&T Express';
  if (/^\d{22}$/.test(g)) return 'Estafeta'; if (/^\d{12}$|^\d{15}$/.test(g)) return 'FedEx'; if (/^\d{10}$/.test(g)) return 'DHL'; if (/^\d{9}$/.test(g)) return 'Redpack'; return '';
}
function detectChannel(c) { c = String(c).toUpperCase(); if (/^(TBA|AMZ)/.test(c)) return 'Amazon'; if (/^(ML|MELI|4\d{10}$)/.test(c)) return 'Mercado Libre'; if (/^(TT|TTS)/.test(c)) return 'TikTok Shop'; if (/^1Z/.test(c)) return 'UPS Access Point'; return ''; }
/* Días feriados de fecha fija o móvil (Ley Federal del Trabajo, art. 74) */
function holiday(d) { const m = d.getMonth() + 1, n = d.getDate(), w = d.getDay(); if (w === 0) return true; if ([[1, 1], [5, 1], [9, 16], [12, 25]].some(x => x[0] === m && x[1] === n)) return true; return w === 1 && ((m === 2 && n <= 7) || (m === 3 && n >= 15 && n <= 21) || (m === 11 && n >= 15 && n <= 21)); }
function addBiz(t, n) { const d = new Date(t); while (n > 0) { d.setDate(d.getDate() + 1); if (!holiday(d)) n--; } d.setHours(19, 0, 0, 0); return d.getTime(); }
function billable(p) { const v = (+p.l || 0) * (+p.w || 0) * (+p.h || 0) / 5000; return { real: +p.kg || 0, vol: Math.round(v * 10) / 10, kg: Math.max(1, Math.ceil(Math.max(+p.kg || 0, v) - 1e-9)) }; }
const rateRow = (rates, c, sv) => (rates && rates[c + '|' + sv[0]]) || [sv[4], sv[5], sv[6]];

/* p: {from, cp|country, kg,l,w,h,pieces}  cfg: {rates, margin, margins, off:[paqueterías apagadas], disc} */
function quote(p, cfg, now) {
  const intl = !!p.country, z = intl ? 5 : zone(p.from, p.cp), b = billable(p), pcs = Math.max(1, Math.min(50, +p.pieces || 1));
  if (!z || (intl && !COUNTRIES[p.country])) return { opts: [], zone: 0, ...b };
  const opts = [];
  for (const c of CN) {
    if ((cfg.off || []).includes(c)) continue;
    const mg = cfg.margins && cfg.margins[c] != null ? cfg.margins[c] : cfg.margin;
    for (const sv of CARR[c].sv) {
      if (intl && !sv[3]) continue;
      const [d, base, per] = rateRow(cfg.rates, c, sv);
      const cost = Math.round((base + per * (b.kg - 1)) * (1 + .14 * (z - 1)) * (intl ? 2.2 * COUNTRIES[p.country] : 1)) * pcs;
      const days = d + (intl ? 3 : sv[2] ? (z >= 5 ? 1 : 0) : Math.floor((z - 1) / 2));
      const list = Math.ceil(cost * (1 + mg / 100) / 500) * 500, price = Math.max(cost, Math.ceil(list * (1 - (cfg.disc || 0) / 100) / 100) * 100);
      opts.push({ id: c + '|' + sv[0], c, sv: sv[1], exp: !!sv[2], days, eta: addBiz(now || Date.now(), days), cost, list, price });
    }
  }
  opts.sort((a, b) => a.price - b.price || a.days - b.days);
  if (opts.length) {
    opts[0].cheap = true;
    const f = Math.min(...opts.map(o => o.days)); opts.find(o => o.days === f).fast = true;
    opts.reduce((m, o) => o.price * (1 + .08 * o.days) < m.price * (1 + .08 * m.days) ? o : m).best = true;
  }
  return { opts, zone: z, ...b };
}

/* Convierte el mensaje de un cliente en datos para cotizar. */
function parseMsg(txt) {
  const n = ' ' + norm(txt).replace(/[,;:¿?¡!()]/g, ' ').replace(/\s+/g, ' ') + ' ', r = { pieces: 1 };
  let m = n.match(/(\d+(?:\.\d+)?)\s*(?:cm|cms)?\s*(?:x|por|\*|×)\s*(\d+(?:\.\d+)?)\s*(?:cm|cms)?\s*(?:x|por|\*|×)\s*(\d+(?:\.\d+)?)/);
  if (m) { r.l = +m[1]; r.w = +m[2]; r.h = +m[3]; }
  if ((m = n.match(/(\d+(?:\.\d+)?)\s*(?:kg|kgs|kilo|kilos|kilogramos|k)\b/))) r.kg = +m[1];
  else if ((m = n.match(/(\d+)\s*(?:g|gr|grs|gramos)\b/))) r.kg = +m[1] / 1000;
  else if (/medio kilo/.test(n)) r.kg = .5; else if (/un kilo/.test(n)) r.kg = 1;
  if (/\b(sobre|documentos?|papeles)\b/.test(n) && !r.l) { r.kg = r.kg || .5;[r.l, r.w, r.h] = SIZES.sobre[2]; }
  if ((m = n.match(/\b(\d{1,2})\s*(?:cajas|paquetes|bultos|piezas|sobres)\b/))) r.pieces = +m[1];
  const found = [], pre = i => (n.slice(0, i).trim().split(' ').slice(-3).join(' '));
  const kind = i => { const p = pre(i); return /\b(a|para|hacia|hasta|destino)( la| el)?( ciudad de)?( cp| c\.p\.)?$/.test(p) ? 2 : /\b(de|desde|en|origen)( la| el)?( cp| c\.p\.)?$/.test(p) ? 0 : 1; };
  for (const [name, st, cp] of CITIES) { const k = norm(name), i = n.search(new RegExp('\\b' + k + '\\b')); if (i > 0) found.push({ i, end: i + k.length, name, st, cp, k: kind(i) }); }
  const cps = [...n.matchAll(/\b(\d{5})\b/g)].filter(x => stateOf(x[1])).map(x => ({ i: x.index, cp: x[1], k: kind(x.index) }));
  const best = a => a.slice().sort((x, y) => y.k - x.k || y.i - x.i)[0];
  const city = best(found);
  /* un CP pegado al nombre de una ciudad hereda si es origen o destino */
  for (const c of cps) if (c.k === 1) { const near = found.filter(f => f.end <= c.i).sort((a, b) => b.end - a.end)[0]; if (near) c.k = near.k; }
  const cp = best(cps);
  if (cp && cp.k > 0) { r.cp = cp.cp; const st = stateOf(cp.cp); r.city = found.find(f => f.st === st && f.k > 0)?.name || STATES[st][0]; }
  else if (city && city.k > 0) { r.cp = city.cp; r.city = city.name; r.cpGuess = true; }
  if (!r.cp) for (const c in COUNTRIES) if (n.includes(' ' + norm(c) + ' ')) r.country = c;
  if (!r.cp && !r.country && /\b(eeuu|usa|eua|houston|los angeles|chicago|dallas|san antonio)\b/.test(n)) r.country = 'Estados Unidos';
  if ((m = String(txt).match(/(?:soy|me llamo|mi nombre es)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)?)/i))) r.name = m[1];
  if ((m = n.replace(/[-.]/g, ' ').match(/\b(?:52 ?1? ?)?(\d{2,3} ?\d{3,4} ?\d{4})\b/)) && digits(m[1]).length === 10) r.phone = digits(m[1]);
  r.warn = PROHIB.find(w => n.includes(w)) || '';
  r.missing = [!r.cp && !r.country && 'a qué ciudad o código postal va', !r.kg && 'cuánto pesa', !r.l && 'las medidas (largo x ancho x alto)'].filter(Boolean);
  return r;
}
const dayName = t => new Date(t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'short' });
function replyText(p, q, who, max) {
  const hi = p.name ? `Hola ${p.name.split(' ')[0]}` : 'Hola';
  if (!q || !q.opts.length) return `${hi}, con gusto te cotizo. ¿Me dices ${(p.missing || []).join(', ').replace(/, ([^,]*)$/, ' y $1') || 'el destino'}?`;
  const dst = p.country || p.city || ('CP ' + p.cp);
  const pick = q.opts.slice(0, max || 4), fast = q.opts.find(o => o.fast); if (fast && !pick.includes(fast)) pick.push(fast);
  return `${hi}, tu envío a ${dst} (${q.kg} kg${p.pieces > 1 ? ' x ' + p.pieces + ' paquetes' : ''}):\n\n` + pick.map((o, i) => `${i + 1}. ${o.c} ${o.sv}: *${money(o.price)}*, llega ${dayName(o.eta)}`).join('\n') + `\n\nPrecios con IVA${p.l ? '' : ', sujetos a las medidas de tu caja'}. Respóndeme el número que prefieras y te lo aparto. ${who}`;
}
g.Dom = { D, H, ST, EXC, PAY, CHANNELS, CARR, CN, STATES, CITIES, COUNTRIES, SIZES, PROHIB, norm, digits, money, stateOf, zone, detect, detectChannel, holiday, addBiz, billable, quote, parseMsg, replyText, rateRow };
})(globalThis);
