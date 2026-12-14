import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

interface BrandMarkProps {
  inverse?: boolean;
  compact?: boolean;
  className?: string;
}

// Marca tipográfica provisional. Reemplazar este componente por el logo maestro aprobado.
export function BrandMark({ inverse = false, compact = false, className }: BrandMarkProps) {
  return (
    <Link
      to="/"
      aria-label="VESTA Restaurante, ir al inicio"
      className={cn("inline-flex flex-col items-start leading-none", className)}
    >
      <span
        className={cn(
          "font-display font-medium tracking-[0.24em]",
          compact ? "text-3xl" : "text-4xl sm:text-[2.75rem]",
          inverse ? "text-ivory" : "text-night",
        )}
      >
        VESTA
      </span>
      <span
        className={cn(
          "mt-1.5 text-[0.55rem] font-semibold tracking-[0.42em]",
          inverse ? "text-champagne" : "text-botanical",
        )}
      >
        RESTAURANTE
      </span>
    </Link>
  );
}
