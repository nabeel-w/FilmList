import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Sign in",
  description: "Sign in to FilmList to see and update your watchlist.",
  path: "/sign-in",
  index: false,
});

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return <AuthPage mode="sign-in" searchParams={searchParams} />;
}
