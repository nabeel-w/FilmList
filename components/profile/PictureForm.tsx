"use client";

import { put } from "@vercel/blob/client";
import { Camera } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import ImageCropper from "@/components/ImageCropper";
import { Button } from "@/components/ui/button";
import { finishPictureUpload, removePicture, startPictureUpload } from "@/lib/profile/actions";
import type { Person } from "@/lib/profile/queries";
import UserAvatar from "./UserAvatar";

interface PictureFormProps {
  person: Pick<Person, "picture" | "friend" | "cover">;
  uploadsEnabled: boolean;
}

const PROBLEM = "Could not save your picture, please try again";

export default function PictureForm({ person, uploadsEnabled }: PictureFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pending, startTransition] = useTransition();

  function save(image: Blob) {
    startTransition(async () => {
      try {
        const start = await startPictureUpload();
        if (!start.ok) {
          toast.error(start.error);
          return;
        }
        const { path, token } = start.upload;
        await put(path, image, { access: "private", token, contentType: image.type });
        const result = await finishPictureUpload(path);
        if (!result.ok) {
          toast.error(result.error ?? PROBLEM);
          return;
        }
        setFile(null);
        toast.success("Looking good! Your picture is saved.");
      } catch {
        toast.error(PROBLEM);
      }
    });
  }

  function remove() {
    startTransition(async () => {
      try {
        const result = await removePicture();
        if (!result.ok) toast.error(result.error ?? PROBLEM);
      } catch {
        toast.error("Could not remove your picture, please try again");
      }
    });
  }

  if (file) {
    return (
      <ImageCropper
        file={file}
        width={512}
        height={512}
        round
        busy={pending}
        onCancel={() => setFile(null)}
        onDone={save}
      />
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <UserAvatar person={person} className="size-24" />
      <div className="flex flex-wrap gap-3">
        {uploadsEnabled && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Choose a picture"
              className="hidden"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                event.target.value = ""; // so that the same file can be chosen again
              }}
            />
            <Button type="button" onClick={() => inputRef.current?.click()} disabled={pending}>
              <Camera aria-hidden="true" />
              {person.picture ? "Change picture" : "Upload a picture"}
            </Button>
          </>
        )}
        {person.picture && (
          <Button type="button" variant="outline" onClick={remove} disabled={pending}>
            Remove picture
          </Button>
        )}
      </div>
    </div>
  );
}
