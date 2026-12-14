import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Instagram, Leaf } from "lucide-react";

import { BrandMark } from "@/components/vesta/brand-mark";
import { VESTA_CONFIG } from "@/config/vesta";

const footerLinks = [
  { to: "/menu", label: "Explorar el menú" },
  { to: "/nosotros", label: "Nuestro concepto" },
  { to: "/promociones", label: "Promociones" },
  { to: "/gracias", label: "Experiencia QR" },
  { to: "/contacto", label: "Contacto" },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-night px-5 pb-8 pt-16 text-ivory sm:px-8 sm:pt-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-ivory/15 pb-12 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr]">
          <div>
            <BrandMark inverse />
            <p className="mt-6 max-w-sm font-display text-3xl italic leading-tight text-champagne">
              {VESTA_CONFIG.tagline}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-6 text-ivory/60">
              Gastronomía, naturaleza y experiencias para habitar el momento.
            </p>
          </div>
          <div>
            <h2 className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-champagne">Descubre VESTA</h2>
            <ul className="mt-5 space-y-3">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-2 text-sm text-ivory/75 transition hover:text-ivory"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-champagne">Hablemos pronto</h2>
            <p className="mt-5 text-sm leading-6 text-ivory/65">
              Pedidos por WhatsApp: +57 315 504 4506 · Cobertura: Mesa de los Santos y Los Santos, Santander. Horarios editables desde el CMS.
            </p>
            {VESTA_CONFIG.instagramUrl ? (
              <a
                href={VESTA_CONFIG.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ivory hover:text-champagne"
              >
                <Instagram className="size-4" aria-hidden="true" /> Instagram
              </a>
            ) : (
              <span className="mt-5 inline-flex items-center gap-2 text-sm text-ivory/50" aria-disabled="true">
                <Instagram className="size-4" aria-hidden="true" /> Instagram pendiente de configurar
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-4 pt-7 text-[0.65rem] leading-5 text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 VESTA RESTAURANTE · EL PLACER DE SER.</p>
          <p className="inline-flex items-center gap-2">
            <Leaf className="size-3.5 text-botanical" aria-hidden="true" /> Gastronomía · Naturaleza · Experiencias
          </p>
        </div>
      </div>
    </footer>
  );
}
