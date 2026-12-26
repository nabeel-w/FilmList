import { usernameProblem } from "@/lib/auth-rules";
import { FRIENDS } from "@/lib/profile/options";
import { getPerson } from "@/lib/profile/queries";
import { jpegResponse, renderShareCard } from "@/lib/share/render";

export async function GET(_request: Request, { params }: RouteContext<"/og/u/[username]">) {
  const { username } = await params;
  const person = usernameProblem(username) ? null : await getPerson(username);
  if (!person) return new Response(null, { status: 404 });
  const friend = FRIENDS[person.friend];
  return jpegResponse(
    await renderShareCard({
      heading: person.name,
      facts: `@${person.username}`,
      line: friend.line,
      host: friend.host,
    }),
    { personal: true },
  );
}
