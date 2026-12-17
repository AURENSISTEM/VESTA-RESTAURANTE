const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(value) || 0);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const STATIC_MODE = window.VESTA_STATIC_PREVIEW === true;
const PAGES_CMS_URL = 'https://app.pagescms.org/AURENSISTEM/VESTA-RESTAURANTE';
const safeImage = value => {
  const input = String(value || '');
  if (!/^(https:\/\/|\/assets\/|\/uploads\/|assets\/|uploads\/)/i.test(input)) return '';
  return STATIC_MODE && input.startsWith('/') ? `.${input}` : input;
};
let store = { settings: {}, categories: [], products: [], pages: [], deliveryAreas: [] };
let activeCategory = 'all';
let cart = readCart();
let toastTimer;
function toast(message) { const node = $('#toast'); if (!node) return; node.textContent = message; node.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 2600); }

const MAX_CART_ITEM_QUANTITY = 30;
function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('vesta-cart') || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(line => line && typeof line.productId === 'string' && line.productId.trim() && Number.isFinite(Number(line.quantity)) && Math.floor(Number(line.quantity)) > 0)
      .map(line => ({ ...line, quantity: Math.min(MAX_CART_ITEM_QUANTITY, Math.floor(Number(line.quantity))) }));
  } catch { return []; }
}
function persistCart() { try { localStorage.setItem('vesta-cart', JSON.stringify(cart)); } catch {} renderCart(); }
function getUnitPrice(line, product) {
  const value = line?.unitPrice;
  return value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0
    ? Number(value)
    : Math.max(0, Number(product?.priceCop) || 0);
}
function whatsappHref() { const number = String(store.settings?.whatsapp || '').replace(/\D/g, ''); return number ? `https://wa.me/${number}` : ''; }
function setupStorefront() {
  const announcement = $('#announcement');
  if (store.settings?.announcement) { announcement.textContent = store.settings.announcement; announcement.hidden = false; }
  const page = id => store.pages?.find(x => x.id === id) || {};
  const home = page('inicio'), about = page('nosotros'), contact = page('contacto');
  $('#hero-eyebrow').textContent = home.eyebrow || 'VESTA · RESTAURANTE'; $('#hero-title').textContent = home.headline || 'El placer de ser.'; $('#hero-body').textContent = home.body || '';
  $('#about-eyebrow').textContent = about.eyebrow || 'NUESTRA ESENCIA'; $('#about-title').innerHTML = esc(about.headline || 'Gastronomía, sabor y experiencias.').replace(/(experiencias\.?)/gi, '<em>$1</em>'); $('#about-body').textContent = about.body || 'Una propuesta gastronómica cálida, contemporánea y cuidada en cada detalle.';
  $('#contact-eyebrow').textContent = contact.eyebrow || 'ESTAMOS PARA TI'; $('#contact-title').innerHTML = esc(contact.headline || 'Hagamos espacio para algo rico.').replace(/\n/g, '<br>'); $('#contact-body').textContent = contact.body || '';
  $('#hours-value').textContent = store.settings?.hours || 'Consulta por WhatsApp';
  const areas=(store.deliveryAreas||[]).filter(area=>area.active!==false);
  $('#zones-value').textContent=areas.length?areas.map(area=>area.name).join(', '):'Consulta cobertura';
  $('#delivery-fee-value').textContent=store.settings?.deliveryFeeNote||'Tarifa según zona de entrega.';
  const areaSelect=$('#delivery-area');
  if(areaSelect) areaSelect.innerHTML='<option value="">Selecciona tu zona</option>'+areas.map(area=>`<option value="${esc(area.id)}">${esc(area.name)} · ${money(area.feeCop)}</option>`).join('');
  $('#address-block').hidden = !store.settings?.address; $('#address-value').textContent = store.settings?.address || '';
  const wa = whatsappHref(); for (const el of [$('#contact-whatsapp'), $('#menu-whatsapp')]) { if (wa) { el.href = el === $('#contact-whatsapp') ? `${wa}?text=${encodeURIComponent('Hola VESTA, quiero consultar sobre sus domicilios.')}` : `${wa}?text=${encodeURIComponent('Hola VESTA, quiero conocer el menú.')}`; el.target = '_blank'; el.rel = 'noreferrer'; } else { el.href = '#contacto'; if (el === $('#contact-whatsapp')) el.textContent = 'WhatsApp próximamente'; } }
  const instagram = store.settings?.instagram || ''; $('#instagram-link').href = instagram ? (instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`) : '#';
  $('#instagram-link').textContent = instagram ? 'Instagram ↗' : 'Próximamente';
  renderCategories(); renderProducts(); renderCart(); setupPopupAnnouncement();
}
function setupPopupAnnouncement() {
  const settings=store.settings||{};
  const modal=$('#promo-modal'), image=$('#promo-image');
  const imageUrl=safeImage(settings.announcementPopupImage);
  if(!settings.announcementPopupEnabled||(!settings.announcementPopupTitle&&!settings.announcementPopupBody&&!imageUrl)) return;
  $('#promo-title').textContent=settings.announcementPopupTitle||'Una novedad de VESTA';
  $('#promo-body').textContent=settings.announcementPopupBody||'';
  if(imageUrl){image.src=imageUrl;image.alt=settings.announcementPopupTitle||'Anuncio de VESTA';image.hidden=false;}
  const action=$('#promo-action');
  const categoryId=String(settings.announcementPopupButtonCategory||'').split('/').pop().replace('.json','');
  const category=(store.categories||[]).find(item=>item.id===categoryId);
  if(settings.announcementPopupButtonEnabled&&category){action.textContent=settings.announcementPopupButtonText||'Ver categoría';action.dataset.category=category.id;action.hidden=false;}
  let dismissed=false;try{dismissed=sessionStorage.getItem('vesta-promo-dismissed')==='1';}catch{}
  if(!dismissed) window.setTimeout(()=>{if(!modal.open)modal.showModal();},1100);
}
function dismissPromo(){try{sessionStorage.setItem('vesta-promo-dismissed','1');}catch{}$('#promo-modal').close();}
$('#promo-close').addEventListener('click',dismissPromo);
$('#promo-action').addEventListener('click',()=>{const target=$('#promo-action').dataset.category;if(!target||!store.categories.some(item=>item.id===target))return;dismissPromo();activeCategory=target;renderCategories();renderProducts();$('#menu').scrollIntoView({behavior:'smooth'});});
function renderCategories() {
  const root = $('#category-list');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Filtrar el menú por categoría');
  if (activeCategory !== 'all' && !store.categories.some(category => category.id === activeCategory)) activeCategory = 'all';
  const button = (id, label) => `<button type="button" class="category-pill ${activeCategory === id ? 'active' : ''}" data-category="${esc(id)}" aria-pressed="${activeCategory === id}">${esc(label)}</button>`;
  root.innerHTML = button('all', 'Todo') + store.categories.map(category => button(category.id, category.name)).join('');
  $$('.category-pill', root).forEach(control => control.addEventListener('click', () => { activeCategory = control.dataset.category; renderCategories(); renderProducts(); }));
}
function renderProducts() {
  const products = store.products.filter(p => activeCategory === 'all' || p.categoryId === activeCategory);
  const grid = $('#product-grid'); const drinksOnly = products.length > 0 && products.every(product => /vinos|gaseosas|aguas|cervezas|bebidas|adicionales/i.test(store.categories.find(c => c.id === product.categoryId)?.name || '')); grid.classList.toggle('product-grid-drinks', drinksOnly); grid.innerHTML = products.map(product => {
    const category = store.categories.find(c => c.id === product.categoryId);
    const image = safeImage(product.image);
    const dishClass = image.endsWith('/uploads/menu-muestra-optimized.jpg') ? `dish-${esc(product.categoryId)}` : '';
    return `<article class="product-card${/vinos|gaseosas|aguas|cervezas|bebidas|adicionales/i.test(category?.name||'')?' product-card-drink':''}"><div class="product-image">${product.isExample ? '<span class="sample-badge">PRECIO DE REFERENCIA</span>' : ''}${image ? `<img class="${dishClass}" loading="lazy" decoding="async" src="${esc(image)}" alt="${esc(product.name)}">` : `<span aria-hidden="true">V.</span>`}</div><div class="product-info"><span class="product-category">${esc(category?.name || 'VESTA')}</span><h3>${esc(product.name)}</h3><p>${esc(product.description || 'Una creación para disfrutar en VESTA.')}</p><div class="product-bottom"><span class="product-price">${product.isExample ? 'Desde · ' : ''}${money(product.priceCop)}</span><button class="add-button" data-add="${esc(product.id)}" aria-label="Agregar ${esc(product.name)} al pedido">+</button></div></div></article>`;
  }).join('');
  $('#menu-note').hidden = !products.some(product => product.isExample);
  const emptyMenu = $('#empty-menu');
  emptyMenu.hidden = products.length !== 0;
  const selectedCategory = store.categories.find(category => category.id === activeCategory);
  const emptyHeading = $('h3', emptyMenu), emptyBody = $('p', emptyMenu);
  if (emptyHeading) emptyHeading.textContent = selectedCategory ? `${selectedCategory.name} próximamente` : 'Estamos preparando el menú';
  if (emptyBody) emptyBody.textContent = selectedCategory ? 'Pronto agregaremos productos en esta categoría. Escríbenos para consultar disponibilidad.' : 'Muy pronto podrás descubrir aquí nuestras preparaciones. Escríbenos para consultar disponibilidad.';
  $$('[data-add]', grid).forEach(button => button.addEventListener('click', () => addToCart(button.dataset.add)));
}
let editingProduct = null;
function addToCart(productId) {
  const product = store.products.find(x => x.id === productId); if (!product) return;
  if (String(product.pizzaIngredients || '').trim()) { openPizzaCustomizer(product); return; }
  const existing = cart.find(x => x.productId === productId);
  if (existing) existing.quantity = Math.min(30, existing.quantity + 1); else cart.push({ productId, quantity: 1, note: '' });
  persistCart(); toast(`${product.name} agregado a tu pedido`);
}
function openPizzaCustomizer(product) {
  editingProduct = product;
  const configuredPrice = value => Number.isFinite(Number(value)) && Number(value) > 0 && (!product.isExample || Number(value) >= 1000);
  const p30 = configuredPrice(product.price30Cop) ? Number(product.price30Cop) : 0;
  const p40 = configuredPrice(product.price40Cop) ? Number(product.price40Cop) : 0;
  const ingredients = String(product.pizzaIngredients || '').split(',').map(x => x.trim()).filter(Boolean);
  $('#product-modal-title').textContent = product.name;
  $('#product-modal-description').textContent = product.description || 'Elige el tamaño y ajusta los ingredientes a tu gusto.';
  $('#product-note').value = '';
  const options = $('#pizza-options');
  options.innerHTML = `
    <fieldset class="pizza-size-options"><legend>Tamaño de tu pizza</legend>
      <label class="pizza-size-option"><input type="radio" name="pizza-size" value="30" ${p30 > 0 ? '' : 'disabled'}><span><strong>30 cm</strong><small>${p30 > 0 ? money(p30) : 'Precio por configurar'}</small></span></label>
      <label class="pizza-size-option"><input type="radio" name="pizza-size" value="40" ${p40 > 0 ? '' : 'disabled'}><span><strong>40 cm</strong><small>${p40 > 0 ? money(p40) : 'Precio por configurar'}</small></span></label>
    </fieldset>
    <fieldset class="pizza-ingredients"><legend>Retira los ingredientes que prefieras</legend>
      ${ingredients.length ? ingredients.map((name,i)=>`<label><input type="checkbox" value="${esc(name)}" name="remove-ingredient"><span>Sin ${esc(name)}</span></label>`).join('') : '<p class="pizza-config-note">Los ingredientes de esta pizza se configurarán desde el CMS.</p>'}
    </fieldset>
    ${p30 <= 0 || p40 <= 0 ? '<p class="pizza-config-note">Esta pizza aún no está disponible para pedidos: configura ambos precios en el CMS.</p>' : ''}
    <p class="pizza-selected-price" id="pizza-selected-price">Selecciona un tamaño para ver el precio.</p>`;
  $('#product-modal').showModal();
  options.querySelectorAll('input[name="pizza-size"]').forEach(input=>input.addEventListener('change',()=>{
    const price=input.value==='30'?p30:p40;
    $('#pizza-selected-price').textContent=`Precio: ${money(price)}`;
  }));
}
function addConfiguredPizza(event) {
  event.preventDefault();
  if (!editingProduct) return;
  const size = $('#pizza-options input[name="pizza-size"]:checked')?.value;
  if (!size) { toast('Selecciona un tamaño para continuar'); return; }
  const product=editingProduct, price=Number(size==='30'?product.price30Cop:product.price40Cop);
  if (!(price>0)) { toast('Configura el precio de este tamaño en el CMS'); return; }
  const removed=[...$('#pizza-options').querySelectorAll('input[name="remove-ingredient"]:checked')].map(x=>x.value);
  const note=$('#product-note').value.trim();
  const key=[product.id,size,removed.slice().sort().join('|'),note].join('::');
  const existing=cart.find(x=>x.key===key);
  if(existing) existing.quantity=Math.min(30,existing.quantity+1);
  else cart.push({productId:product.id,key,quantity:1,sizeCm:Number(size),unitPrice:price,removedIngredients:removed,note});
  persistCart(); $('#product-modal').close(); toast(`${product.name} agregado a tu pedido`); editingProduct=null;
}
function removeCartLine(index) {
  if (!Number.isInteger(index) || index < 0 || index >= cart.length) return;
  const [removed] = cart.splice(index, 1);
  persistCart();
  toast('Producto eliminado del pedido');
}
function changeCartQuantity(index, delta) {
  const line = cart[index];
  if (!line) return;
  const next = Number(line.quantity) + delta;
  if (next > MAX_CART_ITEM_QUANTITY) { toast(`Máximo ${MAX_CART_ITEM_QUANTITY} unidades por producto`); return; }
  if (next <= 0) {
    cart.splice(index, 1);
    persistCart();
    toast('Producto eliminado del pedido');
    return;
  }
  line.quantity = next;
  persistCart();
  if (delta < 0) toast('Se quitó una unidad del pedido');
}
function renderCart() {
  const lines = $('#cart-lines');
  const resolved = cart.map(line => ({ line, product: store.products.find(p => p.id === line.productId) })).filter(x => x.product);
  const previousLength = cart.length;
  cart = resolved.map(x => x.line);
  if (cart.length !== previousLength) {
    try { localStorage.setItem('vesta-cart', JSON.stringify(cart)); } catch {}
  }
  const count = cart.reduce((sum, x) => sum + x.quantity, 0); $('#cart-count').textContent = count;
  const subtotal = resolved.reduce((sum, x) => sum + getUnitPrice(x.line, x.product) * x.line.quantity, 0);
  $('#cart-subtotal').textContent = money(subtotal);
  $('#delivery-note').textContent='El domicilio se calcula al elegir tu zona.';
  const totalNode=$('#cart-total'); if(totalNode) totalNode.textContent='Por confirmar';
  const minimum=Math.max(0,Number(store.settings?.minimumOrderCop)||0);
  const minimumNote=$('#minimum-order-note');
  if(minimumNote){minimumNote.textContent=minimum?`Pedido mínimo ${money(minimum)}${subtotal<minimum?` · Te faltan ${money(minimum-subtotal)}`:''}`:'';minimumNote.hidden=!minimum;}
  lines.innerHTML = resolved.length ? resolved.map(({ line, product },i) => {
    const unit=getUnitPrice(line, product);
    const details=[line.sizeCm?`${line.sizeCm} cm`: '',...(line.removedIngredients||[]).map(x=>`Sin ${x}`),line.note].filter(Boolean).join(' · ');
    const image=safeImage(product.image);
    return `<article class="cart-line">${image ? `<img class="cart-line-image" src="${esc(image)}" alt="${esc(product.name)}" loading="lazy">` : '<span class="cart-line-image cart-line-placeholder" aria-hidden="true">V.</span>'}<div class="cart-line-main"><h3>${esc(product.name)}</h3><small>${details?esc(details)+' · ':''}${money(unit)} c/u</small><div class="quantity-control"><button type="button" data-qty="-1" data-index="${i}" aria-label="Quitar uno">−</button><span>${line.quantity}</span><button type="button" data-qty="1" data-index="${i}" aria-label="Agregar uno" ${line.quantity >= MAX_CART_ITEM_QUANTITY ? "disabled" : ""}>+</button><button type="button" class="remove-line" data-remove-index="${i}" aria-label="Eliminar ${esc(product.name)} del pedido" title="Eliminar producto"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" /></svg></button></div></div><span class="cart-line-price">${money(unit * line.quantity)}</span></article>`;
  }).join('') : '<p class="cart-empty">Tu pedido está vacío.<br>Encuentra algo rico en el menú.</p>';
  $$('[data-qty]', lines).forEach(btn => btn.addEventListener('click', () => {
    const index = Number(btn.dataset.index);
    const delta = Number(btn.dataset.qty);
    if (!Number.isInteger(index) || ![-1, 1].includes(delta)) return;
    changeCartQuantity(index, delta);
  }));
  lines.querySelectorAll('[data-remove-index]').forEach(btn => btn.addEventListener('click', () => {
    const index = Number(btn.dataset.removeIndex);
    if (!Number.isInteger(index)) return;
    removeCartLine(index);
  }));
  $('#checkout-open').disabled = !cart.length; $('#checkout-open').style.opacity = cart.length ? '1' : '.55';
}
function openCart() { $('#overlay').hidden = false; $('#cart-drawer').classList.add('open'); $('#cart-drawer').setAttribute('aria-hidden', 'false'); document.body.classList.add('locked'); }
function closeCart() { $('#overlay').hidden = true; $('#cart-drawer').classList.remove('open'); $('#cart-drawer').setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); }
function checkoutRows() {
  return cart.map(line=>{const p=store.products.find(x=>x.id===line.productId);const price=p?getUnitPrice(line,p):0;const mods=[line.sizeCm?line.sizeCm+' cm':'',...(line.removedIngredients||[]).map(x=>'sin '+x),line.note].filter(Boolean).join(', ');return p?line.quantity+' × '+p.name+(mods?' ('+mods+')':'')+' — '+money(price*line.quantity):''}).filter(Boolean);
}
function updateCheckoutSummary(){
  const subtotal=cart.reduce((sum,line)=>{const p=store.products.find(x=>x.id===line.productId);return sum+(p?getUnitPrice(line,p)*line.quantity:0)},0);
  const area=(store.deliveryAreas||[]).find(x=>x.id===$('#delivery-area')?.value);
  const minimum=Math.max(0,Number(store.settings?.minimumOrderCop)||0);
  $('#checkout-summary').textContent=checkoutRows().join('\n')+'\nSubtotal: '+money(subtotal)+'\nPedido mínimo: '+money(minimum)+(area?'\nDomicilio ('+area.name+'): '+money(area.feeCop)+'\nTotal estimado: '+money(subtotal+Number(area.feeCop)):'\nSelecciona tu zona para calcular el domicilio.');
}
function openCheckout(){if(!cart.length)return;closeCart();$('#checkout-error').textContent='';updateCheckoutSummary();$('#checkout-modal').showModal();}
async function submitCheckout(event) {
  event.preventDefault(); const form = new FormData(event.currentTarget); const error = $('#checkout-error'); error.textContent = '';
  const whatsapp = String(store.settings?.whatsapp || '').replace(/\D/g, '');
  if (!whatsapp) { error.textContent = 'VESTA aún no ha configurado su WhatsApp de pedidos.'; return; }
  const area=(store.deliveryAreas||[]).find(x=>x.id===String(form.get('areaId')||''));
  if(!area){error.textContent='Selecciona tu zona o vereda de entrega.';return;}
  const customer={name:String(form.get('name')||'').trim(),phone:String(form.get('phone')||'').trim(),neighborhood:area.name,address:String(form.get('address')||'').trim(),note:String(form.get('note')||'').trim()};
  const items = cart.map(line => { const p = store.products.find(x => x.id === line.productId); return p ? { ...p, ...line, quantity: line.quantity, orderUnitPrice:getUnitPrice(line,p) } : null; }).filter(Boolean);
  if (!items.length) { error.textContent = 'Tu pedido está vacío. Agrega algo del menú para continuar.'; return; }
  const subtotal=items.reduce((sum,item)=>sum+item.orderUnitPrice*item.quantity,0);
  const minimum=Math.max(0,Number(store.settings?.minimumOrderCop)||0);
  if(minimum&&subtotal<minimum){error.textContent='El pedido mínimo es '+money(minimum)+'. Te faltan '+money(minimum-subtotal)+'.';updateCheckoutSummary();return;}
  const fee=Number(area.feeCop);const hasFee=Number.isFinite(fee)&&fee>=0;
  const receivedAt = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' }).format(new Date());
  const orderRows = items.map(item => {
    const name = item.name.replace(' · Muestra', '');
    const details = [item.sizeCm ? 'Tamaño: ' + item.sizeCm + ' cm' : '', ...(item.removedIngredients || []).map(value => 'Sin ' + value), item.note ? 'Nota: ' + item.note : ''].filter(Boolean);
    const amountLabel = item.isExample ? 'Valor de referencia: ' : 'Valor: ';
    return ['• ' + item.quantity + ' × ' + name, ...details.map(value => '  · ' + value), '  ' + amountLabel + money(item.orderUnitPrice * item.quantity)].join('\n');
  });
  const message = [
    '🌿 *VESTA RESTAURANTE*',
    '*NUEVO PEDIDO A DOMICILIO*',
    'Recibido: ' + receivedAt,
    '━━━━━━━━━━━━━━━━━━',
    '*PRODUCTOS*',
    '',
    ...orderRows.flatMap((row, index) => index === 0 ? [row] : ['', row]),
    '',
    '━━━━━━━━━━━━━━━━━━',
    '*RESUMEN DEL PEDIDO*',
    'Subtotal: ' + money(subtotal),
    'Zona: ' + customer.neighborhood,
    'Domicilio: ' + money(fee),
    'TOTAL: ' + money(subtotal + fee),
    '',
    '━━━━━━━━━━━━━━━━━━',
    '*DATOS DEL CLIENTE Y ENTREGA*',
    'Nombre: ' + customer.name,
    'Celular: ' + customer.phone,
    'Dirección: ' + customer.address,
    customer.note ? 'Indicaciones de entrega: ' + customer.note : '',
    items.some(item => item.isExample) ? 'Los valores marcados como referencia son ilustrativos y se confirman con VESTA.' : '',
    '',
    'Quedo atento/a a la confirmación de disponibilidad, domicilio y total final. ¡Gracias!'
  ].filter(Boolean).join('\n');
  const url = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(message);
  const opened = window.open(url, '_blank');
  if (!opened) { error.textContent = 'Tu navegador bloqueó WhatsApp. Permite la ventana emergente o abre WhatsApp desde el enlace de contacto.'; return; }
  opened.opener = null;
  $('#checkout-modal').close(); toast('Tu pedido quedó listo para enviar por WhatsApp.');
}
async function route() {
  if (location.hash.startsWith('#admin')) { window.location.replace(PAGES_CMS_URL); return; }
  const target = location.hash.slice(1); if (target && target !== 'inicio') document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
}
$('#cart-trigger').addEventListener('click', openCart); $('#cart-close').addEventListener('click', closeCart); $('#overlay').addEventListener('click', closeCart);
$('#checkout-open').addEventListener('click', openCheckout); $('#checkout-form').addEventListener('submit', submitCheckout); $('#delivery-area').addEventListener('change', updateCheckoutSummary); $('#product-form').addEventListener('submit', addConfiguredPizza);
$$('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
$('#nav-toggle').addEventListener('click', () => { const nav = $('#main-nav'); const open = nav.classList.toggle('open'); $('#nav-toggle').setAttribute('aria-expanded', String(open)); });
$$('#main-nav a').forEach(link => link.addEventListener('click', () => { $('#main-nav').classList.remove('open'); $('#nav-toggle').setAttribute('aria-expanded', 'false'); }));
window.addEventListener('hashchange', route);
try {
  const response = await fetch('store.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('No encontramos el contenido del sitio.');
  store = await response.json();
  setupStorefront(); await route();
}
catch (error) { console.error(error); $('#product-grid').innerHTML = `<div class="load-error">No pudimos cargar el menú. Recarga la página en unos momentos.</div>`; }

