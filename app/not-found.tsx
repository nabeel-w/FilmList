import Link from "next/link";
import Notice from "@/components/layout/Notice";
import { Button } from "@/components/ui/button";
import pointing from "@/public/characters/pointing.webp";

export default function NotFound() {
  return (
    <Notice
      image={pointing}
      heading={<h1>Nothing here</h1>}
      text="This page or title does not exist."
    >
      <Button asChild size="lg">
        <Link href="/">Back to the home page</Link>
      </Button>
    </Notice>
  );
}
