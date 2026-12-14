import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "@/context/cart-context";
import { SiteHeader } from "@/components/vesta/site-header";
import { SiteFooter } from "@/components/vesta/site-footer";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { PromotionPopup } from "@/components/vesta/promotion-popup";

function NotFoundComponent() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center px-5 py-20">
      <div className="max-w-lg text-center">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-terracotta">404 · Fuera del menú</p>
        <h1 className="mt-5 font-display text-6xl font-medium text-night">Este momento no existe</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          La página que buscas no está disponible o cambió de lugar.
        </p>
        <Button asChild variant="terracotta" size="lg" className="mt-7">
          <Link to="/">Volver al inicio</Link>
        </Button>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-5 py-20">
      <div className="max-w-lg text-center">
        <h1 className="font-display text-5xl font-medium text-night">No pudimos servir esta página</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Intenta de nuevo o regresa al inicio para seguir explorando VESTA.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button
            variant="terracotta"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Intentar de nuevo
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Volver al inicio</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "VESTA RESTAURANTE · El placer de ser" },
      {
        name: "description",
        content: "VESTA RESTAURANTE: gastronomía, naturaleza y experiencias. Explora nuestro canal de domicilios.",
      },
      { name: "author", content: "VESTA RESTAURANTE" },
      { name: "theme-color", content: "#101D2C" },
      { property: "og:title", content: "VESTA RESTAURANTE · El placer de ser" },
      {
        property: "og:description",
        content: "Gastronomía, naturaleza y experiencias para habitar el momento.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/assets/vesta-isotipo.jpg", type: "image/jpeg" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ScrollManager() {
  const router = useRouter();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [router.state.location.pathname]);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <ScrollManager />
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-champagne px-5 py-3 text-xs font-bold text-night transition focus:translate-y-0"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <PromotionPopup />
        <div id="main-content">
          <Outlet />
        </div>
        <SiteFooter />
        <Toaster position="bottom-center" closeButton />
      </CartProvider>
    </QueryClientProvider>
  );
}
