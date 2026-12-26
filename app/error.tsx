"use client";

import Notice from "@/components/layout/Notice";
import { Button } from "@/components/ui/button";
import reel from "@/public/characters/reel.webp";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <Notice
      image={reel}
      heading={<h1>Something went wrong</h1>}
      text="This part of FilmList could not be loaded."
    >
      <Button size="lg" onClick={retry}>
        Try again
      </Button>
    </Notice>
  );
}
