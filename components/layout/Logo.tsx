import Image from "next/image";
import Link from "next/link";
import reel from "@/public/characters/reel.webp";

export default function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2 rounded-md">
      <Image src={reel} alt="" width={34} height={34} />
      <span className="font-display text-xl font-bold tracking-tight">FilmList</span>
    </Link>
  );
}
