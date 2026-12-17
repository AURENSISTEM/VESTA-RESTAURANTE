import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = path.join(root, 'content');
async function json(file, fallback = null) {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { return fallback; }
}
async function collection(name) {
  const folder = path.join(content, name);
  let files = [];
  try { files = (await readdir(folder)).filter(file => file.endsWith('.json')).sort(); } catch {}
  const rows = [];
  for (const file of files) {
    const data = await json(path.join(folder, file));
    if (!data) continue;
    const id = path.basename(file, '.json');
    const entry = { ...data, id, active: data.active !== false, order: Number(data.order) || 999 };
    if (name === 'products') {
      const details = data.productDetails && typeof data.productDetails === 'object' ? data.productDetails : null;
      if (details) {
        const productType = String(details.tipo || details._block || '');
        Object.assign(entry, details);
        entry.productType = productType;
        entry.categoryId = path.basename(String(details.categoryId || ''), '.json');
        if (productType === 'pizza') entry.priceCop = Number(details.price30Cop) || 0;
        delete entry.productDetails;
        delete entry.tipo;
        delete entry._block;
      } else {
        entry.categoryId = path.basename(String(data.categoryId || ''), '.json');
      }
    }
    rows.push(entry);
  }
  return rows;
}
const [settings, categories, products, pages, deliveryAreas] = await Promise.all([
  json(path.join(content, 'settings.json'), {}), collection('categories'), collection('products'), collection('pages'), collection('delivery-areas')
]);
const store = {
  settings,
  categories: categories.filter(row => row.active).sort((a,b) => a.order-b.order),
  products: products.filter(row => row.active).sort((a,b) => a.order-b.order),
  deliveryAreas: deliveryAreas.filter(row => row.active).sort((a,b) => a.order-b.order),
  pages: pages.filter(row => row.active).sort((a,b) => a.order-b.order)
};
const out = path.join(root, 'public');
await mkdir(out, { recursive: true });
await writeFile(path.join(out, 'store.json'), JSON.stringify(store, null, 2) + '\n', 'utf8');
console.log(`Static preview prepared: ${store.categories.length} categories, ${store.products.length} products.`);

