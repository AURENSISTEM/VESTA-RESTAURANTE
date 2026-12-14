import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Instagram, MessageCircle, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { PageIntro } from "@/components/vesta/page-intro";
import { VESTA_CONFIG } from "@/config/vesta";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/promociones")({
  head: () => ({
    meta: vestaMeta(
      "Promociones ilustrativas · VESTA RESTAURANTE",
      "Conoce la promoción ilustrativa de VESTA para una próxima compra. Condiciones y vigencia pendientes de aprobación.",
    ),
  }),
  component: PromotionsPage,
});

function PromotionsPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Promociones · Contenido editable"
        title="Momentos que invitan a volver"
        description="Este espacio reúne ideas promocionales de demostración. Ninguna está activa ni aprobada comercialmente todavía."
      />
      <section className="px-5 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <DemoNotice>{VESTA_CONFIG.promotion.terms}</DemoNotice>
          <article className="mt-8 overflow-hidden rounded-2xl border border-night/10 bg-card shadow-lift">
            <div className="bg-botanical px-7 py-10 text-ivory sm:px-10 sm:py-14">
              <Sparkles className="size-7 text-champagne" aria-hidden="true" />
              <p className="mt-5 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-champagne">Promoción ilustrativa</p>
              <h2 className="mt-3 font-display text-5xl font-semibold sm:text-6xl">{VESTA_CONFIG.promotion.discount} en una próxima compra</h2>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-ivory/75">{VESTA_CONFIG.promotion.description}</p>
            </div>
            <div className="p-7 sm:p-10">
              <h3 className="font-display text-3xl font-semibold text-night">Cómo funcionaría</h3>
              <ol className="mt-6 space-y-5">
                <li className="flex gap-4 text-sm leading-7 text-muted-foreground"><span className="font-display text-2xl text-terracotta">01</span><span>Comparte tu experiencia y menciona a VESTA en Instagram, una vez la cuenta oficial esté disponible.</span></li>
                <li className="flex gap-4 text-sm leading-7 text-muted-foreground"><span className="font-display text-2xl text-terracotta">02</span><span>Solicita el cupón por WhatsApp y presenta la publicación. La validación será manual cuando el canal esté operativo.</span></li>
                <li className="flex gap-4 text-sm leading-7 text-muted-foreground"><span className="font-display text-2xl text-terracotta">03</span><span>VESTA deberá confirmar que la promoción está vigente y comunicar sus condiciones antes de cualquier compra.</span></li>
              </ol>
              <div className="mt-7 rounded-lg bg-terracotta/10 p-4 text-xs leading-6 text-night">
                No se otorga ni aplica un descuento automáticamente. No se verifican publicaciones de Instagram desde esta web. Los productos y precios mostrados también son provisionales.
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild variant="terracotta"><Link to="/gracias">Ver experiencia QR <ArrowRight aria-hidden="true" /></Link></Button>
                <Button asChild variant="outline"><Link to="/menu">Explorar menú</Link></Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-2"><Instagram className="size-4" aria-hidden="true" /> Instagram pendiente de configurar</span>
                <span className="inline-flex items-center gap-2"><MessageCircle className="size-4" aria-hidden="true" /> WhatsApp pendiente de configurar</span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
