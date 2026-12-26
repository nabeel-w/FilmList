import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="space-y-5 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Nothing here</h1>
      <p className="text-muted-foreground text-lg">This page or title does not exist.</p>
      <Button asChild size="lg">
        <Link href="/">Back to the home page</Link>
      </Button>
    </section>
  );
}
