// BATTI MUEBLES · carrito, menú, catálogo, pedido por WhatsApp.
// ICONS lo agrega build.mjs al principio del archivo final.
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const SITE = window.BATTI_SITE;
  const KEY = 'batti-cart';
  const PH = window.BATTI_PH;
  const icon = (n, size = 20) => `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = v => '$' + new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(v);
  const wa = msg => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const photo = p => p.foto ? `<img class="product-photo" src="${p.foto}" alt="${esc(p.nombre)}" loading="lazy">` : PH;

  // ---------- Productos ----------
  let catalog = null;
  const loadCatalog = () => catalog ??= fetch('/productos.json').then(r => r.json()).then(list => Object.fromEntries(list.map(p => [p.slug, p])));

  // ---------- Carrito ----------
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter(i => i && i.slug && i.q > 0) : []; } catch { return []; } };
  let cart = read();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} render(); };
  const keyOf = x => x.v == null ? x.slug : `${x.slug}|${x.v}`;
  const add = (slug, q = 1, v = null) => { const k = keyOf({ slug, v }); const i = cart.find(x => keyOf(x) === k); i ? i.q = Math.min(99, i.q + q) : cart.push(v == null ? { slug, q } : { slug, v, q }); save(); };
  const setQty = (key, q) => { cart = q < 1 ? cart.filter(x => keyOf(x) !== key) : cart.map(x => keyOf(x) === key ? { ...x, q: Math.min(99, q) } : x); save(); };
  const units = () => cart.reduce((a, b) => a + b.q, 0);
  window.addEventListener('storage', e => { if (e.key === KEY) { cart = read(); render(); } });

  function totals(items) {
    let sum = 0, pending = 0;
    for (const { p, q } of items) p.precio == null ? pending += q : sum += p.precio * q;
    return { sum, pending };
  }

  async function lines() {
    const db = await loadCatalog();
    const resolve = i => {
      const p = db[i.slug]; if (!p) return null;
      if (i.v == null) return { ...p, key: i.slug, etiqueta: p.nombre };
      const v = p.variantes?.[i.v]; if (!v) return null;
      return { ...p, precio: v.precio, medidas: v.medida, key: keyOf(i), etiqueta: `${p.nombre} · ${v.medida}` };
    };
    const items = cart.map(i => ({ p: resolve(i), q: i.q })).filter(i => i.p);
    if (items.length !== cart.length) { cart = cart.filter(i => resolve(i)); try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} }
    return items;
  }

  async function render() {
    const n = units();
    $$('[data-cart-count]').forEach(el => { el.textContent = n; el.hidden = n === 0; });
    $$('[data-cart-title-count]').forEach(el => el.textContent = `(${n})`);
    const body = $('[data-cart-body]');
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="empty-cart">${icon('bag', 46)}<h3>Tu carrito está vacío</h3><p>Descubrí muebles para cada espacio.</p><a href="/catalogo/" class="button">Ver catálogo ${icon('arrowRight', 18)}</a></div>`;
      return;
    }
    const items = await lines();
    const { sum, pending } = totals(items);
    body.innerHTML = `<div class="cart-items">${items.map(({ p, q }) => `<div class="cart-item"><a href="/producto/${p.slug}/">${photo(p)}</a><div><h3>${esc(p.etiqueta)}</h3><p>${p.precio == null ? 'Consultar precio' : money(p.precio)}</p><div class="quantity"><button data-set="${p.key}" data-to="${q - 1}" aria-label="Reducir cantidad">${icon('minus', 13)}</button><span>${q}</span><button data-set="${p.key}" data-to="${q + 1}" aria-label="Aumentar cantidad">${icon('plus', 13)}</button></div></div><button data-set="${p.key}" data-to="0" aria-label="Quitar ${esc(p.nombre)}">${icon('trash', 17)}</button></div>`).join('')}</div>
<div class="cart-summary"><div><span>${pending ? 'Subtotal con precio' : 'Subtotal'}</span><strong>${money(sum)}</strong></div><p>${pending ? `${pending} unidad${pending > 1 ? 'es' : ''} a cotizar. ` : ''}Envío a cargo del comprador. Precios y disponibilidad a confirmar.</p><a href="/checkout/" class="button full">Finalizar compra ${icon('arrowRight', 18)}</a><a href="#" class="text-link" data-close>Seguir comprando</a></div>`;
  }

  // ---------- Paneles (carrito y menú) ----------
  const overlay = $('[data-overlay]');
  let lastFocus = null;
  function openSheet(id) {
    closeSheets();
    lastFocus = document.activeElement;
    const el = document.getElementById(id);
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('.sheet-close', el)?.focus(), 50);
  }
  function closeSheets() {
    $$('.sheet.open').forEach(el => { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); });
    overlay.classList.remove('open'); document.body.style.overflow = '';
    lastFocus?.focus?.(); lastFocus = null;
  }
  const toast = text => {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = text; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-cart],[data-open-menu],[data-close],[data-add],[data-set],[data-add-detail]');
    if (!t) return;
    if (t.matches('[data-open-cart]')) openSheet('cart');
    else if (t.matches('[data-open-menu]')) openSheet('menu');
    else if (t.matches('[data-close]')) { e.preventDefault(); closeSheets(); }
    else if (t.matches('[data-add]')) { e.preventDefault(); add(t.dataset.add); openSheet('cart'); }
    else if (t.matches('[data-add-detail]')) { add(t.dataset.addDetail, detailQty, t.dataset.v == null ? null : +t.dataset.v); openSheet('cart'); }
    else if (t.matches('[data-set]')) setQty(t.dataset.set, +t.dataset.to);
  });
  overlay?.addEventListener('click', closeSheets);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });

  // ---------- Banner con fotos que rotan ----------
  const slider = $('[data-slider]');
  if (slider) {
    const slides = $$('[data-slide]', slider), dots = $$('[data-dot]', slider);
    const MS = 6000, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    slider.style.setProperty('--slide-ms', MS + 'ms');
    let cur = 0, timer = null, left = MS, started = 0;
    const schedule = () => { clearTimeout(timer); if (still || slider.classList.contains('paused')) return; started = Date.now(); timer = setTimeout(() => show(cur + 1), left); };
    const show = n => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === cur));
      dots.forEach((d, i) => { d.classList.remove('active'); if (i === cur) { void d.offsetWidth; d.classList.add('active'); } });
      left = MS; schedule();
    };
    const pause = () => { if (slider.classList.contains('paused')) return; slider.classList.add('paused'); clearTimeout(timer); left = Math.max(300, left - (Date.now() - started)); };
    const resume = () => { slider.classList.remove('paused'); schedule(); };
    $('[data-next-slide]', slider).addEventListener('click', () => show(cur + 1));
    $('[data-prev-slide]', slider).addEventListener('click', () => show(cur - 1));
    dots.forEach(d => d.addEventListener('click', () => show(+d.dataset.dot)));
    slider.addEventListener('mouseenter', pause);
    slider.addEventListener('mouseleave', resume);
    let x0 = null;
    slider.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
    show(0);
  }

  // ---------- Ficha de producto ----------
  let detailQty = 1;
  const variantBtns = $$('[data-variant]');
  const updateWa = () => {
    const link = $('.detail-buy a.button'); if (!link) return;
    const sel = $('[data-variant].selected');
    const name = $('.detail-info h1')?.textContent || '';
    const u = new URL(link.href);
    let base = u.searchParams.get('text').replace(/ Me interesa \d+ unidad(es)?\.$/, '');
    if (sel) { const pr = sel.dataset.precio; base = `¡Hola, BATTI! Quiero consultar por ${name} (${sel.dataset.medida}). ${pr ? `Precio del catálogo: ${money(+pr)}.` : '¿Me pasan el precio?'}`; }
    link.href = wa(`${base} Me interesa ${detailQty} unidad${detailQty > 1 ? 'es' : ''}.`);
  };
  variantBtns.forEach(b => b.addEventListener('click', () => {
    variantBtns.forEach(x => { x.classList.toggle('selected', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
    const pr = b.dataset.precio;
    $('[data-detail-price]').textContent = pr ? money(+pr) : 'Consultar precio';
    const m = $('[data-detail-medida]'); if (m) m.textContent = [b.dataset.medida, b.dataset.ficha].filter(Boolean).join(' · ');
    const addBtn = $('[data-add-detail]'); if (addBtn) addBtn.dataset.v = b.dataset.variant;
    updateWa();
  }));
  $$('[data-qty]').forEach(b => b.addEventListener('click', () => {
    detailQty = Math.max(1, Math.min(99, detailQty + +b.dataset.qty));
    $('[data-qty-value]').textContent = detailQty;
    updateWa();
  }));

  // ---------- Catálogo ----------
  const root = $('[data-catalog]');
  if (root) {
    const PER = 24;
    const grid = $('[data-grid]', root);
    const cards = $$('.product-card', grid);
    cards.forEach((c, i) => c.dataset.i = i);
    const q = $('[data-q]', root), sort = $('[data-sort]', root), sub = $('[data-sub]', root), catSel = $('[data-cat-select]', root);
    const params = new URLSearchParams(location.search);
    const state = { q: params.get('q') || '', categoria: params.get('categoria') || '', subcategoria: params.get('subcategoria') || '', orden: params.get('orden') || '', pagina: Math.max(1, parseInt(params.get('pagina')) || 1) };
    q.value = state.q; sort.value = state.orden;
    let timer;

    function sync(push) {
      const p = new URLSearchParams();
      for (const k of ['q', 'categoria', 'subcategoria', 'orden']) if (state[k]) p.set(k, state[k]);
      if (state.pagina > 1) p.set('pagina', state.pagina);
      const url = location.pathname + (p.toString() ? '?' + p : '');
      push ? history.pushState(null, '', url) : history.replaceState(null, '', url);
    }

    function apply(push = false, scroll = false) {
      $$('[data-cat]', root).forEach(b => b.classList.toggle('selected', b.dataset.cat === state.categoria));
      catSel.value = state.categoria;
      const subs = [...new Set(cards.filter(c => !state.categoria || c.dataset.c === state.categoria).map(c => c.dataset.s))];
      if (state.subcategoria && !subs.includes(state.subcategoria)) state.subcategoria = '';
      sub.innerHTML = `<option value="">Todas las subcategorías</option>` + subs.map(s => `<option${s === state.subcategoria ? ' selected' : ''}>${esc(s)}</option>`).join('');
      const words = norm(state.q).split(/\s+/).filter(Boolean);
      let list = cards.filter(c => (!state.categoria || c.dataset.c === state.categoria) && (!state.subcategoria || c.dataset.s === state.subcategoria) && words.every(w => c.dataset.n.includes(w)));
      const price = c => c.dataset.p === '' ? null : +c.dataset.p;
      if (state.orden === 'asc' || state.orden === 'desc') {
        const dir = state.orden === 'asc' ? 1 : -1;
        list = [...list].sort((a, b) => { const x = price(a), y = price(b); if (x == null) return y == null ? a.dataset.i - b.dataset.i : 1; if (y == null) return -1; return (x - y) * dir || a.dataset.i - b.dataset.i; });
      } else list.sort((a, b) => a.dataset.i - b.dataset.i);
      const pages = Math.max(1, Math.ceil(list.length / PER));
      state.pagina = Math.min(state.pagina, pages);
      const shown = new Set(list.slice((state.pagina - 1) * PER, state.pagina * PER));
      cards.forEach(c => c.hidden = !shown.has(c));
      list.forEach(c => grid.append(c));
      $('[data-count]', root).textContent = list.length;
      $('[data-count-cat]', root).textContent = state.categoria ? ` en ${state.categoria}` : '';
      $('[data-empty]', root).hidden = list.length > 0;
      grid.hidden = list.length === 0;
      const nav = $('[data-pages]', root); nav.hidden = pages < 2;
      $('[data-page-label]', root).textContent = `Página ${state.pagina} de ${pages}`;
      $('[data-prev]', root).disabled = state.pagina <= 1; $('[data-next]', root).disabled = state.pagina >= pages;
      const filtered = state.q || state.categoria || state.subcategoria || state.orden;
      $$('.filter-clear', root).forEach(b => b.hidden = !filtered);
      $('[data-clear-q]', root).hidden = !state.q;
      document.title = (state.categoria ? `${state.categoria} · ` : '') + 'Catálogo de muebles | BATTI MUEBLES';
      sync(push);
      if (scroll) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const set = (patch, push = true, scroll = false) => { Object.assign(state, { pagina: 1 }, patch); apply(push, scroll); };
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-cat],[data-clear],[data-clear-q],[data-prev],[data-next]'); if (!b) return;
      if (b.matches('[data-cat]')) set({ categoria: b.dataset.cat, subcategoria: '' });
      else if (b.matches('[data-clear]')) { q.value = ''; sort.value = ''; set({ q: '', categoria: '', subcategoria: '', orden: '' }); }
      else if (b.matches('[data-clear-q]')) { q.value = ''; set({ q: '' }); q.focus(); }
      else if (b.matches('[data-prev]')) { state.pagina--; apply(true, true); }
      else if (b.matches('[data-next]')) { state.pagina++; apply(true, true); }
    });
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => set({ q: q.value.trim() }, false), 180); });
    sort.addEventListener('change', () => set({ orden: sort.value }));
    sub.addEventListener('change', () => set({ subcategoria: sub.value }));
    catSel.addEventListener('change', () => set({ categoria: catSel.value, subcategoria: '' }));
    window.addEventListener('popstate', () => {
      const p = new URLSearchParams(location.search);
      Object.assign(state, { q: p.get('q') || '', categoria: p.get('categoria') || '', subcategoria: p.get('subcategoria') || '', orden: p.get('orden') || '', pagina: Math.max(1, parseInt(p.get('pagina')) || 1) });
      q.value = state.q; sort.value = state.orden; apply();
    });
    apply();
  }

  // ---------- Muebles a medida ----------
  const custom = $('[data-custom-form]');
  custom?.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(custom); const v = k => String(f.get(k) || '').trim();
    const msg = `¡Hola, BATTI! Quiero consultar por un mueble a medida.\n\nNombre: ${v('nombre')}\nMueble: ${v('mueble')}\nMedidas aproximadas: ${v('medidas')}${v('comentarios') ? `\nComentarios: ${v('comentarios')}` : ''}`;
    const done = $('[data-custom-done]', custom); const a = $('a', done); a.href = wa(msg); done.hidden = false;
    window.open(a.href, '_blank', 'noopener');
  });

  // ---------- Checkout ----------
  const checkout = $('[data-checkout]');
  let saved = {};
  async function renderCheckout() {
    const items = cart.length ? await lines() : [];
    if (!items.length) {
      checkout.innerHTML = `<div class="empty-results">${icon('bag', 44)}<h1>Tu carrito está vacío</h1><p>Agregá los muebles que te gusten y prepará tu pedido en pocos pasos.</p><a href="/catalogo/" class="button">Ver catálogo ${icon('arrowRight', 18)}</a></div>`;
      return;
    }
    const { sum, pending } = totals(items);
    const s = saved; const val = k => esc(s[k] || '');
    checkout.innerHTML = `<div class="container breadcrumb"><a href="/">Inicio</a><span>/</span>Finalizar compra</div><div class="page-heading"><span class="eyebrow">UN PASO MÁS CERCA DE TU HOGAR</span><h1>Prepará tu pedido</h1><p>Completá tus datos y enviá tu pedido por WhatsApp. Te respondemos para confirmar disponibilidad, envío y pago.</p></div>
<div class="container checkout-layout"><form class="form-panel checkout-form" novalidate><h2>Tus datos</h2>
<label>Nombre y apellido<input name="nombre" required maxlength="100" autocomplete="name" value="${val('nombre')}"></label>
<div class="form-row"><label>Teléfono<input name="telefono" required maxlength="30" type="tel" autocomplete="tel" value="${val('telefono')}"></label><label>Email<input name="email" maxlength="120" type="email" autocomplete="email" placeholder="Opcional" value="${val('email')}"></label></div>
<div class="form-row"><label>Provincia<input name="provincia" required maxlength="60" autocomplete="address-level1" value="${val('provincia')}"></label><label>Localidad<input name="localidad" required maxlength="80" autocomplete="address-level2" value="${val('localidad')}"></label></div>
<fieldset><legend>Entrega</legend><div class="radio-options"><label><input type="radio" name="entrega" value="envio" ${s.entrega !== 'retiro' ? 'checked' : ''}> Envío a domicilio</label><label><input type="radio" name="entrega" value="retiro" ${s.entrega === 'retiro' ? 'checked' : ''}> Retiro en el local</label></div></fieldset>
<label data-address>Dirección de entrega<input name="direccion" maxlength="200" autocomplete="street-address" value="${val('direccion')}"></label>
<div class="notice" data-pickup hidden>Retirás en ${esc(SITE.address)}, ${esc(SITE.city)}. Coordinamos día y horario por WhatsApp.</div>
<label>Forma de pago<select class="select" name="pago" required><option value="">Elegí una opción</option>${['Transferencia', 'Efectivo', 'Tarjeta'].map(o => `<option${s.pago === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label>
<div class="notice">El envío es a cargo del comprador. Precios, disponibilidad, plazos de entrega y seña se confirman por WhatsApp antes de cerrar la compra. En este sitio no se realizan cobros.</div>
<p class="form-error" role="alert" hidden></p>
<button class="button full" type="submit">${icon('message', 19)}Confirmar y continuar por WhatsApp</button></form>
<aside class="order-summary"><h2>Tu pedido</h2>${items.map(({ p, q }) => `<div class="order-line">${photo(p)}<div><h3>${esc(p.nombre)}</h3><span>Cantidad: ${q}${p.medidas ? ' · ' + esc(p.medidas) : ''}</span><strong>${p.precio == null ? 'A cotizar' : money(p.precio * q)}</strong></div></div>`).join('')}
<div class="order-total"><span>${pending ? 'Subtotal con precio' : 'Total de productos'}</span><strong>${money(sum)}</strong></div>${pending ? `<p>${pending} unidad${pending > 1 ? 'es' : ''} a cotizar. Total final a confirmar.</p>` : ''}<p>Envío no incluido, a cargo del comprador.</p></aside></div>`;
    const form = $('form', checkout);
    const toggle = () => { const retiro = form.entrega.value === 'retiro'; $('[data-address]', form).hidden = retiro; $('[data-pickup]', form).hidden = !retiro; form.direccion.required = !retiro; };
    form.addEventListener('change', toggle); toggle();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form)); for (const k in d) d[k] = String(d[k]).trim();
      saved = d;
      const err = $('.form-error', form);
      const missing = [...form.elements].filter(el => el.required && !String(el.value).trim());
      if (missing.length || (d.email && !form.email.checkValidity())) {
        err.textContent = missing.length ? 'Completá los campos obligatorios para continuar.' : 'Revisá el email.'; err.hidden = false;
        (missing[0] || form.email).focus(); return;
      }
      const id = 'BATTI-' + Date.now().toString(36).toUpperCase();
      const body = items.map(({ p, q }) => `• ${p.nombre} × ${q}\n  ${p.precio == null ? 'A cotizar' : `${money(p.precio)} c/u · ${money(p.precio * q)}`}${p.medidas ? `\n  Medidas: ${p.medidas}` : ''}`).join('\n\n');
      const msg = [`¡Hola, BATTI! Quiero confirmar mi pedido ${id}.`, '', body, '',
        `${pending ? 'Subtotal de productos con precio' : 'Total de productos'}: ${money(sum)}`,
        ...(pending ? [`${pending} unidad${pending > 1 ? 'es' : ''} a cotizar. Total final a confirmar.`] : []),
        'Envío no incluido, a cargo del comprador.', '',
        `Nombre: ${d.nombre}`, `Teléfono: ${d.telefono}`, ...(d.email ? [`Email: ${d.email}`] : []), `Provincia: ${d.provincia}`, `Localidad: ${d.localidad}`,
        ...(d.entrega === 'envio' ? [`Dirección: ${d.direccion}`] : []),
        `Entrega: ${d.entrega === 'retiro' ? 'Retiro en el local' : 'Envío a domicilio'}`, `Pago: ${d.pago}`, '',
        'Plazos de entrega y seña: a confirmar al momento de la compra.'].join('\n');
      const link = wa(msg);
      checkout.innerHTML = `<div class="container confirmation"><div class="confirmation-icon">${icon('check', 32)}</div><span class="eyebrow">PEDIDO ${esc(id)}</span><h1>¡Tu pedido está preparado!</h1><p>Para que nos llegue, abrí WhatsApp y tocá <strong>enviar</strong>. Te respondemos para confirmar disponibilidad, envío y forma de pago.</p><a class="button" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${icon('message', 19)}Abrir WhatsApp y enviar pedido</a><details><summary>Ver el mensaje del pedido</summary><pre>${esc(msg)}</pre></details><div class="confirmation-actions"><button class="text-link" data-back>Volver a mis datos</button><a class="text-link" href="/catalogo/">Seguir mirando</a><button class="text-link" data-empty-cart>Ya lo envié: vaciar carrito</button></div></div>`;
      window.scrollTo({ top: 0 });
      window.open(link, '_blank', 'noopener');
      $('[data-back]', checkout).addEventListener('click', renderCheckout);
      $('[data-empty-cart]', checkout).addEventListener('click', () => { cart = []; save(); renderCheckout(); toast('Carrito vacío. ¡Gracias por tu pedido!'); });
    });
  }
  if (checkout) renderCheckout();

  render();
})();
