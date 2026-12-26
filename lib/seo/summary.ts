import { formatRuntime, yearOf } from "@/lib/format";
import { DEFAULT_REGION_NAME } from "@/lib/region";
import type { TitleDetails, WatchProvider } from "@/lib/tmdb/types";

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

/** "A, B and C". Longer lists end in "and more". */
function list(names: string[], max = 3): string {
  const shown = names.length > max ? [...names.slice(0, max), "more"] : names;
  return listFormat.format(shown).replace(/, and /, " and ");
}

export function nameWithYear(title: Pick<TitleDetails, "name" | "date">): string {
  const year = yearOf(title.date);
  return year ? `${title.name} (${year})` : title.name;
}

export function hasWatchOptions({ watchOptions }: Pick<TitleDetails, "watchOptions">): boolean {
  return Boolean(
    watchOptions && watchOptions.stream.length + watchOptions.rent.length + watchOptions.buy.length,
  );
}

/** `subject` is how the sentence refers to the title: its name, or "it" after a mention. */
function whereToWatch(title: TitleDetails, region: string, subject = "it"): string {
  if (!title.watchOptions || !hasWatchOptions(title)) {
    return `It is not available online in ${region} yet.`;
  }
  const { stream, rent, buy } = title.watchOptions;
  const ways: [string, WatchProvider[]][] = [
    ["stream", stream],
    ["rent", rent],
    ["buy", buy],
  ];
  const parts = ways
    .filter(([, providers]) => providers.length > 0)
    .slice(0, 2)
    .map(
      ([way, providers], index) =>
        (index === 0 ? `${way} ${subject}` : `${way} it`) +
        ` on ${list(providers.map(({ name }) => name))}`,
    );
  return `In ${region}, you can ${parts.join(", or ")}.`;
}

/**
 * The key facts in plain sentences. Each one makes sense when a search engine or an assistant
 * quotes it, and says nothing that is not in the title's data.
 */
export function summarize(title: TitleDetails, region = DEFAULT_REGION_NAME): string {
  const { show } = title;
  const people = [
    title.makers.length > 0 && `${show ? "created" : "directed"} by ${list(title.makers)}`,
    title.cast.length > 0 &&
      `starring ${listFormat.format(title.cast.slice(0, 3).map(({ name }) => name)).replace(/, and /, " and ")}`,
  ].filter(Boolean);
  const intro = `${nameWithYear(title)} is a ${show ? "TV show" : "movie"}`;

  const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? "" : "s"}`;
  const runtime = formatRuntime(title.runtimeMinutes);
  const facts = show
    ? show.seasonCount > 0 &&
      `It has ${count(show.seasonCount, "season")} and ${count(show.episodeCount, "episode")}.`
    : runtime && `It runs for ${runtime}.`;

  return [
    `${intro}${people.length > 0 ? ` ${people.join(", ")}` : ""}.`,
    facts,
    whereToWatch(title, region),
  ]
    .filter(Boolean)
    .join(" ");
}

/** For search results: starts with where to watch, because the end is often cut off. */
export function describe(title: TitleDetails): string {
  const start = hasWatchOptions(title)
    ? whereToWatch(title, DEFAULT_REGION_NAME, title.name)
    : summarize(title);
  return shorten(`${start} ${title.overview}`.trim());
}

/** Shortens text at a word, for descriptions that search results cut off. */
export function shorten(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s,.;:]+$/, "")}…`;
}
