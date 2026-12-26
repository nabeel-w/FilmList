import { openInvite } from "@/lib/invites/queries";
import { FRIENDS } from "@/lib/profile/options";
import { jpegResponse, renderShareCard } from "@/lib/share/render";

export async function GET(_request: Request, { params }: RouteContext<"/og/join/[code]">) {
  const { code } = await params;
  const invite = await openInvite(code);
  if (!invite) return new Response(null, { status: 404 });
  const { friend } = invite.look;
  return jpegResponse(
    await renderShareCard({
      heading: invite.heading,
      facts: invite.list ? `A list by ${invite.inviter.name}` : "Your ticket to movie night",
      line: FRIENDS[friend].line,
      host: FRIENDS[friend].host,
    }),
    { personal: true },
  );
}
