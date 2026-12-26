import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import movieNight from "@/public/characters/movie-night.webp";
import popcorn from "@/public/characters/popcorn.webp";
import remote from "@/public/characters/remote.webp";
import soda from "@/public/characters/soda.webp";

const FEATURES: { image: StaticImageData; heading: string; text: string }[] = [
  {
    image: popcorn,
    heading: "Save it for later",
    text: "Add any movie or TV show to your watchlist with one tap.",
  },
  {
    image: remote,
    heading: "Know where to watch",
    text: "See which services stream, rent or sell a title before you go looking.",
  },
  {
    image: soda,
    heading: "Remember what you watched",
    text: "Mark titles as planned, watching or watched, and see it all in one place.",
  },
];

export default function Features() {
  return (
    <section className="mt-14 sm:mt-20" aria-labelledby="features">
      <h2
        id="features"
        className="mb-6 text-center text-3xl font-bold tracking-tight sm:mb-8 sm:text-4xl"
      >
        Less scrolling, more movie night
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {FEATURES.map(({ image, heading, text }) => (
          <li
            key={heading}
            className="bg-card flex items-center gap-5 rounded-2xl border p-5 md:flex-col md:p-7 md:text-center"
          >
            <Image
              src={image}
              alt=""
              sizes="120px"
              className="h-32 w-20 shrink-0 object-contain md:h-48 md:w-full"
            />
            <div>
              <h3 className="text-xl font-bold tracking-tight">{heading}</h3>
              <p className="text-muted-foreground mt-1.5">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="bg-accent mt-4 flex flex-col items-center gap-6 overflow-hidden rounded-2xl border px-5 pt-7 text-center md:flex-row md:justify-between md:px-10 md:pt-0 md:text-left">
        <div className="md:py-10">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What are we watching?</h2>
          <p className="text-muted-foreground mt-2 mb-5 max-w-sm text-lg">
            Have an answer ready before everyone sits down.
          </p>
          <Button asChild size="lg">
            <Link href="/watchlist">Open your watchlist</Link>
          </Button>
        </div>
        <Image
          src={movieNight}
          alt=""
          sizes="(min-width: 768px) 520px, 90vw"
          className="w-full max-w-lg self-end md:mt-6 md:w-1/2"
        />
      </div>
    </section>
  );
}
