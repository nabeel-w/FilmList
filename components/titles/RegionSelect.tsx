"use client";

import { useOptimistic } from "react";
import { useChange } from "@/components/forms/useChange";
import { setRegion } from "@/lib/preferences/actions";

interface RegionSelectProps {
  region: string;
  regions: { code: string; name: string }[];
}

export default function RegionSelect({ region, regions }: RegionSelectProps) {
  const { pending, run } = useChange();
  const [shown, setShown] = useOptimistic(region);
  return (
    <select
      aria-label="Your country"
      value={shown}
      disabled={pending}
      onChange={(event) => {
        const next = event.target.value;
        run(() => {
          setShown(next);
          return setRegion(next);
        });
      }}
      className="border-input bg-background focus-visible:ring-ring/50 h-11 w-full rounded-md border px-2 text-base outline-none focus-visible:ring-3 md:h-10 md:text-sm"
    >
      {regions.map(({ code, name }) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
