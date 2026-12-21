# Envío Shop

Plataforma web de Envío Shop: portal de rastreo para clientes y panel interno del negocio.

Es un proyecto independiente: no comparte código con el resto de este repositorio.

## Qué incluye (demo)

- **Clientes:** rastreo de guías de DHL, FedEx, UPS, Estafeta, Redpack, Paquetexpress e internacionales; cuenta con código y PIN; cotizar y pre-registrar envíos; avisos; facturas; puntos.
- **Mi negocio:** inicio con pendientes del día, mostrador con escáner, envíos, nuevo envío con comparador de paqueterías, recolecciones, clientes, caja, facturas, avisos por WhatsApp, reportes, tarifas y configuración.

## Accesos del demo

- Cliente: código `P001`, PIN `4821`
- Panel: dueño `1234`, mostrador `2580`

Los datos son de ejemplo y se guardan en el navegador (localStorage). Los avisos de WhatsApp se abren con links `wa.me`.

## Abrirlo

Abre `index.html` en el navegador. No necesita instalar nada.

## Siguientes pasos para la versión real

- Base de datos y logins reales (por ejemplo Supabase).
- Rastreo automático con un agregador (Ship24, AfterShip o 17TRACK).
- Cotización y generación de guías con las cuentas de DHL, FedEx y UPS, o con Envia.com / Skydropx.
- WhatsApp Business Cloud API para avisos automáticos.
- Publicarlo con GitHub Pages en el dominio propio.
