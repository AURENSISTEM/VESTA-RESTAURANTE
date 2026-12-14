import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, MoveUpRight, Sparkles } from "lucide-react";

const heroPizza = "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=2000&q=90";
const conceptImage = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=85";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { ProductCard } from "@/components/vesta/product-card";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { DEMO_NOTICE, VESTA_CONFIG } from "@/config/vesta";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: vestaMeta(
      "VESTA RESTAURANTE · El placer de ser",
      "Descubre VESTA: pizzas artesanales, inspiración botánica y domicilios para convertir lo cotidiano en un momento especial.",
    ),
  }),
  component: HomePage,
});

function HomePage() {
  const featured = PRODUCTS.filter((product) => product.featured).slice(0, 3);

  return (
    <main>
      <section className="relative isolate flex min-h-[78svh] items-center overflow-hidden bg-night">
        <img
          src={heroPizza}
          alt="Pizza artesanal VESTA con albahaca, en una mesa rodeada de vegetación"
          className="absolute inset-0 -z-20 size-full object-cover object-[68%_center]"
          fetchPriority="high"
        />
        <div className="hero-shade absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="animate-reveal max-w-xl text-ivory">
            <div className="mb-6 flex items-center gap-3 text-[0.6rem] font-semibold uppercase tracking-[0.25em] text-champagne sm:text-[0.68rem]">
              <span className="h-px w-9 bg-champagne" />
              Gastronomía · Naturaleza · Experiencias
            </div>
            <h1 className="font-display text-[3.65rem] font-medium leading-[0.86] tracking-[-0.035em] sm:text-7xl lg:text-[6.4rem]">
              EL PLACER
              <span className="mt-2 block italic text-champagne">DE SER</span>
            </h1>
            <p className="mt-7 max-w-md text-sm leading-7 text-ivory/80 sm:text-base">
              Una pausa que se saborea. Pizza artesanal, detalles botánicos y la calidez de un momento que empieza en tu casa.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="terracotta" size="lg">
                <Link to="/menu">
                  Ver menú <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline-light" size="lg">
                <Link to="/nosotros">Conocer VESTA</Link>
              </Button>
            </div>
            <p className="mt-7 text-[0.62rem] uppercase tracking-[0.14em] text-ivory/50">
              Fotografía y carta provisionales · Versión de demostración
            </p>
          </div>
        </div>
        <div className="absolute bottom-6 right-6 hidden items-center gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ivory/65 lg:flex">
          <Leaf className="size-4 text-champagne" aria-hidden="true" /> Hecho para habitar el momento
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24" aria-labelledby="categories-title">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-terracotta">Una mesa, muchas formas</p>
              <h2 id="categories-title" className="mt-3 font-display text-5xl font-medium leading-none text-night sm:text-6xl">
                Elige tu momento
              </h2>
            </div>
            <Link to="/menu" className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-botanical">
              Explorar toda la carta <MoveUpRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORIES.map((category, index) => (
              <Link
                key={category.id}
                to="/menu"
                search={{ categoria: category.id }}
                className={`image-warmth group relative min-h-44 overflow-hidden rounded-xl ${index === 0 ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <img
                  src={category.image}
                  alt=""
                  className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-night/45 transition group-hover:bg-night/35" />
                <div className="relative flex h-full min-h-44 flex-col justify-end p-4 text-ivory">
                  <span className="font-display text-2xl font-semibold leading-none">{category.shortName}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-champagne">
                    Descubrir <ArrowRight className="size-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-night/10 bg-card px-5 py-16 sm:px-8 sm:py-24" aria-labelledby="featured-title">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-terracotta">De nuestra cocina</p>
            <h2 id="featured-title" className="mt-3 font-display text-5xl font-medium leading-none text-night sm:text-6xl">
              Para compartir. O no.
            </h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              Una selección de ejemplo para imaginar la experiencia VESTA.
            </p>
          </div>
          <DemoNotice className="mx-auto mt-7 max-w-3xl">{DEMO_NOTICE}</DemoNotice>
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-9 text-center">
            <Button asChild variant="outline" size="lg">
              <Link to="/menu">Ver todos los productos</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="overflow-hidden px-5 py-16 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <div className="image-warmth relative aspect-[4/3] overflow-hidden rounded-xl shadow-lift">
              <img
                src={conceptImage}
                alt="Mesa cálida con cerámica artesanal y abundante vegetación"
                className="size-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-5 -right-2 rounded-lg bg-champagne px-5 py-4 text-night shadow-soft sm:-right-6">
              <Leaf className="mb-2 size-5 text-botanical" aria-hidden="true" />
              <p className="font-display text-2xl font-semibold italic">Naturalmente VESTA</p>
            </div>
          </div>
          <div className="pt-4 lg:pt-0">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-terracotta">Nuestro concepto</p>
            <h2 className="mt-4 font-display text-5xl font-medium leading-[0.95] text-night sm:text-6xl">
              Lo cotidiano también puede ser <span className="italic text-botanical">extraordinario.</span>
            </h2>
            <p className="mt-6 text-sm leading-7 text-muted-foreground sm:text-base">
              VESTA nace de un deseo sencillo: hacer espacio para el placer. Combinamos gastronomía, naturaleza y experiencias en una marca cálida, elegante y cercana.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Comenzamos con domicilios. Soñamos con una mesa física donde la vegetación, los aromas y las conversaciones crezcan juntas.
            </p>
            <Button asChild variant="secondary" size="lg" className="mt-7">
              <Link to="/nosotros">Conocer nuestra historia</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl bg-botanical px-6 py-12 text-ivory sm:px-12 sm:py-16">
          <Sparkles className="absolute right-8 top-8 size-20 text-champagne/20 sm:size-32" aria-hidden="true" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-champagne">Promoción ilustrativa · Editable</p>
              <h2 className="mt-4 font-display text-5xl font-medium leading-none sm:text-6xl">
                {VESTA_CONFIG.promotion.discount} para volver a tu momento
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-ivory/75">{VESTA_CONFIG.promotion.description}</p>
              <p className="mt-3 text-xs leading-5 text-ivory/55">Términos y vigencia pendientes de aprobación comercial.</p>
            </div>
            <Button asChild variant="champagne" size="lg">
              <Link to="/promociones">Conocer la promoción</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-night/10 px-5 py-16 text-center sm:px-8 sm:py-24">
        <Leaf className="mx-auto size-7 text-botanical" aria-hidden="true" />
        <h2 className="mx-auto mt-5 max-w-3xl font-display text-5xl font-medium leading-[0.95] text-night sm:text-7xl">
          Tu próximo momento empieza con un <span className="italic text-terracotta">sí.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-muted-foreground">
          Explora la carta de demostración y prepara tu pedido. VESTA confirmará disponibilidad, precios y domicilio antes de aceptarlo.
        </p>
        <Button asChild variant="terracotta" size="lg" className="mt-8">
          <Link to="/menu">Ordenar ahora</Link>
        </Button>
      </section>
    </main>
  );
}
