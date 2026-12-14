import catalogContent from "./catalog.json";

export type CategoryId = "tradicionales" | "especiales" | "autor" | "bebidas" | "adiciones";

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  image: string;
}
export interface ProductVariant { id: string; name: string; price: number; }
export interface Product {
  id: string; slug: string; category: CategoryId; name: string; description: string;
  ingredients: string; image: string; imageAlt: string; variants: ProductVariant[];
  featured?: boolean; published?: boolean;
}
export const CATEGORIES = catalogContent.categories as Category[];
export const PRODUCTS = (catalogContent.products as Product[]).filter((product) => product.published !== false);
export function getProductBySlug(slug: string) { return PRODUCTS.find((product) => product.slug === slug); }
export function getProductById(id: string) { return PRODUCTS.find((product) => product.id === id); }
export function getCategory(id: string) { return CATEGORIES.find((category) => category.id === id); }
