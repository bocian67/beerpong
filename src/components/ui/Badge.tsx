import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "accent" | "muted";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold",
        {
          "bg-zinc-700 text-zinc-200": variant === "default",
          "bg-green-900/50 text-green-400 border border-green-800":
            variant === "success",
          "bg-amber-900/50 text-amber-400 border border-amber-800":
            variant === "warning",
          "bg-red-900/50 text-red-400 border border-red-800":
            variant === "error",
          "bg-amber-500 text-zinc-950": variant === "accent",
          "bg-zinc-800 text-zinc-500": variant === "muted",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
