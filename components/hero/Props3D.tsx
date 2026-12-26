"use client";

import { cn } from "cn";
import { useEffect, useRef, useState } from "react";

function shouldRender3D(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !connection?.saveData && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Decorative. three.js loads once the browser is idle, so it never delays the page. */
export default function Props3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!shouldRender3D()) return;
    let cancelled = false;
    let stop: (() => void) | undefined;

    async function start() {
      try {
        const { startPropsScene } = await import("./props-scene");
        if (cancelled || !canvasRef.current) return;
        stop = startPropsScene(canvasRef.current);
        setReady(true);
      } catch {
        // Without WebGL the characters are shown on their own.
      }
    }

    // Safari has no requestIdleCallback.
    const idle = typeof window.requestIdleCallback === "function";
    const handle = idle
      ? window.requestIdleCallback(start, { timeout: 3000 })
      : window.setTimeout(start, 600);

    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      stop?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -top-8 left-0 h-[calc(100%+2rem)] w-full transition-opacity duration-700 lg:left-[-20%] lg:w-[140%]",
        ready ? "opacity-100" : "opacity-0",
      )}
    />
  );
}
