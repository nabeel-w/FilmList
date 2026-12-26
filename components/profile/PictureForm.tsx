"use client";

import PictureUpload from "@/components/PictureUpload";
import { finishPictureUpload, removePicture } from "@/lib/profile/actions";
import type { Person } from "@/lib/profile/queries";
import UserAvatar from "./UserAvatar";

interface PictureFormProps {
  person: Pick<Person, "picture" | "friend" | "cover">;
  uploadsEnabled: boolean;
}

export default function PictureForm({ person, uploadsEnabled }: PictureFormProps) {
  return (
    <PictureUpload
      preview={<UserAvatar person={person} className="size-24" />}
      hasPicture={person.picture !== null}
      enabled={uploadsEnabled}
      width={512}
      height={512}
      round
      onSave={finishPictureUpload}
      onRemove={removePicture}
    />
  );
}
