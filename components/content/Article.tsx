import type { ReactNode } from "react";
import { SUPPORT_EMAIL } from "@/lib/site";

interface ArticleProps {
  title: string;
  intro: ReactNode;
  updated?: string;
  children: ReactNode;
}

/** Long-form text, such as the privacy policy. */
export default function Article({ title, intro, updated, children }: ArticleProps) {
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="text-muted-foreground mt-4 text-lg">{intro}</p>
      {updated && <p className="text-muted-foreground mt-2 text-sm">Last updated: {updated}</p>}
      <div className="mt-10 space-y-10">{children}</div>
    </article>
  );
}

export function ArticleSection({
  id,
  heading,
  children,
}: {
  id: string;
  heading: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3 leading-relaxed">
      <h2 className="text-2xl font-bold tracking-tight">{heading}</h2>
      {children}
    </section>
  );
}

export function BulletList({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5">{children}</ul>;
}

export function ContactLink() {
  return (
    <a
      className="font-medium break-all underline underline-offset-4"
      href={`mailto:${SUPPORT_EMAIL}`}
    >
      {SUPPORT_EMAIL}
    </a>
  );
}
