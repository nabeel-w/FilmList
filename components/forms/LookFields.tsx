"use client";

import { cn } from "cn";
import Image from "next/image";
import { useState } from "react";
import type { CoverColour, Friend } from "@/lib/generated/prisma/enums";
import { COVERS, COVER_VALUES, FRIENDS, FRIEND_VALUES } from "@/lib/profile/options";

interface LookFieldsProps {
  friend: Friend;
  cover: CoverColour;
  friendLegend: string;
  friendHint: string;
}

const CHOICE =
  "has-checked:border-foreground has-focus-visible:ring-ring/60 cursor-pointer rounded-2xl border-2 border-transparent p-1.5 text-center text-xs font-medium has-focus-visible:ring-3";

/** Chooses a FilmList friend and a colour. Used by profiles and lists. */
export default function LookFields({ friend, cover, friendLegend, friendHint }: LookFieldsProps) {
  const [colour, setColour] = useState(cover);
  return (
    <>
      <fieldset>
        <legend className="text-sm font-medium">{friendLegend}</legend>
        <p className="text-muted-foreground mt-1 mb-3 text-sm">{friendHint}</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {FRIEND_VALUES.map((value) => (
            <label key={value} className={CHOICE}>
              <input
                type="radio"
                name="friend"
                value={value}
                defaultChecked={value === friend}
                className="sr-only"
              />
              <Image
                src={FRIENDS[value].face}
                alt=""
                className={cn("w-full rounded-xl bg-linear-to-br", COVERS[colour].className)}
              />
              <span className="mt-1.5 block">{FRIENDS[value].label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-medium">Cover colour</legend>
        <div className="flex flex-wrap gap-2">
          {COVER_VALUES.map((value) => (
            <label key={value} className={CHOICE}>
              <input
                type="radio"
                name="cover"
                value={value}
                checked={value === colour}
                onChange={() => setColour(value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "block h-11 w-14 rounded-xl bg-linear-to-br",
                  COVERS[value].className,
                )}
              />
              <span className="mt-1.5 block">{COVERS[value].label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
