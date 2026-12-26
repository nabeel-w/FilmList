import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getRelation } from "@/lib/friends/store";
import { canSeeAvatar } from "@/lib/profile/access";
import { readFile } from "@/lib/storage";

const notFound = () => new Response(null, { status: 404 });

/** Replaced and deleted pictures are not on any profile, so they stop working at once. */
export async function GET(_request: Request, { params }: RouteContext<"/media/avatars/[file]">) {
  const { file } = await params;
  if (!/^[0-9a-f-]{36}\.webp$/.test(file)) return notFound();

  const avatarPath = `avatars/${file}`;
  const profile = await db().profile.findUnique({
    where: { avatarPath },
    select: { user: { select: { id: true, username: true } } },
  });
  if (!profile) return notFound();
  const viewer = profile.user.username === null ? await getCurrentUser() : null;
  const areFriends =
    viewer !== null && (await getRelation(viewer.id, profile.user.id)) === "friends";
  if (!canSeeAvatar(profile.user, viewer?.id ?? null, areFriends)) return notFound();

  const stream = await readFile(avatarPath);
  if (!stream) return notFound();
  return new Response(stream, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
