import { cn } from "cn";
import Image from "next/image";
import type { CoverColour, Friend } from "@/lib/generated/prisma/enums";
import { COVERS, FRIENDS } from "@/lib/profile/options";

interface ListCoverProps {
  list: { coverPath: string | null; friend: Friend; cover: CoverColour };
  className?: string;
}

/** The uploaded picture, or else the host on the list's colour. Decorative, next to the name. */
export default function ListCover({ list, className }: ListCoverProps) {
  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden bg-linear-to-br",
        COVERS[list.cover].className,
        className,
      )}
    >
      {list.coverPath ? (
        // Only members may load the file, so the image optimizer cannot fetch it.
        <Image src={`/media/${list.coverPath}`} alt="" fill unoptimized className="object-cover" />
      ) : (
        <Image
          src={FRIENDS[list.friend].art}
          alt=""
          className="absolute top-[8%] right-[6%] h-[170%] w-auto max-w-none"
        />
      )}
    </div>
  );
}
