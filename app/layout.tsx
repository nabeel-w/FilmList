import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import NavLinks from "@/components/layout/NavLinks";
import RequestCount from "@/components/layout/RequestCount";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { Toaster } from "@/components/ui/sonner";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display-face" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
};

export const viewport: Viewport = { themeColor: "#fafafa", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#content"
          className="bg-primary text-primary-foreground sr-only z-50 rounded-full px-5 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <div className="backdrop" aria-hidden="true" />
        <SiteHeader />
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-4 pt-6 pb-12 outline-none sm:px-6 sm:pt-10 lg:px-8"
        >
          {children}
        </main>
        <SiteFooter />
        {/* Leaves room for the fixed tab bar at the end of the page. */}
        <div className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden" aria-hidden="true" />
        <nav
          aria-label="Main"
          className="bg-card/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
          <Suspense fallback={<div className="h-16" />}>
            <NavLinks
              placement="tabs"
              requests={
                <Suspense>
                  <RequestCount />
                </Suspense>
              }
            />
          </Suspense>
        </nav>
        <Toaster />
      </body>
    </html>
  );
}
