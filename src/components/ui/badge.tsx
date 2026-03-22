import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const toneStyles = {
  accent: "border-msx-accent/20 bg-msx-accent-soft text-msx-accent",
  danger: "border-msx-danger/20 bg-[#f8eaea] text-msx-danger",
  neutral: "border-msx-line bg-white text-msx-text-soft",
  success: "border-msx-success/20 bg-[#edf5ef] text-msx-success",
  warning: "border-msx-warning/20 bg-[#faf1e6] text-msx-warning",
} as const;

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof toneStyles }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[0.74rem] font-medium uppercase tracking-[0.16em]",
        toneStyles[tone],
        className,
      )}
      {...props}
    />
  );
}
