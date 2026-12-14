import http from 'node:http';
import { readFile, writeFile, mkdir, copyFile, access, readdir } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'orders.json');
const CONTENT_DIR = path.join(ROOT, 'content');
try {
  const envText = await readFile(path.join(ROOT, '.env'), 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] == null) process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
  }
} catch {}
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const sessions = new Map();
const loginAttempts = new Map();
let writeQueue = Promise.resolve();

const seed = {
  settings: {
    brand: 'VESTA', tagline: 'EL PLACER DE SER', descriptor: 'RESTAURANTE',
    whatsapp: '', instagram: '', address: '', hours: '', deliveryZones: '',
    deliveryFeeCop: null, minimumOrderCop: null, announcement: '', currency: 'COP',
    colors: { navy: '#101D2C', ivory: '#F2E8D5', botanical: '#536B50', terracotta: '#C66B43', champagne: '#C9A66B', charcoal: '#252525' }
  },
  categories: [
    { id: 'pizza', name: 'Pizza', slug: 'pizza', description: '', active: true, order: 1 },
    { id: 'pastas', name: 'Pastas', slug: 'pastas', description: '', active: true, order: 2 },
    { id: 'sushi', name: 'Sushi', slug: 'sushi', description: '', active: true, order: 3 }
  ],
  products: [],
  pages: [
    { id: 'inicio', title: 'Inicio', slug: 'inicio', eyebrow: 'VESTA · RESTAURANTE', headline: 'El placer de ser.', body: 'Sabores para compartir, momentos para recordar.', active: true, order: 1 },
    { id: 'nosotros', title: 'Nuestra esencia', slug: 'nosotros', eyebrow: 'NUESTRA ESENCIA', headline: 'Gastronomía, naturaleza y experiencias.', body: 'VESTA nace para disfrutar los buenos momentos alrededor de la mesa. Una marca cálida, contemporánea y conectada con la naturaleza.', active: true, order: 2 },
    { id: 'contacto', title: 'Contacto', slug: 'contacto', eyebrow: 'ESTAMOS PARA TI', headline: 'Hagamos espacio para algo rico.', body: 'Escríbenos para consultar horarios, cobertura y disponibilidad.', active: true, order: 3 }
  ],
  orders: []
};

await mkdir(DATA_DIR, { recursive: true });
await mkdir(path.join(CONTENT_DIR, 'categories'), { recursive: true });
await mkdir(path.join(CONTENT_DIR, 'products'), { recursive: true });
await mkdir(path.join(CONTENT_DIR, 'pages'), { recursive: true });
try { await access(DATA_FILE); } catch { await writeFile(DATA_FILE, JSON.stringify({ orders: [] }, null, 2), 'utf8'); }
// Publish the approved brand files in the site's asset folder.
await mkdir(path.join(PUBLIC, 'assets'), { recursive: true });
const logoCopies = [
  [path.join(ROOT, 'logo-export', 'VESTA_logo_horizontal_web_alta_calidad.jpg'), path.join(PUBLIC, 'assets', 'vesta-logo.jpg')],
  [path.join(ROOT, 'logo-export', 'VESTA_isotipo_alta_calidad.jpg'), path.join(PUBLIC, 'assets', 'vesta-isotipo.jpg')]
];
for (const [src, dst] of logoCopies) { try { await access(dst); } catch { try { await copyFile(src, dst); } catch {} } }

async function readJson(file, fallback) { try { return JSON.parse(await readFile(file, 'utf8')); } catch { return fallback; } }
async function readCollection(folder, type) {
  let names = []; try { names = await readdir(path.join(CONTENT_DIR, folder)); } catch {}
  const entries = [];
  for (const name of names.filter(x => x.toLowerCase().endsWith('.json')).sort()) {
    const value = await readJson(path.join(CONTENT_DIR, folder, name), null);
    if (value && typeof value === 'object') {
      const entry = { ...value, id: path.basename(name, '.json'), active: value.active !== false, order: Number(value.order) || 999 };
      if (type === 'products') {
        entry.categoryId = path.basename(String(value.categoryId || ''), '.json');
        entry.priceCop = Math.round(Number(value.priceCop) || 0);
      }
      entries.push(entry);
    }
  }
  return entries;
}
async function loadStore() {
  const [settings, categories, products, pages, orderData] = await Promise.all([
    readJson(path.join(CONTENT_DIR, 'settings.json'), seed.settings),
    readCollection('categories', 'categories'), readCollection('products', 'products'), readCollection('pages', 'pages'),
    readJson(DATA_FILE, { orders: [] })
  ]);
  return { settings, categories, products, pages, orders: orderData.orders || [] };
}
async function saveStore(data) {
  writeQueue = writeQueue.then(async () => {
    const temp = `${DATA_FILE}.tmp`;
    await writeFile(temp, JSON.stringify({ orders: data.orders || [] }, null, 2), 'utf8');
    const { rename } = await import('node:fs/promises');
    await rename(temp, DATA_FILE);
  });
  return writeQueue;
}
function send(res, status, payload, headers = {}) {
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  res.writeHead(status, { 'Content-Type': typeof payload === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}
function clean(value, max = 500) { return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max); }
function id() { return randomBytes(9).toString('base64url'); }
function parseCookies(header = '') { return Object.fromEntries(header.split(';').map(x => x.trim().split('=').map(decodeURIComponent)).filter(x => x.length === 2)); }
function cookie(name, value, maxAge = 60 * 60 * 8) { return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${IS_PROD ? '; Secure' : ''}`; }
function getSession(req) {
  const token = parseCookies(req.headers.cookie).vesta_admin;
  const session = token && sessions.get(token);
  if (!session || session.expires < Date.now()) { if (token) sessions.delete(token); return null; }
  session.expires = Date.now() + 8 * 60 * 60 * 1000;
  return session;
}
async function bodyJson(req) {
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 1_000_000) throw Object.assign(new Error('El contenido supera el límite permitido.'), { status: 413 }); }
  try { return raw ? JSON.parse(raw) : {}; } catch { throw Object.assign(new Error('El formato enviado no es válido.'), { status: 400 }); }
}
function requireAdmin(req, res) { if (getSession(req)) return true; send(res, 401, { error: 'Inicia sesión para continuar.' }); return false; }
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };

async function handle(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const route = url.pathname;
  try {
    if (route.startsWith('/api/')) return await api(req, res, route);
    let requested = decodeURIComponent(route === '/' ? '/index.html' : route);
    if (requested.includes('..')) return send(res, 400, 'Ruta no permitida.');
    let file = path.join(PUBLIC, requested);
    try { await access(file); } catch { file = path.join(PUBLIC, 'index.html'); }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': path.extname(file) === '.html' ? 'no-cache' : 'public, max-age=3600' });
    createReadStream(file).pipe(res);
  } catch (error) {
    if (!res.headersSent) send(res, error.status || 500, { error: error.message || 'Ocurrió un error.' }); else res.end();
  }
}

async function api(req, res, route) {
  if (req.method === 'GET' && route === '/api/store') {
    const s = await loadStore();
    return send(res, 200, { settings: s.settings, categories: s.categories.filter(x => x.active).sort((a,b) => a.order-b.order), products: s.products.filter(x => x.active).sort((a,b) => a.order-b.order), pages: s.pages.filter(x => x.active).sort((a,b) => a.order-b.order) });
  }
  if (req.method === 'GET' && route === '/api/admin/session') return send(res, 200, { authenticated: !!getSession(req), configured: !!process.env.ADMIN_PASSWORD });
  if (req.method === 'POST' && route === '/api/admin/login') {
    const ip = req.socket.remoteAddress || 'local'; const attempt = loginAttempts.get(ip) || { count: 0, until: 0 };
    if (attempt.until > Date.now()) return send(res, 429, { error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' });
    const data = await bodyJson(req); const expected = process.env.ADMIN_PASSWORD || '';
    const provided = String(data.password || ''); const expectedBytes = Buffer.from(expected); const providedBytes = Buffer.from(provided);
    const ok = expectedBytes.length >= 12 && providedBytes.length === expectedBytes.length && timingSafeEqual(providedBytes, expectedBytes);
    if (!ok) {
      attempt.count += 1; if (attempt.count >= 6) { attempt.count = 0; attempt.until = Date.now() + 10 * 60 * 1000; }
      loginAttempts.set(ip, attempt); return send(res, 401, { error: expected ? 'Contraseña incorrecta.' : 'Configura ADMIN_PASSWORD en el archivo .env para habilitar el CMS.' });
    }
    loginAttempts.delete(ip); const token = randomBytes(32).toString('base64url'); sessions.set(token, { expires: Date.now() + 8 * 60 * 60 * 1000 });
    return send(res, 200, { authenticated: true }, { 'Set-Cookie': cookie('vesta_admin', token) });
  }
  if (req.method === 'POST' && route === '/api/admin/logout') {
    const token = parseCookies(req.headers.cookie).vesta_admin; if (token) sessions.delete(token);
    return send(res, 200, { authenticated: false }, { 'Set-Cookie': cookie('vesta_admin', '', 0) });
  }
  if (!requireAdmin(req, res)) return;
  if (['/api/admin/settings'].includes(route) || route.startsWith('/api/admin/products') || route.startsWith('/api/admin/categories') || route.startsWith('/api/admin/pages'))
    return send(res, 410, { error: 'El contenido de la tienda se administra desde Pages CMS.' });
  const store = await loadStore();
  if (req.method === 'GET' && route === '/api/admin/data') return send(res, 200, store);
  if (req.method === 'PUT' && route === '/api/admin/settings') {
    const data = await bodyJson(req); const keys = ['whatsapp','instagram','address','hours','deliveryZones','announcement'];
    for (const key of keys) store.settings[key] = clean(data[key], key === 'announcement' ? 240 : 1000);
    for (const key of ['deliveryFeeCop','minimumOrderCop']) store.settings[key] = data[key] === '' || data[key] == null ? null : Math.max(0, Math.round(Number(data[key]) || 0));
    await saveStore(store); return send(res, 200, { settings: store.settings });
  }
  if (req.method === 'POST' && route === '/api/admin/products') {
    const d = await bodyJson(req); const product = normalizeProduct(d);
    if (!product.name || !product.categoryId || !store.categories.some(c => c.id === product.categoryId)) return send(res, 400, { error: 'Escribe un nombre y elige una categoría válida.' });
    if (!Number.isFinite(product.priceCop) || product.priceCop < 0) return send(res, 400, { error: 'El precio debe ser un valor válido en pesos.' });
    store.products.push(product); await saveStore(store); return send(res, 201, { product });
  }
  if (req.method === 'PUT' && route.startsWith('/api/admin/products/')) {
    const product = store.products.find(x => x.id === decodeURIComponent(route.split('/').at(-1))); if (!product) return send(res, 404, { error: 'No encontramos el producto.' });
    const next = normalizeProduct({ ...await bodyJson(req), id: product.id, order: product.order });
    if (!next.name || !store.categories.some(c => c.id === next.categoryId)) return send(res, 400, { error: 'Revisa el nombre y la categoría.' });
    Object.assign(product, next); await saveStore(store); return send(res, 200, { product });
  }
  if (req.method === 'DELETE' && route.startsWith('/api/admin/products/')) {
    const product = store.products.find(x => x.id === decodeURIComponent(route.split('/').at(-1))); if (!product) return send(res, 404, { error: 'No encontramos el producto.' });
    product.active = false; await saveStore(store); return send(res, 200, { ok: true });
  }
  if (req.method === 'POST' && route === '/api/admin/categories') {
    const d = await bodyJson(req); const name = clean(d.name, 60); if (!name) return send(res, 400, { error: 'Escribe el nombre de la categoría.' });
    const category = { id: id(), name, slug: slug(name), description: clean(d.description, 180), active: true, order: store.categories.length + 1 };
    store.categories.push(category); await saveStore(store); return send(res, 201, { category });
  }
  if (req.method === 'PUT' && route.startsWith('/api/admin/categories/')) {
    const category = store.categories.find(x => x.id === decodeURIComponent(route.split('/').at(-1))); if (!category) return send(res, 404, { error: 'No encontramos la categoría.' });
    const d = await bodyJson(req); const name = clean(d.name, 60); if (!name) return send(res, 400, { error: 'Escribe el nombre de la categoría.' });
    Object.assign(category, { name, slug: slug(name), description: clean(d.description, 180) });
    if (typeof d.active === 'boolean') category.active = d.active;
    await saveStore(store); return send(res, 200, { category });
  }
  if (req.method === 'DELETE' && route.startsWith('/api/admin/categories/')) {
    const category = store.categories.find(x => x.id === decodeURIComponent(route.split('/').at(-1))); if (!category) return send(res, 404, { error: 'No encontramos la categoría.' });
    if (store.products.some(p => p.categoryId === category.id && p.active)) return send(res, 409, { error: 'Primero mueve o desactiva los productos de esta categoría.' });
    category.active = false; await saveStore(store); return send(res, 200, { ok: true });
  }
  if (req.method === 'PUT' && route.startsWith('/api/admin/pages/')) {
    const page = store.pages.find(x => x.id === decodeURIComponent(route.split('/').at(-1))); if (!page) return send(res, 404, { error: 'No encontramos la página.' });
    const d = await bodyJson(req); Object.assign(page, { title: clean(d.title, 80), eyebrow: clean(d.eyebrow, 80), headline: clean(d.headline, 160), body: clean(d.body, 2000) });
    if (!page.title || !page.headline) return send(res, 400, { error: 'El título y el encabezado son obligatorios.' });
    await saveStore(store); return send(res, 200, { page });
  }
  if (req.method === 'GET' && route === '/api/admin/orders') return send(res, 200, { orders: [...store.orders].reverse() });
  if (req.method === 'PATCH' && route.startsWith('/api/admin/orders/')) {
    const order = store.orders.find(x => x.id === decodeURIComponent(route.split('/').at(-1))); if (!order) return send(res, 404, { error: 'No encontramos el pedido.' });
    const d = await bodyJson(req); if (!['nuevo','confirmado','preparando','en_camino','entregado','cancelado'].includes(d.status)) return send(res, 400, { error: 'Estado de pedido no válido.' });
    order.status = d.status; order.updatedAt = new Date().toISOString(); await saveStore(store); return send(res, 200, { order });
  }
  if (req.method === 'POST' && route === '/api/orders') {
    const data = await bodyJson(req); const name = clean(data.customer?.name, 100); const phone = clean(data.customer?.phone, 30); const address = clean(data.customer?.address, 240);
    if (!name || !phone || !address || !Array.isArray(data.items) || !data.items.length) return send(res, 400, { error: 'Completa nombre, celular, dirección y al menos un producto.' });
    const whatsapp = String(store.settings.whatsapp || '').replace(/\D/g, '');
    if (!whatsapp) return send(res, 409, { error: 'El restaurante aún debe configurar su número de WhatsApp en el CMS antes de recibir pedidos.' });
    const items = [];
    for (const line of data.items.slice(0, 40)) {
      const product = store.products.find(p => p.id === String(line.productId) && p.active);
      if (!product) return send(res, 400, { error: 'Uno de los productos del carrito ya no está disponible. Actualiza tu pedido.' });
      if (product.isExample) return send(res, 409, { error: 'Este producto y su precio son solo de muestra. VESTA publicará el menú oficial pronto.' });
      const quantity = Math.max(1, Math.min(30, Math.floor(Number(line.quantity) || 1)));
      items.push({ productId: product.id, name: product.name, priceCop: product.priceCop, quantity, note: clean(line.note, 180) });
    }
    const subtotalCop = items.reduce((sum, x) => sum + x.priceCop * x.quantity, 0);
    const minimum = store.settings.minimumOrderCop;
    if (minimum && subtotalCop < minimum) return send(res, 400, { error: `El pedido mínimo es ${money(minimum)}.` });
    const order = { id: `V-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), status: 'nuevo', customer: { name, phone, address, neighborhood: clean(data.customer?.neighborhood, 100), note: clean(data.customer?.note, 500) }, items, subtotalCop, deliveryFeeCop: store.settings.deliveryFeeCop, totalCop: store.settings.deliveryFeeCop == null ? null : subtotalCop + store.settings.deliveryFeeCop };
    store.orders.push(order); await saveStore(store);
    const lines = items.map(x => `• ${x.quantity} × ${x.name} — ${money(x.priceCop * x.quantity)}${x.note ? ` (${x.note})` : ''}`);
    const message = [`Hola, quiero hacer este pedido en VESTA:`, '', ...lines, '', `Subtotal: ${money(subtotalCop)}`, `Domicilio: ${order.deliveryFeeCop == null ? 'por confirmar' : money(order.deliveryFeeCop)}`, `Total: ${order.totalCop == null ? 'por confirmar' : money(order.totalCop)}`, '', `Nombre: ${name}`, `Celular: ${phone}`, `Dirección: ${address}${order.customer.neighborhood ? `, ${order.customer.neighborhood}` : ''}`, order.customer.note ? `Observaciones: ${order.customer.note}` : '', '', `Referencia: ${order.id}`].filter(Boolean).join('\n');
    return send(res, 201, { orderId: order.id, whatsappUrl: `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` });
  }
  return send(res, 404, { error: 'No encontramos esta ruta.' });
}

function slug(value) { return clean(value, 80).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id(); }
function normalizeProduct(d) {
  return { id: d.id || id(), name: clean(d.name, 100), categoryId: clean(d.categoryId, 80), description: clean(d.description, 400), image: clean(d.image, 500), priceCop: Math.round(Number(d.priceCop)), active: d.active !== false, featured: d.featured === true, order: Number(d.order) || 999 };
}
function money(value) { return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(value) || 0); }

http.createServer(handle).listen(PORT, () => console.log(`VESTA listo en http://localhost:${PORT}`));

