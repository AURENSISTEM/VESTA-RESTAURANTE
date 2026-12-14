import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-soft hover:bg-night/85",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-night/25 bg-transparent text-night shadow-sm hover:border-night hover:bg-night hover:text-ivory",
        secondary: "bg-botanical text-botanical-foreground shadow-sm hover:bg-botanical/90",
        botanical: "bg-botanical text-botanical-foreground shadow-soft hover:bg-botanical/90",
        terracotta: "bg-terracotta text-terracotta-foreground shadow-soft hover:bg-terracotta/85",
        champagne: "bg-champagne text-champagne-foreground shadow-soft hover:bg-champagne/85",
        "outline-light": "border border-ivory/45 bg-transparent text-ivory hover:bg-ivory hover:text-night",
        ghost: "text-night hover:bg-night/8 hover:text-night",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 rounded-full px-5 text-xs font-bold uppercase tracking-[0.12em]",
        sm: "h-9 rounded-full px-4 text-[0.65rem] font-bold uppercase tracking-[0.1em]",
        lg: "h-12 rounded-full px-7 text-xs font-bold uppercase tracking-[0.14em]",
        icon: "size-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
