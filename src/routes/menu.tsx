import { createFileRoute } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
import { z } from "zod";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { PageIntro } from "@/components/vesta/page-intro";
import { ProductCard } from "@/components/vesta/product-card";
import { CATEGORIES, PRODUCTS, type CategoryId } from "@/data/catalog";
import { DEMO_NOTICE } from "@/config/vesta";
import { vestaMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

const menuSearchSchema = z.object({
  categoria: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/menu")({
  validateSearch: menuSearchSchema,
  head: () => ({
    meta: vestaMeta(
      "Menú de demostración · VESTA RESTAURANTE",
      "Explora la carta provisional de VESTA: pizzas tradicionales, especiales, de autor, bebidas y adiciones.",
    ),
  }),
  component: MenuPage,
});

function MenuPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const activeCategory = search.categoria ?? "todas";
  const query = (search.q ?? "").trim().toLocaleLowerCase("es");

  const filteredProducts = PRODUCTS.filter((product) => {
    const inCategory = activeCategory === "todas" || product.category === activeCategory;
    const inSearch =
      !query ||
      `${product.name} ${product.description} ${product.ingredients}`.toLocaleLowerCase("es").includes(query);
    return inCategory && inSearch;
  });

  const selectCategory = (category: string) => {
    void navigate({
      search: (previous) => ({ ...previous, categoria: category === "todas" ? undefined : category }),
    });
  };

  return (
    <main>
      <PageIntro
        eyebrow="La carta · Versión provisional"
        title="Un sabor para cada forma de ser"
        description="Explora esta propuesta de demostración. Los productos, tamaños y precios deberán ser confirmados antes del lanzamiento comercial."
      />
      <section className="px-5 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <DemoNotice>{DEMO_NOTICE}</DemoNotice>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_22rem] lg:items-center">
            <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Filtrar por categoría">
              <Button
                type="button"
                variant={activeCategory === "todas" ? "default" : "outline"}
                size="sm"
                className="shrink-0"
                aria-pressed={activeCategory === "todas"}
                onClick={() => selectCategory("todas")}
              >
                Todo el menú
              </Button>
              {CATEGORIES.map((category) => (
                <Button
                  key={category.id}
                  type="button"
                  variant={activeCategory === category.id ? "default" : "outline"}
                  size="sm"
                  className="shrink-0"
                  aria-pressed={activeCategory === category.id}
                  onClick={() => selectCategory(category.id)}
                >
                  {category.shortName}
                </Button>
              ))}
            </div>
            <div>
              <label htmlFor="menu-search" className="sr-only">Buscar en el menú</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="menu-search"
                  type="search"
                  value={search.q ?? ""}
                  maxLength={80}
                  onChange={(event) =>
                    void navigate({
                      replace: true,
                      search: (previous) => ({ ...previous, q: event.target.value || undefined }),
                    })
                  }
                  placeholder="Buscar pizza, ingrediente o bebida"
                  className="h-12 rounded-full border-night/20 bg-card pl-11 pr-4 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold text-night">
              {CATEGORIES.find((category) => category.id === activeCategory)?.name ?? "Todo el menú"}
            </h2>
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {filteredProducts.length} {filteredProducts.length === 1 ? "producto" : "productos"}
            </p>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-night/25 px-6 py-20 text-center">
              <SearchX className="mx-auto size-8 text-terracotta" aria-hidden="true" />
              <h3 className="mt-4 font-display text-3xl font-semibold text-night">No encontramos ese sabor</h3>
              <p className="mt-2 text-sm text-muted-foreground">Prueba otra palabra o vuelve a ver toda la carta.</p>
              <Button
                type="button"
                variant="outline"
                className="mt-6"
                onClick={() => void navigate({ search: {} })}
              >
                Limpiar filtros
              </Button>
            </div>
          )}

          <div className="mt-12 grid gap-4 sm:grid-cols-5">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => selectCategory(category.id)}
                className={cn(
                  "rounded-lg border px-4 py-4 text-left transition hover:border-botanical",
                  activeCategory === category.id ? "border-botanical bg-botanical/10" : "border-night/10 bg-card",
                )}
              >
                <span className="block font-display text-xl font-semibold text-night">{category.shortName}</span>
                <span className="mt-1 block text-[0.65rem] leading-4 text-muted-foreground">{category.description}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
