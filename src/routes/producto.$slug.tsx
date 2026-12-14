import { useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Leaf, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { ProductCard } from "@/components/vesta/product-card";
import { QuantityControl } from "@/components/vesta/quantity-control";
import { DEMO_NOTICE, formatCOP } from "@/config/vesta";
import { useCart } from "@/context/cart-context";
import { getCategory, getProductBySlug, PRODUCTS } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/producto/$slug")({
  loader: ({ params }) => {
    const product = getProductBySlug(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => ({
    meta: vestaMeta(
      loaderData ? `${loaderData.name} · VESTA RESTAURANTE` : "Producto no disponible · VESTA RESTAURANTE",
      loaderData?.description ?? "Este producto de demostración no está disponible.",
    ),
  }),
  component: ProductPage,
});

function ProductPage() {
  const product = Route.useLoaderData();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const selectedVariant = product.variants.find((variant) => variant.id === variantId) ?? product.variants[0];
  const category = getCategory(product.category);
  const related = PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 2);

  if (!selectedVariant) return null;

  const handleAdd = () => {
    addItem(product.id, selectedVariant.id, quantity);
    toast.success(`${quantity} × ${product.name}`, {
      description: "Tu selección se agregó al carrito.",
      action: { label: "Ver carrito", onClick: () => void navigate({ to: "/carrito" }) },
    });
  };

  return (
    <main>
      <section className="px-5 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-7xl">
          <Link to="/menu" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-botanical hover:text-terracotta">
            <ArrowLeft className="size-4" aria-hidden="true" /> Volver al menú
          </Link>
          <div className="mt-7 grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
            <div className="image-warmth relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lift lg:sticky lg:top-32">
              <img src={product.image} alt={product.imageAlt} className="size-full object-cover" />
              <span className="absolute left-5 top-5 z-10 rounded-full bg-ivory/95 px-4 py-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-night">
                {category?.name}
              </span>
            </div>
            <div className="py-2 lg:py-6">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-terracotta">Producto de demostración</p>
              <h1 className="mt-4 font-display text-5xl font-medium leading-[0.92] text-night sm:text-6xl lg:text-7xl">
                {product.name}
              </h1>
              <p className="mt-6 text-sm leading-7 text-muted-foreground sm:text-base">{product.description}</p>

              <div className="mt-7 border-y border-night/10 py-5">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-night">
                  <Leaf className="size-4 text-botanical" aria-hidden="true" /> Ingredientes de ejemplo
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{product.ingredients}</p>
              </div>

              <fieldset className="mt-7">
                <legend className="text-xs font-bold uppercase tracking-[0.14em] text-night">Elige una opción</legend>
                <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={variant.id === selectedVariant.id}
                      onClick={() => setVariantId(variant.id)}
                      className={cn(
                        "relative rounded-lg border px-4 py-4 text-left transition",
                        variant.id === selectedVariant.id
                          ? "border-botanical bg-botanical/10"
                          : "border-night/15 bg-card hover:border-botanical/60",
                      )}
                    >
                      {variant.id === selectedVariant.id && (
                        <Check className="absolute right-3 top-3 size-4 text-botanical" aria-hidden="true" />
                      )}
                      <span className="block pr-5 text-xs font-semibold text-night">{variant.name}</span>
                      <span className="mt-2 block text-sm font-bold text-terracotta">{formatCOP(variant.price)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <QuantityControl value={quantity} onChange={(value) => setQuantity(Math.max(1, value))} />
                <p className="font-display text-3xl font-semibold text-night">
                  {formatCOP(selectedVariant.price * quantity)}
                </p>
              </div>
              <Button type="button" variant="terracotta" size="lg" className="mt-6 w-full sm:w-auto" onClick={handleAdd}>
                <ShoppingBag aria-hidden="true" /> Añadir al carrito
              </Button>
              <DemoNotice className="mt-7">{DEMO_NOTICE}</DemoNotice>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-night/10 bg-card px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-display text-4xl font-semibold text-night sm:text-5xl">También podría gustarte</h2>
            <div className="mt-7 grid gap-6 md:grid-cols-2 lg:max-w-[66%]">
              {related.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
