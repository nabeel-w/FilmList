import { openInvite } from "@/lib/invites/queries";
import { FRIENDS } from "@/lib/profile/options";
import { jpegResponse, renderShareCard } from "@/lib/share/render";

export async function GET(_request: Request, { params }: RouteContext<"/og/join/[code]">) {
  const { code } = await params;
  const invite = await openInvite(code);
  if (!invite) return new Response(null, { status: 404 });
  const { inviter } = invite;
  return jpegResponse(
    await renderShareCard({
      heading: `${inviter.name} saved you a seat`,
      facts: "Your ticket to movie night",
      line: FRIENDS[inviter.friend].line,
      host: FRIENDS[inviter.friend].host,
    }),
    { personal: true },
  );
}
