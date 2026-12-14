import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

interface BrandMarkProps {
  inverse?: boolean;
  compact?: boolean;
  className?: string;
}

export function BrandMark({ inverse = false, compact = false, className }: BrandMarkProps) {
  return (
    <Link to="/" aria-label="VESTA Restaurante, ir al inicio" className={cn("inline-flex shrink-0", className)}>
      <img
        src="/assets/vesta-logo-horizontal.jpg"
        alt="VESTA · El placer de ser · Restaurante"
        className={cn("w-auto object-contain", compact ? "h-12 max-w-[13rem]" : "h-20 max-w-[22rem]")}
        loading="eager"
      />
    </Link>
  );
}
