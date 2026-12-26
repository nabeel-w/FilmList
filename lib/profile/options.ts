import type { StaticImageData } from "next/image";
import type { CoverColour, Friend } from "@/lib/generated/prisma/enums";
import type { HostName } from "@/lib/share/host";
import pointing from "@/public/characters/faces/pointing.webp";
import popcorn from "@/public/characters/faces/popcorn.webp";
import remote from "@/public/characters/faces/remote.webp";
import soda from "@/public/characters/faces/soda.webp";
import waving from "@/public/characters/faces/waving.webp";
import pointingArt from "@/public/characters/pointing.webp";
import popcornArt from "@/public/characters/popcorn.webp";
import remoteArt from "@/public/characters/remote.webp";
import sodaArt from "@/public/characters/soda.webp";
import wavingArt from "@/public/characters/waving.webp";

interface FriendOption {
  label: string;
  face: StaticImageData;
  /** From head to toe. */
  art: StaticImageData;
  host: HostName;
  /** What they say when they introduce someone. */
  line: string;
}

export const FRIENDS: Record<Friend, FriendOption> = {
  POPCORN: {
    label: "The snack boss",
    face: popcorn,
    art: popcornArt,
    host: "popcorn",
    line: "Popcorn is on us!",
  },
  POINTING: {
    label: "The one with ideas",
    face: pointing,
    art: pointingArt,
    host: "pointing",
    line: "Great taste!",
  },
  REMOTE: {
    label: "Keeper of the remote",
    face: remote,
    art: remoteArt,
    host: "remote",
    line: "Press play!",
  },
  SODA: {
    label: "The relaxed one",
    face: soda,
    art: sodaArt,
    host: "soda",
    line: "Pull up a seat.",
  },
  WAVING: {
    label: "The welcomer",
    face: waving,
    art: wavingArt,
    host: "waving",
    line: "Come say hi!",
  },
};

export const COVERS: Record<CoverColour, { label: string; className: string }> = {
  LILAC: { label: "Lilac", className: "from-[#d9caff] to-[#f4edff]" },
  MINT: { label: "Mint", className: "from-[#b9f0c1] to-[#eafbe9]" },
  BLUSH: { label: "Blush", className: "from-[#ffc9bb] to-[#ffeee8]" },
  AMBER: { label: "Amber", className: "from-[#ffd37a] to-[#fff3d6]" },
  ORANGE: { label: "Orange", className: "from-[#ff8a5c] to-[#ffd9c7]" },
};

export const FRIEND_VALUES = Object.keys(FRIENDS) as Friend[];
export const COVER_VALUES = Object.keys(COVERS) as CoverColour[];
