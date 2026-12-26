"use client";

import PictureUpload from "@/components/PictureUpload";
import type { CoverColour, Friend } from "@/lib/generated/prisma/enums";
import { finishCoverUpload, removeCover } from "@/lib/lists/actions";
import ListCover from "./ListCover";

interface CoverFormProps {
  list: { id: string; coverPath: string | null; friend: Friend; cover: CoverColour };
  uploadsEnabled: boolean;
}

export default function CoverForm({ list, uploadsEnabled }: CoverFormProps) {
  return (
    <PictureUpload
      preview={<ListCover list={list} className="w-60 rounded-xl" />}
      hasPicture={list.coverPath !== null}
      enabled={uploadsEnabled}
      width={1280}
      height={720}
      onSave={(path) => finishCoverUpload(list.id, path)}
      onRemove={() => removeCover(list.id)}
    />
  );
}
