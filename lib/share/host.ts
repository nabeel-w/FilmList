export type HostName = "popcorn" | "pointing" | "remote" | "soda" | "waving";

export interface Host {
  name: HostName;
  line: string;
}

/** The first match wins, so serious subjects come first and never get a joke. */
const HOSTS: { genres: string[]; host: Host }[] = [
  {
    genres: ["War", "War & Politics", "History", "Documentary", "News"],
    host: { name: "soda", line: "Phones away for this one." },
  },
  { genres: ["Horror"], host: { name: "popcorn", line: "We are leaving the lights on." } },
  {
    genres: ["Family", "Kids", "Animation"],
    host: { name: "waving", line: "Room for everyone on the sofa!" },
  },
  {
    genres: ["Science Fiction", "Sci-Fi & Fantasy", "Fantasy"],
    host: { name: "remote", line: "Next stop: another world." },
  },
  { genres: ["Comedy"], host: { name: "pointing", line: "Snacks first, then laughs." } },
  { genres: ["Romance", "Soap"], host: { name: "waving", line: "I brought the tissues." } },
  {
    genres: ["Mystery", "Crime", "Thriller"],
    host: { name: "pointing", line: "No spoilers, please." },
  },
  { genres: ["Music"], host: { name: "remote", line: "Turn it up!" } },
  {
    genres: ["Action", "Adventure", "Action & Adventure", "Western"],
    host: { name: "popcorn", line: "Hold on to your popcorn." },
  },
  { genres: ["Drama"], host: { name: "soda", line: "Get comfy for this one." } },
];

const DEFAULT_HOST: Host = { name: "waving", line: "Movie night, anyone?" };

/** The friend who presents a title on its share image. */
export function hostFor(genres: string[]): Host {
  return (
    HOSTS.find((entry) => entry.genres.some((genre) => genres.includes(genre)))?.host ??
    DEFAULT_HOST
  );
}
