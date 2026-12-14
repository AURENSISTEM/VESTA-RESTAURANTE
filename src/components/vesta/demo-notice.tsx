import { Info } from "lucide-react";

import { cn } from "@/lib/utils";

export function DemoNotice({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border border-champagne/60 bg-champagne/10 px-4 py-3 text-xs leading-relaxed text-night sm:text-sm",
        className,
      )}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
