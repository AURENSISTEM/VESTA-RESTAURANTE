import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clipboard, Instagram, Leaf, MessageCircle, QrCode } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { VESTA_CONFIG } from "@/config/vesta";
import { getWhatsAppOrderUrl } from "@/lib/orders/order";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/gracias")({
  head: () => ({
    meta: vestaMeta(
      "Gracias por tu momento · VESTA RESTAURANTE",
      "Gracias por permitirnos ser parte de tu momento. Descubre la promoción ilustrativa de VESTA y cómo solicitar su cupón.",
    ),
  }),
  component: ThanksPage,
});

const COUPON_REQUEST =
  "Hola, VESTA. Quiero consultar la promoción ilustrativa de la experiencia QR. Entiendo que sus términos, vigencia y disponibilidad deben ser confirmados.";

function ThanksPage() {
  const [copied, setCopied] = useState(false);
  const couponUrl = getWhatsAppOrderUrl(COUPON_REQUEST);

  const copyRequest = async () => {
    try {
      await navigator.clipboard.writeText(COUPON_REQUEST);
      setCopied(true);
      toast.success("Solicitud copiada", { description: "No se ha enviado ningún mensaje." });
    } catch {
      toast.error("No pudimos copiar automáticamente", { description: COUPON_REQUEST });
    }
  };

  return (
    <main>
      <section className="relative overflow-hidden bg-night px-5 py-16 text-ivory sm:px-8 sm:py-24">
        <Leaf className="absolute -right-10 -top-10 size-64 text-botanical/20 sm:size-96" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl text-center">
          <QrCode className="mx-auto size-9 text-champagne" aria-hidden="true" />
          <p className="mt-5 text-[0.65rem] font-bold uppercase tracking-[0.25em] text-champagne">Una mesa también es un encuentro</p>
          <h1 className="mx-auto mt-6 max-w-3xl font-display text-5xl font-medium leading-[0.95] sm:text-7xl">
            Gracias por permitirnos ser parte de <span className="italic text-champagne">tu momento</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-ivory/70 sm:text-base">
            Nos alegra acompañarte. Esta experiencia QR es una invitación de ejemplo para volver a compartir con VESTA.
          </p>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <DemoNotice>{VESTA_CONFIG.promotion.terms}</DemoNotice>
          <div className="mt-8 overflow-hidden rounded-2xl bg-botanical text-ivory shadow-lift">
            <div className="grid items-center gap-6 p-7 sm:p-10 md:grid-cols-[auto_1fr] md:gap-10">
              <p className="font-display text-8xl font-medium leading-none text-champagne sm:text-9xl">{VESTA_CONFIG.promotion.discount}</p>
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-champagne">Promoción ilustrativa · Próxima compra</p>
                <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Un motivo para volver</h2>
                <p className="mt-4 text-sm leading-7 text-ivory/75">{VESTA_CONFIG.promotion.description}</p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { number: "01", title: "Comparte tu momento", text: "Publica tu experiencia y menciona a VESTA en Instagram cuando la cuenta oficial esté configurada." },
              { number: "02", title: "Guarda la publicación", text: "Ten a la mano la publicación o captura para compartirla con VESTA. La web no la valida automáticamente." },
              { number: "03", title: "Solicita tu cupón", text: "Escríbenos por WhatsApp. El equipo deberá confirmar condiciones, vigencia y disponibilidad antes de aplicar cualquier beneficio." },
            ].map((step) => (
              <article key={step.number} className="border-t border-champagne pt-5">
                <span className="font-display text-3xl italic text-terracotta">{step.number}</span>
                <h3 className="mt-3 font-display text-3xl font-semibold text-night">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.text}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {VESTA_CONFIG.instagramUrl ? (
              <Button asChild variant="secondary" size="lg">
                <a href={VESTA_CONFIG.instagramUrl} target="_blank" rel="noreferrer">
                  <Instagram aria-hidden="true" /> Visitar Instagram
                </a>
              </Button>
            ) : (
              <span className="inline-flex min-h-12 items-center gap-2 rounded-full border border-night/20 px-6 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground" aria-disabled="true">
                <Instagram className="size-4" aria-hidden="true" /> Instagram pendiente
              </span>
            )}
            {couponUrl ? (
              <Button asChild variant="terracotta" size="lg">
                <a href={couponUrl} target="_blank" rel="noreferrer">
                  <MessageCircle aria-hidden="true" /> Consultar por WhatsApp
                </a>
              </Button>
            ) : (
              <Button type="button" variant="terracotta" size="lg" onClick={copyRequest}>
                {copied ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
                {copied ? "Solicitud copiada" : "Copiar solicitud de cupón"}
              </Button>
            )}
          </div>
          {!couponUrl && <p className="mt-4 text-center text-xs text-muted-foreground">WhatsApp de VESTA pendiente de configurar. Ningún mensaje ha sido enviado.</p>}
        </div>
      </section>

      <section className="border-t border-night/10 bg-card px-5 py-14 text-center sm:px-8">
        <h2 className="font-display text-4xl font-semibold text-night sm:text-5xl">Mientras tanto, sigue saboreando</h2>
        <Button asChild variant="outline" size="lg" className="mt-6">
          <Link to="/menu">Volver al menú <ArrowRight aria-hidden="true" /></Link>
        </Button>
      </section>
    </main>
  );
}
