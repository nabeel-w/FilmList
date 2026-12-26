"use client";

import { cn } from "cn";
import { Heart } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { setFavourite, type TitleRef } from "@/lib/watchlist/actions";

interface FavouriteButtonProps {
  title: TitleRef;
  name: string;
  favourite: boolean;
}

/** Sits on the corner of a poster. */
export default function FavouriteButton({ title, name, favourite }: FavouriteButtonProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(favourite);

  function toggle() {
    startTransition(async () => {
      setShown(!shown);
      try {
        const result = await setFavourite(title, !shown);
        if (!result.ok) toast.error(result.error);
      } catch {
        toast.error("Could not update your favourites, please try again");
      }
    });
  }

  return (
    <button
      type="button"
      aria-pressed={shown}
      aria-label={`Favourite: ${name}`}
      disabled={pending}
      onClick={toggle}
      className="group/heart focus-visible:ring-ring/60 absolute top-0 right-0 flex size-12 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3"
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-black/75 text-white transition group-hover/heart:scale-110">
        <Heart className={cn("size-4", shown && "fill-brand text-brand")} aria-hidden="true" />
      </span>
    </button>
  );
}
