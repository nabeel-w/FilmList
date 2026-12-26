import { cn } from "cn";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { COVERS, FRIENDS } from "@/lib/profile/options";
import type { Person } from "@/lib/profile/queries";

interface UserAvatarProps {
  person: Pick<Person, "picture" | "friend" | "cover">;
  className?: string;
}

/** Shows the plain cover colour meanwhile, rather than a different face for a moment. */
const PICTURE_WAIT_MS = 3000;

/** Decorative: always shown next to the person's name. Without a picture, their friend steps in. */
export default function UserAvatar({ person, className }: UserAvatarProps) {
  return (
    <Avatar className={cn("bg-linear-to-br", COVERS[person.cover].className, className)}>
      {person.picture && (
        <AvatarImage
          src={person.picture}
          alt=""
          referrerPolicy="no-referrer"
          className="object-cover"
        />
      )}
      <AvatarFallback
        delayMs={person.picture ? PICTURE_WAIT_MS : undefined}
        className="bg-transparent"
      >
        <Image src={FRIENDS[person.friend].face} alt="" className="size-full" />
      </AvatarFallback>
    </Avatar>
  );
}
