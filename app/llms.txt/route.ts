import { DEFAULT_REGION_NAME } from "@/lib/region";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

Every movie and TV show has a page with a short factual summary, rating, cast, trailer, seasons and where to stream, rent or buy it. The summary covers ${DEFAULT_REGION_NAME}, and visitors can choose another country. Pages are public and need no account. Titles with too little information are left out of lists and search.

## Pages

- [Home](${absoluteUrl("/")}): movies and TV shows that are trending this week
- [Search](${absoluteUrl("/search?q=dune")}): results for the name in the \`q\` parameter
- [Browse](${absoluteUrl("/search?type=tv&sort=rating")}): titles by \`type\`, \`genre\`, \`year\` and \`sort\`
- Movie: ${absoluteUrl("/movie/")}{id}, for example [Dune: Part Two](${absoluteUrl("/movie/693134")})
- TV show: ${absoluteUrl("/tv/")}{id}, for example [Breaking Bad](${absoluteUrl("/tv/1396")})
- [Sitemap](${absoluteUrl("/sitemap.xml")}): popular and trending titles

The {id} is the title's ID on The Movie Database (TMDB).

## Sources

- Titles, cast, images and ratings come from [TMDB](https://www.themoviedb.org). FilmList is not endorsed or certified by TMDB.
- Streaming availability comes from [JustWatch](https://www.justwatch.com) and changes often.
`;

export function GET() {
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
