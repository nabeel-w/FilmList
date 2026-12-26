<div align="center">

<a href="#run-it-yourself">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/banner-still.webp" />
    <img src="docs/images/banner.webp" alt="FilmList: find something worth watching. Five friends with popcorn, a drink and a TV remote sway next to a smiling film reel." width="900" />
  </picture>
</a>

**Explore movies and TV shows, see where to watch them, and keep a watchlist of everything you want to see next.**

[![CI](https://github.com/nabeel-w/FilmList/actions/workflows/ci.yml/badge.svg)](https://github.com/nabeel-w/FilmList/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/nabeel-w/FilmList?color=ff5722)](https://github.com/nabeel-w/FilmList/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-c23a0e)](LICENSE)

[Meet the friends](#meet-the-friends) · [Take a look](#take-a-look) · [Run it yourself](#run-it-yourself) · [How it works](#how-it-works)

</div>

## Meet the friends

They host your movie night, and each one looks after a part of FilmList.

<table>
  <tr>
    <td align="center" width="20%"><img src="public/characters/popcorn.webp" height="170" alt="A woman in an orange hijab hugging a popcorn bucket" /></td>
    <td align="center" width="20%"><img src="public/characters/remote.webp" height="170" alt="A woman with a black bob holding up a TV remote" /></td>
    <td align="center" width="20%"><img src="public/characters/soda.webp" height="170" alt="A bearded man in a mustard hoodie with a soda" /></td>
    <td align="center" width="20%"><img src="public/characters/pointing.webp" height="170" alt="A man with round glasses laughing and pointing up" /></td>
    <td align="center" width="20%"><img src="public/characters/waving.webp" height="170" alt="A red-haired woman in a wheelchair waving" /></td>
  </tr>
  <tr>
    <td align="center"><b>Save it</b><br />Add any movie or TV show to your watchlist with one tap.</td>
    <td align="center"><b>Find it</b><br />Search movies and TV together, and see where to stream, rent or buy.</td>
    <td align="center"><b>Track it</b><br />Mark titles as planned, watching or watched.</td>
    <td align="center"><b>Know it</b><br />Ratings, cast, trailers, seasons and the next episode.</td>
    <td align="center"><b>Share it</b><br />Every title has its own movie night card.</td>
  </tr>
</table>

Share a link and one of them presents the title. The genre decides who, and what they say:

<p align="center">
  <img src="docs/images/share-card.webp" alt="Share card for Spirited Away with its poster, year, runtime, rating and one of the friends" width="600" />
</p>

**Also inside:** friends, lists you keep together, invite tickets, profiles, and a watchlist you can make public. For what comes next, see the [v1.0.0 milestone](https://github.com/nabeel-w/FilmList/milestones).

## Take a look

FilmList is designed for phones first.

<p align="center">
  <img src="docs/images/home-phone.webp" alt="Home page on a phone" width="30%" />
  <img src="docs/images/title-phone.webp" alt="Movie page on a phone" width="30%" />
  <img src="docs/images/watchlist-phone.webp" alt="Watchlist on a phone" width="30%" />
</p>
<p align="center">
  <img src="docs/images/home-desktop.webp" alt="Home page on a computer, with 3D popcorn, a clapperboard and a film reel floating around the friends" width="92%" />
</p>

## Run it yourself

You need [pnpm](https://pnpm.io/installation), [Docker](https://www.docker.com) for a local database and a free [TMDB API Read Access Token](https://www.themoviedb.org/settings/api). pnpm downloads the right Node.js version for the project.

1. Get the code and install the packages:

   ```bash
   git clone https://github.com/nabeel-w/FilmList.git
   cd FilmList
   pnpm install
   ```

2. Copy the example settings, then fill in `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   | Variable                            | What it is                                                                                                            |
   | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
   | `API_READ_ACCESS_TOKEN`             | The TMDB token. It stays on the server.                                                                               |
   | `DATABASE_URL`                      | `postgresql://postgres:dev-only@localhost:5433/postgres`, or the pooled string of a [Neon](https://neon.com) database |
   | `BETTER_AUTH_SECRET`                | At least 32 random characters, for example from `openssl rand -base64 32`                                             |
   | `BETTER_AUTH_URL`                   | `http://localhost:3000` on your computer                                                                              |
   | `GOOGLE_ID`, `GOOGLE_CLIENT_SECRET` | Optional. Google sign-in is hidden without them.                                                                      |
   | `BLOB_READ_WRITE_TOKEN`             | Optional: a private Vercel Blob store, for uploaded pictures                                                          |
   | `DIRECT_DATABASE_URL`               | Optional. A direct connection for migrations, if it cannot be derived from `DATABASE_URL`                             |

3. Start the database, create its tables and start the app:

   ```bash
   pnpm db:local
   pnpm db:deploy
   pnpm dev
   ```

   The local database lives in memory. Stopping it with `docker compose down` erases everything.

4. Open [localhost:3000](http://localhost:3000). The popcorn is on you.

### Useful commands

| Command                                       | What it does                                         |
| --------------------------------------------- | ---------------------------------------------------- |
| `pnpm dev`                                    | Starts the app and reloads it as you edit            |
| `pnpm build` and `pnpm start`                 | Builds and runs the production version               |
| `pnpm test`                                   | Runs the unit tests                                  |
| `pnpm lint`, `pnpm format:check`, `pnpm knip` | Checks the code, its formatting, and what is unused  |
| `pnpm typecheck`                              | Checks the types                                     |
| `pnpm db:local`                               | Starts a throwaway database in Docker                |
| `pnpm db:migrate`                             | Creates a migration after you edit the Prisma schema |
| `pnpm changeset`                              | Describes your change for the changelog              |

### Testing

`pnpm test` runs the unit tests. `pnpm test:e2e` clicks through the site in Chrome, on a phone and a desktop screen, and scans every page for accessibility problems. It needs `pnpm build` and the database from `pnpm db:local`, and uses made-up titles instead of TMDB.

### Suggestions

The home page suggests titles based on your watchlist, using TMDB alone. ChatGPT can pick them instead, for people who turn that on in the settings. It uses the plan of the account that the owner connects:

1. Put a key from `openssl rand -base64 32` in `.env.local` as `CHATGPT_SESSION_KEY`, and the same one in the production environment.
2. Run `pnpm chatgpt connect` and approve it in the browser. The session is saved, encrypted, in the database that `.env.local` points to.

`pnpm chatgpt status`, `check` and `revoke` do the rest. The website itself cannot create, show or change the session. It asks at most once a day per person and 25 times a day in total, after a watchlist changes and never while a page loads. The session ends if it is not used for 30 days.

### Deploying

Every merge to `main` goes live on Vercel. A production build first applies new database migrations. If one fails, the build stops and the current version stays online. The old version keeps running until the build is done, so a migration must not break it: add columns and tables first, and remove old ones in a later release.

## How it works

<img align="right" src="public/characters/reel.webp" width="110" alt="" />

- **[Next.js](https://nextjs.org) and React** render pages on the server. Cache Components send the page frame at once and stream in the rest.
- **TMDB** is only called from the server, and every response is checked and cached. Trending titles and searches are kept for hours, details for days. Titles with too little information are left out.
- **[Neon](https://neon.com) Postgres and [Prisma](https://www.prisma.io)** store accounts and watchlists.
- **[Better Auth](https://www.better-auth.com)** handles sign-in and sessions.
- **[Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com)** style the interface. **[three.js](https://threejs.org)** draws the floating props, once the browser has time for it.

```text
app/          Pages, share images, sitemap and the auth endpoint
components/   Interface, grouped by feature. Shared controls are in ui/
lib/          TMDB client, auth, database, watchlist actions, search metadata
prisma/       Database schema and migrations
assets/       Fonts and characters used to draw share images
docs/         How the artwork was made, and the images on this page
```

## Join in

Bug reports, ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains the checks and how releases work, and [docs/artwork.md](docs/artwork.md) has the prompts behind the characters.

## Credits

Film and TV data comes from [TMDB](https://www.themoviedb.org). This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability comes from [JustWatch](https://www.justwatch.com).

Released under the [MIT License](LICENSE). Made by [Nabeel Wasif](https://github.com/nabeel-w).

<p align="center">
  <img src="public/characters/movie-night.webp" alt="The five friends laughing together on an orange sofa" width="520" />
</p>
