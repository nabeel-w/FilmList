import type { Metadata } from "next";
import type { ReactNode } from "react";
import NavBar from "@/components/NavBar";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "FilmList",
  description: "Know your Entertainment",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="main">
          <div className="gradient" />
        </div>
        <main className="app">
          <NavBar
            googleEnabled={Boolean(process.env.GOOGLE_ID && process.env.GOOGLE_CLIENT_SECRET)}
          />
          {children}
        </main>
      </body>
    </html>
  );
}
