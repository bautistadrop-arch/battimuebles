// Genera la página estática de BATTI MUEBLES en la carpeta dist/.
// Uso: node build.mjs   (variable opcional SITE_URL para el sitemap y las URLs canónicas)
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { site, categoryOrder, home, promoBar } from './data/config.mjs';
import { icon, iconPaths } from './src/icons.mjs';

const SITE_URL = (process.env.SITE_URL || site.url).replace(/\/$/, '');
const OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
const products = JSON.parse(readFileSync('data/productos.json', 'utf8'));
const bySlug = Object.fromEntries(products.map(p => [p.slug, p]));

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = v => '$' + new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(v);
const price = p => p.precio == null ? 'Consultar precio' : (p.variantes?.length > 1 ? 'Desde ' : '') + money(p.precio);
const whatsapp = (msg = site.whatsappDefault) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function write(path, html) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const logo = (dark = false) => `<span class="brand-logo${dark ? ' inverted' : ''}"><img src="/logo.png" alt="BATTI! Mueblería y Deco" width="215" height="215"></span>`;
const waLink = (text = 'Escribinos por WhatsApp', msg, cls = 'button outline') =>
  `<a class="${cls}" href="${esc(whatsapp(msg))}" target="_blank" rel="noopener noreferrer">${icon('message', 18)}${esc(text)}</a>`;

const productImage = (p, eager = false) => p.foto
  ? `<img class="product-photo" src="${p.foto}" alt="${esc(p.nombre)}" loading="${eager ? 'eager' : 'lazy'}" onerror="this.outerHTML=window.BATTI_PH">`
  : `<div class="photo-placeholder">${logo()}<span>Foto próximamente</span></div>`;

function productCard(p, novelty = false) {
  return `<article class="product-card" data-slug="${p.slug}" data-c="${esc(p.categoria)}" data-s="${esc(p.subcategoria)}" data-n="${esc(normalize(p.nombre))}" data-p="${p.precio ?? ''}">
<a class="product-image-link" href="/producto/${p.slug}/">${productImage(p)}${novelty ? '<span class="badge">Novedad</span>' : p.crudo ? '<span class="badge badge-raw">En crudo</span>' : ''}<span class="view-product">Ver producto ${icon('arrowRight', 16)}</span></a>
<div class="product-card-bottom"><div><span class="eyebrow">${esc(p.subcategoria)}</span><a href="/producto/${p.slug}/"><h3>${esc(p.nombre)}</h3></a><p>${price(p)}</p></div>${p.variantes ? `<a class="add-small" href="/producto/${p.slug}/" aria-label="Elegir medida de ${esc(p.nombre)}">${icon('plus', 20)}</a>` : `<button class="add-small" data-add="${p.slug}" aria-label="Agregar ${esc(p.nombre)} al carrito">${icon('plus', 20)}</button>`}</div></article>`;
}

const nav = [['Inicio', '/'], ['Catálogo', '/catalogo/'], ['Muebles a medida', '/muebles-a-medida/'], ['Quiénes somos', '/quienes-somos/'], ['Contacto', '/contacto/']];

function promoStrip() {
  const items = promoBar.map(([i, t, href]) => {
    const url = href === 'whatsapp' ? esc(whatsapp()) + '" target="_blank" rel="noopener noreferrer' : href;
    return `<a href="${url}">${icon(i, 14)}<span>${esc(t)}</span></a><span class="promo-dot" aria-hidden="true">✦</span>`;
  }).join('');
  return `<div class="announcement promo-bar" aria-label="Novedades de BATTI"><div class="promo-track"><div class="promo-group">${items}</div><div class="promo-group" aria-hidden="true">${items.replace(/<a /g, '<a tabindex="-1" ')}</div></div></div>`;
}

function heroSlides() {
  const slides = pick(home.heroSlides).filter(p => p.foto);
  return `<div class="hero-visual" data-slider>${slides.map((p, i) => `<figure class="hero-slide${i ? '' : ' active'}" data-slide><img src="${p.foto}" alt="${esc(p.nombre)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}><figcaption><a href="/producto/${p.slug}/" class="hero-tag"><span class="eyebrow">${esc(p.categoria)}</span><strong>${esc(p.nombre)}</strong><span>${price(p)} <em>Ver ${icon('arrowRight', 14)}</em></span></a></figcaption></figure>`).join('')}
<div class="hero-controls"><button data-prev-slide aria-label="Foto anterior">${icon('arrowRight', 18)}</button><div class="hero-dots">${slides.map((p, i) => `<button data-dot="${i}" aria-label="Ver ${esc(p.nombre)}"${i ? '' : ' class="active"'}><span></span></button>`).join('')}</div><button data-next-slide aria-label="Foto siguiente">${icon('arrowRight', 18)}</button></div></div>`;
}

function layout({ title, description, path, body, image, noindex = false, jsonld }) {
  const fullTitle = path === '/' ? title : `${title} | BATTI MUEBLES`;
  const url = SITE_URL + path;
  const ogImage = SITE_URL + (image || '/' + home.heroImage);
  const navLinks = nav.map(([label, href]) => `<a href="${href}"${(href === '/' ? path === '/' : path.startsWith(href)) ? ' class="active"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="google-site-verification" content="sFH2h1j_1iLXpB4mG-e6WKwO1RGxdj6tSjUmmQGEorc">
${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_AR">
<meta property="og:site_name" content="BATTI MUEBLES">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3b2a20">
<link rel="icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip-link" href="#contenido">Saltar al contenido</a>
<header class="site-header">${promoStrip()}
<div class="nav-wrap container"><a href="/" aria-label="BATTI - Inicio">${logo()}</a><nav class="desktop-nav" aria-label="Navegación principal">${navLinks}</nav>
<div class="header-actions"><a href="/catalogo/" aria-label="Buscar muebles">${icon('search', 21)}</a><span class="action-divider"></span><button data-open-cart aria-label="Abrir carrito">${icon('bag', 22)}<span class="cart-count" data-cart-count>0</span></button><button class="mobile-toggle" data-open-menu aria-label="Abrir menú">${icon('menu', 25)}</button></div></div></header>
<main id="contenido">
${body}
</main>
<footer class="footer"><div class="container footer-grid">
<div><a href="/">${logo(true)}</a><p>Muebles que acompañan tu vida.<br>Diseños que hacen de tu casa un hogar.</p><a href="${site.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram de BATTI">${icon('instagram', 22)}</a></div>
<div class="footer-links"><h4>Explorá BATTI</h4>${nav.slice(1).map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}<a href="/envios-y-pagos/">Envíos y medios de pago</a></div>
<div class="footer-links"><h4>Hablemos</h4><a href="${esc(whatsapp())}" target="_blank" rel="noopener noreferrer">${site.whatsappLabel}</a><a href="${site.instagram}" target="_blank" rel="noopener noreferrer">${site.instagramLabel}</a><p>${site.address}<br>${site.city}, Argentina</p></div>
<div><h4>Tu hogar, a tu medida</h4><p>Contanos tu idea.<br>Nosotros la hacemos mueble.</p><a href="/muebles-a-medida/" class="footer-cta">Hablemos de tu proyecto ${icon('arrowRight', 17)}</a></div>
</div><div class="container footer-bottom"><span>© ${new Date().getFullYear()} BATTI MUEBLES. Todos los derechos reservados.</span><span>Hecho para tu hogar, desde Luján.</span></div></footer>
<a class="whatsapp-float" href="${esc(whatsapp())}" target="_blank" rel="noopener noreferrer" aria-label="Escribinos por WhatsApp">${icon('message', 27)}</a>
<div class="sheet-overlay" data-overlay></div>
<aside class="sheet cart-drawer" id="cart" aria-label="Carrito" aria-hidden="true"><button class="sheet-close" data-close aria-label="Cerrar">${icon('x', 22)}</button><h2>Tu carrito <span data-cart-title-count>(0)</span></h2><p class="sub">Un paso más cerca de transformar tu hogar.</p><div class="cart-body" data-cart-body></div></aside>
<aside class="sheet mobile-menu" id="menu" aria-label="Menú" aria-hidden="true"><button class="sheet-close" data-close aria-label="Cerrar">${icon('x', 22)}</button><h2>Explorá BATTI</h2><p>Muebles para cada espacio.</p><nav>${nav.map(([l, h]) => `<a href="${h}">${l}${icon('arrowRight', 17)}</a>`).join('')}</nav>${waLink()}</aside>
<script>window.BATTI_PH=${JSON.stringify(`<div class="photo-placeholder">${logo()}<span>Foto próximamente</span></div>`)};window.BATTI_SITE=${JSON.stringify({ whatsapp: site.whatsapp, address: site.address, city: site.city })};</script>
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

const pageHeading = (eyebrow, title, desc) => `<div class="page-heading"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${desc}</p></div>`;
const pick = slugs => slugs.map(s => bySlug[s]).filter(Boolean);

const storeLd = {
  '@context': 'https://schema.org', '@type': 'FurnitureStore', name: 'BATTI MUEBLES', alternateName: 'Batti! Mueblería y Deco',
  url: SITE_URL, telephone: '+' + site.whatsapp, image: SITE_URL + '/' + home.heroImage,
  address: { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'Luján', addressRegion: 'Buenos Aires', addressCountry: 'AR' },
  sameAs: [site.instagram],
};

// ---------- Inicio ----------
{
  const cats = home.categoryCards.map(c => {
    const p = bySlug[c.slug] ?? products.find(p => p.categoria === c.name && p.foto);
    return `<a class="category-card" href="/catalogo/?categoria=${encodeURIComponent(c.name)}">${p ? productImage(p) : ''}<span class="category-shade"></span><div><span>${c.desc}</span><h3>${c.name}</h3></div>${icon('arrowUpRight', 24)}</a>`;
  }).join('');
  const benefits = [['hammer', 'Fabricación propia', 'Calidad en cada detalle'], ['ruler', 'Trabajos a medida', 'Pensados para tu espacio'], ['truck', 'Envíos a todo el país', 'Llegamos hasta tu hogar'], ['card', 'Elegí cómo pagar', 'Transferencia, efectivo o tarjeta']]
    .map(([i, t, s]) => `<div>${icon(i, 27, 1.3)}<div><strong>${t}</strong><span>${s}</span></div></div>`).join('');
  const body = `<section class="hero hero-split"><div class="container hero-content"><span class="hero-eyebrow"><span></span> DISEÑO QUE SE SIENTE EN CASA</span><h1>Muebles de calidad<br>para transformar<br><em>tus espacios.</em></h1><p>Diseños que inspiran. Calidad que perdura.<br>Encontrá el mueble que va con vos.</p><div class="hero-buttons"><a href="/catalogo/" class="button light">Ver catálogo ${icon('arrowRight', 18)}</a>${waLink(undefined, undefined, 'button hero-outline')}</div><div class="hero-note"><span class="small-line"></span> FABRICACIÓN PROPIA · LUJÁN, BUENOS AIRES</div></div>${heroSlides()}</section>
<section class="benefits"><div class="container benefits-grid">${benefits}</div></section>
<section class="section container"><div class="section-top"><div><span class="eyebrow">CADA RINCÓN, UNA POSIBILIDAD</span><h2>Encontrá tu próximo mueble</h2></div><a href="/catalogo/" class="text-link">Ver todas las categorías ${icon('arrowRight', 17)}</a></div><div class="category-grid">${cats}</div></section>
<section class="section featured-section"><div class="container"><div class="section-top"><div><span class="eyebrow">ELEGIDOS PARA VOS</span><h2>Diseños que enamoran</h2></div><a href="/catalogo/" class="text-link">Ver todo el catálogo ${icon('arrowRight', 17)}</a></div><div class="product-grid home-products">${pick(home.featured).map(p => productCard(p)).join('')}</div></div></section>
<section class="custom-banner container"><div class="custom-image"><img src="/${home.customImage}" alt="Mueble de BATTI" loading="lazy"><span>HECHO PARA VOS</span></div><div class="custom-content"><span class="eyebrow">TU IDEA. NUESTRO OFICIO.</span><h2>Tu espacio es único.<br><em>Tu mueble también.</em></h2><p>¿Tenés algo en mente? Lo hacemos realidad. Diseñamos y fabricamos muebles a medida para que cada rincón se sienta tuyo.</p><a href="/muebles-a-medida/" class="button">Conocé nuestros trabajos a medida ${icon('arrowRight', 18)}</a></div></section>
<section class="section container"><div class="section-top"><div><span class="eyebrow">NUEVAS IDEAS PARA TU HOGAR</span><h2>Novedades para descubrir</h2></div><a href="/catalogo/" class="text-link">Explorar novedades ${icon('arrowRight', 17)}</a></div><div class="product-grid home-products">${pick(home.novelties).map(p => productCard(p, true)).join('')}</div><p class="section-footnote">Una selección de nuestro catálogo para inspirarte. Consultanos por ofertas vigentes.</p></section>
<section class="visit-strip"><div class="container"><div><span class="eyebrow">TE ESPERAMOS EN LUJÁN</span><h2>Vení a encontrar eso que buscás.</h2><p>${site.address}, ${site.city}.</p></div><a href="/contacto/" class="button outline">Conocé nuestro local ${icon('arrowUpRight', 18)}</a></div></section>`;
  write('index.html', layout({ title: 'Batti Muebles | Mueblería y deco en Luján', description: `Batti Muebles, mueblería y deco en Luján, Buenos Aires: muebles de calidad, fabricación propia y trabajos a medida. Explorá ${products.length} productos. Envíos a todo el país.`, path: '/', body, jsonld: storeLd }));
}

// ---------- Catálogo ----------
{
  const count = c => products.filter(p => p.categoria === c).length;
  const ordered = [...products].sort((a, b) => categoryOrder.indexOf(a.categoria) - categoryOrder.indexOf(b.categoria));
  const opts = categoryOrder.map(c => `<option value="${esc(c)}">${c}</option>`).join('');
  const body = `<div class="container breadcrumb"><a href="/">Inicio</a><span>/</span>Catálogo</div>${pageHeading('ENCONTRÁ EL QUE VA CON VOS', 'Nuestro catálogo', 'Muebles para cada espacio, diseños para cada forma de vivir.')}
<div class="container catalog-layout" data-catalog><aside class="catalog-sidebar"><h3>${icon('sliders', 18)} Categorías</h3><button data-cat="" class="selected">Todos los muebles <span>${products.length}</span></button>${categoryOrder.map(c => `<button data-cat="${esc(c)}">${c}<span>${count(c)}</span></button>`).join('')}<a href="/muebles-a-medida/" class="custom-side">Muebles a medida ${icon('arrowRight', 16)}</a></aside>
<div class="catalog-results"><div class="catalog-toolbar"><div class="search-field">${icon('search', 18)}<input data-q aria-label="Buscar por nombre" placeholder="¿Qué mueble estás buscando?"><button data-clear-q aria-label="Borrar búsqueda" hidden>${icon('x', 16)}</button></div><select class="select" data-sort aria-label="Ordenar por"><option value="">Orden del catálogo</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option></select></div>
<div class="mobile-category"><select class="select" data-cat-select aria-label="Categoría"><option value="">Todas las categorías</option>${opts}</select></div>
<div class="results-meta"><p><strong data-count>${products.length}</strong> productos<span data-count-cat></span></p><select class="select" data-sub aria-label="Subcategoría"><option value="">Todas las subcategorías</option></select></div>
<button class="filter-clear" data-clear hidden>${icon('x', 14)} Limpiar filtros</button>
<div class="product-grid" data-grid>${ordered.map(p => productCard(p)).join('')}</div>
<nav class="pagination" data-pages aria-label="Páginas del catálogo" hidden><button data-prev>Anterior</button><span data-page-label></span><button data-next>Siguiente</button></nav>
<div class="empty-results" data-empty hidden>${icon('search', 40)}<h2>No encontramos ese mueble</h2><p>Probá con otro nombre o limpiá los filtros para ver todos los diseños.</p><button class="button" data-clear>Ver todos los muebles</button></div></div></div>`;
  write('catalogo/index.html', layout({ title: 'Catálogo de muebles', description: `Explorá los ${products.length} muebles de BATTI. Mesas, sillas, racks, cómodas y mucho más. Filtrá por categoría y consultá por WhatsApp.`, path: '/catalogo/', body }));
}

// ---------- Productos ----------
for (const p of products) {
  const related = products.filter(x => x.subcategoria === p.subcategoria && x.slug !== p.slug).slice(0, 4);
  const v0 = p.variantes?.[0];
  const unit = v0 ? { medidas: v0.medida, precio: v0.precio } : p;
  const msg = `¡Hola, BATTI! Quiero consultar por ${p.nombre}${unit.medidas ? ' (' + unit.medidas + ')' : ''}. ${unit.precio == null ? '¿Me pasan el precio?' : 'Precio del catálogo: ' + money(unit.precio) + '.'} Me interesa 1 unidad.`;
  const desc = p.crudo
    ? `${p.nombre.replace(/ en crudo$/, '')} de pino macizo, en crudo: viene sin pintar ni lustrar, listo para que lo termines a tu gusto o lo disfrutes al natural. Consultanos por disponibilidad antes de comprar.`
    : `${p.nombre}, parte de nuestra selección de ${p.subcategoria.toLocaleLowerCase('es-AR')}. Una propuesta para renovar tu espacio y darle tu estilo. Consultanos por disponibilidad y opciones antes de comprar.`;
  const ficha = v0 ? v0.ficha : p.ficha;
  const variants = p.variantes ? `<div class="variant-picker"><label>Elegí la medida</label><div class="variant-options" role="radiogroup" aria-label="Medida">${p.variantes.map((v, i) => `<button type="button" role="radio" aria-checked="${i ? 'false' : 'true'}" class="variant${i ? '' : ' selected'}" data-variant="${i}" data-medida="${esc(v.medida)}" data-precio="${v.precio ?? ''}" data-ficha="${esc(v.ficha || '')}">${esc(v.medida)}</button>`).join('')}</div></div>` : '';
  const body = `<div class="container breadcrumb"><a href="/">Inicio</a><span>/</span><a href="/catalogo/?categoria=${encodeURIComponent(p.categoria)}">${esc(p.categoria)}</a><span>/</span><span>${esc(p.nombre)}</span></div>
<section class="container product-detail" data-product="${p.slug}"><div class="detail-image">${productImage(p, true)}</div><div class="detail-info"><span class="eyebrow">${esc(p.categoria)} · ${esc(p.subcategoria)}</span><h1>${esc(p.nombre)}</h1><p class="detail-price" data-detail-price>${unit.precio == null ? 'Consultar precio' : money(unit.precio)}</p><p class="detail-description">${esc(desc)}</p>${variants}${unit.medidas || ficha ? `<p class="measurements">${icon('ruler', 21)}<span><strong>Medidas</strong><span data-detail-medida>${esc([unit.medidas, ficha].filter(Boolean).join(' · '))}</span></span></p>` : ''}
<div class="detail-buy"><label>Cantidad</label><div class="quantity"><button type="button" data-qty="-1" aria-label="Reducir cantidad">${icon('minus', 14)}</button><span data-qty-value>1</span><button type="button" data-qty="1" aria-label="Aumentar cantidad">${icon('plus', 14)}</button></div><button class="button full" data-add-detail="${p.slug}"${v0 ? ' data-v="0"' : ''}>${icon('bag', 19)}Agregar al carrito</button>${waLink('Consultar por WhatsApp', msg, 'button outline full')}</div>
<p class="detail-disclaimer">Precios y disponibilidad a confirmar al momento de la compra.</p><div class="detail-benefits"><span>${icon('truck', 19)} Envíos a todo el país</span><span>${icon('card', 19)} Transferencia, efectivo o tarjeta</span></div><a class="text-link" href="/envios-y-pagos/">Información de envíos y pagos ${icon('arrowRight', 15)}</a></div></section>
${related.length ? `<section class="section container"><span class="eyebrow">COMPLETÁ TU ESPACIO</span><h2>También te pueden gustar</h2><br><div class="product-grid home-products">${related.map(x => productCard(x)).join('')}</div></section>` : ''}`;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, category: p.subcategoria, description: desc, brand: { '@type': 'Brand', name: 'BATTI MUEBLES' },
    ...(p.foto ? { image: SITE_URL + p.foto } : {}),
    ...(p.precio != null ? { offers: { '@type': p.variantes ? 'AggregateOffer' : 'Offer', priceCurrency: 'ARS', ...(p.variantes ? { lowPrice: p.precio, highPrice: Math.max(...p.variantes.map(v => v.precio ?? 0)), offerCount: p.variantes.length } : { price: p.precio }), availability: 'https://schema.org/InStock', url: `${SITE_URL}/producto/${p.slug}/` } } : {}),
    ...(p.medidas ? { additionalProperty: { '@type': 'PropertyValue', name: 'Medidas', value: p.medidas } } : {}) };
  write(`producto/${p.slug}/index.html`, layout({ title: p.nombre, description: `${p.nombre} en BATTI MUEBLES. ${p.medidas ? 'Medidas: ' + p.medidas + '. ' : ''}${price(p)}. Consultá por WhatsApp y recibí en todo el país.`, path: `/producto/${p.slug}/`, image: p.foto || undefined, body, jsonld: ld }));
}

// ---------- Muebles a medida ----------
{
  const steps = [['message', '01', 'Contanos tu idea', 'Qué mueble buscás y cómo lo imaginás.'], ['ruler', '02', 'Definimos los detalles', 'Medidas, diseño y presupuesto a confirmar.'], ['hammer', '03', 'Lo hacemos para vos', 'Coordinamos la fabricación y la entrega.']]
    .map(([i, n, t, s]) => `<div>${icon(i, 25)}<span><small>${n}</small><h3>${t}</h3><p>${s}</p></span></div>`).join('');
  const body = `${pageHeading('TU IDEA. NUESTRO OFICIO.', 'Hecho para tu espacio', 'Cada hogar es diferente. Por eso también hacemos muebles a tu medida.')}<section class="container custom-page"><div><img src="/${home.customImage}" alt="Mueble de BATTI" class="editorial-image" loading="lazy"><h2>Lo imaginás. Lo hacemos.</h2><p>En BATTI contamos con fabricación propia y realizamos trabajos a medida. Contanos qué necesitás, las medidas de tu espacio y la idea que tenés en mente. Juntos podemos encontrar una propuesta que vaya con vos.</p><div class="custom-steps">${steps}</div></div>
<form class="form-panel" data-custom-form><span class="eyebrow">EMPECEMOS A CREAR</span><h2>Contanos tu proyecto</h2><p>Al continuar se abre WhatsApp con tu consulta. Revisá el mensaje y tocá enviar para que nos llegue.</p><label>Tu nombre<input name="nombre" required maxlength="100" autocomplete="name" placeholder="¿Cómo te llamás?"></label><label>¿Qué mueble necesitás?<input name="mueble" required maxlength="200" placeholder="Por ejemplo, una mesa o un vestidor"></label><label>Medidas aproximadas<input name="medidas" required maxlength="200" placeholder="Ancho, alto y profundidad"></label><label>Comentarios<textarea name="comentarios" rows="4" maxlength="1200" placeholder="Contanos sobre tu espacio y tu idea"></textarea></label><button class="button full" type="submit">${icon('message', 19)}Enviar consulta por WhatsApp</button><small>Presupuesto, plazos y seña a confirmar según el proyecto.</small><div class="notice" data-custom-done hidden role="status">Tu consulta está preparada. <a target="_blank" rel="noopener noreferrer">Abrir WhatsApp y enviarla</a></div></form></section>`;
  write('muebles-a-medida/index.html', layout({ title: 'Muebles a medida', description: 'Contanos tu idea y diseñemos juntos tu próximo mueble. Fabricación propia y trabajos a medida en Luján, Buenos Aires.', path: '/muebles-a-medida/', body }));
}

// ---------- Quiénes somos ----------
{
  const values = [['hammer', 'Fabricación propia', 'Nuestro oficio al servicio de tu hogar.'], ['ruler', 'Diseños a medida', 'Soluciones que se adaptan a vos.'], ['truck', 'En todo el país', 'Desde Luján hasta tu espacio.']]
    .map(([i, t, s]) => `<div>${icon(i, 30)}<h3>${t}</h3><p>${s}</p></div>`).join('');
  const body = `${pageHeading('MUCHO MÁS QUE MUEBLES', 'Somos BATTI', 'Creemos en los espacios que se disfrutan y en los muebles que los hacen propios.')}<section class="container about-layout"><img src="/${home.aboutImage}" alt="Mueble de BATTI" class="editorial-image" loading="lazy"><div><span class="eyebrow">MUEBLERÍA Y DECO · LUJÁN</span><h2>Muebles que acompañan<br><em>tu forma de vivir.</em></h2><p>En Batti Muebles nos dedicamos a la venta y fabricación de muebles en Luján, Buenos Aires. Te acercamos una variedad de diseños para que encuentres eso que tu casa necesita.</p><p>Contamos con fabricación propia y realizamos trabajos a medida. Nos gusta escuchar tus ideas y ayudarte a elegir muebles que se adapten a tu espacio y a tu estilo.</p><p>Vení a conocernos o escribinos. Estamos para acompañarte a transformar tu casa en un lugar más tuyo.</p><a href="/catalogo/" class="button">Descubrí nuestros muebles ${icon('arrowRight', 18)}</a></div></section><div class="container about-values">${values}</div>`;
  write('quienes-somos/index.html', layout({ title: 'Quiénes somos', description: 'Somos BATTI MUEBLES, venta y fabricación de muebles en Luján. Fabricación propia, variedad de diseños y trabajos a medida.', path: '/quienes-somos/', body }));
}

// ---------- Contacto ----------
{
  const q = encodeURIComponent(site.mapQuery);
  const body = `${pageHeading('HABLEMOS DE TU PRÓXIMO MUEBLE', 'Estamos para ayudarte', 'Escribinos, seguinos o vení a descubrir nuestros diseños al local.')}<section class="container contact-layout"><div>
<a class="contact-card" href="${esc(whatsapp())}" target="_blank" rel="noopener noreferrer">${icon('message', 28)}<div><span class="eyebrow">WHATSAPP</span><h3>${site.whatsappLabel}</h3><p>Consultanos por productos y trabajos a medida.</p><span class="text-link">Escribinos ${icon('arrowUpRight', 17)}</span></div></a>
<a class="contact-card" href="${site.instagram}" target="_blank" rel="noopener noreferrer">${icon('instagram', 28)}<div><span class="eyebrow">INSTAGRAM</span><h3>${site.instagramLabel}</h3><p>Inspiración, diseños y novedades de BATTI.</p><span class="text-link">Seguinos ${icon('arrowUpRight', 17)}</span></div></a>
<div class="contact-card">${icon('pin', 28)}<div><span class="eyebrow">NUESTRO LOCAL</span><h3>Te esperamos en Luján</h3><p>${site.address}<br>${site.city}, Argentina</p><a class="text-link" href="https://www.google.com/maps/search/?api=1&amp;query=${q}" target="_blank" rel="noopener noreferrer">Cómo llegar ${icon('arrowUpRight', 17)}</a></div></div></div>
<div class="map-panel"><iframe title="Ubicación de BATTI MUEBLES en Luján" src="https://www.google.com/maps?q=${q}&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><p>${icon('pin', 16)} ${site.address} · ${site.city}</p></div></section>`;
  write('contacto/index.html', layout({ title: 'Contacto y local en Luján', description: `Visitanos en ${site.address}, ${site.city}. WhatsApp ${site.whatsappLabel} e Instagram ${site.instagramLabel}.`, path: '/contacto/', body, jsonld: storeLd }));
}

// ---------- Envíos y pagos ----------
{
  const items = [['truck', 'Envíos a todo el país', 'Llegamos a todo el país. El costo del envío está a cargo del comprador y se confirma según el destino y los muebles elegidos.'], ['pin', 'Retiro en el local', `Podés retirar tu pedido en ${site.address}, ${site.city}. Coordinamos los detalles por WhatsApp.`], ['card', 'Elegí cómo pagar', 'Aceptamos transferencia bancaria, efectivo y tarjetas. La compra y las condiciones del pago se coordinan por WhatsApp; no se realizan cobros en este sitio.'], ['clock', 'Plazos de entrega y seña', 'A confirmar al momento de la compra. Consultanos por disponibilidad y por los tiempos de tu pedido o proyecto a medida.']]
    .map(([i, t, s]) => `<article>${icon(i, 32, 1.4)}<h2>${t}</h2><p>${s}</p></article>`).join('');
  const body = `${pageHeading('TODO LO QUE NECESITÁS SABER', 'Envíos y medios de pago', 'Te acompañamos desde la elección de tu mueble hasta la llegada a tu hogar.')}<div class="container info-grid">${items}</div><section class="info-cta container"><h2>¿Te quedó alguna duda?</h2><p>Escribinos y te ayudamos a planificar tu compra.</p>${waLink()}</section>`;
  write('envios-y-pagos/index.html', layout({ title: 'Envíos y medios de pago', description: 'Enviamos muebles a todo el país. Pagá con transferencia, efectivo o tarjeta. Envío a cargo del comprador; plazos y seña a confirmar.', path: '/envios-y-pagos/', body }));
}

// ---------- Checkout ----------
{
  const body = `<div data-checkout><div class="empty-results" role="status">Cargando tu carrito…</div></div>`;
  write('checkout/index.html', layout({ title: 'Prepará tu pedido', description: 'Completá tus datos y enviá tu pedido a BATTI MUEBLES por WhatsApp.', path: '/checkout/', body, noindex: true }));
}

// ---------- 404 ----------
write('404.html', layout({ title: 'Página no encontrada', description: 'Esta página no existe.', path: '/404', noindex: true, body: `<div class="empty-results"><h1>No encontramos esta página</h1><p>Puede que el mueble ya no esté o que el link tenga un error.</p><a href="/catalogo/" class="button">Ver el catálogo</a></div>` }));

// ---------- Datos, sitemap, robots y archivos estáticos ----------
write('productos.json', JSON.stringify(products.map(({ slug, nombre, medidas, precio, foto, variantes }) => ({ slug, nombre, medidas, precio, foto, ...(variantes ? { variantes: variantes.map(({ medida, precio }) => ({ medida, precio })) } : {}) }))));
const urls = ['/', '/catalogo/', '/muebles-a-medida/', '/quienes-somos/', '/contacto/', '/envios-y-pagos/', ...products.map(p => `/producto/${p.slug}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /checkout/\nSitemap: ${SITE_URL}/sitemap.xml\n`);
cpSync('public', OUT, { recursive: true });
write('assets/app.js', `const ICONS=${JSON.stringify(iconPaths)};\n` + readFileSync('src/app.js', 'utf8'));
console.log(`Listo: ${urls.length + 2} páginas en ${OUT}/ (${products.length} productos) para ${SITE_URL}`);
