import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Create an account",
  description: "Create a free FilmList account to keep a watchlist of movies and TV shows.",
  path: "/sign-up",
  index: false,
});

export default function Page({ searchParams }: PageProps<"/sign-up">) {
  return <AuthPage mode="sign-up" searchParams={searchParams} />;
}
