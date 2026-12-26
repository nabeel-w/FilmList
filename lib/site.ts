/** Vercel sets this at build and at run time. Link previews and sitemaps need absolute addresses. */
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = productionHost ? `https://${productionHost}` : "http://localhost:3000";
export const SITE_NAME = "FilmList";
export const SITE_DESCRIPTION =
  "Explore movies and TV shows, see where to watch them, and keep a watchlist of everything you want to see next.";

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;

/** Shown on the privacy, terms and support pages. */
export const SUPPORT_EMAIL = "hassanfarhat986@gmail.com";
export const REPOSITORY_URL = "https://github.com/nabeel-w/FilmList";
