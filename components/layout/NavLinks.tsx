"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NAV_ITEMS } from "./nav-items";

interface NavLinksProps {
  placement: "tabs" | "header";
  /** Shown on the icon of the link with this address. */
  badges: Partial<Record<string, ReactNode>>;
}

/** The main sections: a bottom tab bar on phones, and links in the header on larger screens. */
export default function NavLinks({ placement, badges }: NavLinksProps) {
  const pathname = usePathname();
  const tabs = placement === "tabs";

  return (
    <ul className={tabs ? "grid grid-cols-5" : "flex gap-1"}>
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center justify-center transition-colors",
                tabs
                  ? "h-16 flex-col gap-1 text-xs font-medium"
                  : "hover:bg-accent h-10 gap-2 rounded-full px-4 text-sm font-semibold",
                active ? "text-brand-strong" : "text-muted-foreground",
              )}
            >
              <span className="relative">
                <Icon className={tabs ? "size-6" : "size-4"} aria-hidden="true" />
                {badges[href]}
              </span>
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
