import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

interface QuantityControlProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  compact?: boolean;
}

export function QuantityControl({ value, onChange, label = "Cantidad", compact = false }: QuantityControlProps) {
  return (
    <div className="inline-flex items-center rounded-full border border-night/20 bg-card" aria-label={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={compact ? "size-8 rounded-full" : "size-10 rounded-full"}
        onClick={() => onChange(value - 1)}
        aria-label={`Reducir ${label.toLowerCase()}`}
      >
        <Minus aria-hidden="true" />
      </Button>
      <output className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </output>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={compact ? "size-8 rounded-full" : "size-10 rounded-full"}
        onClick={() => onChange(Math.min(20, value + 1))}
        disabled={value >= 20}
        aria-label={`Aumentar ${label.toLowerCase()}`}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
}
