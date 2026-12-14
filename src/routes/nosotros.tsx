import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame, Leaf, Sparkles } from "lucide-react";

import conceptImage from "@/assets/concepto-vesta.jpg";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { PageIntro } from "@/components/vesta/page-intro";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/nosotros")({
  head: () => ({
    meta: vestaMeta(
      "Nuestro concepto · VESTA RESTAURANTE",
      "Conoce el universo de VESTA: una marca gastronómica colombiana donde la naturaleza, la calidez y las experiencias se encuentran.",
    ),
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Nosotros"
        title="Ser también se saborea"
        description="VESTA es una invitación a estar presentes: frente a una pizza, alrededor de una mesa o en ese instante que no necesita ninguna ocasión especial."
      />
      <section className="px-5 py-14 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <DemoNotice>Copy editorial provisional. La historia, los atributos de preparación y el relato de origen deben validarse con la marca antes de publicarse.</DemoNotice>
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="image-warmth relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lift">
              <img src={conceptImage} alt="Mesa acogedora rodeada de vegetación, imagen conceptual provisional" className="size-full object-cover" />
            </div>
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-terracotta">Nuestro comienzo</p>
              <h2 className="mt-4 font-display text-5xl font-medium leading-[0.95] text-night sm:text-6xl">Primero, llegamos a tu casa.</h2>
              <p className="mt-6 text-sm leading-7 text-muted-foreground sm:text-base">
                VESTA comienza como un canal propio de domicilios con la intención de acercar una experiencia cálida y cuidada a la vida cotidiana.
              </p>
              <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                Más adelante, ese universo podrá crecer hacia un restaurante físico: un espacio donde la gastronomía y la vegetación abundante conviertan cada visita en una experiencia. Esta evolución es una visión de marca, no la promesa de una apertura confirmada.
              </p>
            </div>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {[
              { icon: Flame, title: "Gastronomía", text: "El placer de comer con calma, descubrir sabores y compartir algo hecho para disfrutarse." },
              { icon: Leaf, title: "Naturaleza", text: "Una identidad botánica que inspira frescura, calidez y una forma más consciente de habitar el momento." },
              { icon: Sparkles, title: "Experiencias", text: "Detalles que transforman una entrega o una futura visita en un recuerdo cercano y significativo." },
            ].map((value) => (
              <article key={value.title} className="rounded-xl border border-night/10 bg-card p-7 shadow-soft">
                <value.icon className="size-6 text-botanical" aria-hidden="true" />
                <h3 className="mt-5 font-display text-4xl font-semibold text-night">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-botanical px-5 py-16 text-center text-ivory sm:px-8 sm:py-20">
        <p className="font-display text-5xl italic text-champagne sm:text-6xl">EL PLACER DE SER</p>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-ivory/75">Tu momento puede empezar con algo sencillo: elegir qué quieres saborear hoy.</p>
        <Button asChild variant="champagne" size="lg" className="mt-7"><Link to="/menu">Explorar el menú</Link></Button>
      </section>
    </main>
  );
}
