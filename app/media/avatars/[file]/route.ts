import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { imageResponse, notFound } from "@/lib/media";
import { getRelation } from "@/lib/friends/store";
import { canSeeAvatar } from "@/lib/profile/access";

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

  return imageResponse(avatarPath);
}
