const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(value) || 0);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const STATIC_MODE = window.VESTA_STATIC_PREVIEW === true;
const safeImage = value => {
  const input = String(value || '');
  if (!/^(https:\/\/|\/assets\/|\/uploads\/|assets\/|uploads\/)/i.test(input)) return '';
  return STATIC_MODE && input.startsWith('/') ? `.${input}` : input;
};
let store = { settings: {}, categories: [], products: [], pages: [] };
let activeCategory = 'all';
let cart = readCart();
let adminData = null;
let adminTab = 'orders';
let toastTimer;

function readCart() { try { return JSON.parse(localStorage.getItem('vesta-cart') || '[]').filter(x => x.productId && x.quantity > 0); } catch { return []; } }
function persistCart() { localStorage.setItem('vesta-cart', JSON.stringify(cart)); renderCart(); }
async function api(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
  let data = {}; try { data = await response.json(); } catch {}
  if (!response.ok) throw new Error(data.error || 'No pudimos completar la solicitud.');
  return data;
}
function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2800); }
function whatsappHref() { const number = String(store.settings?.whatsapp || '').replace(/\D/g, ''); return number ? `https://wa.me/${number}` : ''; }
function setupStorefront() {
  const announcement = $('#announcement');
  if (store.settings?.announcement) { announcement.textContent = store.settings.announcement; announcement.hidden = false; }
  const page = id => store.pages?.find(x => x.id === id) || {};
  const home = page('inicio'), about = page('nosotros'), contact = page('contacto');
  $('#hero-eyebrow').textContent = home.eyebrow || 'VESTA · RESTAURANTE'; $('#hero-title').textContent = home.headline || 'El placer de ser.'; $('#hero-body').textContent = home.body || '';
  $('#about-eyebrow').textContent = about.eyebrow || 'NUESTRA ESENCIA'; $('#about-title').innerHTML = esc(about.headline || 'Gastronomía, naturaleza y experiencias.').replace(/(naturaleza|experiencias\.?)/gi, '<em>$1</em>'); $('#about-body').textContent = about.body || '';
  $('#contact-eyebrow').textContent = contact.eyebrow || 'ESTAMOS PARA TI'; $('#contact-title').innerHTML = esc(contact.headline || 'Hagamos espacio para algo rico.').replace(/\n/g, '<br>'); $('#contact-body').textContent = contact.body || '';
  $('#hours-value').textContent = store.settings?.hours || 'Consulta por WhatsApp'; $('#zones-value').textContent = store.settings?.deliveryZones || 'Consulta cobertura';
  $('#delivery-fee-value').textContent = store.settings?.deliveryFeeCop == null ? (store.settings?.deliveryFeeNote || 'Confirma por WhatsApp según ubicación') : money(store.settings.deliveryFeeCop);
  $('#address-block').hidden = !store.settings?.address; $('#address-value').textContent = store.settings?.address || '';
  const wa = whatsappHref(); for (const el of [$('#contact-whatsapp'), $('#menu-whatsapp')]) { if (wa) { el.href = el === $('#contact-whatsapp') ? `${wa}?text=${encodeURIComponent('Hola VESTA, quiero consultar sobre sus domicilios.')}` : `${wa}?text=${encodeURIComponent('Hola VESTA, quiero conocer el menú.')}`; el.target = '_blank'; el.rel = 'noreferrer'; } else { el.href = '#contacto'; if (el === $('#contact-whatsapp')) el.textContent = 'WhatsApp próximamente'; } }
  const instagram = store.settings?.instagram || ''; $('#instagram-link').href = instagram ? (instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`) : '#';
  $('#instagram-link').textContent = instagram ? 'Instagram ↗' : 'Próximamente';
  renderCategories(); renderProducts(); renderCart();
}
function renderCategories() {
  const root = $('#category-list');
  root.innerHTML = `<button class="category-pill ${activeCategory === 'all' ? 'active' : ''}" data-category="all">Todo</button>` + store.categories.map(c => `<button class="category-pill ${activeCategory === c.id ? 'active' : ''}" data-category="${esc(c.id)}">${esc(c.name)}</button>`).join('');
  $$('.category-pill', root).forEach(button => button.addEventListener('click', () => { activeCategory = button.dataset.category; renderCategories(); renderProducts(); }));
}
function renderProducts() {
  const products = store.products.filter(p => activeCategory === 'all' || p.categoryId === activeCategory);
  const grid = $('#product-grid'); grid.innerHTML = products.map(product => {
    const category = store.categories.find(c => c.id === product.categoryId);
    const image = safeImage(product.image);
    const dishClass = image.endsWith('/uploads/menu-muestra.png') ? `dish-${esc(product.categoryId)}` : '';
    return `<article class="product-card"><div class="product-image">${product.isExample ? '<span class="sample-badge">MENÚ DE MUESTRA</span>' : ''}${image ? `<img class="${dishClass}" loading="lazy" src="${esc(image)}" alt="${esc(product.name)}">` : `<span aria-hidden="true">V.</span>`}</div><div class="product-info"><span class="product-category">${esc(category?.name || 'VESTA')}</span><h3>${esc(product.name)}</h3><p>${esc(product.description || 'Una creación para disfrutar en VESTA.')}</p><div class="product-bottom"><span class="product-price">${product.isExample ? 'Precio de muestra · ' : ''}${money(product.priceCop)}</span>${product.isExample ? '<button class="add-button" disabled aria-label="Producto ilustrativo; pedidos próximamente">·</button>' : `<button class="add-button" data-add="${esc(product.id)}" aria-label="Agregar ${esc(product.name)} al pedido">+</button>`}</div></div></article>`;
  }).join('');
  $('#empty-menu').hidden = products.length !== 0;
  $$('[data-add]', grid).forEach(button => button.addEventListener('click', () => addToCart(button.dataset.add)));
}
function addToCart(productId) {
  const product = store.products.find(x => x.id === productId); if (!product) return;
  const existing = cart.find(x => x.productId === productId);
  if (existing) existing.quantity = Math.min(30, existing.quantity + 1); else cart.push({ productId, quantity: 1, note: '' });
  persistCart(); toast(`${product.name} agregado a tu pedido`);
}
function renderCart() {
  const lines = $('#cart-lines');
  const resolved = cart.map(line => ({ line, product: store.products.find(p => p.id === line.productId) })).filter(x => x.product);
  cart = resolved.map(x => x.line);
  const count = cart.reduce((sum, x) => sum + x.quantity, 0); $('#cart-count').textContent = count;
  const subtotal = resolved.reduce((sum, x) => sum + x.product.priceCop * x.line.quantity, 0);
  $('#cart-subtotal').textContent = money(subtotal);
  const fee = store.settings?.deliveryFeeCop;
  $('#delivery-note').textContent = fee == null ? (store.settings?.deliveryFeeNote || 'El valor del domicilio se confirma al hacer el pedido.') : `Domicilio: ${money(fee)}.`;
  lines.innerHTML = resolved.length ? resolved.map(({ line, product }) => `<article class="cart-line"><div><h3>${esc(product.name)}</h3><small>${money(product.priceCop)} c/u</small><div class="quantity-control"><button data-qty="-1" data-id="${esc(product.id)}" aria-label="Quitar uno">−</button><span>${line.quantity}</span><button data-qty="1" data-id="${esc(product.id)}" aria-label="Agregar uno">+</button><button class="remove-line" data-remove="${esc(product.id)}">Quitar</button></div></div><span class="cart-line-price">${money(product.priceCop * line.quantity)}</span></article>`).join('') : '<p class="cart-empty">Tu pedido está vacío.<br>Encuentra algo rico en el menú.</p>';
  $$('[data-qty]', lines).forEach(btn => btn.addEventListener('click', () => { const line = cart.find(x => x.productId === btn.dataset.id); if (!line) return; line.quantity += Number(btn.dataset.qty); if (line.quantity < 1) cart = cart.filter(x => x !== line); persistCart(); }));
  $$('[data-remove]', lines).forEach(btn => btn.addEventListener('click', () => { cart = cart.filter(x => x.productId !== btn.dataset.remove); persistCart(); }));
  $('#checkout-open').disabled = !cart.length; $('#checkout-open').style.opacity = cart.length ? '1' : '.55';
}
function openCart() { $('#overlay').hidden = false; $('#cart-drawer').classList.add('open'); $('#cart-drawer').setAttribute('aria-hidden', 'false'); document.body.classList.add('locked'); }
function closeCart() { $('#overlay').hidden = true; $('#cart-drawer').classList.remove('open'); $('#cart-drawer').setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); }
function openCheckout() {
  if (!cart.length) return;
  closeCart(); const rows = cart.map(x => { const p = store.products.find(y => y.id === x.productId); return p ? `${x.quantity} × ${p.name} — ${money(p.priceCop * x.quantity)}` : ''; }).filter(Boolean);
  $('#checkout-summary').textContent = `${rows.join('\n')}\nSubtotal: ${$('#cart-subtotal').textContent}${store.settings?.deliveryFeeCop == null ? '\nDomicilio por confirmar con el restaurante.' : `\nDomicilio: ${money(store.settings.deliveryFeeCop)}`}`;
  $('#checkout-error').textContent = ''; $('#checkout-modal').showModal();
}
async function submitCheckout(event) {
  event.preventDefault(); const form = new FormData(event.currentTarget); const error = $('#checkout-error'); error.textContent = '';
  const submit = $('button[type="submit"]', event.currentTarget); submit.disabled = true; submit.textContent = 'Preparando tu pedido…';
  try {
    const result = await api('/api/orders', { method: 'POST', body: JSON.stringify({ customer: { name: form.get('name'), phone: form.get('phone'), neighborhood: form.get('neighborhood'), address: form.get('address'), note: form.get('note') }, items: cart }) });
    cart = []; persistCart(); $('#checkout-modal').close(); window.location.href = result.whatsappUrl;
  } catch (e) { error.textContent = e.message; }
  finally { submit.disabled = false; submit.innerHTML = 'Enviar pedido por WhatsApp <span>↗</span>'; }
}

function toggleAdmin(show) {
  $('#admin-screen').hidden = !show;
  for (const el of [$('.site-header'), $('main'), $('.site-footer'), $('#overlay'), $('#cart-drawer')]) if (el) el.hidden = show;
  $('#announcement').hidden = show || !store.settings?.announcement;
  document.body.classList.toggle('admin-mode', show);
  if (show) bootAdmin();
}
async function bootAdmin() {
  const root = $('#admin-screen');
  if (STATIC_MODE) { root.innerHTML = `<div class="admin-login-wrap"><div class="admin-login"><img src="assets/vesta-logo.jpg" alt="VESTA"><span class="eyebrow">CONTENIDO DEL SITIO</span><h1>Administración de pedidos desactivada</h1><p>Esta publicación es una vista de muestra. Edita menú, precios, fotos y horarios desde Pages CMS.</p><a class="button button-dark full-width" href="https://app.pagescms.org" target="_blank" rel="noreferrer">Abrir Pages CMS ↗</a><p><a class="text-link" href="#inicio">← Volver a VESTA</a></p></div></div>`; return; }
  root.innerHTML = '<div class="admin-login-wrap"><p style="color:white">Abriendo administración…</p></div>';
  try {
    const session = await api('/api/admin/session');
    if (!session.configured) return renderLogin('Configura una contraseña de administrador antes de habilitar el CMS. Copia .env.example como .env y define ADMIN_PASSWORD con al menos 12 caracteres.');
    if (!session.authenticated) return renderLogin();
    adminData = await api('/api/admin/data'); renderAdmin();
  } catch (error) { root.innerHTML = `<div class="admin-login-wrap"><div class="admin-login"><h1>No se pudo cargar</h1><p>${esc(error.message)}</p><a href="#inicio">Volver a VESTA</a></div></div>`; }
}
function renderLogin(message = '') {
  const root = $('#admin-screen'); root.innerHTML = `<div class="admin-login-wrap"><form class="admin-login" id="admin-login-form"><img src="/assets/vesta-logo.jpg" alt="VESTA"><span class="eyebrow">PANEL DE ADMINISTRACIÓN</span><h1>Bienvenido.</h1><p>Ingresa para gestionar el restaurante y sus pedidos.</p>${message ? `<div class="cms-notice">${esc(message)}</div>` : ''}<label>Contraseña<input type="password" name="password" autocomplete="current-password" required></label><p class="admin-error" id="admin-login-error" role="alert"></p><button class="button button-dark full-width" type="submit">Ingresar al CMS <span>→</span></button><p><a class="text-link" href="#inicio">← Volver a la tienda</a></p></form></div>`;
  $('#admin-login-form').addEventListener('submit', async event => { event.preventDefault(); const btn = $('button[type="submit"]', event.currentTarget); btn.disabled = true; $('#admin-login-error').textContent = ''; try { await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: new FormData(event.currentTarget).get('password') }) }); await bootAdmin(); } catch (error) { $('#admin-login-error').textContent = error.message; } finally { btn.disabled = false; } });
}
const tabs = { orders: 'Pedidos' };
function renderAdmin() {
  const tab = tabs[adminTab] ? adminTab : 'orders';
  const root = $('#admin-screen'); root.innerHTML = `<div class="admin-layout"><aside class="admin-sidebar"><img src="/assets/vesta-logo.jpg" alt="VESTA"><small>GESTIÓN DEL RESTAURANTE</small><nav class="admin-nav">${Object.entries(tabs).map(([key, label]) => `<button class="${tab === key ? 'active' : ''}" data-tab="${key}">${label}</button>`).join('')}</nav><button class="admin-logout" id="admin-logout">Cerrar sesión ↗</button></aside><section class="admin-main"><header class="admin-top"><div><span class="eyebrow">VESTA · PEDIDOS</span><h1>${tabs[tab]}</h1><p>Gestiona la preparación y entrega de los pedidos.</p></div><a class="button button-dark" href="https://app.pagescms.org" target="_blank" rel="noreferrer">Editar menú y páginas <span>↗</span></a></header><div class="cms-notice">El menú, las fotos y los textos del sitio se editan en Pages CMS. Cada cambio se guarda en GitHub y se publica con el siguiente despliegue.</div><div id="admin-content">${renderAdminTab(tab)}</div></section></div>`;
  $$('.admin-nav button').forEach(button => button.addEventListener('click', () => { adminTab = button.dataset.tab; renderAdmin(); }));
  $('#admin-logout').addEventListener('click', async () => { await api('/api/admin/logout', { method: 'POST' }); adminData = null; renderLogin(); });
  if ($('#admin-add')) $('#admin-add').addEventListener('click', () => tab === 'products' ? productModal() : categoryModal());
  bindAdminTab(tab);
}
function renderAdminTab(tab) {
  if (tab === 'orders') return renderOrders();
  if (tab === 'products') return renderProductsAdmin();
  if (tab === 'categories') return renderCategoriesAdmin();
  if (tab === 'pages') return renderPagesAdmin();
  return renderSettingsAdmin();
}
function renderOrders() {
  const orders = adminData.orders || [];
  if (!orders.length) return `<div class="admin-panel"><h2>Los pedidos aparecerán aquí</h2><p>Cuando un cliente complete el formulario y abra WhatsApp, el pedido se guardará en este panel.</p><div class="admin-empty">Aún no hay pedidos.</div></div>`;
  const labels = { nuevo: 'Nuevo', confirmado: 'Confirmado', preparando: 'Preparando', en_camino: 'En camino', entregado: 'Entregado', cancelado: 'Cancelado' };
  return `<div class="admin-panel"><h2>${orders.length} pedido${orders.length === 1 ? '' : 's'}</h2><p>Consulta datos de entrega y actualiza el estado.</p><div class="table-wrap"><table class="admin-table"><thead><tr><th>PEDIDO</th><th>CLIENTE</th><th>DETALLE</th><th>SUBTOTAL</th><th>ESTADO</th></tr></thead><tbody>${orders.map(o => `<tr><td><strong>${esc(o.id)}</strong><br><span class="admin-muted">${new Date(o.createdAt).toLocaleString('es-CO')}</span></td><td>${esc(o.customer.name)}<br>${esc(o.customer.phone)}<br>${esc(o.customer.address)}${o.customer.neighborhood ? `, ${esc(o.customer.neighborhood)}` : ''}${o.customer.note ? `<br><span class="admin-muted">${esc(o.customer.note)}</span>` : ''}</td><td class="order-items">${o.items.map(x => `${x.quantity} × ${esc(x.name)}`).join('\n')}</td><td>${money(o.subtotalCop)}<br><span class="admin-muted">${o.totalCop == null ? 'domicilio pendiente' : `Total ${money(o.totalCop)}`}</span></td><td><select data-order-status="${esc(o.id)}">${Object.entries(labels).map(([value, text]) => `<option value="${value}" ${o.status === value ? 'selected' : ''}>${text}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></div>`;
}
function renderProductsAdmin() {
  const products = adminData.products || [];
  const rows = products.length ? products.map(p => `<div class="admin-list-row"><div><h3>${esc(p.name)} ${p.active ? '' : '<span class="status-badge">Oculto</span>'}</h3><p>${esc(adminData.categories.find(c => c.id === p.categoryId)?.name || 'Categoría pendiente')} · ${money(p.priceCop)}${p.description ? ` · ${esc(p.description)}` : ''}</p></div><div class="admin-actions"><button class="admin-inline-button" data-edit-product="${esc(p.id)}">Editar</button><button class="admin-inline-button" data-toggle-product="${esc(p.id)}">${p.active ? 'Ocultar' : 'Activar'}</button></div></div>`).join('') : '<div class="admin-empty">Aún no hay productos. Agrega los productos y precios reales de VESTA.</div>';
  return `<div class="cms-notice">No se cargaron productos ni precios demostrativos. Agrega la información real desde aquí para que aparezca en la tienda.</div><div class="admin-panel"><h2>Catálogo</h2><p>Las fichas activas aparecen en el menú público.</p><div class="admin-list">${rows}</div></div>`;
}
function renderCategoriesAdmin() {
  const cats = adminData.categories || [];
  return `<div class="admin-panel"><h2>Categorías del menú</h2><p>Organiza el menú por tipo de producto.</p>${cats.length ? `<div class="admin-list">${cats.map(c => `<div class="admin-list-row"><div><h3>${esc(c.name)} ${c.active ? '' : '<span class="status-badge">Oculta</span>'}</h3><p>${esc(c.description || 'Sin descripción')} · ${adminData.products.filter(p => p.categoryId === c.id && p.active).length} productos</p></div><div class="admin-actions"><button class="admin-inline-button" data-edit-category="${esc(c.id)}">Editar</button><button class="admin-inline-button" data-toggle-category="${esc(c.id)}">${c.active ? 'Ocultar' : 'Activar'}</button></div></div>`).join('')}</div>` : '<div class="admin-empty">Crea la primera categoría.</div>'}</div>`;
}
function renderPagesAdmin() {
  return `<div class="admin-panel"><h2>Contenido de la tienda</h2><p>Edita los textos que aparecen en inicio, nuestra esencia y contacto.</p><div class="admin-list">${adminData.pages.map(p => `<div class="admin-list-row"><div><h3>${esc(p.title)}</h3><p>${esc(p.headline)}</p></div><button class="admin-inline-button" data-edit-page="${esc(p.id)}">Editar página</button></div>`).join('')}</div></div>`;
}
function renderSettingsAdmin() {
  const s = adminData.settings;
  return `<div class="cms-notice">Completa el WhatsApp para activar los pedidos. El número debe incluir indicativo internacional, solo números (por ejemplo, Colombia empieza por 57).</div><form id="settings-form" class="admin-panel"><h2>Canales y operación</h2><p>Esta información se muestra a los clientes y se usa para preparar sus pedidos.</p><div class="admin-grid"><label>WhatsApp de pedidos<input name="whatsapp" inputmode="numeric" placeholder="57…" value="${esc(s.whatsapp)}"></label><label>Instagram<input name="instagram" placeholder="@tuusuario o enlace" value="${esc(s.instagram)}"></label><label class="wide">Dirección del restaurante<input name="address" value="${esc(s.address)}" placeholder="Dirección, ciudad"></label><label>Horarios<textarea name="hours" rows="3" placeholder="Días y horas de atención">${esc(s.hours)}</textarea></label><label>Zonas de domicilio<textarea name="deliveryZones" rows="3" placeholder="Barrios o zonas cubiertas">${esc(s.deliveryZones)}</textarea></label><label>Valor del domicilio (COP)<input name="deliveryFeeCop" type="number" min="0" step="500" value="${s.deliveryFeeCop ?? ''}" placeholder="Dejar vacío si se confirma por zona"></label><label>Pedido mínimo (COP)<input name="minimumOrderCop" type="number" min="0" step="1000" value="${s.minimumOrderCop ?? ''}" placeholder="Opcional"></label><label class="wide">Aviso en la parte superior<input name="announcement" maxlength="240" value="${esc(s.announcement)}" placeholder="Ej.: Hoy recibimos pedidos desde las 5:00 p. m."></label></div><button class="button button-dark admin-save" type="submit">Guardar información <span>→</span></button></form><div class="admin-panel"><h2>Identidad de marca</h2><p>Colores oficiales VESTA. Se conservan según el manual aprobado.</p><div class="admin-list">${Object.entries({ 'Azul noche': '#101D2C', 'Marfil': '#F2E8D5', 'Verde botánico': '#536B50', 'Terracota': '#C66B43', 'Dorado champagne': '#C9A66B', 'Carbón': '#252525' }).map(([name, hex]) => `<div class="admin-list-row"><h3><span style="display:inline-block;width:18px;height:18px;vertical-align:middle;border-radius:50%;background:${hex};border:1px solid #ddd;margin-right:10px"></span>${name}</h3><span class="admin-muted">${hex}</span></div>`).join('')}</div></div>`;
}
function bindAdminTab(tab) {
  if (tab === 'orders') $$('[data-order-status]').forEach(select => select.addEventListener('change', async () => { try { await api(`/api/admin/orders/${encodeURIComponent(select.dataset.orderStatus)}`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) }); const data = await api('/api/admin/orders'); adminData.orders = data.orders; toast('Estado del pedido actualizado'); } catch (e) { toast(e.message); } }));
  if (tab === 'products') {
    $$('[data-edit-product]').forEach(btn => btn.addEventListener('click', () => productModal(adminData.products.find(p => p.id === btn.dataset.editProduct))));
    $$('[data-toggle-product]').forEach(btn => btn.addEventListener('click', async () => { const p = adminData.products.find(x => x.id === btn.dataset.toggleProduct); try { if (p.active) await api(`/api/admin/products/${encodeURIComponent(p.id)}`, { method: 'DELETE' }); else await api(`/api/admin/products/${encodeURIComponent(p.id)}`, { method: 'PUT', body: JSON.stringify({ ...p, active: true }) }); await refreshAdmin(); } catch (e) { toast(e.message); } }));
  }
  if (tab === 'categories') {
    $$('[data-edit-category]').forEach(btn => btn.addEventListener('click', () => categoryModal(adminData.categories.find(c => c.id === btn.dataset.editCategory))));
    $$('[data-toggle-category]').forEach(btn => btn.addEventListener('click', async () => { const c = adminData.categories.find(x => x.id === btn.dataset.toggleCategory); try { await api(`/api/admin/categories/${encodeURIComponent(c.id)}`, { method: 'PUT', body: JSON.stringify(c.active ? { name: c.name, description: c.description, active: false } : { name: c.name, description: c.description, active: true }) }); c.active = !c.active; await refreshAdmin(); } catch (e) { toast(e.message); } }));
  }
  if (tab === 'pages') $$('[data-edit-page]').forEach(btn => btn.addEventListener('click', () => pageModal(adminData.pages.find(p => p.id === btn.dataset.editPage))));
  if (tab === 'settings') $('#settings-form').addEventListener('submit', async event => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); const btn = $('button[type="submit"]', event.currentTarget); btn.disabled = true;
    try { const result = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(data) }); adminData.settings = result.settings; store.settings = result.settings; toast('Información del restaurante guardada'); }
    catch (e) { toast(e.message); } finally { btn.disabled = false; }
  });
}
async function refreshAdmin() { adminData = await api('/api/admin/data'); renderAdmin(); }
function showAdminModal(title, content, onSubmit) {
  const dialog = document.createElement('dialog'); dialog.className = 'modal admin-modal'; dialog.innerHTML = `<form>${content}<p class="form-error" role="alert"></p><button type="submit" class="button button-dark full-width">Guardar cambios <span>→</span></button></form>`; document.body.append(dialog);
  const form = $('form', dialog); dialog.showModal(); dialog.addEventListener('close', () => dialog.remove());
  form.addEventListener('submit', async event => { event.preventDefault(); const submit = $('button[type="submit"]', form); submit.disabled = true; try { await onSubmit(new FormData(form)); dialog.close(); await refreshAdmin(); toast('Cambios guardados'); } catch (e) { $('.form-error', form).textContent = e.message; } finally { submit.disabled = false; } });
}
function productModal(product = null) {
  const categories = adminData.categories.filter(c => c.active);
  if (!categories.length) { toast('Crea una categoría antes de agregar productos.'); return; }
  const p = product || { name: '', categoryId: categories[0].id, priceCop: '', description: '', image: '', active: true, featured: false };
  showAdminModal(product ? 'Editar producto' : 'Nuevo producto', `<div class="modal-head"><div><span class="eyebrow">CATÁLOGO</span><h2>${product ? 'Editar producto' : 'Agregar producto'}</h2></div><button type="button" class="icon-button" data-close-modal aria-label="Cerrar">×</button></div><div class="admin-grid"><label>Nombre<input name="name" required maxlength="100" value="${esc(p.name)}"></label><label>Categoría<select name="categoryId">${categories.map(c => `<option value="${esc(c.id)}" ${p.categoryId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label>Precio (COP)<input name="priceCop" type="number" min="0" step="500" required value="${esc(p.priceCop)}"></label><label>Imagen<input name="image" type="url" placeholder="https://… (opcional)" value="${esc(p.image)}"></label><label class="wide">Descripción<textarea name="description" rows="3" maxlength="400">${esc(p.description)}</textarea></label></div>`, async form => {
    const body = Object.fromEntries(form); body.priceCop = Number(body.priceCop); body.active = product ? product.active : true; body.featured = product?.featured || false;
    await api(product ? `/api/admin/products/${encodeURIComponent(product.id)}` : '/api/admin/products', { method: product ? 'PUT' : 'POST', body: JSON.stringify(body) });
  });
  const dialog = $('dialog.admin-modal:last-of-type'); $('[data-close-modal]', dialog)?.addEventListener('click', () => dialog.close());
}
function categoryModal(category = null) {
  const c = category || { name: '', description: '' };
  showAdminModal(category ? 'Editar categoría' : 'Nueva categoría', `<div class="modal-head"><div><span class="eyebrow">MENÚ</span><h2>${category ? 'Editar categoría' : 'Agregar categoría'}</h2></div><button type="button" class="icon-button" data-close-modal aria-label="Cerrar">×</button></div><label>Nombre<input name="name" required maxlength="60" value="${esc(c.name)}"></label><label>Descripción<textarea name="description" rows="3" maxlength="180">${esc(c.description)}</textarea></label>`, async form => {
    const body = Object.fromEntries(form);
    if (category) { await api(`/api/admin/categories/${encodeURIComponent(category.id)}`, { method: 'PUT', body: JSON.stringify({ ...body, active: category.active }) }); }
    else { const result = await api('/api/admin/categories', { method: 'POST', body: JSON.stringify(body) }); adminData.categories.push(result.category); }
  });
  const dialog = $('dialog.admin-modal:last-of-type'); $('[data-close-modal]', dialog)?.addEventListener('click', () => dialog.close());
}
function pageModal(page) {
  if (!page) return;
  showAdminModal('Editar página', `<div class="modal-head"><div><span class="eyebrow">CONTENIDO DEL SITIO</span><h2>${esc(page.title)}</h2></div><button type="button" class="icon-button" data-close-modal aria-label="Cerrar">×</button></div><label>Texto superior<input name="eyebrow" maxlength="80" value="${esc(page.eyebrow)}"></label><label>Título principal<input name="headline" required maxlength="160" value="${esc(page.headline)}"></label><label>Descripción<textarea name="body" rows="5" maxlength="2000">${esc(page.body)}</textarea></label>`, async form => { const body = Object.fromEntries(form); await api(`/api/admin/pages/${encodeURIComponent(page.id)}`, { method: 'PUT', body: JSON.stringify(body) }); });
  const dialog = $('dialog.admin-modal:last-of-type'); $('[data-close-modal]', dialog)?.addEventListener('click', () => dialog.close());
}

async function route() {
  const admin = location.hash.startsWith('#admin'); toggleAdmin(admin);
  if (admin) return;
  if (!STATIC_MODE) { try { store = await api('/api/store'); setupStorefront(); } catch {} }
  const target = location.hash.slice(1); if (target && target !== 'inicio') document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
}
$('#cart-trigger').addEventListener('click', openCart); $('#cart-close').addEventListener('click', closeCart); $('#overlay').addEventListener('click', closeCart);
$('#checkout-open').addEventListener('click', openCheckout); $('#checkout-form').addEventListener('submit', submitCheckout);
$$('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
$('#nav-toggle').addEventListener('click', () => { const nav = $('#main-nav'); const open = nav.classList.toggle('open'); $('#nav-toggle').setAttribute('aria-expanded', String(open)); });
$$('#main-nav a').forEach(link => link.addEventListener('click', () => { $('#main-nav').classList.remove('open'); $('#nav-toggle').setAttribute('aria-expanded', 'false'); }));
window.addEventListener('hashchange', route);
try {
  if (STATIC_MODE) {
    const response = await fetch('store.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('No encontramos el contenido del sitio.');
    store = await response.json();
  } else store = await api('/api/store');
  setupStorefront(); await route();
}
catch (error) { console.error(error); $('#product-grid').innerHTML = `<div class="admin-panel">No pudimos conectar con la tienda. Recarga la página en unos momentos.</div>`; }

