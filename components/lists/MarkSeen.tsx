"use client";

import { useEffect } from "react";
import { markListSeen } from "@/lib/lists/actions";

/** Takes the "New" mark off a list once its page is really open, not just loaded in advance. */
export default function MarkSeen({ listId }: { listId: string }) {
  useEffect(() => {
    // If this fails, the list simply stays marked until the next visit.
    markListSeen(listId).catch(() => undefined);
  }, [listId]);
  return null;
}
