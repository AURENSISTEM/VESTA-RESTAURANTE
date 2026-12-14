import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageIntro } from "@/components/vesta/page-intro";
import { QuantityControl } from "@/components/vesta/quantity-control";
import { useCart } from "@/context/cart-context";
import { formatCOP, VESTA_CONFIG } from "@/config/vesta";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/carrito")({
  head: () => ({
    meta: vestaMeta(
      "Tu carrito · VESTA RESTAURANTE",
      "Revisa tu selección VESTA, ajusta cantidades y añade observaciones antes de preparar tu pedido.",
    ),
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, subtotal, observations, setObservations, setQuantity, removeItem } = useCart();

  return (
    <main>
      <PageIntro
        eyebrow="Tu selección"
        title="Un momento que empieza aquí"
        description="Revisa productos, cantidades y observaciones. Todavía no se ha enviado ni confirmado ningún pedido."
      />
      <section className="px-5 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl">
          {lines.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-night/25 bg-card px-6 py-20 text-center">
              <ShoppingBag className="mx-auto size-10 text-terracotta" aria-hidden="true" />
              <h2 className="mt-5 font-display text-4xl font-semibold text-night">Tu mesa está esperando</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                Explora la carta de demostración y agrega algo para empezar.
              </p>
              <Button asChild variant="terracotta" size="lg" className="mt-7">
                <Link to="/menu">Explorar el menú</Link>
              </Button>
            </div>
          ) : (
            <div className="grid items-start gap-8 lg:grid-cols-[1fr_23rem] lg:gap-12">
              <div>
                <div className="space-y-4">
                  {lines.map((line) => (
                    <article key={`${line.product.id}-${line.variant.id}`} className="rounded-xl border border-night/10 bg-card p-4 shadow-soft sm:p-5">
                      <div className="flex gap-4 sm:gap-5">
                        <Link
                          to="/producto/$slug"
                          params={{ slug: line.product.slug }}
                          className="size-24 shrink-0 overflow-hidden rounded-lg sm:size-32"
                        >
                          <img src={line.product.image} alt={line.product.imageAlt} className="size-full object-cover" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <Link to="/producto/$slug" params={{ slug: line.product.slug }}>
                                <h2 className="font-display text-2xl font-semibold leading-none text-night sm:text-3xl">{line.product.name}</h2>
                              </Link>
                              <p className="mt-2 text-xs text-muted-foreground">{line.variant.name}</p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-9 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => removeItem(line.product.id, line.variant.id)}
                              aria-label={`Quitar ${line.product.name}`}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </div>
                          <p className="mt-3 text-sm font-bold text-night">{formatCOP(line.lineTotal)}</p>
                          <div className="mt-4">
                            <QuantityControl
                              compact
                              value={line.quantity}
                              onChange={(value) => setQuantity(line.product.id, line.variant.id, value)}
                              label={`cantidad de ${line.product.name}`}
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="mt-7">
                  <label htmlFor="cart-observations" className="text-xs font-bold uppercase tracking-[0.14em] text-night">
                    Observaciones generales
                  </label>
                  <Textarea
                    id="cart-observations"
                    value={observations}
                    maxLength={500}
                    onChange={(event) => setObservations(event.target.value)}
                    placeholder="Ejemplo: preferencias sobre los productos. No ingreses datos sensibles."
                    className="mt-3 min-h-28 rounded-lg border-night/20 bg-card text-sm"
                  />
                  <p className="mt-2 text-right text-[0.65rem] text-muted-foreground">{observations.length}/500</p>
                </div>
                <Button asChild variant="ghost" className="mt-3 px-0 normal-case tracking-normal">
                  <Link to="/menu">← Seguir explorando</Link>
                </Button>
              </div>

              <aside className="rounded-xl bg-night p-6 text-ivory shadow-lift lg:sticky lg:top-32" aria-labelledby="cart-summary-title">
                <h2 id="cart-summary-title" className="font-display text-3xl font-semibold">Resumen</h2>
                <dl className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between gap-4 border-b border-ivory/15 pb-4">
                    <dt className="text-ivory/65">Subtotal de ejemplo</dt>
                    <dd className="font-bold">{formatCOP(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-ivory/15 pb-4">
                    <dt className="text-ivory/65">Domicilio</dt>
                    <dd className="text-right text-xs font-semibold text-champagne">
                      {VESTA_CONFIG.deliveryFee === null ? "Por confirmar" : formatCOP(VESTA_CONFIG.deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <dt>Total general</dt>
                    <dd className="text-right font-display text-2xl font-semibold text-champagne">Por confirmar</dd>
                  </div>
                </dl>
                <p className="mt-4 text-xs leading-5 text-ivory/55">
                  El total final depende de la tarifa de domicilio y de la confirmación de precios y disponibilidad.
                </p>
                <Button asChild variant="terracotta" size="lg" className="mt-6 w-full">
                  <Link to="/checkout">Continuar <ArrowRight aria-hidden="true" /></Link>
                </Button>
                <p className="mt-4 text-center text-[0.62rem] leading-4 text-ivory/45">No se realizará ningún cobro en este sitio.</p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
