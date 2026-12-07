# Simplicity Records — tienda web

Web estática (HTML + CSS + JS, sin dependencias) para vender vinilos, CDs y merch del sello. Se publica con GitHub Pages.

## Qué editar

- **Productos y precios:** bloque `PRODUCTOS` en `js/app.js`.
- **Correo de pedidos:** `TIENDA.email` en `js/app.js`.
- **Datos legales pendientes:** en las páginas legales aparecen resaltados en dorado entre corchetes `[...]` (titular, NIF, domicilio, teléfono, métodos de pago, tarifas de envío). Búscalos con `grep -n 'class="dato"' *.html`.

## Páginas

| Archivo | Contenido |
|---|---|
| `index.html` | Portada y tienda con carrito |
| `aviso-legal.html` | Aviso legal (LSSI-CE art. 10) |
| `privacidad.html` | Política de privacidad (RGPD / LOPDGDD) |
| `cookies.html` | Política de cookies + panel de configuración |
| `condiciones-venta.html` | Condiciones generales de venta (TRLGDCU) |
| `devoluciones.html` | Desistimiento 14 días, excepciones, garantía 3 años, formulario |
| `envios.html` | Destinos, costes, plazos, IGIC/aduana |

## Pedidos

El carrito genera un correo con el pedido (no hay pasarela de pago todavía). Para cobrar online, conecta Stripe Payment Links, Shopify Buy Button o similar, y actualiza la sección de pago de `condiciones-venta.html` y la tabla de destinatarios de `privacidad.html`.

## Cookies

Hoy solo se usa almacenamiento técnico (carrito y elección de cookies). Si añades analítica o píxeles, cárgalos solo dentro de `cargarOpcionales()` en `js/app.js` y añádelos a la tabla de `cookies.html`.

> Los textos legales son una base sólida, pero conviene que un gestor o abogado los revise con los datos reales antes de vender.
