"use client";

import { X } from "lucide-react";
import { useChange } from "@/components/forms/useChange";
import { setTitleOnList } from "@/lib/lists/actions";
import type { TitleRef } from "@/lib/watchlist/actions";

interface RemoveTitleProps {
  listId: string;
  title: TitleRef;
  name: string;
}

/** Sits on the corner of a poster. */
export default function RemoveTitle({ listId, title, name }: RemoveTitleProps) {
  const { pending, run } = useChange();
  return (
    <button
      type="button"
      aria-label={`Remove ${name} from this list`}
      disabled={pending}
      onClick={() => run(() => setTitleOnList(listId, title, false))}
      className="group/remove focus-visible:ring-ring/60 absolute top-0 right-0 flex size-12 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3 disabled:opacity-50"
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-black/75 text-white transition group-hover/remove:scale-110">
        <X className="size-4" aria-hidden="true" />
      </span>
    </button>
  );
}
