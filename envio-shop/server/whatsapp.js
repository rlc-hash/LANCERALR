'use strict';
/* Envía la cola de avisos con WhatsApp Cloud API (Meta).
   Necesita una plantilla aprobada con una variable en el cuerpo: "Aviso de tu envío: {{1}} Gracias por tu preferencia." */
module.exports = function worker({ store, token, phoneId, template, lang = 'es_MX', base = 'https://graph.facebook.com/v21.0', log = () => {}, batch = 20 }) {
  let busy = false;
  return async function run() {
    if (busy) return 0; busy = true; let n = 0;
    try {
      /* Los PIN no se mandan por aquí: Meta exige plantillas de autenticación aparte. */
      for (const m of store.list('msg').filter(x => x.st === 'pendiente' && x.k !== 'pin' && (x.tries || 0) < 4 && (x.next || 0) <= Date.now()).slice(0, batch)) {
        let err = ''; 
        try {
          const r = await fetch(`${base}/${phoneId}/messages`, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ messaging_product: 'whatsapp', to: '52' + m.phone, type: 'template', template: { name: template, language: { code: lang }, components: [{ type: 'body', parameters: [{ type: 'text', text: m.txt.replace(/\s+/g, ' ') }] }] } }) });
          const j = await r.json().catch(() => ({})); if (!r.ok) err = j.error?.message || 'HTTP ' + r.status; else { m.st = 'enviado'; m.sentAt = Date.now(); m.wamid = j.messages?.[0]?.id || ''; n++; }
        } catch (e) { err = e.message; }
        if (err) { m.tries = (m.tries || 0) + 1; m.err = err; m.next = Date.now() + 6e4 * 4 ** m.tries; if (m.tries >= 4) m.st = 'fallido'; log({ whatsapp: m.id, err }); }
        store.put('msg', m);
      }
    } finally { busy = false; }
    return n;
  };
};
