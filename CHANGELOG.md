# filmlist

## 0.3.0

### Minor Changes

- [#56](https://github.com/nabeel-w/FilmList/pull/56) [`951f9e1`](https://github.com/nabeel-w/FilmList/commit/951f9e1aff14062cd7b1437c15d35798cbcf1acb) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Redesign every screen for phones first, with a bottom tab bar, swipeable rows, larger touch targets and richer title pages. Signing in and signing up now have their own pages with clear error messages, and take you back to where you were.

- [#60](https://github.com/nabeel-w/FilmList/pull/60) [`a99c4e8`](https://github.com/nabeel-w/FilmList/commit/a99c4e85155764c83aded01cdc03a1a5d5a57464) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Give every movie and TV show its own share image, hosted by one of the FilmList friends, and make pages easier for search engines and AI assistants to understand: descriptions, structured data, a short factual summary, a sitemap and `llms.txt`.

- [#59](https://github.com/nabeel-w/FilmList/pull/59) [`0c888ff`](https://github.com/nabeel-w/FilmList/commit/0c888ff4b6c600298b49dc1ad04c2ec07a17f3cb) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Give FilmList a cast of friendly characters: an interactive landing page with floating 3D props, a new film reel mascot and app icon, link previews, and artwork for empty and missing pages.

### Patch Changes

- [#63](https://github.com/nabeel-w/FilmList/pull/63) [`d67aead`](https://github.com/nabeel-w/FilmList/commit/d67aead5454c448d558e4da99da65bf9f7a36071) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Make the sideways rows easy to use with a mouse: previous and next buttons, a fade where there is more to see, and gentler snapping.

## 0.2.0

### Minor Changes

- [#50](https://github.com/nabeel-w/FilmList/pull/50) [`c3fc9e8`](https://github.com/nabeel-w/FilmList/commit/c3fc9e854617f19e304eb1e9fbeef698c1c8c3f9) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Add the Neon Postgres database with a Prisma schema for accounts, watchlists, friends and shared lists.

- [#49](https://github.com/nabeel-w/FilmList/pull/49) [`47e8f46`](https://github.com/nabeel-w/FilmList/commit/47e8f46770b3014bb90a6038e552a3d6af88ffec) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Rebuild the foundation: strict TypeScript, Next.js 16, React 19 and Node.js 26, with linting, formatting, unit tests and CI. The watchlist API now identifies users by their session, sign-up no longer logs passwords, and movies without a poster or release date no longer break the page.

- [#50](https://github.com/nabeel-w/FilmList/pull/50) [`c3fc9e8`](https://github.com/nabeel-w/FilmList/commit/c3fc9e854617f19e304eb1e9fbeef698c1c8c3f9) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Replace next-auth with Better Auth. Accounts now have a unique username, sign-in attempts are rate limited, and passwords are no longer altered before they are hashed.

- [#52](https://github.com/nabeel-w/FilmList/pull/52) [`0601d71`](https://github.com/nabeel-w/FilmList/commit/0601d71d0cde5335b1e82d2b508406d7ee0720dc) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Add TV shows alongside movies. Title pages now show cast, trailers, seasons, certification, recommendations and where to stream, rent or buy. Results without a poster, overview, date or genre are hidden, and TMDB data is cached and shared between visitors.
