import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2 rounded-md">
      <Image src="/assets/images/logo2.svg" alt="" width={32} height={32} />
      <span className="font-display text-xl font-bold tracking-tight">FilmList</span>
    </Link>
  );
}
