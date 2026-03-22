import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-msx-accent/30 disabled:cursor-not-allowed disabled:opacity-55",
  {
    variants: {
      size: {
        md: "h-11 px-4",
        sm: "h-9 px-3 text-[0.82rem]",
        lg: "h-12 px-5 text-[0.98rem]",
      },
      variant: {
        primary: "border-msx-accent bg-msx-accent text-white hover:bg-[#183250]",
        secondary: "border-msx-line-strong bg-msx-surface text-msx-text hover:bg-msx-surface-strong",
        ghost: "border-transparent bg-transparent text-msx-text-soft hover:border-msx-line hover:bg-white/40 hover:text-msx-text",
        danger: "border-msx-danger bg-msx-danger text-white hover:bg-[#712727]",
      },
    },
    defaultVariants: {
      size: "md",
      variant: "primary",
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({ asChild, className, size, variant, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return <Comp className={cn(buttonVariants({ className, size, variant }))} {...props} />;
}
