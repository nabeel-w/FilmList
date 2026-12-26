import Link from "next/link";

const LINKS = [
  { href: "/support", label: "Support" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-card/60 border-t">
      <div className="text-muted-foreground mx-auto max-w-7xl space-y-2 px-4 py-8 text-sm sm:px-6 lg:px-8">
        <nav aria-label="Help and policies">
          <ul className="-ml-3 flex flex-wrap">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="hover:text-foreground flex min-h-11 items-center px-3 font-medium underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>
          Film and TV data from{" "}
          <a className="underline underline-offset-4" href="https://www.themoviedb.org">
            TMDB
          </a>
          . Streaming availability from{" "}
          <a className="underline underline-offset-4" href="https://www.justwatch.com">
            JustWatch
          </a>
          .
        </p>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </div>
    </footer>
  );
}
