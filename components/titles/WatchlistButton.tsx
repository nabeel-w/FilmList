"use client";

import { BookmarkCheck, BookmarkPlus } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signInHref } from "@/lib/navigation";
import { addToWatchlist, removeFromWatchlist, type TitleRef } from "@/lib/watchlist/actions";

interface WatchlistButtonProps {
  title: TitleRef;
  saved: boolean;
  signedIn: boolean;
}

export default function WatchlistButton({ title, saved, signedIn }: WatchlistButtonProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(saved);

  if (!signedIn) {
    return (
      <Button asChild size="lg">
        <Link href={signInHref(`/${title.mediaType}/${title.id}`)}>
          <BookmarkPlus aria-hidden="true" />
          Sign in to save
        </Link>
      </Button>
    );
  }

  function toggle() {
    startTransition(async () => {
      setShown(!saved);
      try {
        const result = await (saved ? removeFromWatchlist(title) : addToWatchlist(title));
        if (!result.ok) toast.error(result.error);
      } catch {
        toast.error("Could not update your watchlist, please try again");
      }
    });
  }

  return (
    <Button size="lg" variant={shown ? "outline" : "default"} disabled={pending} onClick={toggle}>
      {shown ? <BookmarkCheck aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
      {shown ? "Remove from watchlist" : "Add to watchlist"}
    </Button>
  );
}
