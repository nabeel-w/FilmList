import { z } from "zod";

/** TMDB uses "", null and a missing field interchangeably for "unknown". */
const text = z
  .string()
  .nullish()
  .transform((value) => value?.trim() || null);
const count = z
  .number()
  .nullish()
  .transform((value) => value ?? 0);
const genre = z.object({ id: z.number(), name: z.string() });

const common = {
  id: z.number(),
  overview: text,
  poster_path: text,
  backdrop_path: text,
  vote_average: count,
  vote_count: count,
};
const movieFields = { ...common, title: z.string(), release_date: text };
const tvFields = { ...common, name: z.string(), first_air_date: text };
const genreIds = { genre_ids: z.array(z.number()).default([]) };

export const movieSummarySchema = z.object({ ...movieFields, ...genreIds });
export const tvSummarySchema = z.object({ ...tvFields, ...genreIds });

/** Mixed lists also contain people, which are dropped when mapping. */
export const mixedSummarySchema = z.discriminatedUnion("media_type", [
  movieSummarySchema.extend({ media_type: z.literal("movie") }),
  tvSummarySchema.extend({ media_type: z.literal("tv") }),
  z.object({ media_type: z.literal("person") }),
  z.object({ media_type: z.literal("collection") }),
]);

export const pageOf = <Item extends z.ZodType>(item: Item) =>
  z.object({ page: z.number(), total_pages: z.number(), results: z.array(item) });

const provider = z.object({
  provider_id: z.number(),
  provider_name: z.string(),
  logo_path: z.string(),
});
const providers = z.array(provider).default([]);

export const watchProvidersSchema = z.object({
  results: z.record(
    z.string(),
    z.object({ link: z.url(), flatrate: providers, rent: providers, buy: providers }),
  ),
});

const detailFields = {
  genres: z.array(genre).default([]),
  tagline: text,
  status: text,
  original_language: text,
  spoken_languages: z
    .array(z.object({ iso_639_1: z.string(), english_name: z.string() }))
    .default([]),
  videos: z.object({
    results: z.array(
      z.object({ key: z.string(), site: z.string(), type: z.string(), official: z.boolean() }),
    ),
  }),
  "watch/providers": watchProvidersSchema,
};
const castFields = { id: z.number(), name: z.string(), profile_path: text };

export const movieDetailsSchema = z.object({
  ...movieFields,
  ...detailFields,
  runtime: count,
  credits: z.object({
    cast: z.array(z.object({ ...castFields, character: text })),
    crew: z.array(z.object({ name: z.string(), job: z.string() })),
  }),
  release_dates: z.object({
    results: z.array(
      z.object({
        iso_3166_1: z.string(),
        release_dates: z.array(z.object({ certification: text })),
      }),
    ),
  }),
  recommendations: pageOf(movieSummarySchema),
});

export const tvDetailsSchema = z.object({
  ...tvFields,
  ...detailFields,
  episode_run_time: z.array(z.number()).default([]),
  number_of_seasons: count,
  number_of_episodes: count,
  created_by: z.array(z.object({ name: z.string() })).default([]),
  seasons: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        season_number: z.number(),
        episode_count: count,
        air_date: text,
        poster_path: text,
      }),
    )
    .default([]),
  next_episode_to_air: z
    .object({
      name: z.string(),
      air_date: text,
      season_number: z.number(),
      episode_number: z.number(),
    })
    .nullish(),
  aggregate_credits: z.object({
    cast: z.array(z.object({ ...castFields, roles: z.array(z.object({ character: text })) })),
  }),
  content_ratings: z.object({
    results: z.array(z.object({ iso_3166_1: z.string(), rating: text })),
  }),
  recommendations: pageOf(tvSummarySchema),
});
