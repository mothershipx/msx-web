import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-xl border border-msx-line bg-white px-3 py-3 text-sm text-msx-text outline-none transition-colors placeholder:text-msx-text-soft/80 focus:border-msx-accent",
        className,
      )}
      {...props}
    />
  );
}
