import { Search } from "lucide-react";
import Form from "next/form";

export default function SearchForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <Form action="/search" role="search" className="relative my-6 w-full">
      <input
        type="search"
        name="q"
        required
        maxLength={100}
        defaultValue={defaultValue}
        aria-label="Search movies and TV shows"
        placeholder="Search movies and TV shows"
        className="search_input"
      />
      <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 px-4">
        <Search className="size-4" aria-hidden="true" />
      </button>
    </Form>
  );
}
