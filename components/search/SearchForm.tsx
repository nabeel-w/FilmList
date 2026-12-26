import { Search } from "lucide-react";
import Form from "next/form";
import { Button } from "@/components/ui/button";

export default function SearchForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <Form action="/search" role="search" className="relative w-full max-w-2xl">
      <Search
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2"
        aria-hidden="true"
      />
      <input
        type="search"
        name="q"
        required
        maxLength={100}
        defaultValue={defaultValue}
        enterKeyHint="search"
        aria-label="Search movies and TV shows"
        placeholder="Movies and TV"
        className="border-input bg-card focus-visible:border-brand focus-visible:ring-ring/40 h-14 w-full rounded-full border pr-28 pl-13 text-base shadow-sm outline-none focus-visible:ring-3"
      />
      <Button type="submit" className="absolute top-1.5 right-1.5 h-11 md:h-11">
        Search
      </Button>
    </Form>
  );
}
