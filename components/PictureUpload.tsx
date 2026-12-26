"use client";

import { Camera } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useChange } from "@/components/forms/useChange";
import ImageCropper from "@/components/ImageCropper";
import { Button } from "@/components/ui/button";
import { sendImage } from "@/lib/uploads/send";

type Result = { ok: true } | { ok: false; error?: string };

interface PictureUploadProps {
  /** What is shown now. */
  preview: ReactNode;
  hasPicture: boolean;
  /** Without a store, a picture can only be removed. */
  enabled: boolean;
  /** Size of the cropped picture in pixels. */
  width: number;
  height: number;
  round?: boolean;
  /** Checks and uses the file that was sent to this path. */
  onSave: (path: string) => Promise<Result>;
  onRemove: () => Promise<Result>;
}

const PROBLEM = "That did not work, please try again";
const explain = (result: Result) =>
  result.ok ? result : { ok: false as const, error: result.error ?? PROBLEM };

export default function PictureUpload(props: PictureUploadProps) {
  const { preview, hasPicture, enabled, width, height, round, onSave, onRemove } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const { pending, run } = useChange();

  if (file) {
    return (
      <ImageCropper
        file={file}
        width={width}
        height={height}
        round={round}
        busy={pending}
        onCancel={() => setFile(null)}
        onDone={(image) =>
          run(
            async () => {
              const sent = await sendImage(image);
              return sent.ok ? explain(await onSave(sent.path)) : sent;
            },
            () => {
              setFile(null);
              toast.success("Looking good! Your picture is saved.");
            },
          )
        }
      />
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      {preview}
      <div className="flex flex-wrap gap-3">
        {enabled && (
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
              {hasPicture ? "Change picture" : "Upload a picture"}
            </Button>
          </>
        )}
        {hasPicture && (
          <Button
            type="button"
            variant="outline"
            onClick={() => run(async () => explain(await onRemove()))}
            disabled={pending}
          >
            Remove picture
          </Button>
        )}
      </div>
    </div>
  );
}
