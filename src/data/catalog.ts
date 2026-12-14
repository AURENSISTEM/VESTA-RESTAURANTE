
const pizzaTradicional="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=85"; const pizzaEspecial="https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=1200&q=85"; const pizzaAutor="https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=1200&q=85"; const bebidas="https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=1200&q=85"; const adiciones="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=85";

export type CategoryId = "tradicionales" | "especiales" | "autor" | "bebidas" | "adiciones";

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  image: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  category: CategoryId;
  name: string;
  description: string;
  ingredients: string;
  image: string;
  imageAlt: string;
  variants: ProductVariant[];
  featured?: boolean;
}

export const CATEGORIES: Category[] = [
  {
    id: "tradicionales",
    name: "Pizzas tradicionales",
    shortName: "Tradicionales",
    description: "Sabores conocidos, masa artesanal y el gusto de compartir.",
    image: pizzaTradicional,
  },
  {
    id: "especiales",
    name: "Pizzas especiales",
    shortName: "Especiales",
    description: "Combinaciones generosas inspiradas en nuestra despensa.",
    image: pizzaEspecial,
  },
  {
    id: "autor",
    name: "Pizzas de autor",
    shortName: "De autor",
    description: "Encuentros inesperados entre ingredientes y naturaleza.",
    image: pizzaAutor,
  },
  {
    id: "bebidas",
    name: "Bebidas",
    shortName: "Bebidas",
    description: "Frescura botánica para acompañar cada momento.",
    image: bebidas,
  },
  {
    id: "adiciones",
    name: "Adiciones",
    shortName: "Adiciones",
    description: "Pequeños detalles para hacer tu pizza todavía tuya.",
    image: adiciones,
  },
];

const pizzaVariants = (personal: number, mediana: number, familiar: number): ProductVariant[] => [
  { id: "personal", name: "Personal · ejemplo", price: personal },
  { id: "mediana", name: "Mediana · ejemplo", price: mediana },
  { id: "familiar", name: "Familiar · ejemplo", price: familiar },
];

// CATÁLOGO DE DEMOSTRACIÓN. Editar aquí nombres, descripciones, variantes y precios.
// Ningún producto o precio representa todavía la oferta comercial definitiva.
export const PRODUCTS: Product[] = [
  {
    id: "pizza-margherita",
    slug: "margherita-de-la-casa",
    category: "tradicionales",
    name: "Margherita de la casa",
    description: "Tomate, mozzarella y albahaca sobre una masa de borde ligero.",
    ingredients: "Salsa de tomate, mozzarella, albahaca fresca y aceite de oliva.",
    image: pizzaTradicional,
    imageAlt: "Pizza artesanal con tomate, mozzarella y albahaca",
    variants: pizzaVariants(22000, 28000, 39000),
    featured: true,
  },
  {
    id: "pizza-huerta",
    slug: "huerta",
    category: "tradicionales",
    name: "Huerta",
    description: "Vegetales asados, queso y hierbas en una combinación luminosa.",
    ingredients: "Tomate, mozzarella, pimentón, zucchini, cebolla y orégano.",
    image: pizzaTradicional,
    imageAlt: "Pizza artesanal tradicional con vegetales",
    variants: pizzaVariants(24000, 31000, 42000),
  },
  {
    id: "pizza-bosque",
    slug: "bosque",
    category: "especiales",
    name: "Bosque",
    description: "Champiñones, cebolla caramelizada y un final de hierbas frescas.",
    ingredients: "Mozzarella, champiñones, cebolla caramelizada, tomillo y aceite de oliva.",
    image: pizzaEspecial,
    imageAlt: "Pizza especial con champiñones y cebolla caramelizada",
    variants: pizzaVariants(27000, 36000, 48000),
    featured: true,
  },
  {
    id: "pizza-terracota",
    slug: "terracota",
    category: "especiales",
    name: "Terracota",
    description: "Una propuesta cálida con ingredientes asados y queso fundido.",
    ingredients: "Tomate asado, mozzarella, pimentón, cebolla morada y especias suaves.",
    image: pizzaEspecial,
    imageAlt: "Pizza especial artesanal con ingredientes asados",
    variants: pizzaVariants(26000, 35000, 46000),
  },
  {
    id: "pizza-pera-miel",
    slug: "pera-y-miel",
    category: "autor",
    name: "Pera, queso y miel",
    description: "Pera asada, queso suave y miel dorada: dulce, salado y delicado.",
    ingredients: "Crema suave, mozzarella, pera asada, queso azul opcional, miel y romero.",
    image: pizzaAutor,
    imageAlt: "Pizza de autor con pera, queso y miel",
    variants: pizzaVariants(29000, 39000, 51000),
    featured: true,
  },
  {
    id: "pizza-brasa",
    slug: "brasa-botanica",
    category: "autor",
    name: "Brasa botánica",
    description: "Notas ahumadas, vegetales de temporada y aceite aromático.",
    ingredients: "Base de tomate ahumado, mozzarella, vegetales de temporada y aceite de romero.",
    image: pizzaAutor,
    imageAlt: "Pizza de autor con vegetales y hierbas",
    variants: pizzaVariants(28000, 38000, 50000),
  },
  {
    id: "bebida-limonada",
    slug: "limonada-botanica",
    category: "bebidas",
    name: "Limonada botánica",
    description: "Cítricos y hierbas frescas en una bebida de ejemplo.",
    ingredients: "Limón, hierbas aromáticas, agua y endulzante por definir.",
    image: bebidas,
    imageAlt: "Bebida cítrica con hierbas frescas",
    variants: [{ id: "vaso", name: "Vaso · ejemplo", price: 9000 }],
  },
  {
    id: "bebida-frutos",
    slug: "soda-frutos-rojos",
    category: "bebidas",
    name: "Soda de frutos rojos",
    description: "Burbujas, frutos rojos y un toque botánico.",
    ingredients: "Agua carbonatada, frutos rojos y hierbas frescas.",
    image: bebidas,
    imageAlt: "Bebida de frutos rojos con hielo y hierbas",
    variants: [{ id: "vaso", name: "Vaso · ejemplo", price: 10000 }],
  },
  {
    id: "adicion-queso",
    slug: "queso-adicional",
    category: "adiciones",
    name: "Queso adicional",
    description: "Una porción extra para personalizar tu pizza.",
    ingredients: "Mezcla de quesos por definir.",
    image: adiciones,
    imageAlt: "Ingredientes para adicionar a una pizza",
    variants: [{ id: "porcion", name: "Porción · ejemplo", price: 6000 }],
  },
  {
    id: "adicion-champinones",
    slug: "champinones-asados",
    category: "adiciones",
    name: "Champiñones asados",
    description: "Porción de champiñones asados con hierbas.",
    ingredients: "Champiñones, aceite de oliva y hierbas.",
    image: adiciones,
    imageAlt: "Champiñones y hierbas para adicionar",
    variants: [{ id: "porcion", name: "Porción · ejemplo", price: 7000 }],
  },
];

export function getProductBySlug(slug: string) {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function getProductById(id: string) {
  return PRODUCTS.find((product) => product.id === id);
}

export function getCategory(id: string) {
  return CATEGORIES.find((category) => category.id === id);
}
