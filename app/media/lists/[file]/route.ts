import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isMember } from "@/lib/lists/store";
import { imageResponse, notFound } from "@/lib/media";

/** Covers are only sent to members of the list. */
export async function GET(_request: Request, { params }: RouteContext<"/media/lists/[file]">) {
  const { file } = await params;
  const user = await getCurrentUser();
  if (!user || !/^[0-9a-f-]{36}\.webp$/.test(file)) return notFound();
  const coverPath = `lists/${file}`;
  const list = await db().list.findUnique({ where: { coverPath }, select: { id: true } });
  if (!list || !(await isMember(user.id, list.id))) return notFound();
  return imageResponse(coverPath);
}
