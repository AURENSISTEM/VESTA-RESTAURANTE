import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock3, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { PageIntro } from "@/components/vesta/page-intro";
import { VESTA_CONFIG } from "@/config/vesta";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: vestaMeta(
      "Contacto · VESTA RESTAURANTE",
      "Canales de contacto de VESTA RESTAURANTE. Teléfono, WhatsApp, horarios y cobertura pendientes de confirmación.",
    ),
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Contacto"
        title="Estamos preparando el encuentro"
        description="Los canales oficiales y la información operativa se publicarán cuando sean confirmados por VESTA."
      />
      <section className="px-5 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <DemoNotice>
            Esta versión no está lista para operar comercialmente. No se han configurado teléfono, WhatsApp, correo, dirección, horarios ni zonas de cobertura.
          </DemoNotice>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Phone, title: "Teléfono", text: VESTA_CONFIG.contact.phone ?? "Pendiente de confirmar" },
              { icon: MessageCircle, title: "WhatsApp", text: VESTA_CONFIG.whatsappNumber ? "Canal configurado" : "Pendiente de configurar" },
              { icon: Clock3, title: "Horarios", text: VESTA_CONFIG.contact.schedule ?? "Pendientes de confirmar" },
              { icon: MapPin, title: "Cobertura", text: VESTA_CONFIG.contact.coverage ?? "Zonas pendientes de confirmar" },
            ].map((item) => (
              <article key={item.title} className="rounded-xl border border-night/10 bg-card p-6 shadow-soft">
                <item.icon className="size-6 text-terracotta" aria-hidden="true" />
                <h2 className="mt-5 font-display text-3xl font-semibold text-night">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 grid overflow-hidden rounded-2xl bg-night text-ivory shadow-lift lg:grid-cols-2">
            <div className="p-7 sm:p-12">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-champagne">Domicilios VESTA</p>
              <h2 className="mt-4 font-display text-5xl font-medium leading-none sm:text-6xl">Tu pedido empezará aquí</h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-ivory/65">
                Mientras se confirman los canales oficiales, puedes explorar el catálogo de demostración y preparar un resumen para copiar. El sitio no envía pedidos automáticamente.
              </p>
              <Button asChild variant="terracotta" size="lg" className="mt-7"><Link to="/menu">Explorar el menú</Link></Button>
            </div>
            <div className="border-t border-ivory/15 p-7 sm:p-12 lg:border-l lg:border-t-0">
              <h3 className="font-display text-3xl font-semibold">Antes del lanzamiento</h3>
              <ul className="mt-5 space-y-4 text-sm leading-6 text-ivory/65">
                <li>· Confirmar carta, ingredientes, tamaños y precios.</li>
                <li>· Definir cobertura, tarifa de domicilio y tiempos de entrega.</li>
                <li>· Configurar WhatsApp e Instagram oficiales.</li>
                <li>· Aprobar promociones, términos y condiciones.</li>
                <li>· Incorporar los archivos maestros del logo y fotografía propia.</li>
              </ul>
              <div className="mt-7 border-t border-ivory/15 pt-5 text-xs text-ivory/50">
                {VESTA_CONFIG.instagramUrl ? (
                  <a href={VESTA_CONFIG.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-champagne"><Instagram className="size-4" aria-hidden="true" /> Instagram</a>
                ) : (
                  <span className="inline-flex items-center gap-2"><Instagram className="size-4" aria-hidden="true" /> Instagram pendiente de configurar</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
