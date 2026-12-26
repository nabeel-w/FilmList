# filmlist

## 0.2.0

### Minor Changes

- [#50](https://github.com/nabeel-w/FilmList/pull/50) [`c3fc9e8`](https://github.com/nabeel-w/FilmList/commit/c3fc9e854617f19e304eb1e9fbeef698c1c8c3f9) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Add the Neon Postgres database with a Prisma schema for accounts, watchlists, friends and shared lists.

- [#49](https://github.com/nabeel-w/FilmList/pull/49) [`47e8f46`](https://github.com/nabeel-w/FilmList/commit/47e8f46770b3014bb90a6038e552a3d6af88ffec) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Rebuild the foundation: strict TypeScript, Next.js 16, React 19 and Node.js 26, with linting, formatting, unit tests and CI. The watchlist API now identifies users by their session, sign-up no longer logs passwords, and movies without a poster or release date no longer break the page.

- [#50](https://github.com/nabeel-w/FilmList/pull/50) [`c3fc9e8`](https://github.com/nabeel-w/FilmList/commit/c3fc9e854617f19e304eb1e9fbeef698c1c8c3f9) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Replace next-auth with Better Auth. Accounts now have a unique username, sign-in attempts are rate limited, and passwords are no longer altered before they are hashed.

- [#52](https://github.com/nabeel-w/FilmList/pull/52) [`0601d71`](https://github.com/nabeel-w/FilmList/commit/0601d71d0cde5335b1e82d2b508406d7ee0720dc) Thanks [@nabeel-w](https://github.com/nabeel-w)! - Add TV shows alongside movies. Title pages now show cast, trailers, seasons, certification, recommendations and where to stream, rent or buy. Results without a poster, overview, date or genre are hidden, and TMDB data is cached and shared between visitors.
