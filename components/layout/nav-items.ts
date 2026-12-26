import { Bookmark, House, ListVideo, Search, Users, type LucideIcon } from "lucide-react";

export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/search", label: "Search", icon: Search },
  { href: "/watchlist", label: "Watchlist", icon: Bookmark },
  { href: "/lists", label: "Lists", icon: ListVideo },
  { href: "/friends", label: "Friends", icon: Users },
];
