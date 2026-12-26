"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { searchHref } from "@/lib/filters";
import type { MediaType } from "@/lib/tmdb/types";
import SearchForm from "./SearchForm";

const PAUSE_MS = 350;
/** Shorter names match too much to be worth a request. The search button still works for them. */
const MIN_LENGTH = 2;

/**
 * Searches while someone types, after a short pause. The router drops a navigation when the next one
 * starts, so late answers never replace newer ones.
 */
export default function LiveSearch({ query, type }: { query: string; type: MediaType | null }) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [text, setText] = useState(query);
  // What this field asked for last. Any other query came from a link or the back button.
  const [asked, setAsked] = useState(query);
  const [shown, setShown] = useState(query);
  if (query !== shown) {
    setShown(query);
    if (query !== asked) {
      setAsked(query);
      setText(query);
    }
  }

  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);

  function change(value: string) {
    setText(value);
    stop();
    const next = value.trim();
    if (next === query || (next && next.length < MIN_LENGTH)) return;
    timer.current = setTimeout(() => {
      setAsked(next);
      router.replace(searchHref({ query: next, type }), { scroll: false });
    }, PAUSE_MS);
  }

  return (
    <SearchForm
      input={{ value: text, onChange: (event) => change(event.target.value) }}
      onSubmit={stop}
    >
      {type && <input type="hidden" name="type" value={type} />}
    </SearchForm>
  );
}
