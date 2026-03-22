import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-msx-line bg-white px-3 text-sm text-msx-text outline-none transition-colors placeholder:text-msx-text-soft/80 focus:border-msx-accent",
        className,
      )}
      {...props}
    />
  );
}
