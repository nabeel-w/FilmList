"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

interface ImageCropperProps {
  file: File;
  /** Size of the result in pixels. The preview has the same shape. */
  width: number;
  height: number;
  round?: boolean;
  busy: boolean;
  onCancel: () => void;
  onDone: (image: Blob) => void;
}

const MAX_ZOOM = 4;
const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));

/** Lets people choose the visible part of a picture: drag or arrow keys to move, slider to zoom. */
export default function ImageCropper(props: ImageCropperProps) {
  const { file, width, height, round = false, busy, onCancel, onDone } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [failed, setFailed] = useState(false);
  // The offset is in result pixels, measured from the centre.
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });

  useEffect(() => {
    let current = true;
    createImageBitmap(file).then(
      (bitmap) => (current ? setImage(bitmap) : bitmap.close()),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [file]);

  const scaleAt = (zoom: number) =>
    image ? Math.max(width / image.width, height / image.height) * zoom : 1;

  /** Keeps the picture covering the whole frame. */
  function update(next: { zoom: number; x: number; y: number }) {
    if (!image) return;
    const scale = scaleAt(next.zoom);
    setView({
      zoom: next.zoom,
      x: clamp(next.x, (image.width * scale - width) / 2),
      y: clamp(next.y, (image.height * scale - height) / 2),
    });
  }

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context || !image) return;
    const scale = Math.max(width / image.width, height / image.height) * view.zoom;
    const drawn = { width: image.width * scale, height: image.height * scale };
    context.fillStyle = "#ffffff"; // behind transparent pictures
    context.fillRect(0, 0, width, height);
    context.imageSmoothingQuality = "high";
    context.drawImage(
      image,
      (width - drawn.width) / 2 + view.x,
      (height - drawn.height) / 2 + view.y,
      drawn.width,
      drawn.height,
    );
  }, [image, view, width, height]);

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const ratio = width / event.currentTarget.clientWidth;
    update({ ...view, x: view.x + event.movementX * ratio, y: view.y + event.movementY * ratio });
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = width / 20;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    update({ ...view, x: view.x + move[0], y: view.y + move[1] });
  }

  function finish() {
    canvasRef.current?.toBlob((blob) => blob && onDone(blob), "image/jpeg", 0.92);
  }

  if (failed) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-destructive">
          This file could not be opened as a picture. Try a JPEG, PNG or WebP.
        </p>
        <Button type="button" variant="outline" onClick={onCancel}>
          Choose another
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        tabIndex={0}
        role="img"
        aria-label="Preview. Drag it or use the arrow keys to move the picture."
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
        className={`bg-muted focus-visible:ring-ring/60 block w-full max-w-72 cursor-move touch-none outline-none focus-visible:ring-3 ${round ? "rounded-full" : "rounded-xl"}`}
      />
      <label className="flex min-h-11 max-w-72 items-center gap-3 text-sm font-medium">
        Zoom
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.05}
          value={view.zoom}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            const change = zoom / view.zoom; // zooms around the centre of the frame
            update({ zoom, x: view.x * change, y: view.y * change });
          }}
          className="accent-brand-strong h-11 flex-1"
        />
      </label>
      <div className="flex gap-3">
        <Button type="button" onClick={finish} disabled={!image || busy}>
          {busy ? "Saving…" : "Use this picture"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
