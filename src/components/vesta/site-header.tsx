import { useEffect, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";

import { BrandMark } from "@/components/vesta/brand-mark";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { cn } from "@/lib/utils";

const NAVIGATION = [
  { label: "Inicio", to: "/" },
  { label: "Menú", to: "/menu" },
  { label: "Nosotros", to: "/nosotros" },
  { label: "Promociones", to: "/promociones" },
  { label: "Contacto", to: "/contacto" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { itemCount } = useCart();
  const router = useRouter();

  useEffect(() => {
    setOpen(false);
  }, [router.state.location.pathname]);

  return (
    <>
      <div className="bg-night px-4 py-2 text-center text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ivory/85 sm:text-[0.65rem]">
        Canal de domicilios en demostración <span className="mx-2 text-champagne">·</span> Datos por confirmar
      </div>
      <header className="sticky top-0 z-50 border-b border-night/10 bg-ivory/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.75rem] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <BrandMark compact />

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navegación principal">
            {NAVIGATION.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "text-terracotta after:scale-x-100" }}
                className="relative py-3 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-night/75 transition-colors after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-terracotta after:transition-transform hover:text-terracotta"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <Link
              to="/carrito"
              className="relative inline-flex size-11 items-center justify-center rounded-full text-night transition hover:bg-night/8"
              aria-label={`Carrito, ${itemCount} productos`}
            >
              <ShoppingBag className="size-5" aria-hidden="true" />
              {itemCount > 0 && (
                <span className="absolute right-0 top-0 flex min-w-5 items-center justify-center rounded-full bg-terracotta px-1 py-0.5 text-[0.6rem] font-bold leading-none text-terracotta-foreground">
                  {itemCount}
                </span>
              )}
            </Link>
            <Button asChild variant="terracotta" size="sm" className="hidden sm:inline-flex">
              <Link to="/menu">Ordenar ahora</Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </div>
        </div>

        <nav
          id="mobile-navigation"
          aria-label="Navegación móvil"
          className={cn(
            "absolute inset-x-0 top-full border-b border-night/10 bg-ivory px-5 py-5 shadow-lift lg:hidden",
            open ? "block" : "hidden",
          )}
        >
          <div className="mx-auto flex max-w-7xl flex-col">
            {NAVIGATION.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "text-terracotta" }}
                className="border-b border-night/10 py-4 font-display text-3xl font-semibold text-night"
              >
                {item.label}
              </Link>
            ))}
            <Button asChild variant="terracotta" size="lg" className="mt-5 w-full">
              <Link to="/menu">Ordenar ahora</Link>
            </Button>
          </div>
        </nav>
      </header>
    </>
  );
}
