# Envío Shop

Plataforma para redes de centros de envío multipaquetería: corporativo, sucursales, mostrador, clientes y rastreo público.

**Verla sin instalar:** abre `index.html`. Corre como demo, con datos inventados que se quedan en tu navegador.

## Qué hace

| Quién | Qué puede hacer |
|---|---|
| Corporativo | Ventas, margen y alertas de todas las sucursales, regalías, tarifas y límites de margen, usuarios, marca y mensajes, bitácora |
| Dueño de sucursal | Cotizar, envíos, salidas, clientes, caja, su margen, su equipo |
| Mostrador | Lo mismo del día a día, sin ver costos ni ganancia |
| Cliente | Sus envíos, facturas, corregir direcciones, cotizar |
| Público | Rastrear, cotizar y dejar sus datos a una sucursal |

## Correrlo con servidor

Necesita Node 22.13 o más nuevo. No instala nada más.

```bash
npm run demo     # http://localhost:8080, con datos de ejemplo
npm test
```

Usuarios del demo: `corporativo@demo.mx`, `franquicia@demo.mx` y `mostrador@demo.mx`, contraseña `demo12345`. Cliente: `S01-P001`, PIN `482100`. No publiques el modo demo en internet.

Para una red real:

```bash
node server/admin.js crear "Nombre de la red" correo@dominio.mx https://dominio.mx
npm start
node server/admin.js respaldo respaldo.db
```

El primer comando muestra una contraseña temporal, que se cambia al entrar.

## Configuración

| Variable | Para qué |
|---|---|
| `PORT`, `DB` | Puerto y archivo de la base de datos |
| `SECURE=1` | Obligatoria con HTTPS (cookies seguras) |
| `TRUST_PROXY=1` | Sólo si hay un proxy propio enfrente |
| `HOOK_SECRET` | Firma de las actualizaciones de rastreo |
| `WA_TOKEN`, `WA_PHONE_ID`, `WA_TEMPLATE` | WhatsApp Cloud API. Sin ellas, los avisos se mandan a mano desde Mensajes |

Con Docker: `docker build -t envio-shop .` y monta un volumen en `/data`. El usuario del contenedor es `node`.

## Actualizar rastreo desde fuera

`POST /hooks/track` con `{"guia":"...","st":0-4}` y opcionalmente `by` (quién recibió) o `exc`. La cabecera `X-Signature` es el HMAC-SHA256 en hexadecimal del cuerpo, con `HOOK_SECRET`.

## Qué falta conectar

- **Guías automáticas.** Hoy la guía se genera en el portal de cada paquetería y aquí se escanea.
- **Tarifas.** Las que trae son de ejemplo. Se cambian en Tarifas.
- **Rastreo automático.** Falta quien consulte a las paqueterías y llame a `/hooks/track`.
- **WhatsApp.** El envío está probado contra un servidor simulado, no contra Meta.
- **Facturas.** Se solicitan y se marcan como emitidas. El timbrado CFDI necesita un PAC.

## Código

`js/domain.js` cotizador y lector de mensajes, `js/api.js` reglas y permisos (los mismos en demo y servidor), `js/app.js`, `staff.js`, `red.js` y `start.js` interfaz, `js/seed.js` datos de ejemplo, `server/` servidor y SQLite, `test/` pruebas.

Las marcas de paquetería pertenecen a sus dueños. Los logos de DHL, FedEx y UPS vienen de Simple Icons.
