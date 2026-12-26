import { cn } from "cn";
import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

interface NoticeProps {
  /** Decorative: the heading and text must make sense without it. */
  image: StaticImageData;
  heading: ReactNode;
  text: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** A character with a short message, for empty lists, missing pages and errors. */
export default function Notice({ image, heading, text, children, className }: NoticeProps) {
  return (
    <section className={cn("flex flex-col items-center py-6 text-center sm:py-10", className)}>
      <Image src={image} alt="" sizes="200px" className="h-48 w-auto drop-shadow-md sm:h-60" />
      <div className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">{heading}</div>
      <p className="text-muted-foreground mt-3 max-w-md text-lg">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
