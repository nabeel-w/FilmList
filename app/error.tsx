"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <section className="space-y-5 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Something went wrong</h1>
      <p className="text-muted-foreground text-lg">This part of FilmList could not be loaded.</p>
      <Button size="lg" onClick={retry}>
        Try again
      </Button>
    </section>
  );
}
