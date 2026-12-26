import { connection } from "next/server";
import ScrollRow from "@/components/ScrollRow";
import TitleCard from "@/components/titles/TitleCard";
import { TITLE_ROW_GAP, TITLE_ROW_ITEM } from "@/components/titles/TitleRow";
import { getCurrentUser } from "@/lib/auth";
import { getSuggestions } from "@/lib/recommendations/queries";

/** Suggestions for the signed-in person. Shows nothing until their watchlist says enough. */
export default async function ForYou() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return null;
  const { personal, titles } = await getSuggestions(user.id);
  if (titles.length === 0) return null;
  const heading = personal ? "Picked for you" : "Because of your watchlist";
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold tracking-tight">{heading}</h2>
      {personal && (
        <p className="text-muted-foreground -mt-3 mb-4 text-sm">
          Chosen by AI, which can get things wrong.
        </p>
      )}
      <ScrollRow label={heading} className={TITLE_ROW_GAP}>
        {titles.map(({ title, reason }) => (
          <li key={`${title.mediaType}-${title.id}`} className={TITLE_ROW_ITEM}>
            <TitleCard title={title} />
            {reason && <p className="mt-1.5 text-sm leading-snug">{reason}</p>}
          </li>
        ))}
      </ScrollRow>
    </section>
  );
}
