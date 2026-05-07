"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavLinkClient({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const isActive = pathname.startsWith(href);

  return (
          <Link
            href={href}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 transition-all",
              isActive
                ? "border-amber-500 text-amber-400"
                : "border-transparent text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
            )}
          >
            {label}
          </Link>
        );
}
