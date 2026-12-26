"use client";

import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

export interface Filter {
  /** The name in the address. */
  name: string;
  label: string;
  /** Empty for the default. */
  value: string;
  options: { value: string; label: string }[];
}

interface FilterBarProps {
  path: string;
  filters: Filter[];
  /** Other parts of the address to keep. */
  keep?: Record<string, string>;
}

/** Native selects, because phones show them as large, familiar pickers. */
export default function FilterBar({ path, filters, keep }: FilterBarProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValue] = useOptimistic(
    Object.fromEntries(filters.map(({ name, value }) => [name, value])),
    (current, change: Record<string, string>) => ({ ...current, ...change }),
  );

  function change(name: string, value: string) {
    startTransition(() => {
      setValue({ [name]: value });
      const params = new URLSearchParams({ ...keep, ...values, [name]: value });
      for (const [key, set] of [...params]) if (!set) params.delete(key);
      router.push(params.size > 0 ? `${path}?${params}` : path, { scroll: false });
    });
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" aria-busy={pending}>
      {filters.map(({ name, label, options }) => (
        <select
          key={name}
          aria-label={label}
          value={values[name]}
          onChange={(event) => change(name, event.target.value)}
          className={cn(
            "bg-card focus-visible:ring-ring/50 h-11 max-w-full min-w-0 rounded-full border px-4 text-base font-medium outline-none focus-visible:ring-3 md:h-10 md:text-sm",
            values[name] ? "border-foreground" : "border-input",
          )}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ))}
    </div>
  );
}
