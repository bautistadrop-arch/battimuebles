# BATTI MUEBLES · tienda online

Página estática de **BATTI! Mueblería y Deco** (Luján, Buenos Aires). Sin dependencias: solo hace falta Node 18 o más nuevo.

```bash
node build.mjs        # genera la página en dist/
```

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Productos, precios, medidas y categorías | `data/productos.json` |
| WhatsApp, dirección, Instagram, destacados y novedades de la portada | `data/config.mjs` |
| Fotos de productos | `public/fotos/<slug>.jpg` |
| Logo | `public/logo.png` |
| Diseño (colores, tipografías) | `public/assets/styles.css` |
| Carrito, filtros del catálogo y pedido por WhatsApp | `src/app.js` |
| Textos y estructura de cada página | `build.mjs` |

Cada producto en `data/productos.json` tiene esta forma:

```json
{ "slug": "mesa-maciza-2x1", "nombre": "Mesa maciza 2x1", "categoria": "Mesas", "subcategoria": "Mesas",
  "medidas": "2 x 1 m", "precio": 790000, "foto": "/fotos/mesa-maciza-2x1.jpg" }
```

Con `"precio": null` el producto aparece como “Consultar precio”. Con `"foto": null` se muestra el logo.

## Cómo compra el cliente

El carrito queda guardado en el navegador. Al finalizar, el cliente completa sus datos y se abre WhatsApp con el pedido listo para enviar a +54 9 11 3946-9236. En la página no se cobra nada (Mercado Pago queda para más adelante).

## Publicación (Cloudflare)

Proyecto conectado a este repositorio:

- Comando de build: `node build.mjs`
- Carpeta de salida: `dist`

Si el dominio final no es `battimuebles.bautistadrop.workers.dev`, cambiá `url` en `data/config.mjs` (lo usa el sitemap) o definí la variable `SITE_URL` en Cloudflare.

> Catálogo, precios y fotos provisorios, tomados del catálogo del local. Reemplazalos por los propios cuando estén listos.
