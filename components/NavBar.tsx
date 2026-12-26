"use client";

import { Clapperboard } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "@/lib/auth-client";
import LoginModal from "./LoginModal";

const FALLBACK_AVATAR = "/assets/images/logo2.svg";

export default function NavBar({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  async function handleSignOut() {
    setMenuOpen(false);
    await signOut();
    router.refresh();
  }

  const avatar = (
    <Image
      src={session?.user.image ?? FALLBACK_AVATAR}
      width={37}
      height={37}
      className="rounded-full"
      alt=""
    />
  );
  const signInButton = (
    <button type="button" onClick={() => setLoginOpen(true)} className="black_btn">
      Sign In
    </button>
  );

  return (
    <nav className="flex-between mb-16 w-full pt-3">
      <Link href="/" className="flex-center flex gap-2">
        <Image
          src="/assets/images/logo2.svg"
          alt="FilmList Logo"
          width={30}
          height={30}
          className="object-contain"
        />
        <p className="logo_text">FilmList</p>
      </Link>

      {/* Desktop navigation */}
      <div className="hidden sm:flex">
        {session ? (
          <div className="flex gap-3 md:gap-5">
            <Link className="black_btn" href="/watchlist">
              <Clapperboard className="mx-2" aria-hidden="true" />
              Watchlist
            </Link>
            <button className="outline_btn me-2" type="button" onClick={handleSignOut}>
              Sign Out
            </button>
            {avatar}
          </div>
        ) : (
          signInButton
        )}
      </div>

      {/* Mobile navigation */}
      <div className="relative flex sm:hidden">
        {session ? (
          <>
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {avatar}
            </button>
            {menuOpen && (
              <div className="dropdown">
                <Link
                  href="/watchlist"
                  className="dropdown_link"
                  onClick={() => setMenuOpen(false)}
                >
                  <Clapperboard className="mx-2" aria-hidden="true" />
                  Watchlist
                </Link>
                <button type="button" onClick={handleSignOut} className="black_btn mt-5 w-full">
                  Sign Out
                </button>
              </div>
            )}
          </>
        ) : (
          signInButton
        )}
      </div>
      {loginOpen && (
        <LoginModal googleEnabled={googleEnabled} onClose={() => setLoginOpen(false)} />
      )}
    </nav>
  );
}
