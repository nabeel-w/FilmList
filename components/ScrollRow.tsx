"use client";

import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollRowProps {
  /** Names the list and its buttons. */
  label: string;
  /** List items. */
  children: ReactNode;
  className?: string;
}

/** Sizes are fractions of a pixel on zoomed screens, so "at the end" needs some slack. */
const SLACK = 2;

function ScrollButton({
  direction,
  label,
  enabled,
  onClick,
}: {
  direction: "previous" | "next";
  label: string;
  enabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      // Not "disabled", which would drop keyboard focus on reaching the end of the row.
      aria-disabled={!enabled}
      aria-label={`${direction === "previous" ? "Previous" : "Next"}: ${label}`}
      onClick={onClick}
      className={cn(
        "bg-card focus-visible:ring-ring/60 absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border shadow-lg transition outline-none hover:scale-105 focus-visible:ring-3 pointer-fine:flex",
        direction === "previous" ? "-left-3 lg:-left-5" : "-right-3 lg:-right-5",
        !enabled && "pointer-events-none opacity-0 focus-visible:opacity-50",
      )}
    >
      <Icon className="size-6" aria-hidden="true" />
    </button>
  );
}

/** A list that scrolls sideways: by touch, trackpad or keyboard, and with buttons for a mouse. */
export default function ScrollRow({ label, children, className }: ScrollRowProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ previous: false, next: false });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    function update() {
      const { scrollLeft, clientWidth, scrollWidth } = list!;
      const previous = scrollLeft > SLACK;
      const next = scrollLeft + clientWidth < scrollWidth - SLACK;
      setMore((current) =>
        current.previous === previous && current.next === next ? current : { previous, next },
      );
    }
    const size = new ResizeObserver(update); // also reports the first size
    size.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      size.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, []);

  function scroll(direction: 1 | -1) {
    const list = listRef.current;
    // Leaves part of the last visible item in view, so people keep their place.
    list?.scrollBy({ left: direction * list.clientWidth * 0.8 });
  }

  return (
    <div className="relative">
      <ScrollButton
        direction="previous"
        label={label}
        enabled={more.previous}
        onClick={() => scroll(-1)}
      />
      <ul
        ref={listRef}
        aria-label={label}
        data-more-previous={more.previous}
        data-more-next={more.next}
        className={cn("scroll-row", className)}
      >
        {children}
      </ul>
      <ScrollButton direction="next" label={label} enabled={more.next} onClick={() => scroll(1)} />
    </div>
  );
}
