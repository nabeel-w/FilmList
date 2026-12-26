"use client";

import { cn } from "cn";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import pointing from "@/public/characters/pointing.webp";
import popcorn from "@/public/characters/popcorn.webp";
import remote from "@/public/characters/remote.webp";
import soda from "@/public/characters/soda.webp";
import waving from "@/public/characters/waving.webp";
import Props3D from "./Props3D";

interface Friend {
  image: StaticImageData;
  /** Height as a share of the scene, and the centre as a share of its width. */
  height: number;
  left: number;
  /** How far the layer moves with the pointer, in pixels. Closer friends move more. */
  depth: number;
  front?: boolean;
}

/** Back to front, so the friends in front overlap the ones behind. */
const FRIENDS: Friend[] = [
  { image: pointing, height: 84, left: 30, depth: 8 },
  { image: soda, height: 83, left: 69, depth: 8 },
  { image: popcorn, height: 73, left: 13, depth: 16, front: true },
  { image: remote, height: 74, left: 49, depth: 20, front: true },
  { image: waving, height: 68, left: 87, depth: 16, front: true },
];

export default function FriendsHero() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (
      !scene ||
      !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches
    ) {
      return;
    }
    let frame = 0;
    function onPointerMove(event: PointerEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        scene!.style.setProperty("--x", `${1 - (event.clientX / window.innerWidth) * 2}`);
        scene!.style.setProperty("--y", `${1 - (event.clientY / window.innerHeight) * 2}`);
      });
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      ref={sceneRef}
      role="img"
      aria-label="Five friends having a movie night with popcorn, a drink and a TV remote"
      className="relative mx-auto mt-8 h-64 w-full max-w-3xl sm:h-96 lg:h-112"
    >
      <Props3D />
      {FRIENDS.map(({ image, height, left, depth, front }, index) => (
        <div
          key={image.src}
          className={cn("friend-layer absolute bottom-0", front ? "z-10" : "z-0")}
          style={
            {
              height: `${height}%`,
              left: `${left}%`,
              aspectRatio: `${image.width} / ${image.height}`,
              "--depth": `${depth}px`,
            } as CSSProperties
          }
        >
          <Image
            src={image}
            alt=""
            fill
            preload
            sizes="(min-width: 1024px) 260px, (min-width: 640px) 220px, 170px"
            className="friend-float object-contain drop-shadow-md"
            style={{ animationDelay: `${index * -1.3}s` }}
          />
        </div>
      ))}
    </div>
  );
}
