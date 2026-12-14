import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { getCategory, type Product } from "@/data/catalog";
import { formatCOP } from "@/config/vesta";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const firstVariant = product.variants[0];
  const category = getCategory(product.category);

  if (!firstVariant) return null;

  const handleAdd = () => {
    addItem(product.id, firstVariant.id);
    toast.success(`${product.name} se agregó al carrito`, {
      description: `${firstVariant.name} · ${formatCOP(firstVariant.price)}`,
    });
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-night/10 bg-card shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-lift">
      <Link
        to="/producto/$slug"
        params={{ slug: product.slug }}
        className="image-warmth relative block aspect-[4/3] overflow-hidden"
        aria-label={`Ver ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.imageAlt}
          className="size-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-4 top-4 z-10 rounded-full bg-ivory/95 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-night">
          {category?.shortName}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Link
          to="/producto/$slug"
          params={{ slug: product.slug }}
          className="flex items-start justify-between gap-3"
        >
          <h3 className="font-display text-3xl font-semibold leading-none text-night">{product.name}</h3>
          <ArrowUpRight className="mt-1 size-4 shrink-0 text-terracotta transition group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{product.description}</p>
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-night/10 pt-4">
          <div>
            <span className="block text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Desde · ejemplo
            </span>
            <span className="mt-1 block text-sm font-bold text-night">{formatCOP(firstVariant.price)}</span>
          </div>
          <Button type="button" variant="terracotta" size="sm" onClick={handleAdd}>
            <Plus aria-hidden="true" />
            Agregar
          </Button>
        </div>
      </div>
    </article>
  );
}
