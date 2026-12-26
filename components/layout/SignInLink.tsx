"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signInHref } from "@/lib/navigation";

export default function SignInLink() {
  const pathname = usePathname();
  if (pathname.startsWith("/sign-")) return null;
  return (
    <Button asChild>
      <Link href={signInHref(pathname)}>Sign in</Link>
    </Button>
  );
}
