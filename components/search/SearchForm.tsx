import { Search } from "lucide-react";
import Form from "next/form";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface SearchFormProps {
  input?: ComponentProps<"input">;
  onSubmit?: () => void;
  /** Hidden fields. */
  children?: ReactNode;
}

export default function SearchForm({ input, onSubmit, children }: SearchFormProps) {
  return (
    <Form action="/search" role="search" onSubmit={onSubmit} className="relative w-full max-w-2xl">
      <Search
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2"
        aria-hidden="true"
      />
      <input
        type="search"
        name="q"
        required
        maxLength={100}
        enterKeyHint="search"
        aria-label="Search movies and TV shows"
        placeholder="Movies and TV"
        className="border-input bg-card focus-visible:border-brand focus-visible:ring-ring/40 h-14 w-full rounded-full border pr-28 pl-13 text-base shadow-sm outline-none focus-visible:ring-3"
        {...input}
      />
      {children}
      <Button type="submit" className="absolute top-1.5 right-1.5 h-11 md:h-11">
        Search
      </Button>
    </Form>
  );
}
