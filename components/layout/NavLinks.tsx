"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./nav-items";

/** The main sections: a bottom tab bar on phones, and links in the header on larger screens. */
export default function NavLinks({ placement }: { placement: "tabs" | "header" }) {
  const pathname = usePathname();
  const tabs = placement === "tabs";

  return (
    <ul className={tabs ? "grid grid-cols-3" : "flex gap-1"}>
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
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
              <Icon className={tabs ? "size-6" : "size-4"} aria-hidden="true" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
